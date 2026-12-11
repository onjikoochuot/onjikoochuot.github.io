import { describe, it, expect } from "vitest";
import { buildSessions, etToUtc, genSignals, makeCtx, nyOffsetAt, sessionWindows, simTrade, MIN, type Ctx, type Signal } from "./dtlab";
import { resample, type Bar } from "../app/src/engine/dm";

const M5 = 300000;
let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
/** Synthetic 5m random-walk bars for `days` weekdays starting Monday 2024-03-04 (spans the Mar 10 2024 US DST change), 24h/day Mon-Fri. */
function synth(days: number, noise = 1): Bar[] {
  const out: Bar[] = []; let px = 2000;
  for (let d = 0; d < days; d++) {
    const dayStart = Date.UTC(2024, 2, 4) + (d + Math.floor(d / 5) * 2) * 86400000;
    for (let k = 0; k < 288; k++) { px += (rnd() - 0.5) * noise; const o = px; px += (rnd() - 0.5) * 2 * noise; const h = Math.max(o, px) + rnd() * noise * 0.5, l = Math.min(o, px) - rnd() * noise * 0.5; out.push({ t: dayStart + k * M5, o, h, l, c: px, v: 1 }); }
  }
  return out;
}
const sp = { byHourUtc: new Array(24).fill(0.0002), all: 0.0002 };

describe("Eastern session window across a DST change", () => {
  it("08:20 ET is 13:20 UTC before and 12:20 UTC after the 2024-03-10 change; close 13:30 ET", () => {
    const w = sessionWindows(Date.UTC(2024, 2, 8), Date.UTC(2024, 2, 12), "metal");
    const fri = w.find((x) => x.start === Date.UTC(2024, 2, 8, 13, 20))!, mon = w.find((x) => x.start === Date.UTC(2024, 2, 11, 12, 20))!;
    expect(fri.close).toBe(Date.UTC(2024, 2, 8, 18, 30)); expect(mon.close).toBe(Date.UTC(2024, 2, 11, 17, 30));
    expect(w.some((x) => new Date(x.start).getUTCDay() === 0 || new Date(x.start).getUTCDay() === 6)).toBe(false);
  });
  it("energy 09:00-14:30 and the autumn change (2024-11-03)", () => {
    expect(nyOffsetAt(Date.UTC(2024, 10, 1, 12))).toBe(-4 * 3600000); expect(nyOffsetAt(Date.UTC(2024, 10, 5, 12))).toBe(-5 * 3600000);
    expect(etToUtc(2024, 11, 1, 9, 0)).toBe(Date.UTC(2024, 10, 1, 13, 0)); expect(etToUtc(2024, 11, 4, 9, 0)).toBe(Date.UTC(2024, 10, 4, 14, 0));
    const w = sessionWindows(Date.UTC(2024, 10, 4), Date.UTC(2024, 10, 4), "energy").find((x) => x.start === Date.UTC(2024, 10, 4, 14, 0))!; expect(w.close).toBe(Date.UTC(2024, 10, 4, 19, 30));
  });
  it("a bar is in the session only if it starts at/after the start and ends at/before the close; the open is the first such bar's open", () => {
    const bars = synth(2), wins = sessionWindows(bars[0].t, bars[bars.length - 1].t, "metal");
    for (const tf of [M5, 3 * M5, 6 * M5, 12 * M5]) {
      const b = tf === M5 ? bars : resample(bars, M5, tf), { sess, of } = buildSessions(b, tf, wins);
      expect(sess.length).toBeGreaterThan(0);
      for (const s of sess) {
        expect(b[s.lo].t).toBeGreaterThanOrEqual(s.start); expect(b[s.lo].t - s.start).toBeLessThan(tf); expect(b[s.hi].t + tf).toBeLessThanOrEqual(s.close); expect(b[s.hi].t + 2 * tf).toBeGreaterThan(s.close);
        expect(s.open).toBe(b[s.lo].o); expect(of[s.lo - 1]).toBe(-1); expect(of[s.hi + 1]).toBe(-1);
      }
    }
  });
});

