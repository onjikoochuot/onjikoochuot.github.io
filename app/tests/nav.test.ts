import { describe, expect, it } from "vitest";
import { activeTab, BOTTOM_TABS } from "../src/lib/nav";

describe("bottom navigation highlight", () => {
  it("lights the matching bottom tab", () => { for (const v of BOTTOM_TABS) expect(activeTab(v)).toBe(v); });
  it("lights More for every page that lives in the More menu", () => {
    for (const v of ["try", "dm", "approve", "plan", "auto", "top", "record", "alerts", "brokers", "guide", "scan", "markets", "backtest", "journal", "rules"]) expect(activeTab(v)).toBe("more");
  });
});
