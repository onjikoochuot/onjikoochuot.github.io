// Viko background picks. Scans markets and saves the best setup per chart.
// POST /viko-picks/scan  {pairs: [symbol, tf][]}  header x-viko-key (cron key) — sent by pg_cron (viko_private.scan_minute),
//                        which picks the open markets that are due, up to MAX_PAIRS per call. (Legacy {tf, parts, part} still works.)
// POST /viko-picks/sync  header x-viko-key — keeps the scan queue (viko_scan_queue) in step with the market list; run daily.
// GET  /viko-picks/list  public — the latest result for every market and timeframe
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { candles, sha256, TF, type Memo, type Tf } from "./market.ts";
// @ts-ignore engine bundle, pinned to a commit (built by scripts/build-functions.sh)
import * as ENGINE from "https://cdn.jsdelivr.net/gh/onjikoochuot/onjikoochuot.github.io@7104c9fcc904bfa5aa2e28b91f068c0c6a7a2b6e/supabase/functions/viko-paper/engine.js";
const { analyze } = ENGINE;
/** Load your broker's financing exclusions (viko-auto /financing) so the scanner never approves a market financing has pushed out of the edge. */
async function loadFinancing(db: any) { const { data } = await db.from("viko_settings").select("v").eq("k", "financing").maybeSingle(); (ENGINE as any).setFinancingExcluded?.((data?.v as any)?.excluded ?? {}); (ENGINE as any).setFinancing?.(Object.fromEntries(Object.entries((data?.v as any)?.rates ?? {}).map(([k, v]: [string, any]) => [k, v?.annual ?? null]))); }

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-viko-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", ...extra } });
const TF_HOURS: Record<string, number> = { "5m": 1 / 12, "15m": 0.25, "30m": 0.5, "1h": 1, "2h": 2, "4h": 4, "1d": 24, "1w": 168, "1M": 730 };
/** Charts per call. One analysis costs ~20-100 ms of CPU; 20 stays inside the edge runtime's 2 s CPU limit. */
export const MAX_PAIRS = 20;

import { UNIVERSE } from "./universe.ts";
import { lastClosed, uptrendSetup } from "./uptrend.ts"; // Uptrend rule paper test (app/src/engine/uptrend.ts, copied by scripts/build-functions.sh)
const BY_ID = new Map(UNIVERSE.map((u) => [u[0], u]));

type CalEvent = { title: string; currency: string; impact: string; at: number };
let calCache: { at: number; ev: CalEvent[] } | null = null; // reused while the worker stays warm
async function calendar(): Promise<CalEvent[]> {
  if (calCache && Date.now() - calCache.at < 30 * 60000) return calCache.ev;
  const all: CalEvent[] = [];
  for (const f of ["ff_calendar_thisweek.json", "ff_calendar_nextweek.json"]) {
    try {
      const r = await fetch(`https://nfs.faireconomy.media/${f}`);
      if (!r.ok) continue;
      for (const e of await r.json()) all.push({ title: String(e.title), currency: String(e.country), impact: String(e.impact), at: Date.parse(e.date) });
    } catch { /* optional */ }
  }
  if (all.length) calCache = { at: Date.now(), ev: all };
  return all;
}
function currenciesFor(symbol: string): string[] {
  const s = symbol.split(":")[1] ?? "";
  if (s.endsWith("=X")) { const p = s.replace("=X", ""); return [p.slice(0, 3), p.slice(3, 6)]; }
  if (s === "^FTSE") return ["GBP"];
  if (s === "^GDAXI") return ["EUR"];
  if (s === "^N225") return ["JPY"];
  if (s.endsWith(".JO")) return ["ZAR"];
  return ["USD"];
}

/** Which charts a scan request asks for: explicit pairs (current), or one timeframe split into parts (legacy). */
export function pairsFrom(b: any): [string, Tf][] | string {
  if (Array.isArray(b?.pairs)) {
    const out: [string, Tf][] = [];
    for (const p of b.pairs.slice(0, MAX_PAIRS)) {
      if (!Array.isArray(p) || !BY_ID.has(String(p[0])) || !(TF as readonly string[]).includes(String(p[1]))) continue;
      out.push([String(p[0]), String(p[1]) as Tf]);
    }
    return out;
  }
  const tf = String(b?.tf) as Tf;
  if (!(tf in TF_HOURS)) return "bad tf";
  const parts = Math.min(128, Math.max(1, Number(b.parts ?? 1)));
  const part = Math.min(parts - 1, Math.max(0, Number(b.part ?? 0)));
  const size = Math.ceil(UNIVERSE.length / parts);
  return UNIVERSE.slice(part * size, part * size + size).map((u) => [u[0], tf] as [string, Tf]);
}

