# Daily Money — research log
Separate system: 5m / 15m / 30m / 1h / 4h charts, every trade closes within 72 h (+8 h grace, 80 h hard cap). Own lab, own trial log
(`trials.jsonl` lines with `"system":"daily-money"`), own records. Real money OFF until the owner gives a separate yes.

Tools: `app/src/engine/dm.ts` (signals, OCO stop/target with stop-first on a both-hit bar, gapped stop fills at the open, 72/80 h barrier,
no entries in the NY 16:45–17:30 settlement void, rollovers with Wednesday triple for FX/gold, per-hour real spreads), `lab/dmlab.ts`
(runner), `lab/dm_analyze.py` (bar: ≥100 trades and t ≥ 2 and cluster-robust t ≥ 2 in BOTH the older 70% and newest 30% per instrument,
every market type with ≥30 trades positive; plus PBO and deflated Sharpe). Data: Dukascopy bid candles (m5 2023→Dec 2026, h1 2012→Dec 2026)
and 6 months of ask prices for spreads, downloaded locally with `lab/dm-fetch.mjs` into `Documents/viko-dm-data` (kept out of the public repo).
US event dates for the news-blackout test: `lab/dm-events.json`.

Costs used: half the measured median spread per side for that UTC hour (EURUSD ≈ 0.0027% ≈ 0.3 pip), slippage max(½ half-spread,
0.002% FX / 0.005% others) on market fills, commission 0.002% per side, swap 3%/yr FX and 6%/yr index/commodity charged on longs AND
shorts per rollover (broker rates not loaded, so conservative).

## Round 1 (Dec 5 2026) — prototype subset: EURUSD, USDJPY, gold, S&P 500 CFD; all 5 timeframes; grids fixed before any data was seen
| family | variants | PASS | trades | avg R gross | cost R | avg R net | best t (n≥100) |
|---|---|---|---|---|---|---|---|
| RSI mean reversion (RSI2/RSI14 extremes, with/without EMA200, ATR or mean target) | 80 | 0 | 901,153 | −0.009 | 0.120 | −0.129 | +0.8 |
| Breakout (Bollinger squeeze / NR7, 10/20-bar break, range or ATR stop) | 80 | 0 | 558,080 | −0.007 | 0.131 | −0.138 | −0.7 |
| Book skeleton: price vs prior NY-17:00 settlement at 09:50 NY / 07:50 UTC, OCO ATR sweep | 64 | 0 | 204,347 | −0.006 | 0.085 | −0.091 | −0.8 |
| EMA momentum (20/50/100, long-only or both, ATR stop/target) | 60 | 0 | 1,941,088 | −0.003 | 0.124 | −0.128 | −2.2 |

- **Nothing passes. Before costs every family is ≈ 0R**: on these charts the rules pick direction no better than a coin; costs decide the sign.
- The book's "wide stop, small target" (stop 3 ATR, target 0.5 ATR) wins 84–86% of the time on 5m/15m but loses −0.04R per trade after costs (t −4 to −6). High win rate ≠ profit.
- Mean reversion is NOT stronger on shorter charts here (book hypothesis): gross ≈ 0 on every timeframe.
- Porting the daily wave logic down was already tested in the main lab (Nov 26 audit): 15m −0.17R, 1h +0.03R (recent −0.11R), 4h −0.07R (recent −0.59R).
- **Trap avoided:** trades that happened to be held over a weekend looked strongly positive (+0.1 to +0.4R gross, longs AND shorts, every instrument). That is look-ahead: only trades that were not stopped out early live long enough to reach the weekend. Grouped by ENTRY weekday (known in advance) every day is negative. Not an edge.
- Filters (NY settlement void, news blackout, flat-by-Friday) only remove trades; they cannot turn a ≈0 gross signal into an edge, so they were not swept on these families (they stay as risk rules for any signal that does pass).
- Not run on the other 13 instruments: per the brief, the full universe is only for candidates that look promising on the subset; none did.
- PBO per family 0.01–0.10: low because all variants are uniformly bad, not because any is good. DSR of every family's best variant: 0.00–0.23 → FAIL.
- Next: round 2 from published, replicated intraday effects (web research, `web-2026-12-05.md`), with pre-registered rules.

