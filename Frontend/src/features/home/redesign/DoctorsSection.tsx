/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Stethoscope,
  Star,
  MapPin,
  Award,
  Video,
  Banknote,
  CalendarCheck,
  UserRound,
  ArrowLeft,
  SlidersHorizontal,
} from "lucide-react";
import { getDoctors, type Doctor } from "@/features/doctors/api";
import { BookingModal } from "@/features/booking/components/BookingModal";
import { doctorImg, ratingFor } from "@/features/home/design/DesignDoctorCard";
import { SectionHeader, FadeInView } from "./SectionHeader";

const PILLS = [
  { key: "all", label: "الكل" },
  { key: "today", label: "متاح اليوم" },
  { key: "video", label: "استشارة فيديو" },
  { key: "budget", label: "الأقل سعراً" },
] as const;

const avatarFallback = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0e7490&color=fff&size=200&bold=true`;

function DoctorCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5">
      <div className="flex items-center gap-3.5">
        <div className="h-16 w-16 rounded-2xl bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
          <div className="h-5 w-16 rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
        <div className="h-3.5 w-3/4 rounded bg-slate-100" />
        <div className="h-3.5 w-1/2 rounded bg-slate-100" />
        <div className="h-3.5 w-2/3 rounded bg-slate-100" />
      </div>
      <div className="mt-5 flex gap-2">
        <div className="h-11 flex-1 rounded-xl bg-slate-200" />
        <div className="h-11 w-11 rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

export function DoctorsSection() {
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
    if (pill === "video")
      list = list.filter((d) => d.consultation_fees != null);
    if (pill === "budget")
      list = [...list].sort((a, b) => (a.fees ?? 0) - (b.fees ?? 0));
    if (sort === "price-asc")
      list = [...list].sort((a, b) => (a.fees ?? 0) - (b.fees ?? 0));
    if (sort === "rating-desc")
      list = [...list].sort(
        (a, b) => Number(ratingFor(b._id)) - Number(ratingFor(a._id)),
      );
    return list.slice(0, 6);
  }, [doctors, pill, sort]);

  return (
    <section
      id="doctors"
      className="border-y border-slate-200/70 bg-white/70 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="الأطباء المتاحون"
          icon={<Stethoscope className="h-3.5 w-3.5 text-amber-600" />}
          title="الأطباء الأكثر اختياراً"
          description="اختر الطبيب المناسب حسب التخصص والتقييم وتكلفة الكشف مع إمكانية الحجز الفوري."
        />

        {/* Filter & Sort Toolbar */}
        <div className="mb-8 flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {PILLS.map((p) => {
              const active = pill === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPill(p.key)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                    active
                      ? "text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="doctor-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-primary-container shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {p.key === "today" && (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? "bg-emerald-300" : "bg-emerald-500"
                        }`}
                      />
                    )}
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              aria-label="ترتيب الأطباء"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-primary-container sm:text-sm"
            >
              <option value="default">الترتيب: الافتراضي</option>
              <option value="rating-desc">التقييم: من الأعلى للأقل</option>
              <option value="price-asc">سعر الكشف: من الأقل للأعلى</option>
            </select>
          </div>
        </div>

        {/* Grid of Doctors */}
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DoctorCardSkeleton />
            <DoctorCardSkeleton />
            <DoctorCardSkeleton />
          </div>
        ) : shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Stethoscope className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <p className="text-base font-bold text-slate-700">
              لا يوجد أطباء مطابقون لهذا الفلتر حاليًا.
            </p>
            <button
              type="button"
              onClick={() => {
                setPill("all");
                setSort("default");
              }}
              className="mt-3 text-sm font-bold text-primary hover:underline"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <FadeInView className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((d, idx) => {
              const rating = ratingFor(d._id);
              const gov = d.governorate || d.address?.city || "—";
              const isOnline = d.available !== false;

              return (
                <article
                  key={d._id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_38px_-12px_rgba(0,90,113,0.14)]"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start gap-3.5">
                      <div className="relative shrink-0">
                        <img
                          src={doctorImg(d, idx)}
                          alt={d.doctorName}
                          loading="lazy"
                          onError={(e) => {
                            const t = e.currentTarget;
                            if (t.dataset.fb) return;
                            t.dataset.fb = "1";
                            t.src = avatarFallback(d.doctorName);
                          }}
                          className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
                        />
                        {isOnline && (
                          <span
                            title="متاح الآن — استشارة أونلاين"
                            className="absolute -bottom-1 -left-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500 shadow-xs"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-extrabold text-[#0b1c30]">
                          {d.doctorName}
                        </h3>
                        <p className="mt-0.5 truncate text-xs font-semibold text-primary">
                          {d.specialization}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {rating}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500">
                            تقييمات المرضى
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 shrink-0 text-primary/80" />
                        <span className="truncate">
                          {d.expertise || "خبرة واسعة"}
                          {d.degree ? ` — ${d.degree}` : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-primary/80" />
                        <span className="truncate">{gov}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700">
                          <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                          الكشف: <strong className="text-[#0b1c30]">{d.fees} ج.م</strong>
                        </span>
                        {d.consultation_fees != null && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50/80 px-2.5 py-1.5 font-semibold text-primary">
                            <Video className="h-3.5 w-3.5" />
                            أونلاين: <strong>{d.consultation_fees} ج.م</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBookingDoctor(d)}
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary-container px-4 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary active:scale-[0.98] sm:text-sm"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      <span>احجز موعد</span>
                    </button>
                    <Link
                      href={`/doctors/${d._id}`}
                      aria-label={`عرض ملف ${d.doctorName}`}
                      title="عرض الملف الشخصي"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                    >
                      <UserRound className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </FadeInView>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b1c30] px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-primary active:scale-[0.98]"
          >
            <span>عرض كل الأطباء</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <BookingModal
        doctor={bookingDoctor}
        onClose={() => setBookingDoctor(null)}
      />
    </section>
  );
}
