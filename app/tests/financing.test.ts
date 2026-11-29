import { describe, it, expect } from "vitest";
import { annualLongCost, financingExclusions, netAfterFinancing, FIN_BASIS } from "../src/engine/financing";
import { testedEdge, setFinancingExcluded } from "../src/engine/analyze";
import { setFinancing, financingPct } from "../src/engine/costs";

describe("overnight financing from MT5 symbol specifications", () => {
  it("converts each swap mode to an annual long cost", () => {
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_DISABLED", swapLong: -5 }, 100)).toBe(0);
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_INTEREST_CURRENT", swapLong: -6 }, 100)).toBeCloseTo((0.06 / 360) * 365, 10);
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_POINTS", swapLong: -2, point: 0.01 }, 200)).toBeCloseTo((0.02 / 200) * 365, 10);
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT", swapLong: -0.03, contractSize: 1, profitCurrency: "USD" }, 200, "USD")).toBeCloseTo((0.03 / 200) * 365, 10);
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_INTEREST_CURRENT", swapLong: 1 }, 100)).toBeLessThan(0); // paid to you
  });
  it("returns unknown (null), never free, when units can't be converted", () => {
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT", swapLong: -1, contractSize: 1, profitCurrency: "EUR" }, 100, "USD")).toBeNull();
    expect(annualLongCost({ swapMode: "SOMETHING_NEW", swapLong: -1 }, 100)).toBeNull();
    expect(annualLongCost({ swapMode: "SYMBOL_SWAP_MODE_POINTS", swapLong: -1, point: 0.01 }, 0)).toBeNull();
  });
  it("excludes a market only when financing over its typical hold eats the tested edge", () => {
    const b = FIN_BASIS["yahoo:AAPL"]!;
    const breakEven = (0.212 * 365 * b.stopPct) / b.holdDays; // annual rate where net R = 0 for AAPL
    const kind = () => "stock/index";
    expect(netAfterFinancing("yahoo:AAPL", "stock/index", breakEven)).toBeCloseTo(0, 10);
    expect(financingExclusions({ "yahoo:AAPL": breakEven * 0.9 }, kind)).toEqual({});
    expect(Object.keys(financingExclusions({ "yahoo:AAPL": breakEven * 1.1, "yahoo:MSFT": null, "yahoo:KO": -0.01 }, kind))).toEqual(["yahoo:AAPL"]);
  });
  it("an excluded market is outside the tested edge, and the table is empty by default", () => {
    const s = { dir: "long" as const, name: "Wave 3 entry", stop: 90 };
    expect(testedEdge(s, "1d", 100, 95, 4, "yahoo:AAPL").ok).toBe(true);
    setFinancingExcluded({ "yahoo:AAPL": "financing" });
    try { expect(testedEdge(s, "1d", 100, 95, 4, "yahoo:AAPL")).toEqual({ ok: false, why: "financing" }); }
    finally { setFinancingExcluded({}); }
    expect(testedEdge(s, "1d", 100, 95, 4, "yahoo:AAPL").ok).toBe(true);
  });
  it("cost model charges financing only when the rate is known", () => {
    expect(financingPct("yahoo:AAPL", 30)).toBe(0);
    setFinancing({ "yahoo:AAPL": 0.073, "yahoo:MSFT": null });
    try { expect(financingPct("yahoo:AAPL", 365)).toBeCloseTo(0.073, 10); expect(financingPct("yahoo:MSFT", 365)).toBe(0); }
    finally { setFinancing({}); }
  });
});
