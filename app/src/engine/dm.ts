// "Daily Money" (DM) intraday engine: pure and shared by the research lab (lab/dmlab.ts) and, later, the live paper function.
// Bars are bid candles, t = UTC ms of the bar OPEN. Every signal looks only at bars[0..i]; the trade enters at the OPEN of bar i+1.
// STANDING RULES (owner, Dec 5 2026): Daily Money never uses Elliott Wave entry logic and never trades crypto. assertDmMarket() enforces the second.
import { trailStop } from "./trail";
export type Bar = { t: number; o: number; h: number; l: number; c: number; v: number };
export type Tf = "5m" | "15m" | "30m" | "1h" | "4h";
export type Kind = "fx" | "commod" | "index";
export type Dir = "long" | "short";
export type Sig = { dir: Dir; stop: number; target: number; target1?: number };
/** Standing rule: Daily Money markets are forex, metals/energy and index CFDs only — never crypto. */
export function assertDmMarket(inst: string): void { if (/^crypto:|usdt$|usdc$|busd$|^(btc|eth)/i.test(inst)) throw new Error(`Daily Money never trades crypto: ${inst}`); }
export const TF_MS: Record<Tf, number> = { "5m": 300000, "15m": 900000, "30m": 1800000, "1h": 3600000, "4h": 14400000 };
const H = 3600000, D = 86400000;

/** Aggregate fine bars into UTC-aligned buckets (4h = 0,4,8..). A final bucket the data has not yet finished is dropped. */
export function resample(bars: Bar[], fromMs: number, toMs: number): Bar[] {
  const out: Bar[] = []; let cur: Bar | null = null, curB = NaN, lastEnd = 0;
  for (const b of bars) {
    const bk = Math.floor(b.t / toMs) * toMs;
    if (bk !== curB) { if (cur) out.push(cur); cur = { t: bk, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }; curB = bk; }
    else { cur!.h = Math.max(cur!.h, b.h); cur!.l = Math.min(cur!.l, b.l); cur!.c = b.c; cur!.v += b.v; }
    lastEnd = b.t + fromMs;
  }
  if (cur && lastEnd >= curB + toMs) out.push(cur);
  return out;
}

// ---------- indicators (value at i uses bars[0..i] only; NaN until warmed up) ----------
const nans = (n: number) => new Array<number>(n).fill(NaN);
export function sma(x: number[], n: number): number[] {
  const o = nans(x.length); let s = 0;
  for (let i = 0; i < x.length; i++) { s += x[i]; if (i >= n) s -= x[i - n]; if (i >= n - 1) o[i] = s / n; }
  return o;
}
export function ema(x: number[], n: number): number[] {
  const o = nans(x.length), k = 2 / (n + 1); let s = 0;
  for (let i = 0; i < x.length; i++) { if (i < n - 1) s += x[i]; else if (i === n - 1) { s += x[i]; o[i] = s / n; } else o[i] = x[i] * k + o[i - 1] * (1 - k); }
  return o;
}
export function atr(b: Bar[], n = 14): number[] {
  const o = nans(b.length); let prev = NaN;
  for (let i = 0; i < b.length; i++) {
    const tr = i === 0 ? b[i].h - b[i].l : Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c));
    if (i < n - 1) { prev = (Number.isNaN(prev) ? 0 : prev) + tr; } else if (i === n - 1) { prev = ((Number.isNaN(prev) ? 0 : prev) + tr) / n; o[i] = prev; } else { prev = (prev * (n - 1) + tr) / n; o[i] = prev; }
  }
  return o;
}
export function rsi(c: number[], n: number): number[] {
  const o = nans(c.length); let g = 0, l = 0;
  for (let i = 1; i < c.length; i++) {
    const d = c[i] - c[i - 1], up = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; } } else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; }
    if (i >= n) o[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return o;
}
export function rollMax(x: number[], n: number): number[] { const o = nans(x.length); for (let i = n - 1; i < x.length; i++) { let m = -Infinity; for (let j = i - n + 1; j <= i; j++) if (x[j] > m) m = x[j]; o[i] = m; } return o; }
export function rollMin(x: number[], n: number): number[] { const o = nans(x.length); for (let i = n - 1; i < x.length; i++) { let m = Infinity; for (let j = i - n + 1; j <= i; j++) if (x[j] < m) m = x[j]; o[i] = m; } return o; }
export function stochK(b: Bar[], n: number): number[] {
  const hh = rollMax(b.map((x) => x.h), n), ll = rollMin(b.map((x) => x.l), n);
  return b.map((x, i) => (hh[i] > ll[i] ? ((x.c - ll[i]) / (hh[i] - ll[i])) * 100 : NaN));
}
/** Bollinger bandwidth: (upper - lower) / middle with k standard deviations. */
export function bbWidth(c: number[], n = 20, k = 2): number[] {
  const m = sma(c, n), o = nans(c.length);
  for (let i = n - 1; i < c.length; i++) { let q = 0; for (let j = i - n + 1; j <= i; j++) q += (c[j] - m[i]) ** 2; o[i] = (2 * k * Math.sqrt(q / n)) / m[i]; }
  return o;
}

