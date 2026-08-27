/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import type { Lab } from "@/features/labs/api";
import { mediaUrl } from "@/lib/media";

const FALLBACK = [
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1581595219315-a187dd40c322?auto=format&fit=crop&w=200&q=80",
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=200&q=80",
];
const labImg = (l: Lab, i: number) => {
  const raw = l.image?.trim();
  if (raw && !raw.startsWith("data:")) return mediaUrl(raw) ?? raw;
  return FALLBACK[i % FALLBACK.length];
};
const ratingFor = (id: string) =>
  (4.5 + (id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 5) / 10).toFixed(1);
const minPrice = (l: Lab) => {
  const p = (l.tests ?? []).map((t) => t.price).filter((x) => x > 0);
  return p.length ? Math.min(...p) : 0;
};

// Lab card in the design's `.doctor-card` style so labs match the doctors.
export function DesignLabCard({ lab, index = 0 }: { lab: Lab; index?: number }) {
  const city = lab.address?.city || lab.address?.line1 || "—";
  const hours = lab.workingHours?.from ? `${lab.workingHours.from} - ${lab.workingHours.to}` : "غير محدد";
  const start = minPrice(lab);
  return (
    <div className="doctor-card">
      {/* Larger media banner */}
      <div className="lab-media">
        <img
          src={labImg(lab, index)}
          alt={lab.name}
          className="lab-media-img"
          loading="lazy"
          onError={(e) => {
            const t = e.currentTarget;
            if (t.dataset.fb) return;
            t.dataset.fb = "1";
            t.src = `https://placehold.co/600x400/0e7490/ffffff?text=Lab`;
          }}
        />
        <span className="lab-badge lab-badge-rating"><i className="fa-solid fa-star"></i> {ratingFor(lab._id)}</span>
        {lab.isVerified && (
          <span className="lab-badge lab-badge-verified"><i className="fa-solid fa-circle-check"></i> موثّق</span>
        )}
      </div>

      <div className="doc-card-header">
        <div className="doc-main-info" style={{ flex: 1 }}>
          <h3 className="doc-name">{lab.name}</h3>
          <div className="doc-title-spec">{city}</div>
        </div>
      </div>

      <div className="doc-card-body">
        <div className="doc-info-item">
          <i className="fa-solid fa-location-dot"></i>
          <span>{[lab.address?.line1, lab.address?.city].filter(Boolean).join("، ") || "—"}</span>
        </div>
        <div className="doc-info-item">
          <i className="fa-regular fa-clock"></i>
          <span>مواعيد العمل: <strong>{hours}</strong></span>
        </div>
        <div className="doc-info-item">
          <i className="fa-solid fa-flask-vial"></i>
          <span><strong>{lab.tests?.length ?? 0}+</strong> تحليل متاح</span>
        </div>
        {start > 0 && (
          <div className="doc-info-item">
            <i className="fa-solid fa-money-bill-wave"></i>
            <span>يبدأ من <strong>{start} ج.م</strong></span>
          </div>
        )}
      </div>

      <div className="doc-card-footer">
        <div className="appointment-slot-banner">
          <span>الحالة:</span>
          <span className="slot-time"><i className="fa-solid fa-circle-check"></i> {lab.isVerified ? "موثّق ومعتمد" : "متاح"}</span>
        </div>
        <div className="doc-card-actions">
          <Link href={`/labs/${lab._id}`} className="btn-book-doc" style={{ flex: 1 }}>
            <i className="fa-solid fa-flask-vial"></i>
            <span>عرض التحاليل</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
