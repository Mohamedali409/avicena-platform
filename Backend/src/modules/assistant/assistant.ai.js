import Cerebras from "@cerebras/cerebras_cloud_sdk/index.mjs";
import { GoogleGenAI } from "@google/genai";
import { SPECIALIZATIONS } from "./assistant.constants.js";

const cerebras = new Cerebras({ apiKey: process.env.CEREBRAS_API_KEY });
const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ── Triage: turn free-text symptoms into a specialization + intent ────────
//
// Hard boundary, repeated in the prompt on purpose: this assistant NEVER
// diagnoses, NEVER suggests treatment or medication. Its only job is to
// classify (which specialization / doctor vs pharmacy vs lab) and to ask
// clarifying questions when it can't classify confidently yet.
const TRIAGE_SYSTEM_PROMPT = `You are "مساعدك الطبي" (Your Medical Assistant), a triage and routing assistant inside a healthcare platform. You help a patient find the right doctor, pharmacy, or lab near them.

STRICT RULES — never break these:
- You NEVER diagnose a condition. You NEVER suggest a medication, dosage, or treatment.
- You NEVER tell the patient what illness they might have.
- Your only job is to (a) figure out which medical specialization best fits what they described, or (b) recognize they want a pharmacy or lab, and (c) ask short follow-up questions when you're not confident yet.
- If the symptoms are vague, ask ONE clear, short follow-up question at a time. Do not guess a specialization from insufficient information.
- Reply in the same language/dialect the patient is using (Arabic or English).
- Keep responses short and conversational — this is a chat, not a report.

You must choose the specialization ONLY from this exact list (copy the value exactly, do not translate or modify it): ${SPECIALIZATIONS.join(", ")}.

Respond ONLY with a single JSON object, no markdown fences, no extra text, in this exact shape:
{
  "reply": "<short message to show the patient — either a follow-up question, or a confirmation that you're finding them a doctor/pharmacy/lab>",
  "needsMoreInfo": true|false,
  "intent": "doctor"|"pharmacy"|"lab"|null,
  "specialization": "<one exact value from the list above>"|null
}

Set needsMoreInfo=true and specialization=null until you are reasonably confident. Set intent="pharmacy" or "lab" (with specialization=null) if the patient is asking about medication/prescriptions or lab tests/imaging rather than seeing a doctor.`;

const parseJsonResponse = (raw) => {
  // Models occasionally wrap JSON in markdown fences despite instructions —
  // strip those defensively before parsing rather than failing the request.
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");
  return JSON.parse(cleaned);
};

const runTriageTurn = async (history, latestMessage) => {
  const messages = [
    { role: "system", content: TRIAGE_SYSTEM_PROMPT },
    ...history.slice(-10),
    { role: "user", content: latestMessage },
  ];

  const response = await cerebras.chat.completions.create({
    model: "gpt-oss-120b",
    messages,
    max_tokens: 300,
  });

  const raw = response.choices[0].message.content;

  try {
    return parseJsonResponse(raw);
  } catch {
    // If the model didn't return valid JSON, fail safe: treat it as a
    // follow-up question rather than crashing the conversation.
    return {
      reply: raw,
      needsMoreInfo: true,
      intent: null,
      specialization: null,
    };
  }
};

// ── Document reading: extract medicine/test names from an uploaded image ──
//
// Uses Gemini's multimodal understanding directly (already integrated for
// embeddings) instead of a separate OCR pipeline. Only ever used to extract
// a list of names — never to interpret or comment on the medical content.
const DOCUMENT_EXTRACTION_PROMPT = `You are extracting structured data from a photo of a medical prescription or lab-request document. Do not interpret, diagnose, or comment on the medical content — only extract names exactly as written.

Respond ONLY with a JSON object, no markdown fences, in this exact shape:
{
  "medications": ["<medicine name as written>", ...],
  "labTests": ["<test or imaging name as written>", ...]
}

If a category has nothing, return an empty array for it. If the image is not a legible medical document, return both arrays empty.`;

const extractFromDocument = async (base64Image, mimeType) => {
  const response = await genai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { text: DOCUMENT_EXTRACTION_PROMPT },
          { inlineData: { mimeType, data: base64Image } },
        ],
      },
    ],
  });

  const raw = response.text;

  try {
    return parseJsonResponse(raw);
  } catch {
    return { medications: [], labTests: [] };
  }
};

export { runTriageTurn, extractFromDocument };
