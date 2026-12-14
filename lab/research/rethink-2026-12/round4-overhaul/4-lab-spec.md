# Viko Edge Finder: lab specification (v1, 2026-12-14)

Research and design only. No repo file was changed. Tags: VERIFIED = read on a page or repo file this session; UNVERIFIED = needs a check before coding; ESTIMATE = my arithmetic or guess, to be replaced by a measured number in Phase 0. Inputs: `/home/claude/research3/05-lab-code-audit.md`, `04-honest-stats-recipe.md`, `13-data-sources.md`, `lab/research/rethink-2026-12/round3-practice/5-shortterm-fx-ecn.md`, and the repo files `lab/lib.ts`, `dtlab.ts`, `dtcosts.ts`, `dm-fetch.mjs`, `audit.py`, `permtest.py`, `pbo.py`, `app/src/engine/costs.ts`, `.github/workflows/lab.yml`.

## 0. Purpose and design principles

The Edge Finder answers one question per candidate strategy: "After realistic costs, with entries a trader could really get, is the average trade better than a random entry with the same exits, by an amount that survives multiple-testing correction, and do its paper-trading results track the backtest?" It tests holding periods from minutes to days on FX majors, gold, indices, oil and crypto.

Rules that follow from the audits (each one is enforced by code, not by discipline):

1. **A signal on bar i fills no earlier than the open (ask for buys, bid for sells) of bar i+1.** The simulator, not the strategy, decides fills. A strategy cannot return a price.
2. **Every result carries its control.** A strategy report cannot be produced without the random-entry result (same exits, same costs, same dates) and the do-nothing result.
3. **Every comparison is logged to one global ledger automatically.** The statistics layer refuses to run on a strategy that has no ledger row, and reads N from the ledger.
4. **One calendar cut, frozen in a config file.** No per-market 70/30 by trade count.
5. **Stored, hashed data.** Every run records the SHA-256 of every file it read. Runs are reproducible.
6. **Costs come from a table, not constants in code.** Stress multipliers 1x and 2x are always both reported.
7. **Nothing in the lab changes the live app.** The lab outputs a report and a "candidate card"; the owner decides.

## 1. Data layer

### 1.1 Sources per market

