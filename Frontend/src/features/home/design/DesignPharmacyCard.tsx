/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import type { Pharmacy } from "@/features/pharmacies/api";
import { mediaUrl } from "@/lib/media";

const FALLBACK = [
  "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=600&q=80",
];
const phImg = (p: Pharmacy, i: number) => {
  const raw = p.image?.trim();
  if (raw && !raw.startsWith("data:")) return mediaUrl(raw) ?? raw;
  return FALLBACK[i % FALLBACK.length];
};
const ratingFor = (p: Pharmacy) =>
  p.rating?.average && p.rating.average > 0
    ? p.rating.average.toFixed(1)
    : (4.5 + (p._id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 5) / 10).toFixed(1);

// Pharmacy card in the design style (matches labs — big media banner).
export function DesignPharmacyCard({ pharmacy: p, index = 0 }: { pharmacy: Pharmacy; index?: number }) {
  const city = p.address?.city || p.address?.line1 || "—";
  const hours = p.workingHours?.from ? `${p.workingHours.from} - ${p.workingHours.to}` : "غير محدد";
  const delivery = p.delivery?.available;
  const pickup = p.pickup?.available;
  return (
    <div className="doctor-card">
      <div className="lab-media">
        <img
          src={phImg(p, index)}
          alt={p.pharmacyName}
          className="lab-media-img"
          loading="lazy"
          onError={(e) => {
            const t = e.currentTarget;
            if (t.dataset.fb) return;
            t.dataset.fb = "1";
            t.src = "https://placehold.co/600x400/0e7490/ffffff?text=Pharmacy";
          }}
        />
        <span className="lab-badge lab-badge-rating"><i className="fa-solid fa-star"></i> {ratingFor(p)}</span>
        {p.isVerified && (
          <span className="lab-badge lab-badge-verified"><i className="fa-solid fa-circle-check"></i> موثّقة</span>
        )}
      </div>

      <div className="doc-card-header">
        <div className="doc-main-info" style={{ flex: 1 }}>
          <h3 className="doc-name">{p.pharmacyName}</h3>
          <div className="doc-title-spec">{city}</div>
        </div>
      </div>

      <div className="doc-card-body">
        <div className="doc-info-item">
          <i className="fa-solid fa-location-dot"></i>
          <span>{[p.address?.line1, p.address?.city].filter(Boolean).join("، ") || "—"}</span>
        </div>
        <div className="doc-info-item">
          <i className="fa-regular fa-clock"></i>
          <span>مواعيد العمل: <strong>{hours}</strong></span>
        </div>
        <div className="doc-info-item">
          <i className="fa-solid fa-truck-fast"></i>
          <span>
            {delivery
              ? <>توصيل متاح{p.delivery?.etaMinutes ? ` — خلال ${p.delivery.etaMinutes} د` : ""}</>
              : "التوصيل غير متاح"}
          </span>
        </div>
        {pickup && (
          <div className="doc-info-item">
            <i className="fa-solid fa-bag-shopping"></i>
            <span>استلام من الصيدلية متاح</span>
          </div>
        )}
      </div>

      <div className="doc-card-footer">
        <div className="appointment-slot-banner">
          <span>الحالة:</span>
          <span className="slot-time"><i className="fa-solid fa-circle-check"></i> {p.isVerified ? "موثّقة ومعتمدة" : "متاحة"}</span>
        </div>
        <div className="doc-card-actions">
          <Link href={`/pharmacies/${p._id}`} className="btn-book-doc" style={{ flex: 1 }}>
            <i className="fa-solid fa-prescription-bottle-medical"></i>
            <span>تصفّح المنتجات واطلب</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
