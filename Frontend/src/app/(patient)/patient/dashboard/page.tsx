"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getStats } from "@/features/patient/api";
import { listAppointments } from "@/features/booking/api";
import { useAuth } from "@/store/auth.store";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { StatCard, type StatTint } from "@/components/shared/StatCard";

const STAT_CARDS = [
  { key: "appointments", label: "المواعيد", icon: "calendar_month", href: "/patient/appointments", tint: "primary" },
  { key: "consultations", label: "الاستشارات", icon: "clinical_notes", href: "/patient/consultations", tint: "blue" },
  { key: "reports", label: "التقارير", icon: "description", href: "/patient/reports", tint: "green" },
] as const satisfies readonly {
  key: "appointments" | "consultations" | "reports";
  label: string;
  icon: string;
  href: string;
  tint: StatTint;
}[];

const ACTIONS = [
  {
    label: "احجز موعد",
    desc: "تصفّح الأطباء واحجز أقرب موعد",
    icon: "event_available",
    href: "/doctors",
    primary: true,
  },
  {
    label: "المحادثات",
    desc: "تواصل مع طبيبك قرب موعدك",
    icon: "forum",
    href: "/patient/chat",
    primary: false,
  },
  {
    label: "تقاريري الطبية",
    desc: "اطّلع على تقاريرك ونتائجك",
    icon: "description",
    href: "/patient/reports",
    primary: false,
  },
];

export default function PatientDashboard() {
  const name = useAuth((s) => s.session?.user.name);
  const { data: stats } = useQuery({
    queryKey: ["patient-stats"],
    queryFn: getStats,
  });
  const { data: appointments = [] } = useQuery({
    queryKey: ["appointments"],
    queryFn: () => listAppointments(1, 50),
  });
  const upcoming = appointments
    .filter((a) => !a.cancelled && !a.isCompleted)
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <DashboardHeader
        title={`أهلاً، ${name ?? "بك"} 👋`}
        subtitle="ملخّص نشاطك الصحي وأهم الإجراءات السريعة"
        watermark="favorite"
        action={{ href: "/doctors", label: "احجز موعد", icon: "event_available" }}
      />

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {STAT_CARDS.map((c) => (
          <StatCard
            key={c.key}
            icon={c.icon}
            label={c.label}
            tint={c.tint}
            href={c.href}
            value={stats ? (stats[c.key] ?? 0) : "—"}
          />
        ))}
      </section>

      {/* Upcoming appointments */}
      {upcoming.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-md text-on-surface">مواعيدك القادمة</h2>
            <Link href="/patient/appointments" className="text-caption text-primary hover:underline">
              عرض الكل
            </Link>
          </div>
          <ul className="space-y-2">
            {upcoming.map((a) => {
              const doc = a.docData as { doctorName?: string; specialization?: string } | undefined;
              return (
                <li
                  key={a._id}
                  className="flex items-center gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-low text-primary">
                    <span className="material-symbols-outlined">stethoscope</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-label-md text-on-surface">
                      د. {doc?.doctorName ?? "طبيب"}
                    </p>
                    <p className="text-caption text-on-surface-variant">
                      {a.slotDate} — {a.slotTime}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-headline-md text-on-surface">إجراءات سريعة</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ACTIONS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`group flex flex-col gap-3 rounded-2xl p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover ${
                a.primary
                  ? "bg-primary-container text-white"
                  : "border border-outline-variant/60 bg-white text-on-surface"
              }`}
            >
              <span
                className={`material-symbols-outlined text-[32px] ${
                  a.primary ? "text-white" : "text-primary"
                }`}
              >
                {a.icon}
              </span>
              <div>
                <p className="text-label-md">{a.label}</p>
                <p
                  className={`mt-1 text-caption ${
                    a.primary ? "text-white/80" : "text-on-surface-variant"
                  }`}
                >
                  {a.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
