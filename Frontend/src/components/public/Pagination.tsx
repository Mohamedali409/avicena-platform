"use client";

// Simple numbered pagination with prev/next and ellipses. Renders nothing for
// a single page. RTL-aware (chevrons point the natural way).
export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (p: number) => void;
}) {
  if (pageCount <= 1) return null;

  // Build a compact page list: 1 … (p-1) p (p+1) … last
  const pages: (number | "…")[] = [];
  const push = (n: number | "…") => pages.push(n);
  const window = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  let prev = 0;
  for (let i = 1; i <= pageCount; i++) {
    if (!window.has(i)) continue;
    if (i - prev > 1) push("…");
    push(i);
    prev = i;
  }

  const go = (p: number) => onChange(Math.min(pageCount, Math.max(1, p)));
  const btn =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border border-outline-variant px-3 text-label-md text-on-surface-variant transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-outline-variant disabled:hover:text-on-surface-variant";

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="ترقيم الصفحات">
      <button className={btn} onClick={() => go(page - 1)} disabled={page === 1} aria-label="السابق">
        <span className="material-symbols-outlined text-[20px]">chevron_right</span>
      </button>

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-on-surface-variant">…</span>
        ) : (
          <button
            key={p}
            onClick={() => go(p)}
            aria-current={p === page ? "page" : undefined}
            className={
              p === page
                ? "flex h-10 min-w-10 items-center justify-center rounded-lg bg-primary-container px-3 font-bold text-white"
                : btn
            }
          >
            {p}
          </button>
        ),
      )}

      <button className={btn} onClick={() => go(page + 1)} disabled={page === pageCount} aria-label="التالي">
        <span className="material-symbols-outlined text-[20px]">chevron_left</span>
      </button>
    </nav>
  );
}
