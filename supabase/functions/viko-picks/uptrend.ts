// "Uptrend rule" (paper test, Dec 5 2026; lab/uptrend.ts is the tested version, lab/research/uptrend-2026-12-05.txt the result).
// Daily chart, long only: the last closed daily close is above EMA200, ATR(14) > 0. Geometry fixed in advance:
// stop = close - 2.95 x ATR, target 1 = close + 2.02 x risk, target 2 = close + 3.83 x risk (risk = 2.95 x ATR).
// Stocks, indices and funds only (no crypto, no forex "=X", no commodities "=F"). Pure code, shared with the edge functions
// (scripts/build-functions.sh copies this file next to groups.ts).
import { GROUPS } from "./groups.ts";

export type UBar = { t: number; o: number; h: number; l: number; c: number; v?: number };
export const UPTREND_NAME = "Uptrend rule";
export const STOP_ATR = 2.95, RR1 = 2.02, RR2 = 3.83;
/** Portfolio limits that made the test safe (without them the lab drawdown reached 27-34%). */
export const UPTREND_MAX_OPEN = 5, UPTREND_MAX_PER_GROUP = 2;
/** The lab only judged bars from index 220 on (EMA200 warm-up). */
export const MIN_BARS = 221;

export type UptrendSetup = { dir: "long"; stop: number; target1: number; target2: number; name: string; atr: number; ema200: number; close: number; signalT: number };

/** Markets the rule trades: Yahoo stocks, indices and funds. Not crypto, not forex (=X), not commodities (=F). */
export function uptrendMarket(symbol: string): boolean {
  if (!symbol.startsWith("yahoo:")) return false;
  const raw = symbol.slice(6);
  return !raw.endsWith("=X") && !raw.endsWith("=F");
}

/** EMA seeded at the first close, k = 2/201, over the whole series (as lab/uptrend.ts). */
export function ema200Series(c: UBar[]): number[] {
  const k = 2 / 201; let e = 0; const out: number[] = [];
  c.forEach((b, i) => { e = i ? b.c * k + e * (1 - k) : b.c; out.push(e); });
  return out;
}
/** Wilder ATR(14): the first 14 bars are a running average of the true range, then Wilder smoothing (as lab/uptrend.ts). */
export function atr14Series(c: UBar[]): number[] {
  let a = 0; const out: number[] = [];
  c.forEach((b, i) => {
    const tr = i ? Math.max(b.h - b.l, Math.abs(b.h - c[i - 1].c), Math.abs(b.l - c[i - 1].c)) : b.h - b.l;
    a = i < 14 ? (a * i + tr) / (i + 1) : (a * 13 + tr) / 14;
    out.push(a);
  });
  return out;
}

/** Drops the last candle when it is still today's (it may be forming); the rule judges closed daily candles only. */
export function lastClosed<T extends { t: number }>(c: T[], nowSec: number): T[] {
  const D = 86400;
  return c.length && Math.floor(c[c.length - 1].t / D) >= Math.floor(nowSec / D) ? c.slice(0, -1) : c;
}

/** The setup on the last candle of `c` (pass closed candles only), or null: no signal, too little history, or a market the rule doesn't trade. */
export function uptrendSetup(c: UBar[], symbol: string): UptrendSetup | null {
  if (!uptrendMarket(symbol) || c.length < MIN_BARS) return null;
  const i = c.length - 1, ema = ema200Series(c)[i], atr = atr14Series(c)[i], close = c[i].c;
  if (![close, ema, atr].every(Number.isFinite) || !(close > ema) || !(atr > 0)) return null;
  const risk = STOP_ATR * atr;
  return { dir: "long", stop: close - risk, target1: close + RR1 * risk, target2: close + RR2 * risk, name: UPTREND_NAME, atr, ema200: ema, close, signalT: c[i].t };
}

/** Market group for the "at most 2 per group" limit; unknown symbols fall back to the market name, then the symbol itself. */
export function marketGroup(symbol: string, market?: string | null): string {
  return GROUPS[symbol] ?? (market || symbol);
}
