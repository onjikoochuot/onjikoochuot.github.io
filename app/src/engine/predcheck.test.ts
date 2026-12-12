import { describe, expect, it } from "vitest";
import { predictionCheck } from "./predcheck";
import type { Candle, Setup } from "./types";

const bars = (f: (i: number) => number, n = 400): Candle[] => Array.from({ length: n }, (_, i) => { const p = f(i); return { t: i * 300, o: p, h: p, l: p, c: p, v: 1 }; });
const call = (dir: "long" | "short", verdict: Setup["verdict"] = "WATCH", edge = false) => ({ setups: [{ dir, verdict, edge: { ok: edge, why: "" } } as Setup] });

describe("prediction check", () => {
  it("never shows the engine a candle after the bar it is judging", () => {
    const c = bars((i) => 100 + i);
    let worst = 0;
    predictionCheck(c, "5m", "yahoo:GC=F", { analyzer: (cs) => { worst = Math.max(worst, cs[cs.length - 1].t); return call("long"); } });
    expect(worst).toBeLessThanOrEqual(c[c.length - 1 - 12].t);
  });
  it("scores a long call on a steady rise as right, a short call as wrong, and counts the baseline", () => {
    const c = bars((i) => 100 * 1.01 ** i);
    const up = predictionCheck(c, "1h", "yahoo:GC=F", { analyzer: () => call("long", "APPROVED", true) });
    expect(up.calls.APPROVED[3]!.right).toBe(up.calls.APPROVED[3]!.n);
    expect(up.calls.edge[3]!.n).toBe(up.calls.APPROVED[3]!.n);
    expect(up.calls.APPROVED[3]!.base / up.calls.APPROVED[3]!.n).toBeCloseTo(1);
    const dn = predictionCheck(c, "1h", "yahoo:GC=F", { analyzer: () => call("short") });
    expect(dn.calls.WATCH[1]!.right).toBe(0);
    expect(dn.calls.APPROVED[1]!.n).toBe(0);
  });
  it("counts a move smaller than the cost as wrong, and skips NO TRADE", () => {
    const flat = bars((i) => 100 + (i % 2) * 0.001);
    const r = predictionCheck(flat, "5m", "yahoo:GC=F", { analyzer: () => call("long") });
    expect(r.calls.WATCH[1]!.right).toBe(0);
    const none = predictionCheck(flat, "5m", "yahoo:GC=F", { analyzer: () => call("long", "NO TRADE") });
    expect(none.calls.WATCH[1]!.n).toBe(0);
  });
});
