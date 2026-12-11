// Day-trading lab costs (pre-reg daytrading-prereg-2026-12-11.md). Per SIDE, in price units. Kept out of app/src/engine/costs.ts on purpose.
export const TICK: Record<string, number> = { xauusd: 0.10, xagusd: 0.005, coppercmdusd: 0.0005, lightcmdusd: 0.01, gascmdusd: 0.001 };
export const MULT: Record<string, number> = { xauusd: 100, xagusd: 5000, coppercmdusd: 25000, lightcmdusd: 1000, gascmdusd: 10000 };
export const FUT_FEE_USD = 2.35; // IBKR $0.85 + about $1.50 exchange fee per contract per side (pre-reg estimate)
export type SpreadFile = { byHourUtc?: (number | null)[]; all?: number | null } | null | undefined;

/** Fractional spread (ask-bid)/mid for the UTC hour of the fill; falls back to "all", then to 0 (never silently cheaper than measured when data exists). */
export function spreadAt(sp: SpreadFile, utcMs: number): number {
  const h = new Date(utcMs).getUTCHours();
  const v = sp?.byHourUtc?.[h];
  if (typeof v === "number" && v >= 0) return v;
  return typeof sp?.all === "number" && sp.all >= 0 ? sp.all : 0;
}
/** CFD per side: half the measured spread at the fill hour x price + 1 tick slippage. */
export function cfdSide(inst: string, sp: SpreadFile, price: number, utcMs: number): number { return 0.5 * spreadAt(sp, utcMs) * price + TICK[inst]; }
/** Futures per side: half a 1-tick spread + 1 tick slippage + $2.35 / contract multiplier (in price units). */
export function futSide(inst: string): number { return 0.5 * TICK[inst] + TICK[inst] + FUT_FEE_USD / MULT[inst]; }