describe("no look-ahead", () => {
  const bars = synth(40, 1.5), cls = "metal" as const, wins = sessionWindows(bars[0].t, bars[bars.length - 1].t, cls);
  const full = makeCtx(bars, M5, wins);
  it("signals fill at the NEXT bar open, never at the signal bar's own close (H5 fills at the break level)", () => {
    let n = 0;
    for (const en of ["H1a", "H1b", "H1c", "H2", "H3", "H4a", "H4b", "H6"]) for (const s of genSignals(full, en)) { n++; expect(s.k).toBe(s.i + 1); expect(s.entry).toBe(bars[s.k].o); expect(s.entry).not.toBe(bars[s.i].c); }
    for (const s of genSignals(full, "H5")) { expect(s.k).toBeGreaterThan(s.i); expect(s.k).toBeLessThanOrEqual(s.i + 3); const b = bars[s.i]; expect(s.dir === 1 ? s.entry >= b.h : s.entry <= b.l).toBe(true); }
    expect(n).toBeGreaterThan(50);
  });
  it("changing the signal bar's close alone cannot move the fill price (fill = next open)", () => {
    const s = genSignals(full, "H6")[0], b2 = bars.map((b) => ({ ...b })); b2[s.i].c += (b2[s.i].h - b2[s.i].l) * 0.01; b2[s.i].c = Math.min(b2[s.i].c, b2[s.i].h);
    const alt = genSignals(makeCtx(b2, M5, wins), "H6").find((q) => q.i === s.i); if (alt) expect(alt.entry).toBe(s.entry);
  });
  it("destroying every bar after K leaves every signal that fills at or before K unchanged", () => {
    const K = Math.floor(bars.length * 0.6), b2 = bars.map((b, i) => (i <= K ? b : { ...b, o: 1e6 * rnd(), h: 2e6, l: 1, c: 5e5 * rnd() }));
    const pert = makeCtx(b2, M5, wins);
    let tot = 0;
    for (const en of ["H1a", "H1b", "H1c", "H2", "H3", "H4a", "H4b", "H5", "H6"]) {
      const a = genSignals(full, en).filter((s) => s.k <= K), b = genSignals(pert, en).filter((s) => s.k <= K);
      tot += a.length; expect(b.map((s) => JSON.stringify(s))).toEqual(a.map((s) => JSON.stringify(s)));
    }
    expect(tot).toBeGreaterThan(20);
  });
});

