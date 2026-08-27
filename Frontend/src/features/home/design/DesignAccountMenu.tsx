"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, homeFor } from "@/store/auth.store";
import type { Role } from "@/config/roles";

const ROLE_AR: Record<Role, string> = {
  patient: "مريض",
  doctor: "طبيب",
  admin: "مدير",
  lab: "معمل",
  pharmacy: "صيدلية",
};

// Header account button → dropdown (dashboard + logout, or login + register).
// Does NOT navigate straight to the dashboard on click.
export function DesignAccountMenu() {
  const router = useRouter();
  const session = useAuth((s) => s.session);
  const hydrate = useAuth((s) => s.hydrate);
  const logout = useAuth((s) => s.logout);

  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Public pages don't guard-hydrate, so load the stored session ourselves.
  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const doLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/");
  };

  const item = "flex w-full items-center gap-2.5 px-4 py-2.5 text-right text-body-md transition-colors hover:bg-surface-container-low";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        className="nav-icon-btn"
        aria-label="حسابي"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <i className="fa-regular fa-user"></i>
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-[80] w-56 overflow-hidden rounded-xl border border-outline-variant/40 bg-white py-1.5 text-on-surface shadow-xl">
          {session ? (
            <>
              <div className="border-b border-outline-variant/40 px-4 pb-2.5 pt-1.5">
                <p className="truncate text-label-md font-bold text-on-surface">
                  {session.user?.name || "حسابي"}
                </p>
                <p className="text-caption text-on-surface-variant">{ROLE_AR[session.role]}</p>
              </div>
              <Link href={homeFor(session.role)} className={item} onClick={() => setOpen(false)}>
                <span className="material-symbols-outlined text-[20px] text-primary">space_dashboard</span>
                لوحة التحكم
              </Link>
              <button onClick={doLogout} className={`${item} text-error`}>
                <span className="material-symbols-outlined text-[20px]">logout</span>
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={item} onClick={() => setOpen(false)}>
                <span className="material-symbols-outlined text-[20px] text-primary">login</span>
                تسجيل الدخول
              </Link>
              <Link href="/register" className={item} onClick={() => setOpen(false)}>
                <span className="material-symbols-outlined text-[20px] text-primary">person_add</span>
                إنشاء حساب
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