// ---------- New York time, settlement void, rollovers ----------
const nthSunday = (y: number, mon: number, n: number) => 1 + ((7 - new Date(Date.UTC(y, mon, 1)).getUTCDay()) % 7) + 7 * (n - 1);
const dstCache = new Map<number, [number, number]>();
/** NY UTC offset in ms at instant t: DST from 2nd Sunday of March 2:00 local (07:00 UTC) to 1st Sunday of November 2:00 local (06:00 UTC). */
export function nyOffsetMs(t: number): number {
  const y = new Date(t).getUTCFullYear(); let r = dstCache.get(y);
  if (!r) { r = [Date.UTC(y, 2, nthSunday(y, 2, 2), 7), Date.UTC(y, 10, nthSunday(y, 10, 1), 6)]; dstCache.set(y, r); }
  return t >= r[0] && t < r[1] ? -4 * H : -5 * H;
}
/** UK/EU summer time: last Sunday of March 01:00 UTC to last Sunday of October 01:00 UTC. London = UTC+1 then, else UTC; CET = London + 1 h. */
const lastSunday = (y: number, mon: number) => { const d = new Date(Date.UTC(y, mon + 1, 0)); return d.getUTCDate() - d.getUTCDay(); };
export function euSummer(t: number): boolean { const y = new Date(t).getUTCFullYear(); return t >= Date.UTC(y, 2, lastSunday(y, 2), 1) && t < Date.UTC(y, 9, lastSunday(y, 9), 1); }
export const londonOffsetMs = (t: number) => (euSummer(t) ? H : 0);
/** UTC instant of local clock time h:m on the local calendar day containing UTC instant t, for a zone given by its offset function. */
export function localAt(t: number, off: (t: number) => number, h: number, m = 0): number { const day = Math.floor((t + off(t)) / D) * D, local = day + h * H + m * 60000; return local - off(local - off(t)); }
export function nyTime(t: number): { hour: number; minute: number; dow: number } {
  const d = new Date(t + nyOffsetMs(t)); return { hour: d.getUTCHours(), minute: d.getUTCMinutes(), dow: d.getUTCDay() };
}
/** NY 16:45 to 17:30: no entries, and time exits wait. */
export function inSettlementVoid(t: number): boolean { const { hour, minute } = nyTime(t), m = hour * 60 + minute; return m >= 16 * 60 + 45 && m < 17 * 60 + 30; }
/** Every NY 17:00 instant in (entry, exit] with its NY weekday. */
function rollTimes(entry: number, exit: number): { t: number; dow: number }[] {
  const out: { t: number; dow: number }[] = [];
  for (let day = Math.floor((entry + nyOffsetMs(entry)) / D); day <= Math.floor((exit + nyOffsetMs(exit)) / D); day++) {
    const local = day * D + 17 * H, t = local - nyOffsetMs(local + 5 * H);
    if (t > entry && t <= exit) out.push({ t, dow: new Date(local).getUTCDay() });
  }
  return out;
}
/** Rollover charges between entry and exit: one per NY 17:00 crossing Mon-Fri, but 3 on Wednesday (fx) or Friday (index/commod). Sat/Sun count 0. */
export function rolloversBetween(entryMs: number, exitMs: number, kind: Kind = "fx", tripleWed = kind === "fx"): number {
  let n = 0; const triple = tripleWed ? 3 : 5; // spot FX and spot metals (gold) settle T+2: Wednesday triple; index/energy CFDs: Friday
  for (const r of rollTimes(entryMs, exitMs)) n += r.dow === 0 || r.dow === 6 ? 0 : r.dow === triple ? 3 : 1;
  return n;
}
/** True when the trade is held over the Friday NY 17:00 close. */
export function spansWeekend(entryMs: number, exitMs: number): boolean { return rollTimes(entryMs, exitMs).some((r) => r.dow === 5); }

