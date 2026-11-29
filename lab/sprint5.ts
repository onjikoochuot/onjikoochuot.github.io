// Sprint 5 (Nov 29 2026): profitability variations, one variable at a time, on today's approval rule.
// Records EVERY approved setup on every bar (all degrees), with features and the outcome under each exit variant,
// so entry filters, degree subsets, exit rules and sizing can be simulated offline (lab/sprint5-report.mjs).
// Gap-aware stop fills and costs in every variant. The engine only sees candles up to the bar judged.
// Usage: node lab/dist/sprint5.mjs out.jsonl SYM1,SYM2,...
import { analyze } from "../app/src/engine/analyze";
import { costsFor, marketFill } from "../app/src/engine/costs";
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, kindOf, type Candle } from "./lib";

type S = { dir: "long" | "short"; stop: number; target1: number; target2: number };
type Trail = { half: number; be: number; lock: number; t2lock: number; room: number } | "none";
type Ex = { legs: "half" | "thirds" | "allT1" | "allT2"; trail: Trail; maxHold: number; timeT1?: number; costMult?: number };
const VIKO: Trail = { half: 0.5, be: 0.8, lock: 0.5, t2lock: 0.6, room: 0.25 }; // app/src/engine/trail.ts, as parameters

/** trailStop() from trail.ts with its stage thresholds as parameters (VIKO = exactly the app's rule). Longs only (the edge is buy-only). */
function trail(p: Exclude<Trail, "none">, entry: number, s0: number, cur: number, t1: number, t2: number, peak: number, px: number, t1Hit: boolean): number | null {
  const pk = Math.max(peak, px), r1 = t1 - entry;
  if (!(r1 > 0)) return null;
  const g = pk - entry;
  let cand = s0;
  if (g >= p.half * r1 && entry - 0.5 * (entry - s0) > cand) cand = entry - 0.5 * (entry - s0);
  if (g >= p.be * r1 && entry > cand) cand = entry;
  if ((t1Hit || g >= r1) && entry + p.lock * g > cand) cand = entry + p.lock * g;
  if (t2 > entry && g >= p.t2lock * (t2 - entry) && t1 > cand) cand = t1;
  cand = Math.min(cand, px - p.room * r1);
  return cand <= cur + 0.05 * r1 ? null : cand;
}

/** Long-only management with the exit variant's legs, trail, time limit and cost multiplier. Mirrors lab/lib.ts manage() when ex = BASE. */
function run(c: Candle[], i: number, s: S, sym: string, ex: Ex) {
  const base = costsFor(sym), m = ex.costMult ?? 1, cost = { ...base, fee: base.fee * m, slip: base.slip * m };
  const entry = marketFill(c[i].c, "buy", cost), risk = entry - s.stop;
  if (!(risk > 0)) return null;
  let stop = s.stop, peak = entry, pnl = -entry * cost.fee, left = 1, exitI = i, t1Hit = false, t2Hit = false;
  const close = (px: number, part: number, market: boolean) => { const fill = market ? marketFill(px, "sell", cost) : px; pnl += part * (fill - entry - fill * cost.fee); left -= part; };
  const legT1 = ex.legs === "half" ? 0.5 : ex.legs === "thirds" ? 1 / 3 : ex.legs === "allT1" ? 1 : 0;
  for (let k = i + 1; k < c.length && k <= i + ex.maxHold; k++) {
    const b = c[k]; exitI = k;
    if (b.l <= stop) { close(Math.min(stop, b.o), left, true); break; }
    if (!t1Hit && b.h >= s.target1) { t1Hit = true; if (legT1 > 0) close(s.target1, Math.min(left, legT1), false); if (left <= 1e-9) break; }
    if (t1Hit && !t2Hit && b.h >= s.target2) {
      t2Hit = true;
      if (ex.legs === "thirds") close(s.target2, Math.min(left, 1 / 3), false); else { close(s.target2, left, false); break; }
      if (left <= 1e-9) break;
    }
    if (ex.timeT1 && !t1Hit && k - i >= ex.timeT1) { close(b.c, left, true); break; }
    peak = Math.max(peak, b.h);
    if (ex.trail !== "none") { const n = trail(ex.trail, entry, s.stop, stop, s.target1, ex.legs === "thirds" && t2Hit ? Infinity : s.target2, peak, b.c, t1Hit); if (n != null) stop = n; }
    else if (t1Hit && stop < entry) stop = entry; // "no trail": only a break-even stop once target 1 is hit
  }
  if (left > 1e-9) close(c[exitI].c, left, true);
  return { r: +(pnl / risk).toFixed(4), x: c[exitI].t, bars: exitI - i };
}

