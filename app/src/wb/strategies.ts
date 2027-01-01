// The strategies under test. Rules were written and committed BEFORE any result was seen (lab/wb/PREREG.md). Never edit a rule in place:
// add a new id, so the old record stays honest.
import { atrBefore, days, local, smaBefore, tradeDay, wall, type Bar, type Day, type Dir, type Plan } from "./engine";
import { noiseExit, noisePlans } from "./noise";

export type Tf = "5m" | "1h";
export type Strategy = { id: string; family: string; name: string; tf: Tf; markets: string[]; rule: string; plans: (b: Bar[], m: string) => Plan[]; exitFor?: (b: Bar[], dir: Dir) => (k: number) => boolean };
const LON = "Europe/London", NY = "America/New_York", BER = "Europe/Berlin", TYO = "Asia/Tokyo";
export const MARKETS: Record<string, { label: string; live: string; feed: string }> = {
  eurusd: { label: "EUR/USD", live: "yahoo:EURUSD=X", feed: "EUR/USD" }, gbpusd: { label: "GBP/USD", live: "yahoo:GBPUSD=X", feed: "GBP/USD" },
  usdjpy: { label: "USD/JPY", live: "yahoo:USDJPY=X", feed: "USD/JPY" }, audusd: { label: "AUD/USD", live: "yahoo:AUDUSD=X", feed: "AUD/USD" },
  nzdusd: { label: "NZD/USD", live: "yahoo:NZDUSD=X", feed: "NZD/USD" }, usdcad: { label: "USD/CAD", live: "yahoo:USDCAD=X", feed: "USD/CAD" },
  usdchf: { label: "USD/CHF", live: "yahoo:USDCHF=X", feed: "USD/CHF" }, xauusd: { label: "Gold", live: "yahoo:GC=F", feed: "gold futures" },
  usa500idxusd: { label: "US 500", live: "yahoo:ES=F", feed: "S&P 500 futures" }, usatechidxusd: { label: "Nasdaq 100", live: "yahoo:NQ=F", feed: "Nasdaq futures" },
  deuidxeur: { label: "Germany 40", live: "yahoo:^GDAXI", feed: "DAX cash index" }, gbridxgbp: { label: "UK 100", live: "yahoo:^FTSE", feed: "FTSE cash index" },
  jpnidxjpy: { label: "Japan 225", live: "yahoo:NIY=F", feed: "Nikkei futures" },
};
const USD_BASE = new Set(["usdjpy", "usdcad", "usdchf"]);

