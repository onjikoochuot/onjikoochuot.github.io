# Viko lab and engine code audit (round 2, read-only)

Scope: `lab/run.ts`, `lab/lib.ts`, `lab/analyze.py`, `lab/audit.py`, `lab/permtest.py`, `lab/randbench.ts`, `lab/gapstudy.ts`, `lab/formstudy.ts`, `lab/uniqueness.py`, `lab/pbo.py`, `app/src/engine/{analyze,costs,trail,waves,indicators,wyckoff,financing}.ts`, and the stored results in `lab/research/`. Nothing in the repo was changed. I had no network access to Yahoo (the proxy returned 403), so I could not re-run any backtest. Every number below is quoted from repo result files, or is a small arithmetic check I ran (marked "computed here"). Impact tests are described, not run.

## (a) Summary verdict

**The engine code is mechanically clean. I found no look-ahead in the signal path. The headline number is probably not evidence of a wave-3 edge, though, and is not safe to build a portfolio on.**

1. **Look-ahead and repainting: none found in the replay.** `run.ts` hands `analyze()` only `c.slice(i+1-900, i+1)`. Every indicator, pivot, Wyckoff read and trigger is computed on that slice, so the engine sees nothing past bar i. The ATR back-fill and EMA seeding only affect the first bars of each window, which are far from the decision bar.
2. **The result is long-only beta in a survivor basket, not wave-count skill.** The repo's own tests show this:
   - `alpha.py` output (`phase1-2026-12-04-alpha.txt`): alpha versus holding the same window is -0.003R (t -0.27).
   - Random entries on any close above EMA200, with the edge's median stop and targets, earn +0.282R (older 70% +0.279R, newest 30% +0.290R). That is better than the 0.234R edge.
   - Cluster-robust edge minus random-uptrend entries is +0.002R (t 0.03).
   - So the wave-3 detector adds nothing measurable. "Above EMA200, long, ATR stop, T2 or trail, in the 2013-2026 bull market on today's winners" produces the R. This is the most important finding, and it also feeds the "tested edge" wording in `analyze.ts:384-393`, which presents 975 trades as a wave-3 result.
3. **Optimistic assumptions that are real but second-order:** entry at the signal bar's own close, no overnight financing (which flips the result at roughly 5.5%/yr), survivorship in the symbol list, continuous-futures roll gaps, and a split plus trial-count that is weaker than the docs imply.
4. **The inference is overstated.** The permutation test uses a zero-mean null that a long-only strategy in a bull market passes automatically. The Monte Carlo shuffles away the clustering. The t-statistics assume independent trades when average concurrency is about 9.

If the portfolio app is "trade this rule", it is trustworthy only as "a long-biased, trend-following equity exposure with defined stops". It is not trustworthy as "a wave-3 alpha of +0.23R per trade".

## (b) Findings ranked by severity

### 1. CRITICAL: the edge is indistinguishable from beta and random uptrend entries

- Code and results: `lab/alpha.py`, `lab/randbench.ts:1-23` (random entries use `manage()` with the median edge geometry: stop 2.95 ATR, T1 2.02R, T2 3.83R), `lab/research/phase1-2026-12-04-alpha.txt`, `uptrend-2026-12-05.txt` (not read in full, but the summary lines are consistent). `testedEdge()` at `analyze.ts:416-427` gates only on daily, long, "Wave 3 entry", close > EMA200 and stop distance. Nothing else in the gate is wave-specific.
- Why it biases: the approval filter is mostly a trend filter plus a stop-size filter. `stopAtr >= 1.5` also means price has already risen at least 1.5 ATR off the wave-2 low, which is a momentum filter. 2013-2026 on mega-cap survivors rewards any long exposure.
- Evidence from the repo: edge +0.234R versus random uptrend entries +0.232R (975 vs 108,173 entries). Older 70%: edge +0.201R, random +0.233R. Newest 30%: +0.304R versus +0.230R, difference +0.074R, t 0.52.
- Test to measure impact: this is already done. The remaining useful tests are:
  - (i) Random entries restricted to the same dates and markets as the edge trades, to remove regime timing.
  - (ii) The same random benchmark on a survivor-free and delisting-inclusive universe.
  - (iii) The same benchmark in a bear or flat period only (2000-2012 data via another source).
  - If the edge still ties random there, the wave-3 logic has zero incremental value, and the app should be sold and built as a trend-following portfolio instead.

