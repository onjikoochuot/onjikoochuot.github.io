// Browser history for a single-page app: Back must close what is open (menus, dialogs, chat) before it changes page,
// and every closing path must leave no empty "ghost" entry behind.
//
// An overlay pushes one history entry when it opens ({ ov: token }, same URL). Back (popstate) closes the top-most open
// overlay. Closing it with its own button removes its entry again with history.back(), only if it is still the current one.
// Going to a new page while an overlay is open replaces the overlay's entry with the page's entry.
import { useEffect, useRef } from "react";

type Ov = { token: string; close: () => void; pushed: boolean; detached: boolean };
const stack: Ov[] = [];
let backing = 0; // history.back() calls we made ourselves and have not seen the popstate for
let queue: (() => void)[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

const flush = () => { backing = 0; clearTimeout(timer); const q = queue; queue = []; q.forEach((f) => f()); };
const backOnce = () => { backing++; clearTimeout(timer); timer = setTimeout(flush, 600); history.back(); };
/** History changes wait while one of our own back() calls is still in flight. */
const run = (fn: () => void) => { if (backing > 0) queue.push(fn); else fn(); };
const top = () => [...stack].reverse().find((o) => o.pushed && !o.detached);
const saveScroll = () => { try { history.replaceState({ ...(history.state ?? {}), sy: window.scrollY }, ""); } catch { /* ignore */ } };

function onPop(e: PopStateEvent) {
  if (backing > 0) { backing--; if (backing > 0) return;
    const now = e.state as { ov?: string } | null; // two dialogs closed at once: also step over the lower one's entry
    if (now?.ov && !stack.some((o) => o.token === now.ov)) { backOnce(); return; }
    flush(); return; }
  const t = top();
  if (t) { t.detached = true; stack.splice(stack.indexOf(t), 1); t.close(); } // Back closes the overlay
  const st = e.state as { ov?: string } | null;
  // Landed on the entry of an overlay that is no longer open (e.g. after a reload): skip over it.
  if (st?.ov && !stack.some((o) => o.token === st.ov)) backOnce();
}
if (typeof window !== "undefined") {
  window.addEventListener("popstate", onPop);
  // A reload while a dialog was open leaves its entry as the current one: step back onto the page.
  if ((history.state as { ov?: string } | null)?.ov) history.back();
}

/** Call with `active` true while an overlay is showing; `onClose` is what Back should do to close it. */
export function useBackClose(active: boolean, onClose: () => void) {
  const ref = useRef(onClose);
  ref.current = onClose;
  useEffect(() => {
    if (!active) return;
    const ov: Ov = { token: Math.random().toString(36).slice(2), close: () => ref.current(), pushed: false, detached: false };
    stack.push(ov);
    run(() => { if (ov.detached) return; saveScroll(); history.pushState({ ov: ov.token }, "", location.href); ov.pushed = true; });
    return () => {
      const i = stack.indexOf(ov); if (i >= 0) stack.splice(i, 1);
      if (ov.detached) return;
      ov.detached = true;
      run(() => { if (ov.pushed && (history.state as { ov?: string } | null)?.ov === ov.token) backOnce(); });
    };
  }, [active]);
}

/** Go to a hash. "push" adds a history entry (new page or market); "replace" edits the current one (timeframe change).
 *  If an overlay is on top, its entry becomes the page's entry, so Back goes to the page before. */
export function navigate(hash: string, mode: "push" | "replace" = "push") {
  run(() => {
    const t = top();
    if (t && mode === "push" && (history.state as { ov?: string } | null)?.ov === t.token) {
      t.detached = true; stack.splice(stack.indexOf(t), 1);
      if (location.hash !== hash) history.replaceState(null, "", hash);
      else history.replaceState(null, "", hash);
      return;
    }
    if (mode === "replace") { if (location.hash !== hash) history.replaceState(history.state, "", hash); return; }
    if (location.hash === hash) return;
    saveScroll();
    history.pushState(null, "", hash);
  });
}

/** Scroll position saved on a history entry, if any. */
export const savedScroll = (state: unknown): number | undefined => { const y = (state as { sy?: unknown } | null)?.sy; return typeof y === "number" ? y : undefined; };
