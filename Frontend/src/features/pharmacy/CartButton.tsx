"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/features/pharmacy/cart.store";

// Cart access with a live item-count badge. Persisted cart hydrates on the
// client, so we render nothing until mounted (avoids SSR/CSR mismatch) and
// hide it entirely when empty — keeping it out of the way in non-shopping
// portals while still giving a clear way back to the cart once items exist.
export function CartButton({ className = "" }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));

  if (!mounted || count === 0) return null;

  return (
    <Link
      href="/patient/cart"
      aria-label={`السلة (${count})`}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary ${className}`}
    >
      <span className="material-symbols-outlined">shopping_cart</span>
      <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-container px-1 text-[10px] font-bold text-white">
        {count}
      </span>
    </Link>
  );
}
