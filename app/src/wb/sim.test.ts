import { expect, it } from "vitest";
import type { Bar } from "./engine";
import { playOut } from "./sim";
/** Random walk with a strong built-in trend. */
function walk(n: number, trend: number): Bar[] { let s = 5, p = 100; const u = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), out: Bar[] = []; for (let i = 0; i < n; i++) { const o = p, c = o * (1 + trend + (u() - 0.5) * 0.004); out.push({ t: 1.7e9 - (1.7e9 % 3600) + i * 3600, o, c, h: Math.max(o, c) * (1 + u() * 5e-4), l: Math.min(o, c) * (1 - u() * 5e-4) }); p = c; } return out; }
const b = walk(1000, 0.0006), buy = { dir: 1 as const, entry: 100, stop: 99, target: 102 }, sell = { dir: -1 as const, entry: 100, stop: 101, target: 98 };
it("takes the recent trend out, so neither side has an edge", () => { for (const o of [buy, sell]) { const x = playOut(b, "eurusd", o)!; expect(Math.abs(x.mean)).toBeLessThan(0.06); expect(x.win).toBeGreaterThan(0.25); expect(x.win).toBeLessThan(0.42); } });
it("adds up and repeats", () => { const x = playOut(b, "eurusd", buy)!; expect(x.stop + x.target + x.time).toBeCloseTo(1, 9); expect(x.win * x.avgWin + (1 - x.win) * x.avgLoss).toBeCloseTo(x.mean, 9); expect(playOut(b, "eurusd", buy)).toEqual(x); expect(x.bad).toBeLessThanOrEqual(-1); });
it("costs more when the stop is tight", () => { const t = playOut(b, "audusd", { dir: 1, entry: 100, stop: 99.9, target: 100.2 })!; expect(t.avgLoss).toBeLessThan(-1.1); });
it("works without a target and refuses nonsense", () => { expect(playOut(b, "xauusd", { dir: 1, entry: 100, stop: 99 })!.target).toBe(0); expect(playOut(b, "eurusd", { ...buy, stop: 101 })).toBeNull(); expect(playOut(b, "eurusd", { ...buy, target: 99 })).toBeNull(); expect(playOut(b.slice(0, 50), "eurusd", buy)).toBeNull(); });