### 2. HIGH: entry is assumed at the signal bar's close (`lab/lib.ts:34`, `run.ts:249`)

- `manage()` computes `entry = marketFill(c[i].c, ...)` where bar i is the same bar that produced the signal. The signal needs bar i's close (`trigger()` requires a close above a level, `analyze.ts:67`, and `triggered` at `analyze.ts:212`). A real order is placed after the close and fills at the next open, or intraday if acting on the forming candle.
- Contrast: `rsi2Run` (`run.ts:181`) correctly enters at `c[i+1].o`. The main stream does not. The two are inconsistent.
- Direction of bias: unknown without a test. A breakout-style trigger that has just closed above a level tends to gap or drift in the same direction, so next-open entry is probably worse. It also changes risk: the stop is fixed from the pivot, so a higher entry shrinks reward and inflates R-risk differently.
- `formstudy.ts` (Nov 29) is the only partial check. It compares close-entry versus a mid-session "forming" entry over the last 730 days (hourly data limit):
  - closed all +0.232R (n=266);
  - newest 30% **-0.054R** (n=103, t -0.45);
  - the forming stream is +0.031R on the same slice.
  - That window (about Dec 2025 to Nov 2026) is flat in both streams, which fits point 1.
- Test: a paired re-run with `entry = c[i+1].o` (and stop/targets unchanged, `risk = entry - stop`, skip when `risk <= 0` or entry already beyond T1), same signals, same halves. Report the difference with a paired t and the share of signals dropped.

### 3. HIGH: overnight financing is excluded from every headline number

- `costs.ts:37-43` defines `financingPct()` but `manage()` (`lib.ts:32-54`) never calls it. The README (line about "NOT in the cost model: overnight financing") admits it. Median hold is 42 calendar days and median stop 5.47% of price. At about 5.5%/yr CFD long financing, the README says the edge becomes +0.039R older and +0.117R newest, with t 0.84 and 1.56, so it fails the project's own bar. At 3%/yr it passes narrowly.
- Computed here: a 42-day hold at 5.5%/yr costs 0.63% of the position. At a 5.47% stop that is about 0.115R, almost half the +0.234R average. The 90th-percentile hold of 88 days costs about 0.24R.
- `viko_settings.financing` was never loaded into the database (README line 211), so the live app and paper charge nothing either.
- Test: charge `rate × calendar_days_held / 365 / stopPct` per trade at 0%, 3%, 5.5% and 8% (this is what `financing-report.mjs` does), with real broker rates. If trading real shares in a cash account, financing is zero, but then a Kenya-based account also carries foreign-exchange conversion, withholding tax on US dividends (30% without a W-8BEN treaty rate) and minimum commissions (finding 8).

### 4. HIGH: statistical inference is overstated