async function authorised(db: any, req: Request) {
  const given = req.headers.get("x-viko-key");
  if (!given) return false;
  const { data: keys } = await db.from("viko_config").select("v").eq("k", "cron_key");
  const h = await sha256(given);
  return (keys ?? []).some((r: any) => r.v === h);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const route = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  // Daily usage guard (migration 20261205_usage_guard.sql): one cheap RPC per request; fails open if the guard is unavailable.
  // "scan" is already counted (and budgeted) by viko_private.scan_minute() before it fires, so it is not counted twice here.
  if (route !== "scan") {
    const over = await db.rpc("viko_usage_hit", { p_fn: "viko-picks" }).then(({ data, error }: any) => !error && data === false, () => false);
    if (over) return json({ error: "Daily usage limit reached; paused until tomorrow (UTC)." }, 429);
  }

  if (route === "list") {
    // Closed markets keep their daily/weekly/monthly rows fresh (re-read every 2-24 h); their short-timeframe rows
    // go stale, and the screens hide those after 2 bars anyway, so they aren't sent (smaller download).
    const since = (h: number) => new Date(Date.now() - h * 3600000).toISOString();
    // The database returns at most 1,000 rows per request, so read page by page (2,000+ rows match on a busy day).
    const data: any[] = [];
    for (let from = 0; from < 20000; from += 1000) {
      const { data: page, error } = await db.from("viko_picks").select("symbol,tf,label,market,price,candle_t,scanned_at,verdict,dir,score,hard_fail,triggered,rr1,setup,news_warn,approved_since,uptrend").gt("scanned_at", since(48))
        .or(`tf.in.(1d,1w,1M),scanned_at.gt.${since(12)}`)
        .or("verdict.eq.APPROVED,and(hard_fail.eq.false,score.gte.55),uptrend.not.is.null") // only rows the screens use
        .order("symbol").order("tf").range(from, from + 999);
      if (error) return json({ error: error.message }, 500);
      data.push(...(page ?? []));
      if ((page ?? []).length < 1000) break;
    }
    return json({ rows: data, now: Date.now() }, 200, { "Cache-Control": "public, max-age=60" });
  }

  if (route === "sync") {
    if (!(await authorised(db, req))) return json({ error: "unauthorised" }, 401);
    const want = UNIVERSE.flatMap(([id, , market]) => TF.map((tf) => ({ symbol: id, tf, market })));
    const { error } = await db.from("viko_scan_queue").upsert(want, { onConflict: "symbol,tf", ignoreDuplicates: true });
    if (error) return json({ error: error.message }, 500);
    const { data: have } = await db.from("viko_scan_queue").select("symbol").limit(10000);
    const gone = [...new Set((have ?? []).map((r: any) => r.symbol as string))].filter((s) => !BY_ID.has(s));
    if (gone.length) await db.from("viko_scan_queue").delete().in("symbol", gone);
    return json({ ok: true, queue: want.length, removed: gone.length });
  }

  if (route === "scan") {
    if (!(await authorised(db, req))) return json({ error: "unauthorised" }, 401);
    await loadFinancing(db).catch(() => {});
    const b = await req.json().catch(() => ({}));
    const pairs = pairsFrom(b);
    if (typeof pairs === "string") return json({ error: pairs }, 400);
    const cal = await calendar();
    const now = Date.now();
    const memo: Memo = new Map(); // one download per feed, shared by the timeframes built from it
    const rows: any[] = [];
    let i = 0, failed = 0, short = 0;
    const worker = async () => {
      while (i < pairs.length) {
        const [id, tf] = pairs[i++];
        const [, label, market] = BY_ID.get(id)!;
        try {
          const k = await candles(id, tf, memo);
          if (k.length < 150) { short++; continue; }
          const a = analyze(k, tf, undefined, id);
          const s = a.best;
          const last = k[k.length - 1];
          let news_warn: string | null = null;
          const cur = currenciesFor(id);
          const windowMs = Math.max(3, 2 * TF_HOURS[tf]) * 3600000;
          const big = cal.find((e) => e.impact === "High" && cur.includes(e.currency) && e.at > now && e.at - now <= windowMs);
          if (big) news_warn = `${big.title} (${big.currency}) is due ${new Date(big.at).toISOString()}`;
          let setup = null;
          // Only what the Picks screen needs, to keep the list small for phones.
          if (s) setup = { name: s.name, degree: s.degree, dir: s.dir, entry: s.entry, stop: s.stop, invalidation: s.invalidation, target1: s.target1, target2: s.target2, score: s.score, verdict: s.verdict, hardFail: s.hardFail, triggered: s.triggered, rr1: s.rr1, rr2: s.rr2, expectBars: s.expectBars, edge: s.edge };
          // Uptrend rule (paper test): daily charts only, judged on the last CLOSED daily candle; null = no signal.
          const uptrend = tf === "1d" ? uptrendSetup(lastClosed(k, Math.floor(now / 1000)), id) : null;
          rows.push({
            symbol: id, tf, label, market, price: last.c, candle_t: last.t, scanned_at: new Date().toISOString(),
            verdict: s?.verdict ?? null, dir: s?.dir ?? null, score: s?.score ?? null, hard_fail: s?.hardFail ?? null,
            triggered: s?.triggered ?? null, rr1: s?.rr1 ?? null, setup, news_warn, uptrend,
          });
        } catch { failed++; }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    if (rows.length) {
      const { error } = await db.from("viko_picks").upsert(rows);
      if (error) return json({ error: error.message }, 500);
    }
    return json({ ok: true, asked: pairs.length, saved: rows.length, failed, short, fetches: memo.size, approved: rows.filter((r) => r.verdict === "APPROVED").length });
  }
  return json({ error: "not found" }, 404);
});