// ---------- context with memoised indicators ----------
export type Ctx = { bars: Bar[]; tfMs: number; memo: Map<string, any>; h1?: Ctx };
export const mkCtx = (bars: Bar[], tfMs: number, h1?: Ctx): Ctx => ({ bars, tfMs, memo: new Map(), h1 });
export function memo<T>(x: Ctx, key: string, f: () => T): T { if (!x.memo.has(key)) x.memo.set(key, f()); return x.memo.get(key); }
export const cEma = (x: Ctx, n: number) => memo(x, "ema" + n, () => ema(x.bars.map((b) => b.c), n));
export const cSma = (x: Ctx, n: number) => memo(x, "sma" + n, () => sma(x.bars.map((b) => b.c), n));
export const cAtr = (x: Ctx, n = 14) => memo(x, "atr" + n, () => atr(x.bars, n));
const cRsi = (x: Ctx, n: number) => memo(x, "rsi" + n, () => rsi(x.bars.map((b) => b.c), n));

// ---------- signals: (ctx, i, params) => sig | null, using bars[0..i] only ----------
const mk = (dir: Dir, c: number, a: number, k: number, m: number): Sig => ({ dir, stop: dir === "long" ? c - k * a : c + k * a, target: dir === "long" ? c + m * a : c - m * a });

export type MeanRevP = { n: 2 | 14; lo: number; trend: "with" | "against" | "none"; k: number; m: number | "mean" };
export function meanRev(x: Ctx, i: number, p: MeanRevP): Sig | null {
  const r = cRsi(x, p.n)[i], a = cAtr(x)[i], c = x.bars[i].c; if (!(a > 0) || Number.isNaN(r)) return null;
  const dir: Dir | null = r < p.lo ? "long" : r > 100 - p.lo ? "short" : null; if (!dir) return null;
  if (p.trend !== "none") {
    const e = cEma(x, 200)[i]; if (Number.isNaN(e)) return null;
    const above = c > e; if (p.trend === "with" ? (dir === "long") !== above : (dir === "long") === above) return null;
  }
  if (p.m === "mean") {
    const mean = cSma(x, 20)[i]; if (Number.isNaN(mean) || (dir === "long" ? mean <= c : mean >= c)) return null;
    return { ...mk(dir, c, a, p.k, 1), target: mean };
  }
  return mk(dir, c, a, p.k, p.m);
}

export type BreakoutP = { setup: "squeeze" | "nr"; q: number; nr: number; N: number; stop: "range" | number; m: number };
/** Setup flag (squeeze: bandwidth(20) in the lowest q of its last 120 bars; nr: bar range smallest of the last n) on any of the 3 bars before i, then close beats the prior N-bar extreme. */
export function breakout(x: Ctx, i: number, p: BreakoutP): Sig | null {
  const b = x.bars, N = p.N; if (i < 150 + N) return null;
  const flag = memo(x, `bo${p.setup}${p.q}${p.nr}`, () => {
    const f = new Uint8Array(b.length);
    if (p.setup === "squeeze") { const w = memo(x, "bbw", () => bbWidth(b.map((z) => z.c))); for (let j = 140; j < b.length; j++) { let lt = 0; for (let s = j - 119; s <= j; s++) if (w[s] < w[j]) lt++; f[j] = lt <= p.q * 120 ? 1 : 0; } }
    else for (let j = p.nr; j < b.length; j++) { const rg = b[j].h - b[j].l; let ok = 1; for (let s = j - p.nr + 1; s < j; s++) if (b[s].h - b[s].l <= rg) { ok = 0; break; } f[j] = ok; }
    return f;
  });
  if (!(flag[i - 1] || flag[i - 2] || flag[i - 3])) return null;
  let hi = -Infinity, lo = Infinity; for (let j = i - N; j < i; j++) { hi = Math.max(hi, b[j].h); lo = Math.min(lo, b[j].l); }
  const c = b[i].c, a = cAtr(x)[i]; const dir: Dir | null = c > hi ? "long" : c < lo ? "short" : null; if (!dir || !(a > 0)) return null;
  const stop = p.stop === "range" ? (dir === "long" ? lo : hi) : dir === "long" ? c - p.stop * a : c + p.stop * a, risk = Math.abs(c - stop);
  return { dir, stop, target: dir === "long" ? c + p.m * risk : c - p.m * risk };
}

