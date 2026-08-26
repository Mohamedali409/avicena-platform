"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard, getAdminAppointments } from "@/features/admin/api";
import { useAuth } from "@/store/auth.store";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { DashboardToolbar } from "@/components/shared/DashboardToolbar";
import { StatCard } from "@/components/shared/StatCard";

// Stat cards — Shorouk's admin look (tinted icon box + big value), our real data.
const STATS = [
  { key: "doctors", title: "إجمالي الأطباء", icon: "medical_services", href: "/admin/doctors", tint: "green" },
  { key: "users", title: "إجمالي المرضى", icon: "group", href: "/admin/users", tint: "primary" },
  { key: "appointments", title: "المواعيد", icon: "calendar_today", href: "/admin/appointments", tint: "amber" },
  { key: "consultations", title: "الاستشارات", icon: "clinical_notes", href: "/admin/appointments", tint: "blue" },
  { key: "labs", title: "المعامل", icon: "biotech", href: "/admin/labs", tint: "green" },
  { key: "reports", title: "التقارير", icon: "description", href: "/admin/reports", tint: "primary" },
  { key: "pharmacies", title: "الصيدليات", icon: "local_pharmacy", href: "/admin/pharmacies", tint: "blue" },
  { key: "pharmacyOrders", title: "طلبات الصيدلية", icon: "shopping_bag", href: "/admin/pharmacies", tint: "amber" },
] as const;

// slotDate comes in mixed formats ("2026_1_20" / "2026-08-01"); normalize both.
function parseSlotDate(s?: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split(/[_\-/]/).map((n) => parseInt(n, 10));
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export default function AdminDashboard() {
  const adminName = useAuth((s) => s.session?.user.name);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: getAdminDashboard,
  });
  const { data: appts = [] } = useQuery({
    queryKey: ["admin-appointments"],
    queryFn: getAdminAppointments,
  });

  // Date-range filter for the charts (number of trailing months).
  const [monthsCount, setMonthsCount] = useState(6);

  // Real appointment counts + revenue (from appointment amounts) per month.
  const chart = useMemo(() => {
    const now = new Date();
    const n = monthsCount;
    const months = Array.from({ length: n }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
      return { label: d.toLocaleDateString("ar-EG", { month: "long" }), y: d.getFullYear(), m: d.getMonth() + 1 };
    });
    const counts = months.map(() => 0);
    const revenue = months.map(() => 0);
    for (const a of appts) {
      const dt = parseSlotDate(a.slotDate);
      if (!dt) continue;
      const idx = months.findIndex((mo) => mo.y === dt.getFullYear() && mo.m === dt.getMonth() + 1);
      if (idx === -1) continue;
      if (!a.cancelled) counts[idx] += 1;
      if (a.isCompleted) revenue[idx] += a.amount || 0;
    }
    const cur = counts[n - 1];
    const prev = counts[n - 2] ?? 0;
    const growth = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null;
    return {
      appts: months.map((mo, i) => ({ label: mo.label, value: counts[i] })),
      revenue: months.map((mo, i) => ({ label: mo.label, value: revenue[i] })),
      growth,
      totalRevenue: revenue.reduce((s, v) => s + v, 0),
    };
  }, [appts, monthsCount]);

  // Client-side export of the dashboard summary + monthly breakdown.
  const buildRows = (): string[][] => {
    const rows: string[][] = [];
    rows.push(["تقرير Avicena"]);
    rows.push([`الفترة: آخر ${monthsCount} أشهر`]);
    rows.push([]);
    rows.push(["المؤشر", "القيمة"]);
    STATS.forEach((s) => rows.push([s.title, String(data?.[s.key] ?? 0)]));
    rows.push([]);
    rows.push(["الشهر", "المواعيد", "الإيرادات (ج.م)"]);
    chart.appts.forEach((mo, i) =>
      rows.push([mo.label, String(mo.value), String(chart.revenue[i].value)]),
    );
    rows.push(["الإجمالي", "", String(chart.totalRevenue)]);
    return rows;
  };

  return (
    <div className="space-y-8">
      <DashboardHeader
        title={`مرحباً${adminName ? ` ${adminName}` : ""} 👋`}
        subtitle="نظرة شاملة على نشاط منصة Avicena اليوم"
        action={{ href: "/admin/appointments", label: "إدارة المواعيد", icon: "calendar_month" }}
      />

      <DashboardToolbar
        months={monthsCount}
        onMonthsChange={setMonthsCount}
        buildRows={buildRows}
        reportTitle="تقرير Avicena"
      />

      {/* Stat cards */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((s) => (
          <StatCard
            key={s.key}
            icon={s.icon}
            label={s.title}
            tint={s.tint}
            href={s.href}
            value={isLoading ? "—" : (data?.[s.key] ?? 0)}
            trend={s.key === "appointments" ? chart.growth : null}
          />
        ))}
      </section>

      {/* Monthly appointments chart + recent appointments */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="المواعيد الشهرية"
          subtitle={`إحصائيات المواعيد المحجوزة — آخر ${monthsCount} أشهر`}
        >
          <BarChart data={chart.appts} />
        </ChartCard>

        <ActivityFeed
          title="أحدث المواعيد"
          live
          loading={isLoading}
          empty="لا توجد مواعيد"
          moreHref="/admin/appointments"
          items={(data?.lastAppointment ?? []).map((a) => ({
            type: "success" as const,
            title: String((a.userData as { name?: string })?.name ?? "مريض"),
            time: `${String(a.slotDate ?? "")} ${String(a.slotTime ?? "")}`,
          }))}
        />
      </section>

      {/* Revenue analysis + recent consultations */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="تحليل الإيرادات"
          subtitle={`إجمالي إيرادات المواعيد المكتملة — آخر ${monthsCount} أشهر`}
          headerExtra={
            <div className="text-left">
              <p className="text-2xl font-bold text-emerald-600">{chart.totalRevenue.toLocaleString("ar-EG")}</p>
              <p className="text-[11px] font-medium text-on-surface-variant">ج.م إجمالي</p>
            </div>
          }
        >
          <BarChart data={chart.revenue} color="emerald" money />
        </ChartCard>

        <ActivityFeed
          title="أحدث الاستشارات"
          loading={isLoading}
          empty="لا توجد استشارات"
          items={(data?.lastConsultation ?? []).map((c) => ({
            type: "pending" as const,
            title: String((c.userData as { name?: string })?.name ?? "مريض"),
            time: `${String(c.consultDay ?? "")} ${String(c.consultTime ?? "")}`,
          }))}
        />
      </section>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  className,
  headerExtra,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
  headerExtra?: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card ${className ?? ""}`}>
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-on-surface">{title}</h3>
          <p className="mt-0.5 text-caption text-on-surface-variant">{subtitle}</p>
        </div>
        {headerExtra}
      </div>
      {children}
    </div>
  );
}

function BarChart({
  data,
  color = "primary",
  money,
}: {
  data: { label: string; value: number }[];
  color?: "primary" | "emerald";
  money?: boolean;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const peak = Math.max(...data.map((d) => d.value));
  const bar = color === "emerald" ? "bg-emerald-500" : "bg-primary";
  const barDim = color === "emerald" ? "bg-emerald-500/20" : "bg-primary-container/25";
  const pill = color === "emerald" ? "bg-emerald-600" : "bg-primary";

  if (peak === 0) {
    return (
      <div className="flex h-56 flex-col items-center justify-center gap-2 text-on-surface-variant">
        <span className="material-symbols-outlined text-4xl">bar_chart</span>
        <p className="text-caption">لا توجد بيانات كافية بعد</p>
      </div>
    );
  }

  return (
    <div className="flex h-56 items-end gap-2 sm:gap-4">
      {data.map((d) => {
        const isPeak = d.value === peak && d.value > 0;
        const h = Math.max(4, Math.round((d.value / max) * 100));
        return (
          <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            {isPeak && (
              <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white ${pill}`}>
                {money ? d.value.toLocaleString("ar-EG") : d.value}
              </span>
            )}
            <div
              className={`w-full rounded-t-lg transition-all ${isPeak ? bar : barDim}`}
              style={{ height: `${h}%` }}
            />
            <span className="text-[11px] font-medium text-on-surface-variant">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

