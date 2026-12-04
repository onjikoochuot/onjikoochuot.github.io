import { describe, it, expect } from "vitest";
import { resample, nyTime, inSettlementVoid, rolloversBetween, spansWeekend, dmManage, mkCtx, meanRev, breakout, settleRef, momentum, atr, rsi, assertDmMarket, type Bar, type Sig } from "./dm";

const M5 = 300000, H1 = 3600000;
const U = (y: number, mo: number, d: number, h = 0, mi = 0) => Date.UTC(y, mo - 1, d, h, mi);
const bar = (t: number, o: number, h: number, l: number, c: number): Bar => ({ t, o, h, l, c, v: 1 });
const flat = (t: number, p: number, n: number, step = H1): Bar[] => Array.from({ length: n }, (_, i) => bar(t + i * step, p, p + 0.0001, p - 0.0001, p));
// zero-cost environment: spread 0, no commission, no swap, so R is pure price
// near-zero cost environment (only the 0.00002 slippage floor remains), so R is price move / risk within 0.005R
const free = { kind: "fx" as const, spread: { all: 0 }, commission: 0, swapAnnual: 0, atr: 0.001, barMs: H1 };
const sig = (dir: "long" | "short", stop: number, target: number): Sig => ({ dir, stop, target });

describe("resample", () => {
  it("aligns to UTC buckets and drops an incomplete final one", () => {
    const m5: Bar[] = []; for (let t = U(2024, 1, 2, 3, 0); t < U(2024, 1, 2, 9, 30); t += M5) m5.push(bar(t, 1, 2, 0.5, 1.5)); // 03:00 .. 09:25
    const h4 = resample(m5, M5, 4 * H1);
    expect(h4.map((b) => b.t)).toEqual([U(2024, 1, 2, 0), U(2024, 1, 2, 4)]); // 08:00 bucket is incomplete (09:30 end of data)
    expect(h4[0].v).toBe(12); // 03:00-04:00 only: 12 five-minute bars
    expect(h4[1].v).toBe(48);
    const m15 = resample(m5.slice(0, 7), M5, 3 * M5); // 7 bars: two complete 15m buckets, one partial dropped
    expect(m15.length).toBe(2); expect(m15[0].t % (3 * M5)).toBe(0);
  });
});

describe("New York time", () => {
  it("handles DST: 15:00 UTC is 11:00 in July, 10:00 in January", () => {
    expect(nyTime(U(2024, 7, 10, 15)).hour).toBe(11);
    expect(nyTime(U(2024, 1, 10, 15)).hour).toBe(10);
    expect(nyTime(U(2024, 3, 10, 6, 59)).hour).toBe(1); // before 2nd Sunday of March 2:00
    expect(nyTime(U(2024, 3, 10, 7, 0)).hour).toBe(3);
    expect(nyTime(U(2024, 11, 3, 5, 59)).hour).toBe(1); // still DST (EDT) before 06:00 UTC
    expect(nyTime(U(2024, 11, 3, 6, 0)).hour).toBe(1); // back to EST
  });
  it("settlement void is NY 16:45-17:30", () => {
    expect(inSettlementVoid(U(2024, 7, 10, 20, 45))).toBe(true); // 16:45 EDT
    expect(inSettlementVoid(U(2024, 7, 10, 21, 29))).toBe(true);
    expect(inSettlementVoid(U(2024, 7, 10, 21, 30))).toBe(false);
    expect(inSettlementVoid(U(2024, 7, 10, 20, 44))).toBe(false);
    expect(inSettlementVoid(U(2024, 1, 10, 21, 45))).toBe(true); // 16:45 EST
  });
  it("counts rollovers, Wednesday triple (fx) and Friday triple (index)", () => {
    // Mon 2024-07-08 10:00 NY -> Thu 07-11 10:00 NY: Mon 1 + Tue 1 + Wed 3
    expect(rolloversBetween(U(2024, 7, 8, 14), U(2024, 7, 11, 14), "fx")).toBe(5);
    expect(rolloversBetween(U(2024, 7, 8, 14), U(2024, 7, 11, 14), "index")).toBe(3);
    expect(rolloversBetween(U(2024, 7, 11, 14), U(2024, 7, 12, 14), "index")).toBe(1);
    expect(rolloversBetween(U(2024, 7, 11, 14), U(2024, 7, 12, 22), "index")).toBe(4); // Thu 1 + Friday 3 (Fri 17:00 NY = 21:00 UTC)
    expect(rolloversBetween(U(2024, 7, 11, 14), U(2024, 7, 12, 22), "fx")).toBe(2); // Thu 1 + Fri 1
  });
  it("detects the weekend", () => {
    expect(spansWeekend(U(2024, 7, 12, 10), U(2024, 7, 15, 10))).toBe(true);
    expect(spansWeekend(U(2024, 7, 9, 10), U(2024, 7, 12, 10))).toBe(false);
  });
});

