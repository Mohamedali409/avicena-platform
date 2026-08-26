import ApiError from "../../shared/utils/ApiError.js";
import fs from "fs/promises";
import { EMERGENCY_PATTERNS, INTENTS } from "./assistant.constants.js";
import * as session from "./assistant.session.js";
import { runTriageTurn, extractFromDocument } from "./assistant.ai.js";
import * as doctorRepository from "../doctors/doctor.repository.js";
import * as labRepository from "../labs/labs.repository.js";
import * as productRepository from "../pharmacy/products/product.repository.js";
import * as inventoryRepository from "../pharmacy/inventory/inventory.repository.js";
import * as patientService from "../User/patient/patient.service.js";
import { logAudit } from "../audit/audit.service.js";
import { AUDIT_ACTIONS, AUDIT_RESOURCES } from "../audit/audit.constants.js";

const EMERGENCY_REPLY_EN =
  "This sounds like it could be a medical emergency. Please call your local emergency number or go to the nearest emergency room right away — I can't help with this here.";
const EMERGENCY_REPLY_AR =
  "الكلام ده ممكن يكون حالة طارئة. من فضلك اتصل بالإسعاف فورًا أو روح لأقرب طوارئ حالًا — ده مش وقته إني أساعدك هنا.";

const looksEmergency = (text) => EMERGENCY_PATTERNS.some((rx) => rx.test(text));

const looksArabic = (text) => /[\u0600-\u06FF]/.test(text);

// Haversine distance in km — used to sort pharmacy matches, since
// findPharmaciesStocking() isn't itself a geo query (unlike doctors/labs,
// which use $near directly).
const distanceKm = ([lng1, lat1], [lng2, lat2]) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const sendMessage = async ({ sessionId, userId, message, location }) => {
  if (!message || !message.trim()) {
    throw new ApiError("Message is required", 400);
  }

  let current = await session.getSession(sessionId);
  if (!current) current = await session.createSession(sessionId, userId);
  if (location?.lng != null && location?.lat != null) {
    current.location = location;
  }

  // Deterministic safety net — checked before any LLM call.
  if (looksEmergency(message)) {
    const reply = looksArabic(message) ? EMERGENCY_REPLY_AR : EMERGENCY_REPLY_EN;
    current.history.push({ role: "user", content: message });
    current.history.push({ role: "assistant", content: reply });
    await session.saveSession(sessionId, current);

    logAudit({
      actorId: userId,
      actorRole: "patient",
      action: AUDIT_ACTIONS.CREATE,
      resourceType: AUDIT_RESOURCES.USER,
      description: "AI assistant detected possible emergency language",
      metadata: { sessionId },
    });

    return { reply, emergency: true, needsMoreInfo: false, matches: [] };
  }

  const result = await runTriageTurn(current.history, message);

  current.history.push({ role: "user", content: message });
  current.history.push({ role: "assistant", content: result.reply });

  let matches = [];

  if (!result.needsMoreInfo && result.intent === INTENTS.DOCTOR && result.specialization) {
    current.intent = INTENTS.DOCTOR;
    current.specialization = result.specialization;

    if (current.location) {
      matches = await doctorRepository.findNearbyBySpecialization(
        current.location.lng,
        current.location.lat,
        result.specialization,
      );
    }
  } else if (!result.needsMoreInfo && (result.intent === INTENTS.PHARMACY || result.intent === INTENTS.LAB)) {
    current.intent = result.intent;
    // For pharmacy/lab intent we still need a document upload to know
    // *which* medication/test to match against — the reply already asks
    // for that; matches stay empty until analyzeDocument() runs.
  }

  current.matches = matches;
  await session.saveSession(sessionId, current);

  return {
    reply: result.reply,
    emergency: false,
    needsMoreInfo: result.needsMoreInfo,
    intent: current.intent,
    specialization: current.specialization,
    matches,
  };
};

const analyzeDocument = async ({ sessionId, userId, file }) => {
  if (!file) throw new ApiError("A document image is required", 400);

  let current = await session.getSession(sessionId);
  if (!current) current = await session.createSession(sessionId, userId);

  const base64 = (await fs.readFile(file.path)).toString("base64");
  const extracted = await extractFromDocument(base64, file.mimetype);

  // The image only needed to reach the LLM for extraction; nothing about
  // it is persisted, so remove the temp upload rather than leaving it on
  // local disk (which also wouldn't survive a pod restart anyway).
  fs.unlink(file.path).catch(() => {});

  let pharmacyMatches = [];
  let labMatches = [];

  if (current.location && extracted.medications?.length) {
    const productIds = [];
    for (const name of extracted.medications.slice(0, 8)) {
      const products = await productRepository.search({ q: name, limit: 3 });
      productIds.push(...products.map((p) => p._id));
    }
    if (productIds.length) {
      const stocking = await inventoryRepository.findPharmaciesStocking(productIds);
      pharmacyMatches = stocking
        .filter((inv) => inv.pharmacyId?.location?.coordinates)
        .map((inv) => ({
          pharmacy: inv.pharmacyId,
          product: inv.productId,
          price: inv.price,
          distanceKm: distanceKm(
            [current.location.lng, current.location.lat],
            inv.pharmacyId.location.coordinates,
          ),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 10);
    }
  }

  if (current.location && extracted.labTests?.length) {
    const seen = new Set();
    for (const testName of extracted.labTests.slice(0, 8)) {
      const labs = await labRepository.findNearbyWithTest(
        current.location.lng,
        current.location.lat,
        testName,
      );
      for (const lab of labs) {
        if (!seen.has(lab._id.toString())) {
          seen.add(lab._id.toString());
          labMatches.push({ lab, matchedTest: testName });
        }
      }
    }
  }

  current.matches = { pharmacyMatches, labMatches };
  await session.saveSession(sessionId, current);

  logAudit({
    actorId: userId,
    actorRole: "patient",
    action: AUDIT_ACTIONS.CREATE,
    resourceType: AUDIT_RESOURCES.USER,
    description: "AI assistant analyzed an uploaded prescription/report document",
    metadata: {
      sessionId,
      medications: extracted.medications,
      labTests: extracted.labTests,
    },
  });

  return { extracted, pharmacyMatches, labMatches };
};

// Explicit, separate step — the assistant never books on its own. The
// patient must confirm a specific doctor from the recommendations first.
const confirmBooking = async ({ sessionId, userId, docId, slotDate, slotTime, type }) => {
  const current = await session.getSession(sessionId);
  if (!current) throw new ApiError("Session expired, please start again", 410);

  const isRecommended = current.matches?.some?.(
    (d) => d._id?.toString?.() === docId,
  );
  if (!isRecommended) {
    throw new ApiError(
      "This doctor was not part of the assistant's recommendations for this session",
      400,
    );
  }

  const appointment = await patientService.bookAppointment(userId, {
    docId,
    slotDate,
    slotTime,
    type,
  });

  logAudit({
    actorId: userId,
    actorRole: "patient",
    action: AUDIT_ACTIONS.CREATE,
    resourceType: AUDIT_RESOURCES.APPOINTMENT,
    resourceId: appointment?._id,
    description: "Appointment booked via the AI assistant's doctor recommendation",
    metadata: { sessionId, docId, specialization: current.specialization },
  });

  return appointment;
};

export { sendMessage, analyzeDocument, confirmBooking };
