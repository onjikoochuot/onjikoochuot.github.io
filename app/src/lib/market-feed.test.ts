import { afterEach, expect, it, vi } from "vitest";
import { candles } from "../../../supabase/functions/_shared/market";

const feed = (n: number) => ({ chart: { result: [{ timestamp: Array.from({ length: n }, (_, i) => 1e9 + i * 86400), indicators: { quote: [{ open: Array(n).fill(10), high: Array(n).fill(11), low: Array(n).fill(9), close: Array(n).fill(10), volume: Array(n).fill(1) }] } }] } });
const res = (b: unknown, ok = true) => ({ ok, status: ok ? 200 : 422, json: async () => b });
const us = Array.from({ length: 500 }, (_, i) => ({ t: i, o: 1, h: 1, l: 1, c: 1, v: 1 }));
const region = (r?: string) => vi.stubGlobal("Deno", { env: { get: (k: string) => (k === "SB_REGION" ? r : "https://x.supabase.co") } });
afterEach(() => vi.unstubAllGlobals());

it("hourly bars fall back to 2y when Yahoo refuses 730d", async () => {
  const f = vi.fn(async (u: string) => (u.includes("range=730d") ? res({}, false) : res(feed(300))));
  vi.stubGlobal("fetch", f);
  expect((await candles("yahoo:GEV", "1h")).length).toBe(300);
  expect(f.mock.calls[1][0]).toContain("range=2y");
});
it("a broken European daily history is fetched through the US region", async () => {
  region("eu-west-2");
  vi.stubGlobal("fetch", vi.fn(async (u: string) => (u.includes("viko-market") ? res({ candles: us }) : res(feed(1)))));
  expect((await candles("yahoo:CT=F", "1d")).length).toBe(500);
});
it("never hops from the US region, from an unknown region, or for a healthy history", async () => {
  for (const [r, n] of [["us-east-1", 1], [undefined, 1], ["eu-west-2", 400]] as const) {
    region(r);
    const f = vi.fn(async (_: string) => res(feed(n)));
    vi.stubGlobal("fetch", f);
    expect((await candles("yahoo:CT=F", "1d")).length).toBe(n);
    expect(f).toHaveBeenCalledTimes(1);
  }
});
it("a failed hop keeps Yahoo's own answer", async () => {
  region("eu-west-2");
  vi.stubGlobal("fetch", vi.fn(async (u: string) => (u.includes("viko-market") ? res({}, false) : res(feed(1)))));
  expect((await candles("yahoo:CT=F", "1d")).length).toBe(1);
});
