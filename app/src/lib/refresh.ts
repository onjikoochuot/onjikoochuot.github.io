// Helpers for the Refresh button and pull-to-refresh.

let inflight = 0;
let installed = false;
/** Count requests in flight (once), so the Refresh icon can spin until the page has what it asked for. */
export function countRequests() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const orig = window.fetch.bind(window);
  window.fetch = (...a: Parameters<typeof fetch>) => { inflight++; const p = orig(...a); const done = () => { inflight--; }; p.then(done, done); return p; };
}
countRequests();

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Resolves once nothing is loading (after at least `min` ms, giving up after `max` ms). */
export async function whenIdle(min = 800, max = 8000) {
  const t0 = Date.now();
  await wait(Math.min(min, 150)); // let the fresh requests start
  while (Date.now() - t0 < max && (inflight > 0 || Date.now() - t0 < min)) await wait(100);
}
export const pendingRequests = () => inflight;
