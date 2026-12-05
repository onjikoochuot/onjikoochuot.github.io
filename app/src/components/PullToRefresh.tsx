import { useEffect, useRef } from "react";

const THRESHOLD = 70; // px of indicator travel (about 115px of finger travel) that counts as "pull far enough"
const MAX = 100;
const RESIST = 0.6;
/** Things a drag must not start in: the chart, sideways scrollers, open sheets and dialogs, text fields. */
const BLOCK = ".chart-box, .chart, canvas, .hscroll, .modal, .qm-panel, .rail.open, .sheet, [role=dialog], textarea, input, select, [contenteditable=true]";

/** Is `el` (or a parent) a scroller that can still scroll, in the sense that matters for a downward drag? */
function innerScrolled(el: Element | null): boolean {
  for (let p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight && p.scrollTop > 0) return true;
    if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && p.scrollWidth > p.clientWidth) return true;
  }
  return false;
}

/** Touch only: drag down from the top of the page to refresh. The indicator moves with transform only (no layout), via the DOM, not React state. */
export default function PullToRefresh({ onRefresh }: { onRefresh: () => Promise<unknown> | void }) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef(onRefresh);
  cb.current = onRefresh;
  useEffect(() => {
    const el = box.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let y0 = 0, x0 = 0, off = 0, mode: "idle" | "maybe" | "pull" | "busy" = "idle";
    const set = (o: number, anim: boolean) => {
      el.style.transition = anim && !still ? "transform .22s ease, opacity .22s ease" : "none";
      el.style.transform = `translate(-50%, ${o - 46}px)`;
      el.style.opacity = o > 6 ? "1" : "0";
      el.dataset.state = mode === "busy" ? "busy" : o >= THRESHOLD ? "ready" : "pull";
      const arrow = el.firstElementChild as HTMLElement | null;
      if (arrow && mode !== "busy" && !still) arrow.style.transform = `rotate(${Math.min(o / THRESHOLD, 1) * 180}deg)`;
    };
    const start = (e: TouchEvent) => {
      if (mode === "busy") return;
      mode = "idle";
      if (e.touches.length !== 1) return;
      const t = e.target as Element | null;
      if ((document.scrollingElement?.scrollTop ?? window.scrollY) > 0) return;
      if (!t || t.closest(BLOCK) || document.querySelector(".modal, .qm-panel, .rail.open") || innerScrolled(t)) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; off = 0; mode = "maybe";
    };
    const move = (e: TouchEvent) => {
      if (mode !== "maybe" && mode !== "pull") return;
      const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
      if (mode === "maybe") {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { mode = "idle"; return; }
        if (dy < -6) { mode = "idle"; return; }
        if (dy < 8) return;
        mode = "pull";
      }
      if ((document.scrollingElement?.scrollTop ?? window.scrollY) > 0) { mode = "idle"; set(0, true); return; }
      off = Math.max(0, Math.min(MAX, dy * RESIST));
      set(off, false);
    };
    const end = () => {
      if (mode !== "pull") { mode = "idle"; return; }
      if (off >= THRESHOLD) {
        mode = "busy"; set(48, true);
        Promise.resolve(cb.current()).catch(() => {}).finally(() => { mode = "idle"; off = 0; set(0, true); });
      } else { mode = "idle"; off = 0; set(0, true); }
    };
    const o = { passive: true } as const;
    document.addEventListener("touchstart", start, o); document.addEventListener("touchmove", move, o);
    document.addEventListener("touchend", end, o); document.addEventListener("touchcancel", end, o);
    return () => { document.removeEventListener("touchstart", start); document.removeEventListener("touchmove", move); document.removeEventListener("touchend", end); document.removeEventListener("touchcancel", end); };
  }, []);
  return (
    <div className="ptr" ref={box} aria-hidden="true" data-state="pull">
      <svg className="ptr-arrow" viewBox="0 0 24 24"><path d="M12 5v13M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="ptr-spin" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.7-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
    </div>
  );
}
