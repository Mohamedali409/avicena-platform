/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import type { Doctor } from "@/features/doctors/api";
import { mediaUrl } from "@/lib/media";

// Real "doctor in a white coat" photos (Unsplash) so cards look like doctors.
const FALLBACK = [
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80",
];
export const doctorImg = (d: Doctor, i = 0) => {
  const raw = d.image?.trim();
  // Ignore empty values and the base64 placeholder from the base seed — use a
  // real doctor photo instead so no card shows an empty avatar.
  if (raw && !raw.startsWith("data:")) return mediaUrl(raw) ?? raw;
  return FALLBACK[i % FALLBACK.length];
};

// Always-loads fallback (initials avatar) if the photo fails.
const avatarFallback = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0e7490&color=fff&size=200&bold=true`;

// Deterministic 4.5–4.9 rating so demo cards look alive without fabricating counts.
export const ratingFor = (id: string) => {
  const n = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return (4.5 + (n % 5) / 10).toFixed(1);
};

// The design's `.doctor-card` — bare design classes (home-design.css must be
// loaded on the page, which it is via the shared header). Reused on the home
// slider and the doctors listing so both share one card style.
export function DesignDoctorCard({
  d,
  index = 0,
  onBook,
}: {
  d: Doctor;
  index?: number;
  onBook: () => void;
}) {
  const rating = ratingFor(d._id);
  const gov = d.governorate || d.address?.city || "—";
  return (
    <div className="doctor-card">
      <div className="doc-card-header">
        <div className="doc-avatar-wrap">
          <img
            src={doctorImg(d, index)}
            alt={d.doctorName}
            className="doc-avatar"
            loading="lazy"
            onError={(e) => {
              const t = e.currentTarget;
              if (t.dataset.fb) return;
              t.dataset.fb = "1";
              t.src = avatarFallback(d.doctorName);
            }}
          />
          {/* Online/available = a green dot (no text label) */}
          {d.available !== false && <span className="doc-live-badge" title="متاح الآن — استشارة أونلاين" />}
        </div>
        <div className="doc-main-info">
          <h3 className="doc-name">{d.doctorName}</h3>
          <div className="doc-title-spec">{d.specialization}</div>
          <div className="doc-rating-row">
            <span className="rating-badge"><i className="fa-solid fa-star"></i> {rating}</span>
            <span className="review-count">تقييمات المرضى</span>
          </div>
        </div>
      </div>

      <div className="doc-card-body">
        <div className="doc-info-item">
          <i className="fa-solid fa-award"></i>
          <span>{d.expertise || "خبرة واسعة"}{d.degree ? ` — ${d.degree}` : ""}</span>
        </div>
        <div className="doc-info-item">
          <i className="fa-solid fa-location-dot"></i>
          <span>{gov}</span>
        </div>
        <div className="doc-info-item">
          <i className="fa-solid fa-money-bill-wave"></i>
          <span>سعر الكشف: <strong>{d.fees} ج.م</strong></span>
        </div>
        {d.consultation_fees != null && (
          <div className="doc-info-item">
            <i className="fa-solid fa-video"></i>
            <span>استشارة أونلاين: <strong>{d.consultation_fees} ج.م</strong></span>
          </div>
        )}
      </div>

      <div className="doc-card-footer">
        <div className="doc-card-actions">
          <button className="btn-book-doc" onClick={onBook}>
            <i className="fa-regular fa-calendar-check"></i>
            <span>احجز موعد</span>
          </button>
          <Link href={`/doctors/${d._id}`} className="btn-tele-quick" title="عرض الملف" aria-label="عرض الملف">
            <i className="fa-regular fa-address-card"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}
