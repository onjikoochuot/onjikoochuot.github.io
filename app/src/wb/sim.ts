// Play one trade many times on shuffled pieces of the market's own recent price moves, with the recent trend taken out
// and each piece flipped upside down half the time, so recent patterns can't make buying or selling look good.
// It shows how the stop and target behave. It knows nothing about whether the direction is right.
// Method adapted from github.com/maverickmaltin/day-trader-skill (MIT, (c) 2026 Maverick Maltin), rewritten for Viko's markets and costs.
import { nightCost, sideCost, type Bar, type Dir } from "./engine";

export type Sim = { runs: number; days: number; win: number; avgWin: number; avgLoss: number; mean: number; bad: number; target: number; stop: number; time: number; streak: number };
const BLOCK = 6, MAX_DAYS = 10;
/** All results in R (the distance from entry to stop), after costs. Null if there is too little price history or the stop is on the wrong side. */
export function playOut(h1: Bar[], m: string, o: { dir: Dir; entry: number; stop: number; target?: number | null }, runs = 10000, seed = 7): Sim | null {
  const risk = o.dir * (o.entry - o.stop), n = h1.length - 1; if (!(risk > 0) || n < 200 || (o.target && o.dir * (o.target - o.entry) <= 0)) return null;
  let drift = 0; for (let i = 1; i <= n; i++) drift += h1[i]!.c / h1[i - 1]!.c; drift /= n; // average growth per bar
  const O = new Float64Array(2 * n), H = new Float64Array(2 * n), L = new Float64Array(2 * n), C = new Float64Array(2 * n); // second half = mirror image
  for (let i = 0; i < n; i++) { const b = h1[i + 1]!, k = h1[i]!.c * drift; O[i] = b.o / k; H[i] = b.h / k; L[i] = b.l / k; C[i] = b.c / k; O[n + i] = 1 / O[i]!; H[n + i] = 1 / L[i]!; L[n + i] = 1 / H[i]!; C[n + i] = 1 / C[i]!; }
  let g = 0; for (const v of C) g += v; g /= 2 * n; for (const a of [O, H, L, C]) for (let i = 0; i < 2 * n; i++) a[i]! /= g; // mirrored moves average slightly above zero
  const perDay = n / new Set(h1.slice(1).map((b) => Math.floor(b.t / 86400))).size, steps = Math.round(MAX_DAYS * perDay), side = sideCost(m, h1[n]!.t, "normal", o.entry), night = nightCost(m, o.dir);
  let s = seed; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const r = new Float64Array(runs), up = o.dir > 0, tg = o.target || (up ? Infinity : 0), how = [0, 0, 0];
  for (let q = 0; q < runs; q++) {
    let p = o.entry, x = NaN, k = 0, i = 0, flip = 0, why = 2;
    for (; k < steps; k++) {
      if (k % BLOCK) i = (i + 1) % n; else { i = Math.floor(rnd() * n); flip = rnd() < 0.5 ? 0 : n; }
      const j = i + flip;
      const a = p * O[j]!, hi = p * H[j]!, lo = p * L[j]!;
      if (up ? a <= o.stop : a >= o.stop) { x = a; why = 0; } else if (up ? a >= tg : a <= tg) { x = a; why = 1; }
      else if (up ? lo <= o.stop : hi >= o.stop) { x = o.stop; why = 0; } else if (up ? hi >= tg : lo <= tg) { x = tg; why = 1; }
      p *= C[j]!; if (why !== 2) break;
    }
    if (why === 2) x = p; how[why]!++;
    r[q] = (o.dir * (x - o.entry) - side * (o.entry + x) - Math.floor(k / perDay) * night * o.entry) / risk;
  }
  let w = 0, ws = 0, ls = 0; for (const v of r) if (v > 0) { w++; ws += v; } else ls += v;
  const streaks: number[] = []; for (let a = 0; a + 100 <= runs; a += 100) { let c = 0, z = 0; for (let i = a; i < a + 100; i++) { c = r[i]! > 0 ? 0 : c + 1; z = Math.max(z, c); } streaks.push(z); }
  streaks.sort((a, b) => a - b); const sorted = Float64Array.from(r).sort();
  return { runs, days: Math.round(n / perDay), win: w / runs, avgWin: w ? ws / w : 0, avgLoss: w < runs ? ls / (runs - w) : 0, mean: (ws + ls) / runs, bad: sorted[Math.floor(runs / 100)]!, stop: how[0]! / runs, target: how[1]! / runs, time: how[2]! / runs, streak: streaks[streaks.length >> 1] ?? 0 };
}
