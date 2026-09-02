"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Header search icon → expands to an input; Enter searches the doctors listing.
export function DesignHeaderSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node) && !q) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, q]);

  const go = () => {
    const query = q.trim();
    router.push(query ? `/doctors?q=${encodeURIComponent(query)}` : "/doctors");
    setOpen(false);
    setQ("");
  };

  const toggle = () => {
    if (open) { if (q.trim()) go(); else setOpen(false); }
    else setOpen(true);
  };

  return (
    <div ref={wrapRef} className="header-search-inline">
      {open && (
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") go(); if (e.key === "Escape") setOpen(false); }}
          placeholder="ابحث عن طبيب أو تخصص…"
          className="header-search-field"
        />
      )}
      <button type="button" className="nav-icon-btn" aria-label="بحث" onClick={toggle}>
        <i className="fa-solid fa-magnifying-glass"></i>
      </button>
    </div>
  );
}
