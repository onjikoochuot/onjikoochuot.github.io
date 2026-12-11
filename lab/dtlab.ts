// Day Trading lab (pre-registration: lab/research/daytrading-prereg-2026-12-11.md). Spec is FIXED: no variants, sessions, stops or costs may be added or tuned.
// 8 entries x 4 exits + H2 = 33 variants per timeframe, x 4 timeframes (5m native; 15m/30m/1h resampled from 5m) = 132 variants, 5 markets.
// Rules: a signal on bar i uses bars <= i only and fills at the OPEN of bar i+1 (H5 fills at the break level inside its break bar). Indicators run on the continuous
// bar series of the timeframe (out-of-session bars included). Sessions are US Eastern with DST (Intl, no hand-coded offsets). Everything is flat at the session close.
// Build: npx --prefix app esbuild lab/dtlab.ts --bundle --platform=node --format=esm --outfile=lab/dist/dtlab.mjs
// Run:   node lab/dist/dtlab.mjs <dataDir> <outDir> <inst> [<inst>...]   -> <outDir>/dt_<inst>.jsonl and meta_<inst>.json (data/output stay OUTSIDE the repo)
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { atr, ema, resample, rollMax, rollMin, rsi, sma, TF_MS, type Bar } from "../app/src/engine/dm";
import { cfdSide, futSide, TICK, type SpreadFile } from "./dtcosts";

export const MIN = 60000;
export type Dir = 1 | -1;
export type Cls = "metal" | "energy";
export const SESSION: Record<Cls, { sh: number; sm: number; ch: number; cm: number }> = { metal: { sh: 8, sm: 20, ch: 13, cm: 30 }, energy: { sh: 9, sm: 0, ch: 14, cm: 30 } };
export const CLASS: Record<string, Cls> = { xauusd: "metal", xagusd: "metal", coppercmdusd: "metal", lightcmdusd: "energy", gascmdusd: "energy" };
export const ENTRIES = ["H1a", "H1b", "H1c", "H2", "H3", "H4a", "H4b", "H5", "H6"] as const; // H2 is its own variant (no exit pairing)
export const EXITS = ["E1", "E2", "E3", "E4"] as const;
export const TFS = ["5m", "15m", "30m", "1h"] as const;
export const variantList = (): { variant: string; entry: string; exit: string }[] => {
  const out: { variant: string; entry: string; exit: string }[] = [];
  for (const en of ENTRIES) { if (en === "H2") { out.push({ variant: "H2", entry: "H2", exit: "E4" }); continue; } for (const ex of EXITS) out.push({ variant: `${en}-${ex}`, entry: en, exit: ex }); }
  return out;
};

// ---------- US Eastern time via Intl (DST-aware, no hand-coded offsets) ----------
const NY = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
/** Offset of New York from UTC at the UTC instant (ms, negative: -5h winter / -4h summer). */
export function nyOffsetAt(utcMs: number): number {
  const s = Math.floor(utcMs / 1000) * 1000, p: Record<string, number> = {};
  for (const x of NY.formatToParts(new Date(s))) if (x.type !== "literal") p[x.type] = +x.value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - s;
}
/** UTC ms of an Eastern wall-clock time (month 1-12). */
export function etToUtc(y: number, mo: number, d: number, h: number, mi: number): number {
  const asUtc = Date.UTC(y, mo - 1, d, h, mi); let u = asUtc - nyOffsetAt(asUtc);
  const o2 = nyOffsetAt(u); if (asUtc - o2 !== u) u = asUtc - o2;
  return u;
}
export type Win = { start: number; close: number };
/** One session window per Mon-Fri Eastern calendar date covering [firstMs, lastMs]. */
export function sessionWindows(firstMs: number, lastMs: number, cls: Cls): Win[] {
  const { sh, sm, ch, cm } = SESSION[cls], out: Win[] = [];
  const d0 = new Date(firstMs - 2 * 86400000), d1 = lastMs + 2 * 86400000;
  for (let t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate()); t <= d1; t += 86400000) {
    const dd = new Date(t), dow = dd.getUTCDay(); if (dow === 0 || dow === 6) continue;
    const y = dd.getUTCFullYear(), m = dd.getUTCMonth() + 1, d = dd.getUTCDate();
    out.push({ start: etToUtc(y, m, d, sh, sm), close: etToUtc(y, m, d, ch, cm) });
  }
  return out;
}

