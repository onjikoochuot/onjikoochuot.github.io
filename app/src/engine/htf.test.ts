import { describe, expect, it } from "vitest";
import { analyze } from "./analyze";
import { aggregate } from "./indicators";
import type { Candle } from "./types";

function series(n: number, seed = 7): Candle[] {
  let s = seed, p = 100; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  return Array.from({ length: n }, (_, i) => { const o = p; p = Math.max(5, p * (1 + (rnd() - 0.47) * 0.03)); return { t: 1_600_000_000 + i * 86400, o, h: Math.max(o, p) * 1.005, l: Math.min(o, p) * 0.995, c: p, v: 1000 }; });
}
const sig = (a: ReturnType<typeof analyze>) => JSON.stringify([a.htfTrend, a.htfNote, a.setups.map((s) => [s.name, s.score, s.verdict])]);

describe("htfCompleteOnly", () => {
  it("default (and explicit false) is unchanged: HTF built from every chunk, incl. the unfinished last one", () => {
    const c = series(403); // 403 % 7 = 4, so the last chunk is incomplete
    expect(sig(analyze(c, "1d"))).toBe(sig(analyze(c, "1d", aggregate(c, 7))));
    expect(sig(analyze(c, "1d", undefined, undefined, { htfCompleteOnly: false }))).toBe(sig(analyze(c, "1d")));
  });
  it("with the option the HTF series ends at the last complete chunk (newest partial bars ignored)", () => {
    const c = series(403), r = c.length % 7;
    expect(r).toBe(4);
    const opt = analyze(c, "1d", undefined, undefined, { htfCompleteOnly: true });
    expect(sig(opt)).toBe(sig(analyze(c, "1d", aggregate(c.slice(0, c.length - r), 7))));
    // changing only the unfinished bars must not change the HTF reading
    const d = c.map((k, i) => (i >= c.length - r ? { ...k, c: k.c * 1.2, h: k.h * 1.2 } : k));
    const a2 = analyze(d, "1d", undefined, undefined, { htfCompleteOnly: true });
    expect([a2.htfTrend, a2.htfNote]).toEqual([opt.htfTrend, opt.htfNote]);
  });
  it("a complete multiple of the factor gives identical results either way; short history falls back", () => {
    const c = series(399);
    expect(sig(analyze(c, "1d", undefined, undefined, { htfCompleteOnly: true }))).toBe(sig(analyze(c, "1d")));
    const s = series(200); // 200 % 7 = 4 -> 28 complete bars < 30: fall back
    expect(sig(analyze(s, "1d", undefined, undefined, { htfCompleteOnly: true }))).toBe(sig(analyze(s, "1d")));
  });
});
