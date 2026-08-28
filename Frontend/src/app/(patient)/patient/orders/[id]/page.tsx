/* eslint-disable @next/next/no-img-element */
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyOrder, cancelMyOrder, type OrderStatus, type OrderPharmacy } from "@/features/pharmacy/api";
import { openStatus } from "@/features/pharmacies/hours";
import { mediaUrl } from "@/lib/media";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "قيد المراجعة" },
  { key: "confirmed", label: "مؤكّد" },
  { key: "preparing", label: "قيد التجهيز" },
  { key: "ready", label: "جاهز" },
  { key: "out_for_delivery", label: "قيد التوصيل" },
  { key: "completed", label: "مكتمل" },
];

const PAY_STATUS: Record<string, string> = {
  pending: "بانتظار الدفع",
  paid: "مدفوع",
  failed: "فشل الدفع",
  refunded: "مُسترجع",
};

const FALLBACK = "https://placehold.co/120x120/e0f2f1/0e7490?text=%F0%9F%92%8A";
const img = (raw?: string) => {
  const s = raw?.trim();
  if (s && !s.startsWith("data:")) return mediaUrl(s) ?? s;
  return FALLBACK;
};
const fmtDate = (s?: string) => {
  if (!s) return "";
  try {
    return new Date(s).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return s;
  }
};

