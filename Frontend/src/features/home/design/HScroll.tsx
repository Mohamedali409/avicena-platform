"use client";

import { useRef } from "react";

// Horizontal scroller: arrows move ONE card at a time, mouse drag scrolls
// freely, and touch scrolls natively. Used for the homepage sliders.
export function HScroll({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: false });

  // One card = first child's width + the flex gap.
  const cardStep = (el: HTMLDivElement) => {
    const first = el.children[0] as HTMLElement | undefined;
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "18") || 18;
    return first ? first.getBoundingClientRect().width + gap : 320;
  };

  // Manual rAF animation (smooth scrollBy is unreliable in snap containers).
  const by = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft;
    const target = start + dir * cardStep(el);
    const t0 = performance.now();
    const dur = 320;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.scrollLeft = start + (target - start) * ease;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Mouse drag-to-scroll (free). Touch uses native scrolling.
  const onDown = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    drag.current = { down: true, startX: e.pageX, startScroll: el.scrollLeft, moved: false };
    el.classList.add("dragging");
  };
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || !drag.current.down) return;
    const dx = e.pageX - drag.current.startX;
    if (Math.abs(dx) > 3) drag.current.moved = true;
    el.scrollLeft = drag.current.startScroll - dx;
  };
  const onUp = () => {
    const el = ref.current;
    drag.current.down = false;
    el?.classList.remove("dragging");
  };
  // Swallow the click that ends a drag so cards aren't accidentally opened.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
  };

  return (
    <div className="hscroll-wrap">
      <button type="button" className="hscroll-arrow hscroll-right" aria-label="السابق" onClick={() => by(1)}>
        <i className="fa-solid fa-chevron-right"></i>
      </button>

      <div
        ref={ref}
        className={`home-hscroll ${className}`}
        onMouseDown={onDown}
        onMouseMove={onMove}
        onMouseUp={onUp}
        onMouseLeave={onUp}
        onClickCapture={onClickCapture}
      >
        {children}
      </div>

      <button type="button" className="hscroll-arrow hscroll-left" aria-label="التالي" onClick={() => by(-1)}>
        <i className="fa-solid fa-chevron-left"></i>
      </button>
    </div>
  );
}
