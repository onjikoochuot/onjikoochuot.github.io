# Workbench lab: pre-registration (2026-12-24, committed BEFORE any result was computed)

16 variants in 5 families, defined exactly in `app/src/wb/strategies.ts` (S1a-S5c). No parameter will be tuned after seeing results; a changed rule gets a new id and counts as a new trial.

**Data.** Dukascopy bid bars from the owner's PC: 1-hour 2012 to Dec 2026, 5-minute Jan 2023 to Dec 2026 (S2 only). Bid is used as the price; spread is charged as cost.
**Holdout.** Trades entered on/after 2024-12-05 are hidden. Only variants that pass the development gate are looked at there, once each.
**Development gate (all needed), trades before 2024-12-05, split 70/30 by calendar time per timeframe:**
1. at least 100 trades in each part; 2. average net R above 0 in both parts at normal costs; 3. above 0 overall at double costs and on the standard-account profile;
4. t >= 2 overall, clustered by ISO week of entry across markets; 5. beats random entries: same market, direction, stop, holding time, entry at a random bar within 60 days; p < 0.05 over 1,000 draws;
6. survives multiple testing: Benjamini-Hochberg-Yekutieli at 5% over the 16 variants (one-sided p from the clustered t).
**Holdout gate:** average net R above 0 and above the random-entry average.
**Verdicts.** Passed = both gates. Otherwise failed. If none pass, the 3 best by development t (at most one per family, at least 100 trades, positive after normal costs preferred) go to paper marked "unproven" (owner decision 2026-12-24).
**Control S0.** (a) The old wave-3 rule: already measured on 2026-12-05 against random uptrend entries (edge minus random +0.002R, t 0.03); it needs Yahoo stock data that this machine can't fetch, so that recorded result is quoted, not re-run. (b) A coin-flip strategy goes through this lab and must show no edge.
**Known limits.** Spreads were measured in June-Dec 2026 and applied to all years; financing rates are assumptions; the owner's earlier labs already looked at other rules on some of this data.

**Clarifications, added before the first run.** Random-entry control compares results before costs (both sides would pay the same costs). Holding time = the planned time for clock exits; for rule exits it is drawn from that strategy's own trades that were not stopped out. Random entries start on a random bar within 60 days either side, same direction and same stop distance as a share of price. The 70/30 cut is by calendar time between the first and last development trade of each variant.

**Correction 1 (after the first run, 2026-12-24).** The random-entry pool of 60 days either side of each trade leaked information: a random buy placed just BEFORE an upside breakout profits from the breakout we already know about. It made the control too hard for trend rules (S5a: random +0.176R) and too easy for reversal rules. The pool is now every bar of the test period in that market. All 16 variants had already failed at least two other checks (t >= 2, double costs), so no verdict depends on this change.

**Correction 2 (after a review by separate checkers, 2026-12-24, before any paper trade).** Code that did not match the written rule or the real cost: spreads now follow the New York clock (in winter the 17:00 rollover spread was charged an hour early); commission is $3.50 per 100,000 units at the pair's price; S2 uses the last cash bar as yesterday's close on early-close days; S4 skips a night when the market shut early instead of buying two hours late. Two rule texts were made precise (S2b measures from yesterday's close; S5c compares with 252 trading days ago). All 16 variants were re-run once, holdout still closed.
Known weakness: random entries are drawn independently, while real trades cluster across markets, so the random p-values are somewhat too small (too kind to the rules). No verdict rests on them alone.

# S6a, the last day-trading test: pre-registration (2027-01-01, committed BEFORE any result was computed)

Owner decision 2027-01-01: one last day-trading test. **If it fails, day trading ends.** One rule, one market, no variants, no tuning.
**Source.** Zarattini, Aziz and Barbon, "Beat the Market" (SSRN 4824172), as rebuilt for Nasdaq futures by github.com/VigorTas/beat-the-market-replication (2010-2026: t 2.74).
**Rule** (`app/src/wb/noise.ts`, moved from `lab/wb/` unchanged), Nasdaq 100, 5-minute bars, New York time. For each half-hour check (10:00 to 15:30), s = average over the last 14 full sessions of |close at that time / 09:30 open - 1|.
Top = max(open, yesterday's 16:00 close) x (1+s); bottom = min(open, yesterday's close) x (1-s). VWAP from 09:30. Close above top and VWAP: buy at the next bar's open. Close below bottom and VWAP: sell.
At each check leave a buy if the close is below max(top, VWAP), a sell if above min(bottom, VWAP). Everything closed at 16:00. Safety stop (ours): one normal day's range, which is also 1R.
**Gates.** Same as above, 1 to 5, on trades before 2024-12-05, then the holdout gate once. Gate 6 (correction for 16 rules) is not applied, because this is one rule fixed by outside work, not picked from a batch. That is kinder to the rule, so a pass earns only a paper trial.
**Known limits, stated in advance.** Development data is under 2 years, so even a real edge of the published size could miss t >= 2: a fail means "not proven", not "proven useless". The published work covers the same years, so our test is a check, not a blind discovery. Prices are a Nasdaq CFD, not futures, and its volume is the broker's.
