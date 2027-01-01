import { describe, expect, it } from "vitest";
import { atrBefore, days, local, nightCost, run, sideCost, simulate, tradeDay, wall, type Bar } from "./engine";
import { STRATEGIES } from "./strategies";

const H = 3600, T0 = Date.UTC(2023, 0, 2) / 1000;
const bar = (t: number, o: number, h: number, l: number, c: number): Bar => ({ t, o, h, l, c });
/** Seeded random walk without weekend bars. */
function walk(n: number, step: number, seed = 7, p0 = 100): Bar[] {
  let s = seed, p = p0; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const out: Bar[] = [];
  for (let t = T0; out.length < n; t += step) {
    const x = local(t, "America/New_York"); if (x.dow === 6 || (x.dow === 5 && x.min >= 1020) || (x.dow === 0 && x.min < 1020)) continue;
    const o = p, c = o * (1 + (rnd() - 0.5) * 0.004), h = Math.max(o, c) * (1 + rnd() * 0.001), l = Math.min(o, c) * (1 - rnd() * 0.001);
    out.push({ ...bar(t, o, h, l, c), v: 1 }); p = c;
  }
  return out;
}

describe("time", () => {
  it("handles daylight saving in London and New York", () => {
    const d = (y: number, m: number, x: number) => Date.UTC(y, m - 1, x) / 864e5;
    expect(wall(d(2024, 1, 10), 960, "Europe/London")).toBe(Date.UTC(2024, 0, 10, 16) / 1000);
    expect(wall(d(2024, 7, 10), 960, "Europe/London")).toBe(Date.UTC(2024, 6, 10, 15) / 1000);
    expect(wall(d(2024, 7, 10), 570, "America/New_York")).toBe(Date.UTC(2024, 6, 10, 13, 30) / 1000);
    expect(local(Date.UTC(2024, 6, 10, 15) / 1000, "Europe/London")).toEqual({ day: d(2024, 7, 10), min: 960, dow: 3 });
  });
  it("starts the trading day at 17:00 New York", () => {
    const a = tradeDay(Date.UTC(2024, 0, 10, 21, 59) / 1000), b = tradeDay(Date.UTC(2024, 0, 10, 22) / 1000);
    expect(b - a).toBe(1); expect(b).toBe(Date.UTC(2024, 0, 11) / 864e5);
  });
});

describe("fills", () => {
  const b = [bar(T0, 100, 101, 99.5, 100.5), bar(T0 + H, 100.5, 102, 100, 101), bar(T0 + 2 * H, 97, 98, 96, 97.5), bar(T0 + 3 * H, 97.5, 99, 97, 98)];
  it("enters at the open and leaves at the open of the exit bar", () => {
    const t = simulate(b, { i: 0, dir: 1, risk: 10, exitT: T0 + H }, "eurusd")!;
    expect([t.entry, t.exit, t.how]).toEqual([100, 100.5, "time"]); expect(t.gross).toBeCloseTo(0.05);
  });
  it("fills a gapped stop at the worse open, not at the stop", () => {
    const t = simulate(b, { i: 0, dir: 1, risk: 2 }, "eurusd")!;
    expect([t.stop, t.exit, t.how]).toEqual([98, 97, "stop"]); expect(t.gross).toBeCloseTo(-1.5);
  });
  it("can be stopped inside the entry bar", () => {
    const t = simulate(b, { i: 0, dir: 1, risk: 0.4 }, "eurusd")!; expect([t.exit, t.how]).toEqual([99.6, "stop"]);
  });
  it("mirrors for sells", () => {
    const t = simulate(b, { i: 0, dir: -1, risk: 1.5 }, "eurusd")!; expect([t.exit, t.how]).toEqual([101.5, "stop"]);
  });
  it("leaves a rule exit at the next bar's open and an unfinished trade open", () => {
    expect(simulate(b, { i: 0, dir: -1, risk: 50, exitWhen: (k) => k === 1 }, "eurusd")!.exit).toBe(97);
    const o = simulate(b, { i: 2, dir: 1, risk: 50 }, "eurusd")!; expect([o.how, o.exit]).toEqual(["open", null]);
  });
  it("holds one position at a time", () => {
    expect(run(b, [{ i: 0, dir: 1, risk: 50, exitT: T0 + 2 * H }, { i: 1, dir: 1, risk: 50 }, { i: 2, dir: 1, risk: 50 }], "eurusd").map((t) => t.i)).toEqual([0, 2]);
  });
});