- **t-statistics and independence.** `stat()` (`lib.ts:57-61`), `analyze.py:26`, `audit.py:S()` and `permtest.py:report` all assume independent trades. `uniqueness.py` shows mean uniqueness u about 0.11 (average concurrency about 9). The effective N is 108-719 from 975 trades. Clustered t values from `phase1-2026-12-04-uniqueness.txt`: all 3.92 (month), older 3.18, newest **2.48 by month and 2.33 by quarter**; the uniqueness-weighted t is 2.10 on the newest 30%. The "t ≥ 2" bar is only just cleared on the half that matters.
- **Permutation test null is wrong for a long-only strategy** (`permtest.py:143-152`). Randomly flipping the sign of each R assumes zero-mean symmetric returns. Any positive-drift long strategy rejects this null in a bull market. The right null is a drift-matched random entry, which is what `randbench` and `alpha.py` do, and which gives no significance. `permtest.py` p-values should not be quoted as evidence of a wave edge.
- **Monte Carlo drawdown** (`audit.py:51-60`) shuffles trade order, which breaks clustering. Historical order at 1% risk gave 26.1% max drawdown against a shuffled median of 20.0% and 95th percentile of 29.4% (`phase1-2026-12-04-audit.txt`). The shuffle also compounds trades sequentially, while about 9 are open at once on average. The portfolio simulations in `uptrend-portfolio-2026-12-05.txt` are more realistic (cap 25: max drawdown 13.9% at 0.5% risk for the edge, 33% for uptrend stocks).
- **Concentration:** the top 5% of trades (49) give 79% of total R. With them removed, avgR is +0.053. Results depend on a few fat winners.
- Test: block bootstrap by calendar month or quarter across markets (resample whole months), and report the lower 5th percentile of avgR and of the newest 30%.

### 5. HIGH: the 70/30 split is not a clean holdout

- Mechanics: `lib.ts:64-69`, `analyze.py:16-20`, `audit.py:15-18` and `permtest.py:138-141` cut each market's own trade list at 70% by count. Different markets therefore have different calendar cut dates, and the "newest 30%" of a market with few trades covers more years. It is fine as a rough check, but it is not a single date holdout.
- More important: the rule was chosen with the "newest 30%" in view. The README shows the first edge was read off tables of all data on Nov 25 (`analyze.py` tables by setup, direction, timeframe, kind, check, ATR bucket; lines 44-85, all on full data). The stop floor was then moved from 2.0 to 1.5 ATR in sprint 1+2 by looking at old and new numbers together ("same edge, more trades ... test +0.271R"). The 7×ATR cap was added after seeing 20 trades. The statement in `analyze.ts:380-382` ("on the most recent 30% of data it was never tuned on") is therefore not accurate. The newest-30% figure is a mild selection-biased check, not out-of-sample.
- The "48 never-seen markets" are more mega-cap US names and indices picked by the same hindsight process in the same period (point 6), so they test universe generalisation weakly.
- Fully new data now exists: the Dec 14 re-run (994 trades, +0.247R) is mostly the same history. Only forward paper trades are truly out of sample.
- Test: freeze the rule as of a date (say 2025-01-01), report only trades after it per market, with a bootstrap by month. Or run a true rolling walk-forward (noted as backlog in `PLAN.md`).

### 6. HIGH: survivorship and hindsight in the market list (`run.ts:13-25`, `lib.ts:72-78`)

- `stocks`/`stocks2` are today's mega-cap winners: NVDA, TSLA, META, AVGO, AMD, NFLX, LLY, COST, AAPL, MSFT, AMZN, GOOGL, etc. No delisted, acquired or collapsed names appear. Indices are fine, but the stock names are hindsight picks over a 15-year window. A long-above-EMA200 rule on that list looks better than on a point-in-time universe.
- Of 47 edge markets, 36 are stocks/indices from the same few lists; `markets positive: 37 of 47` mixes in the indices. The README itself lists 15 markets that lost in the older half.
- Crypto and FX were dropped after testing, i.e. the market and timeframe selection is itself a data-driven choice (see point 7).
- Test: replay on a point-in-time S&P 500 sample (including names later removed, such as GE, INTC, WBA, CVX-type laggards and delisted companies) with the same rule, and compare against random uptrend entries in the same sample. Also report results excluding the top 10 performing stocks by 15-year return.

### 7. MEDIUM-HIGH: trial counting understates the search

