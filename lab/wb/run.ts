// Workbench lab runner. Rules: lab/wb/PREREG.md. Uses the same engine and strategies as paper trading.
// Build: app/node_modules/.bin/esbuild lab/wb/run.ts --bundle --platform=node --format=esm --outfile=/tmp/wb/run.mjs
// Run:   node /tmp/wb/run.mjs <dataDir> dev <outDir>        development data only (holdout never loaded into results)
//        node /tmp/wb/run.mjs <dataDir> holdout <outDir> S1a,S3b   once per frozen variant
import fs from "node:fs";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { nightCost, run, sideCost, tradeDay, type Bar, type Plan, type Trade } from "../../app/src/wb/engine";
import { STRATEGIES, type Strategy } from "../../app/src/wb/strategies";
import { LAST, type VBar } from "./noise";

export const HOLDOUT = Date.UTC(2024, 11, 5) / 1000, DRAWS = 1000;
const [dir, mode, out, only] = process.argv.slice(2) as [string, "dev" | "holdout", string, string?];
const files: Record<string, string> = {}, cache = new Map<string, Bar[]>();
function load(m: string, tf: string): Bar[] {
  const key = m + tf, hit = cache.get(key); if (hit) return hit;
  const f = `${dir}/${m}/${tf === "5m" ? "m5" : "h1"}.csv.gz`, raw = fs.readFileSync(f);
  files[`${m}/${tf}`] = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  const b: VBar[] = [];
  for (const line of zlib.gunzipSync(raw).toString().split("\n").slice(1)) {
    if (!line) continue; const [t, o, h, l, c, v] = line.split(",").map(Number) as [number, number, number, number, number, number];
    if (o === h && h === l && l === c) continue; // no trading in this bar
    if (mode === "dev" && t / 1000 >= HOLDOUT) break;
    b.push({ t: t / 1000, o, h, l, c, v });
  }
  cache.set(key, b); return b;
}
let seed = 20261224; const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const mean = (a: number[]) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
type T = Trade & { m: string; std: number; dbl: number; hold: number; rel: number };
/** t of the mean, clustered by calendar week across markets. */
function ct(x: T[], f: (t: T) => number): number {
  const mu = mean(x.map(f)), g = new Map<number, number>();
  for (const t of x) { const w = Math.floor((tradeDay(t.entryT) + 3) / 7); g.set(w, (g.get(w) ?? 0) + f(t) - mu); }
  const G = g.size; if (G < 2) return NaN; let s = 0; for (const v of g.values()) s += v * v;
  return mu / Math.sqrt((G / (G - 1)) * s) * x.length;
}
function phi(z: number): number { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? p : 1 - p; }

function trades(s: Strategy): T[] {
  const all: T[] = [];
  for (const m of s.markets) {
    const b = load(m, s.tf), plans = s.plans(b, m), by = new Map<number, Plan>(plans.map((p) => [p.i, p]));
    const other = (t: Trade, p: "standard" | "double") => { // same trade, different cost profile
      const nights = Math.max(0, tradeDay(b[t.k]!.t) - tradeDay(t.entryT)), px = t.exit!;
      return t.gross - (sideCost(m, t.entryT, p, t.entry) * t.entry + sideCost(m, b[t.k]!.t, p, px) * px + nights * nightCost(m, t.dir) * (p === "double" ? 2 : 1) * t.entry) / Math.abs(t.entry - t.stop);
    };
    for (const t of run(b, plans, m)) if (t.how !== "open") {
      const pl = by.get(t.i)!;
      all.push({ ...t, m, std: other(t, "standard"), dbl: other(t, "double"), hold: pl.exitT ? pl.exitT - t.entryT : t.how === "stop" ? -1 : t.exitT! - t.entryT, rel: pl.risk / t.entry });
    }
  }
  return all.filter((t) => (mode === "dev" ? t.entryT < HOLDOUT : t.entryT >= HOLDOUT)).sort((a, b) => a.entryT - b.entryT);
}
/** Mean gross R of random entries: DRAWS sets, each one random entry per real trade. */
function random(s: Strategy, x: T[]): { mean: number; p: number } {
  const first = x[0]!.entryT, holds = x.filter((t) => t.hold > 0).map((t) => t.hold), sum = new Float64Array(DRAWS);
  for (const m of s.markets) {
    const b = load(m, s.tf), T0 = Float64Array.from(b, (q) => q.t);
    const at = (t: number) => { let lo = 0, hi = T0.length; while (lo < hi) { const c = (lo + hi) >> 1; if (T0[c]! < t) lo = c + 1; else hi = c; } return lo; };
    for (const t of x) if (t.m === m) {
      const a = mode === "holdout" ? at(HOLDOUT) : at(first), z = b.length; // whole period: see PREREG correction 1
      for (let d = 0; d < DRAWS; d++) {
        const i = Math.min(b.length - 2, a + Math.floor(rnd() * (z - a))), hold = t.hold > 0 ? t.hold : holds[Math.floor(rnd() * holds.length)]!;
        const e = b[i]!.o, risk = e * t.rel, stop = e - t.dir * risk, end = b[i]!.t + hold; let px = NaN;
        for (let k = i; k < b.length; k++) {
          const q = b[k]!;
          if (k > i) { if (t.dir * (q.o - stop) <= 0 || q.t >= end) { px = q.o; break; } }
          if (t.dir > 0 ? q.l <= stop : q.h >= stop) { px = stop; break; }
          px = q.c;
        }
        sum[d]! += (t.dir * (px - e)) / risk;
      }
    }
  }
  const real = mean(x.map((t) => t.gross)), ms = Array.from(sum, (v) => v / x.length);
  return { mean: mean(ms), p: (ms.filter((v) => v >= real).length + 1) / (DRAWS + 1) };
}
function maxDD(x: T[]): number { let c = 0, pk = 0, dd = 0; for (const t of [...x].sort((a, b) => a.exitT! - b.exitT!)) { c += t.net; pk = Math.max(pk, c); dd = Math.max(dd, pk - c); } return dd; }
const r = (v: number, n = 4) => Number.isFinite(v) ? +v.toFixed(n) : null;