const BASE: Ex = { legs: "half", trail: VIKO, maxHold: 60 };
const EXITS: Record<string, Ex> = {
  base: BASE,
  time10: { ...BASE, timeT1: 10 }, time20: { ...BASE, timeT1: 20 },
  hold30: { ...BASE, maxHold: 30 }, hold90: { ...BASE, maxHold: 90 },
  beEarly: { ...BASE, trail: { ...VIKO, be: 0.5 } }, beNone: { ...BASE, trail: { ...VIKO, half: 99, be: 99 } },
  lock33: { ...BASE, trail: { ...VIKO, lock: 0.33 } }, lock70: { ...BASE, trail: { ...VIKO, lock: 0.7 } },
  roomWide: { ...BASE, trail: { ...VIKO, room: 0.5 } }, trailNone: { ...BASE, trail: "none" },
  thirds: { ...BASE, legs: "thirds" }, allT1: { ...BASE, legs: "allT1" }, allT2: { ...BASE, legs: "allT2" },
  cost15: { ...BASE, costMult: 1.5 }, cost2: { ...BASE, costMult: 2 },
};

/** Consecutive falling swings that end at wave 0 (a completed decline of k legs before the count starts). */
function priorLegs(pv: { i: number; p: number; kind: string }[], i0: number): number {
  const idx = pv.findIndex((q) => q.i === i0); if (idx < 2) return 0;
  let legs = 0;
  for (let j = idx; j >= 2; j--) { const a = pv[j], b = pv[j - 2]; if (a.kind === b.kind && a.p < b.p) legs++; else break; }
  return legs;
}

const [out, list] = process.argv.slice(2);
writeFileSync(out, "");
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now();
  let c: Candle[]; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  if (c.length < 400) { console.log(sym, "too short"); continue; }
  let n = 0;
  for (let i = 300; i < c.length - 2; i++) {
    const off = Math.max(0, i + 1 - 900), win = c.slice(off, i + 1);
    const a = analyze(win, "1d", undefined, sym);
    const ap = a.setups.filter((x) => x.verdict === "APPROVED" && x.dir === "long");
    if (!ap.length) continue;
    const L = win.length - 1, atr = a.ind.atr[L], cl = c[i].c;
    const vol20 = c.slice(Math.max(0, i - 20), i).reduce((x, b) => x + b.v, 0) / 20;
    const dv20 = c.slice(Math.max(0, i - 20), i).reduce((x, b) => x + b.v * b.c, 0) / 20;
    const wy = a.wyckoff, sos = wy.events.filter((e) => e.code === "SOS").pop();
    for (const s of ap) {
      const outs: Record<string, { r: number; x: number; bars: number } | null> = {};
      for (const [k, ex] of Object.entries(EXITS)) outs[k] = run(c, i, s, sym, ex);
      if (!outs.base) continue;
      const l0 = s.labels.find((l) => l.text === "0");
      const pv = (a.pivotsByDegree as any)[s.degreeKey ?? ""] ?? Object.values(a.pivotsByDegree).find((p: any) => l0 && p.some((q: any) => q.i === l0.i)) ?? [];
      appendFileSync(out, JSON.stringify({
        sym, kind: kindOf(sym), t: c[i].t, degree: s.degree, score: s.score, rr1: +s.rr1.toFixed(2),
        stopAtr: +((cl - s.stop) / atr).toFixed(2), stopPct: +((cl - s.stop) / cl).toFixed(4), atrPct: +(atr / cl).toFixed(4),
        volRatio: vol20 > 0 ? +(c[i].v / vol20).toFixed(2) : null, dv20: Math.round(dv20),
        ema2050: s.checks.find((k) => k.id === "i-ema2050")?.pass ?? null, rsiOk: s.checks.find((k) => k.id === "i-rsi")?.pass ?? null,
        macdOk: s.checks.find((k) => k.id === "i-macd")?.pass ?? null, bbOk: s.checks.find((k) => k.id === "i-bb")?.pass ?? null,
        htfUp: a.htfTrend === "long", wyKind: wy.kind, wyPhase: wy.phase,
        sosAtr: sos && wy.top != null && atr > 0 ? +((win[sos.i].c - wy.top) / atr).toFixed(2) : null, sosAge: sos ? L - sos.i : null,
        priorLegs: l0 ? priorLegs(pv, l0.i) : null, weekday: new Date(c[i].t * 1000).getUTCDay(), outs,
      }) + "\n");
      n++;
    }
  }
  console.log(`${sym}: ${c.length} candles, ${n} approved setup records, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
