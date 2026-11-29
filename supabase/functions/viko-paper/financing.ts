// Overnight financing (swap) on leveraged / CFD positions, and which markets it pushes out of the tested edge.
// Rates are NOT assumed: they come from your own MT5 broker's symbol specifications (viko-auto /financing reads swapMode and
// swapLong for each market and converts them here). Until that has run, no market is charged or excluded.
// Units per swap mode follow MQL5 ENUM_SYMBOL_SWAP_MODE (https://www.mql5.com/en/docs/constants/environment_state/marketinfoconstants)
// and MetaApi's symbol specification (https://metaapi.cloud/docs/client/models/metatraderSymbolSpecification/).

/** Per edge market, from lab sprint 5 (Nov 29 2026, live-like replay of today's rule): trades, median calendar days held, median stop as a share of price. */
export const FIN_BASIS: Record<string, { n: number; holdDays: number; stopPct: number }> = {
  "yahoo:AAPL": { n: 29, holdDays: 56, stopPct: 0.0723 },
  "yahoo:ADBE": { n: 25, holdDays: 31, stopPct: 0.0594 },
  "yahoo:AMD": { n: 23, holdDays: 27, stopPct: 0.1237 },
  "yahoo:AMZN": { n: 36, holdDays: 58, stopPct: 0.0717 },
  "yahoo:AVGO": { n: 25, holdDays: 59, stopPct: 0.0746 },
  "yahoo:BAC": { n: 29, holdDays: 39, stopPct: 0.0671 },
  "yahoo:BZ=F": { n: 20, holdDays: 34, stopPct: 0.0666 },
  "yahoo:CL=F": { n: 19, holdDays: 35, stopPct: 0.0745 },
  "yahoo:COST": { n: 30, holdDays: 59, stopPct: 0.0546 },
  "yahoo:CRM": { n: 30, holdDays: 37, stopPct: 0.0756 },
  "yahoo:GC=F": { n: 19, holdDays: 41, stopPct: 0.0426 },
  "yahoo:GOOGL": { n: 30, holdDays: 38, stopPct: 0.0585 },
  "yahoo:HD": { n: 26, holdDays: 63, stopPct: 0.0588 },
  "yahoo:HG=F": { n: 23, holdDays: 16, stopPct: 0.0406 },
  "yahoo:JNJ": { n: 25, holdDays: 43, stopPct: 0.0417 },
  "yahoo:JPM": { n: 30, holdDays: 64, stopPct: 0.0533 },
  "yahoo:KC=F": { n: 20, holdDays: 58, stopPct: 0.0949 },
  "yahoo:KO": { n: 21, holdDays: 61, stopPct: 0.051 },
  "yahoo:LLY": { n: 24, holdDays: 51, stopPct: 0.0554 },
  "yahoo:META": { n: 33, holdDays: 45, stopPct: 0.0768 },
  "yahoo:MSFT": { n: 32, holdDays: 50, stopPct: 0.0531 },
  "yahoo:NFLX": { n: 29, holdDays: 45, stopPct: 0.0817 },
  "yahoo:NG=F": { n: 22, holdDays: 42, stopPct: 0.1297 },
  "yahoo:NVDA": { n: 29, holdDays: 39, stopPct: 0.0877 },
  "yahoo:ORCL": { n: 28, holdDays: 43, stopPct: 0.0495 },
  "yahoo:PA=F": { n: 22, holdDays: 43.4, stopPct: 0.0602 },
  "yahoo:PEP": { n: 29, holdDays: 42, stopPct: 0.0444 },
  "yahoo:PG": { n: 19, holdDays: 52, stopPct: 0.0402 },
  "yahoo:PL=F": { n: 22, holdDays: 22, stopPct: 0.0482 },
  "yahoo:SI=F": { n: 24, holdDays: 35, stopPct: 0.0594 },
  "yahoo:TSLA": { n: 28, holdDays: 47, stopPct: 0.1302 },
  "yahoo:UNH": { n: 27, holdDays: 52, stopPct: 0.0592 },
  "yahoo:V": { n: 33, holdDays: 51, stopPct: 0.0562 },
  "yahoo:WMT": { n: 28, holdDays: 48, stopPct: 0.0521 },
  "yahoo:XOM": { n: 17, holdDays: 62, stopPct: 0.0571 },
  "yahoo:ZC=F": { n: 19, holdDays: 55, stopPct: 0.0551 },
  "yahoo:ZW=F": { n: 15, holdDays: 38, stopPct: 0.0721 },
  "yahoo:^DJI": { n: 35, holdDays: 42, stopPct: 0.0298 },
  "yahoo:^FTSE": { n: 27, holdDays: 40, stopPct: 0.0279 },
  "yahoo:^GDAXI": { n: 26, holdDays: 63, stopPct: 0.0404 },
  "yahoo:^GSPC": { n: 35, holdDays: 48, stopPct: 0.0318 },
  "yahoo:^HSI": { n: 22, holdDays: 34, stopPct: 0.0344 },
  "yahoo:^N225": { n: 31, holdDays: 29, stopPct: 0.0397 },
  "yahoo:^NDX": { n: 29, holdDays: 47, stopPct: 0.0431 },
  "yahoo:^NSEI": { n: 22, holdDays: 82, stopPct: 0.0458 },
  "yahoo:^RUT": { n: 30, holdDays: 49, stopPct: 0.0378 },
  "yahoo:^STOXX50E": { n: 32, holdDays: 32, stopPct: 0.0354 },
};
/** Defaults for scanned markets the lab hasn't replayed: the pooled medians of the sprint-5 baseline. */
export const FIN_DEFAULT = { holdDays: 42, stopPct: 0.0547 };
/** Average R per edge trade after costs (gap-aware, Nov 29 2026), by market type. Financing has to be paid out of this. */
export const TYPE_EDGE_R: Record<string, number> = { "stock/index": 0.212, commod: 0.353 };

