import { useCallback, useEffect, useRef, useState } from "react";
import type { Row, Status } from "../wb/paper";
import { every } from "./poll";
import results from "../wb/results.json";

const URL_ = "https://uqadknhcrctqgfljpuoq.supabase.co/functions/v1/viko-workbench";
export type Trade = Row & { id: string; late: boolean; setup: string | null; reason: string | null; note: string | null; random_r: number | null };
export type Strat = { id: string; status: Status; status_reason: string | null; started_at: string; ended_at: string | null };
export type WbEvent = { id: number; at: string; kind: string; strategy_id: string | null; message: string };
export type State = { state: { paused: boolean; last_tick: string | null; last_ok: string | null; feeds: Record<string, number>; errors: string[] }; strategies: Strat[]; open: Trade[]; closed: Trade[]; cancelled?: Trade[]; events: WbEvent[]; at: number };
export class KeyError extends Error {}
export async function call<T>(key: string, route: string, body?: unknown): Promise<T> {
  let r: Response;
  try { r = await fetch(`${URL_}/${route}`, { method: body === undefined ? "GET" : "POST", headers: { "content-type": "application/json", "x-viko-key": key }, body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new Error("Can't reach the server. Check your internet connection."); }
  const j = await r.json().catch(() => ({})) as { error?: string };
  if (r.status === 401) throw new KeyError(j.error ?? "Your app key is wrong.");
  if (!r.ok) throw new Error(j.error ?? `Server error ${r.status}`);
  return j as T;
}
export type Wb = { data: State | null; error: string; badKey: boolean; loading: boolean; reload: () => Promise<void> };
export function useWb(key: string): Wb {
  const [data, setData] = useState<State | null>(null), [error, setError] = useState(""), [badKey, setBad] = useState(false), [loading, setLoading] = useState(!!key);
  const cur = useRef(key); cur.current = key;
  const reload = useCallback(async () => {
    if (!key) return;
    try { const d = await call<State>(key, "state"); if (cur.current !== key) return; setData(d); setError(""); setBad(false); }
    catch (e) { if (cur.current !== key) return; setBad(e instanceof KeyError); setError((e as Error).message); }
    finally { if (cur.current === key) setLoading(false); }
  }, [key]);
  useEffect(() => { setData(null); setError(""); setBad(false); setLoading(!!key); if (!key) return; void reload(); return every(reload, 180_000); }, [key, reload]);
  return { data, error, badKey, loading, reload };
}
export type Result = { id: string; family: string; name: string; n: number; nOld: number; nNew: number; from: string; cut: string; to: string; gross: number; net: number; old: number; new: number; std: number; dbl: number; t: number; sd: number; win: number; random: number; pRandom: number; dd: number; perWeek: number; need: number | null; fails?: string[]; devPass?: boolean; holdout?: { n: number; from: string; to: string; net: number; dbl: number; t: number; win: number; dd: number; random: number; pRandom: number } };
export const LAB = results as unknown as { ranOn: string; picks: string[]; rows: Result[] };
/** A price as typed. "1,1735" and "4,190.5" both work; anything unclear is NaN. `near` is the current price. */
export function parsePrice(v: string, near = 0): number {
  const s = v.trim().replace(/\s/g, ""), x = near >= 100 && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
  return /^\d+(\.\d*)?$|^\.\d+$/.test(x) ? Number(x) : NaN;
}
export const rFmt = (v: number | null | undefined, d = 2) => (v == null || !Number.isFinite(v) ? "–" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}R`);
export const money = (v: number) => `${v < 0 ? "−" : v > 0 ? "+" : ""}$${Math.abs(v).toFixed(2)}`;
export const px = (v: number | null | undefined) => (v == null ? "–" : v >= 1000 ? v.toFixed(1) : v >= 20 ? v.toFixed(3) : v.toFixed(5));
export const when = (sec: number | null) => (sec == null ? "–" : new Date(sec * 1000).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
export const ago = (iso: string | null, now = Date.now()) => { if (!iso) return "never"; const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
