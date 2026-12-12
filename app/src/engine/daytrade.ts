// Day Trading section: five session rules for gold, silver, copper, crude oil and natural gas on 5-minute candles.
// The same rules as the lab (lab/dt_round2.py, lab/dt_round3.py). Times are exchange-local with daylight saving
// (New York = America/New_York, London = Europe/London). A trading day runs 19:00 NY to 16:55 NY; everything is flat by 16:55.
// None of these rules passed the lab's evidence bar: the app shows them with their tested results, for practice.
import type { Candle } from "./types";
import { costsFor, roundTripPct } from "./costs";

export type RuleId = "C30x" | "A2" | "D10x" | "H4b" | "H1";
export const RULES: { id: RuleId; name: string; how: string }[] = [
  { id: "C30x", name: "London open breakout", how: "Marks the high and low of the first 30 minutes after 08:00 London. The first 5-minute close above the high is a buy, below the low a sell (until 11:00 London). Stop at the other side of the range; close at 11:00 New York." },
  { id: "A2", name: "Asia range breakout", how: "Marks the high and low from 19:00 to 02:00 New York. The first 5-minute close outside it between 03:00 and 08:00 New York is the trade. Stop at the middle of the range; close at 11:00 New York." },
  { id: "D10x", name: "Failed break fade", how: "Between 08:00 and 11:00 New York, price pokes past yesterday's New York high or low and then a 5-minute candle closes back inside. Trade back the other way. Stop just beyond the poke; close at 11:30 New York." },
  { id: "H4b", name: "Morning momentum", how: "At 10:00 New York, if price is more than half a normal day's range away from the 19:00 open, trade in that direction. Stop one normal day's range away; close at 13:30 New York." },
  { id: "H1", name: "Asia breakout, held all day", how: "Same entry as the Asia range breakout, with the stop at the other side of the range, held until 16:55 New York." },
];

export const DT_MARKETS: { id: string; label: string; lab: string }[] = [
  { id: "yahoo:GC=F", label: "Gold", lab: "xauusd" },
  { id: "yahoo:SI=F", label: "Silver", lab: "xagusd" },
  { id: "yahoo:HG=F", label: "Copper", lab: "coppercmdusd" },
  { id: "yahoo:CL=F", label: "Crude oil", lab: "lightcmdusd" },
  { id: "yahoo:NG=F", label: "Natural gas", lab: "gascmdusd" },
];

/** Lab results 2013-2026 after costs: average result per trade in R, older 70% / newer 30% of days. All failed the evidence bar. */
export type LabRow = { old: number; new: number; n: number };
export const LAB: Record<string, Partial<Record<RuleId, LabRow>>> = {
  xauusd: { C30x: { old: 0.022, new: -0.074, n: 3389 }, A2: { old: -0.014, new: -0.002, n: 2934 }, D10x: { old: -0.137, new: 0.065, n: 1502 }, H4b: { old: 0.002, new: 0.032, n: 1033 }, H1: { old: 0.013, new: 0.024, n: 2934 } },
  coppercmdusd: { C30x: { old: -0.271, new: -0.168, n: 3336 }, A2: { old: -0.186, new: -0.173, n: 2867 }, D10x: { old: -0.452, new: -0.394, n: 1402 }, H4b: { old: -0.059, new: -0.047, n: 1161 }, H1: { old: -0.108, new: -0.127, n: 2867 } },
  lightcmdusd: { C30x: { old: -0.141, new: -0.166, n: 3417 }, A2: { old: -0.159, new: -0.215, n: 3227 }, D10x: { old: -0.225, new: -0.346, n: 1399 }, H4b: { old: -0.002, new: -0.049, n: 843 }, H1: { old: -0.104, new: -0.091, n: 3216 } },
  gascmdusd: { C30x: { old: -1.112, new: -0.702, n: 3312 }, A2: { old: -0.652, new: -0.551, n: 3082 }, D10x: { old: -0.427, new: -0.033, n: 1588 }, H4b: { old: -0.016, new: -0.015, n: 885 }, H1: { old: -0.373, new: -0.308, n: 3083 } },
  xagusd: { C30x: { old: -0.329, new: -0.224, n: 3392 }, A2: { old: -0.285, new: -0.171, n: 2834 }, D10x: { old: -0.549, new: -0.264, n: 1601 }, H4b: { old: -0.035, new: -0.028, n: 1013 }, H1: { old: -0.137, new: -0.069, n: 2834 } },
};

