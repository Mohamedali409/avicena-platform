// Curated filter taxonomy for the landing page. Mirrors the backend copy at
// Backend/src/shared/taxonomy.js — the seed writes these exact specialtyKey /
// governorate values so filtering by them is precise.

export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "القليوبية",
  "أسيوط",
  "المنوفية",
] as const;

export interface Specialty {
  key: string;
  ar: string;
  icon: string; // Material Symbols name
  faIcon: string; // Font Awesome name (design cards)
  desc: string; // short description for the specialties page
}

export const SPECIALTIES: Specialty[] = [
  { key: "cardiology", ar: "القلب والأوعية الدموية", icon: "cardiology", faIcon: "fa-heart-pulse", desc: "تشخيص وعلاج أمراض القلب والشرايين وضغط الدم ومتابعة صحة القلب." },
  { key: "pediatrics", ar: "طب الأطفال", icon: "child_care", faIcon: "fa-baby", desc: "رعاية صحة الأطفال وحديثي الولادة والتطعيمات ومتابعة النمو." },
  { key: "dermatology", ar: "الجلدية والتجميل", icon: "dermatology", faIcon: "fa-wand-magic-sparkles", desc: "علاج الأمراض الجلدية والحساسية ومشاكل الشعر والبشرة والتجميل." },
  { key: "orthopedics", ar: "العظام والمفاصل", icon: "orthopedics", faIcon: "fa-bone", desc: "علاج إصابات وكسور العظام والمفاصل وآلام الظهر والعمود الفقري." },
  { key: "neurology", ar: "المخ والأعصاب", icon: "neurology", faIcon: "fa-brain", desc: "تشخيص وعلاج أمراض الجهاز العصبي كالصداع والصرع والسكتات." },
  { key: "psychiatry", ar: "الطب النفسي", icon: "psychology", faIcon: "fa-hands-holding-child", desc: "دعم الصحة النفسية وعلاج القلق والاكتئاب واضطرابات النوم." },
  { key: "ophthalmology", ar: "العيون", icon: "visibility", faIcon: "fa-eye", desc: "فحص وعلاج مشاكل الإبصار وأمراض العيون والمياه البيضاء والزرقاء." },
  { key: "dentistry", ar: "الأسنان", icon: "dentistry", faIcon: "fa-tooth", desc: "علاج وتجميل الأسنان واللثة والحشوات والتركيبات والتقويم." },
  { key: "internal", ar: "الباطنة العامة", icon: "stethoscope", faIcon: "fa-stethoscope", desc: "تشخيص وعلاج الأمراض الباطنية والجهاز الهضمي والسكر والضغط." },
  { key: "gynecology", ar: "النساء والتوليد", icon: "pregnant_woman", faIcon: "fa-person-pregnant", desc: "متابعة الحمل والولادة وصحة المرأة وعلاج أمراض النساء." },
  { key: "ent", ar: "الأنف والأذن والحنجرة", icon: "hearing", faIcon: "fa-head-side-cough", desc: "علاج مشاكل الأنف والأذن والحنجرة والجيوب الأنفية والسمع." },
  { key: "nutrition", ar: "التغذية والتخسيس", icon: "nutrition", faIcon: "fa-apple-whole", desc: "برامج تغذية علاجية وإنقاص الوزن ومتابعة النظام الغذائي." },
  { key: "surgery", ar: "الجراحة العامة", icon: "surgical", faIcon: "fa-syringe", desc: "إجراء العمليات الجراحية العامة وعلاج الفتاق والأورام." },
];

export const specialtyLabel = (key?: string) =>
  SPECIALTIES.find((s) => s.key === key)?.ar ?? "";
