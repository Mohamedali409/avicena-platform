"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getDashboard, getDoctorAppointments } from "@/features/doctor/api";
import { useAuth } from "@/store/auth.store";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { DashboardToolbar } from "@/components/shared/DashboardToolbar";
import { StatCard } from "@/components/shared/StatCard";

const money = (n: number) => `${(n ?? 0).toLocaleString("ar-EG")} ج.م`;

// slotDate arrives in mixed formats ("2026_1_20" / "2026-08-01"); normalize both.
function parseSlotDate(s?: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split(/[_\-/]/).map((n) => parseInt(n, 10));
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export default function DoctorDashboard() {
  const name = useAuth((s) => s.session?.user.name);
  const { data, isLoading } = useQuery({
    queryKey: ["doctor-dashboard"],
    queryFn: getDashboard,
  });
  const { data: appts = [] } = useQuery({
    queryKey: ["doctor-appointments"],
    queryFn: getDoctorAppointments,
  });

  const [months, setMonths] = useState(6);

  const period = useMemo(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
    const inRange = appts.filter((a) => {
      const d = parseSlotDate(a.slotDate);
      return d != null && d >= from;
    });
    return {
      rows: inRange,
      booked: inRange.filter((a) => !a.cancelled).length,
      completed: inRange.filter((a) => a.isCompleted).length,
      cancelled: inRange.filter((a) => a.cancelled).length,
      revenue: inRange
        .filter((a) => a.isCompleted)
        .reduce((sum, a) => sum + (a.amount ?? 0), 0),
    };
  }, [appts, months]);

  const buildRows = (): string[][] => {
    const rows: string[][] = [];
    rows.push([`تقرير الطبيب — ${name ?? "Avicena"}`]);
    rows.push([`الفترة: آخر ${months} أشهر`]);
    rows.push([]);
    rows.push(["المؤشر", "القيمة"]);
    rows.push(["مواعيد الفترة", String(period.booked)]);
    rows.push(["مواعيد مكتملة", String(period.completed)]);
    rows.push(["مواعيد ملغاة", String(period.cancelled)]);
    rows.push(["إيرادات الفترة (ج.م)", String(period.revenue)]);
    rows.push(["إجمالي المرضى", String(data?.patients ?? 0)]);
    rows.push([]);
    rows.push(["المريض", "التاريخ", "الوقت", "المبلغ (ج.م)", "الحالة"]);
    period.rows.forEach((a) =>
      rows.push([
        a.userData?.name ?? "مريض",
        a.slotDate,
        a.slotTime,
        String(a.amount ?? 0),
        a.cancelled ? "ملغي" : a.isCompleted ? "مكتمل" : "قادم",
      ]),
    );
    return rows;
  };

  return (
    <div className="space-y-8">
      <DashboardHeader
        title={`أهلاً، ${name ?? "دكتور"} 🩺`}
        subtitle="ملخّص عيادتك وأهم الإجراءات السريعة"
        watermark="stethoscope"
        action={{ href: "/doctor/appointments", label: "إدارة المواعيد", icon: "calendar_month" }}
      />

      <DashboardToolbar
        months={months}
        onMonthsChange={setMonths}
        buildRows={buildRows}
        reportTitle={`تقرير الطبيب — ${name ?? "Avicena"}`}
        fileBase="avicena-doctor"
      />

      {/* Period stats */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon="calendar_month" tint="primary" label="مواعيد الفترة" value={period.booked} href="/doctor/appointments" />
        <StatCard icon="task_alt" tint="green" label="مواعيد مكتملة" value={period.completed} href="/doctor/appointments" />
        <StatCard icon="event_busy" tint="rose" label="مواعيد ملغاة" value={period.cancelled} href="/doctor/appointments" />
        <StatCard icon="payments" tint="amber" label="إيرادات الفترة" value={money(period.revenue)} />
      </section>

      {/* All-time totals */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon="groups" tint="blue" label="عدد المرضى" value={data?.patients ?? "—"} href="/doctor/patients" />
        <StatCard
          icon="clinical_notes"
          tint="primary"
          label="مرضى الاستشارات"
          value={data?.consultations_patients ?? "—"}
          href="/doctor/consultations"
        />
        <StatCard
          icon="account_balance_wallet"
          tint="green"
          label="أرباح المواعيد"
          value={data ? money(data.earnings_appointments) : "—"}
        />
        <StatCard
          icon="savings"
          tint="green"
          label="أرباح الاستشارات"
          value={data ? money(data.earnings_consultations) : "—"}
        />
      </section>

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-headline-md text-on-surface">إجراءات سريعة</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { label: "المواعيد", desc: "استعرض وأدر مواعيدك", icon: "calendar_month", href: "/doctor/appointments" },
            { label: "المحادثات", desc: "تواصل مع مرضاك + مساعد AI", icon: "forum", href: "/doctor/chat" },
            { label: "التقارير", desc: "اكتب واستعرض تقارير المرضى", icon: "description", href: "/doctor/reports" },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex flex-col gap-3 rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="material-symbols-outlined text-[32px] text-primary">{a.icon}</span>
              <div>
                <p className="text-label-md text-on-surface">{a.label}</p>
                <p className="mt-1 text-caption text-on-surface-variant">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentList title="أحدث المواعيد" rows={data?.lastAppointments} dateKey="slotDate" timeKey="slotTime" />
        <RecentList title="أحدث الاستشارات" rows={data?.lastConsultations} dateKey="consultDay" timeKey="consultTime" />
      </section>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ تحميل البيانات…</p>}
    </div>
  );
}

function RecentList({
  title,
  rows,
  dateKey,
  timeKey,
}: {
  title: string;
  rows?: Array<Record<string, unknown>>;
  dateKey: string;
  timeKey: string;
}) {
  return (
    <div className="rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card">
      <h2 className="mb-4 text-headline-md text-on-surface">{title}</h2>
      {!rows || rows.length === 0 ? (
        <p className="text-caption text-on-surface-variant">لا يوجد.</p>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between py-3 text-body-md">
              <span className="text-on-surface">
                {String((r.userData as { name?: string })?.name ?? "مريض")}
              </span>
              <span className="text-caption text-on-surface-variant">
                {String(r[dateKey] ?? "")} {String(r[timeKey] ?? "")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
