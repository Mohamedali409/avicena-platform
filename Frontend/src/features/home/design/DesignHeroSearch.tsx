"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GOVERNORATES } from "@/features/home/taxonomy";

// Hero search — real tabs that route to the real listing pages with working
// query + governorate filters. Keeps the design's classes for identical styling.
const TABS = [
  { key: "doctors", label: "حجز أو استشارة", icon: "fa-user-doctor", ph: "ابحث باسم الطبيب أو التخصص… (باطنة، قلب، د. حسام)" },
  { key: "labs", label: "تحاليل ومعامل", icon: "fa-flask-vial", ph: "ابحث باسم المعمل أو المدينة…" },
  { key: "pharmacies", label: "صيدليات", icon: "fa-prescription-bottle-medical", ph: "ابحث باسم الصيدلية أو المدينة…" },
] as const;

const QUICK: { label: string; href: string }[] = [
  { label: "باطنة عامة", href: "/doctors?specialty=internal" },
  { label: "طب الأطفال", href: "/doctors?specialty=pediatrics" },
  { label: "أمراض القلب", href: "/doctors?specialty=cardiology" },
  { label: "عظام ومفاصل", href: "/doctors?specialty=orthopedics" },
  { label: "جلدية وتجميل", href: "/doctors?specialty=dermatology" },
  { label: "استشارة أونلاين", href: "/doctors" },
];

export function DesignHeroSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("doctors");
  const [q, setQ] = useState("");
  const [gov, setGov] = useState("");

  const active = TABS.find((t) => t.key === tab)!;

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (gov) params.set("governorate", gov);
    const qs = params.toString();
    router.push(`/${tab}${qs ? `?${qs}` : ""}`);
  };

  return (
    <div className="search-hero-wrapper" id="search-box-anchor">
      <div className="search-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`search-tab-btn${tab === t.key ? " active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            <i className={`fa-solid ${t.icon}`}></i> {t.label}
          </button>
        ))}
      </div>

      <form className="search-form-grid" onSubmit={search}>
        <div className="search-field-group">
          <label htmlFor="hero-q">
            {tab === "doctors" ? "الطبيب أو التخصص" : tab === "labs" ? "المعمل أو التحليل" : "الصيدلية"}
          </label>
          <div className="search-input-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input id="hero-q" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder={active.ph} autoComplete="off" />
          </div>
        </div>

        <div className="search-field-group">
          <label htmlFor="hero-gov">المحافظة</label>
          <div className="search-input-box">
            <i className="fa-solid fa-location-dot"></i>
            <select id="hero-gov" value={gov} onChange={(e) => setGov(e.target.value)}>
              <option value="">كل المحافظات</option>
              {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <button type="submit" className="search-btn-primary">
          <i className="fa-solid fa-magnifying-glass"></i>
          <span>ابحث الآن</span>
        </button>
      </form>

      <div className="search-quick-tags">
        <span className="tag-label">الأكثر بحثاً اليوم:</span>
        {QUICK.map((qk) => (
          <button key={qk.label} type="button" className="search-tag" onClick={() => router.push(qk.href)}>
            {qk.label}
          </button>
        ))}
      </div>
    </div>
  );
}
