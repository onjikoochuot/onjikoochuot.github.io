// Viko research lab: replays the engine bar by bar on real price history and records every setup it
// could have taken, with its features and its outcome under Viko's real trade management (half at
// target 1, trailing stop, target 2, time limit) after fees and slippage. Runs on GitHub Actions,
// which can download market data. Usage: node lab/dist/run.js <group> <out.jsonl>
import { analyze } from "../app/src/engine/analyze";
import type { Analysis } from "../app/src/engine/types";
import { trailStop } from "../app/src/engine/trail";
import { costsFor, marketFill } from "../app/src/engine/costs";
import type { Candle, Tf } from "../app/src/engine/types";
import { writeFileSync, appendFileSync } from "node:fs";

const GROUPS: Record<string, string[]> = {
  majors: ["crypto:BTCUSDT", "crypto:ETHUSDT", "crypto:SOLUSDT", "crypto:BNBUSDT", "crypto:XRPUSDT"],
  alts: ["crypto:ADAUSDT", "crypto:DOGEUSDT", "crypto:AVAXUSDT", "crypto:LINKUSDT", "crypto:LTCUSDT", "crypto:DOTUSDT", "crypto:NEARUSDT", "crypto:ATOMUSDT"],
  fx: ["yahoo:EURUSD=X", "yahoo:GBPUSD=X", "yahoo:USDJPY=X", "yahoo:AUDUSD=X", "yahoo:USDCAD=X", "yahoo:USDCHF=X", "yahoo:NZDUSD=X", "yahoo:EURJPY=X"],
  commod: ["yahoo:GC=F", "yahoo:SI=F", "yahoo:CL=F", "yahoo:NG=F", "yahoo:HG=F"],
  indices: ["yahoo:^GSPC", "yahoo:^NDX", "yahoo:^DJI", "yahoo:^GDAXI", "yahoo:^FTSE", "yahoo:^N225"],
  stocks: ["yahoo:AAPL", "yahoo:MSFT", "yahoo:NVDA", "yahoo:AMZN", "yahoo:TSLA", "yahoo:META"],
  // Wider universe, daily only: is the edge real across many more markets, and how often does it fire?
  stocks2: ["yahoo:GOOGL", "yahoo:JPM", "yahoo:V", "yahoo:UNH", "yahoo:XOM", "yahoo:JNJ", "yahoo:PG", "yahoo:HD", "yahoo:COST", "yahoo:AVGO", "yahoo:AMD", "yahoo:NFLX", "yahoo:KO", "yahoo:PEP", "yahoo:WMT", "yahoo:BAC", "yahoo:CRM", "yahoo:ORCL", "yahoo:ADBE", "yahoo:LLY"],
  alts2: ["crypto:TRXUSDT", "crypto:BCHUSDT", "crypto:XLMUSDT", "crypto:UNIUSDT", "crypto:AAVEUSDT", "crypto:FILUSDT", "crypto:ETCUSDT", "crypto:HBARUSDT", "crypto:ICPUSDT", "crypto:APTUSDT"],
  smallcaps: ["crypto:KAITOUSDT", "crypto:NOTUSDT", "crypto:WIFUSDT", "crypto:SUSHIUSDT", "crypto:PYTHUSDT", "crypto:BONKUSDT", "crypto:FLOKIUSDT", "crypto:JUPUSDT", "crypto:ARBUSDT", "crypto:OPUSDT", "crypto:SEIUSDT", "crypto:INJUSDT", "crypto:TIAUSDT", "crypto:GALAUSDT", "crypto:SANDUSDT"],
  world: ["yahoo:^RUT", "yahoo:^STOXX50E", "yahoo:^HSI", "yahoo:^NSEI", "yahoo:PA=F", "yahoo:PL=F", "yahoo:ZC=F", "yahoo:ZW=F", "yahoo:KC=F", "yahoo:BZ=F"],
};
GROUPS.weekly = Object.entries(GROUPS).filter(([g]) => g !== "fx" && g !== "smallcaps").flatMap(([, v]) => v); // every non-forex market, weekly chart
const GROUP_TFS: Record<string, Tf[]> = { stocks2: ["1d"], alts2: ["1d"], world: ["1d"], weekly: ["1w"], smallcaps: ["1d"] };
const TFS_DEFAULT: Tf[] = (process.env.LAB_TFS?.split(",") as Tf[]) ?? ["15m", "1h", "4h", "1d"];
const TF_SEC: Record<string, number> = { "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800 };
const WINDOW = 900; // candles the engine sees each time (the live app loads about this many)
const MAX_HOLD: Record<string, number> = { "15m": 288, "1h": 168, "4h": 90, "1d": 60, "1w": 26 }; // bars: 3d, 7d, 15d, 60d

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function getJson(url: string): Promise<any> {
  for (let a = 0; a < 4; a++) {
    try { const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }); if (r.ok) return await r.json(); } catch { /* retry */ }
    await sleep(1500 * (a + 1));
  }
  throw new Error("fetch failed " + url);
}

