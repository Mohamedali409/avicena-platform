"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard, getAdminAppointments } from "@/features/admin/api";
import { useAuth } from "@/store/auth.store";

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

const ICON_TINT: Record<string, string> = {
  green: "bg-green-100 text-green-700",
  primary: "bg-primary-container/20 text-primary-container",
  amber: "bg-amber-100 text-amber-700",
  blue: "bg-blue-100 text-blue-700",
};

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
  const [exportOpen, setExportOpen] = useState(false);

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

  const fileName = (ext: string) =>
    `avicena-report-${new Date().toISOString().slice(0, 10)}.${ext}`;

  const triggerDownload = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const exportCSV = () => {
    const csv =
      "﻿" +
      buildRows()
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");
    triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), fileName("csv"));
    setExportOpen(false);
  };

  const exportExcel = () => {
    const body = buildRows()
      .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(String(c))}</td>`).join("")}</tr>`)
      .join("");
    const html = `<html dir="rtl"><head><meta charset="utf-8" /></head><body><table border="1">${body}</table></body></html>`;
    triggerDownload(
      new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8;" }),
      fileName("xls"),
    );
    setExportOpen(false);
  };

  const exportPrint = () => {
    const body = buildRows()
      .map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #ccc;padding:8px">${escapeHtml(String(c))}</td>`).join("")}</tr>`)
      .join("");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html dir="rtl"><head><meta charset="utf-8" /><title>تقرير Avicena</title><style>body{font-family:sans-serif;padding:24px}h1{font-size:20px}table{width:100%;border-collapse:collapse}</style></head><body><h1>تقرير Avicena</h1><table>${body}</table><scr` +
        `ipt>window.onload=function(){window.print()}</scr` +
        `ipt></body></html>`,
    );
    w.document.close();
    setExportOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-primary to-primary-container p-6 text-white shadow-card md:p-8">
        <div className="relative z-10">
          <h1 className="text-2xl font-bold md:text-3xl">مرحباً{adminName ? ` ${adminName}` : ""} 👋</h1>
          <p className="mt-1 text-white/85">نظرة شاملة على نشاط منصة Avicena اليوم</p>
        </div>
        <Link
          href="/admin/appointments"
          className="flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-label-md font-medium backdrop-blur transition-colors hover:bg-white/25"
        >
          <span className="material-symbols-outlined text-[20px]">calendar_month</span>
          إدارة المواعيد
        </Link>
      </header>

      {/* Toolbar: period filter + export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-on-surface-variant">calendar_month</span>
          <label htmlFor="period" className="text-caption text-on-surface-variant">الفترة:</label>
          <select
            id="period"
            value={monthsCount}
            onChange={(e) => setMonthsCount(Number(e.target.value))}
            className="rounded-xl border border-outline-variant bg-white px-3 py-2 text-label-md outline-none focus:border-primary"
          >
            <option value={3}>آخر 3 أشهر</option>
            <option value={6}>آخر 6 أشهر</option>
            <option value={12}>آخر 12 شهرًا</option>
          </select>
        </div>
        <div className="relative">
          <button
            onClick={() => setExportOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]">download</span>
            تصدير تقرير
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </button>
          {exportOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
              <div className="absolute left-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-outline-variant/60 bg-white py-1 shadow-card-hover">
                <ExportItem icon="table_view" label="CSV" onClick={exportCSV} />
                <ExportItem icon="grid_on" label="Excel (.xls)" onClick={exportExcel} />
                <ExportItem icon="print" label="طباعة / PDF" onClick={exportPrint} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stat cards */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((s) => (
          <Link
            key={s.key}
            href={s.href}
            className="flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <div className="flex items-start justify-between">
              <div className={`w-fit rounded-xl p-3 ${ICON_TINT[s.tint]}`}>
                <span className="material-symbols-outlined text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {s.icon}
                </span>
              </div>
              {s.key === "appointments" && chart.growth !== null && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    chart.growth >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {chart.growth >= 0 ? "trending_up" : "trending_down"}
                  </span>
                  {Math.abs(chart.growth)}%
                </span>
              )}
            </div>
            <div>
              <p className="mb-1 text-caption text-on-surface-variant">{s.title}</p>
              <p className="text-2xl font-bold text-on-surface">
                {isLoading ? "—" : (data?.[s.key] ?? 0)}
              </p>
            </div>
          </Link>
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

function ExportItem({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 px-4 py-2.5 text-right text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined text-[20px] text-on-surface-variant">{icon}</span>
      {label}
    </button>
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
