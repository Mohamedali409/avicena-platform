"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DesignAccountMenu } from "./DesignAccountMenu";
import { DesignHeaderSearch } from "./DesignHeaderSearch";
import { CartButton } from "@/features/pharmacy/CartButton";
import "./home-design.css";

// Shared site header in the adopted design. Sticky, RTL, real page routes,
// icon-only search, account icon, a language toggle, and a mobile drawer.
// `home-design` scopes the design CSS to the chrome; `--bare` strips the
// full-page body styles (100vh / cream band) it would otherwise inherit.
const NAV = [
  { label: "الرئيسية", href: "/", seg: "/" },
  { label: "الأطباء", href: "/doctors", seg: "/doctors" },
  { label: "التخصصات", href: "/specialties", seg: "/specialties" },
  { label: "المعامل", href: "/labs", seg: "/labs" },
  { label: "الصيدليات", href: "/pharmacies", seg: "/pharmacies" },
  { label: "من نحن", href: "/about", seg: "/about" },
];

function LangButton() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("lang")) as
      | "ar"
      | "en"
      | null;
    if (saved) setLang(saved);
  }, []);
  const toggle = () => {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem("lang", next);
      document.documentElement.lang = next;
    } catch {}
  };
  return (
    <button type="button" className="nav-lang-btn" onClick={toggle} aria-label="تغيير اللغة">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="lang-flag-img"
        src={lang === "ar" ? "https://flagcdn.com/sa.svg" : "https://flagcdn.com/us.svg"}
        alt={lang === "ar" ? "السعودية" : "USA"}
        width={22}
        height={16}
      />
      <span className="lang-name">{lang === "ar" ? "العربية" : "English"}</span>
    </button>
  );
}

export function DesignHeader() {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dq, setDq] = useState("");

  const drawerSearch = () => {
    const q = dq.trim();
    router.push(q ? `/doctors?q=${encodeURIComponent(q)}` : "/doctors");
    setMobileOpen(false);
    setDq("");
  };

  const seg = pathname === "/" ? "/" : "/" + pathname.split("/")[1];
  let marked = false; // highlight only the first matching nav item

  return (
    <>
      <header className="navbar-container home-design home-design--bare" id="main-nav">
        <div className="wrap">
          <div className="nav">
            <Link href="/" className="brand" aria-label="الرئيسية - Avicena Healthcare">
              <div className="mark"><i className="fa-solid fa-heart-pulse"></i></div>
              <div>
                <div className="name">Avicena</div>
                <div className="sub">HEALTHCARE</div>
              </div>
            </Link>

            <nav className="nav-links" aria-label="القائمة الرئيسية">
              {NAV.map((n, i) => {
                const isActive = !marked && n.seg === seg;
                if (isActive) marked = true;
                return (
                  <Link key={i} href={n.href} className={isActive ? "active" : ""}>
                    {n.label}
                  </Link>
                );
              })}
            </nav>

            <div className="nav-actions nav-actions-icons">
              <LangButton />
              <DesignHeaderSearch />
              <CartButton />
              <DesignAccountMenu />
            </div>

            <button className="nav-hamburger" aria-label="فتح القائمة" onClick={() => setMobileOpen((o) => !o)}>
              <i className="fa-solid fa-bars"></i>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu-drawer home-design home-design--bare${mobileOpen ? " open" : ""}`}>
        {/* Mobile search + language (hidden from the collapsed header) */}
        <div className="drawer-tools">
          <div className="drawer-search-box">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              value={dq}
              onChange={(e) => setDq(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && drawerSearch()}
              placeholder="ابحث عن طبيب أو تخصص…"
            />
            <button type="button" aria-label="بحث" onClick={drawerSearch}>
              <i className="fa-solid fa-arrow-left"></i>
            </button>
          </div>
        </div>

        <div className="mobile-nav-links" onClick={() => setMobileOpen(false)}>
          {NAV.filter((n) => !n.seg.startsWith("__")).map((n, i) => (
            <Link key={i} href={n.href}>{n.label}</Link>
          ))}
        </div>
        <div className="mobile-nav-actions">
          <Link href="/login" className="btn-nav-signup" style={{ width: "100%", justifyContent: "center" }} onClick={() => setMobileOpen(false)}>تسجيل الدخول / حساب</Link>
          <div className="drawer-lang-row">
            <LangButton />
          </div>
        </div>
      </div>
    </>
  );
}