/** For each day index: the average true range known before that day. */
function ctx(b: Bar[]) {
  const d = days(b), at = new Map<number, number>(); d.forEach((x, i) => at.set(x.day, i));
  const atr = d.map((_, i) => atrBefore(d, i));
  return { d, atr, di: (t: number) => at.get(tradeDay(t)) ?? -1 };
}
/** Index of the first bar starting within `slack` seconds from time t, or -1. */
function barAt(b: Bar[], t: number, slack: number, from = 0): number {
  let lo = from, hi = b.length; while (lo < hi) { const m = (lo + hi) >> 1; if (b[m]!.t < t) lo = m + 1; else hi = m; }
  return lo < b.length && b[lo]!.t < t + slack ? lo : -1;
}
/** Every local weekday covered by the bars. */
function weekdays(b: Bar[], tz: string): number[] {
  if (!b.length) return []; const out: number[] = [];
  for (let d = local(b[0]!.t, tz).day; d <= local(b[b.length - 1]!.t, tz).day; d++) { const w = (d + 4) % 7; if (w > 0 && w < 6) out.push(d); }
  return out;
}
/** Hold a fixed direction between two wall-clock times each weekday. Stop: `stop` x daily range. */
function clock(b: Bar[], tz: string, from: number, to: number, dir: Dir, stop: number): Plan[] {
  const c = ctx(b), out: Plan[] = [];
  for (const d of weekdays(b, tz)) {
    const i = barAt(b, wall(d, from, tz), 3600); if (i < 0) continue;
    const a = c.atr[c.di(b[i]!.t)]; if (!a) continue;
    out.push({ i, dir, risk: stop * a, exitT: wall(d, to, tz) });
  }
  return out;
}
/** London 4pm fix. pre = move from 15:00 to 16:00 London. */
function fix(b: Bar[], m: string, o: { min: number; hold: number; usd?: boolean; monthEnd?: boolean }): Plan[] {
  const c = ctx(b), out: Plan[] = [], wd = weekdays(b, LON);
  for (const d of wd) {
    if (o.monthEnd) { const x = new Date(d * 864e5); let nx = d + 1; while ([0, 6].includes((nx + 4) % 7)) nx++; if (new Date(nx * 864e5).getUTCMonth() === x.getUTCMonth()) continue; }
    const t4 = wall(d, 960, LON), p = barAt(b, t4 - 3600, 600), i = barAt(b, t4, 600); if (p < 0 || i < 0 || i <= p) continue;
    const a = c.atr[c.di(b[i]!.t)]; if (!a) continue;
    const pre = b[i - 1]!.c - b[p]!.o;
    let dir: Dir;
    if (o.usd) dir = USD_BASE.has(m) ? -1 : 1; // the dollar tends to fall after the fix
    else { if (Math.abs(pre) <= o.min * a || pre === 0) continue; dir = pre > 0 ? -1 : 1; }
    out.push({ i, dir, risk: 0.5 * a, exitT: t4 + o.hold * 3600 });
  }
  return out;
}
/** First half hour of the cash session (measured from yesterday's cash close) predicts the last half hour. 5-minute bars. */
function lastHalfHour(b: Bar[], m: string, min: number): Plan[] {
  const de = m === "deuidxeur", tz = de ? BER : NY, open = de ? 540 : 570, close = de ? 1050 : 960;
  const c = ctx(b), out: Plan[] = []; let prevClose = NaN;
  for (const d of weekdays(b, tz)) {
    const tc = wall(d, close, tz), p0 = barAt(b, wall(d, open, tz), 300);
    let z = -1; if (p0 >= 0) for (z = p0; z + 1 < b.length && b[z + 1]!.t < tc && b[z + 1]!.t - b[z]!.t <= 1800; z++); // last cash bar, also on early-close days
    const p = barAt(b, wall(d, open + 25, tz), 300), i = barAt(b, tc - 1800, 300);
    const pc = prevClose;
    if (z >= 0) prevClose = b[z]!.c;
    if (i < 0 || p < 0 || !(pc > 0)) continue;
    const a = c.atr[c.di(b[i]!.t)]; if (!a) continue;
    const r = b[p]!.c - pc; if (Math.abs(r) <= min * a || r === 0) continue;
    out.push({ i, dir: r > 0 ? 1 : -1, risk: 0.5 * a, exitT: tc });
  }
  return out;
}
/** Long from the New York cash close to the next morning. */
function overnight(b: Bar[], trend: boolean): Plan[] {
  const c = ctx(b), out: Plan[] = [], wd = weekdays(b, NY);
  for (let j = 0; j + 1 <= wd.length; j++) {
    const d = wd[j]!, i = barAt(b, wall(d, 960, NY), 3600); if (i < 1) continue;
    let nx = d + 1; while ([0, 6].includes((nx + 4) % 7)) nx++;
    const k = c.di(wall(d, 900, NY)), a = c.atr[k]; if (k < 0 || !a) continue;
    if (trend) { const s = smaBefore(c.d, k, 200); if (!(b[i - 1]!.c > s)) continue; }
    out.push({ i, dir: 1, risk: a, exitT: wall(nx, 540, NY) });
  }
  return out;
}
function rsi2(d: Day[], i: number): number { // on closes up to and including day i, Wilder smoothing over a 60-day warm-up
  if (i < 60) return NaN; let u = 0, w = 0;
  for (let j = i - 58; j <= i; j++) { const x = d[j]!.c - d[j - 1]!.c; u = (u + Math.max(x, 0)) / 2; w = (w + Math.max(-x, 0)) / 2; }
  return w === 0 ? 100 : 100 - 100 / (1 + u / w);
}
/** Daily rules on hourly bars: decide on a finished trading day, enter at the first bar of the next one. */
function daily(b: Bar[], kind: "breakout" | "pullback" | "trend12"): Plan[] {
  const { d } = ctx(b), out: Plan[] = [], dayOf = new Map<number, number>(); d.forEach((x, i) => dayOf.set(x.z, i));
  for (let j = 200; j + 1 < d.length; j++) {
    const x = d[j]!, i = d[j + 1]!.a, a = atrBefore(d, j + 1), s200 = smaBefore(d, j + 1, 200); if (!a || !s200) continue;
    const up = x.c > s200;
    if (kind === "breakout") {
      let hi = -Infinity, lo = Infinity; for (let q = j - 20; q < j; q++) { hi = Math.max(hi, d[q]!.h); lo = Math.min(lo, d[q]!.l); }
      const dir: Dir | 0 = x.c > hi && up ? 1 : x.c < lo && !up ? -1 : 0; if (!dir) continue;
      out.push({ i, dir, risk: 2 * a, exitWhen: (k) => { const q = dayOf.get(k); return q !== undefined && q - j >= 10; } });
    } else if (kind === "pullback") {
      const r = rsi2(d, j), dir: Dir | 0 = up && r < 10 ? 1 : !up && r > 90 ? -1 : 0; if (!dir) continue;
      out.push({ i, dir, risk: 3 * a, exitWhen: (k) => { const q = dayOf.get(k); if (q === undefined) return false; const s = smaBefore(d, q + 1, 5); return q - j >= 10 || (dir > 0 ? d[q]!.c > s : d[q]!.c < s); } });
    } else {
      if (j < 253) continue;
      const mo = new Date(x.day * 864e5).getUTCMonth(), next = new Date(d[j + 1]!.day * 864e5).getUTCMonth(); if (mo === next) continue; // last trading day of the month
      const r = x.c - d[j - 252]!.c; if (r === 0) continue;
      out.push({ i, dir: r > 0 ? 1 : -1, risk: 4 * a, exitWhen: (k) => { const q = dayOf.get(k); return q !== undefined && q > j && q + 1 < d.length && new Date(d[q]!.day * 864e5).getUTCMonth() !== new Date(d[q + 1]!.day * 864e5).getUTCMonth(); } });
    }
  }
  return out;
}

