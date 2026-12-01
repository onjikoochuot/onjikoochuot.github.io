// Study (Dec 1 2026): the trend-following family, as a candidate only.
// A) Standalone, long only, daily, real costs, gap-aware stops:
//    "donch55": close breaks the prior 55-day high while above the 200-day SMA; stop 2x ATR(20); exit on a 3x ATR chandelier trail.
//    "golden":  50-day SMA crosses above the 200-day SMA with the close above the 200-day SMA; same stop and trail.
// B) As a filter on Viko's tested edge: every APPROVED daily setup, managed exactly like live (whole position at T2 or trailing
//    stop, lab/lib.ts manage with gap fills, T2-only), tagged with sma50>sma200 and "a 55-day high within the last 20 bars".
// No look-ahead: every decision on bar i uses candles 0..i only; entries fill at bar i's close (+ costs), like run.ts.
// Usage: node lab/dist/trendstudy.mjs out.jsonl SYM1,SYM2,...   (Yahoo symbols, no "yahoo:" prefix)
import { analyze } from "../app/src/engine/analyze";
import { costsFor, marketFill } from "../app/src/engine/costs";
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, type Candle } from "./lib";

const sma = (c: Candle[], n: number) => { const o: number[] = new Array(c.length).fill(NaN); let s = 0; for (let i = 0; i < c.length; i++) { s += c[i].c; if (i >= n) s -= c[i - n].c; if (i >= n - 1) o[i] = s / n; } return o; };
const atrN = (c: Candle[], n: number) => { const o: number[] = new Array(c.length).fill(NaN); let s = 0; const tr: number[] = []; for (let i = 0; i < c.length; i++) { const t = i ? Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c)) : c[i].h - c[i].l; tr.push(t); s += t; if (i >= n) s -= tr[i - n]; if (i >= n - 1) o[i] = s / n; } return o; };
const hh = (c: Candle[], i: number, n: number) => { let m = -Infinity; for (let k = Math.max(0, i - n); k < i; k++) m = Math.max(m, c[k].h); return m; }; // prior n bars, excluding i

/** Long trend trade: entry at close of i (+costs), stop 2 ATR, 3 ATR chandelier from the highest close, gap-aware stop fills. R after costs. */
function trendTrade(c: Candle[], i: number, atr: number[], sym: string, maxHold = 250) {
  const cost = costsFor(sym), entry = marketFill(c[i].c, "buy", cost), a0 = atr[i];
  let stop = entry - 2 * a0; const risk = entry - stop;
  if (!(risk > 0)) return null;
  let pnl = -entry * cost.fee, hi = c[i].c, k = i + 1;
  for (; k < c.length && k <= i + maxHold; k++) {
    const b = c[k];
    if (b.l <= stop) { const fill = marketFill(Math.min(stop, b.o), "sell", cost); pnl += fill - entry - fill * cost.fee; return { r: pnl / risk, bars: k - i }; }
    hi = Math.max(hi, b.c);
    if (Number.isFinite(atr[k])) stop = Math.max(stop, hi - 3 * atr[k]); // only ever moves up
  }
  const last = c[Math.min(k, c.length - 1)], fill = marketFill(last.c, "sell", cost);
  pnl += fill - entry - fill * cost.fee;
  return { r: pnl / risk, bars: k - i };
}

const [out, list] = process.argv.slice(2);
writeFileSync(out, "");
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now(), kind = kindOf(sym);
  let c: Candle[]; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  if (c.length < 400) { console.log(sym, "too short"); continue; }
  const s50 = sma(c, 50), s200 = sma(c, 200), atr = atrN(c, 20);
  // A) standalone strategies, one position at a time per strategy
  for (const strat of ["donch55", "golden"] as const) {
    let busy = -1;
    for (let i = 300; i < c.length - 2; i++) {
      if (i <= busy || !Number.isFinite(atr[i])) continue;
      const above = c[i].c > s200[i];
      const sig = strat === "donch55" ? above && c[i].c > hh(c, i, 55) : above && s50[i] > s200[i] && s50[i - 1] <= s200[i - 1];
      if (!sig) continue;
      const m = trendTrade(c, i, atr, sym); if (!m) continue;
      appendFileSync(out, JSON.stringify({ sym, kind, t: c[i].t, strat, r: +m.r.toFixed(4) }) + "\n");
      busy = i + m.bars;
    }
  }
  // B) Viko's edge, tagged with trend-following features known at bar i
  let busy = -1, n = 0;
  for (let i = 300; i < c.length - 2; i++) {
    if (i <= busy) continue;
    const a = analyze(c.slice(Math.max(0, i + 1 - 900), i + 1), "1d", undefined, sym);
    const s = a.setups.find((x) => x.triggered && !x.hardFail && x.verdict !== "NO TRADE" && x.rr1 >= 1.5);
    if (!s) continue;
    const m = manage(c, i, s, sym, 60, true, false); // live management: T2-only, gap-aware stops
    if (!m) continue;
    if (s.verdict === "APPROVED") {
      let recentHigh = false; for (let k = Math.max(56, i - 19); k <= i; k++) if (c[k].c > hh(c, k, 55)) { recentHigh = true; break; }
      appendFileSync(out, JSON.stringify({ sym, kind, t: c[i].t, strat: "edge", r: +m.rNet.toFixed(4), golden: s50[i] > s200[i], donch: recentHigh, rr2: s.rr2 }) + "\n");
      n++;
    }
    busy = i + Math.max(1, Math.min(m.bars, 60));
  }
  console.log(`${sym}: ${c.length} candles, ${n} edge trades, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
