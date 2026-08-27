// Shared, curated taxonomy for the landing-page filters.
// Keep GOVERNORATES / SPECIALTIES in sync with the Frontend copy at
// Frontend/src/features/home/taxonomy.ts — the seed writes these exact
// `key` (specialtyKey) and governorate names so the filters match 100%.

export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "القليوبية",
  "أسيوط",
  "المنوفية",
];

export const SPECIALTIES = [
  { key: "cardiology", ar: "القلب والأوعية الدموية", icon: "cardiology" },
  { key: "pediatrics", ar: "طب الأطفال", icon: "child_care" },
  { key: "dermatology", ar: "الجلدية والتجميل", icon: "dermatology" },
  { key: "orthopedics", ar: "العظام والمفاصل", icon: "orthopedics" },
  { key: "neurology", ar: "المخ والأعصاب", icon: "neurology" },
  { key: "psychiatry", ar: "الطب النفسي", icon: "psychology" },
  { key: "ophthalmology", ar: "العيون", icon: "visibility" },
  { key: "dentistry", ar: "الأسنان", icon: "dentistry" },
  { key: "internal", ar: "الباطنة العامة", icon: "stethoscope" },
  { key: "gynecology", ar: "النساء والتوليد", icon: "pregnant_woman" },
  { key: "ent", ar: "الأنف والأذن والحنجرة", icon: "hearing" },
  { key: "nutrition", ar: "التغذية والتخسيس", icon: "nutrition" },
  { key: "surgery", ar: "الجراحة العامة", icon: "surgical" },
];