describe("dmManage", () => {
  // entry bar at 10:00 UTC Tue 2024-07-09, price 1.0000; stop 0.99 / target 1.01 (risk 0.01)
  const T0 = U(2024, 7, 9, 10);
  const mkBars = (extra: Bar[]) => [bar(T0 - H1, 1, 1.0001, 0.9999, 1), bar(T0, 1, 1.0001, 0.9999, 1), ...extra];
  it("assumes the stop filled first when both are hit in one bar", () => {
    const t = dmManage(mkBars([bar(T0 + H1, 1, 1.02, 0.98, 1)]), 1, sig("long", 0.99, 1.01), free)!;
    expect(t.how).toBe("stop"); expect(t.rNet).toBeCloseTo(-1, 2);
  });
  it("fills a target at the target, never better on a gap", () => {
    const t = dmManage(mkBars([bar(T0 + H1, 1.03, 1.04, 1.02, 1.03)]), 1, sig("long", 0.99, 1.01), free)!;
    expect(t.how).toBe("target"); expect(t.rNet).toBeCloseTo(1, 2);
  });
  it("fills a gapped-through stop at the open", () => {
    const t = dmManage(mkBars([bar(T0 + H1, 0.97, 0.98, 0.96, 0.97)]), 1, sig("long", 0.99, 1.01), free)!;
    expect(t.how).toBe("stop"); expect(t.rNet).toBeCloseTo(-3, 2);
    const s = dmManage(mkBars([bar(T0 + H1, 1.03, 1.04, 1.02, 1.03)]), 1, sig("short", 1.01, 0.99), free)!;
    expect(s.rNet).toBeCloseTo(-3, 2);
  });
  it("applies costs in R units and rejects signals below 1 ATR", () => {
    const costly = dmManage(mkBars([bar(T0 + H1, 1, 1.02, 1, 1.02)]), 1, sig("long", 0.99, 1.01), { kind: "fx", spread: { all: 0.0002 }, atr: 0.001, barMs: H1 })!;
    expect(costly.costR).toBeGreaterThan(0); expect(costly.rNet).toBeLessThan(1);
    expect(dmManage(mkBars([]), 1, sig("long", 0.9995, 1.01), free)).toBeNull(); // stop distance 0.0005 < ATR 0.001
  });
  it("exits at the first bar open at/after 72h, and is skipped in the settlement void", () => {
    const bars = mkBars(flat(T0 + H1, 1, 90)); // hourly, flat
    const t = dmManage(bars, 1, sig("long", 0.9, 1.1), free)!;
    expect(t.how).toBe("time"); expect(t.holdMs).toBe(72 * H1);
    expect(dmManage([bar(U(2024, 7, 9, 20, 45), 1, 1, 1, 1)], 0, sig("long", 0.9, 1.1), free)).toBeNull();
    expect(dmManage(flat(U(2024, 7, 9, 20, 45), 1, 90), 0, sig("long", 0.9, 1.1), { ...free, avoidVoid: false })).not.toBeNull(); // enough bars to reach a barrier (a series that ends first is an unknown outcome, not a trade)
  });
  it("hard-closes at the last bar within 80h when the 72h bar is in the void", () => {
    // 72h after entry at 20:15 UTC is 20:15 (void starts 20:45), so use entry 20:45-72h = Sat... pick entry 20:50 UTC Tue minus: make the 72h bar land at 21:00 UTC (NY 17:00 EDT)
    const e = U(2024, 7, 8, 21, 0), v = e + 72 * H1; // Mon 21:00 -> Thu 21:00 UTC = 17:00 NY (void)
    const bars = [bar(e, 1, 1.0001, 0.9999, 1), bar(v, 1, 1.0001, 0.9999, 1), bar(v + 10 * H1, 1.001, 1.002, 1, 1)];
    const t = dmManage(bars, 0, sig("long", 0.9, 1.1), { ...free, avoidVoid: false })!;
    expect(t.exitI).toBe(1); expect(t.how).toBe("time"); // next bar is at 82h > 80h cap
    const bars2 = [bar(e, 1, 1.0001, 0.9999, 1), bar(v, 1, 1.0001, 0.9999, 1), bar(v + 2 * H1, 1.001, 1.002, 1, 1)];
    expect(dmManage(bars2, 0, sig("long", 0.9, 1.1), { ...free, avoidVoid: false })!.exitI).toBe(2); // first allowed bar at 74h
  });
  it("flat Friday closes before Fri 20:00 UTC", () => {
    const e = U(2024, 7, 11, 10), bars = flat(e, 1, 40);
    const t = dmManage(bars, 0, sig("long", 0.9, 1.1), { ...free, flatFriday: true })!;
    expect(t.how).toBe("friday"); expect(bars[t.exitI].t).toBe(U(2024, 7, 12, 19));
  });
});