export default function PatientOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ["my-order", id],
    queryFn: () => getMyOrder(id),
    enabled: !!id,
  });

  const cancelMut = useMutation({
    mutationFn: () => cancelMyOrder(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-order", id] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });

  if (isLoading) return <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>;
  if (!order) return <p className="text-caption text-error">الطلب غير موجود</p>;

  const cancellable = order.status === "pending" || order.status === "confirmed";
  const stepIndex = STEPS.findIndex((s) => s.key === order.status);
  const isDelivery = order.fulfillment?.method === "delivery";
  const ph = (typeof order.pharmacyId === "object" ? order.pharmacyId : undefined) as OrderPharmacy | undefined;
  const st = openStatus(ph?.workingHours);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/patient/orders" className="inline-flex items-center gap-1 text-caption text-primary hover:underline">
        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        طلباتي
      </Link>

      {/* Header + progress */}
      <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-on-surface">{order.orderNumber}</h1>
            <p className="mt-0.5 text-caption text-on-surface-variant">
              {isDelivery ? "توصيل" : "استلام من الصيدلية"} ·{" "}
              {order.payment?.method === "cod" ? "دفع عند الاستلام" : "دفع أونلاين"}
              {order.createdAt ? ` · ${fmtDate(order.createdAt)}` : ""}
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-caption font-bold text-primary">
            {STEPS.find((s) => s.key === order.status)?.label ?? (order.status === "cancelled" ? "ملغي" : order.status)}
          </span>
        </div>

        {order.status !== "cancelled" ? (
          <div className="mt-5 flex items-center justify-between">
            {STEPS.filter((s) => s.key !== "out_for_delivery" || isDelivery).map((s, i, arr) => {
              const done = STEPS.findIndex((x) => x.key === s.key) <= stepIndex;
              return (
                <div key={s.key} className="flex flex-1 flex-col items-center">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] ${done ? "bg-primary-container text-white" : "bg-surface-container-low text-on-surface-variant"}`}>
                    {done ? "✓" : i + 1}
                  </div>
                  <span className="mt-1 text-[10px] text-on-surface-variant">{s.label}</span>
                  {i < arr.length - 1 && <span className="sr-only">-</span>}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-error-container p-3 text-caption text-on-error-container">تم إلغاء هذا الطلب</p>
        )}
      </div>

      {/* Pharmacy */}
      {ph && (
        <div className="flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-white p-4 shadow-card">
          <img src={img(ph.image)} alt="" className="h-14 w-14 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
          <div className="min-w-0 flex-1">
            <p className="font-bold text-on-surface">{ph.pharmacyName ?? "الصيدلية"}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-caption text-on-surface-variant">
              {ph.address?.city && <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[15px]">location_on</span>{[ph.address.line1, ph.address.city].filter(Boolean).join("، ")}</span>}
              {ph.workingHours?.from && <span className={`flex items-center gap-1 ${st.open ? "text-green-600" : "text-red-500"}`}><span className={`h-1.5 w-1.5 rounded-full ${st.open ? "bg-green-500" : "bg-red-500"}`} />{st.label}</span>}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {ph.phone && (
              <a href={`tel:${ph.phone}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-primary hover:bg-primary hover:text-white" aria-label="اتصال">
                <span className="material-symbols-outlined text-[20px]">call</span>
              </a>
            )}
            <Link href={`/pharmacies/${ph._id}`} className="rounded-lg border border-primary px-3 py-1.5 text-caption text-primary hover:bg-primary hover:text-white">
              زيارة المتجر
            </Link>
          </div>
        </div>
      )}

      {/* Items + totals */}
      <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
        <ul className="divide-y divide-outline-variant/40">
          {order.items?.map((it, i) => (
            <li key={i} className="flex items-center justify-between py-2.5 text-body-md">
              <span className="text-on-surface">{it.name} <span className="text-on-surface-variant">× {it.qty}</span> <span className="text-caption text-on-surface-variant">({it.price} ج.م)</span></span>
              <span className="font-bold">{it.lineTotal} ج.م</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-outline-variant/40 pt-4 text-body-md">
          <div className="flex justify-between text-on-surface-variant"><span>الإجمالي الفرعي</span><span>{order.subtotal} ج.م</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>الخصم</span><span>- {order.discount} ج.م</span></div>}
          {order.deliveryFee > 0 && <div className="flex justify-between text-on-surface-variant"><span>رسوم التوصيل</span><span>{order.deliveryFee} ج.م</span></div>}
          <div className="flex justify-between text-label-lg font-bold text-on-surface"><span>الإجمالي</span><span className="text-primary">{order.total} ج.م</span></div>
        </div>
      </div>

      {/* Fulfillment + payment */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
          <p className="mb-2 flex items-center gap-2 text-label-lg font-bold text-on-surface">
            <span className="material-symbols-outlined text-[20px] text-primary">{isDelivery ? "local_shipping" : "storefront"}</span>
            {isDelivery ? "التوصيل" : "الاستلام"}
          </p>
          {isDelivery ? (
            <div className="text-body-md text-on-surface-variant">
              <p>{order.fulfillment?.address?.line1 || "—"}</p>
              {order.fulfillment?.address?.city && <p>{order.fulfillment.address.city}</p>}
              {order.fulfillment?.address?.phone && <p dir="ltr" className="text-left">{order.fulfillment.address.phone}</p>}
            </div>
          ) : (
            <p className="text-body-md text-on-surface-variant">
              الاستلام من {ph?.pharmacyName ?? "الصيدلية"}{ph?.address?.city ? ` — ${ph.address.city}` : ""}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
          <p className="mb-2 flex items-center gap-2 text-label-lg font-bold text-on-surface">
            <span className="material-symbols-outlined text-[20px] text-primary">payments</span>
            الدفع
          </p>
          <p className="text-body-md text-on-surface-variant">
            {order.payment?.method === "cod" ? "دفع عند الاستلام" : "دفع أونلاين"}
          </p>
          <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-caption font-bold ${order.payment?.status === "paid" ? "bg-green-50 text-green-700" : order.payment?.status === "failed" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}>
            {PAY_STATUS[order.payment?.status ?? "pending"] ?? order.payment?.status}
          </span>
        </div>
      </div>

      {cancellable && (
        <button onClick={() => cancelMut.mutate()} disabled={cancelMut.isPending}
          className="w-full rounded-lg border border-error py-2.5 text-label-md text-error transition-colors hover:bg-error-container/30 disabled:opacity-50">
          {cancelMut.isPending ? "جارٍ الإلغاء…" : "إلغاء الطلب"}
        </button>
      )}
    </div>
  );
}