const FIX = ["eurusd", "gbpusd", "usdjpy"], IDX = ["usa500idxusd", "usatechidxusd", "deuidxeur"];
const MULTI = ["eurusd", "gbpusd", "usdjpy", "audusd", "nzdusd", "usdcad", "usdchf", "xauusd", "usa500idxusd", "usatechidxusd", "deuidxeur", "gbridxgbp", "jpnidxjpy"];
export const STRATEGIES: Strategy[] = [
  { id: "S1a", family: "London fix", name: "London fix reversal", tf: "1h", markets: FIX, rule: "At 16:00 London, trade against the move of the hour before. Leave at 17:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 1 }) },
  { id: "S1b", family: "London fix", name: "London fix reversal, big moves only", tf: "1h", markets: FIX, rule: "Same as the London fix reversal, but only when the hour before 16:00 moved more than 15% of a normal day's range.", plans: (b, m) => fix(b, m, { min: 0.15, hold: 1 }) },
  { id: "S1c", family: "London fix", name: "London fix reversal, held 3 hours", tf: "1h", markets: FIX, rule: "Same as the big-moves version, but held until 19:00 London.", plans: (b, m) => fix(b, m, { min: 0.15, hold: 3 }) },
  { id: "S1d", family: "London fix", name: "Dollar falls after the fix", tf: "1h", markets: FIX, rule: "At 16:00 London every weekday, sell the dollar. Leave at 19:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 3, usd: true }) },
  { id: "S1e", family: "London fix", name: "Month-end fix reversal", tf: "1h", markets: FIX, rule: "On the last weekday of each month at 16:00 London, trade against the move of the hour before. Leave at 19:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 3, monthEnd: true }) },
  { id: "S2a", family: "Index momentum", name: "First half hour predicts the last", tf: "5m", markets: IDX, rule: "If the index is up on yesterday's close after the first 30 minutes, buy 30 minutes before the close; if down, sell. Leave at the close. Stop: half a normal day's range.", plans: (b, m) => lastHalfHour(b, m, 0) },
  { id: "S2b", family: "Index momentum", name: "First half hour, big moves only", tf: "5m", markets: IDX, rule: "Same, but only when the index is more than 30% of a normal day's range away from yesterday's close after the first 30 minutes.", plans: (b, m) => lastHalfHour(b, m, 0.3) },
  { id: "S3a", family: "Home hours", name: "Euro weak in European hours", tf: "1h", markets: ["eurusd"], rule: "Sell EUR/USD at 08:00 Berlin, leave at 15:00 Berlin. Stop: one normal day's range.", plans: (b) => clock(b, BER, 480, 900, -1, 1) },
  { id: "S3b", family: "Home hours", name: "Dollar weak in US hours", tf: "1h", markets: ["eurusd"], rule: "Buy EUR/USD at 12:00 New York (after the London fix), leave at 16:00 New York. Stop: one normal day's range.", plans: (b) => clock(b, NY, 720, 960, 1, 1) },
  { id: "S3c", family: "Home hours", name: "Yen weak in Tokyo hours", tf: "1h", markets: ["usdjpy"], rule: "Buy USD/JPY at 09:00 Tokyo, leave at 15:00 Tokyo. Stop: one normal day's range.", plans: (b) => clock(b, TYO, 540, 900, 1, 1) },
  { id: "S3d", family: "Home hours", name: "Dollar/yen weak in US hours", tf: "1h", markets: ["usdjpy"], rule: "Sell USD/JPY at 12:00 New York, leave at 16:00 New York. Stop: one normal day's range.", plans: (b) => clock(b, NY, 720, 960, -1, 1) },
  { id: "S4a", family: "Overnight drift", name: "Overnight drift in uptrends", tf: "1h", markets: ["usa500idxusd", "usatechidxusd"], rule: "When the index is above its 200-day average, buy at the New York close and leave at 09:00 New York the next weekday. Stop: one normal day's range.", plans: (b) => overnight(b, true) },
  { id: "S4b", family: "Overnight drift", name: "Overnight drift, every night", tf: "1h", markets: ["usa500idxusd", "usatechidxusd"], rule: "Buy at every New York close, leave at 09:00 New York the next weekday. Stop: one normal day's range.", plans: (b) => overnight(b, false) },
  { id: "S5a", family: "Multi-day", name: "20-day breakout with the trend", tf: "1h", markets: MULTI, rule: "Trade a close beyond the 20-day high (above the 200-day average) or low (below it). Leave after 10 days. Stop: 2 normal days' range.", plans: (b) => daily(b, "breakout") },
  { id: "S5b", family: "Multi-day", name: "Pullback in a trend", tf: "1h", markets: MULTI, rule: "Above the 200-day average, buy a sharp 2-day dip (RSI-2 under 10); below it, sell a sharp rise (over 90). Leave when price crosses the 5-day average or after 10 days. Stop: 3 normal days' range.", plans: (b) => daily(b, "pullback") },
  { id: "S5c", family: "Multi-day", name: "12-month trend, monthly", tf: "1h", markets: MULTI, rule: "On the first trading day of each month, buy if price is higher than 252 trading days ago (about a year), sell if lower. Hold for the month. Stop: 4 normal days' range.", plans: (b) => daily(b, "trend12") },
  { id: "S6a", family: "Noise area", name: "Nasdaq momentum", tf: "5m", markets: ["usatechidxusd"], rule: "Every half hour from 10:00 to 15:30 New York, compare the Nasdaq with its normal move for that time of day. Above that range and above the day's average price, buy; below both, sell. Leave at a half-hour check once price falls back, or at 16:00. Safety stop: one normal day's range.", plans: (b) => noisePlans(b), exitFor: noiseExit },
];