| Market | Source | Granularity stored | Notes |
|---|---|---|---|
| FX majors and crosses (EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, USDCHF, NZDUSD, EURJPY, GBPJPY, EURGBP) | Dukascopy, `datafeed.dukascopy.com` candle files via `dukascopy-node` | M1 bid OHLC and M1 ask OHLC, 2013-01 to present | The repo already uses this (VERIFIED: `lab/dm-fetch.mjs`, MIT client, `getHistoricalRates`, `priceType` bid/ask, batching and retry options). The MIT licence covers the client only; Dukascopy's data terms were not read (UNVERIFIED). |
| Gold, silver (XAUUSD, XAGUSD) | Dukascopy | same | Existing lab used Dukascopy 5m for these (VERIFIED: dtlab results header). |
| Oil, gas, copper (lightcmdusd, gascmdusd, coppercmdusd) | Dukascopy CFD feed | same | Dukascopy CFD series are rolled by Dukascopy; record the roll behaviour in the metadata file (UNVERIFIED how they roll). Flag any M1 gap larger than 5x ATR(M1,100) on the roll weekday. |
| Index CFDs (usa500idxusd, usatechidxusd, deuidxeur, gbridxgbp, jpnidxjpy) | Dukascopy | same | Already in the `KIND` map of `dmlab.ts`. Index sessions are not 24h; the calendar file marks them. |
| Crypto (BTCUSDT, ETHUSDT, SOLUSDT, plus 2 more) | Binance public archive `data.binance.vision`, spot klines 1m | M1 OHLCV mid-style trade prices, 2019 or listing date to present | VERIFIED: all intervals incl. 1m, daily or monthly zips, a `.CHECKSUM` file for each zip (https://github.com/binance/binance-public-data). No bid/ask data exists there, so crypto spread is a modelled table (section 2). Funding for perps: Binance futures funding history endpoint (UNVERIFIED: not in that README; check before use). |
| Daily history for long-horizon (days to weeks) tests, and for ETF/stock sanity checks | Yahoo v8 chart, **adjusted** (`adjclose` ratio applied to O/H/L/C), stored | 1d | Only for the "days" horizon and for cross-checks. The corporate-action audit from `13-data-sources.md` idea 1 runs first: flag any move above 35%. Futures `=F` series are not used for any verdict until the roll test is done. Yahoo is personal-use and rate-limited (VERIFIED in `13-data-sources.md`). |
| Economic calendar (news blackout) | A static, hand-checked list of high-impact US events (NFP, CPI, FOMC, plus ECB and BoE rates), 2013 to present, built from public central-bank and BLS calendars | `events.csv` | The repo has `lab/dm-events.json`; inspect and reuse it before building a new one. |

Why M1 for everything: it lets the simulator resolve stop and target order inside a 5m, 15m or 1h bar (section 3.4). Signals are generated on resampled bars (M5, M15, M30, H1, H4, D1), built from M1 only from fully closed bars.

### 1.2 Storage layout and limits

Facts used (VERIFIED, docs.github.com): job time limit 6 hours; matrix up to 256 jobs per run; cache 10 GB per repository, entries unused for 7 days are evicted, oldest-accessed first; a run can restore caches only from its own branch or the default branch; release assets under 2 GiB each, up to 1,000 assets per release, no stated total limit; free plan 20 concurrent jobs.

Design:

- **Master store:** a **private** GitHub repository `viko-data`, one release `data-v1`, one asset per (instrument, year): `eurusd_2019.parquet.zst`-style files plus `MANIFEST.json` (file name, rows, first and last timestamp, SHA-256, source, fetch date). Public repos must not hold this data (the existing rule in `dm-fetch.mjs`: data stays out of the public repo). The lab workflow downloads assets with a fine-scoped token stored in Actions secrets. This keeps the 10 GB cache free for hot data.
- **Row format (columns, int32 where possible):** `t_min` (minutes since 2000-01-01 UTC), bid `o,h,l,c`, `ask_o,ask_h,ask_l,ask_c` stored as integer ticks offset from the bid (so ask = bid + spread_ticks, which compresses well), volume. Parquet with zstd level 9 and delta encoding on time.
- **Size ESTIMATE:** FX is about 7,200 M1 rows per week, so about 5.2 million rows per instrument over 13.9 years. At roughly 6 to 8 bytes per row after compression, 30 to 40 MB per instrument. For about 30 instruments that is 1 to 1.2 GB in total (ESTIMATE; Phase 0 measures it and stops if it exceeds 3 GB). That fits a release.
- **Hot cache:** after the first download, each lab job builds derived M5 and H1 parquet and caches them with `actions/cache` keyed on `MANIFEST.json` hash, branch `main`. About 150 MB total (ESTIMATE), well inside 10 GB. M1 is downloaded only by jobs that need intrabar resolution (all of them, for the instruments in their matrix slice), about 40 MB each.
- **Initial fetch job:** `fetch.yml`, matrix over instruments (max 40 jobs), each job at most 6 hours. Request volume ESTIMATE: one candle file per day per side, so 5,000 days x 2 sides = 10,000 requests per instrument; at the repo's current pacing (batchSize 15, 300 ms pause) about 30 to 90 minutes per instrument. Risk to check on day one: `dukascopy-node` documents 403 handling and says some downloads may need Chromium (VERIFIED in its README, stored copy 2026-11-18). If GitHub's IP ranges are blocked, run `fetch` locally on the owner's machine and upload assets with `gh release upload`. This is the main data risk; Phase 0 acceptance test covers it.
- **Incremental update:** a weekly job fetches only new days, appends, rewrites the current-year asset and the manifest. Old assets are immutable (hash checked), so past results never move.

### 1.3 Data-quality checks (a `dq.ts` gate that must pass before any backtest)

Each check writes a pass/fail line per instrument into `dq-report.json`; any failure blocks that instrument.

1. Monotonic unique timestamps; no duplicates; all prices > 0 (index and oil can be zero or negative only if flagged, as CL on 2020-04-20; the lab must keep negative prices for futures, unlike `v > 0` in `run.ts`, or exclude the day explicitly and record it).
2. OHLC consistency: `l <= min(o,c)`, `h >= max(o,c)`, ask >= bid on every row (rows violating it are dropped and counted; more than 0.1% dropped fails the instrument).
3. Gap census: weekday M1 gaps longer than 10 minutes outside the calendar's closed windows are listed. More than 0.5% of expected bars missing fails.
4. Spike test: any M1 bar whose range exceeds 15x the rolling median M1 range of the prior 500 bars is listed for review; spikes in the stored file are kept but flagged, and any trade whose entry, stop or target bar is flagged is reported separately.
5. Timezone and DST: all times stored UTC. Sessions are derived with `Intl` (as in `dtlab.ts`), never hand offsets.
6. Daily cross-check: build UTC-day closes from M1 and compare with Yahoo daily for EURUSD, GBPUSD, XAUUSD (median and 99th percentile difference in basis points; threshold agreed before the run: flag if a day differs by more than 0.5%).
7. Spread sanity: the median spread by hour must be within a pre-set band per instrument (for example EURUSD 0.05 to 1.5 pips); outside the band means a unit or scale error.
8. Manifest hash match on every download; the report prints the manifest hash.

## 2. Cost layer

All costs live in `lab/v2/costs.json`, one record per (instrument, broker profile), loaded by a typed `CostModel`. Nothing in `app/src/engine/costs.ts` is used by the new lab (its 0.01% FX fee plus 0.01% slippage is about 4 times too harsh for ECN FX, per the round 3 file: 4.0 bp round trip against 0.8 to 1.4 pips for ECN, so 1.0 to 1.3 bp).

Per fill the model computes: `price = side price (bid or ask from the stored row) + slippage`, then `commission` and, per night held, `swap`.

| Component | How it is modelled |
|---|---|
| Spread | Not a constant: the stored bid and ask M1 data give the real spread at the fill minute. Fills use the bid for sells and the ask for buys. Stops that are triggered by bid (longs) or ask (shorts) follow the same rule. Where ask history is missing or invalid, use the median spread by UTC hour (and weekday for the rollover hour) computed on the training period only. |
| Rollover and news spread | Between 21:55 and 22:15 UTC (and the same window in local-DST terms, handled by session code) no entry is allowed (blackout), and stops that trigger inside it fill at the stored ask or bid plus the widened spread. |
| Commission | Per broker profile, in account currency per lot per side, converted to price units and then to R. Defaults (VERIFIED as published in `5-shortterm-fx-ecn.md`, broker self-published figures, not measured): FX raw 3.50 USD per lot per side (7 USD round turn, 0.7 pip on EURUSD); gold 3.50 USD per side per lot of 100 oz (the figure conflicts with another source claiming 0 on commodities; the profile stores both and the report runs both). Indices: spread only, unless the profile states otherwise. Crypto CFD on prop platforms: spread only; crypto on an exchange: taker fee 0.04 to 0.10% per side (profile value; UNVERIFIED which). |
| Slippage | Market and stop orders only. Default 0.1 pip FX majors, 0.10 USD gold, 1 tick for indices and oil (the `TICK` table in `dtcosts.ts` is the starting point for commodities). Plus a volatility term: when the M1 bar of the fill has a range above 3x its rolling median, slippage is doubled. Limit orders at a target fill only if price trades through the level by at least 1 tick (touch is not a fill); this removes the optimism flagged in finding 8e of the audit. |
| Swap (financing) | Charged for each rollover (22:00 UTC, triple on Wednesday for FX per convention; the profile holds the weekday rule) a position is open, from a table of long and short swap per instrument in price points per lot per night, loaded from the broker's published specification. Where a broker value is missing, use the policy rate differential for FX and 5.5% per year plus 0.5% for index CFDs and gold on longs, 0 credit on shorts (conservative: never assume a swap credit unless the profile states it). Crypto perps: funding rate series. |
| Stress | `stress` is a multiplier on spread, slippage and commission (1x, 2x). Swap stress is separate: 1x and 2x. Every report prints both. A result that needs less than the 2x column to be positive is labelled "fragile". |
| Broker profiles | `ecn_pepperstone`, `ecn_icmarkets`, `cfd_wide_spread` (wider spreads, fee-free; a pessimistic stress profile), each as a JSON profile. The primary verdict uses the **worst** profile that the owner could realistically use, not the best. |

## 3. Simulator rules

### 3.1 Core loop

Event-driven on M1, signals on a coarser bar. For each (strategy, instrument, timeframe): `signals = strategy.signals(ctx)` where `ctx` exposes only closed bars up to and including bar i. The simulator then walks forward.

### 3.2 Fills

- Signal on the close of bar i (any timeframe). The order becomes live at the first M1 bar after bar i closes. **Market entry fills at that M1 bar's open (ask for buys, bid for sells) plus slippage.** For `entry: "limit"` or `"stop"` orders, the strategy gives a level and an expiry; fill rules in 2 apply (through-trade by 1 tick for limits; stop-entries fill at the level, or at the open if it gapped through, plus slippage).
- Size is expressed in R (risk units), not lots: `risk = |entry_fill - stop|`. A trade whose `risk` is below 3x the median spread at that hour, or below the minimum tick, is rejected and counted in `rejected_small_risk`. This prevents the "tiny stop" artefact where cost over R is huge or the R number is meaningless.
- If the fill price is already beyond the target, or on the wrong side of the stop, the trade is skipped and counted (the old lab dropped none).

### 3.3 Exits

- Stop and target are OCO. If one M1 bar touches both, the stop wins (conservative, same as `lib.ts`).
- **Gap-aware stop fills:** if an M1 bar opens beyond the stop, the fill is the open (bid for longs), plus slippage; weekend and session-gap fills therefore show up as a loss larger than 1R, never capped.
- Trailing and break-even rules are applied only after an M1 bar closes and take effect from the next M1 bar (no same-bar use).
- Time stop: maximum bars held, or a flat-by time (session close, Friday 20:00 UTC default).
- Exit types allowed per trade: fixed R-multiple target, ATR trail, structure stop, time exit. Partial exits are supported (list of `{atR, fraction}`) but each additional exit rule counts as a trial in the ledger (section 5.4).

### 3.4 Intrabar resolution

Signals can be on M5 to D1, but position management always steps through M1, so a 1h bar that contains both the stop and the target is resolved by which was touched first on M1. If M1 is missing for a stretch, the simulator falls back to the stop-first rule and counts the trade as `ambiguous`; more than 2% ambiguous trades in a result adds a warning.

### 3.5 Session, weekend and news rules (applied by the simulator, strategies cannot override)

- **Weekend and holiday gaps:** the default is flat before Friday 21:00 UTC (FX, metals, oil) and before index session close. A strategy can opt in to "hold over weekend" (it must declare `holdsWeekend: true`) and is then charged the weekend swap and its gap stops are filled at the open.
- **Session windows:** a strategy declares the UTC hours in which it may enter. The default blocks entries 22:00 to 23:00 UTC (rollover), the last 30 minutes before the flat time, and the first 2 minutes of each index session.
- **News blackout:** no new entry from 15 minutes before to 15 minutes after a listed high-impact event; open positions are not closed automatically (that is the realistic default), but a flag `news_exposed` on the trade lets the report show results with and without news-exposed trades.
- **One open position per instrument and strategy variant** (same as now). A global limit on simultaneous positions is applied by the portfolio layer shared by backtest and paper (section 6), not in the per-trade sim.

### 3.6 Output record per trade

`{variant_id, inst, tf, dir, signal_t, entry_t, exit_t, entry, exit, stop, risk, how, r_gross, r_net_1x, r_net_2x, spread_cost_r, commission_r, slip_r, swap_r, news_exposed, ambiguous, session, hold_min}` into Parquet or gzip JSONL. R values are rounded to 1e-5, not 1e-4.

## 4. Mandatory controls

Both controls run for **every** variant automatically, with the same simulator, costs, session rules, and calendar cut. The report refuses to print a verdict without them.

### 4.1 Random-entry baseline (same exits)

- For every real trade, draw K = 200 pseudo-entries on the same instrument and timeframe, with the same direction, from bars that (a) pass the same session and news filters, (b) meet the same trend condition when the strategy has one (for example, close above the same EMA) but fail or ignore the strategy's specific trigger, and (c) are not within an open position of that instrument. The stop distance is the real trade's stop in ATR units and the exit policy and costs are identical. Draw dates from two pools and report both: matched pool (within +/-60 trading days of the real trade) and unmatched pool (all eligible days).
- Statistic: `excess_R = mean(real R) - mean over draws of mean(R)`, with a p-value `(count_baseline_means >= real + 1) / (K + 1)` and the clustered bootstrap CI of section 5.
- Why: the audit found that the wave rule earned +0.234R and random uptrend entries earned +0.232R with the same exits (finding 1). This control would have caught that on day one.

### 4.2 Do-nothing and buy-and-hold references

- **Buy-and-hold** of the same instrument over the same trades' windows: the R-equivalent drift per hour held, so the report can show `alpha_R = trade R - drift R`. For short-direction strategies the sign flips (short-and-hold).
- **Do-nothing** is the zero line, but the report also states the cost of "always in, flip on signal" with the same costs, so that high-turnover rules are compared with a trivial rule that pays the same spread.
- **Time-of-day control:** a random-time entry within the same UTC hour as each real trade (this tests whether the "edge" is just the hour's drift, which is the most common false finding in intraday FX and gold).

A candidate passes the control gate only if `excess_R > 0` against matched and unmatched pools on both halves (section 5.6) with the clustered t of the excess at least 2 in each half.

## 5. Statistics

All statistics code is Python 3 in `lab/v2/stats/`, one module, one entry point `honest(trades_df, ledger_df, controls_df)`. Formulas are from `04-honest-stats-recipe.md` (marks there: DSR expected-max recipe VERIFIED; clustered-t and stationary-bootstrap forms UNVERIFIED at primary level but standard). Library `arch` provides `optimal_block_length` and `SPA` (VERIFIED interface in that file); unit-test against it.

### 5.1 Clustered t

Cluster by calendar week of entry across all instruments of the run (and also by calendar day for intraday, reported as a second line). `t = Rbar / sqrt(G/(G-1) * sum_g s_g^2 / n^2)` with G-1 degrees of freedom. Also report a two-way (week, instrument) check. A naive t is printed only in a column labelled "naive, do not use".

### 5.2 Block bootstrap

Stationary bootstrap by month (intraday strategies: by day, with blocks of the optimal length from `arch.bootstrap.optimal_block_length`), B = 10,000, on the aggregated period P&L series (sum of R per period, zeros for empty periods). Outputs: 5th and 95th percentile of mean R, one-sided p-value with `(hits+1)/(B+1)`. This replaces `permtest.py` (which had p = 0 and a sign-flip null that a long-only rule in a bull market passes automatically).

### 5.3 Sharpe, PSR, MinTRL, DSR

On the period series with `T_eff = T / design effect` (design effect from 5.1). DSR uses `SR0 = sqrt(V) * [(1-g) * Phi^-1(1-1/N) + g * Phi^-1(1-1/(N*e))]` with `N` the **effective number of trials** from the ledger and `V` the variance of Sharpe across ledger columns (period series, not per-trade subsets). Print DSR for N = ledger count, 2x, and 5x as a sensitivity row. Skew and raw kurtosis from the series.

### 5.4 Global trial ledger (the part that was missing)

- `lab/v2/ledger/ledger.jsonl` (append-only, in the repo) plus `ledger_series.parquet` (period P&L, one column per ledger row) on the `lab-data` branch.
- **Every** variant that is simulated writes a row before its result is read: `{id (hash of strategy file + parameters + instrument set + timeframe + exit + cost profile), family, date, n, mean R, series_ref}`. The row is written by the runner, not by the strategy author. Variants dropped by the owner are still rows.
- A parameter grid in the strategy file expands to one row per cell. A strategy's `manifest.trials` must equal the grid size or the runner aborts.
- Back-fill: import `lab/research/trials.jsonl` (444 rows) as `family: "legacy-daily"`, plus an explicit "unrecoverable trials" counter (the discovery search and the 132 pre-registered day-trading variants are known undercounts); N used in DSR is `ledger_rows + unrecoverable_counter` with the counter initialised from the audit's estimate (several hundred) and shown in every report.

### 5.5 Multiple-testing control across families

Families = (strategy family) x (market class). For each family, take the clustered-bootstrap p-values of its variants and apply Benjamini-Hochberg-Yekutieli at q = 5% across the **whole ledger** (hurdle `k/M * alpha / c(M)`), and Holm as a stricter second line. Add `arch.SPA` (benchmark = the random-entry mean series of 4.1, block size from the optimal block length, 5,000 reps) as the "best of the ledger beats random" test, and Romano-Wolf stepdown if time allows (Phase 5). A variant is **discovered** only if it is BHY-significant, DSR >= 0.95 at the honest N, and passes the control gate. Everything else is "no evidence".

### 5.6 Time splits

- **One calendar cut per run**, in `config.json` (`cut_date`, default: the first day of the newest 30% of the shortest-history instrument's calendar span, applied to all instruments), plus embargo of 5 trading days on each side for daytime holds and 20 for multi-day holds (purged: drop trades whose holding window crosses the cut).
- Each half needs at least 100 trades (CLAUDE.md rule) **and** at least 40 effective clusters (weeks); halves with fewer are reported "underpowered", not passed.
- **Walk-forward:** expanding windows with 12-month test blocks (intraday: 3-month test blocks), parameters frozen at the start of each block. The report prints the number of blocks with positive mean R and the stationary-bootstrap CI of the stitched out-of-sample series. A strategy with free parameters must report parameter stability (the chosen cell per block).
- **Holdout vault:** the final 12 months of data are excluded from every run until the owner runs `lab vault <variant_id>` once per candidate. Running it writes a ledger row; a candidate can be vaulted only once.

## 6. Paper hand-off and paper-vs-backtest tracking

Scope: backtesting plus paper trading of the same strategies. No real money, no firm rules, no payouts.

**One code path.** Each strategy file (section 7) is executed by the same `Engine` class in both modes. The only difference is the bar feed and the fill venue: `BacktestFeed` replays stored M1 bid/ask; `PaperFeed` appends new closed M1 bars (Dukascopy for FX/metals/indices/oil, Binance for crypto, fetched by a scheduled job every 5 to 15 minutes) and `PaperVenue` fills with the same `CostModel` and the same next-bar rules (bar i signal, fill at the next M1 open, ask/bid, slippage, swap, session and news rules). Paper does not use live quotes the backtest could not have had. A parity test replays the last 30 days through `PaperFeed` one bar at a time and requires trade-for-trade equality with the backtest of the same days (same entry time, price within 1e-9, same R).

**Hand-off.** `lab promote <variant_id>` is allowed only for a variant with verdict Discovered (section 5.5) and writes `paper/<id>.json`: strategy file hash, parameters (one grid cell), cost profile, markets, expected-performance block (see below), start date. Paper runs on the scheduled job; an owner confirmation is required to start or stop it (existing `Confirm` pattern). Nothing here touches live trading or the app's autopilot.

**Expectation block frozen at promotion** (from the out-of-sample and walk-forward series only): mean R and bootstrap 5/50/95 percentiles, trades per week, win rate, median hold, average spread, slippage and swap in R, 1x and 2x cost variants, and the block-bootstrap distribution of cumulative R over the first 50, 100, 250 trades.

**Paper-vs-backtest tracking report** (updated daily, one card per promoted variant):
1. Trade count vs expected frequency (Poisson interval); missed signals (signal in backtest replay, none in paper) must be zero or explained.
2. Cumulative R of paper against the frozen 5/50/95 fan; flag when outside the 5-95 band for more than 20 trades.
3. Fill quality: paper entry price, spread and slippage in R against the cost model's expectation per trade; a CUSUM on cost-in-R, alarm calibrated to 5% false alarms per year. Gate 1: at 60 trades, cost within 1.5x the model.
4. Replay check: re-run the backtest engine on the same period with the data actually seen by paper; the differences list data errors, late bars or bugs. Target: identical trades.
5. Clustered t of paper mean R (weekly clusters) and MinTRL, shown as "not enough trades yet" until the 5.1 conditions are met. Paper is a bug and drift test, not proof: no edge claim from fewer than about 250 trades.
6. Regime comparison: paper period's volatility tercile and session mix vs backtest, so a bad stretch can be read against its regime.
7. A "decay" verdict uses the CUSUM disaster stop only (as in `04-honest-stats-recipe.md` c4); it recommends stopping, never stops automatically.


## 7. Strategy plug-in interface

One small TypeScript file per candidate in `lab/v2/strategies/<id>.ts`, default export `Strategy`:

```
export interface Strategy {
  id: string;                    // unique, stable; hashed into the ledger id
  family: string;                // e.g. "orb", "meanrev", "trend"
  hypothesis: string;            // one sentence, written BEFORE the run
  markets: string[];             // instrument ids from the data manifest
  timeframes: ("M5"|"M15"|"M30"|"H1"|"H4"|"D1")[];
  grid: Record<string, (number|string|boolean)[]>;   // every cell is a ledger trial
  holdsWeekend?: boolean;
  sessionsUtc?: [number, number][];                  // allowed entry windows
  signals(ctx: Ctx, p: Params): Signal[];            // ctx has closed bars up to and including i only
  exit: ExitSpec;                // stop, target(s), trail, time stop, all in ATR or price units
}
type Signal = { i: number; dir: 1|-1; stop: number; targetsR?: number[]; orderType?: "market"|"limit"|"stop"; level?: number; expiryBars?: number };
```

Guards enforced by the runner:

- `Ctx` is a proxy: indexing beyond `i` throws. A test feeds every strategy a series truncated at random points and requires identical signals up to the truncation (no look-ahead test).
- Strategies cannot see fills, costs or results.
- The runner computes the ledger id, expands the grid, runs the simulator, the two controls, the stats module and writes one report card (`reports/<id>.md` plus JSON on the `lab-data` branch).
- A `pre-reg` block (`hypothesis`, `grid`, `markets`, `cut_date`) is hashed and stored in the ledger on first run; changing the file after results exist creates a new id and counts as new trials.

Report card layout (one screen): verdict (Discovered / No evidence / Fragile / Underpowered), n per half, excess R vs both random pools with clustered CIs, cost columns 1x and 2x, swap share of cost, DSR at N, BHY result, walk-forward positive blocks, regime table (volatility tercile, session, weekday), paper tracking status (if promoted), and the three biggest warnings.

## 8. Keep and delete from the current lab

**Keep (reuse as is or ported):**
- `app/src/engine/dm.ts` pieces: `resample`, `atr`, `ema`, `rsi`, rolling min/max, session logic (verify before reuse) and its OCO stop-first idea.
- `lab/dtlab.ts`: `nyOffsetAt`, `etToUtc`, `sessionWindows`, `buildSessions` (Intl-based timezones, 60% bar-coverage rule), the next-bar-open rule and "no entry in the last 30 minutes" logic; `dtlab.test.ts` (14 tests) as a template.
- `lab/dm-fetch.mjs` as the starting fetch script (add ask OHLC, M1, per-year assets, manifest).
- `lab/uniqueness.py` ideas (clustered t) and `purged_cv.py` embargo logic, rewritten against the new trade format.
- `lab/research/trials.jsonl` and the README checklist, back-filled into the ledger.
- `.github/workflows/lab.yml` structure: plan job, matrix replay, collect job pushing to the `lab-data` branch.
- `lab/research/` as an archive of what was learned.

**Delete or retire (move to `lab/legacy/`, mark read-only, remove from the workflow):**
- `lab/permtest.py` (p = 0 bug, sign-flip null, per-trade independence).
- `lab/audit.py` Monte Carlo shuffle (breaks clusters; replaced by section 6) and its duplicate edge definition.
- `lab/pbo.py` (N = 60 default, nested filter matrix; replaced by ledger-based DSR/SPA).
- `lab/lib.ts` `manage()` (entry at signal close, no financing, raw prices, per-market 70/30 `split()`), `stat()` naive t.
- `lab/run.ts` Yahoo raw replay and the wave-engine replay loop (kept only if the owner wants the wave engine retested as one strategy file).
- `lab/dtcosts.ts` (replaced by `costs.json`), `FUT_FEE_USD` hard-codes.
- One-off studies that duplicate the new controls: `randbench.ts`, `alpha.py`, `uptrend*.ts/py`, `formstudy.ts`, `gapstudy.ts`, `sprint*.py`, `combos.py`, `dt_round*.py`, `dm_meta.py`, `dm_analyze.py`. Their findings stay in `lab/research/`.
- The `app/src/engine/costs.ts` FX numbers are not edited by this work; flag them to the owner separately.

## 9. Phased build order with acceptance tests

Each phase ends only when its tests pass in CI. Phases are small enough for a Sonnet agent with this spec as the brief.

**Phase 0: data feasibility (1 session).**
Build `fetch.yml` for EURUSD and XAUUSD only, M1 bid and ask, 2024 only. Accept if: files download from a GitHub runner (or locally, documented); manifest hash reproducible on a second run; DQ checks 1 to 8 run and give a readable report; measured bytes per row replace the section 1.2 estimate; extrapolated total under 3 GB. If the GitHub runner is blocked, switch to local fetch and record it.

**Phase 1: data layer complete (2 sessions).**
All instruments, 2013 to present (crypto from listing), weekly incremental job, `dq.ts`. Accept: DQ passes or each failure is documented with a decision; EURUSD daily close vs Yahoo within the threshold; a re-fetch of one random month matches the stored hash.

**Phase 2: cost layer and simulator (3 sessions).**
`costs.json`, `CostModel`, `sim.ts`, session and news calendars. Accept (unit tests, written first):
1. A signal on bar i never fills before the open of the next M1 bar after bar i's close (property test on random series).
2. A buy fills at the ask; a sell at the bid; a long stop triggers on bid. Hand-built 10-bar fixtures give exact expected R.
3. Gap-through-stop fills at the open on Monday opens and the loss exceeds 1R by the gap.
4. Stop and target touched in one bar: stop wins; with M1 resolution a target-first sequence is detected.
5. Swap: a trade held over Wednesday rollover is charged the triple rate on a FX fixture; weekend rule closes a trade at Friday 21:00 unless `holdsWeekend`.
6. 2x stress exactly doubles spread, slippage and commission R, and leaves gross R unchanged.
7. Compare against the existing `dtlab.ts` on the five commodity series for one H2 variant: gross R must match within 0.01R after switching off the new rules (regression check that the port did not break the old logic).

**Phase 3: controls and plug-in runner (2 sessions).**
Strategy interface, no-look-ahead proxy, ledger writer, random-entry and buy-and-hold controls. Accept: a strategy that buys at random times shows `excess_R` near 0 with the p-value uniformly distributed over 200 simulated runs (false-positive rate at 5% between 3% and 8%); a strategy that peeks one bar ahead is **rejected** by the proxy test; a deliberately planted edge (a synthetic series with a known +0.2R signal injected) is detected with power above 80%.

**Phase 4: statistics module (2 sessions).**
Clustered t, stationary bootstrap, PSR/DSR/MinTRL, BHY/Holm, SPA wrapper, walk-forward, vault. Accept: clustered t matches a hand-computed fixture; bootstrap CI covers the true mean in 93 to 97 of 100 synthetic runs; DSR matches `arch` and the paper's expected-max snippet; with a synthetic ledger of 500 null strategies the FDR procedure discovers at most 5% false ones; the permtest p = 0 case cannot occur (minimum reported p is `1/(B+1)`).

**Phase 5: paper hand-off, tracking and report cards (2 sessions).**
Accept: the parity test (paper feed replaying 30 days bar by bar gives trade-for-trade the same trades as the backtest); a synthetic strategy with known frozen expectations that is fed data with +50% costs triggers the cost CUSUM within 60 trades and stays quiet at 1x in 95 of 100 runs; `promote` refuses a non-Discovered variant; the report card renders for all five verdict states and the tracking card for "too few trades", "inside fan" and "outside fan".

**Phase 6: first candidate batch (the real work).**
Pre-register the first families in `PREREG-v2.md`, run, read the report cards. The first null result is the check that the lab is honest: re-run the old wave-3 daily rule as strategy #1; the lab must report "no evidence" (excess over random approximately zero), matching the audit. If it reports "Discovered", there is a bug in the controls.

## 10. GitHub Actions runtime estimate (ESTIMATE, to be replaced after Phase 2 with measured numbers)

Assumptions: standard 2-core Ubuntu runner; Node 22 for the simulator, Python for stats; signals on M5 to H1; about 5,000 trades per variant-instrument; M1 holding bars about 100 per trade.

| Job | Work | Wall time per job | Jobs | Notes |
|---|---|---|---|---|
| Initial fetch | 30 instruments, 10,000 requests each | 30 to 90 min | 30 in parallel (20 concurrent on the free plan, so 2 waves) | One-off, then weekly increments of about 3 min. |
| DQ gate | read and check about 40 MB per instrument | 1 to 2 min | 30 | Matrix. |
| Simulation | 100 variants x 1 instrument, M1 stepping | 2 to 6 min | 30 | About 0.5 M M1 steps per variant-instrument, around 2 to 4 s each in TypeScript, plus load and resample. |
| Random-entry control | K = 200 draws per real trade, 100 variants | 5 to 15 min | 30 | Largest job (about 100 M pseudo-trade simulations per instrument). |
| Stats and report | bootstrap B = 10,000 on period series, SPA 5,000 reps | 3 to 10 min | 1 | Python; `arch` SPA scales with ledger columns. |
| Paper tracking | 5 to 15 minute scheduled bar fetch + daily replay check per promoted variant | under 2 min per run | 1 | Cheap; about 100 runs per day if every 15 minutes (ESTIMATE: ~3 CPU hours/day, free on a public repo; use a 1h cadence for H1+ strategies). |

Totals: a **batch of 100 variants across 30 instruments** is about 6 to 8 CPU hours and about 25 to 45 minutes wall time with 20 concurrent jobs. A **single new candidate** (grid of 12 cells) on its 5 target markets is about 10 to 15 minutes wall time. The public repo gets free standard-runner minutes (UNVERIFIED for 2026 plan terms; check). If the lab runs in a private repo, the free plan's monthly allowance may bind, which is another reason to keep the code public and the data in a private data repo reached by token. Cache plus release download avoid re-fetching from Dukascopy. Hard limits that matter: 6 hours per job, 256 matrix jobs, 10 GB cache with 7-day eviction (the spec's hot cache is about 150 MB).

## 11. Decisions for the owner

1. Where the data lives: private `viko-data` repo plus release assets (spec default), or local-only fetch.
2. Which broker profile to treat as the "worst realistic" one for the verdict.
3. Whether the wave-3 rule is retested as strategy #1 (recommended as the honesty check) or archived.
4. Whether a paid daily feed (Tiingo) is wanted for the days-horizon cross-check; not needed for the minutes-to-days FX/gold/indices work.
5. The calendar cut date and vault period (spec default: newest 30% for the cut, last 12 months vaulted).

## 12. Open risks

- Dukascopy access from GitHub runners and the exact data terms (not read). Mitigation: local fetch.
- Dukascopy CFD roll behaviour for oil and indices and volume semantics (UNVERIFIED).
- Real swap tables per broker (not found in a primary source; the profile uses conservative defaults).
- Paper feed latency: scheduled Actions jobs can be delayed by minutes; for M5 strategies, paper fills are decided by bar timestamps, not wall-clock arrival, so delay cannot change the result, only when it is seen.
- Crypto spread is modelled, not measured, because the Binance archive has no bid/ask.
- 13 years of FX data may be dominated by one regime (2013 to 2026); the report's regime table and walk-forward are the only mitigation. Do not claim robustness across market types from it.