// ---------- sessions on a bar series ----------
export type Sess = { lo: number; hi: number; start: number; close: number; openT: number; open: number; high: number; low: number };
/** A bar belongs to a session if it starts at/after the start and ENDS at/before the close. Sessions with < 60% of the expected bars are dropped (data holes / holidays). */
export function buildSessions(bars: Bar[], tfMs: number, wins: Win[]): { sess: Sess[]; of: Int32Array } {
  const of = new Int32Array(bars.length).fill(-1), sess: Sess[] = []; let p = 0;
  for (const w of wins) {
    while (p < bars.length && bars[p].t < w.start) p++;
    let k = p, hi = -1, high = -Infinity, low = Infinity;
    while (k < bars.length && bars[k].t + tfMs <= w.close) { hi = k; if (bars[k].h > high) high = bars[k].h; if (bars[k].l < low) low = bars[k].l; k++; }
    if (hi < p) continue;
    if (hi - p + 1 < 0.6 * Math.floor((w.close - w.start) / tfMs)) continue;
    const id = sess.length; for (let j = p; j <= hi; j++) of[j] = id;
    sess.push({ lo: p, hi, start: w.start, close: w.close, openT: bars[p].t, open: bars[p].o, high, low });
  }
  return { sess, of };
}

// ---------- indicators on the continuous series ----------
export type Ctx = { bars: Bar[]; tf: number; sess: Sess[]; of: Int32Array; c: number[]; e9: number[]; e20: number[]; e200: number[]; atr: number[]; bbLo: number[]; bbHi: number[]; rsi: number[]; hh20: number[]; ll20: number[]; hh10: number[]; ll10: number[]; adr: number[] };
export function makeCtx(bars: Bar[], tf: number, wins: Win[]): Ctx {
  const c = bars.map((b) => b.c), m = sma(c, 20), bbLo = new Array<number>(c.length).fill(NaN), bbHi = bbLo.slice();
  for (let i = 19; i < c.length; i++) { let q = 0; for (let j = i - 19; j <= i; j++) q += (c[j] - m[i]) ** 2; const sd = Math.sqrt(q / 20); bbLo[i] = m[i] - 2 * sd; bbHi[i] = m[i] + 2 * sd; }
  const hs = bars.map((b) => b.h), ls = bars.map((b) => b.l), { sess, of } = buildSessions(bars, tf, wins);
  const adr = sess.map((_, s) => { if (s < 14) return NaN; let q = 0; for (let j = s - 14; j < s; j++) q += sess[j].high - sess[j].low; return q / 14; });
  return { bars, tf, sess, of, c, e9: ema(c, 9), e20: ema(c, 20), e200: ema(c, 200), atr: atr(bars, 14), bbLo, bbHi, rsi: rsi(c, 14), hh20: rollMax(hs, 20), ll20: rollMin(ls, 20), hh10: rollMax(hs, 10), ll10: rollMin(ls, 10), adr };
}

// ---------- entries ----------
export type Signal = { i: number; k: number; dir: Dir; entry: number; stop: number; sess: number };
const lastEntryOk = (x: Ctx, k: number, s: Sess) => k >= s.lo && k <= s.hi && x.bars[k].t < s.close - 30 * MIN; // no entries in the last 30 minutes
/** Fill bar for a signal on bar i: the next bar, inside the session, not stale (gap <= 3 bars) and not in the last 30 minutes. */
const fillBar = (x: Ctx, i: number, s: Sess): number => { const k = i + 1; return k <= s.hi && x.bars[k].t - x.bars[i].t <= 3 * x.tf && lastEntryOk(x, k, s) ? k : -1; };
const mk = (i: number, k: number, dir: Dir, entry: number, stop: number, sess: number): Signal => ({ i, k, dir, entry, stop, sess });