const coin: Strategy = { id: "S0", family: "Control", name: "Coin flip (control)", tf: "1h", markets: ["eurusd", "gbpusd", "usdjpy", "audusd"], rule: "Every weekday at 12:00 UTC, buy or sell at random for 5 hours.",
  plans: (b) => b.flatMap((q, i) => (new Date(q.t * 1000).getUTCHours() === 12 && i > 200 ? [{ i, dir: rnd() < 0.5 ? 1 : -1, risk: q.o * 0.007, exitT: q.t + 5 * 3600 } as Plan] : [])) };
const rows: any[] = [], pick = only?.split(",");
fs.mkdirSync(out, { recursive: true });
for (const s of [coin, ...STRATEGIES, LAST]) {
  if (s === LAST && !pick) continue; // a separate test, run by name
  if (pick && !pick.includes(s.id)) continue;
  const x = trades(s); if (!x.length) { rows.push({ id: s.id, n: 0 }); continue; }
  const a = x[0]!.entryT, cut = a + 0.7 * (x[x.length - 1]!.entryT - a), old = x.filter((t) => t.entryT < cut), nw = x.filter((t) => t.entryT >= cut);
  const net = (q: T[]) => mean(q.map((t) => t.net)), rn = random(s, x), t = ct(x, (q) => q.net), weeks = (x[x.length - 1]!.entryT - a) / 604800;
  const sd = Math.sqrt(mean(x.map((q) => (q.net - net(x)) ** 2)));
  const row = { id: s.id, family: s.family, name: s.name, n: x.length, nOld: old.length, nNew: nw.length, from: new Date(a * 1000).toISOString().slice(0, 10), cut: new Date(cut * 1000).toISOString().slice(0, 10), to: new Date(x[x.length - 1]!.entryT * 1000).toISOString().slice(0, 10),
    gross: r(mean(x.map((q) => q.gross))), net: r(net(x)), old: r(net(old)), new: r(net(nw)), std: r(mean(x.map((q) => q.std))), dbl: r(mean(x.map((q) => q.dbl))), t: r(t, 2), p: r(phi(t), 5), sd: r(sd), win: r(x.filter((q) => q.net > 0).length / x.length, 3),
    random: r(rn.mean), pRandom: r(rn.p), dd: r(maxDD(x), 1), perWeek: r(x.length / weeks, 2), stopped: r(x.filter((q) => q.how === "stop").length / x.length, 3),
    markets: Object.fromEntries(s.markets.map((m) => { const q = x.filter((v) => v.m === m); return [m, { n: q.length, net: r(net(q)) }]; })) };
  rows.push(row); console.log(JSON.stringify({ ...row, markets: undefined, name: undefined, family: undefined }));
  fs.writeFileSync(`${out}/${mode}-${s.id}.jsonl`, x.map((q) => JSON.stringify([q.m, q.entryT, q.exitT, q.dir, r(q.gross, 5), r(q.net, 5), q.how])).join("\n"));
}
if (mode === "dev" && !pick) { // Benjamini-Hochberg-Yekutieli over the 16 variants
  const v = rows.filter((q) => q.id !== "S0").sort((a, b) => a.p - b.p), M = v.length, c = v.reduce((q, _, i) => q + 1 / (i + 1), 0);
  let k = 0; v.forEach((q, i) => { if (q.p <= ((i + 1) / M) * 0.05 / c) k = i + 1; }); v.forEach((q, i) => (q.fdr = i < k));
  for (const q of v) { q.fails = [q.nOld < 100 || q.nNew < 100 ? "too few trades" : "", !(q.old > 0 && q.new > 0) ? "loses after costs in one or both periods" : "", !(q.dbl > 0 && q.std > 0) ? "loses at higher costs" : "", !(q.t >= 2) ? "result could be luck (t below 2)" : "", !(q.pRandom < 0.05) ? "no better than random entries" : "", !q.fdr ? "does not survive the correction for testing 16 rules" : ""].filter(Boolean); q.devPass = !q.fails.length; }
}
fs.writeFileSync(`${out}/${mode}.json`, JSON.stringify({ mode, holdout: "2024-12-05", files, rows }, null, 1));