export type SettleP = { at: "ny0950" | "utc0750"; stopAtr: number; targetAtr: number };
const DECISION: Record<SettleP["at"], (t: number) => number> = {
  ny0950: (t) => { const d = Math.floor((t + nyOffsetMs(t)) / D) * D + (9 * 60 + 50) * 60000; return d - nyOffsetMs(d + 5 * H); },
  utc0750: (t) => Math.floor(t / D) * D + (7 * 60 + 50) * 60000,
};
/** Once a day, at the bar whose close is the latest one at/before the decision time: long if above the close of the bar that ended at the previous NY 17:00, else short. ATR is the 1h ATR (ctx.h1) when given. */
export function settleRef(x: Ctx, i: number, p: SettleP): Sig | null {
  const b = x.bars, end = b[i].t + x.tfMs, dec = DECISION[p.at](end - 1);
  if (!(end <= dec && end + x.tfMs > dec)) return null;
  const local = Math.floor((dec + nyOffsetMs(dec)) / D) * D + 17 * H - D, r17 = local - nyOffsetMs(local + 5 * H); // previous calendar day's NY 17:00
  let lo = 0, hi = i; // last bar with end <= r17
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (b[mid].t + x.tfMs <= r17) lo = mid; else hi = mid - 1; }
  if (b[lo].t + x.tfMs > r17 || r17 - (b[lo].t + x.tfMs) > 3 * D) return null;
  let a = cAtr(x)[i];
  if (x.h1) { const hb = x.h1.bars; let l2 = 0, h2 = hb.length - 1; while (l2 < h2) { const mid = (l2 + h2 + 1) >> 1; if (hb[mid].t + x.h1.tfMs <= end) l2 = mid; else h2 = mid - 1; } if (hb[l2].t + x.h1.tfMs <= end) a = cAtr(x.h1)[l2]; else return null; }
  const c = b[i].c, ref = b[lo].c; if (!(a > 0) || c === ref) return null;
  const dir: Dir = c > ref ? "long" : "short";
  return { dir, stop: dir === "long" ? c - p.stopAtr * a : c + p.stopAtr * a, target: dir === "long" ? c + p.targetAtr * a : c - p.targetAtr * a };
}

export type MomP = { n: number; longOnly: boolean; k: number; m: number };
export function momentum(x: Ctx, i: number, p: MomP): Sig | null {
  const e = cEma(x, p.n), a = cAtr(x)[i], c = x.bars[i].c; if (!(a > 0) || Number.isNaN(e[i - 1])) return null;
  if (c > e[i] && e[i] > e[i - 1]) return mk("long", c, a, p.k, p.m);
  if (!p.longOnly && c < e[i] && e[i] < e[i - 1]) return mk("short", c, a, p.k, p.m);
  return null;
}

// ---------- costs ----------
export type Spread = { byHourUtc?: (number | null)[]; all?: number | null } | null | undefined;
const FALLBACK_SPREAD: Record<Kind, number> = { fx: 0.0002, commod: 0.0004, index: 0.001 }; // round trip spread, twice costs.ts fee per side
export const SWAP_ANNUAL: Record<Kind, number> = { fx: 0.03, commod: 0.06, index: 0.06 };
/** Per-side costs as fractions of price for a fill in UTC hour `hour`: half spread, slippage on market fills, commission. */
export function dmCosts(kind: Kind, spread: Spread, hour: number, commission = 0.00002) {
  const s = spread?.byHourUtc?.[hour] ?? spread?.all ?? FALLBACK_SPREAD[kind], half = s / 2;
  return { half, slip: Math.max(0.5 * half, kind === "fx" ? 0.00002 : 0.00005), comm: commission };
}

// ---------- trade management ----------
export type ManageOpts = { kind: Kind; tripleWed?: boolean; spread?: Spread; atr: number; barMs?: number; avoidVoid?: boolean; flatFriday?: boolean; commission?: number; swapAnnual?: number; exitAt?: number;
  /** Exit style. chandelier: stop trails k x ATR (atrSeries, closed bars only) behind the best price since entry. viko: the daily system's staged trailStop (needs sig.target1). */
  trail?: { kind: "chandelier"; k: number; atrSeries: number[] } | { kind: "viko" } };