type Bar = { t: number; s: number; ldm: number; o: number; h: number; l: number; c: number };
const fmtCache = new Map<string, Intl.DateTimeFormat>();
function parts(t: number, tz: string): { date: string; min: number } {
  let f = fmtCache.get(tz);
  if (!f) { f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); fmtCache.set(tz, f); }
  const p = Object.fromEntries(f.formatToParts(new Date(t * 1000)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
/** New York clock time -> minutes since 19:00 NY (the start of the trading day). */
export const S = (h: number, m = 0) => (h * 60 + m + 300) % 1440;
const END = S(16, 55);

/** Group candles into trading days (19:00 NY to 18:59 NY, named by the NY date they end on). */
export function sessions(c: Candle[]): { date: string; bars: Bar[] }[] {
  const out = new Map<string, Bar[]>();
  for (const k of c) {
    const ny = parts(k.t, "America/New_York"), ld = parts(k.t, "Europe/London");
    const s = (ny.min + 300) % 1440;
    const date = parts(k.t + 300 * 60, "America/New_York").date;
    const b: Bar = { t: k.t, s, ldm: ld.min, o: k.o, h: k.h, l: k.l, c: k.c };
    const arr = out.get(date); if (arr) arr.push(b); else out.set(date, [b]);
  }
  return [...out.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, bars]) => ({ date, bars }));
}

export type Signal = { rule: RuleId; dir: 1 | -1; j: number; stop: number; target: number | null; exitS: number; why: string; datr?: number };
type Ctx = { prevHi?: number; prevLo?: number; datr?: number };

function firstBreak(bars: Bar[], idx: number[], hi: number, lo: number): [number, 1 | -1] | null {
  for (const i of idx) { const c = bars[i]!.c; if (c > hi) return [i, 1]; if (c < lo) return [i, -1]; }
  return null;
}
const hiLo = (bs: Bar[]) => [Math.max(...bs.map((b) => b.h)), Math.min(...bs.map((b) => b.l))] as const;

/** The rule's signal for one trading day, using only that day's bars up to the signal and earlier days. j = entry bar (may be bars.length if not yet printed). */
export function signalFor(rule: RuleId, bars: Bar[], ctx: Ctx): Signal | null {
  const idx = (f: (b: Bar) => boolean) => bars.map((b, i) => (f(b) ? i : -1)).filter((i) => i >= 0);
  if (rule === "A2" || rule === "H1") {
    const rng = bars.filter((b) => b.s < 420);
    if (rng.length < 60) return null;
    const [hi, lo] = hiLo(rng);
    const fb = hi > lo ? firstBreak(bars, idx((b) => b.s >= S(3) && b.s < S(8)), hi, lo) : null;
    if (!fb) return null;
    const [i, d] = fb;
    return rule === "A2" ? { rule, dir: d, j: i + 1, stop: (hi + lo) / 2, target: null, exitS: S(11), why: `closed ${d > 0 ? "above" : "below"} the Asia range (${hi.toPrecision(6)} / ${lo.toPrecision(6)})` }
      : { rule, dir: d, j: i + 1, stop: d > 0 ? lo : hi, target: null, exitS: END, why: `closed ${d > 0 ? "above" : "below"} the Asia range` };
  }
  if (rule === "C30x") {
    const rng = bars.filter((b) => b.ldm >= 480 && b.ldm < 510 && b.s < S(12));
    if (rng.length < 5) return null;
    const [hi, lo] = hiLo(rng);
    const fb = hi > lo ? firstBreak(bars, idx((b) => b.ldm >= 510 && b.ldm < 660 && b.s < S(12)), hi, lo) : null;
    if (!fb) return null;
    const [i, d] = fb;
    return { rule, dir: d, j: i + 1, stop: d > 0 ? lo : hi, target: null, exitS: S(11), why: `closed ${d > 0 ? "above" : "below"} the London opening range` };
  }
  if (rule === "D10x") {
    if (ctx.prevHi == null || ctx.prevLo == null) return null;
    const tr: number[] = []; let up: number | null = null, dn: number | null = null;
    for (let i = 0; i < bars.length; i++) {
      const b = bars[i]!, pc = i ? bars[i - 1]!.c : b.o;
      tr.push(Math.max(b.h - b.l, Math.abs(b.h - pc), Math.abs(b.l - pc)));
      if (!(b.s >= S(8) && b.s < S(11)) || tr.length < 14) continue;
      const atr = tr.slice(-14).reduce((a, x) => a + x, 0) / 14;
      if (b.h > ctx.prevHi + 0.1 * atr) up = Math.max(up ?? b.h, b.h);
      if (b.l < ctx.prevLo - 0.1 * atr) dn = Math.min(dn ?? b.l, b.l);
      if (up != null && b.c < ctx.prevHi) return { rule, dir: -1, j: i + 1, stop: up + 0.1 * atr, target: null, exitS: S(11, 30), why: "poked above yesterday's high and closed back below it" };
      if (dn != null && b.c > ctx.prevLo) return { rule, dir: 1, j: i + 1, stop: dn - 0.1 * atr, target: null, exitS: S(11, 30), why: "poked below yesterday's low and closed back above it" };
    }
    return null;
  }
  // H4b
  if (!ctx.datr || !bars.length) return null;
  let k = -1; for (let i = 0; i < bars.length && bars[i]!.s < S(10); i++) k = i;
  if (k < 0 || bars[bars.length - 1]!.s < S(9, 55)) return null;
  const mv = bars[k]!.c - bars[0]!.o;
  if (Math.abs(mv) <= 0.5 * ctx.datr) return null;
  const d = mv > 0 ? 1 : -1;
  return { rule, dir: d, j: k + 1, stop: NaN, target: null, exitS: S(13, 30), why: `${d > 0 ? "up" : "down"} ${(Math.abs(mv) / ctx.datr).toFixed(2)}× a normal day's range since the 19:00 open`, datr: ctx.datr };
}

