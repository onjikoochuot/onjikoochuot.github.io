// Viko workbench engine. ONE code path for the lab backtest and for live paper trading (server), so paper results
// can be compared trade for trade with the backtest.
// Rules enforced here, not by the strategies:
//  - a plan names an entry BAR; the fill is that bar's OPEN. The information it uses must end before that bar.
//  - stops fill at the stop, or at the open if price gapped through it. A stop is checked before a close-based exit.
//  - every trade pays spread by hour + commission + slippage on both sides, and financing for every night held.
import { SPREAD_PPM } from "./spreads";

export type Bar = { t: number; o: number; h: number; l: number; c: number; v?: number }; // t = bar START, unix seconds; v = volume, only used by S6a
export type Dir = 1 | -1;
export type Plan = {
  i: number;            // entry bar index
  dir: Dir;
  risk: number;         // stop distance in price (1R)
  exitT?: number;       // leave at the open of the first bar starting at/after this time
  exitWhen?: (k: number) => boolean; // looked at on the close of bar k; leave at the next bar's open
};
export type Trade = {
  entryT: number; exitT: number | null; dir: Dir; entry: number; stop: number; exit: number | null;
  gross: number; cost: number; net: number; how: "stop" | "time" | "rule" | "open"; last: number; i: number; k: number;
};
export type Profile = "normal" | "standard" | "double";

// ---------- time ----------
const fmts = new Map<string, Intl.DateTimeFormat>(), offs = new Map<string, number>();
/** Offset of a time zone from UTC in seconds at time t (daylight saving included). Cached per hour. */
export function tzOffset(t: number, tz: string): number {
  const hr = Math.floor(t / 3600), key = tz + hr; let v = offs.get(key);
  if (v !== undefined) return v;
  let f = fmts.get(tz);
  if (!f) { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }); fmts.set(tz, f); }
  const p: Record<string, number> = {}; for (const x of f.formatToParts(new Date(hr * 3600e3))) if (x.type !== "literal") p[x.type] = +x.value;
  v = Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!) / 1000 - hr * 3600;
  offs.set(key, v); return v;
}
export type Local = { day: number; min: number; dow: number }; // day = local calendar day number, dow 0 = Sunday
export function local(t: number, tz: string): Local {
  const s = t + tzOffset(t, tz), day = Math.floor(s / 86400);
  return { day, min: Math.floor((s - day * 86400) / 60), dow: (day + 4) % 7 };
}
/** Unix time of a wall-clock minute on a local calendar day. */
export function wall(day: number, min: number, tz: string): number {
  const guess = day * 86400 + min * 60; let u = guess - tzOffset(guess, tz); u = guess - tzOffset(u, tz); return u;
}
const NY = "America/New_York";
/** Trading day: 17:00 New York to 17:00 New York, numbered by the date it ends on. */
export const tradeDay = (t: number) => Math.floor((t + tzOffset(t, NY) + 7 * 3600) / 86400);

// ---------- costs ----------
export const FX = new Set(["eurusd", "gbpusd", "usdjpy", "audusd", "nzdusd", "usdcad", "usdchf"]);
const USD_QUOTE = new Set(["eurusd", "gbpusd", "audusd", "nzdusd"]); // $3.50 per 100,000 units is a share of the dollar value
/** One side of a trade, as a fraction of price. Spreads follow the New York clock (they widen at the 17:00 rollover), and were measured
 *  mostly in New York summer time, when New York is 4 hours behind UTC. */
export function sideCost(m: string, t: number, p: Profile, price: number): number {
  const ny = Math.floor(local(t, NY).min / 60), half = (SPREAD_PPM[m]![(ny + 4) % 24]! / 2) * 1e-6;
  const fx = FX.has(m), gold = m === "xauusd";
  // normal = raw-spread account: measured spread + $3.50 per lot per side (about 0.35 pip on EURUSD) + 0.1 pip slippage
  const comm = fx ? 3.5e-5 / (USD_QUOTE.has(m) ? price : 1) : gold ? 0.035 / price : 0, slip = fx ? 1e-5 : gold ? 3e-5 : 2e-5;
  if (p === "double") return 2 * (half + comm + slip);
  // standard = no commission, but about 1 pip (FX), 0.02% (gold) or 0.01% (indices) wider spread
  if (p === "standard") return half + (fx ? 5e-5 : gold ? 1e-4 : 5e-5) + slip;
  return half + comm + slip;
}
/** Overnight financing per night as a fraction of price. ASSUMPTION (broker tables not published): longs in indices and gold 6.5% a year,
 *  shorts pay nothing and are credited nothing; currencies 2% a year in either direction. */
