import { describe, expect, it } from "vitest";
import { formatHash, parseHash } from "./route";

const V = ["analyse", "picks", "brokers", "paper"];
const T = ["1h", "1d", "1w"];
describe("route hashes", () => {
  it("reads plain and old hashes", () => {
    expect(parseHash("#picks", V, T)).toEqual({ view: "picks" });
    expect(parseHash("", V, T)).toEqual({ view: "analyse", id: undefined, tf: undefined });
    expect(parseHash("#analyse", V, T)).toEqual({ view: "analyse", id: undefined, tf: undefined });
    expect(parseHash("#binance", V, T).view).toBe("brokers");
    expect(parseHash("#setup=abc123", V, T).view).toBe("analyse");
    expect(parseHash("#nonsense/x", V, T).view).toBe("analyse");
  });
  it("reads market and timeframe", () => {
    expect(parseHash("#analyse/yahoo%3AEURUSD%3DX/1h", V, T)).toEqual({ view: "analyse", id: "yahoo:EURUSD=X", tf: "1h" });
    expect(parseHash("#analyse/crypto:BTCUSDT/9x", V, T)).toEqual({ view: "analyse", id: "crypto:BTCUSDT", tf: undefined });
    expect(parseHash("#analyse/%E0%A4%A", V, T).id).toBeUndefined();
    expect(parseHash("#picks/yahoo:AAPL/1d", V, T)).toEqual({ view: "picks" });
  });
  it("round-trips", () => {
    const h = formatHash("analyse", "yahoo:^GSPC", "1d");
    expect(parseHash(h, V, T)).toEqual({ view: "analyse", id: "yahoo:^GSPC", tf: "1d" });
    expect(formatHash("analyse")).toBe("#analyse");
    expect(formatHash("paper", "x", "1d")).toBe("#paper");
  });
});
