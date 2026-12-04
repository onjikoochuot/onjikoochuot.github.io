// Daily Money (DM) intraday lab. Build: npx --prefix app esbuild lab/dmlab.ts --bundle --platform=node --format=esm --outfile=lab/dist/dmlab.mjs
// Run:   node lab/dist/dmlab.mjs <dataDir> <out.jsonl> [--insts a,b] [--tfs 5m,15m] [--family meanRev|breakout|settleRef|momentum|all]
// One JSON line per trade. One open position per (instrument, variant, timeframe). Entry at the open of the bar after the signal.
// Costs, OCO stop-first fills, 72h/80h barrier, settlement void, rollovers: see app/src/engine/dm.ts. Analysis: lab/dm_analyze.py.
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { resample, mkCtx, cAtr, dmManage, meanRev, breakout, settleRef, momentum, nyTime, TF_MS, type Bar, type Ctx, type Kind, type Sig, type Tf, type Spread } from "../app/src/engine/dm";

// ---- FIXED variant grids (never edit after seeing results: every variant counts as a trial in the PBO / deflated Sharpe) ----
// Each family has <= 20 parameter sets, run on every timeframe requested (so trials = sets x timeframes).
const GRIDS: Record<string, { fn: (x: Ctx, i: number, p: any) => Sig | null; sets: Record<string, unknown>[] }> = {
  // RSI(2) lo 5/10 or RSI(14) lo 25/30, with the EMA200 trend or none, stop 1.5 ATR + target 1.5 ATR or stop 2 ATR + target at the 20-bar mean: 4 x 2 x 2 = 16
  meanRev: { fn: meanRev, sets: cross({ rl: [[2, 5], [2, 10], [14, 25], [14, 30]] }, { trend: ["with", "none"] }, { km: [[1.5, 1.5], [2, "mean"]] }, (a, b, c) => ({ n: a.rl[0], lo: a.rl[1], trend: b.trend, k: c.km[0], m: c.km[1] })) },
  // setup squeeze(lowest 20% of 120 bars) or NR7, prior N=10/20 bar break, stop at the range or 1.5 ATR, target 1.5R or 2.5R: 2 x 2 x 2 x 2 = 16
  breakout: { fn: breakout, sets: cross({ setup: ["squeeze", "nr"] }, { N: [10, 20] }, { stop: ["range", 1.5] }, (a, b, c) => ({ setup: a.setup, q: 0.2, nr: 7, N: b.N, stop: c.stop, m: 0 })).flatMap((s) => [1.5, 2.5].map((m) => ({ ...s, m }))) },
  // decide at NY 09:50 or 07:50 UTC; stop 0.5/1/3 ATR(1h) x target 0.5/1/2 ATR(1h): 2 x 3 x 3 = 18
  settleRef: { fn: settleRef, sets: cross({ at: ["ny0950", "utc0750"] }, { stopAtr: [0.5, 1, 3] }, { targetAtr: [0.5, 1, 2] }, (a, b, c) => ({ at: a.at, stopAtr: b.stopAtr, targetAtr: c.targetAtr })) },
  // EMA 20/50/100 trend (long only or both ways), (stop, target) = (1.5, 1.5) or (2, 3) ATR: 3 x 2 x 2 = 12
  momentum: { fn: momentum, sets: cross({ n: [20, 50, 100] }, { longOnly: [true, false] }, { km: [[1.5, 1.5], [2, 3]] }, (a, b, c) => ({ n: a.n, longOnly: b.longOnly, k: c.km[0], m: c.km[1] })) },
};
function cross(a: any, b: any, c: any, f: (a: any, b: any, c: any) => any): any[] {
  const ex = (o: any) => { const k = Object.keys(o)[0]; return (o[k] as any[]).map((v) => ({ [k]: v })); };
  const out: any[] = []; for (const x of ex(a)) for (const y of ex(b)) for (const z of ex(c)) out.push(f(x, y, z)); return out;
}
const KIND: Record<string, Kind> = { eurusd: "fx", gbpusd: "fx", usdjpy: "fx", audusd: "fx", usdcad: "fx", usdchf: "fx", nzdusd: "fx", eurjpy: "fx", gbpjpy: "fx", eurgbp: "fx", xauusd: "commod", lightcmdusd: "commod", usa500idxusd: "index", usatechidxusd: "index", deuidxeur: "index", gbridxgbp: "index", jpnidxjpy: "index" };
const ALL_TFS: Tf[] = ["5m", "15m", "30m", "1h", "4h"];