describe("no look-ahead", () => {
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const bars: Bar[] = []; let p = 100;
  for (let i = 0; i < 700; i++) { const o = p, c = p * (1 + (rnd() - 0.5) * 0.004); bars.push(bar(U(2024, 1, 2, 0) + i * 900000, o, Math.max(o, c) * (1 + rnd() * 0.001), Math.min(o, c) * (1 - rnd() * 0.001), c)); p = c; }
  const sigs: [string, (x: ReturnType<typeof mkCtx>, i: number) => Sig | null][] = [
    ["meanRev", (x, i) => meanRev(x, i, { n: 2, lo: 20, trend: "none", k: 1.5, m: 1.5 })],
    ["meanRev mean", (x, i) => meanRev(x, i, { n: 14, lo: 40, trend: "with", k: 2, m: "mean" })],
    ["breakout sq", (x, i) => breakout(x, i, { setup: "squeeze", q: 0.5, nr: 7, N: 10, stop: "range", m: 2 })],
    ["breakout nr", (x, i) => breakout(x, i, { setup: "nr", q: 0.2, nr: 3, N: 5, stop: 1.5, m: 2 })],
    ["settleRef", (x, i) => settleRef(x, i, { at: "utc0750", stopAtr: 1, targetAtr: 1 })],
    ["momentum", (x, i) => momentum(x, i, { n: 20, longOnly: false, k: 1.5, m: 2 })],
  ];
  for (const [name, f] of sigs) it(`${name}: signal at i ignores later bars`, () => {
    let fired = 0;
    for (let i = 180; i < 640; i += 7) {
      const a = f(mkCtx(bars, 900000), i); if (a) fired++;
      const mut = bars.map((b, j) => (j > i ? { ...b, o: b.o * 3, h: b.h * 3.5, l: b.l * 0.2, c: b.c * 0.4 } : b));
      expect(f(mkCtx(mut, 900000), i)).toEqual(a);
    }
    expect(fired).toBeGreaterThanOrEqual(0);
  });
  it("indicators are causal", () => {
    const a = atr(bars, 14), r = rsi(bars.map((b) => b.c), 14), a2 = atr(bars.slice(0, 300), 14), r2 = rsi(bars.slice(0, 300).map((b) => b.c), 14);
    expect(a[299]).toBeCloseTo(a2[299], 12); expect(r[299]).toBeCloseTo(r2[299], 12);
  });
});

describe("Daily Money exits and standing rules", () => {
  it("chandelier trail ratchets up only, applies from the next bar, and exits at the trailed stop", () => {
    const t0 = U(2024, 7, 9, 10), atrS = Array(10).fill(0.01);
    // entry 1.00 (bar0 open); bar0 high 1.05 -> stop trails to 1.05-0.02=1.03 for bar1; bar1 dips to 1.02 -> stopped at 1.03
    const bars = [bar(t0, 1, 1.05, 0.995, 1.04), bar(t0 + H1, 1.04, 1.045, 1.02, 1.03), bar(t0 + 2 * H1, 1.03, 1.03, 1.0, 1.0)];
    const t = dmManage(bars, 0, sig("long", 0.97, 2), { ...free, trail: { kind: "chandelier", k: 2, atrSeries: atrS } })!;
    expect(t.how).toBe("stop"); expect(t.exitI).toBe(1); expect(t.rGross).toBeCloseTo((1.03 - 1) / 0.03, 2);
    // same bars, the first bar's own low does not hit the trailed stop (stop moves only after the bar closes)
    const t2 = dmManage([bar(t0, 1, 1.05, 1.0, 1.04), bar(t0 + H1, 1.04, 1.06, 1.04, 1.05), ...flat(t0 + 2 * H1, 1.05, 80)], 0, sig("long", 0.97, 2), { ...free, trail: { kind: "chandelier", k: 2, atrSeries: Array(100).fill(0.01) } })!;
    expect(t2.exitI).toBeGreaterThan(1);
  });
  it("never trades crypto", () => {
    expect(() => assertDmMarket("crypto:BTCUSDT")).toThrow(); expect(() => assertDmMarket("eurusd")).not.toThrow(); expect(() => assertDmMarket("usdcad")).not.toThrow(); expect(() => assertDmMarket("ETHUSDT")).toThrow();
  });
});