type FeedItem = { type: "success" | "pending" | "danger"; title: string; time: string };

function ActivityFeed({
  title,
  items,
  loading,
  empty,
  live,
  moreHref,
}: {
  title: string;
  items: FeedItem[];
  loading: boolean;
  empty: string;
  live?: boolean;
  moreHref?: string;
}) {
  const dot: Record<FeedItem["type"], string> = {
    success: "bg-emerald-500 ring-emerald-100",
    pending: "bg-amber-500 ring-amber-100",
    danger: "bg-error ring-error-container/40",
  };

  return (
    <div className="flex flex-col rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-bold text-on-surface">{title}</h3>
        {live && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />}
      </div>

      {loading ? (
        <p className="py-6 text-center text-caption text-on-surface-variant">جارٍ التحميل…</p>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-caption text-on-surface-variant">{empty}</p>
      ) : (
        <div className="space-y-5">
          {items.map((it, i) => (
            <div key={i} className="group flex items-start gap-4">
              <div className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${dot[it.type]}`} />
              <div className="flex-1 border-b border-outline-variant/30 pb-4">
                <p className="text-sm font-semibold text-on-surface transition-colors group-hover:text-primary">
                  {it.title}
                </p>
                <span className="mt-1 block text-[11px] font-medium text-outline">{it.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {moreHref && items.length > 0 && (
        <Link
          href={moreHref}
          className="mt-4 rounded-xl bg-surface-container-low py-2.5 text-center text-label-md font-medium text-primary transition-colors hover:bg-primary-container/20"
        >
          مشاهدة الكل
        </Link>
      )}
    </div>
  );
}
