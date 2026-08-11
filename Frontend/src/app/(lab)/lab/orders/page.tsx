"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getLabOrders,
  updateLabOrderStatus,
  LAB_ORDER_STATUS,
  type LabOrder,
  type LabOrderStatus,
} from "@/features/labs/orders.api";

const dateLabel = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })
    : "";

const patientName = (o: LabOrder) =>
  (typeof o.userId === "object" ? o.userId?.name : undefined) ?? o.userData?.name ?? "مريض";

export default function LabOrdersPage() {
  const qc = useQueryClient();
  const [completing, setCompleting] = useState<LabOrder | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["lab-orders"],
    queryFn: () => getLabOrders(),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["lab-orders"] });
  const advance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: LabOrderStatus }) =>
      updateLabOrderStatus(id, status),
    onSuccess: invalidate,
  });

  const pending = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-on-surface md:text-3xl">طلبات التحاليل</h1>
          <p className="mt-1 text-body-md text-on-surface-variant">استقبل الطلبات وأدرها حتى تسليم النتائج</p>
        </div>
        <span className="rounded-xl bg-primary-container/15 px-3 py-1.5 text-label-md font-bold text-primary">
          {pending} طلب معلّق
        </span>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <div className="space-y-3">
        {orders.map((o) => {
          const st = LAB_ORDER_STATUS[o.status];
          return (
            <div key={o._id} className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                      <span className="material-symbols-outlined text-[20px]">person</span>
                    </div>
                    <div>
                      <h2 className="truncate text-label-lg font-bold text-on-surface">{patientName(o)}</h2>
                      <p className="text-caption text-on-surface-variant">{o.orderNumber} · {dateLabel(o.createdAt)}</p>
                    </div>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${st.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {o.tests.map((t, i) => (
                  <span key={i} className="rounded-full bg-surface-container-low px-2.5 py-1 text-caption text-on-surface">
                    {t.name} · {t.price} ج.م
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/30 pt-3">
                <div className="text-caption text-on-surface-variant">
                  <span className="font-bold text-on-surface">{o.total} ج.م</span>
                  {" · "}
                  {o.fulfillment?.method === "home" ? "سحب منزلي" : "زيارة المعمل"}
                  {o.fulfillment?.address?.phone ? ` · ${o.fulfillment.address.phone}` : ""}
                </div>

                <div className="flex items-center gap-2">
                  {o.status === "pending" && (
                    <>
                      <button
                        onClick={() => advance.mutate({ id: o._id, status: "confirmed" })}
                        disabled={advance.isPending}
                        className="rounded-lg bg-primary px-4 py-2 text-label-md font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-40"
                      >
                        قبول
                      </button>
                      <button
                        onClick={() => advance.mutate({ id: o._id, status: "rejected" })}
                        disabled={advance.isPending}
                        className="rounded-lg border border-error px-4 py-2 text-label-md text-error transition-colors hover:bg-error-container/30 disabled:opacity-40"
                      >
                        رفض
                      </button>
                    </>
                  )}
                  {o.status === "confirmed" && (
                    <button
                      onClick={() => advance.mutate({ id: o._id, status: "sample_collected" })}
                      disabled={advance.isPending}
                      className="rounded-lg bg-primary px-4 py-2 text-label-md font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-40"
                    >
                      تم سحب العينة
                    </button>
                  )}
                  {o.status === "sample_collected" && (
                    <button
                      onClick={() => setCompleting(o)}
                      className="rounded-lg bg-primary px-4 py-2 text-label-md font-medium text-white transition-colors hover:bg-primary/90"
                    >
                      إتمام ورفع النتائج
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!isLoading && orders.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">inbox</span>
          <p className="text-body-md text-on-surface-variant">لا توجد طلبات بعد.</p>
        </div>
      )}

      {completing && (
        <CompleteModal
          order={completing}
          onClose={() => setCompleting(null)}
          onDone={() => {
            invalidate();
            setCompleting(null);
          }}
        />
      )}
    </div>
  );
}

function CompleteModal({
  order,
  onClose,
  onDone,
}: {
  order: LabOrder;
  onClose: () => void;
  onDone: () => void;
}) {
  const [resultUrl, setResultUrl] = useState("");
  const complete = useMutation({
    mutationFn: () =>
      updateLabOrderStatus(order._id, "completed", { resultUrl: resultUrl.trim() || undefined }),
    onSuccess: onDone,
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card-hover" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-1 text-lg font-bold text-on-surface">إتمام الطلب {order.orderNumber}</h2>
        <p className="mb-4 text-caption text-on-surface-variant">أضِف رابط ملف النتائج (اختياري) ثم أكمِل الطلب.</p>
        <input
          value={resultUrl}
          onChange={(e) => setResultUrl(e.target.value)}
          placeholder="رابط النتائج (PDF)"
          className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-body-md outline-none focus:border-primary"
          dir="ltr"
        />
        {complete.isError && <p className="mt-2 text-caption text-error">تعذّر الإتمام، حاول مجددًا.</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-label-md text-on-surface-variant hover:bg-surface-container-low">إلغاء</button>
          <button
            onClick={() => complete.mutate()}
            disabled={complete.isPending}
            className="rounded-lg bg-primary px-5 py-2 text-label-md font-medium text-white disabled:opacity-40"
          >
            {complete.isPending ? "جارٍ…" : "إتمام"}
          </button>
        </div>
      </div>
    </div>
  );
}
