import { describe, expect, it } from "vitest";
import { S, sessions, signalFor, simulate, today, nyClock } from "./daytrade";
import type { Candle } from "./types";

// One winter trading day: 2026-01-13 19:00 NY (= 2026-01-14 00:00 UTC) to 16:55 NY. EST = UTC-5.
const t0 = Date.UTC(2026, 0, 14, 0, 0) / 1000;
function day(priceAt: (nyMin: number) => number): Candle[] {
  const out: Candle[] = [];
  for (let k = 0; k < 22 * 12; k++) {
    const t = t0 + k * 300, nyMin = (19 * 60 + k * 5) % 1440, p = priceAt(nyMin), q = out.length ? out[out.length - 1]!.c : p;
    out.push({ t, o: q, h: Math.max(p, q) + 0.05, l: Math.min(p, q) - 0.05, c: p, v: 1 });
  }
  return out;
}
const at = (h: number, m = 0) => h * 60 + m;

describe("day trading rules", () => {
  it("groups bars into the trading day that starts at 19:00 New York", () => {
    const ds = sessions(day(() => 100));
    expect(ds.length).toBe(1);
    expect(ds[0]!.date).toBe("2026-01-14");
    expect(ds[0]!.bars[0]!.s).toBe(0);
    expect(nyClock(S(11, 30))).toBe("11:30");
  });
  it("Asia breakout: buys the first close above the range, stop at the middle, closes at 11:00 New York", () => {
    // Quiet 100 overnight, jumps to 101 at 03:00 NY, then sits at 101.5.
    const c = day((n) => (n >= at(19) || n < at(3) ? 100 : n === at(3) ? 101 : 101.5));
    const d = sessions(c)[0]!;
    const sig = signalFor("A2", d.bars, {})!;
    expect(sig.dir).toBe(1);
    expect(d.bars[sig.j - 1]!.s).toBe(S(3));
    expect(sig.stop).toBeCloseTo(100, 6);
    const tr = simulate(d.bars, sig, "yahoo:GC=F")!;
    expect(tr.entry).toBeCloseTo(101);
    expect(tr.how).toBe("time");
    expect(tr.exit).toBeCloseTo(101.5);
    expect(tr.r).toBeCloseTo(0.5, 2);
    expect(tr.netR).toBeLessThan(tr.r); // costs are charged
  });
  it("stops out when price falls through the stop", () => {
    const c = day((n) => (n >= at(19) || n < at(3) ? 100 : n === at(3) ? 101 : n < at(4) ? 101 : 99));
    const d = sessions(c)[0]!;
    const tr = simulate(d.bars, signalFor("A2", d.bars, {})!, "yahoo:GC=F")!;
    expect(tr.how).toBe("stop");
    expect(tr.r).toBeLessThanOrEqual(-1);
  });
  it("shows a live signal only from candles already printed (no look-ahead)", () => {
    const full = day((n) => (n >= at(19) || n < at(3) ? 100 : n === at(3) ? 101 : 101.5));
    const upTo = full.filter((k) => k.t <= t0 + (8 * 60) * 60); // up to 03:00 NY
    const live = today(upTo, "yahoo:GC=F", t0 + 8 * 3600 + 290).rules.find((r) => r.rule === "A2")!;
    expect(live.state).toBe("live");
    expect(live.dir).toBe(1);
    const before = today(full.filter((k) => k.t < t0 + 8 * 3600), "yahoo:GC=F", t0 + 8 * 3600 - 10).rules.find((r) => r.rule === "A2")!;
    expect(before.state).toBe("wait");
  });
});
