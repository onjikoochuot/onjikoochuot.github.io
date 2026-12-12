import { describe, expect, it } from "vitest";
import { S, sessions, signalFor, simulate, today, nyClock, epochAt, marketOpenAt, nextOpen, nairobi, countdown, tradingDayOf, dayTimes, timeline, watchToday, paperR } from "./daytrade";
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

describe("day trading page helpers (display only)", () => {
  const U = (y: number, mo: number, d: number, h: number, mi = 0) => Date.UTC(y, mo - 1, d, h, mi) / 1000;
  it("turns local clock times into moments, with daylight saving", () => {
    expect(epochAt("2026-01-14", 8, 0, "America/New_York")).toBe(U(2026, 1, 14, 13));
    expect(epochAt("2026-07-14", 8, 0, "America/New_York")).toBe(U(2026, 7, 14, 12));
    expect(epochAt("2026-07-14", 8, 0, "Europe/London")).toBe(U(2026, 7, 14, 7));
    expect(epochAt("2026-01-14", 2, 0, "America/New_York")).toBe(U(2026, 1, 14, 7));
    expect(dayTimes("2026-01-14").start).toBe(t0);
  });
  it("knows the usual market hours and the next open", () => {
    expect(marketOpenAt(U(2026, 1, 17, 12))).toBe(false); // Saturday
    expect(marketOpenAt(U(2026, 1, 18, 22, 59))).toBe(false); // Sunday 17:59 NY
    expect(marketOpenAt(U(2026, 1, 18, 23))).toBe(true); // Sunday 18:00 NY
    expect(marketOpenAt(U(2026, 1, 14, 22, 30))).toBe(false); // Wednesday daily break
    expect(marketOpenAt(U(2026, 1, 16, 21, 59))).toBe(true); // Friday 16:59 NY
    expect(marketOpenAt(U(2026, 1, 16, 22))).toBe(false); // Friday 17:00 NY
    const o = nextOpen(U(2026, 1, 17, 12));
    expect(o).toBe(U(2026, 1, 18, 23));
    expect(nairobi(o)).toBe("Mon 02:00");
    expect(tradingDayOf(o)).toBe("2026-01-19");
    expect(countdown(o - U(2026, 1, 17, 12))).toBe("35h 0m");
    expect(countdown(45 * 60)).toBe("45m");
  });
  it("orders the day's timeline and keeps only that day's news", () => {
    const tl = timeline("2026-01-14", [
      { title: "CPI", currency: "USD", impact: "High", at: U(2026, 1, 14, 13, 30) * 1000 },
      { title: "Too late", currency: "USD", impact: "High", at: U(2026, 1, 15, 13, 30) * 1000 },
      { title: "Small", currency: "USD", impact: "Low", at: U(2026, 1, 14, 14) * 1000 },
    ]);
    expect(tl.map((x) => x.at)).toEqual([...tl.map((x) => x.at)].sort((a, b) => a - b));
    expect(tl.filter((x) => x.kind === "news").map((x) => x.text.split(" (")[0])).toEqual(["News: CPI"]);
    expect(tl[0]!.at).toBe(t0);
  });
  it("watches the same Asia range the rule uses", () => {
    const c = day((m) => 100 + Math.sin(m / 37) * 2 + (m >= at(4) && m < at(19) ? 3 : 0));
    const w = watchToday(c, t0 + 10 * 3600)!; // 05:00 New York
    expect(w).not.toBeNull();
    const rng = c.filter((k) => k.t < t0 + 7 * 3600);
    const a2 = w.rules.find((r) => r.rule === "A2")!;
    expect(a2.levels.map((l) => l.v)).toEqual([Math.max(...rng.map((k) => k.h)), Math.min(...rng.map((k) => k.l))]);
    expect(watchToday(c, t0 + 3 * 86400)).toBeNull(); // another day: nothing to watch
  });
  it("works out a practice trade's R", () => {
    expect(paperR({ realized: 50, entry: 100, initial_stop: 99, qty: 25 })).toBe(2);
    expect(paperR({ realized: -25, entry: 100, initial_stop: 101, qty: 25 })).toBe(-1);
    expect(paperR({ realized: 10, entry: 100, initial_stop: 100, qty: 5 })).toBeNull();
  });
});