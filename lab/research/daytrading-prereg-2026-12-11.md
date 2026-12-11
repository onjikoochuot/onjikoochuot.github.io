# Day Trading lab — pre-registration (Dec 11 2026, written BEFORE any result was seen)

Fresh thesis (not Elliott Wave, not a Daily Money re-run). Owner brief: gold, silver, copper, WTI crude, natural gas; 5m / 15m / 30m / 1h; flat by the session close. Nothing in the live app changes.

## Data (Step 0 audit)
Dukascopy CFD bid prices, 5-minute bars 2013-01-01 .. 2026-12-10 (~167 months), stored outside the repo in `Documents/viko-dm-data/daytrade/<inst>/m5.csv.gz` (fetcher `_tool/dt-fetch.mjs`, copy of `lab/dm-fetch.mjs` with `M5_FROM`). 15m / 30m / 1h are resampled from 5m; a bar is used only after it closes.
Instruments: xauusd (gold), xagusd (silver), coppercmdusd (copper), lightcmdusd (WTI), gascmdusd (natural gas). ~3,600 weekdays each; missing weekdays are exchange holidays (crude also lacks 64 days in 2013).
These are CFD prices that track the front futures, not CME futures: results are a proxy. Real futures data (FirstRate ~$299 one-time, Databento pay-as-you-go) is the upgrade path if anything passes.

## Session (all times US Eastern, DST-aware)
Metals (gold, silver, copper): 08:20–13:30 ET. Energy (crude, gas): 09:00–14:30 ET (the old pit hours = main US liquidity). Every position is closed at the last bar that ends at or before the session close. No position is carried overnight.

## Entries (9 base entry rules)
- H1a/b/c Opening range breakout: range = high/low of the first 15 / 30 / 60 minutes of the session. First close beyond the range after it is complete -> enter in that direction at the next bar's open. Stop = other side of the range. One trade per day.
- H2 Early direction: at session open + 60 min, if |close − session open| ≥ 0.25 × ADR(14 sessions), enter in that direction at the next bar's open; stop = 1 × ADR(14) away; exit at the session close only.
- H3 Prior-day break: first close above the prior session's high (long) or below its low (short), skipped when the prior session was an inside day. Stop = the prior session's midpoint. One trade per day.
- H4a/b Trend pullback: close above EMA200 and the bar's low touched EMA9 (a) / EMA20 (b) and closed back above it -> long next open; stop = that bar's low − 0.1 × ATR14. Mirror for shorts.
- H5 Mean reversion: a bar closes outside Bollinger(20, 2.0) with RSI14 < 20 (long setup) / > 80 (short setup); entry only when a later bar (within 3 bars) breaks the reversal bar's high (long) / low (short), filled at that break level or the bar's open if it gaps past. Stop = the reversal bar's low / high.
- H6 20-bar channel breakout: close above the prior 20-bar high (long) / below the 20-bar low (short); stop = the opposite 10-bar extreme.
Entries only inside the session; no entry in the last 30 minutes; at most one open position per market.

## Exits (4, each paired with every entry except H2)
E1 target 1.5R, E2 target 2R, E3 trailing stop 2 × ATR14 from the best price (only ever tightens), E4 none (stop or session close). All exits also end at the session close.
Base variants: 8 entries × 4 exits + H2 = 33 per timeframe; × 4 timeframes = 132 variants. Every variant is counted, kept or dropped.

## Costs (per side, every test, and again at 2×)
CFD model (primary): half the measured Dukascopy spread for that UTC hour (spread.json) + slippage of 1 futures tick (gold 0.10, silver 0.005, copper 0.0005, crude 0.01, gas 0.001).
Futures model: half a 1-tick spread + 1 tick slippage + $2.35 per contract commission+fees (IBKR $0.85 + about $1.50 exchange fee, estimate) on GC/SI/HG/CL/NG contract sizes.
Stops are gap-aware (a bar that opens beyond the stop fills at its open).

## Evidence bar (CLAUDE.md, unchanged)
Per market, time-ordered 70/30 split. A variant passes only if, pooled across the 5 markets: ≥ 100 trades in each half, average R after costs > 0 in both halves, t ≥ 2 and month-cluster t ≥ 2 in both halves, positive in at least 4 of 5 markets, and still positive at 2× costs. With 132 variants, about 3 would pass t ≥ 2 by luck, so any pass also needs the Monte Carlo audit (lab/audit.py) and the add-on filters are tried ONLY on passing or near-passing bases (both halves positive after costs).
Reported: trades, win %, avg R both halves, t, trades per week per market.
