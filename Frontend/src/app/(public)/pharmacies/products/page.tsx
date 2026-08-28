"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Pagination } from "@/components/public/Pagination";
import {
  getProductCatalog,
  getCatalogFilters,
  getPharmacies,
  type CatalogItem,
} from "@/features/pharmacies/api";
import { DesignProductCard } from "@/features/home/design/DesignProductCard";
import { AvailabilitySheet } from "@/features/pharmacies/AvailabilitySheet";
import { GOVERNORATES } from "@/features/home/taxonomy";

const PAGE_SIZE = 12;

interface Filters {
  q: string;
  governorate: string;
  pharmacyId: string;
  category: string;
  rxOnly: boolean;
}
const EMPTY: Filters = { q: "", governorate: "", pharmacyId: "", category: "", rxOnly: false };

function FilterPanel({
  filters,
  set,
  reset,
  categories,
  pharmacyOptions,
}: {
  filters: Filters;
  set: (p: Partial<Filters>) => void;
  reset: () => void;
  categories: string[];
  pharmacyOptions: { _id: string; pharmacyName: string; city?: string }[];
}) {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-headline-md text-on-surface">الفلاتر</h2>
        <button onClick={reset} className="text-label-md text-primary hover:underline">مسح الكل</button>
      </div>

      {/* Governorate */}
      <div className="mb-6">
        <p className="mb-3 font-bold text-on-surface">المحافظة</p>
        <select
          value={filters.governorate}
          onChange={(e) => set({ governorate: e.target.value, pharmacyId: "" })}
          className="w-full rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-body-md focus:border-primary focus:ring-primary"
        >
          <option value="">كل المحافظات</option>
          {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* Pharmacy */}
      <div className="mb-6 border-t border-outline-variant/30 pt-6">
        <p className="mb-3 font-bold text-on-surface">الصيدلية</p>
        <select
          value={filters.pharmacyId}
          onChange={(e) => set({ pharmacyId: e.target.value })}
          className="w-full rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-body-md focus:border-primary focus:ring-primary"
        >
          <option value="">كل الصيدليات</option>
          {pharmacyOptions.map((p) => (
            <option key={p._id} value={p._id}>
              {p.pharmacyName}{p.city ? ` — ${p.city}` : ""}
            </option>
          ))}
        </select>
        <p className="mt-2 text-caption text-on-surface-variant">
          اختر صيدلية لعرض المنتجات المتوفرة فيها فقط.
        </p>
      </div>

      {/* Category */}
      <div className="mb-6 border-t border-outline-variant/30 pt-6">
        <p className="mb-3 font-bold text-on-surface">التصنيف</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => set({ category: "" })}
            className={`rounded-full border px-3 py-1.5 text-label-md transition-colors ${
              !filters.category
                ? "border-primary bg-primary text-white"
                : "border-outline-variant bg-white text-on-surface hover:border-primary"
            }`}
          >
            الكل
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => set({ category: filters.category === c ? "" : c })}
              className={`rounded-full border px-3 py-1.5 text-label-md transition-colors ${
                filters.category === c
                  ? "border-primary bg-primary text-white"
                  : "border-outline-variant bg-white text-on-surface hover:border-primary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Rx toggle */}
      <div className="mb-2 border-t border-outline-variant/30 pt-6">
        <div className="flex items-center justify-between">
          <span className="font-bold text-on-surface">تحتاج روشتة فقط</span>
          <label className="relative inline-flex cursor-pointer items-center">
            <input type="checkbox" checked={filters.rxOnly} onChange={(e) => set({ rxOnly: e.target.checked })} className="peer sr-only" />
            <div className="peer h-6 w-11 rounded-full bg-outline-variant after:absolute after:right-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary-container rtl:peer-checked:after:-translate-x-full" />
          </label>
        </div>
      </div>
    </div>
  );
}

function ProductsInner() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY,
    q: params.get("q") ?? "",
    governorate: params.get("governorate") ?? "",
    pharmacyId: params.get("pharmacyId") ?? "",
  });
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(true);
  const [selected, setSelected] = useState<CatalogItem | null>(null);

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters(EMPTY);
  useEffect(() => setPage(1), [filters]);

  const { data: filterData } = useQuery({
    queryKey: ["catalog-filters"],
    queryFn: getCatalogFilters,
    staleTime: 5 * 60 * 1000,
  });
  const { data: pharmacies = [] } = useQuery({
    queryKey: ["pharmacies"],
    queryFn: getPharmacies,
    staleTime: 5 * 60 * 1000,
  });

  const pharmacyOptions = useMemo(() => {
    const list = filters.governorate
      ? pharmacies.filter((p) => (p.address?.city ?? "") === filters.governorate)
      : pharmacies;
    return list.map((p) => ({ _id: p._id, pharmacyName: p.pharmacyName, city: p.address?.city }));
  }, [pharmacies, filters.governorate]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["catalog", filters, page],
    queryFn: () =>
      getProductCatalog({
        q: filters.q.trim() || undefined,
        governorate: filters.governorate || undefined,
        pharmacyId: filters.pharmacyId || undefined,
        category: filters.category || undefined,
        rx: filters.rxOnly ? true : undefined,
        page,
        limit: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-transparent text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 pb-24 md:px-margin-desktop md:py-10">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2 text-caption text-on-surface-variant">
                <Link href="/pharmacies" className="hover:text-primary">الصيدليات</Link>
                <span>/</span>
                <span>الأدوية والمنتجات</span>
              </div>
              <h1 className="mb-1 text-headline-lg text-on-surface">الأدوية والمنتجات</h1>
              <p className="text-body-md text-on-surface-variant">
                {isLoading ? "جارٍ التحميل…" : `${total} منتج متاح`}
              </p>
            </div>
            <Link href="/pharmacies" className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-label-md text-primary transition-colors hover:bg-primary hover:text-white">
              <span className="material-symbols-outlined text-[20px]">local_pharmacy</span>
              تصفّح الصيدليات
            </Link>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="ابحث باسم الدواء أو المادة الفعّالة…"
                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pr-12 pl-4 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setDrawerOpen(true)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 text-label-md text-white shadow-md active:scale-95 lg:hidden">
                <span className="material-symbols-outlined text-[20px]">tune</span>
                الفلاتر
              </button>
              <button onClick={() => setFilterOpen((o) => !o)} className="hidden items-center justify-center gap-2 rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-label-md text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary lg:flex">
                <span className="material-symbols-outlined text-[20px]">tune</span>
                {filterOpen ? "إخفاء الفلاتر" : "إظهار الفلاتر"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter lg:flex-row">
          <aside className={`hidden w-80 shrink-0 ${filterOpen ? "lg:block" : "lg:hidden"}`}>
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl bg-white p-6 shadow-card [scrollbar-width:thin]">
              <FilterPanel filters={filters} set={set} reset={reset} categories={filterData?.categories ?? []} pharmacyOptions={pharmacyOptions} />
            </div>
          </aside>

          <div className="flex-1">
            {isLoading ? (
              <div className="doctors-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-xl bg-surface-container-low" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-card">
                <span className="material-symbols-outlined text-[48px] text-on-surface-variant">search_off</span>
                <p className="mt-2 text-body-md text-on-surface-variant">لا توجد منتجات مطابقة للفلاتر — جرّب توسيع البحث.</p>
                <button onClick={reset} className="mt-4 rounded-lg border border-primary px-5 py-2 text-label-md text-primary hover:bg-primary hover:text-white">مسح الفلاتر</button>
              </div>
            ) : (
              <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
                <div className="doctors-grid">
                  {items.map((it) => <DesignProductCard key={it._id} item={it} onSelect={setSelected} />)}
                </div>
                <Pagination page={page} pageCount={pageCount} onChange={setPage} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile filter drawer */}
      <div onClick={() => setDrawerOpen(false)} className={`fixed inset-0 z-[100] bg-black/50 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside className={`fixed right-0 top-0 z-[101] flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline-variant bg-white p-4">
          <h2 className="text-headline-md text-primary">الفلاتر</h2>
          <button onClick={() => setDrawerOpen(false)} className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low"><span className="material-symbols-outlined">close</span></button>
        </div>
        <div className="flex-grow p-margin-mobile"><FilterPanel filters={filters} set={set} reset={reset} categories={filterData?.categories ?? []} pharmacyOptions={pharmacyOptions} /></div>
        <div className="sticky bottom-0 border-t border-outline-variant bg-white p-4">
          <button onClick={() => setDrawerOpen(false)} className="w-full rounded-xl bg-primary-container py-3.5 font-bold text-white shadow-lg">عرض النتائج ({total})</button>
        </div>
      </aside>

      {selected && <AvailabilitySheet item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <ProductsInner />
    </Suspense>
  );
}
