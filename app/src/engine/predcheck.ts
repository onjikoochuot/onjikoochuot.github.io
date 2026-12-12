import type { Analysis, Candle, Tf } from "./types";
import { analyze } from "./analyze";
import { costsFor, roundTripPct } from "./costs";

/** How far ahead each call is scored, in bars of the chart's timeframe. */
export const HORIZONS = [1, 3, 12] as const;
export type Group = "edge" | "APPROVED" | "WATCH";
export type Cell = { n: number; right: number; base: number };
export type PredCheck = {
  tf: Tf;
  samples: number;
  calls: Record<Group, Record<number, Cell>>;
  costPct: number;
  step: number;
};

/**
 * Prediction check: replays the engine bar by bar (it only ever sees candles up to that bar) and asks
 * "the call said up (or down): did price actually move that way by more than the round-trip cost
 * 1, 3 and 12 bars later?". `base` is how often a random call with the same direction would have been right,
 * measured over every sampled bar, so the hit rate can be compared with a coin flip of the same mix.
 */
export function predictionCheck(
  c: Candle[], tf: Tf, symbol: string,
  opts: { maxSamples?: number; analyzer?: (cs: Candle[]) => Pick<Analysis, "setups"> } = {},
): PredCheck {
  const start = 220, maxH = HORIZONS[HORIZONS.length - 1];
  const last = c.length - 1 - maxH;
  const span = Math.max(0, last - start + 1);
  const step = Math.max(1, Math.ceil(span / (opts.maxSamples ?? 300)));
  const costPct = roundTripPct(costsFor(symbol), true);
  const run = opts.analyzer ?? ((cs: Candle[]) => analyze(cs, tf, undefined, symbol));
  const empty = () => Object.fromEntries(HORIZONS.map((h) => [h, { n: 0, right: 0, base: 0 }])) as Record<number, Cell>;
  const calls: PredCheck["calls"] = { edge: empty(), APPROVED: empty(), WATCH: empty() };
  // Share of sampled bars where price moved up (or down) by more than the cost, per horizon: the coin-flip baseline.
  const ups: Record<number, number> = {}, downs: Record<number, number> = {};
  const raw: { g: Group[]; long: boolean; i: number }[] = [];
  let samples = 0;
  for (let i = start; i <= last; i += step) {
    samples++;
    for (const h of HORIZONS) {
      const mv = (c[i + h].c - c[i].c) / c[i].c;
      if (mv > costPct) ups[h] = (ups[h] ?? 0) + 1;
      if (mv < -costPct) downs[h] = (downs[h] ?? 0) + 1;
    }
    const a = run(c.slice(Math.max(0, i - 899), i + 1));
    const s = a.setups.find((x) => x.verdict !== "NO TRADE");
    if (!s) continue;
    const g: Group[] = [s.verdict === "APPROVED" ? "APPROVED" : "WATCH"];
    if (s.edge?.ok) g.push("edge");
    raw.push({ g, long: s.dir === "long", i });
  }
  for (const r of raw) for (const h of HORIZONS) {
    const mv = (c[r.i + h].c - c[r.i].c) / c[r.i].c;
    const ok = r.long ? mv > costPct : mv < -costPct;
    const base = (r.long ? ups[h] ?? 0 : downs[h] ?? 0) / samples;
    for (const g of r.g) { const cell = calls[g][h]!; cell.n++; if (ok) cell.right++; cell.base += base; }
  }
  return { tf, samples, calls, costPct, step };
}