describe("costs", () => {
  it("EUR/USD costs about a pip round trip on the raw account, more on standard, double on stress", () => {
    const t = Date.UTC(2024, 0, 10, 14) / 1000, n = 2 * sideCost("eurusd", t, "normal", 1.1) * 1.1 * 1e4;
    expect(n).toBeGreaterThan(0.8); expect(n).toBeLessThan(1.6);
    expect(sideCost("eurusd", t, "standard", 1.1)).toBeGreaterThan(sideCost("eurusd", t, "normal", 1.1));
    expect(sideCost("eurusd", t, "double", 1.1)).toBeCloseTo(2 * sideCost("eurusd", t, "normal", 1.1), 12);
    // the 17:00 New York rollover is the dear hour in summer and in winter
    const roll = [Date.UTC(2024, 6, 10, 21, 30), Date.UTC(2024, 0, 10, 22, 30)].map((x) => sideCost("eurusd", x / 1000, "normal", 1.1));
    expect(roll[0]).toBeCloseTo(roll[1]!, 12); expect(roll[0]).toBeGreaterThan(2 * sideCost("eurusd", t, "normal", 1.1));
  });
  it("charges financing per night, three nights over a weekend, none intraday", () => {
    const fri = Date.UTC(2024, 0, 12, 15) / 1000, mon = Date.UTC(2024, 0, 15, 15) / 1000;
    const b = [bar(fri, 100, 100, 100, 100), bar(fri + H, 100, 100, 100, 100), bar(mon, 100, 100, 100, 100)];
    const sides = (a: number, z: number) => (sideCost("usa500idxusd", a, "normal", 100) + sideCost("usa500idxusd", z, "normal", 100)) * 100;
    expect(simulate(b, { i: 0, dir: 1, risk: 1, exitT: fri + H }, "usa500idxusd")!.cost).toBeCloseTo(sides(fri, fri + H), 9);
    expect(simulate(b, { i: 0, dir: 1, risk: 1, exitT: mon }, "usa500idxusd")!.cost).toBeCloseTo(sides(fri, mon) + 3 * nightCost("usa500idxusd", 1) * 100, 9);
  });
});

it("average range uses only earlier days", () => {
  const b = walk(24 * 40, H), d = days(b), a = atrBefore(d, 20); d[20]!.h = 1e9; expect(atrBefore(d, 20)).toBe(a);
});

// The strongest check against look-ahead: cut the data anywhere, and every finished decision must be the same.
describe("no look-ahead", () => {
  const h1 = walk(24 * 420, H), m5 = walk(12 * 24 * 40, 300);
  for (const s of STRATEGIES) it(s.id, () => {
    const m = s.markets[0]!, b = s.tf === "5m" ? m5 : h1, full = run(b, s.plans(b, m), m).filter((t) => t.how !== "open");
    if (s.id !== "S5c") expect(full.length).toBeGreaterThan(0);
    for (const frac of [0.55, 0.713, 0.8, 0.934]) {
      const cut = Math.floor(b.length * frac), part = b.slice(0, cut), got = run(part, s.plans(part, m), m).filter((t) => t.how !== "open");
      expect(got).toEqual(full.filter((t) => t.k < cut).slice(0, got.length));
      expect(full.filter((t) => t.k < cut).length - got.length).toBe(0);
    }
  });
  // A decision may only use bars that finished before the entry bar opened.
  for (const s of STRATEGIES) it(`${s.id} ignores the entry bar's own future`, () => {
    const m = s.markets[0]!, b = s.tf === "5m" ? m5 : h1, plans = s.plans(b, m); if (!plans.length) return;
    for (const pl of [plans[Math.floor(plans.length / 2)]!, plans[plans.length - 1]!]) {
      const cut = b.slice(0, pl.i + 1); const x = cut[pl.i]!; cut[pl.i] = { t: x.t, o: x.o, h: x.o, l: x.o, c: x.o };
      const last = s.plans(cut, m).find((q) => q.i === pl.i);
      expect(last && [last.dir, last.risk]).toEqual([pl.dir, pl.risk]);
    }
  });
});
