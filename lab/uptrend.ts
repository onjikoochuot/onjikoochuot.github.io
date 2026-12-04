// "Uptrend rule" study (Dec 5 2026, owner asked to build and paper-test it): long when the daily close is above EMA200 and the market
// is flat, managed exactly like the live rule (manage(): target 2 only, staged trail, gap-aware stops, 60-bar limit, costs), geometry fixed
// in advance from the edge's medians: stop 2.95 x ATR(14), target 1 at 2.02R, target 2 at 3.83R. One position per market at a time.
// Also a portfolio simulation with the position caps (5 = real-money MAX_OPEN, 25 = paper MAX_OPEN) to measure how concentrated the open
// positions get (market group and 60-day return correlation), compared with the wave-3 edge under the same caps.
// Build: npx --prefix app esbuild lab/uptrend.ts --bundle --platform=node --format=esm --outfile=lab/dist/uptrend.mjs
// Run:   node lab/dist/uptrend.mjs <setups.jsonl (for the edge's trades)> <out prefix>
import { readFileSync, writeFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, EDGE_SYMS, type Candle } from "./lib";

const [setupsFile, prefix] = process.argv.slice(2);
const STOP_ATR = 2.95, RR1 = 2.02, RR2 = 3.83, D = 86400;
export const GROUP: Record<string, string> = {};
for (const s of ["GC=F", "SI=F", "HG=F", "PA=F", "PL=F"]) GROUP[s] = "metals";
for (const s of ["CL=F", "NG=F", "BZ=F"]) GROUP[s] = "energy";
for (const s of ["ZC=F", "ZW=F", "KC=F"]) GROUP[s] = "farm";
for (const s of ["^GSPC", "^NDX", "^DJI", "^RUT"]) GROUP[s] = "US index";
for (const s of ["^GDAXI", "^FTSE", "^STOXX50E"]) GROUP[s] = "Europe index";
for (const s of ["^N225", "^HSI", "^NSEI"]) GROUP[s] = "Asia index";
for (const s of ["AAPL", "MSFT", "NVDA", "AMZN", "TSLA", "META", "GOOGL", "AVGO", "AMD", "NFLX", "CRM", "ORCL", "ADBE"]) GROUP[s] = "US tech";
for (const s of ["JPM", "V", "UNH", "XOM", "JNJ", "PG", "HD", "COST", "KO", "PEP", "WMT", "BAC", "LLY"]) GROUP[s] = "US other stock";

type Tr = { sym: string; raw: string; kind: string; group: string; t: number; exitT: number; rNet: number; rule: string };
const trades: Tr[] = [], closes = new Map<string, Map<number, number>>();
for (const raw of EDGE_SYMS) {
  const sym = "yahoo:" + raw, kind = kindOf(sym);
  let c: Candle[]; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  const day = (t: number) => Math.floor(t / D) * D;
  closes.set(raw, new Map(c.map((b) => [day(b.t), b.c])));
  const k = 2 / 201; let e = 0, a = 0; const ema: number[] = [], atr: number[] = [];
  c.forEach((b, i) => { e = i ? b.c * k + e * (1 - k) : b.c; ema.push(e); const tr = i ? Math.max(b.h - b.l, Math.abs(b.h - c[i - 1].c), Math.abs(b.l - c[i - 1].c)) : b.h - b.l; a = i < 14 ? (a * i + tr) / (i + 1) : (a * 13 + tr) / 14; atr.push(a); });
  let n = 0;
  for (let i = 220; i < c.length - 1; i++) {
    if (!(c[i].c > ema[i]) || !(atr[i] > 0)) continue;
    const risk = STOP_ATR * atr[i], s = { dir: "long" as const, stop: c[i].c - risk, target1: c[i].c + RR1 * risk, target2: c[i].c + RR2 * risk };
    const m = manage(c, i, s, sym, 60, true, false); if (!m) continue;
    const j = Math.min(i + m.bars, c.length - 1);
    trades.push({ sym, raw, kind, group: GROUP[raw] ?? "other", t: c[i].t, exitT: c[j].t, rNet: m.rNet, rule: "uptrend" }); n++;
    i = j; // one position per market: the next entry can be the exit bar's close at the earliest... after it
  }
  console.log(sym, n);
}
// the wave-3 edge trades (same markets) for the portfolio comparison; exit time from bars (trading days -> calendar x 7/5)
const edge: Tr[] = readFileSync(setupsFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))
  .filter((r: any) => r.edge === true && (r.variant ?? "main") === "main")
  .map((r: any) => { const raw = String(r.sym).replace(/^yahoo:/, ""); return { sym: r.sym, raw, kind: r.kind, group: GROUP[raw] ?? "other", t: r.t, exitT: r.t + Math.round(r.bars * 7 / 5) * D, rNet: r.rNet, rule: "edge" }; });
writeFileSync(`${prefix}-trades.jsonl`, trades.map((x) => JSON.stringify(x)).join("\n") + "\n");

