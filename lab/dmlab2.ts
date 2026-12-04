// Daily Money round 2 (Dec 5 2026): published, replicated intraday effects, PRE-REGISTERED (7 trials, fixed before running; see
// lab/research/web-2026-12-05.md for sources). Build: npx --prefix app esbuild lab/dmlab2.ts --bundle --platform=node --format=esm --outfile=lab/dist/dmlab2.mjs
// Run: node lab/dist/dmlab2.mjs <dataDir> <out.jsonl>   then   python lab/dm_analyze.py <out.jsonl>
//  IM1/IM2  index intraday momentum (Gao, Han, Li, Zhou, JFE 2018): sign of the first 30 min of the cash session (IM2: + the second-to-last
//           half hour) -> trade the last 30 min, exit at the cash close. S&P 500, Nasdaq 100, DAX, FTSE 100, Nikkei CFDs.
//  FIX1     sell USD at the London 16:00 fix, exit 17:00 London (Krohn, Mueller, Whelan, JF 2024: dollar rises into fixes, falls after).
//  FIX2/3   trade against the USD move 15:30->16:00 London, exit 17:00 (FIX2) / 18:00 (FIX3).
//  TOD1     sell USD during US hours, NY 08:00 -> 16:00 (Breedon & Ranaldo, JMCB 2013: currencies weaken in their home hours).
//  TOD2     sell each currency during its home hours: EUR/GBP/CHF London 08:00-12:00, JPY/AUD/NZD Tokyo 09:00-15:00 (USD/CAD pairs: other leg only).
// Every trade: market entry at the open of the 5m bar at the entry time, market exit at the open of the bar at the exit time,
// protective stop 3 x ATR(14) of 1h bars (never moved), all costs from app/src/engine/dm.ts.
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { atr, dmManage, localAt, londonOffsetMs, nyOffsetMs, type Bar, type Dir, type Kind, type Spread } from "../app/src/engine/dm";

const H = 3600000, D = 86400000;
const KIND: Record<string, Kind> = { eurusd: "fx", gbpusd: "fx", usdjpy: "fx", audusd: "fx", usdcad: "fx", usdchf: "fx", nzdusd: "fx", eurjpy: "fx", gbpjpy: "fx", eurgbp: "fx", usa500idxusd: "index", usatechidxusd: "index", deuidxeur: "index", gbridxgbp: "index", jpnidxjpy: "index" };
const USD_PAIRS = ["eurusd", "gbpusd", "usdjpy", "audusd", "usdcad", "usdchf", "nzdusd"];
const cetOff = (t: number) => londonOffsetMs(t) + H, tokyoOff = () => 9 * H;
// cash sessions: [offset fn, open h, open m, close h, close m]
const SESS: Record<string, [(t: number) => number, number, number, (day: number) => [number, number]]> = {
  usa500idxusd: [nyOffsetMs, 9, 30, () => [16, 0]], usatechidxusd: [nyOffsetMs, 9, 30, () => [16, 0]],
  deuidxeur: [cetOff, 9, 0, () => [17, 30]], gbridxgbp: [londonOffsetMs, 8, 0, () => [16, 30]],
  jpnidxjpy: [tokyoOff, 9, 0, (day) => (day < Date.UTC(2024, 10, 5) ? [15, 0] : [15, 30])], // TSE closes 15:30 since Nov 5 2024
};
const HOME: Record<string, [(t: number) => number, number, number]> = { eur: [londonOffsetMs, 8, 12], gbp: [londonOffsetMs, 8, 12], chf: [londonOffsetMs, 8, 12], jpy: [tokyoOff, 9, 15], aud: [tokyoOff, 9, 15], nzd: [tokyoOff, 9, 15] };