function readCsv(file: string): Bar[] {
  if (!fs.existsSync(file)) return [];
  const out: Bar[] = [];
  for (const line of zlib.gunzipSync(fs.readFileSync(file)).toString("utf8").split("\n")) {
    const p = line.split(","); if (p.length < 5 || p[0] === "t") continue;
    const b = { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4], v: +(p[5] ?? 0) };
    if (b.t > 0 && b.o > 0 && b.h > 0 && b.l > 0 && b.c > 0) out.push(b);
  }
  return out.sort((x, y) => x.t - y.t);
}

const arg = (n: string) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const [dataDir, outFile] = process.argv.slice(2);
if (!dataDir || !outFile) { console.error("usage: dmlab <dataDir> <out.jsonl> [--insts a,b] [--tfs 5m,15m] [--family ...]"); process.exit(1); }
const insts = (arg("--insts")?.split(",") ?? Object.keys(KIND)).filter((s) => fs.existsSync(path.join(dataDir, s)));
const tfs = (arg("--tfs")?.split(",") ?? ALL_TFS) as Tf[];
const fam = arg("--family") ?? "all";
const families = Object.keys(GRIDS).filter((f) => fam === "all" || f === fam);
const name = (f: string, tf: string, p: any) => `${f}|${tf}|` + Object.entries(p).map(([k, v]) => `${k}=${v}`).join(",");

fs.writeFileSync(outFile, "");
let total = 0;
for (const inst of insts) {
  const t0 = Date.now(), kind = KIND[inst] ?? "fx", dir = path.join(dataDir, inst);
  const m5 = readCsv(path.join(dir, "m5.csv.gz")), h1 = readCsv(path.join(dir, "h1.csv.gz"));
  let spread: Spread = null; try { spread = JSON.parse(fs.readFileSync(path.join(dir, "spread.json"), "utf8")); } catch { /* fallback costs */ }
  const by: Record<Tf, Bar[]> = { "5m": m5, "15m": resample(m5, 300000, 900000), "30m": resample(m5, 300000, 1800000), "1h": h1, "4h": resample(h1, 3600000, 14400000) };
  const h1ctx = mkCtx(h1, TF_MS["1h"]);
  let n = 0; const lines: string[] = [];
  for (const tf of tfs) {
    const bars = by[tf]; if (bars.length < 400) continue;
    const ctx = mkCtx(bars, TF_MS[tf], h1ctx), ms = TF_MS[tf], atr = cAtr(ctx);
    for (const f of families) for (const p of GRIDS[f].sets) {
      const variant = name(f, tf, p);
      for (let i = 1; i < bars.length - 2; i++) {
        const sig = GRIDS[f].fn(ctx, i, p); if (!sig) continue;
        if (bars[i + 1].t - bars[i].t > 3 * ms) continue; // stale signal across a weekend/holiday gap
        const tr = dmManage(bars, i + 1, sig, { kind, spread, atr: atr[i], barMs: ms, tripleWed: kind === "fx" || inst === "xauusd" });
        if (!tr) continue;
        const et = new Date(bars[i + 1].t), r4 = (x: number) => Math.round(x * 1e4) / 1e4;
        lines.push(JSON.stringify({ variant, family: f, inst, kind, tf, t: bars[i + 1].t, exitT: tr.exitT, dir: sig.dir, rNet: r4(tr.rNet), rGross: r4(tr.rGross), costR: r4(tr.costR), how: tr.how, rollovers: tr.rollovers, weekend: tr.weekend, hourUtc: et.getUTCHours(), weekday: et.getUTCDay(), nyHour: nyTime(bars[i + 1].t).hour, atrPct: r4((atr[i] / bars[i].c) * 100) }));
        n++; i = Math.max(i, tr.exitI - 1);
      }
    }
    if (lines.length > 50000) { fs.appendFileSync(outFile, lines.join("\n") + "\n"); lines.length = 0; }
  }
  if (lines.length) fs.appendFileSync(outFile, lines.join("\n") + "\n");
  total += n; console.log(`${inst}: ${n} trades in ${((Date.now() - t0) / 1000).toFixed(1)}s (m5 ${m5.length}, h1 ${h1.length} bars)`);
}
console.log(`total ${total} trades -> ${outFile}`);