/** Fill a signal's stop when it depends on the entry price (H4b: 1x daily range from the entry). */
function stopFor(sig: Signal, entry: number): number { return Number.isNaN(sig.stop) ? entry - sig.dir * (sig.datr ?? 0) : sig.stop; }

export type DayTrade = { date: string; rule: RuleId; dir: 1 | -1; entry: number; stop: number; exit: number; exitT: number; r: number; netR: number; how: "stop" | "time" };
/** Same fill rules as the lab: next bar's open, gap-aware stop, stop first if a bar touches both, else close at the exit time. */
export function simulate(bars: Bar[], sig: Signal, symbol: string): DayTrade | null {
  const j = sig.j; if (j >= bars.length || bars[j]!.s >= sig.exitS) return null;
  const e = bars[j]!.o, stop = stopFor(sig, e), d = sig.dir;
  if (d * (e - stop) <= 0) return null;
  let out: { x: number; t: number; how: DayTrade["how"] } | null = null;
  for (let k = j; k < bars.length; k++) {
    const b = bars[k]!; if (b.s >= sig.exitS) break;
    if (k > j && d * (b.o - stop) <= 0) { out = { x: b.o, t: b.t, how: "stop" }; break; }
    if (d > 0 ? b.l <= stop : b.h >= stop) { out = { x: stop, t: b.t, how: "stop" }; break; }
    out = { x: b.c, t: b.t, how: "time" };
  }
  if (!out) return null;
  const risk = Math.abs(e - stop), g = d * (out.x - e), cost = roundTripPct(costsFor(symbol), true) * e;
  return { date: "", rule: sig.rule, dir: d, entry: e, stop, exit: out.x, exitT: out.t, r: g / risk, netR: (g - cost) / risk, how: out.how };
}

/** Per-day context from earlier days only. The daily range can come from hourly candles, which reach further back than 5-minute ones. */
function contexts(days: { date: string; bars: Bar[] }[], hourly?: Candle[]): Ctx[] {
  const hr = hourly ? sessions(hourly).filter((d) => d.bars.length >= 17).map((d) => { const [h, l] = hiLo(d.bars); return { date: d.date, r: h - l }; }) : null;
  const out: Ctx[] = []; const ranges: number[] = []; let prev: [number, number] | undefined;
  for (const d of days) {
    const rs = hr ? hr.filter((x) => x.date < d.date).map((x) => x.r) : ranges;
    out.push({ prevHi: prev?.[0], prevLo: prev?.[1], datr: rs.length >= 14 ? rs.slice(-14).reduce((a, x) => a + x, 0) / 14 : undefined });
    const ses = d.bars.filter((b) => b.s >= S(8, 20) && b.s < S(13, 30));
    prev = ses.length >= 30 ? hiLo(ses) as unknown as [number, number] : undefined;
    if (d.bars.length >= 200) { const [h, l] = hiLo(d.bars); ranges.push(h - l); }
  }
  return out;
}