/** Tiny hand-made session so simTrade can be checked exactly. Session = 5 bars; the context is built by hand. */
function tiny(rows: [number, number, number, number][]): Ctx {
  const bars: Bar[] = rows.map(([o, h, l, c], i) => ({ t: i * M5, o, h, l, c, v: 1 }));
  const n = bars.length, atr = new Array(n).fill(2), nan = new Array(n).fill(NaN);
  return { bars, tf: M5, sess: [{ lo: 0, hi: n - 1, start: 0, close: n * M5, openT: 0, open: rows[0][0], high: 200, low: 50 }], of: new Int32Array(n), c: bars.map((b) => b.c), e9: nan, e20: nan, e200: nan, atr, bbLo: nan, bbHi: nan, rsi: nan, hh20: nan, ll20: nan, hh10: nan, ll10: nan, adr: [NaN] };
}
const long = (k: number, entry: number, stop: number): Signal => ({ i: k - 1, k, dir: 1, entry, stop, sess: 0 });
describe("gap-aware stops, same-bar ambiguity, forced close", () => {
  it("a bar opening beyond the stop fills at the open (loss > 1R), long and short", () => {
    const x = tiny([[100, 101, 99.5, 100], [97, 98, 96, 97], [97, 97, 97, 97]]);
    const t = simTrade(x, long(0, 100, 99), "E4", "xauusd", null)!; expect(t.how).toBe("stop"); expect(t.exit).toBe(97); expect(t.rGross).toBeCloseTo(-3, 9);
    const y = tiny([[100, 100.5, 99, 100], [103, 104, 102, 103], [103, 103, 103, 103]]);
    const s = simTrade(y, { i: -1, k: 0, dir: -1, entry: 100, stop: 101, sess: 0 }, "E4", "xauusd", null)!; expect(s.exit).toBe(103); expect(s.rGross).toBeCloseTo(-3, 9);
  });
  it("stop AND target in the same bar: the stop is assumed first", () => {
    const x = tiny([[100, 100.5, 99.5, 100], [100, 103, 98.5, 100], [100, 100, 100, 100]]);
    const t = simTrade(x, long(0, 100, 99), "E1", "xauusd", null)!; expect(t.how).toBe("stop"); expect(t.exit).toBe(99); expect(t.rGross).toBeCloseTo(-1, 9);
  });
  it("target fill at exactly 1.5R / 2R", () => {
    const x = tiny([[100, 100.5, 99.5, 100], [100, 101.7, 99.5, 101.5], [100, 100, 100, 100]]);
    const t = simTrade(x, long(0, 100, 99), "E1", "xauusd", null)!; expect(t.how).toBe("target"); expect(t.rGross).toBeCloseTo(1.5, 9);
    expect(simTrade(x, long(0, 100, 99), "E2", "xauusd", null)!.how).toBe("close");
  });
  it("no stop/target: forced exit at the close of the last session bar, flat", () => {
    const x = tiny([[100, 100.5, 99.5, 100], [100, 100.8, 99.6, 100.4], [100.4, 100.9, 99.7, 100.6]]);
    const t = simTrade(x, long(0, 100, 99), "E4", "xauusd", null)!; expect(t.how).toBe("close"); expect(t.exitI).toBe(2); expect(t.exit).toBe(100.6); expect(t.exitT).toBe(3 * M5 - 1);
  });
  it("E3 trail: stop = max(prev, best close - 2 ATR), set after the bar closes and used only from the next bar", () => {
    // ATR=2: after bar0 close 106 -> stop 102 (initial 99 loosened? no, tightened). Bar1 (low 103) does not hit 102; bar2 dips to 101.5 and is stopped at 102.
    const x = tiny([[100, 106.5, 99.5, 106], [106, 108, 103, 107], [107, 107, 101.5, 102], [102, 102, 102, 102]]);
    const t = simTrade(x, long(0, 100, 99), "E3", "xauusd", null)!; expect(t.how).toBe("trail"); expect(t.exit).toBeCloseTo(103, 9); // best close after bar1 = 107 -> 107-4 = 103
    // the same bar that creates a better stop cannot use it: bar0 high/low untouched by the not-yet-set stop
    expect(t.exitI).toBe(2);
  });
  it("skips trades with non-positive or sub-tick risk", () => {
    const x = tiny([[100, 101, 99, 100], [100, 100, 100, 100]]);
    expect(simTrade(x, long(0, 100, 100), "E4", "xauusd", null)).toBeNull(); expect(simTrade(x, long(0, 100, 100.5), "E4", "xauusd", null)).toBeNull(); expect(simTrade(x, long(0, 100, 99.95), "E4", "xauusd", null)).toBeNull();
  });
  it("costs: CFD = half spread x price + 1 tick per side; 2x doubles it; futures = 1.5 tick + $2.35/multiplier", () => {
    const x = tiny([[100, 100.5, 99.5, 100], [100, 100.8, 99.6, 100.4], [100.4, 100.9, 99.7, 100.6]]);
    const t = simTrade(x, long(0, 100, 99), "E4", "xauusd", sp)!, c = (p: number) => 0.5 * 0.0002 * p + 0.1;
    expect(t.rNet).toBeCloseTo(t.rGross - (c(100) + c(100.6)) / 1, 9); expect(t.rNet2x).toBeCloseTo(t.rGross - 2 * (c(100) + c(100.6)), 9);
    expect(t.rFut).toBeCloseTo(t.rGross - 2 * (0.15 + 2.35 / 100), 9);
  });
});

describe("resample alignment", () => {
  it("15m bar = 3 five-minute bars aligned to UTC quarter-hours; 30m = 6, 1h = 12", () => {
    const base = Date.UTC(2024, 5, 3, 7, 0), bars: Bar[] = [];
    for (let i = 0; i < 24; i++) bars.push({ t: base + i * M5, o: 100 + i, h: 110 + i, l: 90 - i, c: 101 + i, v: 1 });
    const r = resample(bars, M5, 900000);
    expect(r.length).toBe(8); r.forEach((b) => expect(b.t % 900000).toBe(0));
    expect(r[1]).toEqual({ t: base + 900000, o: 103, h: 115, l: 90 - 5, c: 106, v: 3 });
    expect(resample(bars, M5, 3600000)[0]).toMatchObject({ o: 100, c: 112, h: 121, l: 79 });
    expect(resample(bars, M5, 1800000).length).toBe(4);
  });
});
