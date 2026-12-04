// Daily Money round 4b (Dec 5 2026, owner's hypothesis 2): does EXIT structure create an edge from a deliberately simple entry on 1h/4h?
// PRE-REGISTERED, fixed before running: 1 entry x 10 exits x 2 timeframes = 20 trials. All 17 instruments (no crypto, no Elliott Wave: standing rules).
// Entry (fewer, higher-conviction, per the owner's standing bias): the first close above EMA50 while EMA50 > EMA200 (long), mirror for short,
//   AND ATR(14) >= its own median of the last 100 bars (enough movement to beat costs) AND the signal bar closes 07:00-20:00 UTC (liquid hours).
// Exits (stop in ATR(14) of the entry timeframe, R = initial risk), all capped by the 72 h / 80 h barrier, costs from app/src/engine/dm.ts:
//   F1 stop 1.5 / target 1R   F2 stop 3 / target 0.5R (book-style)   F3 stop 3 / target 1R   F4 stop 3 / target 3R   F5 stop 1.5 / target 4R
//   C2, C35, C5: chandelier trail 2 / 3.5 / 5 ATR, no target   V: Viko's daily staged trail, stop 2.95 ATR, T1 2.02R, T2 3.83R   T: time exit only, emergency stop 5 ATR
// Build: npx --prefix app esbuild lab/dmlab4.ts --bundle --platform=node --format=esm --outfile=lab/dist/dmlab4.mjs ; run: node lab/dist/dmlab4.mjs <dataDir> <out.jsonl>
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { assertDmMarket, atr, dmManage, ema, resample, type Bar, type Dir, type Kind, type Spread, type ManageOpts, type Sig } from "../app/src/engine/dm";

const KIND: Record<string, Kind> = { eurusd: "fx", gbpusd: "fx", usdjpy: "fx", audusd: "fx", usdcad: "fx", usdchf: "fx", nzdusd: "fx", eurjpy: "fx", gbpjpy: "fx", eurgbp: "fx", xauusd: "commod", lightcmdusd: "commod", usa500idxusd: "index", usatechidxusd: "index", deuidxeur: "index", gbridxgbp: "index", jpnidxjpy: "index" };
type Exit = { id: string; stop: number; tgtR?: number; trail?: "c" | "v"; k?: number };
const EXITS: Exit[] = [
  { id: "F1", stop: 1.5, tgtR: 1 }, { id: "F2", stop: 3, tgtR: 0.5 }, { id: "F3", stop: 3, tgtR: 1 }, { id: "F4", stop: 3, tgtR: 3 }, { id: "F5", stop: 1.5, tgtR: 4 },
  { id: "C2", stop: 2, trail: "c", k: 2 }, { id: "C35", stop: 3.5, trail: "c", k: 3.5 }, { id: "C5", stop: 5, trail: "c", k: 5 },
  { id: "V", stop: 2.95, trail: "v" }, { id: "T", stop: 5 },
];
function readCsv(file: string): Bar[] {
  const out: Bar[] = [];
  for (const line of zlib.gunzipSync(fs.readFileSync(file)).toString("utf8").split("\n")) {
    const p = line.split(","); if (p.length < 5 || p[0] === "t") continue;
    const b = { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4], v: +(p[5] ?? 0) }; if (b.t > 0 && b.o > 0 && b.h > 0 && b.l > 0) out.push(b);
  }
  return out.sort((x, y) => x.t - y.t);
}
const [dataDir, outFile] = process.argv.slice(2);
fs.writeFileSync(outFile, "");
for (const inst of Object.keys(KIND)) {
  assertDmMarket(inst);
  const dir = path.join(dataDir, inst); if (!fs.existsSync(dir)) continue;
  const kind = KIND[inst], h1 = readCsv(path.join(dir, "h1.csv.gz"));
  let spread: Spread = null; try { spread = JSON.parse(fs.readFileSync(path.join(dir, "spread.json"), "utf8")); } catch { /* fallback */ }
  const lines: string[] = [];
  for (const [tf, bars, ms] of [["1h", h1, 3600000], ["4h", resample(h1, 3600000, 14400000), 14400000]] as [string, Bar[], number][]) {
    const c = bars.map((b) => b.c), e50 = ema(c, 50), e200 = ema(c, 200), a = atr(bars, 14);
    const med = a.map((_, i) => { if (i < 115) return NaN; const w = a.slice(i - 99, i + 1).filter((v) => v > 0).sort((x, y) => x - y); return w[Math.floor(w.length / 2)]; });
    const sigAt = (i: number): Dir | null => {
      if (i < 260 || !(a[i] > 0) || !(a[i] >= med[i])) return null;
      const h = new Date(bars[i].t + ms).getUTCHours(); if (h < 7 || h >= 20) return null;
      if (c[i] > e50[i] && c[i - 1] <= e50[i - 1] && e50[i] > e200[i]) return "long";
      if (c[i] < e50[i] && c[i - 1] >= e50[i - 1] && e50[i] < e200[i]) return "short";
      return null;
    };
    for (const x of EXITS) {
      const variant = `exit|${tf}|${x.id}`;
      for (let i = 1; i < bars.length - 2; i++) {
        const d = sigAt(i); if (!d) continue;
        if (bars[i + 1].t - bars[i].t > 3 * ms) continue; // stale across a weekend/holiday gap
        const px = c[i], s = d === "long" ? 1 : -1, risk = x.stop * a[i];
        const tgt = x.tgtR !== undefined ? px + s * x.tgtR * risk : x.trail === "v" ? px + s * 3.83 * risk : px + s * 200 * a[i];
        const sig: Sig = { dir: d, stop: px - s * risk, target: tgt, target1: x.trail === "v" ? px + s * 2.02 * risk : undefined };
        const o: ManageOpts = { kind, spread, atr: a[i], barMs: ms, tripleWed: kind === "fx" || inst === "xauusd" };
        if (x.trail === "c") o.trail = { kind: "chandelier", k: x.k!, atrSeries: a };
        if (x.trail === "v") o.trail = { kind: "viko" };
        const tr = dmManage(bars, i + 1, sig, o); if (!tr) continue;
        const r4 = (v: number) => Math.round(v * 1e4) / 1e4, et = new Date(bars[i + 1].t);
        lines.push(JSON.stringify({ variant, family: "exit", inst, kind, tf, t: bars[i + 1].t, exitT: tr.exitT, dir: d, rNet: r4(tr.rNet), rGross: r4(tr.rGross), costR: r4(tr.costR), how: tr.how, rollovers: tr.rollovers, weekend: tr.weekend, hourUtc: et.getUTCHours(), weekday: et.getUTCDay() }));
        i = Math.max(i, tr.exitI - 1);
      }
    }
  }
  if (lines.length) fs.appendFileSync(outFile, lines.join("\n") + "\n");
  console.log(inst, lines.length);
}
