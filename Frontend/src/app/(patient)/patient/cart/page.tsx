/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/features/pharmacy/cart.store";
import { createOrder } from "@/features/pharmacy/api";
import { getPharmacy } from "@/features/pharmacies/api";
import { openStatus } from "@/features/pharmacies/hours";
import { mediaUrl } from "@/lib/media";

const FALLBACK = "https://placehold.co/120x120/e0f2f1/0e7490?text=%F0%9F%92%8A";
const img = (raw?: string) => {
  const s = raw?.trim();
  if (s && !s.startsWith("data:")) return mediaUrl(s) ?? s;
  return FALLBACK;
};

export default function PatientCartPage() {
  const router = useRouter();
  const cart = useCart();
  const items = cart.items;

  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const [address, setAddress] = useState({ line1: "", city: "", phone: "" });
  const [coupon, setCoupon] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { data: pharmacy } = useQuery({
    queryKey: ["pharmacy", cart.pharmacyId],
    queryFn: () => getPharmacy(cart.pharmacyId as string),
    enabled: !!cart.pharmacyId,
  });

  const hasDelivery = pharmacy?.delivery?.available ?? true;
  const deliveryFee = pharmacy?.delivery?.fee ?? 0;
  const minOrder = pharmacy?.delivery?.minOrder ?? 0;
  const status = openStatus(pharmacy?.workingHours);

  // If this pharmacy has no delivery, force pickup.
  useEffect(() => {
    if (!hasDelivery) setMethod("pickup");
  }, [hasDelivery]);

  const subtotal = cart.total();
  const count = cart.count();
  const appliedDelivery = method === "delivery" ? deliveryFee : 0;
  const estimatedTotal = subtotal + appliedDelivery;
  const belowMin = method === "delivery" && minOrder > 0 && subtotal < minOrder;

  const canSubmit = useMemo(
    () => items.length > 0 && !busy && !belowMin,
    [items.length, busy, belowMin],
  );

  const submit = async () => {
    if (!cart.pharmacyId || items.length === 0) return;
    if (method === "delivery" && !address.line1.trim()) {
      setError("أدخل عنوان التوصيل");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { order, paymentSession } = await createOrder({
        pharmacyId: cart.pharmacyId,
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        fulfillment: { method, address: method === "delivery" ? address : undefined },
        payment: { method: payment },
        couponCode: coupon.trim() || undefined,
      });
      cart.clear();
      if (payment === "online" && paymentSession?.checkoutUrl) {
        window.location.href = paymentSession.checkoutUrl;
        return;
      }
      router.replace(`/patient/orders/${order._id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? "تعذّر إتمام الطلب");
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <span className="material-symbols-outlined text-[48px] text-outline">shopping_cart</span>
        <p className="mt-2 text-on-surface-variant">سلتك فارغة</p>
        <Link href="/pharmacies/products" className="mt-4 inline-block rounded-lg bg-primary-container px-5 py-2 text-label-md text-white hover:opacity-90">
          تصفّح الأدوية
        </Link>
      </div>
    );
  }

  const field = "w-full rounded-lg border border-outline-variant px-3 py-2.5 outline-none focus:border-primary";

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      {/* Left: pharmacy + items + fulfillment */}
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-on-surface">السلة</h1>

        {/* Pharmacy card */}
        <div className="flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-white p-4 shadow-card">
          <img src={img(pharmacy?.image)} alt="" className="h-14 w-14 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="font-bold text-on-surface">{cart.pharmacyName ?? pharmacy?.pharmacyName ?? "الصيدلية"}</p>
              {pharmacy && (
                <span className={`flex items-center gap-1 text-caption ${status.open ? "text-green-600" : "text-red-500"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${status.open ? "bg-green-500" : "bg-red-500"}`} />{status.label}
                </span>
              )}
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-caption text-on-surface-variant">
              {pharmacy?.address?.city && <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[15px]">location_on</span>{pharmacy.address.city}</span>}
              {hasDelivery ? <span className="flex items-center gap-1 text-primary"><span className="material-symbols-outlined text-[15px]">local_shipping</span>توصيل {deliveryFee} ج.م{pharmacy?.delivery?.etaMinutes ? ` · ${pharmacy.delivery.etaMinutes} د` : ""}</span> : <span>لا يوجد توصيل</span>}
            </p>
          </div>
          {cart.pharmacyId && (
            <Link href={`/pharmacies/${cart.pharmacyId}`} className="shrink-0 rounded-lg border border-primary px-3 py-1.5 text-caption text-primary hover:bg-primary hover:text-white">
              أضف المزيد
            </Link>
          )}
        </div>

        {/* Items */}
        <div className="divide-y divide-outline-variant/40 rounded-xl border border-outline-variant/40 bg-white shadow-card">
          {items.map((i) => (
            <div key={i.productId} className="flex items-center gap-3 p-4">
              <img src={img(i.image)} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
              <div className="min-w-0 flex-1">
                <p className="text-label-md font-bold text-on-surface">{i.name}</p>
                <p className="text-caption text-on-surface-variant">{i.price} ج.م × {i.qty} = <span className="font-bold text-primary">{i.price * i.qty} ج.م</span></p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => cart.setQty(i.productId, i.qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant">-</button>
                <span className="w-6 text-center">{i.qty}</span>
                <button onClick={() => cart.setQty(i.productId, i.qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant">+</button>
              </div>
              <button onClick={() => cart.remove(i.productId)} className="text-error hover:opacity-70" aria-label="حذف">
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          ))}
        </div>

        {/* Fulfillment */}
        <div className="space-y-4 rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
          <p className="text-label-lg font-bold text-on-surface">طريقة الاستلام</p>
          <div className="flex gap-2">
            <button onClick={() => hasDelivery && setMethod("delivery")} disabled={!hasDelivery}
              className={`flex-1 rounded-lg py-2 text-label-md transition-colors ${method === "delivery" ? "bg-primary-container text-white" : "border border-outline-variant text-on-surface-variant"} disabled:cursor-not-allowed disabled:opacity-40`}>
              توصيل {hasDelivery ? `(${deliveryFee} ج.م)` : "(غير متاح)"}
            </button>
            <button onClick={() => setMethod("pickup")}
              className={`flex-1 rounded-lg py-2 text-label-md transition-colors ${method === "pickup" ? "bg-primary-container text-white" : "border border-outline-variant text-on-surface-variant"}`}>
              استلام من الصيدلية
            </button>
          </div>

          {method === "delivery" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={field} placeholder="العنوان" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
              <input className={field} placeholder="المدينة" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              <input className={`${field} sm:col-span-2`} dir="ltr" placeholder="رقم الهاتف" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            </div>
          )}

          <p className="text-label-lg font-bold text-on-surface">طريقة الدفع</p>
          <div className="flex gap-2">
            {(["cod", "online"] as const).map((p) => (
              <button key={p} onClick={() => setPayment(p)}
                className={`flex-1 rounded-lg py-2 text-label-md transition-colors ${payment === p ? "bg-primary-container text-white" : "border border-outline-variant text-on-surface-variant"}`}>
                {p === "cod" ? "دفع عند الاستلام" : "دفع أونلاين"}
              </button>
            ))}
          </div>

          <input className={field} placeholder="كوبون خصم (اختياري)" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
        </div>
      </div>

      {/* Right: sticky summary */}
      <div className="lg:sticky lg:top-24 lg:h-fit">
        <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
          <p className="text-label-lg font-bold text-on-surface">ملخص الطلب</p>
          <div className="mt-4 space-y-2 text-body-md">
            <Row label={`الإجمالي الفرعي (${count} منتج)`} value={`${subtotal} ج.م`} />
            <Row label="رسوم التوصيل" value={method === "delivery" ? (deliveryFee ? `${deliveryFee} ج.م` : "مجانًا") : "—"} />
            <Row label="الخصم / الكوبون" value="يُحسب عند التأكيد" muted />
            <div className="my-2 border-t border-outline-variant/40" />
            <div className="flex items-center justify-between text-label-lg font-extrabold text-on-surface">
              <span>الإجمالي المتوقع</span>
              <span className="text-primary">{estimatedTotal} ج.م</span>
            </div>
          </div>

          {belowMin && (
            <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-caption text-amber-700">
              الحد الأدنى للتوصيل {minOrder} ج.م — أضف بـ {minOrder - subtotal} ج.م أخرى أو اختر الاستلام.
            </p>
          )}
          {error && <p className="mt-3 rounded-lg bg-error-container p-2 text-caption text-on-error-container">{error}</p>}

          <button onClick={submit} disabled={!canSubmit}
            className="mt-4 w-full rounded-lg bg-primary-container py-3 text-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50">
            {busy ? "جارٍ إتمام الطلب…" : "إتمام الطلب"}
          </button>
          <p className="mt-2 text-center text-caption text-on-surface-variant">الإجمالي النهائي يُحسب في الطلب بعد الخصم.</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-on-surface-variant">{label}</span>
      <span className={muted ? "text-caption text-on-surface-variant" : "font-bold text-on-surface"}>{value}</span>
    </div>
  );
}
