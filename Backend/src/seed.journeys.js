// Big interconnected demo seed — builds a realistic "patient journey" for the
// seeded patients (mohamed / sara / omar): appointments with real doctors →
// medical reports with prescriptions → medication schedules (أدويتي) →
// pharmacy orders (طلباتي) from real inventory → lab orders (التحاليل).
// Everything links back to real seeded doctors / pharmacies / labs / products.
//
// Idempotent & self-cleaning: it wipes ONLY the seeded patients' journey docs
// and rebuilds them. Run AFTER base + doctors + labs + pharmacies seeds.
//   node src/seed.journeys.js        (or: npm run seed:journeys)
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

import User from "./modules/User/user.model.js";
import Doctor from "./modules/doctors/doctor.model.js";
import Lab from "./modules/labs/labs.model.js";
import Pharmacy from "./modules/pharmacy/pharmacy/pharmacy.model.js";
import Product from "./modules/pharmacy/products/product.model.js";
import Inventory from "./modules/pharmacy/inventory/inventory.model.js";
import Appointment from "./modules/appointments/appointment.model.js";
import Consultation from "./modules/consultations/consultation.model.js";
import Report from "./modules/report/report.model.js";
import MedicationSchedule from "./modules/pharmacy/medicine/medication-schedule.model.js";
import Order from "./modules/pharmacy/order/order.model.js";
import LabOrder from "./modules/labs/order/labOrder.model.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

// ── date helpers (plain node — Date is available here) ─────
const NOW = new Date();
const dayMs = 86400000;
const daysAgo = (n) => new Date(NOW.getTime() - n * dayMs);
const daysAhead = (n) => new Date(NOW.getTime() + n * dayMs);
const pad2 = (n) => String(n).padStart(2, "0");
const dateStr = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const pick = (arr, i) => arr[i % arr.length];