export type SwapSpec = { swapMode?: string; swapLong?: number; point?: number; contractSize?: number; profitCurrency?: string; baseCurrency?: string; marginCurrency?: string };

/**
 * Annual financing cost of a LONG position as a share of the position (0.055 = you pay 5.5% a year; negative = you are paid).
 * null when the swap mode or currencies can't be converted reliably (treated as unknown, never as free).
 */
export function annualLongCost(spec: SwapSpec, price: number, depositCurrency = "USD"): number | null {
  const m = String(spec.swapMode ?? "").replace(/^SYMBOL_/, ""), v = Number(spec.swapLong ?? 0);
  if (m === "SWAP_MODE_DISABLED") return 0;
  if (!Number.isFinite(v)) return null;
  if (v === 0) return 0;
  if (!(price > 0)) return null;
  let perNight = NaN; // share of the position charged (negative) or paid per night
  if (m === "SWAP_MODE_POINTS" || m === "SWAP_MODE_REOPEN_CURRENT" || m === "SWAP_MODE_REOPEN_BID") perNight = (v * Number(spec.point)) / price;
  else if (m === "SWAP_MODE_INTEREST_CURRENT" || m === "SWAP_MODE_INTEREST_OPEN") perNight = v / 100 / 360; // annual %, 360-day bank year
  else {
    const cur = m === "SWAP_MODE_CURRENCY_DEPOSIT" ? depositCurrency : m === "SWAP_MODE_CURRENCY_MARGIN" ? spec.marginCurrency : m === "SWAP_MODE_CURRENCY_SYMBOL" ? spec.baseCurrency : undefined;
    if (cur && cur === spec.profitCurrency && Number(spec.contractSize) > 0) perNight = v / (Number(spec.contractSize) * price); // money per lot per night
  }
  if (!Number.isFinite(perNight)) return null;
  return -perNight * 365; // charged every calendar night (the triple-swap day covers weekends)
}

/** Expected R per edge trade on this market after its own financing over its typical hold, using the market type's tested edge. */
export function netAfterFinancing(symbol: string, kind: string, annual: number): number {
  const b = FIN_BASIS[symbol] ?? FIN_DEFAULT;
  return (TYPE_EDGE_R[kind] ?? TYPE_EDGE_R["stock/index"]!) - (annual * b.holdDays) / 365 / b.stopPct;
}

/** Markets whose expected edge is gone once your broker's financing is paid: excluded from approval (not just footnoted). */
export function financingExclusions(rates: Record<string, number | null>, kindOf: (s: string) => string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [sym, annual] of Object.entries(rates)) {
    if (annual == null || !(annual > 0)) continue;
    const net = netAfterFinancing(sym, kindOf(sym), annual), b = FIN_BASIS[sym] ?? FIN_DEFAULT;
    if (net <= 0) out[sym] = `Your broker charges about ${(annual * 100).toFixed(1)}% a year to hold this overnight. Over a typical ${Math.round(b.holdDays)}-day hold that costs more than the tested edge earns (about ${net.toFixed(2)}R left per trade), so it is excluded.`;
  }
  return out;
}