export function nightCost(m: string, dir: Dir): number { return (FX.has(m) ? 0.02 : dir > 0 ? 0.065 : 0) / 365; }

// ---------- simulator ----------
export function simulate(b: Bar[], pl: Plan, m: string, p: Profile = "normal"): Trade | null {
  const e = b[pl.i]; if (!e || !(pl.risk > 0)) return null;
  const entry = e.o, stop = entry - pl.dir * pl.risk;
  let k = pl.i, exit: number | null = null, how: Trade["how"] = "open", flag = false;
  for (; k < b.length; k++) {
    const x = b[k]!;
    if (k > pl.i) {
      if (flag) { exit = x.o; how = "rule"; break; }
      if (pl.dir * (x.o - stop) <= 0) { exit = x.o; how = "stop"; break; }
      if (pl.exitT !== undefined && x.t >= pl.exitT) { exit = x.o; how = "time"; break; }
    }
    if (pl.dir > 0 ? x.l <= stop : x.h >= stop) { exit = stop; how = "stop"; break; }
    if (pl.exitWhen && k + 1 < b.length && pl.exitWhen(k)) flag = true;
  }
  const lastBar = b[Math.min(k, b.length - 1)]!, px = exit ?? lastBar.c;
  const nights = Math.max(0, tradeDay(lastBar.t) - tradeDay(e.t));
  const cost = (sideCost(m, e.t, p, entry) * entry + sideCost(m, lastBar.t, p, px) * px + nights * nightCost(m, pl.dir) * (p === "double" ? 2 : 1) * entry) / pl.risk;
  const gross = (pl.dir * (px - entry)) / pl.risk;
  return { entryT: e.t, exitT: exit === null ? null : lastBar.t, dir: pl.dir, entry, stop, exit, gross, cost, net: gross - cost, how, last: px, i: pl.i, k: Math.min(k, b.length - 1) };
}
/** Run plans in order, one position at a time. */
export function run(b: Bar[], plans: Plan[], m: string, p: Profile = "normal"): Trade[] {
  const out: Trade[] = []; let free = 0;
  for (const pl of plans) { if (pl.i < free) continue; const t = simulate(b, pl, m, p); if (!t) continue; out.push(t); free = t.k + (t.how === "stop" ? 1 : 0); if (t.how === "open") break; }
  return out;
}

// ---------- daily view of intraday bars ----------
export type Day = { day: number; a: number; z: number; o: number; h: number; l: number; c: number }; // a..z = first/last bar index
/** Trading days. The last one may still be forming; users must only read days that have a later day after them. */
export function days(b: Bar[]): Day[] {
  const out: Day[] = []; let d: Day | undefined;
  for (let i = 0; i < b.length; i++) {
    const x = b[i]!, k = tradeDay(x.t);
    if (!d || d.day !== k) { d = { day: k, a: i, z: i, o: x.o, h: x.h, l: x.l, c: x.c }; out.push(d); }
    else { d.z = i; d.c = x.c; if (x.h > d.h) d.h = x.h; if (x.l < d.l) d.l = x.l; }
  }
  return out;
}
/** Average true range of the n days BEFORE day index i. */
export function atrBefore(d: Day[], i: number, n = 14): number {
  if (i < n + 1) return NaN; let s = 0;
  for (let j = i - n; j < i; j++) s += Math.max(d[j]!.h, d[j - 1]!.c) - Math.min(d[j]!.l, d[j - 1]!.c);
  return s / n;
}
export function smaBefore(d: Day[], i: number, n: number): number { if (i < n) return NaN; let s = 0; for (let j = i - n; j < i; j++) s += d[j]!.c; return s / n; }
