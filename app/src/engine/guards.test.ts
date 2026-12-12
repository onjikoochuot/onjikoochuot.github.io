import { describe, expect, it } from "vitest";
import { assetClass, stopInNoise } from "./analyze";
import { sameWayCrowd, SAME_WAY_CAP } from "../components/PaperTicket";

describe("Phase A guard-rails", () => {
  it("flags a stop closer than 1x ATR, not a wider one or an unknown ATR", () => {
    expect(stopInNoise(100, 99.5, 1, "5m")).toMatch(/0\.50× the typical 5m bar range/);
    expect(stopInNoise(100, 98.5, 1, "5m")).toBe("");
    expect(stopInNoise(100, 99.9, undefined, "5m")).toBe("");
    expect(stopInNoise(100, 100.4, 1, "15m")).toMatch(/0\.40×/); // shorts too
  });
  it("groups markets into asset classes", () => {
    expect(assetClass("crypto:BTCUSDT")).toBe("crypto");
    expect(assetClass("yahoo:EURUSD=X")).toBe("forex");
    expect(assetClass("yahoo:GC=F")).toBe("commodities");
    expect(assetClass("yahoo:^GDAXI")).toBe("stocks and indices");
    expect(assetClass("yahoo:AMD")).toBe("stocks and indices");
  });
  it("warns when same-direction bets on one class exceed the cap (the Nov 29 seven-crypto-shorts case)", () => {
    const open = [{ symbol: "crypto:A", dir: "short" }, { symbol: "crypto:B", dir: "short" }, { symbol: "crypto:C", dir: "long" }];
    expect(SAME_WAY_CAP).toBe(4);
    expect(sameWayCrowd([{ symbol: "crypto:D", dir: "short" }, { symbol: "crypto:E", dir: "short" }], open)).toEqual([]); // 4 shorts = at the cap
    expect(sameWayCrowd([{ symbol: "crypto:D", dir: "short" }, { symbol: "crypto:E", dir: "short" }, { symbol: "crypto:H", dir: "short" }], open)).toEqual([`${SAME_WAY_CAP + 1} sells on crypto`]);
    expect(sameWayCrowd([{ symbol: "yahoo:AMD", dir: "short" }], [...open, { symbol: "crypto:F", dir: "short" }, { symbol: "crypto:G", dir: "short" }])).toEqual([]); // other class
  });
});
