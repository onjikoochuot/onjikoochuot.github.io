// Polling that costs nothing while you aren't looking, and requests that several screens share.

/** Hidden tabs and minimised windows don't poll. Exported for tests. */
export const isHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

/**
 * Calls `fn` every `ms` while the page is visible. While the tab is hidden nothing runs; when it comes back,
 * `fn` runs at once if a turn was missed. Does not call `fn` immediately (callers load first). Returns a stop function.
 */
export function every(fn: () => unknown, ms: number): () => void {
  let last = Date.now();
  const run = () => {
    if (isHidden()) return;
    last = Date.now();
    try { const r = fn() as Promise<unknown> | undefined; r?.catch?.(() => {}); } catch { /* the caller shows its own errors */ }
  };
  const id = setInterval(run, ms);
  const onVis = () => { if (!isHidden() && Date.now() - last >= ms) run(); };
  document.addEventListener("visibilitychange", onVis);
  return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
}

const memo = new Map<string, { at: number; p: Promise<unknown> }>();
/** One request for everyone who asks for the same thing within `ttl` ms (in-flight requests are shared too). Failures aren't cached. */
export function shared<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.p as Promise<T>;
  const p = fn();
  const entry = { at: Date.now(), p };
  memo.set(key, entry);
  p.catch(() => { if (memo.get(key) === entry) memo.delete(key); });
  return p;
}
/** Drop shared results whose key starts with `prefix` (after anything that changes them). */
export function forget(prefix: string) { for (const k of [...memo.keys()]) if (k.startsWith(prefix)) memo.delete(k); }
/** Forget every shared result (used by the Refresh button so the next request goes to the server). */
export function clearShared() { memo.clear(); }