async function binance(sym: string, tf: Tf, want: number): Promise<Candle[]> {
  const out: Candle[] = []; let end: number | undefined;
  while (out.length < want) {
    const u = `https://data-api.binance.vision/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000${end ? `&endTime=${end}` : ""}`;
    const k: any[] = await getJson(u);
    if (!k.length) break;
    out.unshift(...k.map((x) => ({ t: Math.floor(x[0] / 1000), o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] })));
    end = k[0][0] - 1;
    if (k.length < 1000) break;
  }
  return out.slice(0, -1); // drop the unfinished candle
}

async function yahoo(sym: string, tf: Tf): Promise<Candle[]> {
  const iv = tf === "1w" ? "1wk" : tf === "1d" ? "1d" : tf === "15m" ? "15m" : "60m";
  const range = tf === "1w" ? "max" : tf === "1d" ? "15y" : tf === "15m" ? "60d" : "730d";
  const j = await getJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}`);
  const r = j.chart?.result?.[0]; if (!r) return [];
  const q = r.indicators.quote[0];
  let c: Candle[] = r.timestamp.map((t: number, i: number) => ({ t, o: q.open[i], h: q.high[i], l: q.low[i], c: q.close[i], v: q.volume[i] ?? 0 }))
    .filter((x: Candle) => [x.o, x.h, x.l, x.c].every((v) => typeof v === "number" && v > 0));
  if (tf === "4h") { // build 4-hour candles from hourly ones
    const m = new Map<number, Candle>();
    for (const x of c) { const k = Math.floor(x.t / 14400) * 14400; const b = m.get(k); if (!b) m.set(k, { ...x, t: k }); else { b.h = Math.max(b.h, x.h); b.l = Math.min(b.l, x.l); b.c = x.c; b.v += x.v; } }
    c = [...m.values()].sort((a, b) => a.t - b.t);
  }
  return c.slice(0, -1);
}

/** ADX(14), Wilder smoothing, at the last candle. */
function adx(c: Candle[], n = 14): number | null {
  if (c.length < n * 3) return null;
  let trS = 0, pS = 0, mS = 0, adxV = 0; const dx: number[] = [];
  for (let i = 1; i < c.length; i++) {
    const up = c[i].h - c[i - 1].h, dn = c[i - 1].l - c[i].l;
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    const p = up > dn && up > 0 ? up : 0, m = dn > up && dn > 0 ? dn : 0;
    if (i <= n) { trS += tr; pS += p; mS += m; continue; }
    trS = trS - trS / n + tr; pS = pS - pS / n + p; mS = mS - mS / n + m;
    const pdi = (100 * pS) / trS, mdi = (100 * mS) / trS;
    dx.push(pdi + mdi > 0 ? (100 * Math.abs(pdi - mdi)) / (pdi + mdi) : 0);
    if (dx.length === n) adxV = dx.reduce((a, b) => a + b, 0) / n; else if (dx.length > n) adxV = (adxV * (n - 1) + dx[dx.length - 1]) / n;
  }
  return dx.length >= n ? +adxV.toFixed(1) : null;
}

/** Alternative exit from the web research: half at target 1, the rest on a 2.5×ATR chandelier trail (ATR fixed at entry), target 2, time limit. */
function manageAtr(c: Candle[], i: number, s: { dir: "long" | "short"; stop: number; target1: number; target2: number }, sym: string, maxHold: number, atr: number) {
  const long = s.dir === "long", cost = costsFor(sym);
  const entry = marketFill(c[i].c, long ? "buy" : "sell", cost), risk = Math.abs(entry - s.stop);
  if (!(risk > 0) || !(atr > 0)) return null;
  let stop = s.stop, best = c[i].c, half = false, pnl = -entry * cost.fee, left = 1, exitI = i;
  const close = (px: number, part: number, market: boolean) => { const fill = market ? marketFill(px, long ? "sell" : "buy", cost) : px; pnl += part * ((long ? fill - entry : entry - fill) - fill * cost.fee); left -= part; };
  for (let k = i + 1; k < c.length && k <= i + maxHold; k++) {
    const b = c[k]; exitI = k;
    if (long ? b.l <= stop : b.h >= stop) { close(stop, left, true); break; }
    if (!half && (long ? b.h >= s.target1 : b.l <= s.target1)) { close(s.target1, 0.5, false); half = true; }
    if (half && (long ? b.h >= s.target2 : b.l <= s.target2)) { close(s.target2, left, false); break; }
    best = long ? Math.max(best, b.c) : Math.min(best, b.c);
    const cand = long ? best - 2.5 * atr : best + 2.5 * atr;
    if (long ? cand > stop : cand < stop) stop = cand;
  }
  if (left > 1e-9) close(c[exitI].c, left, true);
  return +(pnl / risk).toFixed(4);
}

const kindOf = (s: string) => { const l = costsFor(s).label; return l.startsWith("major") ? "major" : l.startsWith("smaller") ? "alt" : l.startsWith("currency") ? "fx" : l.startsWith("commodity") ? "commod" : "stock/index"; };

/** Viko's real management, candle by candle: half at target 1, trailing stop on the rest, target 2, time limit. Returns R after costs. */
function manage(c: Candle[], i: number, s: { dir: "long" | "short"; stop: number; target1: number; target2: number }, sym: string, maxHold: number) {
  const long = s.dir === "long", cost = costsFor(sym);
  const entry = marketFill(c[i].c, long ? "buy" : "sell", cost);
  const risk = Math.abs(entry - s.stop);
  if (!(risk > 0)) return null;
  let stop = s.stop, peak = entry, half = false, pnl = -entry * cost.fee, left = 1, exitI = i, how = "time";
  const gain = (px: number) => (long ? px - entry : entry - px);
  const close = (px: number, part: number, market: boolean) => { const fill = market ? marketFill(px, long ? "sell" : "buy", cost) : px; pnl += part * (gain(fill) - fill * cost.fee); left -= part; };
  let t1First: boolean | null = null;
  for (let k = i + 1; k < c.length && k <= i + maxHold; k++) {
    const b = c[k];
    const stopHit = long ? b.l <= stop : b.h >= stop;
    if (stopHit) { close(stop, left, true); exitI = k; how = stop === s.stop ? "stop" : (long ? stop > entry : stop < entry) ? "trail-profit" : "trail"; if (t1First === null) t1First = false; break; }
    if (!half && (long ? b.h >= s.target1 : b.l <= s.target1)) { close(s.target1, 0.5, false); half = true; if (t1First === null) t1First = true; }
    if (half && (long ? b.h >= s.target2 : b.l <= s.target2)) { close(s.target2, left, false); exitI = k; how = "t2"; break; }
    peak = long ? Math.max(peak, b.h) : Math.min(peak, b.l);
    const tr = trailStop({ dir: s.dir, entry, initialStop: s.stop, stop, target1: s.target1, target2: s.target2, peak, price: b.c, t1Hit: half });
    if (tr) stop = tr.stop;
    exitI = k;
  }
  if (left > 1e-9) { close(c[exitI].c, left, true); }
  return { rNet: pnl / risk, t1First, how, bars: exitI - i };
}

// ---------- Wave-counter research (Nov 26 2026) ----------
const MINUTE = [{ key: "minute", name: "Minute degree", mult: 1.5 }]; // sub-waves: the 1.5×ATR swing size the user's guide suggests
const NEXT_DEG: Record<string, string> = { "Minor degree": "intermediate", "Intermediate degree": "primary" };

/** Big-picture checks for a wave-3 buy: does wave 1 start at the 3-month low, do other degrees agree, is the next degree up trending? */
function bigPicture(a: Analysis, s: any, win: Candle[]) {
  if (s.name !== "Wave 3 entry" || s.dir !== "long") return { w1From3mLow: null, degreesAgree: null, higherDegUp: null };
  const n = win.length - 1;
  const p0 = s.labels.find((l: any) => l.text === "0");
  const low63 = Math.min(...win.slice(Math.max(0, n - 63), n + 1).map((k) => k.l));
  const w1From3mLow = p0 ? p0.p <= low63 * 1.0000001 : null;
  const degreesAgree = new Set(a.setups.filter((x) => x.name === "Wave 3 entry" && x.dir === "long" && !x.hardFail).map((x) => x.degree)).size;
  const hk = NEXT_DEG[s.degree];
  let higherDegUp: boolean | null = null;
  if (hk && a.pivotsByDegree[hk]) {
    const lows = a.pivotsByDegree[hk].filter((p) => !p.provisional && p.kind === "L");
    if (lows.length >= 2) higherDegUp = lows[lows.length - 1].p > lows[lows.length - 2].p;
  }
  return { w1From3mLow, degreesAgree, higherDegUp };
}

/** Wave-5 divergence reversal (buy): five waves down just ended with RSI not confirming the last low, and price turns up. */
function w5Divergence(a: Analysis, win: Candle[]) {
  const n = win.length - 1, atr = a.ind.atr[n], rsi = a.ind.rsi;
  for (const deg of ["minor", "intermediate"]) {
    const pv = a.pivotsByDegree[deg] ?? [];
    const L = pv.length;
    if (L < 7 || !pv[L - 1].provisional || pv[L - 1].kind !== "H") continue;
    const [H0, L1, H2, L3, H4, L5] = pv.slice(L - 7, L - 1);
    if (!(H0.kind === "H" && L1.kind === "L" && H2.kind === "H" && L3.kind === "L" && H4.kind === "H" && L5.kind === "L")) continue;
    if (!(L3.p < L1.p && L5.p < L3.p && H2.p < H0.p && H4.p < H2.p && H4.p < L1.p)) continue; // falling impulse, wave 4 not overlapping wave 1
    const w1 = H0.p - L1.p, w3 = H2.p - L3.p, w5 = H4.p - L5.p;
    if (w3 < w1 && w3 < w5) continue; // wave 3 is never the shortest
    if (!(rsi[L5.i] > rsi[L3.i])) continue; // bullish divergence: lower price low, higher RSI low
    const trig = win[L5.i].h;
    if (!(win[n].c > trig && win[n - 1].c <= trig)) continue; // fresh close above the wave-5 low candle's high
    const stop = L5.p - 0.25 * atr, t1 = H4.p, t2 = H2.p, entry = win[n].c;
    const rr1 = (t1 - entry) / (entry - stop);
    if (!(rr1 >= 1.5)) continue;
    return { dir: "long" as const, stop, target1: t1, target2: t2, rr1, degree: deg, rsiGap: +(rsi[L5.i] - rsi[L3.i]).toFixed(1), aboveEma200: entry > a.ind.ema200[n], stopAtr: +((entry - stop) / atr).toFixed(2) };
  }
  return null;
}


/** Variant "rsi2" (Connors RSI-2 pullback, long only, daily): independent of the wave engine. Signal at close of bar i, entry at open of i+1. */
function rsi2Run(c: Candle[], sym: string, tf: string, rec: (o: any) => void) {
  const n = c.length, cost = costsFor(sym), kind = kindOf(sym);
  const rsi: number[] = new Array(n).fill(NaN), atr: number[] = new Array(n).fill(NaN), sma5: number[] = new Array(n).fill(NaN), sma200: number[] = new Array(n).fill(NaN);
  let ag = 0, al = 0;
  for (let i = 1; i < n; i++) { // Wilder RSI(2): seed with the mean of the first 2 changes, then smooth with 1/2
    const d = c[i].c - c[i - 1].c, g = Math.max(d, 0), l = Math.max(-d, 0);
    if (i <= 2) { ag += g / 2; al += l / 2; if (i < 2) continue; } else { ag = (ag + g) / 2; al = (al + l) / 2; }
    rsi[i] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  }
  let a = 0; // Wilder ATR(14)
  for (let i = 1; i < n; i++) {
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    if (i <= 14) { a += tr / 14; if (i === 14) atr[i] = a; } else { a = (a * 13 + tr) / 14; atr[i] = a; }
  }
  let s5 = 0, s200 = 0;
  for (let i = 0; i < n; i++) {
    s5 += c[i].c; s200 += c[i].c;
    if (i >= 5) s5 -= c[i - 5].c; if (i >= 200) s200 -= c[i - 200].c;
    if (i >= 4) sma5[i] = s5 / 5; if (i >= 199) sma200[i] = s200 / 200;
  }
  let busy = -1, cnt = 0;
  for (let i = 205; i < n - 2; i++) {
    if (i <= busy) continue;
    if (!(c[i].c > sma200[i] && rsi[i] < 10 && atr[i] > 0)) continue;
    const eRaw = c[i + 1].o, entry = marketFill(eRaw, "buy", cost), stop = eRaw - 2.5 * atr[i], risk = entry - stop;
    if (!(risk > 0)) continue;
    let exitPx = 0, how = "time", k = i + 1;
    for (; k <= i + 7 && k < n; k++) {
      const b = c[k];
      if (b.l <= stop) { exitPx = b.o <= stop ? b.o : stop; how = "stop"; break; }
      if (b.c > sma5[k]) { exitPx = b.c; how = "sma5"; break; }
      if (k === i + 7) { exitPx = b.c; how = "time"; break; }
    }
    if (!exitPx) break; // ran out of data
    const fill = marketFill(exitPx, "sell", cost);
    const costR = (entry * cost.fee + fill * cost.fee + (entry - eRaw) + (exitPx - fill)) / risk;
    const rNet = (fill - entry - entry * cost.fee - fill * cost.fee) / risk;
    rec({ sym, kind, tf, t: c[i + 1].t, variant: "rsi2", dir: "long", rNet: +rNet.toFixed(4), costR: +costR.toFixed(4), how, bars: k - i, rsi2: +rsi[i].toFixed(2), distSma200Pct: +((c[i].c / sma200[i] - 1) * 100).toFixed(2) });
    cnt++; busy = k; // one trade at a time per market (own stream)
  }
  return cnt;
}

async function main() {
  const [group, out] = process.argv.slice(2);
  const syms = process.env.LAB_SYMS?.split(",") ?? GROUPS[group]; if (!syms) throw new Error("unknown group " + group);
  writeFileSync(out, "");
  for (const sym of syms) for (const tf of (GROUP_TFS[group] ?? TFS_DEFAULT)) {
    const t0 = Date.now();
    let c: Candle[] = [];
    try { c = sym.startsWith("crypto:") ? await binance(sym.slice(7), tf, tf === "1d" ? 3000 : 4000) : await yahoo(sym.slice(6), tf); } catch (e) { console.log(`${sym} ${tf}: ${(e as Error).message}`); continue; }
    if (c.length < (tf === "1w" ? 260 : 400)) { console.log(`${sym} ${tf}: only ${c.length} candles, skipped`); continue; }
    if (tf === "1d" && !sym.startsWith("crypto:") && !sym.endsWith("=X")) {
      const r2 = rsi2Run(c, sym, tf, (o) => appendFileSync(out, JSON.stringify(o) + "\n"));
      console.log(`${sym} rsi2: ${r2} trades`);
    }
    let busyUntil = -1, n = 0, busyMin = -1, busyW5 = -1;
    const seen: (string | null)[] = []; // key of the tradeable setup at each analysed bar (count-stability feature)
    const keyOf = (x: { dir: string; name: string; labels: { text: string; i: number }[] }) => `${x.dir}|${x.name}|${x.labels.map((l) => l.text + l.i).join(",")}`;
    for (let i = tf === "1w" ? 220 : 300; i < c.length - 2; i++) {
      const research = tf === "1d" && !sym.endsWith("=X");
      if (i <= busyUntil && !(research && (i > busyMin || i > busyW5))) { seen[i] = null; continue; }
      const win = c.slice(Math.max(0, i + 1 - WINDOW), i + 1);
      const a = analyze(win, tf, undefined, sym);
      if (research) {
        const rec = (extraRec: any, m: any) => appendFileSync(out, JSON.stringify({ sym, kind: kindOf(sym), tf, t: c[i].t, ...extraRec, ...m }) + "\n");
        // Variant 1: sub-wave (Minute degree) count, traded on its own
        if (i > busyMin) {
          const am = analyze(win, tf, undefined, sym, { degrees: MINUTE });
          const sm = am.setups.find((x) => x.triggered && !x.hardFail && x.verdict !== "NO TRADE" && x.rr1 >= 1.5);
          if (sm) { const mm = manage(c, i, sm, sym, MAX_HOLD[tf]); const at = am.ind.atr[am.ind.atr.length - 1];
            if (mm) { rec({ variant: "minute", dir: sm.dir, name: sm.name, degree: sm.degree, score: sm.score, edge: sm.edge?.ok ?? null, rr1: +sm.rr1.toFixed(2), stopAtr: at ? +(Math.abs(c[i].c - sm.stop) / at).toFixed(2) : null, ema200: sm.checks.find((k) => k.id === "i-ema200")?.pass ?? null }, mm); busyMin = i + Math.max(1, Math.min(mm.bars, MAX_HOLD[tf])); } }
        }
        // Variant 2: wave-5 divergence reversal (buy)
        if (i > busyW5) {
          const w5 = w5Divergence(a, win);
          if (w5) { const mm = manage(c, i, w5, sym, MAX_HOLD[tf]);
            if (mm) { rec({ variant: "w5div", name: "Wave-5 divergence reversal", ...w5 }, mm); busyW5 = i + Math.max(1, Math.min(mm.bars, MAX_HOLD[tf])); } }
        }
      }
      if (i <= busyUntil) { seen[i] = null; continue; }
      // every setup Viko would show as tradeable now (not only approved), so the lab can learn which features matter
      const s = a.setups.find((x) => x.triggered && !x.hardFail && x.verdict !== "NO TRADE" && x.rr1 >= 1.5);
      // the same count (direction, setup and wave points) visible on the previous bars, ignoring the trigger
      const off = Math.max(0, i + 1 - WINDOW);
      const anyKey = (x: any) => keyOf({ ...x, labels: x.labels.map((l: any) => ({ text: l.text, i: l.i + off })) });
      const cand = a.setups.find((x) => !x.hardFail && x.verdict !== "NO TRADE");
      seen[i] = cand ? anyKey(cand) : null;
      if (!s) continue;
      const myKey = anyKey(s);
      const stable1 = seen[i - 1] === myKey, stable2 = stable1 && seen[i - 2] === myKey;
      if (process.env.LAB_DEBUG) console.log("dbg", myKey, "|", seen[i - 1], "|", seen[i - 2]);
      const m = manage(c, i, s, sym, MAX_HOLD[tf]);
      if (!m) continue;
      const atr = a.ind.atr[a.ind.atr.length - 1] ?? null;
      const checks: Record<string, number | null> = {};
      for (const k of s.checks) checks[k.id] = k.pass === null ? null : k.pass ? 1 : 0;
      const wy = a.wyckoff;
      // Extra features for the research queue (recorded, not used by the engine yet)
      const j = i, cl = c[j].c;
      const ret63 = j >= 63 ? +((cl / c[j - 63].c - 1) * 100).toFixed(2) : null;
      const sma100 = j >= 100 ? c.slice(j - 99, j + 1).reduce((x, b) => x + b.c, 0) / 100 : null;
      const vol20 = c.slice(Math.max(0, j - 20), j).reduce((x, b) => x + b.v, 0) / Math.min(20, j);
      const volRatio = vol20 > 0 ? +(c[j].v / vol20).toFixed(2) : null;
      const don20 = Math.max(...c.slice(Math.max(0, j - 20), j).map((b) => b.h)), donL20 = Math.min(...c.slice(Math.max(0, j - 20), j).map((b) => b.l));
      const donBreak = s.dir === "long" ? cl > don20 : cl < donL20;
      const L = Object.fromEntries(s.labels.map((l) => [l.text, l.p]));
      const w2Depth = L["0"] != null && L["1"] != null && L["2"] != null && L["1"] !== L["0"] ? +(Math.abs(L["1"] - L["2"]) / Math.abs(L["1"] - L["0"])).toFixed(3) : null;
      const brokeW1 = L["1"] != null ? (s.dir === "long" ? cl > L["1"] : cl < L["1"]) : null;
      const atrRel = (() => { const xs = a.ind.atr.slice(-120).filter((v) => v > 0).sort((p, q) => p - q); return xs.length > 20 && atr ? +(xs.filter((v) => v <= atr).length / xs.length).toFixed(2) : null; })();
      const vol20r = (() => { const r = (k: number) => Math.log(c[k].c / c[k - 1].c); if (j < 140) return null; const sd = (a0: number, len: number) => { const xs: number[] = []; for (let k = a0 - len + 1; k <= a0; k++) xs.push(r(k)); const m = xs.reduce((p, q) => p + q, 0) / xs.length; return Math.sqrt(xs.reduce((p, q) => p + (q - m) ** 2, 0) / xs.length); }; const meds: number[] = []; for (let k = j - 120; k <= j; k += 5) meds.push(sd(k, 20)); meds.sort((p, q) => p - q); return +(sd(j, 20) / meds[Math.floor(meds.length / 2)]).toFixed(2); })();
      // Sprint Nov 26: Fibonacci cluster, 2/4 alternation, break of the last lower high inside wave 2
      const Li = Object.fromEntries(s.labels.map((l) => [l.text, l.i]));
      const sgn = s.dir === "long" ? 1 : -1;
      let fibCluster: boolean | null = null, fibClusterT1: boolean | null = null, w2TimeRatio: number | null = null, brokeLH: boolean | null = null, altSharp2Side4: boolean | null = null;
      if (L["0"] != null && L["1"] != null && L["2"] != null && atr) {
        const w1 = Math.abs(L["1"] - L["0"]), w2 = Math.abs(L["1"] - L["2"]);
        const A = [1, 1.618, 2.618].map((f) => L["2"] + sgn * f * w1), B = [1.618, 2.618].map((f) => L["2"] + sgn * f * w2);
        const pairs = A.flatMap((x) => B.map((y) => ({ d: Math.abs(x - y), m: (x + y) / 2 })));
        fibCluster = pairs.some((q) => q.d <= 0.5 * atr);
        fibClusterT1 = pairs.some((q) => q.d <= 0.5 * atr && Math.abs(q.m - s.target1) <= atr);
        const t1b = Li["1"] - Li["0"], t2b = Li["2"] - Li["1"];
        w2TimeRatio = t1b > 0 ? +(t2b / t1b).toFixed(2) : null;
        const minor = (a.pivotsByDegree as any)?.minor as { i: number; p: number; kind: string }[] | undefined;
        if (minor && s.name === "Wave 3 entry" && s.dir === "long") {
          const hs = minor.filter((q) => q.i > Li["1"] && q.i < Li["2"] && q.kind === (s.dir === "long" ? "H" : "L"));
          const lh = hs.length ? hs[hs.length - 1].p : null;
          brokeLH = lh == null ? null : s.dir === "long" ? cl > lh : cl < lh;
        }
        if (L["3"] != null && L["4"] != null && Li["3"] != null && Li["4"] != null) {
          const w3 = Math.abs(L["3"] - L["2"]), w4 = Math.abs(L["3"] - L["4"]), t2b2 = Li["2"] - Li["1"], t4b = Li["4"] - Li["3"];
          const sharp2 = w2 / w1 >= 0.5 && t2b2 <= t1b, side4 = w4 / w3 <= 0.382 && t4b >= 1.5 * Math.max(1, t2b2);
          altSharp2Side4 = sharp2 && side4;
        }
      }
      const extra = { ...bigPicture(a, s, win), fibCluster, fibClusterT1, w2TimeRatio, brokeLH, altSharp2Side4, ret63, aboveSma100: sma100 ? cl > sma100 : null, adx: adx(win), volRatio, donBreak, w2Depth, brokeW1, atrPct: atrRel, volRegime: vol20r, rNetAtr: manageAtr(c, i, s, sym, MAX_HOLD[tf], atr ?? 0), stable1, stable2, dollarVol20: +(c.slice(Math.max(0, j - 20), j).reduce((x, b) => x + b.v * b.c, 0) / Math.min(20, j)).toFixed(0), weekday: new Date(c[i].t * 1000).getUTCDay() };
      appendFileSync(out, JSON.stringify({
        sym, kind: kindOf(sym), tf, t: c[i].t, dir: s.dir, name: s.name, pattern: s.pattern, degree: s.degree, score: s.score, verdict: s.verdict, edge: s.edge?.ok ?? null, rr1: +s.rr1.toFixed(2), rr2: +s.rr2.toFixed(2),
        stopPct: +(Math.abs(c[i].c - s.stop) / c[i].c * 100).toFixed(3), stopAtr: atr ? +(Math.abs(c[i].c - s.stop) / atr).toFixed(2) : null,
        wyKind: wy.kind, wyPhase: wy.phase, wyBias: wy.bias, htf: a.htfTrend, checks, ...extra, ...m,
      }) + "\n");
      n++;
      busyUntil = i + Math.max(1, Math.min(m.bars, MAX_HOLD[tf])); // one trade at a time per market and timeframe
    }
    console.log(`${sym} ${tf}: ${c.length} candles, ${n} trades, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
