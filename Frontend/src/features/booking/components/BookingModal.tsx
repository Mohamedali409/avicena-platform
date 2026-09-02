"use client";

import { useEffect } from "react";
import type { Doctor } from "@/features/doctors/api";
import { BookingWidget } from "./BookingWidget";

// Popup wrapper around the 3-step BookingWidget. Pass a doctor to open it,
// null to close. Used on the landing page and the doctors listing so "احجز"
// opens an inline booking wizard instead of navigating away.
export function BookingModal({
  doctor,
  onClose,
}: {
  doctor: Doctor | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!doctor) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    // lock body scroll while open
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [doctor, onClose]);

  if (!doctor) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-on-surface-variant shadow-md transition-colors hover:text-error"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
        <BookingWidget doctor={doctor} />
      </div>
    </div>
  );
}
