/** Scroll cue for horizontal scrollers (pill rows, wide tables): marks them with class "hscroll" and keeps data-hs = none | start | mid | end,
 *  which index.css turns into an edge fade (and a small chevron on pill rows) so people can tell there is more to the side. */
const SELECTOR = ".seg, .chips, .hscroll, .pd-table-wrap, .tbl-wrap, .tr-section, [data-hscroll]";

export function installHScroll(): () => void {
  const marked = new Set<HTMLElement>();
  const update = (el: HTMLElement) => {
    const max = el.scrollWidth - el.clientWidth;
    const st = max <= 2 ? "none" : el.scrollLeft <= 2 ? "start" : el.scrollLeft >= max - 2 ? "end" : "mid";
    if (el.dataset.hs !== st) el.dataset.hs = st;
  };
  const onScroll = (e: Event) => update(e.currentTarget as HTMLElement);
  const sweep = () => {
    for (const el of marked) if (!el.isConnected) { el.removeEventListener("scroll", onScroll); marked.delete(el); }
    document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
      if (!el.classList.contains("hscroll")) el.classList.add("hscroll");
      if (!marked.has(el)) {
        marked.add(el); el.addEventListener("scroll", onScroll, { passive: true });
        update(el);
        // Bring the lit pill into view the first time, so the current choice is never hidden off to the side.
        const on = el.querySelector<HTMLElement>('.on, [aria-checked="true"], [aria-selected="true"]');
        if (on && el.dataset.hs !== "none" && (on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth || on.offsetLeft < el.scrollLeft)) el.scrollLeft = Math.max(0, on.offsetLeft + on.offsetWidth - el.clientWidth + 28);
      }
      update(el);
    });
  };
  let timer = 0;
  const later = () => { if (!timer) timer = window.setTimeout(() => { timer = 0; sweep(); }, 120); };
  const mo = new MutationObserver(later);
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", later);
  sweep();
  return () => { mo.disconnect(); removeEventListener("resize", later); clearTimeout(timer); marked.forEach((el) => el.removeEventListener("scroll", onScroll)); };
}
