"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyLabOrders,
  cancelLabOrder,
  LAB_ORDER_STATUS,
  type LabOrder,
} from "@/features/labs/orders.api";
import { mediaUrl } from "@/lib/media";

const dateLabel = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("ar-EG", { dateStyle: "medium" }) : "";

const labName = (o: LabOrder) =>
  (typeof o.labId === "object" ? o.labId?.name : undefined) ?? o.labData?.name ?? "معمل";

export default function PatientLabOrdersPage() {
  const qc = useQueryClient();
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["my-lab-orders"],
    queryFn: getMyLabOrders,
  });
  const cancel = useMutation({
    mutationFn: (id: string) => cancelLabOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-lab-orders"] }),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">طلبات التحاليل</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">متابعة تحاليلك ونتائجها</p>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <div className="space-y-3">
        {orders.map((o) => {
          const st = LAB_ORDER_STATUS[o.status];
          const canCancel = o.status === "pending" || o.status === "confirmed";
          const result = mediaUrl(o.resultUrl);
          return (
            <div key={o._id} className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
                    <h2 className="truncate text-label-lg font-bold text-on-surface">{labName(o)}</h2>
                  </div>
                  <p className="mt-0.5 text-caption text-on-surface-variant">
                    {o.orderNumber} · {o.fulfillment?.method === "home" ? "سحب منزلي" : "زيارة المعمل"} · {dateLabel(o.createdAt)}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${st.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {o.tests.map((t, i) => (
                  <span key={i} className="rounded-full bg-surface-container-low px-2.5 py-1 text-caption text-on-surface">
                    {t.name} · {t.price} ج.م{t.duration ? ` · ${t.duration}` : ""}
                  </span>
                ))}
              </div>

              {/* fulfillment details */}
              <div className="mt-3 grid gap-2 rounded-xl bg-surface-container-low/60 p-3 text-caption text-on-surface-variant sm:grid-cols-2">
                {(o.fulfillment?.scheduledDate || o.fulfillment?.scheduledTime) && (
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary">event</span>
                    الموعد: {o.fulfillment?.scheduledDate}{o.fulfillment?.scheduledTime ? ` — ${o.fulfillment.scheduledTime}` : ""}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">{o.fulfillment?.method === "home" ? "home_health" : "location_on"}</span>
                  {o.fulfillment?.method === "home"
                    ? `سحب منزلي — ${[o.fulfillment?.address?.line1, o.fulfillment?.address?.city].filter(Boolean).join("، ") || "العنوان المسجّل"}`
                    : "زيارة المعمل"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">payments</span>
                  {o.payment?.status === "paid" ? "مدفوع" : "الدفع عند الاستلام"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/30 pt-3">
                <span className="text-label-md font-bold text-on-surface">الإجمالي: {o.total} ج.م</span>
                <div className="flex items-center gap-2">
                  {o.status === "completed" && result && (
                    <a
                      href={result}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-caption font-medium text-white transition-colors hover:bg-primary/90"
                    >
                      <span className="material-symbols-outlined text-[18px]">download</span>
                      تحميل النتائج
                    </a>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => cancel.mutate(o._id)}
                      disabled={cancel.isPending}
                      className="rounded-lg border border-error px-3 py-1.5 text-caption text-error transition-colors hover:bg-error-container/30 disabled:opacity-40"
                    >
                      إلغاء
                    </button>
                  )}
                </div>
              </div>

              {o.status === "rejected" && (
                <p className="mt-2 text-caption text-error">اعتذر المعمل عن تنفيذ هذا الطلب.</p>
              )}
            </div>
          );
        })}
      </div>

      {!isLoading && orders.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">biotech</span>
          <p className="text-body-md text-on-surface-variant">لا توجد طلبات تحاليل بعد.</p>
          <a href="/labs" className="mt-3 inline-block rounded-xl bg-primary px-5 py-2.5 text-label-md font-medium text-white transition-colors hover:bg-primary/90">
            تصفّح المعامل
          </a>
        </div>
      )}
    </div>
  );
}
