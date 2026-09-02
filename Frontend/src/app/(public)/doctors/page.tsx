/* eslint-disable @next/next/no-img-element */
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@/components/public/Pagination";
import { getDoctors, type Doctor } from "@/features/doctors/api";
import { DoctorMap } from "@/components/public/DoctorMap";
import { BookingModal } from "@/features/booking/components/BookingModal";
import { DesignDoctorCard } from "@/features/home/design/DesignDoctorCard";
import { GOVERNORATES, SPECIALTIES } from "@/features/home/taxonomy";

interface Filters {
  specialties: string[]; // specialtyKey[]
  governorate: string;
  availableOnly: boolean;
  priceMax: number;
  q: string;
}

const EMPTY: Filters = {
  specialties: [],
  governorate: "",
  availableOnly: false,
  priceMax: 500,
  q: "",
};

function FilterPanel({
  filters,
  set,
  reset,
}: {
  filters: Filters;
  set: (patch: Partial<Filters>) => void;
  reset: () => void;
}) {
  const optionText =
    "text-body-md text-on-surface-variant transition-colors group-hover:text-primary";

  const [mapOpen, setMapOpen] = useState(false); // map hidden until requested
  const [specOpen, setSpecOpen] = useState(false); // specialty collapsed by default

  const toggleSpec = (key: string) =>
    set({
      specialties: filters.specialties.includes(key)
        ? filters.specialties.filter((k) => k !== key)
        : [...filters.specialties, key],
    });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-headline-md text-on-surface">الفلاتر</h2>
        <button onClick={reset} className="text-label-md text-primary hover:underline">
          مسح الكل
        </button>
      </div>

      {/* Map — hidden until requested; picking a city sets the governorate filter */}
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
          {GOVERNORATES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      {/* Specialization — collapsed by default */}
      <div className="mb-8 border-t border-outline-variant/30 pt-6">
        <button
          type="button"
          onClick={() => setSpecOpen((o) => !o)}
          className="mb-4 flex w-full items-center justify-between font-bold text-on-surface"
        >
          <span className="flex items-center gap-2">
            التخصص
            {filters.specialties.length > 0 && (
              <span className="rounded-full bg-primary-container px-2 py-0.5 text-caption text-white">
                {filters.specialties.length}
              </span>
            )}
          </span>
          <span className="material-symbols-outlined text-on-surface-variant">
            {specOpen ? "expand_less" : "expand_more"}
          </span>
        </button>
        {specOpen && (
          <div className="space-y-3">
            {SPECIALTIES.map((s) => (
              <label key={s.key} className="group flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.specialties.includes(s.key)}
                  onChange={() => toggleSpec(s.key)}
                  className="h-5 w-5 rounded border-outline text-primary-container focus:ring-primary-container"
                />
                <span className={optionText}>{s.ar}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Availability */}
      <div className="mb-8 border-t border-outline-variant/30 pt-6">
        <div className="flex items-center justify-between">
          <span className="font-bold text-on-surface">متاح الآن فقط</span>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={filters.availableOnly}
              onChange={(e) => set({ availableOnly: e.target.checked })}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-outline-variant after:absolute after:right-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary-container rtl:peer-checked:after:-translate-x-full" />
          </label>
        </div>
      </div>

      {/* Price */}
      <div className="border-t border-outline-variant/30 pt-6">
        <p className="mb-4 font-bold text-on-surface">أقصى سعر للكشف (ج.م)</p>
        <input
          type="range"
          min={50}
          max={500}
          step={10}
          value={filters.priceMax}
          onChange={(e) => set({ priceMax: Number(e.target.value) })}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface-container-high"
          style={{ accentColor: "#0e7490" }}
        />
        <div className="mt-2 flex justify-between text-caption text-on-surface-variant">
          <span>50</span>
          <span className="font-bold text-primary">{filters.priceMax}</span>
          <span>500</span>
        </div>
      </div>
    </div>
  );
}

function DoctorsInner() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY,
    specialties: params.get("specialty") ? [params.get("specialty")!] : [],
    governorate: params.get("governorate") ?? "",
    q: params.get("q") ?? "",
  });
  const [sort, setSort] = useState("relevance");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [filterOpen, setFilterOpen] = useState(true); // desktop filter open/closed
  const [page, setPage] = useState(1);
  const PER_PAGE = 9;

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters(EMPTY);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: getDoctors,
  });

  const filtered = useMemo(() => {
    const q = filters.q.trim();
    let list = doctors.filter((d) => {
      if (filters.specialties.length && !filters.specialties.includes(d.specialtyKey ?? "")) return false;
      if (filters.governorate && d.governorate !== filters.governorate && d.address?.city !== filters.governorate) return false;
      if (filters.availableOnly && d.available === false) return false;
      if ((d.fees ?? 0) > filters.priceMax) return false;
      if (q && !`${d.doctorName} ${d.specialization} ${d.governorate ?? ""} ${d.address?.city ?? ""}`.includes(q)) return false;
      return true;
    });
    if (sort === "price") list = [...list].sort((a, b) => (a.fees ?? 0) - (b.fees ?? 0));
    return list;
  }, [doctors, filters, sort]);

  // Pagination — 9 per page; reset to page 1 whenever the result set changes.
  useEffect(() => setPage(1), [filters, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <div className="min-h-screen bg-transparent text-on-surface">

      <main className="mx-auto max-w-container-max px-margin-mobile pt-6 pb-24 md:px-margin-desktop md:py-10">
        <div className="mb-6 flex flex-col gap-4">
          <div>
            <h1 className="mb-1 text-headline-lg text-on-surface">نخبة الأطباء المتخصصين</h1>
            <p className="text-body-md text-on-surface-variant">
              {isLoading ? "جارٍ التحميل…" : `${filtered.length} طبيب متاح`}
            </p>
          </div>

          {/* Search + actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="ابحث باسم الطبيب أو التخصص…"
                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pr-12 pl-4 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setDrawerOpen(true)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 text-label-md text-white shadow-md active:scale-95 lg:hidden">
                <span className="material-symbols-outlined text-[20px]">tune</span>
                الفلاتر
              </button>
              {/* Desktop filter open/close toggle */}
              <button onClick={() => setFilterOpen((o) => !o)} className="hidden items-center justify-center gap-2 rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-label-md text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary lg:flex">
                <span className="material-symbols-outlined text-[20px]">tune</span>
                {filterOpen ? "إخفاء الفلاتر" : "إظهار الفلاتر"}
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="flex-1 rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-label-md focus:border-primary focus:ring-primary lg:flex-none">
                <option value="relevance">الأكثر صلة</option>
                <option value="price">السعر: الأقل للأعلى</option>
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
                  <div key={i} className="h-96 animate-pulse rounded-2xl bg-surface-container-low" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-card">
                <span className="material-symbols-outlined text-[48px] text-on-surface-variant">search_off</span>
                <p className="mt-2 text-body-md text-on-surface-variant">لا يوجد أطباء مطابقون للفلاتر — جرّب توسيع البحث.</p>
                <button onClick={reset} className="mt-4 rounded-lg border border-primary px-5 py-2 text-label-md text-primary hover:bg-primary hover:text-white">مسح الفلاتر</button>
              </div>
            ) : (
              <>
                <div className="doctors-grid">
                  {pageItems.map((d, i) => (
                    <DesignDoctorCard key={d._id} d={d} index={i} onBook={() => setBookingDoctor(d)} />
                  ))}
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

      <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} />
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <DoctorsInner />
    </Suspense>
  );
}