// ---- portfolio simulation: each day, open new signals (shuffled with a fixed seed, so no hidden ranking) while slots are free ----
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
function corr60(a: string, b: string, t: number): number | null {
  const A = closes.get(a), B = closes.get(b); if (!A || !B) return null;
  const xs: number[] = [], ys: number[] = []; let pa: number | null = null, pb: number | null = null;
  for (let d = Math.floor(t / D) * D - 90 * D; d <= Math.floor(t / D) * D; d += D) { const x = A.get(d), y = B.get(d); if (x && y) { if (pa && pb) { xs.push(Math.log(x / pa)); ys.push(Math.log(y / pb)); } pa = x; pb = y; } }
  if (xs.length < 30) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < xs.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
}
function simulate(rows: Tr[], cap: number, seed = 7, groupCap = 99) {
  const r = rng(seed), byDay = new Map<number, Tr[]>();
  for (const x of rows) { const d = Math.floor(x.t / D); if (!byDay.has(d)) byDay.set(d, []); byDay.get(d)!.push(x); }
  const days = [...byDay.keys()].sort((a, b) => a - b);
  let open: Tr[] = []; const taken: Tr[] = []; let signals = 0, skipped = 0, fullDays = 0, maxSame = 0, sameGe3 = 0, obs = 0; const corrs: number[] = [];
  for (const d of days) {
    open = open.filter((x) => x.exitT > d * D);
    const today = byDay.get(d)!.filter((x) => !open.some((o) => o.sym === x.sym)).map((x) => ({ x, k: r() })).sort((a, b) => a.k - b.k).map((z) => z.x);
    signals += today.length;
    for (const x of today) { if (open.length >= cap || open.filter((o) => o.group === x.group).length >= groupCap) { skipped++; continue; } open.push(x); taken.push(x); }
    if (open.length >= cap) fullDays++;
    const g = new Map<string, number>(); for (const o of open) g.set(o.group, (g.get(o.group) ?? 0) + 1);
    const top = Math.max(0, ...g.values()); maxSame = Math.max(maxSame, top); if (top >= 3) sameGe3++; obs++;
    if (d % 10 === 0 && open.length >= 2) { for (let i = 0; i < open.length; i++) for (let j = i + 1; j < open.length; j++) { const c = corr60(open[i].raw, open[j].raw, d * D); if (c !== null) corrs.push(c); } }
  }
  const R = taken.map((x) => x.rNet), m = R.reduce((s, v) => s + v, 0) / (R.length || 1);
  corrs.sort((a, b) => a - b);
  let eq = 1, pk = 1, dd = 0; for (const x of [...taken].sort((a, b) => a.exitT - b.exitT)) { eq *= 1 + 0.005 * x.rNet; pk = Math.max(pk, eq); dd = Math.max(dd, 1 - eq / pk); }
  if (cap === 5 && groupCap === 2 && seed === 7 && rows[0]?.rule === "uptrend") writeFileSync(`${prefix}-taken-cap5-g2.jsonl`, taken.map((x) => JSON.stringify(x)).join(String.fromCharCode(10)));
  return { cap, signals, taken: taken.length, skippedPct: signals ? skipped / signals : 0, fullDaysPct: fullDays / obs, avgR: m, totalR: R.reduce((s, v) => s + v, 0), years: (days[days.length - 1] - days[0]) / 365.25,
    maxSameGroup: maxSame, daysWith3PlusSameGroupPct: sameGe3 / obs, medianPairCorr: corrs[Math.floor(corrs.length / 2)] ?? null, p90PairCorr: corrs[Math.floor(corrs.length * 0.9)] ?? null, maxDD05: dd, groupCap };
}
const out: any[] = [];
const stocks = trades.filter((x) => x.kind === "stock/index");
for (const cap of [5, 25]) for (const gc of cap === 5 ? [99, 2] : [99, 6]) for (const [name, rows] of [["uptrend stocks/indices", stocks], ["edge", edge]] as [string, Tr[]][]) for (const seed of [7, 8, 9]) {
  const s = simulate(rows, cap, seed, gc); out.push({ rule: name, seed, ...s });
  console.log(`${name} cap ${cap} groupCap ${gc === 99 ? "none" : gc} seed ${seed}: taken ${s.taken} avgR ${s.avgR.toFixed(3)} totalR ${s.totalR.toFixed(0)} maxDD@0.5% ${(s.maxDD05 * 100).toFixed(1)}% full ${(s.fullDaysPct * 100).toFixed(0)}% days3+same ${(s.daysWith3PlusSameGroupPct * 100).toFixed(0)}% maxSame ${s.maxSameGroup} corr med ${s.medianPairCorr?.toFixed(2)} p90 ${s.p90PairCorr?.toFixed(2)}`); }
writeFileSync(`${prefix}-portfolio.json`, JSON.stringify(out, null, 1));
