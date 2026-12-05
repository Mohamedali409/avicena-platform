"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Mobile bottom navigation — themed to the new design (cream + teal), shown on
// every public page + home. Active item derived from the current path.
const ITEMS = [
  { seg: "/", icon: "home", label: "الرئيسية", href: "/" },
  { seg: "/doctors", icon: "stethoscope", label: "الأطباء", href: "/doctors" },
  { seg: "/specialties", icon: "medical_services", label: "التخصصات", href: "/specialties" },
  { seg: "/pharmacies", icon: "local_pharmacy", label: "الصيدليات", href: "/pharmacies" },
  { seg: "/login", icon: "person", label: "حسابي", href: "/login" },
];

export function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const seg = pathname === "/" ? "/" : "/" + pathname.split("/")[1];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-[60] flex h-[68px] items-stretch justify-around border-t border-slate-200/80 bg-white/95 px-1 shadow-[0_-4px_20px_rgba(11,28,48,0.06)] backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {ITEMS.map((it) => {
        const active = it.seg === seg;
        return (
          <Link
            key={it.seg}
            href={it.href}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              active ? "text-primary-container" : "text-slate-500"
            }`}
          >
            <span
              className={`flex h-8 w-11 items-center justify-center rounded-full transition-colors ${
                active ? "bg-primary-container text-white" : "bg-transparent"
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {it.icon}
              </span>
            </span>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