- `lab/research/trials.jsonl` has 444 lines: 38 "daily" (37 dropped, 1 kept, back-filled from the README checklist) and 405 "daily-money" (all dropped). `pbo.py` computes DSR at N=37 and N=60 (and `--n-trials` default 60); the README quotes "0.999 at N=37 and N=60".
- What is not counted: the discovery search that produced the rule (timeframes × market kinds × directions × setup names × score bands × check ids × ATR buckets in `analyze.py:44-111`, `combos.py`); the sprint 5 variants (38); the 132 pre-registered day-trading variants; the Minute-degree and wave-5 variants run in `run.ts:221-235`; the exit variants. Several hundred to over a thousand trials is a fair order of magnitude.
- Computed here (using `pbo.py`'s implied trial Sharpe sd of 0.0303): the baseline's deflated Sharpe at the stated trial count is 0.998, but it falls as follows when N rises and the effective trade count shrinks (T_eff from the uniqueness file).

| N trials | SR0 | DSR, T=975 | T=719 | T=300 | T=108 |
|---|---|---|---|---|---|
| 60 | 0.071 | 0.998 | 0.993 | 0.942 | 0.827 |
| 200 | 0.084 | 0.993 | 0.982 | 0.912 | 0.791 |
| 500 | 0.092 | 0.985 | 0.969 | 0.885 | 0.764 |
| 1000 | 0.099 | 0.976 | 0.955 | 0.864 | 0.744 |

  These ignore skew and kurtosis, so they are rough. The point is that "passes DSR" depends on both the trial count and the independence assumption, and neither is conservative. Also, `pbo.py` reported PBO = 0.60, i.e. in-sample winners do not hold up out of sample.
- Test: log every comparison from `analyze.py`/`combos.py` runs (a hash of each filter expression), use the real N, and compute DSR on the cluster-weighted effective trade count.

### 8. MEDIUM: cost model gaps (`costs.ts:10-22`)

- Stocks/indices: 0.05% fee (spread) + 0.03% slippage per side; commodities 0.02% + 0.02%. Round trip about 0.16% (stocks), against a 5.5% median stop, which is about 0.03R. README: costs ×2 still passes (+0.138/+0.197R). So spread assumptions are not the issue.
- Not modelled: (a) financing (point 3); (b) **minimum fees and tiny positions**: at 0.5% risk and 5.5% stop the position is about 9% of equity, so a $1,000 account holds about $90 per trade, and a $1 minimum commission each way is 2.2% round trip, about 0.4R, which erases the edge; (c) FX conversion KES to USD, and wire/withdrawal costs; (d) dividend withholding for US stocks and the dividend adjustment that a CFD charges on shorts but credits on longs; (e) limit orders at T1/T2 always fill at the target if touched (`lib.ts:45-46`) with no queue or partial-fill risk, which is optimistic for touches that are not traded through; (f) stop slippage is a flat 0.03% plus gap handling, with no volatility-scaled slippage in crashes.
- Test: run the portfolio at the user's real account size with the real broker's fee schedule (minimum plus per-share), integer share rounding, and the FX spread. Report R after all of it, per account size ($500, $1,000, $5,000, $25,000).

### 9. MEDIUM: Yahoo data issues (`run.ts:55-69`, `lib.ts:16-23`)

- OHLC from `indicators.quote` is split-adjusted but not dividend-adjusted. `adjclose` is never used (no grep hit anywhere in `lab` or `engine`). For price-return signals this is standard. Dividends are missing from P&L (conservative for real shares, neutral for CFDs).
- Index series (^GSPC and the others) are price-only, with no dividends, and cannot be traded directly. The app would trade ETFs or CFDs, which the lab did not test. Funds are mentioned in docs but not in the lab list.
- **Continuous futures** (GC=F, CL=F, NG=F, HG=F, ZC=F, ZW=F, KC=F, PA=F, PL=F, SI=F, BZ=F) are Yahoo's spliced front-month series, not back-adjusted. Roll gaps create false pivots and false gap fills (stop gaps, `lib.ts:44`), and the roll yield (contango/backwardation) is not earned. Commodities are the best-looking subset (+0.353R, t 2.68, uniqueness-weighted t about 1.9), which is the part that depends most on this. CL=F's negative price on 2020-04-20 is dropped by the `v > 0` filter (`run.ts:62`), leaving a hole in the series rather than a bar.
- Yahoo data is re-fetched at every run and is not stored. Published counts differ between runs (997, 995, 996, 975, 994), partly from rule changes and partly from data drift and the dropped last bar. Results are not exactly reproducible.
- Test: back-adjusted futures from another source (or ETF proxies like GLD, USO, DBA), rerun the commodity subset. Store the CSV snapshot used for each reported run with a hash.

### 10. MEDIUM: trade selection and overlap handling

- `run.ts:239,249,254` records only the first tradeable setup per bar (`a.setups.find`, sorted by verdict then score), and blocks the market until that trade's exit (`busyUntil`) even if the trade is not an approved edge setup. The published 975 trades are therefore a post-hoc filter on a stream where non-edge trades earlier blocked some edge signals. The README says so for the live-like replay (1,229 trades, +0.171R/+0.225R). The two streams differ, and the app displays the 975 figure (`EDGE`, `analyze.ts:384-393`) while the live-like replay is the realistic one (+0.171R older, +0.225R newest).
- Between markets there is no cap in the main figures. Average concurrency is about 9 and up to 25 in the "cap 25" portfolio. With the 5-position cap and `MAX_OPEN=5`, the portfolio result is `edge cap 5`: about 447 trades, avgR 0.17-0.21, versus uptrend entries at 0.23-0.29 (`uptrend-portfolio-2026-12-05.txt`). So the realised portfolio return is lower than 0.234R, and the random uptrend basket beats the wave rule again.
- `audit.py:20` defines the edge as `stopAtr >= 1.5` with no 7× cap (996 trades), while `EDGE` uses 975. Small, but it means two definitions are in circulation.
- Trades open at the end of the data are marked to market with a forced "time" exit (`lib.ts:52`), since the loop stops at `c.length`. The effect is small but touches the newest 30%.
- Test: report the capped, live-like portfolio with realistic sizing as the headline, and per-calendar-year equity curves.

### 11. LOW-MEDIUM: intrabar ordering and exit mechanics (`lib.ts:41-52`)

- Stop is checked before target in the same bar, which is conservative.
- But once T1 is touched, T2 can fill on the same bar (`lib.ts:45-46`) without any ordering evidence; wide-range days could do that. The effect is small.
- Targets fill at the limit price even when the bar gaps through them (an open above T2 would fill better, so this is slightly conservative).
- `trailStop` ratchets from the bar close and peak using `b.h` (`lib.ts:47-48`), then applies from the next bar. That is causal.
- Test: re-run with a pessimistic rule (T2 only fills on the bar after T1 was touched) and count how many trades change.

### 12. LOW: engine window and warm-up effects

- `monowaves()` (`waves.ts:9-36`) is a causal ATR-threshold zigzag. Pivots are confirmed only after a reversal of `mult × ATR[i]`, using the ATR at the confirming bar. The pivot index is earlier than the bar of confirmation, but the setup is only judged at the current bar, so there is no future information. The final pivot is marked `provisional` and the setups require the last confirmed pivots (`analyze.ts:178-190`). Good.
- The pivot list depends on where the 900-bar window starts (a path dependence, not look-ahead), so a live app that loads a different history length can produce different counts. A parity test between lab and app windows would confirm they match.
- `atr()` back-fills the first valid value to earlier bars (`indicators.ts:40-42`); `ema()` seeds with an SMA of the first n values of the window. Both affect only the first bars of a window.

## (c) Things that look correct

- **No look-ahead in the replay:** only `c.slice(.., i+1)` is passed to `analyze()` (`run.ts:219-220`, `gapstudy.ts`, `formstudy.ts`). Indicators and Wyckoff reads use `c` and `atr` up to `n-1`. The ML section in `audit.py:101-135` uses one global time cut and fits the scaler on the training rows only.
- **Gap-aware stop fills** (`lib.ts:44`): `min(stop, open)` for longs, then slippage. The README's old-vs-new comparison reproduces the published figures (995 vs 997 trades), and the cost of gaps (104 of 975 stops, -0.21R each) was measured.
- **Stop-before-target ordering inside a bar** is the pessimistic choice.
- **Costs are charged on every fill:** entry fee (`pnl = -entry * fee` at `lib.ts:37`), exit fee per part (`lib.ts:39`), entry slippage, market-exit slippage, and no slippage on limit targets (documented in `costs.ts:1-5`).
- **One trade per market at a time** (`busyUntil`, `run.ts:218,254`), with exits at `exitI` and next entry strictly after it. No same-market overlap.
- **Trail ratchet only moves in the trade's favour** (`trail.ts:88`).
- **Trial and inference hygiene is better than most:** `pbo.py`, `purged_cv.py` (embargoed folds), `uniqueness.py` (cluster-robust t) and `alpha.py` exist and are honest about their findings, including the negative ones. The failed ideas are logged.
- **Edge subset flags** use only values known at bar i: EMA200 at bar i, ATR at bar i, `stopAtr` from `c[i].c` and the setup's stop.

## (d) Recommended fixes (described, not applied)

1. **Re-state the claim.** Present the result as "long trend-following exposure with a wave-3 style entry and ATR stops", with the wave-specific increment shown as +0.00R versus random uptrend entries until a better test shows otherwise. Remove "tested edge" wording that implies wave-3 skill.
2. **Add the three missing realism layers to `manage()`/the portfolio replay:** next-open entry (finding 2), financing per day held at the real or conservative rate (3), and the user's real fee and minimum-ticket schedule with integer share sizes (8). Make the headline the live-like, capped-portfolio replay (10), not the 975-trade solo stream.
3. **Fix the inference tooling:**
   - replace the sign-flip permutation null with a drift-matched null (random uptrend entries; block-shuffle of entry dates within market);
   - report month or quarter cluster-bootstrap confidence intervals everywhere (`stat()` in `lib.ts`, `analyze.py`, `audit.py`);
   - make Monte Carlo block-bootstrap by calendar period and simulate concurrent positions with the cap;
   - log every comparison (including `analyze.py` and `combos.py` runs) to `trials.jsonl` automatically, and compute DSR with the real N and effective T.
4. **Fix the validation design:** adopt one calendar-date holdout (not a per-market count split), freeze the rule on a date, and keep that period untouched. Prefer rolling walk-forward. Treat forward paper trading since the freeze as the only clean out-of-sample evidence, and decide in advance what result would kill the rule.
5. **Fix the data layer:**
   - snapshot every Yahoo download to files with a hash so runs are reproducible;
   - use a point-in-time universe including delisted names;
   - replace continuous front-month futures with back-adjusted series or ETF proxies;
   - use dividend-adjusted closes for total-return analysis;
   - add 2000-2012 history to include at least one bear and one flat regime.
6. **Align definitions:** one edge definition shared by `audit.py`, `permtest.py`, `pbo.py` and `EDGE` (with or without the 7× cap), computed by one function.
7. **Verify lab-app parity:** a test that feeds the same 900-bar window to the app engine and the lab and compares setups and verdicts, so the live approvals match what was measured.

## Bottom line for the portfolio app

Build on the infrastructure and the honesty of the lab, not on the +0.23R number. Treat a first version as "trend-following portfolio with risk caps", expect roughly zero wave-specific alpha, and require paper results after realistic costs and financing, on a point-in-time universe and a frozen date, before any real money.