function readCsv(file: string): Bar[] {
  const out: Bar[] = [];
  for (const line of zlib.gunzipSync(fs.readFileSync(file)).toString("utf8").split("\n")) {
    const p = line.split(","); if (p.length < 5 || p[0] === "t") continue;
    const b = { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4], v: +(p[5] ?? 0) }; if (b.t > 0 && b.o > 0) out.push(b);
  }
  return out.sort((x, y) => x.t - y.t);
}
const [dataDir, outFile] = process.argv.slice(2);
fs.writeFileSync(outFile, "");
for (const inst of Object.keys(KIND)) {
  const dir = path.join(dataDir, inst); if (!fs.existsSync(dir)) continue;
  const m5 = readCsv(path.join(dir, "m5.csv.gz")), h1 = readCsv(path.join(dir, "h1.csv.gz")), kind = KIND[inst];
  let spread: Spread = null; try { spread = JSON.parse(fs.readFileSync(path.join(dir, "spread.json"), "utf8")); } catch { /* fallback */ }
  const at = new Map(m5.map((b, i) => [b.t, i])), h1Atr = atr(h1, 14), m5Atr = atr(m5, 14);
  const h1Idx = (t: number) => { let lo = 0, hi = h1.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (h1[m].t + H <= t) lo = m; else hi = m - 1; } return h1[lo].t + H <= t ? lo : -1; };
  const px = (t: number) => { const i = at.get(t); return i === undefined ? NaN : m5[i].o; };
  const lines: string[] = [];
  const trade = (variant: string, dir: Dir, tIn: number, tOut: number) => {
    const i = at.get(tIn), j = h1Idx(tIn); if (i === undefined || j < 14 || !at.has(tOut) || !(tOut > tIn)) return;
    const a = h1Atr[j], e = m5[i].o; if (!(a > 0)) return;
    const sig = { dir, stop: dir === "long" ? e - 3 * a : e + 3 * a, target: dir === "long" ? e + 50 * a : e - 50 * a };
    const tr = dmManage(m5, i, sig, { kind, spread, atr: Math.max(m5Atr[i - 1] ?? 0, 1e-12), barMs: 300000, exitAt: tOut, tripleWed: kind === "fx" });
    if (!tr) return;
    const r4 = (x: number) => Math.round(x * 1e4) / 1e4, d = new Date(tIn);
    lines.push(JSON.stringify({ variant: `session|${variant}`, family: "session", inst, kind, tf: "5m", t: tIn, exitT: tr.exitT, dir, rNet: r4(tr.rNet), rGross: r4(tr.rGross), costR: r4(tr.costR), how: tr.how, rollovers: tr.rollovers, weekend: tr.weekend, hourUtc: d.getUTCHours(), weekday: d.getUTCDay() }));
  };
  const days = new Set(m5.map((b) => Math.floor(b.t / D) * D));
  for (const day of days) {
    const noon = day + 12 * H;
    if (SESS[inst]) {
      const [off, oh, om, cl] = SESS[inst], [ch, cm] = cl(day);
      const o = localAt(noon, off, oh, om), o30 = o + 30 * 60000, c = localAt(noon, off, ch, cm), c30 = c - 30 * 60000, c60 = c - 60 * 60000;
      const r1 = px(o30) / px(o) - 1, r12 = px(c30) / px(c60) - 1;
      if (Number.isFinite(r1) && r1 !== 0) trade("IM1", r1 > 0 ? "long" : "short", c30, c);
      if (Number.isFinite(r1 + r12) && r1 + r12 !== 0) trade("IM2", r1 + r12 > 0 ? "long" : "short", c30, c);
    }
    if (USD_PAIRS.includes(inst)) {
      const usdFirst = inst.startsWith("usd"), sellUsd: Dir = usdFirst ? "short" : "long", buyUsd: Dir = usdFirst ? "long" : "short";
      const f = localAt(noon, londonOffsetMs, 16), f30 = f - 30 * 60000;
      trade("FIX1", sellUsd, f, f + H);
      const mv = px(f) / px(f30) - 1, usdUp = usdFirst ? mv > 0 : mv < 0;
      if (Number.isFinite(mv) && mv !== 0) { trade("FIX2", usdUp ? sellUsd : buyUsd, f, f + H); trade("FIX3", usdUp ? sellUsd : buyUsd, f, f + 2 * H); }
      trade("TOD1", sellUsd, localAt(noon, nyOffsetMs, 8), localAt(noon, nyOffsetMs, 16));
    }
    if (kind === "fx" && inst !== "eurgbp") { // EURGBP: both currencies share home hours, legs would cancel
      const base = inst.slice(0, 3), quote = inst.slice(3, 6);
      for (const [cur, dirIfSold] of [[base, "short"], [quote, "long"]] as [string, Dir][]) {
        const hm = HOME[cur]; if (!hm) continue;
        const [off, h0, h1x] = hm; const ref = cur === "jpy" || cur === "aud" || cur === "nzd" ? day + 3 * H : noon;
        trade("TOD2", dirIfSold, localAt(ref, off, h0), localAt(ref, off, h1x));
      }
    }
  }
  if (lines.length) fs.appendFileSync(outFile, lines.join("\n") + "\n");
  console.log(inst, lines.length);
}
