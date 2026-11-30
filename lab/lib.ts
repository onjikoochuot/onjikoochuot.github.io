// Shared lab helpers: market data and Viko's real trade management (used by run.ts and the one-off studies).
import { trailStop } from "../app/src/engine/trail";
import { costsFor, marketFill } from "../app/src/engine/costs";
import type { Candle, Tf } from "../app/src/engine/types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function getJson(url: string): Promise<any> {
  for (let a = 0; a < 4; a++) {
    try { const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }); if (r.ok) return await r.json(); } catch { /* retry */ }
    await sleep(1500 * (a + 1));
  }
  throw new Error("fetch failed " + url);
}

/** Yahoo candles plus the exchange's UTC offset (seconds), last (possibly unfinished) candle dropped. */
export async function yahooRaw(sym: string, interval: "1d" | "60m", range: string): Promise<{ c: Candle[]; gmtoffset: number }> {
  const j = await getJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${interval}&range=${range}`);
  const r = j.chart?.result?.[0]; if (!r) return { c: [], gmtoffset: 0 };
  const q = r.indicators.quote[0];
  const c: Candle[] = r.timestamp.map((t: number, i: number) => ({ t, o: q.open[i], h: q.high[i], l: q.low[i], c: q.close[i], v: q.volume[i] ?? 0 }))
    .filter((x: Candle) => [x.o, x.h, x.l, x.c].every((v) => typeof v === "number" && v > 0));
  return { c: c.slice(0, -1), gmtoffset: Number(r.meta?.gmtoffset ?? 0) };
}

export const kindOf = (s: string) => { const l = costsFor(s).label; return l.startsWith("major") ? "major" : l.startsWith("smaller") ? "alt" : l.startsWith("currency") ? "fx" : l.startsWith("commodity") ? "commod" : "stock/index"; };

/**
 * Viko's real management, candle by candle: target 1 noted (half closed there only if splitAtT1), trailing stop, target 2, time limit. Returns R after costs.
 * splitAtT1=false is the live rule since Nov 30 2026 (owner decision after lab/exit-paired.mjs); true reproduces the older lab runs.
 * gap=true: a stop gapped through fills at the bar's open (the worse of stop and open), then slippage. gap=false: the old fill at the stop.
 */
export function manage(c: Candle[], i: number, s: { dir: "long" | "short"; stop: number; target1: number; target2: number }, sym: string, maxHold: number, gap = true, splitAtT1 = false) {
  const long = s.dir === "long", cost = costsFor(sym);
  const entry = marketFill(c[i].c, long ? "buy" : "sell", cost);
  const risk = Math.abs(entry - s.stop);
  if (!(risk > 0)) return null;
  let stop = s.stop, peak = entry, half = false, pnl = -entry * cost.fee, left = 1, exitI = i, how = "time";
  const gain = (px: number) => (long ? px - entry : entry - px);
  const close = (px: number, part: number, market: boolean) => { const fill = market ? marketFill(px, long ? "sell" : "buy", cost) : px; pnl += part * (gain(fill) - fill * cost.fee); left -= part; };
  let t1First: boolean | null = null;
  for (let k = i + 1; k < c.length && k <= i + maxHold; k++) {
    const b = c[k];
    const stopHit = long ? b.l <= stop : b.h >= stop;
    if (stopHit) { close(gap ? (long ? Math.min(stop, b.o) : Math.max(stop, b.o)) : stop, left, true); exitI = k; how = stop === s.stop ? "stop" : (long ? stop > entry : stop < entry) ? "trail-profit" : "trail"; if (t1First === null) t1First = false; break; }
    if (!half && (long ? b.h >= s.target1 : b.l <= s.target1)) { if (splitAtT1) close(s.target1, 0.5, false); half = true; if (t1First === null) t1First = true; }
    if (half && (long ? b.h >= s.target2 : b.l <= s.target2)) { close(s.target2, left, false); exitI = k; how = "t2"; break; }
    peak = long ? Math.max(peak, b.h) : Math.min(peak, b.l);
    const tr = trailStop({ dir: s.dir, entry, initialStop: s.stop, stop, target1: s.target1, target2: s.target2, peak, price: b.c, t1Hit: half });
    if (tr) stop = tr.stop;
    exitI = k;
  }
  if (left > 1e-9) { close(c[exitI].c, left, true); }
  return { rNet: pnl / risk, t1First, how, bars: exitI - i };
}

/** Stats used by the evidence standard: n, win rate, mean R, t = mean / (sd / sqrt n). */
export function stat(x: number[]) {
  const n = x.length; if (!n) return { n: 0, win: 0, avgR: 0, t: 0 };
  const m = x.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / n);
  return { n, win: x.filter((v) => v > 0).length / n, avgR: m, t: sd > 0 ? m / (sd / Math.sqrt(n)) : 0 };
}

/** Time-ordered split per market: first 70% of each market's trades = old, last 30% = new. */
export function split<T extends { sym: string; t: number }>(rows: T[]): { old: T[]; recent: T[] } {
  const by = new Map<string, T[]>(); for (const r of rows) { const k = r.sym; if (!by.has(k)) by.set(k, []); by.get(k)!.push(r); }
  const old: T[] = [], recent: T[] = [];
  for (const v of by.values()) { v.sort((a, b) => a.t - b.t); const cut = Math.floor(v.length * 0.7); v.forEach((r, i) => (i < cut ? old : recent).push(r)); }
  return { old, recent };
}

/** The markets the tested edge covers: stocks, funds, indices, commodities (lab groups commod, indices, stocks, stocks2, world). */
export const EDGE_SYMS = [
  "GC=F", "SI=F", "CL=F", "NG=F", "HG=F",
  "^GSPC", "^NDX", "^DJI", "^GDAXI", "^FTSE", "^N225",
  "AAPL", "MSFT", "NVDA", "AMZN", "TSLA", "META",
  "GOOGL", "JPM", "V", "UNH", "XOM", "JNJ", "PG", "HD", "COST", "AVGO", "AMD", "NFLX", "KO", "PEP", "WMT", "BAC", "CRM", "ORCL", "ADBE", "LLY",
  "^RUT", "^STOXX50E", "^HSI", "^NSEI", "PA=F", "PL=F", "ZC=F", "ZW=F", "KC=F", "BZ=F",
];
export type { Candle, Tf };
