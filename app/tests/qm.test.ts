import { describe, expect, it } from "vitest";
import { parseCommand } from "../src/lib/qmParse";

describe("quartermaster parser", () => {
  it("help and confirmations", () => {
    expect(parseCommand("Help").intent).toBe("help");
    expect(parseCommand("yes").intent).toBe("yes");
    expect(parseCommand("No.").intent).toBe("no");
  });
  it("where am I", () => {
    expect(parseCommand("where am I?").intent).toBe("where");
    expect(parseCommand("explain this page").intent).toBe("where");
  });
  it("best trades", () => {
    expect(parseCommand("what should I trade").intent).toBe("best");
    expect(parseCommand("best trades").intent).toBe("best");
    expect(parseCommand("scan").intent).toBe("best");
  });
  it("plan with amount and horizon", () => {
    const p = parseCommand("I have $500, take profit in 3 days");
    expect(p).toMatchObject({ intent: "plan", amount: 500, hours: 72 });
    expect(parseCommand("I have $1,200 what do you say").amount).toBe(1200);
    expect(parseCommand("I have $500 and want profit in 12 hours").hours).toBe(12);
    expect(parseCommand("$2k in 2 weeks").hours).toBe(336);
  });
  it("paper open", () => {
    expect(parseCommand("paper buy TM 2000")).toMatchObject({ intent: "paperOpen", symbol: "TM", amount: 2000 });
    expect(parseCommand("open paper trade AAPL $300")).toMatchObject({ intent: "paperOpen", symbol: "AAPL", amount: 300 });
  });
  it("paper open amount placement", () => {
    expect(parseCommand("paper buy 2000 TM")).toMatchObject({ intent: "paperOpen", symbol: "TM", amount: 2000 });
    expect(parseCommand("paper buy 2000 of TM")).toMatchObject({ intent: "paperOpen", symbol: "TM", amount: 2000 });
    expect(parseCommand("paper buy TM for 2000 in 3 days")).toMatchObject({ intent: "paperOpen", symbol: "TM", amount: 2000, hours: 72 });
    expect(parseCommand("paper buy $2,000 of AAPL")).toMatchObject({ symbol: "AAPL", amount: 2000 });
    expect(parseCommand("paper buy MSFT 2k")).toMatchObject({ symbol: "MSFT", amount: 2000 });
    expect(parseCommand("paper buy $2.5k NVDA 48h")).toMatchObject({ symbol: "NVDA", amount: 2500, hours: 48 });
    expect(parseCommand("paper buy TM")).toMatchObject({ symbol: "TM", amount: undefined });
  });
  it("close", () => {
    expect(parseCommand("close TM")).toMatchObject({ intent: "close", symbol: "TM" });
  });
  it("trades", () => {
    expect(parseCommand("show my trades").intent).toBe("trades");
    expect(parseCommand("how am I doing").intent).toBe("trades");
  });
  it("go to page", () => {
    expect(parseCommand("go to paper trading")).toMatchObject({ intent: "go", page: "paper" });
    expect(parseCommand("go to track record")).toMatchObject({ intent: "go", page: "record" });
  });
  it("quick money and real money", () => {
    expect(parseCommand("quick money").intent).toBe("quick");
    expect(parseCommand("buy BTC with real money").intent).toBe("real");
  });
  it("unknown", () => {
    expect(parseCommand("banana smoothie").intent).toBe("unknown");
  });
});

describe("amount parsing edge cases", () => {
  it("decimal comma, thousands, percent", () => {
    expect(parseCommand("paper buy TM $2,5k").amount).toBe(2500);
    expect(parseCommand("paper buy TM $2,500").amount).toBe(2500);
    expect(parseCommand("I have $1,200,000 what do you say").amount).toBe(1200000);
    expect(parseCommand("invest 0.5% in AAPL").amount).toBeUndefined();
  });
});
