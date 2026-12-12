// Adaptive trade management study (Dec 12 2026, owner request: "keep checking the chart and change the trade, not just wait for a rule").
// Same edge entries (APPROVED daily longs), only the management differs. Baseline = the live rule (whole position to target 2 or the
// tested trailing stop, 60-day limit). Each adaptive variant adds ONE check at every daily close, using only data up to that close:
//   P protect: once the best price is >= 1.5R up, stop at least +0.5R; once >= 2.5R up, at least +1.5R.
//   R re-read: exit at the close when the engine now shows a live sell reading (short setup, triggered, no hard fail, reward >= 2R).
//   G gone:    exit at the close when the engine no longer shows ANY buy reading (no long setup better than NO TRADE).
//   S shock:   exit at the close after a one-day fall of more than 2.5x ATR14.
//   F fade:    once >= 1R up, exit at the close when price closes below its 20-day EMA.
// Gap-aware stops and real costs in all. Usage: node lab/dist/adaptive.mjs out.jsonl SYM1,SYM2,...
import { analyze } from "../app/src/engine/analyze";
import { trailStop } from "../app/src/engine/trail";
import { costsFor, marketFill } from "../app/src/engine/costs";
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, kindOf, type Candle } from "./lib";

type S = { dir: "long" | "short"; stop: number; target1: number; target2: number };
type Flags = { opp: boolean; gone: boolean };
const VARIANTS = ["live", "P", "R", "G", "S", "F"] as const;
type V = typeof VARIANTS[number];

type Step = { k: number; stop: number; peak: number };
function sim(c: Candle[], i: number, s: S, sym: string, v: V, flags: (Flags | null)[], atr: number[], ema: number[], path?: Step[]) {
  const cost = costsFor(sym), entry = marketFill(c[i].c, "buy", cost), risk = entry - s.stop;
  if (!(risk > 0)) return null;
  let stop = s.stop, peak = entry, exitI = i, px: number | null = null, how = "time";
  for (let k = i + 1; k < c.length && k <= i + 60; k++) {
    const b = c[k]; exitI = k;
    if (b.l <= stop) { px = marketFill(Math.min(stop, b.o), "sell", cost); how = "stop"; break; }
    if (b.h >= s.target2) { px = s.target2; how = "t2"; break; }
    peak = Math.max(peak, b.h);
    const tr = trailStop({ dir: "long", entry, initialStop: s.stop, stop, target1: s.target1, target2: s.target2, peak, price: b.c, t1Hit: peak >= s.target1 } as never);
    if (tr) stop = tr.stop;
    path?.push({ k, stop, peak });
    const upR = (peak - entry) / risk;
    if (v === "P") { if (upR >= 2.5) stop = Math.max(stop, entry + 1.5 * risk); else if (upR >= 1.5) stop = Math.max(stop, entry + 0.5 * risk); }
    const f = flags[k];
    const exitNow = (v === "R" && f?.opp) || (v === "G" && f?.gone) || (v === "S" && c[k - 1].c - b.c > 2.5 * atr[k]) || (v === "F" && upR >= 1 && b.c < ema[k]);
    if (exitNow) { px = marketFill(b.c, "sell", cost); how = "adapt"; break; }
  }
  if (px == null) px = marketFill(c[exitI].c, "sell", cost);
  const pnl = px - entry - entry * cost.fee - px * cost.fee;
  return { r: +(pnl / risk).toFixed(4), x: c[exitI].t, how, entry, risk };
}

const [out, list] = process.argv.slice(2);
writeFileSync(out, ""); writeFileSync(out + ".bars", "");
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now();
  let c: Candle[]; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  if (c.length < 400) { console.log(sym, "too short"); continue; }
  const atr: number[] = [], ema: number[] = [];
  for (let k = 0; k < c.length; k++) {
    const tr = k ? Math.max(c[k].h - c[k].l, Math.abs(c[k].h - c[k - 1].c), Math.abs(c[k].l - c[k - 1].c)) : c[k].h - c[k].l;
    atr.push(k ? (atr[k - 1] * 13 + tr) / 14 : tr);
    ema.push(k ? ema[k - 1] + (2 / 21) * (c[k].c - ema[k - 1]) : c[k].c);
  }
  // Pass 1: the engine's reading at every close (only candles up to that close).
  const flags: (Flags | null)[] = new Array(c.length).fill(null);
  const entries: { i: number; s: S }[] = [];
  for (let i = 300; i < c.length - 1; i++) {
    const a = analyze(c.slice(Math.max(0, i - 899), i + 1), "1d", undefined, sym);
    flags[i] = {
      opp: a.setups.some((x) => x.dir === "short" && x.verdict !== "NO TRADE" && x.triggered && !x.hardFail && x.rr1 >= 2),
      gone: !a.setups.some((x) => x.dir === "long" && x.verdict !== "NO TRADE"),
    };
    const s = a.setups.find((x) => x.verdict === "APPROVED" && x.dir === "long");
    if (s) entries.push({ i, s });
  }
  // Pass 2: one position at a time (busy until the live rule's exit), every variant on the same entries.
  let busy = -Infinity, n = 0;
  for (const { i, s } of entries) {
    if (c[i].t <= busy) continue;
    const outs: Partial<Record<V, ReturnType<typeof sim>>> = {};
    const path: Step[] = [];
    for (const v of VARIANTS) outs[v] = sim(c, i, s, sym, v, flags, atr, ema, v === "live" ? path : undefined);
    const L = outs.live;
    if (!L) continue;
    busy = L.x;
    // Training rows for the learned exit model: the state at each close the live trade survived, and what exiting there would have earned
    // versus holding on under the live rule. Features use only data up to that close.
    const cost = costsFor(sym);
    for (const p of path) {
      if (c[p.k].t >= L.x) break;
      const k = p.k, cl = c[k].c, fx = marketFill(cl, "sell", cost);
      const exitR = (fx - L.entry - L.entry * cost.fee - fx * cost.fee) / L.risk;
      const f = flags[k];
      appendFileSync(out + ".bars", JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, k: k - i,
        upR: +((cl - L.entry) / L.risk).toFixed(3), peakR: +((p.peak - L.entry) / L.risk).toFixed(3), ddR: +((p.peak - cl) / L.risk).toFixed(3),
        stopR: +((cl - p.stop) / L.risk).toFixed(3), t2R: +((s.target2 - cl) / L.risk).toFixed(3),
        ret1: +((cl - c[k - 1].c) / atr[k]).toFixed(3), ret5: +((cl - c[Math.max(0, k - 5)].c) / atr[k]).toFixed(3), ema: +((cl - ema[k]) / atr[k]).toFixed(3),
        atrChg: +(atr[k] / atr[i]).toFixed(3), riskAtr: +(L.risk / atr[k]).toFixed(3), opp: f?.opp ? 1 : 0, gone: f?.gone ? 1 : 0,
        exitR: +exitR.toFixed(4), holdR: L.r }) + "\n");
    }
    appendFileSync(out, JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, outs }) + "\n");
    n++;
  }
  console.log(`${sym}: ${c.length} candles, ${n} trades, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
