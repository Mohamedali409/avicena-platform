// Canonical specialization taxonomy. The AI must map free-text symptoms to
// one of these exact values (not invent its own), so matching against the
// Doctor.specialization field stays reliable rather than a fuzzy guess.
export const SPECIALIZATIONS = [
  "General Physician",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
  "ENT",
  "Gynecology",
  "Neurology",
  "Psychiatry",
  "Dentistry",
  "Ophthalmology",
  "Gastroenterology",
  "Urology",
  "Endocrinology",
  "Pulmonology",
];

// Deterministic keyword safety net, checked BEFORE any LLM call. Relying on
// an LLM alone to catch life-threatening language is not an acceptable
// safety margin for a medical product — this regex check is the backstop.
// (Not exhaustive; deliberately biased toward over-triggering, since a
// false positive here just shows an emergency banner, while a false
// negative could be dangerous.)
export const EMERGENCY_PATTERNS = [
  /chest pain/i,
  /can.?t breathe/i,
  /difficult(y)? breathing/i,
  /severe bleeding/i,
  /heavy bleeding/i,
  /unconscious/i,
  /passed out/i,
  /stroke/i,
  /heart attack/i,
  /suicid/i,
  /kill myself/i,
  /ألم في الصدر/,
  /ضيق في التنفس/,
  /صعوبة في التنفس/,
  /مش قادر[ة]? اتنفس/,
  /نزيف شديد/,
  /فقدان الوعي/,
  /غيبوبة/,
  /جلطة/,
  /سكتة قلبية/,
  /سكتة دماغية/,
  /افكار انتحارية/,
  /حاول[ةت]? انتحار/,
];

export const INTENTS = {
  DOCTOR: "doctor",
  PHARMACY: "pharmacy",
  LAB: "lab",
};

export const SESSION_TTL_SECONDS = 60 * 60; // 1 hour — this is a triage chat, not a permanent medical record