export function genSignals(x: Ctx, en: string): Signal[] {
  const out: Signal[] = [], B = x.bars;
  for (let si = 0; si < x.sess.length; si++) {
    const s = x.sess[si];
    if (en === "H1a" || en === "H1b" || en === "H1c") {
      const mins = en === "H1a" ? 15 : en === "H1b" ? 30 : 60, rangeEnd = s.openT + Math.max(mins * MIN, x.tf);
      let last = -1, rh = -Infinity, rl = Infinity;
      for (let j = s.lo; j <= s.hi && B[j].t + x.tf <= rangeEnd; j++) { last = j; rh = Math.max(rh, B[j].h); rl = Math.min(rl, B[j].l); }
      if (last < 0) continue;
      for (let i = last + 1; i < s.hi; i++) {
        const d: Dir | 0 = x.c[i] > rh ? 1 : x.c[i] < rl ? -1 : 0; if (!d) continue;
        const k = fillBar(x, i, s); if (k >= 0) out.push(mk(i, k, d, B[k].o, d === 1 ? rl : rh, si)); break; // first close beyond the range consumes the day
      }
    } else if (en === "H2") {
      const a = x.adr[si]; if (!(a > 0)) continue;
      let i = -1; for (let j = s.lo; j <= s.hi; j++) if (B[j].t + x.tf === s.openT + 60 * MIN) { i = j; break; }
      if (i < 0 || Math.abs(x.c[i] - s.open) < 0.25 * a) continue;
      const d: Dir = x.c[i] > s.open ? 1 : -1, k = fillBar(x, i, s); if (k >= 0) out.push(mk(i, k, d, B[k].o, B[k].o - d * a, si));
    } else if (en === "H3") {
      if (si < 2) continue;
      const p = x.sess[si - 1], pp = x.sess[si - 2];
      if (p.high <= pp.high && p.low >= pp.low) continue; // prior session was an inside day
      for (let i = s.lo; i < s.hi; i++) {
        const d: Dir | 0 = x.c[i] > p.high ? 1 : x.c[i] < p.low ? -1 : 0; if (!d) continue;
        const k = fillBar(x, i, s); if (k >= 0) out.push(mk(i, k, d, B[k].o, (p.high + p.low) / 2, si)); break;
      }
    } else if (en === "H4a" || en === "H4b") {
      const e = en === "H4a" ? x.e9 : x.e20;
      for (let i = s.lo; i < s.hi; i++) {
        if (!(x.e200[i] > 0) || !(e[i] > 0) || !(x.atr[i] > 0)) continue;
        const b = B[i]; let d: Dir | 0 = 0;
        if (x.c[i] > x.e200[i] && b.l <= e[i] && b.c > e[i]) d = 1; else if (x.c[i] < x.e200[i] && b.h >= e[i] && b.c < e[i]) d = -1;
        if (!d) continue;
        const k = fillBar(x, i, s); if (k >= 0) out.push(mk(i, k, d, B[k].o, d === 1 ? b.l - 0.1 * x.atr[i] : b.h + 0.1 * x.atr[i], si));
      }
    } else if (en === "H5") {
      for (let i = s.lo; i < s.hi; i++) {
        if (!(x.bbLo[i] > 0) || !(x.rsi[i] >= 0)) continue;
        const b = B[i], d: Dir | 0 = x.c[i] < x.bbLo[i] && x.rsi[i] < 20 ? 1 : x.c[i] > x.bbHi[i] && x.rsi[i] > 80 ? -1 : 0; if (!d) continue;
        for (let k = i + 1; k <= Math.min(i + 3, s.hi); k++) {
          const brk = d === 1 ? B[k].h > b.h : B[k].l < b.l; if (!brk) continue;
          if (lastEntryOk(x, k, s)) out.push(mk(i, k, d, d === 1 ? Math.max(b.h, B[k].o) : Math.min(b.l, B[k].o), d === 1 ? b.l : b.h, si));
          break;
        }
      }
    } else if (en === "H6") {
      for (let i = Math.max(s.lo, 21); i < s.hi; i++) {
        const d: Dir | 0 = x.c[i] > x.hh20[i - 1] ? 1 : x.c[i] < x.ll20[i - 1] ? -1 : 0; if (!d) continue; // prior 20-bar extreme (excludes bar i)
        const k = fillBar(x, i, s); if (k >= 0) out.push(mk(i, k, d, B[k].o, d === 1 ? x.ll10[i] : x.hh10[i], si)); // opposite 10-bar extreme as of bar i
      }
    } else throw new Error("unknown entry " + en);
  }
  return out;
}

