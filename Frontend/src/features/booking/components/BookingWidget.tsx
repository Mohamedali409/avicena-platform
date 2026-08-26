"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAvailableSlots, bookAppointment } from "@/features/booking/api";
import type { VisitType } from "@/features/booking/api";
import type { Doctor } from "@/features/doctors/api";
import { useAuth } from "@/store/auth.store";
import { mediaUrl } from "@/lib/media";

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

// "14:30" → "2:30 م"
const fmtTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const period = h < 12 ? "ص" : "م";
  const hh = ((h + 11) % 12) + 1;
  return `${hh}:${String(m).padStart(2, "0")} ${period}`;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

const STEPS = ["اختر الموعد", "التأكيد", "تم"] as const;

/** Progress header — mirrors the 3-step booking flow, laid out right-to-left. */
function Stepper({ current }: { current: number }) {
  return (
    <ol className="mb-6 flex items-center gap-1">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-caption font-bold transition-colors ${
                  done
                    ? "bg-primary-container text-white"
                    : active
                      ? "bg-primary-container text-white ring-4 ring-primary-container/20"
                      : "bg-surface-container-high text-on-surface-variant"
                }`}
              >
                {done ? (
                  <span className="material-symbols-outlined text-[16px]">check</span>
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={`truncate text-caption font-medium ${
                  active ? "text-primary" : "text-on-surface-variant"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={`h-px flex-1 ${done ? "bg-primary-container" : "bg-outline-variant"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex items-center gap-2 text-body-md text-on-surface-variant">
        <span className="material-symbols-outlined text-[20px] text-primary">{icon}</span>
        {label}
      </span>
      <span className="text-label-md font-medium text-on-surface">{value}</span>
    </div>
  );
}

export function BookingWidget({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const qc = useQueryClient();
  const session = useAuth((s) => s.session);

  const [step, setStep] = useState(0);

  // next 7 days
  const days = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return d;
    });
  }, []);

  const [date, setDate] = useState<string>(() => toISO(days[0]));
  const [time, setTime] = useState<string | null>(null);
  const [visitType, setVisitType] = useState<VisitType>("examination");

  const hasConsultation = doctor.consultation_fees != null;
  const price =
    visitType === "consultation"
      ? (doctor.consultation_fees ?? doctor.fees)
      : doctor.fees;

  const { data: slots, isLoading } = useQuery({
    queryKey: ["slots", doctor._id, date],
    queryFn: () => getAvailableSlots(doctor._id, date),
  });

  const book = useMutation({
    mutationFn: () => bookAppointment(doctor._id, date, time!, visitType),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["slots", doctor._id, date] });
      setStep(2);
    },
  });

  const available = slots?.available ?? [];
  const doctorOff = slots?.doctorAvailable === false || doctor.available === false;
  const isPatient = session?.role === "patient";
  const avatar = mediaUrl(doctor.image);

  // ── step 1 → 2 ──────────────────────────────────────
  const goConfirm = () => {
    if (!session) {
      router.push("/login?role=patient");
      return;
    }
    if (!isPatient || !time) return;
    setStep(1);
  };

  const reset = () => {
    setStep(0);
    setTime(null);
    book.reset();
  };

  return (
    <div className="rounded-xl border-t-4 border-primary bg-white p-6 shadow-card md:p-8">
      <h2 className="mb-5 flex items-center gap-2 text-headline-md text-on-surface">
        <span className="material-symbols-outlined text-primary">calendar_month</span>
        احجز موعدك الآن
      </h2>

      <Stepper current={step} />

      {doctorOff && step === 0 && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-center text-caption text-amber-700">
          هذا الطبيب غير متاح للحجز حاليًا
        </p>
      )}

      {/* ═══════════ STEP 1 — pick date & time ═══════════ */}
      {step === 0 && (
        <>
          {/* Visit type */}
          <div className="mb-6 space-y-3">
            <label className="block text-label-md text-on-surface-variant">نوع الزيارة</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVisitType("examination")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 transition-all ${
                  visitType === "examination"
                    ? "border-primary bg-surface-container-low text-primary"
                    : "border-outline-variant text-on-surface-variant hover:border-primary"
                }`}
              >
                <span className="material-symbols-outlined">stethoscope</span>
                <span className="text-caption font-medium">كشف</span>
                <span className="text-caption">{doctor.fees} ج.م</span>
              </button>
              <button
                type="button"
                disabled={!hasConsultation}
                onClick={() => setVisitType("consultation")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 transition-all disabled:opacity-40 ${
                  visitType === "consultation"
                    ? "border-primary bg-surface-container-low text-primary"
                    : "border-outline-variant text-on-surface-variant hover:border-primary"
                }`}
              >
                <span className="material-symbols-outlined">videocam</span>
                <span className="text-caption font-medium">استشارة</span>
                <span className="text-caption">
                  {hasConsultation ? `${doctor.consultation_fees} ج.م` : "غير متاح"}
                </span>
              </button>
            </div>
          </div>

          {/* Dates */}
          <div className="mb-6 space-y-3">
            <label className="block text-label-md text-on-surface-variant">اختر التاريخ</label>
            <div className="grid grid-cols-4 gap-2">
              {days.map((d, i) => {
                const iso = toISO(d);
                const selected = iso === date;
                return (
                  <button
                    key={iso}
                    onClick={() => {
                      setDate(iso);
                      setTime(null);
                    }}
                    className={`flex flex-col items-center rounded-lg p-2 transition-colors ${
                      selected
                        ? "border-2 border-primary bg-surface-container-low text-primary"
                        : "border border-outline-variant hover:border-primary"
                    }`}
                  >
                    <span className="text-caption">
                      {i === 0
                        ? "اليوم"
                        : d.toLocaleDateString("ar-EG", { weekday: "short" })}
                    </span>
                    <span className="text-body-md font-bold">{d.getDate()}</span>
                    <span className="text-caption">
                      {d.toLocaleDateString("ar-EG", { month: "short" })}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slots */}
          <div className="mb-6 space-y-3">
            <label className="block text-label-md text-on-surface-variant">
              المواعيد المتاحة
              {!isLoading && available.length > 0 && (
                <span className="mr-1 text-caption text-primary">({available.length})</span>
              )}
            </label>

            {isLoading && (
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-surface-container-low" />
                ))}
              </div>
            )}

            {!isLoading && available.length === 0 && (
              <p className="rounded-lg bg-surface-container-low p-3 text-center text-caption text-on-surface-variant">
                لا توجد مواعيد متاحة في هذا اليوم — جرّب يومًا آخر
              </p>
            )}

            {!isLoading && available.length > 0 && (
              <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pl-1">
                {available.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`rounded-lg border py-2 text-center text-body-md transition-all ${
                      time === t
                        ? "border-primary bg-primary-container text-white"
                        : "border-outline-variant hover:bg-primary-container hover:text-white"
                    }`}
                  >
                    {fmtTime(t)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 border-t border-outline-variant pt-6">
            <div className="flex items-center justify-between">
              <span className="text-body-md text-on-surface-variant">
                {visitType === "consultation" ? "رسوم الاستشارة" : "رسوم الكشف"}
              </span>
              <span className="text-headline-md text-primary">
                {(price ?? 0).toLocaleString("ar-EG")} ج.م
              </span>
            </div>

            <button
              onClick={goConfirm}
              disabled={(!!session && !time) || doctorOff}
              className="block w-full rounded-xl bg-primary-container py-4 text-center text-label-md text-white shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
            >
              {!session ? "سجّل الدخول للحجز" : time ? "متابعة" : "اختر موعدًا أولاً"}
            </button>

            {!!session && !isPatient && (
              <p className="text-center text-caption text-on-surface-variant">
                الحجز متاح لحسابات المرضى فقط
              </p>
            )}
          </div>
        </>
      )}

      {/* ═══════════ STEP 2 — confirm ═══════════ */}
      {step === 1 && (
        <>
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-surface-container-low p-4">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt={doctor.doctorName} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                <span className="material-symbols-outlined">stethoscope</span>
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-label-md font-bold text-on-surface">د. {doctor.doctorName}</p>
              <p className="truncate text-caption text-on-surface-variant">{doctor.specialization}</p>
            </div>
          </div>

          <div className="divide-y divide-outline-variant/40 rounded-xl border border-outline-variant/40 px-4">
            <SummaryRow
              icon={visitType === "consultation" ? "videocam" : "stethoscope"}
              label="نوع الزيارة"
              value={visitType === "consultation" ? "استشارة أونلاين" : "كشف"}
            />
            <SummaryRow icon="event" label="التاريخ" value={fmtDate(date)} />
            <SummaryRow icon="schedule" label="الوقت" value={time ? fmtTime(time) : "—"} />
            {doctor.address?.city && (
              <SummaryRow icon="location_on" label="المكان" value={doctor.address.city} />
            )}
          </div>

          <div className="mt-5 space-y-4 border-t border-outline-variant pt-5">
            <div className="flex items-center justify-between">
              <span className="text-body-md text-on-surface-variant">الإجمالي</span>
              <span className="text-headline-md text-primary">
                {(price ?? 0).toLocaleString("ar-EG")} ج.م
              </span>
            </div>

            {book.isError && (
              <p className="rounded-lg bg-error-container p-3 text-center text-caption text-on-error-container">
                تعذّر إتمام الحجز — قد يكون الموعد حُجز للتو. جرّب موعدًا آخر.
              </p>
            )}

            <button
              onClick={() => book.mutate()}
              disabled={book.isPending}
              className="block w-full rounded-xl bg-primary-container py-4 text-center text-label-md text-white shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
            >
              {book.isPending ? "جارٍ تأكيد الحجز…" : "تأكيد الحجز"}
            </button>

            <button
              onClick={() => setStep(0)}
              disabled={book.isPending}
              className="flex w-full items-center justify-center gap-1 py-1 text-caption text-on-surface-variant transition-colors hover:text-primary disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              تعديل الموعد
            </button>

            <p className="text-center text-caption text-on-surface-variant">
              * لا يتم خصم المبلغ إلا بعد إتمام الزيارة
            </p>
          </div>
        </>
      )}

      {/* ═══════════ STEP 3 — done ═══════════ */}
      {step === 2 && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <span
              className="material-symbols-outlined text-[36px] text-emerald-600"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
          </div>
          <h3 className="text-headline-md text-on-surface">تم تأكيد حجزك</h3>
          <p className="mt-1 text-body-md text-on-surface-variant">
            مع د. {doctor.doctorName}
          </p>

          <div className="mx-auto mt-4 max-w-xs rounded-xl bg-surface-container-low p-4 text-right">
            <SummaryRow icon="event" label="التاريخ" value={fmtDate(date)} />
            <SummaryRow icon="schedule" label="الوقت" value={time ? fmtTime(time) : "—"} />
          </div>

          <div className="mt-5 space-y-2">
            <Link
              href="/patient/appointments"
              className="block w-full rounded-xl bg-primary-container py-3.5 text-center text-label-md text-white transition-all hover:opacity-90"
            >
              عرض مواعيدي
            </Link>
            <button
              onClick={reset}
              className="w-full py-2 text-caption text-on-surface-variant transition-colors hover:text-primary"
            >
              حجز موعد آخر
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