export type Trade = { rNet: number; rGross: number; costR: number; how: "stop" | "target" | "time" | "friday"; exitI: number; exitT: number; holdMs: number; rollovers: number; weekend: boolean; entry: number; risk: number };
const SEVENTY_TWO = 72 * H, EIGHTY = 80 * H;
/** Enter at the open of bars[iEntry] (plus slippage), then manage stop/target as an OCO pair, bar by bar. Null when the signal is rejected. */
export function dmManage(bars: Bar[], iEntry: number, sig: Sig, o: ManageOpts): Trade | null {
  const eb = bars[iEntry]; if (!eb) return null;
  const t0 = eb.t, long = sig.dir === "long", d = long ? 1 : -1, hr = (t: number) => Math.floor((t % D) / H);
  if ((o.avoidVoid ?? true) && inSettlementVoid(t0)) return null;
  const ce = dmCosts(o.kind, o.spread, hr(t0), o.commission);
  const entry = eb.o * (1 + d * ce.slip), risk = Math.abs(entry - sig.stop);
  if (!(risk > 0) || (long ? !(sig.stop < entry && sig.target > entry) : !(sig.stop > entry && sig.target < entry))) return null;
  const tgtDist = Math.abs(sig.target - entry), rt = entry * 2 * (ce.half + ce.comm + ce.slip);
  const minDist = Math.max(o.atr, 3 * rt); // bar-resolution discipline
  if (!(o.atr > 0) || risk < minDist || tgtDist < minDist) return null;
  const barMs = o.barMs ?? 3600000;
  let cut = Infinity; if (o.flatFriday) { const w = new Date(t0).getUTCDay(); let add = (5 - w + 7) % 7; let c0 = Math.floor(t0 / D) * D + add * D + 20 * H; if (c0 <= t0) c0 += 7 * D; cut = c0; }
  let exitRaw = NaN, exitK = iEntry, how: Trade["how"] = "time", market = true, stop = sig.stop, peak = entry, t1Hit = false;
  for (let k = iEntry; k < bars.length; k++) {
    const b = bars[k];
    if (o.exitAt !== undefined && o.exitAt < t0 + SEVENTY_TWO && b.t >= o.exitAt) { exitRaw = b.o; exitK = k; how = "time"; break; } // fixed exit time (session rules), market order at that bar's open
    if (b.t >= t0 + SEVENTY_TWO) { // vertical barrier: first allowed bar open, or the last bar within 80h
      const nextT = bars[k + 1]?.t ?? Infinity;
      if (!inSettlementVoid(b.t) || nextT > t0 + EIGHTY) { exitRaw = b.o; exitK = k; how = "time"; break; }
    }
    const sh = long ? b.l <= stop : b.h >= stop;
    if (sh) { exitRaw = long ? Math.min(stop, b.o) : Math.max(stop, b.o); exitK = k; how = "stop"; break; }
    if (long ? b.h >= sig.target : b.l <= sig.target) { exitRaw = sig.target; exitK = k; how = "target"; market = false; break; }
    if (cut !== Infinity && b.t < cut && (bars[k + 1]?.t ?? Infinity) >= cut) { exitRaw = b.c; exitK = k; how = "friday"; break; }
    // trailing exits move the stop only after this bar has closed (used from the next bar on), and only in the trade's favour
    peak = long ? Math.max(peak, b.h) : Math.min(peak, b.l);
    if (o.trail?.kind === "chandelier") { const a = o.trail.atrSeries[k]; if (a > 0) { const s2 = long ? peak - o.trail.k * a : peak + o.trail.k * a; stop = long ? Math.max(stop, s2) : Math.min(stop, s2); } }
    else if (o.trail?.kind === "viko" && sig.target1 !== undefined) {
      if (!t1Hit && (long ? b.h >= sig.target1 : b.l <= sig.target1)) t1Hit = true;
      const tr = trailStop({ dir: sig.dir, entry, initialStop: sig.stop, stop, target1: sig.target1, target2: sig.target, peak, price: b.c, t1Hit });
      if (tr) stop = long ? Math.max(stop, tr.stop) : Math.min(stop, tr.stop);
    }
  }
  let exitT = bars[exitK].t;
  if (Number.isNaN(exitRaw)) return null; // data ran out before any barrier: outcome unknown, not a trade
  if (how === "friday") exitT = bars[exitK].t + barMs;
  const cx = dmCosts(o.kind, o.spread, hr(exitT), o.commission);
  const exitFill = market ? exitRaw * (1 - d * cx.slip) : exitRaw;
  const roll = rolloversBetween(t0, exitT, o.kind, o.tripleWed ?? o.kind === "fx");
  const swap = ((o.swapAnnual ?? SWAP_ANNUAL[o.kind]) / 365) * entry * roll;
  const pnl = d * (exitFill - entry) - (ce.half + ce.comm) * entry - (cx.half + cx.comm) * exitFill - swap;
  const rNet = pnl / risk, rGross = (d * (exitRaw - eb.o)) / risk;
  return { rNet, rGross, costR: rGross - rNet, how, exitI: exitK, exitT, holdMs: exitT - t0, rollovers: roll, weekend: spansWeekend(t0, exitT), entry, risk };
}
