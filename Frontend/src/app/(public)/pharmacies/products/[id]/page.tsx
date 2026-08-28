/* eslint-disable @next/next/no-img-element */
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getProductDetail, type ProductOffer } from "@/features/pharmacies/api";
import { useCart } from "@/features/pharmacy/cart.store";
import { openStatus } from "@/features/pharmacies/hours";
import { GOVERNORATES } from "@/features/home/taxonomy";
import { mediaUrl } from "@/lib/media";

const FALLBACK = "https://placehold.co/600x600/e0f2f1/0e7490?text=%F0%9F%92%8A";
const img = (raw?: string) => {
  const s = raw?.trim();
  if (s && !s.startsWith("data:")) return mediaUrl(s) ?? s;
  return FALLBACK;
};

function DetailInner() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const cart = useCart();
  const [governorate, setGovernorate] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["product-detail", id, governorate],
    queryFn: () => getProductDetail(id, governorate || undefined),
    enabled: !!id,
  });

  const product = data?.product;
  const offers = data?.offers ?? [];
  const minPrice = offers.length ? Math.min(...offers.map((o) => o.price)) : product?.referencePrice ?? 0;

  const orderFrom = (o: ProductOffer) => {
    if (!product) return;
    cart.add(o.pharmacyId, o.pharmacyName, { productId: product._id, name: product.name, price: o.price, image: product.image });
    router.push(`/pharmacies/${o.pharmacyId}`);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-container-max px-margin-mobile py-10 md:px-margin-desktop">
        <div className="h-72 animate-pulse rounded-2xl bg-surface-container-low" />
      </div>
    );
  }
  if (!product) {
    return (
      <div className="mx-auto max-w-container-max px-margin-mobile py-16 text-center md:px-margin-desktop">
        <span className="material-symbols-outlined text-[48px] text-on-surface-variant">error</span>
        <p className="mt-2 text-body-md text-on-surface-variant">المنتج غير موجود.</p>
        <Link href="/pharmacies/products" className="mt-4 inline-block rounded-lg border border-primary px-5 py-2 text-label-md text-primary hover:bg-primary hover:text-white">العودة للأدوية</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent pb-16 text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 md:px-margin-desktop md:py-10">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-caption text-on-surface-variant">
          <Link href="/pharmacies" className="hover:text-primary">الصيدليات</Link>
          <span>/</span>
          <Link href="/pharmacies/products" className="hover:text-primary">الأدوية والمنتجات</Link>
          <span>/</span>
          <span className="truncate">{product.name}</span>
        </div>

        {/* Product hero */}
        <div className="mb-6 grid grid-cols-1 gap-6 rounded-2xl bg-white p-5 shadow-card md:grid-cols-[240px_1fr] md:p-6">
          <div className="mx-auto w-full max-w-[240px]">
            <img src={img(product.image)} alt={product.name} className="aspect-square w-full rounded-xl object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-headline-lg text-on-surface">{product.name}</h1>
              {product.requiresPrescription && (
                <span className="flex items-center gap-1 rounded-full bg-error/10 px-2.5 py-0.5 text-caption font-bold text-error">
                  <span className="material-symbols-outlined text-[16px]">description</span>تحتاج روشتة
                </span>
              )}
            </div>
            {product.category && <p className="mt-1 text-body-md text-primary">{product.category}</p>}

            {/* attributes */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Attr label="المادة الفعّالة" value={product.activeIngredient} icon="science" />
              <Attr label="التركيز" value={product.strength} icon="straighten" />
              <Attr label="الشركة" value={product.manufacturer} icon="factory" />
            </div>

            {product.description && (
              <p className="mt-4 text-body-md leading-relaxed text-on-surface-variant">{product.description}</p>
            )}

            <div className="mt-5 flex items-center gap-4 border-t border-outline-variant/40 pt-4">
              <div>
                <p className="text-caption text-on-surface-variant">يبدأ من</p>
                <p className="text-headline-md font-extrabold text-primary">{minPrice} <span className="text-body-md font-normal">ج.م</span></p>
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">التوفّر</p>
                <p className="text-label-lg font-bold text-on-surface">{offers.length} صيدلية</p>
              </div>
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-headline-md text-on-surface">الصيدليات المتوفّر فيها</h2>
          <select value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="rounded-lg border border-outline-variant bg-white px-4 py-2 text-label-md focus:border-primary focus:ring-primary">
            <option value="">كل المحافظات</option>
            {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        {offers.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-card">
            <span className="material-symbols-outlined text-[42px] text-on-surface-variant">production_quantity_limits</span>
            <p className="mt-2 text-body-md text-on-surface-variant">غير متوفّر حاليًا{governorate ? ` في ${governorate}` : ""}.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {offers.map((o, i) => {
              const st = openStatus(o.workingHours);
              return (
                <div key={o.pharmacyId + i} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-card">
                  <Link href={`/pharmacies/${o.pharmacyId}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <img src={img(o.image)} alt="" className="h-12 w-12 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-bold text-on-surface">
                        {o.pharmacyName}
                        {i === 0 && offers.length > 1 && <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">الأرخص</span>}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-on-surface-variant">
                        <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[15px]">location_on</span>{o.city || "—"}</span>
                        <span className={`flex items-center gap-1 ${st.open ? "text-green-600" : "text-red-500"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${st.open ? "bg-green-500" : "bg-red-500"}`} />{st.label}
                        </span>
                        {o.delivery ? <span className="flex items-center gap-1 text-primary"><span className="material-symbols-outlined text-[15px]">local_shipping</span>توصيل</span> : null}
                        {o.stock > 0 && o.stock <= 20 ? <span className="text-amber-600">باقي {o.stock}</span> : null}
                      </p>
                    </div>
                  </Link>
                  <div className="text-label-lg font-extrabold text-primary">{o.price} <span className="text-caption font-normal">ج.م</span></div>
                  <button onClick={() => orderFrom(o)} disabled={o.stock <= 0} className="flex items-center gap-1 rounded-lg bg-primary-container px-4 py-2 text-label-md text-white transition-all hover:opacity-90 disabled:opacity-40">
                    <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                    {o.stock <= 0 ? "غير متوفر" : "اطلب"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function Attr({ label, value, icon }: { label: string; value?: string; icon: string }) {
  if (!value) return null;
  return (
    <div className="rounded-lg bg-surface-container-low p-3">
      <p className="flex items-center gap-1 text-caption text-on-surface-variant">
        <span className="material-symbols-outlined text-[16px]">{icon}</span>{label}
      </p>
      <p className="mt-0.5 text-label-md font-bold text-on-surface">{value}</p>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <DetailInner />
    </Suspense>
  );
}