// Ensure a downloadable sample lab-result PDF exists under /uploads so the
// `resultUrl` on completed lab orders actually serves a file. Self-contained
// so the seed works on a fresh clone (uploads/ is typically gitignored).
const RESULT_URL = "/uploads/sample-lab-result.pdf";
const ensureSampleResultPdf = () => {
  const dir = path.join(process.cwd(), "uploads");
  const file = path.join(dir, "sample-lab-result.pdf");
  fs.mkdirSync(dir, { recursive: true });
  const lines = [
    "Avicena Laboratories - Sample Result",
    "-----------------------------------",
    "Patient: Demo Patient",
    "Test: Complete Blood Count (CBC)",
    "Hemoglobin: 14.2 g/dL   (Normal)",
    "WBC: 7.1 x10^3/uL       (Normal)",
    "Platelets: 250 x10^3/uL (Normal)",
    "Fasting Glucose: 92 mg/dL (Normal)",
    "-----------------------------------",
    "This is a demo report for the Avicena platform.",
  ];
  const text = lines
    .map((l, i) => `BT /F1 13 Tf 60 ${760 - i * 26} Td (${l.replace(/[()\\]/g, (m) => "\\" + m)}) Tj ET`)
    .join("\n");
  const objs = [];
  objs[1] = "<</Type/Catalog/Pages 2 0 R>>";
  objs[2] = "<</Type/Pages/Kids[3 0 R]/Count 1>>";
  objs[3] = "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>";
  objs[4] = "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>";
  objs[5] = `<</Length ${Buffer.byteLength(text)}>>\nstream\n${text}\nendstream`;
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (let i = 1; i <= 5; i++) {
    offsets[i] = Buffer.byteLength(pdf);
    pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xrefPos = Buffer.byteLength(pdf);
  pdf += "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  pdf += `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xrefPos}\n%%EOF`;
  fs.writeFileSync(file, pdf, "latin1");
};

// ── clinical case templates (meds match the product catalog) ──
const CASES = [
  { complaint: "صداع وارتفاع في الحرارة منذ يومين", examination: "علامات حيوية مستقرة، حرارة 38.5", diagnosis: "نزلة برد فيروسية", treatment: [ { name: "بانادول إكسترا", dosage: "قرص كل 8 ساعات", duration: "5 أيام" }, { name: "فيتامين سي 1000", dosage: "قرص يوميًا", duration: "10 أيام" } ], labTests: [ { name: "صورة دم كاملة (CBC)", note: "للاطمئنان على كرات الدم" } ] },
  { complaint: "ألم بالمعدة وحموضة بعد الأكل", examination: "بطن لينة، ألم بسيط بالشرسوف", diagnosis: "التهاب معدة", treatment: [ { name: "أوميز", dosage: "قرص قبل الفطار بنصف ساعة", duration: "14 يوم" }, { name: "أنتينال", dosage: "قرص كل 12 ساعة", duration: "3 أيام" } ], labTests: [ { name: "صورة دم كاملة (CBC)", note: "" }, { name: "وظائف كبد", note: "" } ] },
  { complaint: "كحة جافة وضيق في التنفس", examination: "صفير خفيف بالصدر", diagnosis: "التهاب شعبي حاد", treatment: [ { name: "فنتولين بخاخ", dosage: "بختان عند اللزوم", duration: "شهر" }, { name: "بروسبان شراب", dosage: "ملعقة 3 مرات يوميًا", duration: "7 أيام" } ], labTests: [ { name: "أشعة عادية (X-Ray)", note: "أشعة على الصدر" } ] },
  { complaint: "متابعة ضغط الدم", examination: "ضغط 140/90", diagnosis: "ارتفاع ضغط بسيط", treatment: [ { name: "كونكور", dosage: "قرص صباحًا", duration: "مستمر" } ], labTests: [ { name: "وظائف كلى", note: "" }, { name: "دهون كاملة (Lipid Profile)", note: "متابعة الكوليسترول" } ] },
  { complaint: "عطس واحتقان بالأنف وحكة بالعين", examination: "احتقان بالأنف", diagnosis: "حساسية أنف موسمية", treatment: [ { name: "زيرتك", dosage: "قرص مساءً", duration: "14 يوم" } ], labTests: [] },
  { complaint: "إرهاق عام ونقص طاقة", examination: "شحوب بسيط", diagnosis: "نقص فيتامين د", treatment: [ { name: "فيتامين د 50000", dosage: "أمبولة أسبوعيًا", duration: "8 أسابيع" }, { name: "أوميجا 3 بلس", dosage: "كبسولة يوميًا", duration: "شهرين" } ], labTests: [ { name: "فيتامين د (25-OH)", note: "لتأكيد النقص" }, { name: "وظائف الغدة الدرقية (TSH)", note: "" } ] },
];

const ORDER_STATES = ["completed", "completed", "out_for_delivery", "preparing", "pending", "cancelled"];
const LAB_STATES = ["completed", "completed", "sample_collected", "confirmed", "pending", "cancelled"];

const run = async () => {
  await connectDB();
  ensureSampleResultPdf();

  const patients = await User.find({
    email: { $in: ["mohamed@test.com", "sara@test.com", "omar@test.com"] },
    role: "patient",
  });
  if (!patients.length) {
    console.error("❌ No seeded patients found — run the base seed first.");
    await mongoose.disconnect();
    process.exit(1);
  }

  const doctors = await Doctor.find({}).limit(12);
  const labs = await Lab.find({}).limit(8);
  const pharmacies = await Pharmacy.find({ email: { $regex: /^ph\d+@avicena\.com$/ } });
  const products = await Product.find({ isActive: true });
  const prodMap = new Map(products.map((p) => [String(p._id), p]));
  const invRows = await Inventory.find({ isAvailable: true, stock: { $gt: 0 } }).lean();
  const invByPharmacy = new Map();
  for (const r of invRows) {
    const k = String(r.pharmacyId);
    if (!invByPharmacy.has(k)) invByPharmacy.set(k, []);
    invByPharmacy.get(k).push(r);
  }

  if (!doctors.length || !pharmacies.length) {
    console.error("❌ Missing doctors/pharmacies — run their seeds first.");
    await mongoose.disconnect();
    process.exit(1);
  }

  // ── self-clean: only these patients' journey docs ────────
  const uids = patients.map((p) => p._id);
  await Promise.all([
    Appointment.deleteMany({ userId: { $in: uids } }),
    Consultation.deleteMany({ userId: { $in: uids } }),
    Report.deleteMany({ userId: { $in: uids } }),
    MedicationSchedule.deleteMany({ userId: { $in: uids } }),
    Order.deleteMany({ userId: { $in: uids } }),
    LabOrder.deleteMany({ userId: { $in: uids } }),
  ]);

  const appointments = [];
  const consultations = [];
  const reports = [];
  const schedules = [];
  const orders = [];
  const labOrders = [];

  const docSnap = (d) => ({
    _id: d._id,
    doctorName: d.doctorName,
    specialization: d.specialization,
    image: d.image,
    degree: d.degree,
    fees: d.fees,
    consultation_fees: d.consultation_fees,
    address: d.address,
  });
  const userSnap = (u) => ({ _id: u._id, name: u.name, email: u.email, image: u.image, phone: u.phone });
  const labSnap = (l) => ({ _id: l._id, name: l.name, image: l.image, address: l.address, phone: l.phone });

  patients.forEach((patient, pi) => {
    const rich = patient.email === "mohamed@test.com";
    const nEnc = rich ? 7 : 4;

    // ── Encounters: appointment → (report + meds + maybe consultation) ──
    for (let i = 0; i < nEnc; i++) {
      const doctor = pick(doctors, pi * 3 + i);
      const upcoming = i === nEnc - 1; // last one is in the future
      const when = upcoming ? daysAhead(2 + i) : daysAgo(7 * (nEnc - i) + pi);
      const isConsult = i % 3 === 1;
      const amount = isConsult ? doctor.consultation_fees || 100 : doctor.fees || 150;
      const slotTime = `${pad2(9 + (i % 8))}:${i % 2 ? "30" : "00"}`;

      const appt = {
        userId: patient._id,
        docId: doctor._id,
        slotDate: dateStr(when),
        slotTime,
        userData: userSnap(patient),
        docData: docSnap(doctor),
        amount,
        type: isConsult ? "consultation" : "examination",
        cancelled: false,
        payment: !upcoming,
        isCompleted: !upcoming,
        createdAt: when,
        updatedAt: when,
      };
      appointments.push(appt);

      if (upcoming) continue;

      // completed visit → report + prescription + medication schedule
      const kase = pick(CASES, pi + i);
      const report = {
        userId: patient._id,
        docId: doctor._id,
        appointmentId: new mongoose.Types.ObjectId(), // linked to its appointment below
        docData: docSnap(doctor),
        userData: userSnap(patient),
        complaint: kase.complaint,
        examination: kase.examination,
        diagnosis: kase.diagnosis,
        treatment: kase.treatment,
        labTests: kase.labTests || [],
        notes: "يُنصح بالراحة وشرب السوائل ومتابعة الحالة.",
        nextVisit: daysAhead(14),
        createdAt: when,
        updatedAt: when,
        __apptRef: appt, // temp link resolved after appointments are inserted
      };
      reports.push(report);

      // medication schedule from the prescription (active for recent visits)
      schedules.push({
        userId: patient._id,
        reportId: null, // resolved after reports insert
        __reportRef: report,
        medications: kase.treatment.map((t, k) => ({
          name: t.name,
          dosage: t.dosage,
          times: k % 2 ? ["09:00", "21:00"] : ["09:00", "15:00", "21:00"],
          startDate: when,
          days: 7 + (k % 3) * 7,
        })),
        channels: { inApp: true, email: true },
        active: i >= nEnc - 3, // most recent couple are active
        createdAt: when,
        updatedAt: when,
      });

      // every completed visit also gets a consultation note (متابعة)
      consultations.push({
        appointmentId: new mongoose.Types.ObjectId(),
        __apptRef: appt,
        appointmentData: { slotDate: appt.slotDate, slotTime: appt.slotTime, type: appt.type },
        docId: doctor._id,
        userId: patient._id,
        userData: userSnap(patient),
        docData: docSnap(doctor),
        consultDay: appt.slotDate,
        consultTime: appt.slotTime,
        amount,
        isCompleted: true,
        cancelled: false,
        notes: `استشارة متابعة بخصوص: ${kase.diagnosis}. ${kase.treatment.map((t) => t.name).join("، ")}.`,
      });
    }

    // ── Pharmacy orders (طلباتي) ─────────────────────────────
    const nOrders = rich ? 5 : 2;
    for (let j = 0; j < nOrders; j++) {
      const pharmacy = pick(pharmacies, pi + j);
      const inv = invByPharmacy.get(String(pharmacy._id)) || [];
      if (inv.length < 2) continue;
      const chosen = [inv[j % inv.length], inv[(j + 3) % inv.length]].filter(Boolean);
      const items = chosen.map((r) => {
        const prod = prodMap.get(String(r.productId));
        const qty = 1 + (j % 2);
        return { productId: r.productId, name: prod?.name ?? "منتج", price: r.price, qty, lineTotal: r.price * qty };
      });
      const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
      const status = pick(ORDER_STATES, pi + j);
      const method = j % 2 ? "pickup" : "delivery";
      const deliveryFee = method === "delivery" ? pharmacy.delivery?.fee ?? 15 : 0;
      const when = daysAgo(3 * j + pi + 1);
      orders.push({
        userId: patient._id,
        pharmacyId: pharmacy._id,
        items,
        subtotal,
        discount: 0,
        deliveryFee,
        total: subtotal + deliveryFee,
        fulfillment: {
          method,
          address: method === "delivery" ? { line1: "شارع 9 - المعادي", city: pharmacy.address?.city ?? "القاهرة", phone: patient.phone ?? "01000000000" } : undefined,
          etaMinutes: pharmacy.delivery?.etaMinutes ?? 45,
        },
        payment: { method: j % 2 ? "cod" : "online", status: status === "completed" ? "paid" : "pending" },
        status,
        statusHistory: [
          { status: "pending", at: when },
          ...(status !== "pending" && status !== "cancelled" ? [{ status: "confirmed", at: new Date(when.getTime() + 3600000) }] : []),
          ...(status === "completed" ? [{ status: "completed", at: new Date(when.getTime() + 2 * dayMs) }] : []),
          ...(status === "cancelled" ? [{ status: "cancelled", at: new Date(when.getTime() + 7200000), note: "تم الإلغاء بواسطة المريض" }] : []),
        ],
        createdAt: when,
        updatedAt: when,
      });
    }

    // ── Lab orders (التحاليل) ────────────────────────────────
    const nLab = rich ? 3 : 1;
    for (let k = 0; k < nLab && labs.length; k++) {
      const lab = pick(labs, pi + k);
      const labTests = (lab.tests || []).slice(0, 2 + (k % 2));
      if (!labTests.length) continue;
      const tests = labTests.map((t) => ({ name: t.name, price: t.price, duration: t.duration || "24 ساعة" }));
      const subtotal = tests.reduce((s, t) => s + (t.price || 0), 0);
      const status = pick(LAB_STATES, pi + k);
      const method = k % 2 ? "home" : "visit";
      const when = daysAgo(4 * k + pi + 2);
      labOrders.push({
        userId: patient._id,
        labId: lab._id,
        tests,
        subtotal,
        total: subtotal,
        fulfillment: {
          method,
          address: method === "home" ? { line1: "شارع 9 - المعادي", city: lab.address?.city ?? "القاهرة", phone: patient.phone ?? "01000000000" } : { line1: "", city: "", phone: "" },
          scheduledDate: dateStr(daysAhead(1 + k)),
          scheduledTime: `${pad2(10 + k)}:00`,
        },
        payment: { method: "cod", status: status === "completed" ? "paid" : "pending" },
        status,
        resultUrl: status === "completed" ? RESULT_URL : "",
        statusHistory: [
          { status: "pending", at: when },
          ...(status === "completed" ? [{ status: "completed", at: new Date(when.getTime() + 2 * dayMs) }] : []),
        ],
        userData: userSnap(patient),
        labData: labSnap(lab),
        createdAt: when,
        updatedAt: when,
      });
    }
  });

  // ── Insert appointments first, then wire report/consultation refs ──
  const apptDocs = await Appointment.insertMany(appointments, { timestamps: false });
  // map by (userId+slotDate+slotTime) → _id
  const apptKey = (a) => `${a.userId}|${a.slotDate}|${a.slotTime}`;
  const apptId = new Map(apptDocs.map((a) => [apptKey(a), a._id]));

  for (const r of reports) {
    r.appointmentId = apptId.get(apptKey(r.__apptRef)) ?? apptDocs[0]._id;
    delete r.__apptRef;
  }
  const reportDocs = await Report.insertMany(reports, { timestamps: false });
  // link schedules to their report by matching temp ref order
  let ri = 0;
  for (const s of schedules) {
    s.reportId = reportDocs[ri]?._id ?? null;
    delete s.__reportRef;
    ri++;
  }
  for (const c of consultations) {
    c.appointmentId = apptId.get(apptKey(c.__apptRef)) ?? apptDocs[0]._id;
    delete c.__apptRef;
  }

  await Promise.all([
    Consultation.insertMany(consultations),
    MedicationSchedule.insertMany(schedules, { timestamps: false }),
    Order.insertMany(orders, { timestamps: false }),
    LabOrder.insertMany(labOrders, { timestamps: false }),
  ]);

  console.log("\n════════════════════════════════════════════");
  console.log("✅ Patient journeys seeded");
  console.log(`   patients      : ${patients.length}`);
  console.log(`   appointments  : ${apptDocs.length}`);
  console.log(`   consultations : ${consultations.length}`);
  console.log(`   reports       : ${reportDocs.length}`);
  console.log(`   medications   : ${schedules.length} schedules`);
  console.log(`   orders        : ${orders.length}`);
  console.log(`   lab orders    : ${labOrders.length}`);
  console.log("════════════════════════════════════════════\n");

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (err) => {
  console.error("❌ Journeys seed failed:", err);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
