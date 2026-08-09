"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/features/admin/api";

const CARDS = [
  { key: "doctors", label: "الأطباء", icon: "stethoscope", href: "/admin/doctors", grad: "from-sky-500 to-blue-600" },
  { key: "users", label: "المستخدمون", icon: "groups", href: "/admin/users", grad: "from-teal-500 to-emerald-600" },
  { key: "labs", label: "المعامل", icon: "biotech", href: "/admin/labs", grad: "from-violet-500 to-purple-600" },
  { key: "appointments", label: "المواعيد", icon: "calendar_month", href: "/admin/appointments", grad: "from-amber-500 to-orange-600" },
  { key: "consultations", label: "الاستشارات", icon: "clinical_notes", href: "/admin/appointments", grad: "from-rose-500 to-pink-600" },
  { key: "reports", label: "التقارير", icon: "description", href: "/admin/reports", grad: "from-cyan-500 to-sky-600" },
] as const;

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: getAdminDashboard,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-primary to-primary-container p-6 text-white shadow-card md:p-8">
        <div className="relative z-10">
          <h1 className="text-2xl font-bold md:text-3xl">لوحة تحكم Avicena 👋</h1>
          <p className="mt-1 text-white/85">نظرة شاملة على نشاط المنصة اليوم</p>
        </div>
        <span className="material-symbols-outlined pointer-events-none absolute -left-4 -top-4 text-[140px] text-white/10">
          monitoring
        </span>
      </div>

      {/* Stat cards */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {CARDS.map((c) => (
          <Link
            key={c.key}
            href={c.href}
            className="group flex flex-col gap-3 rounded-2xl border border-outline-variant/40 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${c.grad} text-white shadow-sm transition-transform group-hover:scale-105`}
            >
              <span className="material-symbols-outlined text-[22px]">{c.icon}</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-on-surface">
                {isLoading ? "—" : (data?.[c.key] ?? 0)}
              </p>
              <p className="text-caption text-on-surface-variant">{c.label}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Recent activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ActivityPanel
          title="أحدث المواعيد"
          icon="event"
          loading={isLoading}
          rows={(data?.lastAppointment ?? []).map((a) => ({
            name: String((a.userData as { name?: string })?.name ?? "مريض"),
            meta: `${String(a.slotDate ?? "")} ${String(a.slotTime ?? "")}`,
          }))}
          empty="لا توجد مواعيد"
        />
        <ActivityPanel
          title="أحدث الاستشارات"
          icon="clinical_notes"
          loading={isLoading}
          rows={(data?.lastConsultation ?? []).map((c) => ({
            name: String((c.userData as { name?: string })?.name ?? "مريض"),
            meta: `${String(c.consultDay ?? "")} ${String(c.consultTime ?? "")}`,
          }))}
          empty="لا توجد استشارات"
        />
      </section>
    </div>
  );
}

function ActivityPanel({
  title,
  icon,
  loading,
  rows,
  empty,
}: {
  title: string;
  icon: string;
  loading: boolean;
  rows: { name: string; meta: string }[];
  empty: string;
}) {
  return (
    <div className="rounded-2xl border border-outline-variant/40 bg-white p-6 shadow-card">
      <div className="mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-[20px] text-primary">{icon}</span>
        <h2 className="text-label-lg font-bold text-on-surface">{title}</h2>
      </div>

      {loading ? (
        <p className="py-6 text-center text-caption text-on-surface-variant">جارٍ التحميل…</p>
      ) : rows.length === 0 ? (
        <p className="py-6 text-center text-caption text-on-surface-variant">{empty}</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((r, i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container/10 text-sm font-bold text-primary-container">
                {r.name.trim().charAt(0) || "؟"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-label-md text-on-surface">{r.name}</p>
              </div>
              <span className="text-caption text-on-surface-variant">{r.meta}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
