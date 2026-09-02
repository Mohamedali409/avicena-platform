import Link from "next/link";
import { HScroll } from "./HScroll";

// Specialty tiles matching the design's `.specialty-card`, each linking to the
// doctors listing pre-filtered by specialtyKey (?specialty=). Icons are the same
// Font Awesome glyphs the design used.
const SPECS: { key: string; label: string; icon: string }[] = [
  { key: "internal", label: "باطنة عامة", icon: "fa-stethoscope" },
  { key: "pediatrics", label: "طب الأطفال", icon: "fa-baby" },
  { key: "dermatology", label: "جلدية وتجميل", icon: "fa-wand-magic-sparkles" },
  { key: "dentistry", label: "طب الأسنان", icon: "fa-tooth" },
  { key: "cardiology", label: "قلب وأوعية دموية", icon: "fa-heart-pulse" },
  { key: "orthopedics", label: "عظام ومفاصل", icon: "fa-bone" },
  { key: "neurology", label: "مخ وأعصاب", icon: "fa-brain" },
  { key: "gynecology", label: "نساء وتوليد", icon: "fa-person-pregnant" },
  { key: "ophthalmology", label: "عيون", icon: "fa-eye" },
  { key: "psychiatry", label: "طب نفسي", icon: "fa-hands-holding-child" },
  { key: "ent", label: "أنف وأذن وحنجرة", icon: "fa-head-side-cough" },
  { key: "nutrition", label: "تغذية وتخسيس", icon: "fa-apple-whole" },
  { key: "surgery", label: "جراحة عامة", icon: "fa-syringe" },
];

export function DesignSpecialtiesGrid() {
  return (
    <HScroll className="spec-slider">
      {SPECS.map((s) => (
        <Link key={s.key} href={`/doctors?specialty=${s.key}`} className="specialty-card">
          <div className="specialty-icon"><i className={`fa-solid ${s.icon}`}></i></div>
          <h3>{s.label}</h3>
          <span className="doc-count">عرض الأطباء</span>
          <i className="fa-solid fa-arrow-left arrow-icon"></i>
        </Link>
      ))}
    </HScroll>
  );
}
