import { describe, expect, it } from "vitest";
import { atr14Series, ema200Series, lastClosed, marketGroup, uptrendMarket, uptrendSetup, type UBar } from "./uptrend";

const bar = (t: number, o: number, h: number, l: number, c: number): UBar => ({ t, o, h, l, c });

describe("uptrend indicators", () => {
  it("EMA (seeded at first close, k=2/201) and Wilder ATR match hand-computed values", () => {
    const c = [bar(0, 10, 11, 9, 10), bar(1, 10, 12, 10, 11), bar(2, 11, 12, 9, 10)];
    // EMA: 10, 11*k+10*(1-k) = 10 + 1*k, then 10*k + prev*(1-k)
    const k = 2 / 201, e1 = 10 + k, e2 = 10 * k + e1 * (1 - k);
    const ema = ema200Series(c);
    expect(ema[0]).toBe(10); expect(ema[1]).toBeCloseTo(e1, 12); expect(ema[2]).toBeCloseTo(e2, 12);
    // True ranges: 2, max(2,|12-10|,|10-10|)=2, max(3,|12-11|,|9-11|)=3 -> running mean 2, 2, 7/3
    const atr = atr14Series(c);
    expect(atr[0]).toBe(2); expect(atr[1]).toBe(2); expect(atr[2]).toBeCloseTo(7 / 3, 12);
  });
  it("Wilder smoothing starts after 14 bars", () => {
    const c: UBar[] = Array.from({ length: 16 }, (_, i) => bar(i, 100, 102, 100, 100)); // TR = 2 every bar
    c[15] = bar(15, 100, 116, 100, 100); // TR = 16
    const a = atr14Series(c);
    expect(a[14]).toBeCloseTo(2, 12);
    expect(a[15]).toBeCloseTo((2 * 13 + 16) / 14, 12);
  });
});

describe("uptrendSetup", () => {
  // 300 rising bars: close above EMA200, constant range 2 (ATR -> 2)
  const rising = (n = 300): UBar[] => Array.from({ length: n }, (_, i) => { const c = 100 + i; return bar(i * 86400, c - 0.5, c + 1, c - 1, c); });
  it("builds the fixed geometry from the last close and ATR", () => {
    const c = rising(), s = uptrendSetup(c, "yahoo:AAPL")!;
    const atr = atr14Series(c)[299], close = 399, risk = 2.95 * atr;
    expect(s.dir).toBe("long"); expect(s.name).toBe("Uptrend rule"); expect(s.atr).toBeCloseTo(atr, 12);
    expect(s.stop).toBeCloseTo(close - risk, 9); expect(s.target1).toBeCloseTo(close + 2.02 * risk, 9); expect(s.target2).toBeCloseTo(close + 3.83 * risk, 9);
    expect(s.ema200).toBeCloseTo(ema200Series(c)[299], 12); expect(s.signalT).toBe(299 * 86400);
  });
  it("no signal below EMA200, with too little history, or with zero ATR", () => {
    const falling = rising().map((b, i) => { const c = 500 - i; return bar(b.t, c, c + 1, c - 1, c); });
    expect(uptrendSetup(falling, "yahoo:AAPL")).toBeNull();
    expect(uptrendSetup(rising(150), "yahoo:AAPL")).toBeNull();
    const flat = Array.from({ length: 300 }, (_, i) => bar(i, 5, 5, 5, 5));
    expect(uptrendSetup(flat, "yahoo:AAPL")).toBeNull(); // close == EMA and ATR == 0
    const flatUp = flat.map((b, i) => (i === 299 ? bar(i, 6, 6, 6, 6) : b));
    expect(uptrendSetup(flatUp, "yahoo:AAPL")).not.toBeNull(); // TR = 1 on the last bar, close above EMA
  });
  it("excluded symbol types return null", () => {
    const c = rising();
    for (const s of ["crypto:BTCUSDT", "yahoo:EURUSD=X", "yahoo:GC=F", "yahoo:CL=F"]) { expect(uptrendMarket(s)).toBe(false); expect(uptrendSetup(c, s)).toBeNull(); }
    for (const s of ["yahoo:SPY", "yahoo:^GSPC", "yahoo:NPN.JO"]) expect(uptrendMarket(s)).toBe(true);
  });
  it("lastClosed drops a candle from today only", () => {
    const c = [bar(0, 1, 1, 1, 1), bar(86400 * 3 + 52200, 1, 1, 1, 1)];
    expect(lastClosed(c, 86400 * 3 + 70000)).toHaveLength(1);
    expect(lastClosed(c, 86400 * 4 + 100)).toHaveLength(2);
  });
});

describe("marketGroup", () => {
  it("stocks and sector funds share a group; unknown falls back to the market", () => {
    expect(marketGroup("yahoo:AAPL", "Stocks")).toBe(marketGroup("yahoo:XLK", "Indices"));
    expect(marketGroup("yahoo:NOT-IN-MAP", "Stocks")).toBe("Stocks");
  });
});
