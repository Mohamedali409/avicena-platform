/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { HScroll } from "./HScroll";
import { DesignDoctorCard, ratingFor } from "./DesignDoctorCard";
import { getDoctors, type Doctor } from "@/features/doctors/api";
import { BookingModal } from "@/features/booking/components/BookingModal";

const PILLS = [
  { key: "all", label: "الكل" },
  { key: "today", label: "متاح اليوم 🟢" },
  { key: "video", label: "استشارة فيديو 📹" },
  { key: "budget", label: "الأقل سعراً 💵" },
] as const;

// Dynamic replacement for the design's static #doctors-cards-container.
export function DesignDoctorsGrid() {
  const [pill, setPill] = useState<string>("all");
  const [sort, setSort] = useState("default");
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
  });

  const shown = useMemo(() => {
    let list = [...doctors];
    if (pill === "today") list = list.filter((d) => d.available !== false);
    if (pill === "video") list = list.filter((d) => d.consultation_fees != null);
    if (pill === "budget") list = [...list].sort((a, b) => (a.fees ?? 0) - (b.fees ?? 0));
    if (sort === "price-asc") list = [...list].sort((a, b) => (a.fees ?? 0) - (b.fees ?? 0));
    if (sort === "rating-desc") list = [...list].sort((a, b) => Number(ratingFor(b._id)) - Number(ratingFor(a._id)));
    return list.slice(0, 9);
  }, [doctors, pill, sort]);

  return (
    <>
      <div className="doctor-filter-bar">
        <div className="filter-quick-pills">
          {PILLS.map((p) => (
            <button
              key={p.key}
              className={`filter-pill-btn${pill === p.key ? " active" : ""}`}
              onClick={() => setPill(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="filter-secondary-selects">
          <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">الترتيب: الافتراضي</option>
            <option value="rating-desc">التقييم: من الأعلى للأقل</option>
            <option value="price-asc">سعر الكشف: من الأقل للأعلى</option>
          </select>
        </div>
      </div>

      <HScroll className="docs-slider">
        {isLoading ? (
          <p style={{ width: "100%", textAlign: "center", padding: "2rem" }}>جارٍ تحميل الأطباء…</p>
        ) : shown.length === 0 ? (
          <p style={{ width: "100%", textAlign: "center", padding: "2rem" }}>لا يوجد أطباء متاحون حاليًا.</p>
        ) : (
          shown.map((d, i) => (
            <DesignDoctorCard key={d._id} d={d} index={i} onBook={() => setBookingDoctor(d)} />
          ))
        )}
      </HScroll>

      <div style={{ textAlign: "center", marginTop: "10px" }}>
        <Link href="/doctors" className="btn-book-doc" style={{ display: "inline-flex", width: "auto", padding: "12px 28px" }}>
          <span>عرض كل الأطباء</span>
          <i className="fa-solid fa-arrow-left"></i>
        </Link>
      </div>

      <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} />
    </>
  );
}
