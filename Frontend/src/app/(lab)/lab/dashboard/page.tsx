"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getLabProfile } from "@/features/labs/portal.api";
import { getLabOrders, LAB_ORDER_STATUS } from "@/features/labs/orders.api";
import type { LabOrder } from "@/features/labs/orders.api";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { DashboardToolbar } from "@/components/shared/DashboardToolbar";
import { StatCard } from "@/components/shared/StatCard";

export default function LabDashboard() {
  const { data: lab, isLoading } = useQuery({
    queryKey: ["lab-profile"],
    queryFn: getLabProfile,
  });
  const { data: orders = [] } = useQuery({
    queryKey: ["lab-orders"],
    queryFn: () => getLabOrders(),
  });

  const [months, setMonths] = useState(6);

  const testsCount = lab?.tests?.length ?? 0;
  const hours = lab?.workingHours
    ? `${lab.workingHours.from} - ${lab.workingHours.to}`
    : "—";

  const period = useMemo(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
    const inRange = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return !isNaN(d.getTime()) && d >= from;
    });
    return {
      orders: inRange,
      pending: inRange.filter((o) => o.status === "pending").length,
      completed: inRange.filter((o) => o.status === "completed").length,
      revenue: inRange
        .filter((o) => o.status === "completed")
        .reduce((sum, o) => sum + (o.total ?? 0), 0),
    };
  }, [orders, months]);

  const buildRows = (): string[][] => {
    const rows: string[][] = [];
    rows.push([`تقرير المعمل — ${lab?.name ?? "Avicena"}`]);
    rows.push([`الفترة: آخر ${months} أشهر`]);
    rows.push([]);
    rows.push(["المؤشر", "القيمة"]);
    rows.push(["طلبات قيد الانتظار", String(period.pending)]);
    rows.push(["طلبات مكتملة", String(period.completed)]);
    rows.push(["إجمالي طلبات الفترة", String(period.orders.length)]);
    rows.push(["إيرادات الفترة (ج.م)", String(period.revenue)]);
    rows.push(["عدد التحاليل بالكتالوج", String(testsCount)]);
    rows.push([]);
    rows.push(["رقم الطلب", "التاريخ", "عدد التحاليل", "الإجمالي (ج.م)", "الحالة"]);
    period.orders.forEach((o) =>
      rows.push([
        o.orderNumber,
        new Date(o.createdAt).toLocaleDateString("ar-EG"),
        String(o.tests?.length ?? 0),
        String(o.total ?? 0),
        LAB_ORDER_STATUS[o.status].label,
      ]),
    );
    return rows;
  };

  return (
    <div className="space-y-8">
      <DashboardHeader
        title={lab ? lab.name : "لوحة تحكم المعمل"}
        subtitle="ملخّص طلبات التحاليل والكتالوج وحالة التوثيق"
        watermark="biotech"
        action={{ href: "/lab/orders", label: "إدارة الطلبات", icon: "receipt_long" }}
      />

      <DashboardToolbar
        months={months}
        onMonthsChange={setMonths}
        buildRows={buildRows}
        reportTitle={`تقرير المعمل — ${lab?.name ?? "Avicena"}`}
        fileBase="avicena-lab"
      />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard icon="pending_actions" tint="amber" label="قيد الانتظار" value={period.pending} href="/lab/orders" />
        <StatCard icon="task_alt" tint="green" label="طلبات مكتملة" value={period.completed} href="/lab/orders" />
        <StatCard icon="receipt_long" tint="primary" label="طلبات الفترة" value={period.orders.length} href="/lab/orders" />
        <StatCard
          icon="payments"
          tint="green"
          label="إيرادات الفترة"
          value={`${period.revenue.toLocaleString("ar-EG")} ج.م`}
        />
        <StatCard icon="labs" tint="blue" label="عدد التحاليل" value={testsCount} href="/lab/tests" />
        <StatCard
          icon={lab?.isVerified ? "verified" : "pending"}
          tint={lab?.isVerified ? "green" : "rose"}
          label="حالة التوثيق"
          value={lab?.isVerified ? "موثّق" : "قيد المراجعة"}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-label-lg font-bold text-on-surface">أحدث الطلبات</h2>
            <Link href="/lab/orders" className="text-caption text-primary hover:underline">
              عرض الكل
            </Link>
          </div>

          {isLoading ? (
            <p className="py-8 text-center text-caption text-on-surface-variant">جارٍ التحميل…</p>
          ) : period.orders.length === 0 ? (
            <p className="py-8 text-center text-caption text-on-surface-variant">
              لا توجد طلبات في هذه الفترة
            </p>
          ) : (
            <ul className="divide-y divide-outline-variant/40">
              {period.orders.slice(0, 6).map((o: LabOrder) => (
                <li key={o._id}>
                  <Link
                    href="/lab/orders"
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-surface-container-low"
                  >
                    <div className="min-w-0">
                      <p className="text-label-md text-on-surface">{o.orderNumber}</p>
                      <p className="truncate text-caption text-on-surface-variant">
                        {o.tests?.length ?? 0} تحليل ·{" "}
                        {o.fulfillment?.method === "home" ? "سحب منزلي" : "زيارة المعمل"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-label-md text-on-surface">{o.total} ج.م</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${LAB_ORDER_STATUS[o.status].cls}`}
                      >
                        {LAB_ORDER_STATUS[o.status].label}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick actions + working hours */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card">
            <p className="text-caption text-on-surface-variant">ساعات العمل</p>
            <p className="mt-1 text-label-lg font-bold text-on-surface">{hours}</p>
          </div>

          {[
            { label: "ملف المعمل", desc: "حدّث بيانات معملك", icon: "biotech", href: "/lab/profile" },
            { label: "قائمة التحاليل", desc: "أدر التحاليل والأسعار", icon: "labs", href: "/lab/tests" },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex items-center gap-4 rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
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
    </div>
  );
}