// ---------- exits / trade simulation ----------
export type Trade = { dir: Dir; k: number; exitI: number; entry: number; exit: number; risk: number; t: number; exitT: number; how: "stop" | "target" | "trail" | "close"; rGross: number; rNet: number; rNet2x: number; rFut: number };
export function simTrade(x: Ctx, sg: Signal, ex: string, inst: string, sp: SpreadFile): Trade | null {
  const B = x.bars, s = x.sess[sg.sess], d = sg.dir, tick = TICK[inst], risk = (sg.entry - sg.stop) * d;
  if (!(risk > 0) || risk < tick * 0.999) return null;
  const tgt = ex === "E1" ? sg.entry + d * 1.5 * risk : ex === "E2" ? sg.entry + d * 2 * risk : NaN;
  let stop = sg.stop, best = sg.entry, exitPx = NaN, exitI = -1, exitT = 0, how: Trade["how"] = "close";
  for (let j = sg.k; j <= s.hi; j++) {
    const b = B[j];
    if (j > sg.k && (b.o - stop) * d <= 0) { exitPx = b.o; how = stop !== sg.stop ? "trail" : "stop"; exitI = j; exitT = b.t; break; }  // gap through the stop: fill at the open
    if ((b.l <= stop && d === 1) || (b.h >= stop && d === -1)) { exitPx = stop; how = stop !== sg.stop ? "trail" : "stop"; exitI = j; exitT = b.t; break; } // stop first when both are touched
    if (tgt === tgt && ((d === 1 && b.h >= tgt) || (d === -1 && b.l <= tgt))) { exitPx = tgt; how = "target"; exitI = j; exitT = b.t; break; }
    if (j === s.hi) { exitPx = b.c; how = "close"; exitI = j; exitT = b.t + x.tf - 1; break; }
    if (ex === "E3" && x.atr[j] > 0) { // trail updated only after the bar closes, used from the next bar; never loosens
      best = d === 1 ? Math.max(best, b.c) : Math.min(best, b.c);
      const cand = best - d * 2 * x.atr[j]; if ((cand - stop) * d > 0) stop = cand;
    }
  }
  if (exitI < 0) return null;
  const tIn = B[sg.k].t, cost = cfdSide(inst, sp, sg.entry, tIn) + cfdSide(inst, sp, exitPx, exitT), rGross = (d * (exitPx - sg.entry)) / risk;
  return { dir: d, k: sg.k, exitI, entry: sg.entry, exit: exitPx, risk, t: tIn, exitT, how, rGross, rNet: rGross - cost / risk, rNet2x: rGross - (2 * cost) / risk, rFut: rGross - (2 * futSide(inst)) / risk };
}

/** Run every variant of one timeframe for one market: one open position at a time, signals only after the previous exit bar. */
export function runTf(x: Ctx, inst: string, sp: SpreadFile, tfName: string, emit: (line: string) => void): number {
  let n = 0; const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
  for (const en of ENTRIES) {
    const sigs = genSignals(x, en);
    for (const ex of en === "H2" ? ["E4"] : EXITS) {
      let lastExit = -1;
      for (const sg of sigs) {
        if (sg.i <= lastExit) continue;
        const tr = simTrade(x, sg, ex, inst, sp); if (!tr) continue;
        lastExit = tr.exitI; n++;
        emit(JSON.stringify({ variant: en === "H2" ? "H2" : `${en}-${ex}`, entry: en, exit: ex, inst, tf: tfName, dir: tr.dir === 1 ? "long" : "short", t: tr.t, exitT: tr.exitT, rGross: r4(tr.rGross), rNet: r4(tr.rNet), rNet2x: r4(tr.rNet2x), rFut: r4(tr.rFut), how: tr.how }));
      }
    }
  }
  return n;
}

export function readCsv(file: string): Bar[] {
  const out: Bar[] = [];
  for (const line of zlib.gunzipSync(fs.readFileSync(file)).toString("utf8").split("\n")) {
    const p = line.split(","); if (p.length < 5 || p[0] === "t") continue;
    const b = { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4], v: +(p[5] ?? 0) }; if (b.t > 0 && b.o > 0 && b.h > 0 && b.l > 0) out.push(b);
  }
  return out.sort((a, b) => a.t - b.t);
}

function main() {
  const [dataDir, outDir, ...insts] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
  const t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(0) + "s";
  for (const inst of insts) {
    const m5 = readCsv(path.join(dataDir, inst, "m5.csv.gz")); let sp: SpreadFile = null;
    try { sp = JSON.parse(fs.readFileSync(path.join(dataDir, inst, "spread.json"), "utf8")); } catch { /* costs fall back to 0 spread + ticks */ }
    const wins = sessionWindows(m5[0].t, m5[m5.length - 1].t, CLASS[inst]), file = path.join(outDir, `dt_${inst}.jsonl`); fs.writeFileSync(file, "");
    console.log(`[${el()}] ${inst}: ${m5.length} bars`);
    for (const tf of TFS) {
      const bars = tf === "5m" ? m5 : resample(m5, 300000, TF_MS[tf]), x = makeCtx(bars, TF_MS[tf], wins), lines: string[] = [];
      const n = runTf(x, inst, sp, tf, (l) => lines.push(l)); if (lines.length) fs.appendFileSync(file, lines.join("\n") + "\n");
      if (tf === "5m") { // ONE calendar cut per instrument: first session of the newest 30% of its 5m session days
        const cut = x.sess[Math.min(x.sess.length - 1, Math.floor(x.sess.length * 0.7))].start;
        fs.writeFileSync(path.join(outDir, `meta_${inst}.json`), JSON.stringify({ inst, sessionDays: x.sess.length, cutT: cut, firstT: x.sess[0].start, lastT: x.sess[x.sess.length - 1].start, windows: wins.length }));
      }
      console.log(`[${el()}] ${inst} ${tf}: ${bars.length} bars, ${x.sess.length} sessions, ${n} trades`);
    }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
