"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getPharmacyOrders, listInventory } from "@/features/pharmacy/api";
import type { Order, OrderStatus } from "@/features/pharmacy/api";
import { DashboardHeader } from "@/components/shared/DashboardHeader";
import { DashboardToolbar } from "@/components/shared/DashboardToolbar";
import { StatCard } from "@/components/shared/StatCard";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "جديد",
  confirmed: "مؤكّد",
  preparing: "قيد التجهيز",
  ready: "جاهز",
  out_for_delivery: "قيد التوصيل",
  completed: "مكتمل",
  cancelled: "ملغي",
};

const STATUS_CLASS: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  preparing: "bg-blue-100 text-blue-700",
  ready: "bg-teal-100 text-teal-700",
  out_for_delivery: "bg-teal-100 text-teal-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const IN_PROGRESS: OrderStatus[] = ["confirmed", "preparing", "ready", "out_for_delivery"];

export default function PharmacyDashboardPage() {
  const { data: orders = [] } = useQuery({
    queryKey: ["pharmacy-orders"],
    queryFn: () => getPharmacyOrders(),
  });
  const { data: inv } = useQuery({
    queryKey: ["pharmacy-inventory-count"],
    queryFn: () => listInventory(1, 1),
  });

  const [months, setMonths] = useState(6);

  // Everything below the toolbar reflects the selected period.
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
      active: inRange.filter((o) => IN_PROGRESS.includes(o.status)).length,
      revenue: inRange
        .filter((o) => o.status === "completed")
        .reduce((sum, o) => sum + (o.total ?? 0), 0),
    };
  }, [orders, months]);

  const buildRows = (): string[][] => {
    const rows: string[][] = [];
    rows.push(["تقرير الصيدلية — Avicena"]);
    rows.push([`الفترة: آخر ${months} أشهر`]);
    rows.push([]);
    rows.push(["المؤشر", "القيمة"]);
    rows.push(["طلبات جديدة", String(period.pending)]);
    rows.push(["قيد التنفيذ", String(period.active)]);
    rows.push(["إجمالي طلبات الفترة", String(period.orders.length)]);
    rows.push(["إيرادات الفترة (ج.م)", String(period.revenue)]);
    rows.push(["أصناف المخزون", String(inv?.total ?? 0)]);
    rows.push([]);
    rows.push(["رقم الطلب", "التاريخ", "عدد الأصناف", "الإجمالي (ج.م)", "الحالة"]);
    period.orders.forEach((o) =>
      rows.push([
        o.orderNumber,
        new Date(o.createdAt).toLocaleDateString("ar-EG"),
        String(o.items?.length ?? 0),
        String(o.total ?? 0),
        STATUS_LABEL[o.status],
      ]),
    );
    return rows;
  };

  return (
    <div className="space-y-8">
      <DashboardHeader
        title="لوحة تحكم الصيدلية 💊"
        subtitle="نظرة سريعة على طلباتك ومخزونك"
        watermark="local_pharmacy"
        action={{ href: "/pharmacy/orders", label: "إدارة الطلبات", icon: "receipt_long" }}
      />

      <DashboardToolbar
        months={months}
        onMonthsChange={setMonths}
        buildRows={buildRows}
        reportTitle="تقرير الصيدلية — Avicena"
        fileBase="avicena-pharmacy"
      />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard icon="fiber_new" tint="amber" label="طلبات جديدة" value={period.pending} href="/pharmacy/orders" />
        <StatCard icon="local_shipping" tint="blue" label="قيد التنفيذ" value={period.active} href="/pharmacy/orders" />
        <StatCard icon="receipt_long" tint="primary" label="طلبات الفترة" value={period.orders.length} href="/pharmacy/orders" />
        <StatCard
          icon="payments"
          tint="green"
          label="إيرادات الفترة"
          value={`${period.revenue.toLocaleString("ar-EG")} ج.م`}
        />
        <StatCard icon="inventory_2" tint="rose" label="أصناف المخزون" value={inv?.total ?? 0} href="/pharmacy/inventory" />
      </section>

      <div className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-label-lg font-bold text-on-surface">أحدث الطلبات</h2>
          <Link href="/pharmacy/orders" className="text-caption text-primary hover:underline">
            عرض الكل
          </Link>
        </div>

        {period.orders.length === 0 ? (
          <p className="py-8 text-center text-caption text-on-surface-variant">
            لا توجد طلبات في هذه الفترة
          </p>
        ) : (
          <ul className="divide-y divide-outline-variant/40">
            {period.orders.slice(0, 6).map((o: Order) => (
              <li key={o._id}>
                <Link
                  href={`/pharmacy/orders/${o._id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-surface-container-low"
                >
                  <div className="min-w-0">
                    <p className="text-label-md text-on-surface">{o.orderNumber}</p>
                    <p className="truncate text-caption text-on-surface-variant">
                      {o.items?.length ?? 0} صنف ·{" "}
                      {o.fulfillment?.method === "delivery" ? "توصيل" : "استلام"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-label-md text-on-surface">{o.total} ج.م</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_CLASS[o.status]}`}
                    >
                      {STATUS_LABEL[o.status]}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
