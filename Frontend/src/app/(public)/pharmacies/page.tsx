"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@/components/public/Pagination";
import { DoctorMap } from "@/components/public/DoctorMap";
import { getPharmacies, type Pharmacy } from "@/features/pharmacies/api";
import { DesignPharmacyCard } from "@/features/home/design/DesignPharmacyCard";
import { GOVERNORATES } from "@/features/home/taxonomy";

interface Filters {
  governorate: string;
  deliveryOnly: boolean;
  pickupOnly: boolean;
  verifiedOnly: boolean;
  q: string;
}
const EMPTY: Filters = { governorate: "", deliveryOnly: false, pickupOnly: false, verifiedOnly: false, q: "" };

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-bold text-on-surface">{label}</span>
      <label className="relative inline-flex cursor-pointer items-center">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <div className="peer h-6 w-11 rounded-full bg-outline-variant after:absolute after:right-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary-container rtl:peer-checked:after:-translate-x-full" />
      </label>
    </div>
  );
}

function FilterPanel({ filters, set, reset }: { filters: Filters; set: (p: Partial<Filters>) => void; reset: () => void }) {
  const [mapOpen, setMapOpen] = useState(false);
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-headline-md text-on-surface">الفلاتر</h2>
        <button onClick={reset} className="text-label-md text-primary hover:underline">مسح الكل</button>
      </div>

      {/* Map */}
      <div className="mb-8">
        <button
          type="button"
          onClick={() => setMapOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-label-md text-on-surface transition-colors hover:border-primary hover:text-primary"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">map</span>
            {mapOpen ? "إخفاء الخريطة" : "عرض الخريطة"}
          </span>
          <span className="material-symbols-outlined text-[20px]">{mapOpen ? "expand_less" : "expand_more"}</span>
        </button>
        {mapOpen && (
          <div className="mt-4">
            <DoctorMap onCitySelect={(city) => set({ governorate: city })} />
          </div>
        )}
      </div>

      {/* Governorate */}
      <div className="mb-8 border-t border-outline-variant/30 pt-6">
        <p className="mb-4 font-bold text-on-surface">المحافظة</p>
        <select
          value={filters.governorate}
          onChange={(e) => set({ governorate: e.target.value })}
          className="w-full rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-body-md focus:border-primary focus:ring-primary"
        >
          <option value="">كل المحافظات</option>
          {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      {/* Toggles */}
      <div className="mb-8 space-y-5 border-t border-outline-variant/30 pt-6">
        <Toggle label="توصيل متاح" checked={filters.deliveryOnly} onChange={(v) => set({ deliveryOnly: v })} />
        <Toggle label="استلام من الصيدلية" checked={filters.pickupOnly} onChange={(v) => set({ pickupOnly: v })} />
        <Toggle label="الصيدليات الموثّقة فقط" checked={filters.verifiedOnly} onChange={(v) => set({ verifiedOnly: v })} />
      </div>
    </div>
  );
}

function PharmaciesInner() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY,
    governorate: params.get("governorate") ?? "",
    q: params.get("q") ?? "",
  });
  const [sort, setSort] = useState("relevance");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(true);
  const [page, setPage] = useState(1);

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters(EMPTY);

  const { data: pharmacies = [], isLoading } = useQuery({ queryKey: ["pharmacies"], queryFn: getPharmacies });

  const rating = (p: Pharmacy) => p.rating?.average ?? 0;

  const filtered = useMemo(() => {
    const q = filters.q.trim();
    let list = pharmacies.filter((p) => {
      const city = p.address?.city ?? "";
      if (filters.governorate && city !== filters.governorate) return false;
      if (filters.deliveryOnly && !p.delivery?.available) return false;
      if (filters.pickupOnly && !p.pickup?.available) return false;
      if (filters.verifiedOnly && !p.isVerified) return false;
      if (q && !`${p.pharmacyName} ${city}`.includes(q)) return false;
      return true;
    });
    if (sort === "rating") list = [...list].sort((a, b) => rating(b) - rating(a));
    return list;
  }, [pharmacies, filters, sort]);

  useEffect(() => setPage(1), [filters, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / 9));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice((safePage - 1) * 9, safePage * 9);

  return (
    <div className="min-h-screen bg-transparent text-on-surface">
      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 pb-24 md:px-margin-desktop md:py-10">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="mb-1 text-headline-lg text-on-surface">الصيدليات</h1>
              <p className="text-body-md text-on-surface-variant">
                {isLoading ? "جارٍ التحميل…" : `${filtered.length} صيدلية متاحة`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/pharmacies/products" className="flex items-center gap-2 rounded-lg bg-primary-container px-4 py-2 text-label-md text-white shadow-md transition-colors hover:opacity-90">
                <span className="material-symbols-outlined text-[20px]">pill</span>
                تصفّح الأدوية والمنتجات
              </Link>
              <Link href="/pharmacies/register" className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-label-md text-primary transition-colors hover:bg-primary hover:text-white">
                <span className="material-symbols-outlined text-[20px]">add_business</span>
                سجّل صيدليتك
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="ابحث باسم الصيدلية أو المدينة…"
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
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="flex-1 rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-label-md focus:border-primary focus:ring-primary lg:flex-none">
                <option value="relevance">الأكثر صلة</option>
                <option value="rating">الأعلى تقييمًا</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter lg:flex-row">
          <aside className={`hidden w-80 shrink-0 ${filterOpen ? "lg:block" : "lg:hidden"}`}>
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl bg-white p-6 shadow-card [scrollbar-width:thin]">
              <FilterPanel filters={filters} set={set} reset={reset} />
            </div>
          </aside>

          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-xl bg-surface-container-low" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-card">
                <span className="material-symbols-outlined text-[48px] text-on-surface-variant">search_off</span>
                <p className="mt-2 text-body-md text-on-surface-variant">لا توجد صيدليات مطابقة للفلاتر — جرّب توسيع البحث.</p>
                <button onClick={reset} className="mt-4 rounded-lg border border-primary px-5 py-2 text-label-md text-primary hover:bg-primary hover:text-white">مسح الفلاتر</button>
              </div>
            ) : (
              <>
                <div className="doctors-grid">
                  {pageItems.map((p, i) => <DesignPharmacyCard key={p._id} pharmacy={p} index={i} />)}
                </div>
                <Pagination page={safePage} pageCount={pageCount} onChange={setPage} />
              </>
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
        <div className="flex-grow p-margin-mobile"><FilterPanel filters={filters} set={set} reset={reset} /></div>
        <div className="sticky bottom-0 border-t border-outline-variant bg-white p-4">
          <button onClick={() => setDrawerOpen(false)} className="w-full rounded-xl bg-primary-container py-3.5 font-bold text-white shadow-lg">عرض النتائج ({filtered.length})</button>
        </div>
      </aside>

    </div>
  );
}

export default function PharmaciesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <PharmaciesInner />
    </Suspense>
  );
}