## Round 2 (Dec 5 2026) — published intraday effects, pre-registered (7 trials), all 14 FX/index instruments, m5 2023→Dec 2026
Sources and evidence grades: `web-2026-12-05.md`. Market entry/exit at fixed clock times, protective stop 3×ATR(1h), full costs.
| rule | source | trades | avg R net | t older / newest |
|---|---|---|---|---|
| IM1 index intraday momentum: first 30 min → last 30 min (S&P, Nasdaq, DAX, FTSE, Nikkei) | Gao-Han-Li-Zhou JFE 2018 | 4,961 | −0.032 | −8.8 / −7.1 |
| IM2 same + second-to-last half hour | same | 4,964 | −0.028 | −8.0 / −5.5 |
| FIX1 sell USD at the London 16:00 fix, out 17:00 | Krohn-Mueller-Whelan JF 2024 | 7,126 | −0.048 | −12.7 / −11.2 |
| FIX2 fade the 15:30→16:00 USD move, out 17:00 | same | 7,093 | −0.034 | −11.2 / −4.7 |
| FIX3 same, out 18:00 | same | 7,093 | −0.041 | −11.6 / −3.3 |
| TOD1 sell USD in US hours (NY 08–16) | Breedon-Ranaldo JMCB 2013 | 7,125 | −0.065 | −3.0 / −7.8 |
| TOD2 sell each currency in its home hours | same | 10,182 | −0.039 | −5.9 / −3.4 |
- **0/7 pass.** Gross −0.001R across 48,544 trades: these effects (documented on 1990s–2013 samples) are not present in 2023–2026 after costs. Deflated Sharpe 0.00 at N=291 Daily Money trials.
- Skipped with reason: overnight drift (faded 2021–25, the ETFs built on it closed), pre-FOMC drift (too few events for 100 trades/half, weaker after 2015), turn-of-month (gone in S&P futures after 1990).

## Round 3 (Dec 5 2026) — one capped meta-labeling attempt (`lab/dm_meta.py`, `dm-meta-2026-12-05.txt`), 6 trials
Primary (fixed in advance): round-1 "momentum|1h|n=50, both ways, stop 1.5 ATR, target 1.5 ATR" trades on EURUSD, USDJPY, gold, S&P 500
(52,791 trades, 2012→2026, exact engine costs; unfiltered −0.078R, t −17.7). 16 features from closed 1h bars only (returns 1/4/24/72h, ATR%,
RSI, bandwidth percentile, Corwin-Schultz spread, CUSUM count, fractionally differentiated price d=0.4, EMA distances, hour/weekday, vol ratio).
Purged 6-fold CV with 1% embargo, uniqueness weights (mean 0.25), scaler/models fit on training folds only, plus one final 70/30 holdout.
- AUC out-of-fold 0.504 (logistic) / 0.504 (boosting); holdout 0.493 / 0.499 → **chance**. Best kept set (boosting p>0.55, 603 trades): +0.004R / +0.013R (t 0.07 / 0.21), holdout −0.004R. 0/6 pass, DSR ≤ 0.008 at N=297.
- Per the brief this was the single capped attempt; not repeated.

## Where Daily Money stands (end of the brief's candidate list)
297 trials, 0 passed. Every family is ≈0R before costs on 5m–4h charts in 2023–2026 (1h/4h back to 2012), so costs decide the sign. The section
ships honestly: its own Picks / Approved (empty, explained), Tested (this log), Paper (separate account, not started), How it works.
Not built (only worth it once a rule passes): the intraday scanner, the paper engine with idempotent client order IDs and OCO handling on Deriv/MT5,
dollar bars / CUSUM / SADF entries. Next round needs the owner's go-ahead (brief §1).

## Round 4 (Dec 5 2026, owner's brief) — 1h/4h only, and exits instead of entries: 108 trials, 0 pass
Standing rules from now on (enforced in `app/src/engine/dm.ts`: `assertDmMarket` throws on crypto): no Elliott Wave entry logic and no crypto in Daily Money. Standing bias: fewer, higher-conviction entries (a volatility/liquidity filter next to every signal).
**4a: round-1 ideas re-run on 1h/4h, all 17 markets** (`dm-round4-1h4h-2026-12-05.txt`): 88 variants (mean reversion, breakout, momentum × 1h, 4h), 3.73M trades, 2012–2026.
- Pooled −0.081R (gross −0.005R, cost 0.076R). Best: mean reversion 4h RSI14<30 with trend, −0.002R, t −0.1. 0/88 pass, DSR 0.013 at N=385.
- Moving to slower charts did not change the result: gross is still ≈0R, and costs as a fraction of R stay about the same because stops widen with ATR.
**4b: exit sweep on one simple, filtered entry** (`lab/dmlab4.ts`, pre-registered, `dm-round4-exits-2026-12-05.txt`).
- Entry: first close across EMA50 in the EMA50/EMA200 trend direction, with ATR(14) at or above its 100-bar median, during 07–20 UTC.
- Exits tested: 5 fixed stop/target pairs (including the book's wide-stop/small-target), 3 chandelier trails (2/3.5/5 ATR), Viko's daily staged trail, and a time-only exit. Each on 1h and 4h: 20 trials, 165k trades.
- Results: pooled −0.068R (gross −0.002R). Best: chandelier 5 ATR on 4h, −0.045R. Trailing exits lose least, but none is positive in either half. 0/20 pass, PBO 0.30, DSR 0.000 at N=405.
- Conclusion: the daily system's "edge from the exit" does not carry over to 1h/4h. A trailing exit can only harvest a drift the entry market has; on 1h/4h of these 17 markets the drift before costs is ≈0, while daily stocks and indices have a long-run upward drift.
Total Daily Money trials: 405, 0 passed. Real money stays off. Backlog unchanged: dollar bars, CUSUM/structural breaks.
