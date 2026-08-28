/* eslint-disable @next/next/no-img-element */
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getPharmacy,
  getProductCatalog,
  getCatalogFilters,
  type CatalogItem,
} from "@/features/pharmacies/api";
import { useCart } from "@/features/pharmacy/cart.store";
import { openStatus } from "@/features/pharmacies/hours";
import { mediaUrl } from "@/lib/media";

const PAGE_SIZE = 12;
const FALLBACK = "https://placehold.co/500x500/e0f2f1/0e7490?text=%F0%9F%92%8A";
const prodImg = (raw?: string) => {
  const s = raw?.trim();
  if (s && !s.startsWith("data:")) return mediaUrl(s) ?? s;
  return FALLBACK;
};

function StoreInner() {
  const { id } = useParams<{ id: string }>();
  const cart = useCart();

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [rxOnly, setRxOnly] = useState(false);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [q, category, rxOnly]);

  const { data: pharmacy } = useQuery({
    queryKey: ["pharmacy", id],
    queryFn: () => getPharmacy(id),
    enabled: !!id,
  });
  const { data: filterData } = useQuery({
    queryKey: ["catalog-filters"],
    queryFn: getCatalogFilters,
    staleTime: 5 * 60 * 1000,
  });
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["store", id, q, category, page],
    queryFn: () =>
      getProductCatalog({
        pharmacyId: id,
        q: q.trim() || undefined,
        category: category || undefined,
        rx: rxOnly ? true : undefined,
        page,
        limit: PAGE_SIZE,
      }),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const qtyOf = (pid: string) => cart.items.find((i) => i.productId === pid)?.qty ?? 0;
  const cartCount = cart.count();
  const cartFromOther = cart.pharmacyId != null && cart.pharmacyId !== id && cartCount > 0;

  const addOne = (it: CatalogItem) => {
    if (!pharmacy) return;
    cart.add(id, pharmacy.pharmacyName, {
      productId: it.product._id,
      name: it.product.name,
      price: it.minPrice,
      image: it.product.image,
    });
  };

  const city = pharmacy?.address?.city ?? "";
  const delivery = pharmacy?.delivery;
  const status = openStatus(pharmacy?.workingHours);

  const categories = useMemo(() => filterData?.categories ?? [], [filterData]);

  return (
    <div className="min-h-screen bg-transparent pb-28 text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 md:px-margin-desktop md:py-10">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-caption text-on-surface-variant">
          <Link href="/pharmacies" className="hover:text-primary">الصيدليات</Link>
          <span>/</span>
          <span>{pharmacy?.pharmacyName ?? "…"}</span>
        </div>

        {/* Storefront header */}
        <div className="mb-6 overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
            <img
              src={prodImg(pharmacy?.image)}
              alt={pharmacy?.pharmacyName ?? ""}
              className="h-24 w-24 rounded-xl object-cover"
              onError={(e) => { e.currentTarget.src = FALLBACK; }}
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-headline-md text-on-surface">{pharmacy?.pharmacyName ?? "…"}</h1>
                {pharmacy?.isVerified && (
                  <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-caption text-primary">
                    <span className="material-symbols-outlined text-[16px]">verified</span>موثّقة
                  </span>
                )}
                {pharmacy?.rating?.average ? (
                  <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-caption font-bold text-amber-600">
                    <span className="material-symbols-outlined text-[16px]">star</span>{pharmacy.rating.average.toFixed(1)}
                    {pharmacy.rating.count ? <span className="font-normal text-amber-500/70">({pharmacy.rating.count})</span> : null}
                  </span>
                ) : null}
              </div>

              {/* address */}
              <p className="mt-1 flex items-center gap-1 text-caption text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                {[pharmacy?.address?.line1, city].filter(Boolean).join("، ") || "—"}
              </p>

              {/* status chips */}
              <div className="mt-3 flex flex-wrap gap-2">
                {/* open / closed now */}
                <span className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-caption font-bold ${status.open ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                  <span className={`h-2 w-2 rounded-full ${status.open ? "bg-green-500" : "bg-red-500"}`} />
                  {status.label}{status.hours ? <span className="font-normal opacity-70"> · {status.hours}</span> : null}
                </span>

                {/* delivery (dynamic) */}
                {delivery?.available ? (
                  <span className="flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-caption font-bold text-primary">
                    <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                    توصيل
                    {delivery.fee != null ? ` · ${delivery.fee} ج.م` : ""}
                    {delivery.etaMinutes ? ` · ${delivery.etaMinutes} د` : ""}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-lg bg-surface-container-low px-2.5 py-1 text-caption text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px]">no_crash</span>
                    لا يوجد توصيل
                  </span>
                )}

                {/* pickup — always available */}
                <span className="flex items-center gap-1 rounded-lg bg-surface-container-low px-2.5 py-1 text-caption text-on-surface">
                  <span className="material-symbols-outlined text-[16px]">storefront</span>
                  استلام من الفرع
                </span>

                {delivery?.minOrder ? (
                  <span className="flex items-center gap-1 rounded-lg bg-surface-container-low px-2.5 py-1 text-caption text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px]">shopping_basket</span>
                    حد أدنى للتوصيل {delivery.minOrder} ج.م
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {cartFromOther && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-caption text-amber-800">
            <span className="material-symbols-outlined text-[20px]">info</span>
            لديك منتجات في السلة من «{cart.pharmacyName}». إضافة منتج من هنا ستبدأ سلة جديدة.
          </div>
        )}

        {/* Search + categories */}
        <div className="mb-5 space-y-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في منتجات الصيدلية…"
              className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pr-12 pl-4 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCategory("")} className={`rounded-full border px-3 py-1.5 text-label-md transition-colors ${!category ? "border-primary bg-primary text-white" : "border-outline-variant bg-white text-on-surface hover:border-primary"}`}>الكل</button>
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(category === c ? "" : c)} className={`rounded-full border px-3 py-1.5 text-label-md transition-colors ${category === c ? "border-primary bg-primary text-white" : "border-outline-variant bg-white text-on-surface hover:border-primary"}`}>{c}</button>
            ))}
            <button onClick={() => setRxOnly((v) => !v)} className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-label-md transition-colors ${rxOnly ? "border-error bg-error text-white" : "border-outline-variant bg-white text-on-surface hover:border-error hover:text-error"}`}>
              <span className="material-symbols-outlined text-[16px]">description</span>
              تحتاج روشتة
            </button>
          </div>
        </div>

        <p className="mb-4 text-body-md text-on-surface-variant">{isLoading ? "جارٍ التحميل…" : `${total} منتج متاح في الصيدلية`}</p>

        {/* Products */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-container-low" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-card">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant">inventory_2</span>
            <p className="mt-2 text-body-md text-on-surface-variant">لا توجد منتجات مطابقة — جرّب بحثًا آخر.</p>
          </div>
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((it) => {
                const pid = it.product._id;
                const qty = qtyOf(pid);
                const stock = it.offers[0]?.stock ?? 0;
                return (
                  <div key={pid} className="flex gap-3 rounded-xl bg-white p-3 shadow-card">
                    <Link href={`/pharmacies/products/${pid}`} className="shrink-0">
                      <img src={prodImg(it.product.image)} alt={it.product.name} className="h-20 w-20 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK; }} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/pharmacies/products/${pid}`} className="text-label-lg font-bold text-on-surface hover:text-primary">{it.product.name}</Link>
                        {it.product.requiresPrescription && (
                          <span className="shrink-0 rounded-full bg-error/10 px-2 py-0.5 text-[11px] font-bold text-error">روشتة</span>
                        )}
                      </div>
                      <p className="truncate text-caption text-on-surface-variant">{[it.product.activeIngredient, it.product.strength].filter(Boolean).join(" · ")}</p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <span className="text-label-lg font-extrabold text-primary">{it.minPrice} <span className="text-caption font-normal">ج.م</span></span>
                        {qty === 0 ? (
                          <button onClick={() => addOne(it)} disabled={stock <= 0} className="flex items-center gap-1 rounded-lg bg-primary-container px-3 py-1.5 text-caption text-white transition-all hover:opacity-90 disabled:opacity-40">
                            <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                            {stock <= 0 ? "غير متوفر" : "أضف"}
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 rounded-lg border border-primary/40 px-1">
                            <button onClick={() => cart.setQty(pid, qty - 1)} className="flex h-7 w-7 items-center justify-center rounded text-primary hover:bg-primary/10"><span className="material-symbols-outlined text-[18px]">remove</span></button>
                            <span className="min-w-5 text-center text-label-md font-bold">{qty}</span>
                            <button onClick={() => cart.setQty(pid, qty + 1)} disabled={qty >= stock} className="flex h-7 w-7 items-center justify-center rounded text-primary hover:bg-primary/10 disabled:opacity-30"><span className="material-symbols-outlined text-[18px]">add</span></button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {pageCount > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-outline-variant bg-white px-4 py-2 text-label-md disabled:opacity-40">السابق</button>
                <span className="text-caption text-on-surface-variant">{page} / {pageCount}</span>
                <button disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-outline-variant bg-white px-4 py-2 text-label-md disabled:opacity-40">التالي</button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Sticky cart bar */}
      {cartCount > 0 && cart.pharmacyId === id && (
        <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-outline-variant bg-white/95 backdrop-blur md:bottom-4 md:mx-auto md:max-w-2xl md:rounded-2xl md:border md:shadow-2xl">
          <div className="mx-auto flex max-w-container-max items-center justify-between gap-3 px-4 py-3">
            <div className="text-body-md">
              <span className="font-bold text-on-surface">{cartCount} منتج</span>
              <span className="mx-2 text-outline">·</span>
              <span className="font-extrabold text-primary">{cart.total()} ج.م</span>
            </div>
            <Link href="/patient/cart" className="flex items-center gap-2 rounded-xl bg-primary-container px-6 py-2.5 text-label-md font-bold text-white shadow-md hover:opacity-90">
              <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
              إتمام الطلب
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PharmacyStorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <StoreInner />
    </Suspense>
  );
}