/** Replay every rule over the candles (only finished days count). */
export function replay(c: Candle[], symbol: string, hourly?: Candle[]): Record<RuleId, DayTrade[]> {
  const days = sessions(c), ctx = contexts(days, hourly);
  const res = Object.fromEntries(RULES.map((r) => [r.id, [] as DayTrade[]])) as Record<RuleId, DayTrade[]>;
  days.forEach((d, i) => {
    if (i === days.length - 1) return; // today is shown live instead
    for (const r of RULES) { const sig = signalFor(r.id, d.bars, ctx[i]!); const t = sig && simulate(d.bars, sig, symbol); if (t) res[r.id].push({ ...t, date: d.date }); }
  });
  return res;
}

export type Today = { rule: RuleId; state: "wait" | "live" | "done" | "none"; text: string; dir?: 1 | -1; entry?: number; stop?: number; exitS?: number; trade?: DayTrade };
/** What each rule says right now, for the current trading day. */
export function today(c: Candle[], symbol: string, nowSec = Date.now() / 1000, hourly?: Candle[]): { date: string; rules: Today[]; nowS: number; closed: boolean } {
  const days = sessions(c), ctx = contexts(days, hourly);
  const nowNy = parts(nowSec, "America/New_York"); let nowS = (nowNy.min + 300) % 1440;
  const curDate = parts(nowSec + 300 * 60, "America/New_York").date;
  let i = days.findIndex((d) => d.date === curDate);
  if (!days.length) return { date: curDate, nowS, closed: true, rules: RULES.map((r) => ({ rule: r.id, state: "none", text: "No candles yet." })) };
  const closed = i < 0; // weekend or holiday: show the last trading day, finished
  if (closed) { i = days.length - 1; nowS = 1440; }
  const d = days[i]!, cx = ctx[i]!;
  const rules = RULES.map((r): Today => {
    const sig = signalFor(r.id, d.bars, cx);
    if (!sig) {
      const last = { C30x: S(6, 0), A2: S(8), D10x: S(11), H4b: S(10), H1: S(8) }[r.id]; // rough NY time the chance passes (London 11:00 is about 06:00 NY)
      return nowS < last ? { rule: r.id, state: "wait", text: `Waiting. ${r.id === "D10x" ? (cx.prevHi ? `Watching yesterday's high ${cx.prevHi.toPrecision(6)} and low ${cx.prevLo!.toPrecision(6)}.` : "Needs yesterday's New York session.") : r.id === "H4b" ? (cx.datr ? `At 10:00 New York it needs a move of ${(0.5 * cx.datr).toPrecision(4)} from the open.` : "Needs 14 days of history.") : "No break yet."}` }
        : { rule: r.id, state: "none", text: closed ? "No signal that day." : "No signal today." };
    }
    if (sig.j >= d.bars.length) {
      const e = d.bars[d.bars.length - 1]!.c, stop = stopFor(sig, e);
      return nowS < sig.exitS ? { rule: r.id, state: "live", text: `Signal now: ${sig.why}.`, dir: sig.dir, entry: e, stop, exitS: sig.exitS } : { rule: r.id, state: "none", text: "Signal came too late in the day." };
    }
    const t = simulate(d.bars, sig, symbol);
    if (!t) return { rule: r.id, state: "none", text: "Signal came too late in the day." };
    const open = t.how === "time" && nowS < sig.exitS;
    return open ? { rule: r.id, state: "live", text: `Signal ${sig.dir > 0 ? "buy" : "sell"} at ${t.entry.toPrecision(6)}: ${sig.why}. Still running.`, dir: sig.dir, entry: t.entry, stop: t.stop, exitS: sig.exitS, trade: t }
      : { rule: r.id, state: "done", text: `${closed ? "That day's" : "Today's"} ${sig.dir > 0 ? "buy" : "sell"} ${t.how === "stop" ? "was stopped out" : "closed at its time limit"}: ${t.netR >= 0 ? "+" : ""}${t.netR.toFixed(2)}R after costs.`, trade: t };
  });
  return { date: closed ? d.date : curDate, rules, nowS, closed };
}

/** NY clock string for a session minute. */
export const nyClock = (s: number) => { const m = (s + 1440 - 300) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
/** Hours from now until a session minute later today (for the practice trade's time limit). */
export const hoursUntil = (nowS: number, exitS: number) => Math.max(0.1, (exitS - nowS) / 60);
