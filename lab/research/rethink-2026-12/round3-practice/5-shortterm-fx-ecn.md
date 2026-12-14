# Short-term FX and gold at ECN costs: were Viko's lab costs too harsh?

Run date 2026-12-14. Research only, no repo edits. Code: /home/claude/research4/py/costs_sim.py (all numbers below computed there). Status tags: VERIFIED = read on a page this run (but broker self-published, not independently measured); UNVERIFIED = not confirmed, or my assumption.

## Short answer
1. For FX, yes. Viko's app cost model (0.01% spread + 0.01% slippage per side) is 4.0 bp round trip = 4.4 pips on EURUSD. A raw/ECN account is about 0.8 to 1.4 pips. Viko was 3 to 5 times too harsh on FX, and on 5m to 15m stops that is the difference between -1.8R and -0.3R of cost per trade.
2. For gold, mostly no. The day-trading lab did not use the app's commodity rate. It used measured Dukascopy spread by hour plus 1 tick per side, 2.6 to 3.0 bp round trip. At the average gold price of the sample (about 1,700) that is roughly 0.44 to 0.51 USD per oz. A Pepperstone Razor gold ticket with slippage is about 0.49 USD. The lab was about right for gold; with zero slippage it would be about 35% cheaper.
3. Cheaper costs do not flip gold's failed families. Gross edge before costs was only +0.02 to +0.10R per trade. Cutting cost 35 to 50% gives +0.03 to +0.05R on the best variants, still t < 2.
4. For the owner's goal (withdraw within hours, days, weeks): even a real edge of this size gives profitable weeks only about 55 to 60% of the time, against 40 to 54% with zero edge. Frequent withdrawal cannot be promised by any setup here.

## (a) Verified costs table

| Broker / account | Item | Figure | Status | Source |
|---|---|---|---|---|
| Pepperstone Razor | Commission, margin FX | USD 3.50 per lot per side (USD 7 round turn) | VERIFIED | pepperstone.com/en-eu/trading/spreads-swaps-commissions (spread data Dec 2025) |
| Pepperstone Razor | EURUSD avg spread | 0.1 pip advertised; third-party table 0.10 to 0.19 | VERIFIED as published, not measured | same; compareforexbrokers.com (table updated 1 Sep 2026) |
| Pepperstone Razor | GBPUSD, USDJPY | 0.20 to 0.41 and 0.20 to 0.36 pips (two tables on one page disagree) | VERIFIED as published, inconsistent | compareforexbrokers.com |
| Pepperstone Razor | XAUUSD | avg 0.22 USD plus USD 3.50 per side per lot (7 per 100 oz); another source says "0 commission on commodities" | VERIFIED but conflicting | research3 file (Pepperstone Cost and Charges PDF, June 2026) vs spreads page |
| Pepperstone Kenya | Licence | Pepperstone Markets Kenya, CMA no. 128 | VERIFIED | research3/01 (Ts&Cs April 2026) |
| IC Markets Raw | Commission | USD 3.50 per lot per side on MT4/5 (7 round turn); USD 3 per 100k per side on cTrader | VERIFIED | ic.com raw-spread-account page (c) 2026 |
| IC Markets Raw | Avg spread | EURUSD 0.01, GBPUSD 0.04, USDJPY 0.03 pips, XAUUSD 0.09 (min 0.05); EURUSD 0.1 on the account page; a review lists 0.02, 0.23, 0.14 | VERIFIED as published; figures disagree by 10x, so treat as best-case marketing | ic.com spreads page; bestbrokers.com (updated 23 Feb 2026) |
| Exness Raw Spread | Commission | about USD 3.50 per lot per side on most instruments | VERIFIED (Kenya site) | exness.ke/blog/exness-account-types |
| Exness Zero | Commission | page says "from about USD 0.05 per lot per side"; spreads 0.0 on top 30 instruments 95% of the day | VERIFIED as written, but implausibly low; real commission varies by instrument | same |
| Exness | Gold spread and commission, Raw/Zero | table empty; only a claim that Pro-account gold spread was 42% below 21 brokers (28 Jun to 3 Jul 2026) | VERIFIED absent | exness.ke/commodities |
| HFM Zero | all | page blocked in round 2 | UNVERIFIED gap | research3/01 |
| Gold spread by session, raw/ECN | Asia 0.20 to 0.35; London morning 0.12 to 0.18; London/NY overlap 0.08 to 0.15; late US 0.15 to 0.25; rollover 21:55 to 22:15 UTC 0.80 to 2.00+ USD | UNVERIFIED (blog says "empirical", no data source, Aug 2026) | fxnx.com/en/blog/xauusd-spread-mt5-typical-peak-session-averages |
| EURUSD spread by session | not found from a primary source | UNVERIFIED gap. Widely observed pattern: tightest in the London/NY overlap, widest at rollover and around news. I did not verify numbers. |

Round-trip cost (computed). Commission for FX: USD 7 per 100k EUR is 0.7 pip. Assumed EURUSD price 1.10 (illustrative).

| Scenario | EURUSD | XAUUSD (3,688 USD) |
|---|---|---|
| ECN best case: published spread, no slippage | 0.1 spread + 0.7 comm = 0.8 pip (0.73 bp) | 0.22 + 0.07 = 0.29 USD (0.79 bp) |
| ECN realistic: plus 0.1 pip / 0.10 USD slippage per side | 1.1 pips (1.0 bp) | 0.49 USD (1.33 bp) |
| ECN stressed: wider spread, more slippage | 1.4 pips (1.27 bp) | 0.72 USD (1.95 bp) |

Cost scenarios beyond the published spread and commission are my assumptions.

## (b) Viko versus ECN

Viko app model, per costs.ts: FX 0.01% fee + 0.01% slip per side; commodity 0.02% + 0.02%. Round trip, market exit: 2 fee + 2 slip.
- EURUSD: 4.0 bp = 4.4 pips (market exit), 3.3 pips (limit exit). ECN realistic is 1.1 pips, so Viko is 4x.
- Gold, app commodity rate: 8.0 bp = 2.95 USD per oz at 3,688. ECN realistic is 0.49 USD, so 6x. But the day-trading lab used dtcosts.ts instead: half the measured spread at the fill hour plus 1 tick (0.10 USD) per side. PREREG.md reports 2.6 to 3.0 bp round trip on the development data. In dollars that is close to ECN-with-slippage (computed above: 0.44 to 0.51 USD at a 1,700 price).

Which cost the 561 intraday rules used is not fully established. The lab files show dtcosts.ts for the commodity day-trading rounds. I did not find a record of the FX intraday cost. If FX rules used the app's 4 bp, they were tested at 3 to 5 times ECN cost. Check in the lab script before relying on that.

Cost as a share of R, stop = 1 ATR (ATR values are my assumptions, based on PREREG gold ranges and typical FX; they are not measured):

| Market, TF | ATR | Viko app model | ECN range | Lab-style gold 2.7 bp |
|---|---|---|---|---|
| EURUSD 5m | 2.5 pips | 1.76R | 0.32 to 0.56R | n/a |
| EURUSD 15m | 4.5 pips | 0.98R | 0.18 to 0.31R | n/a |
| EURUSD 1h | 9 pips | 0.49R | 0.09 to 0.16R | n/a |
| XAUUSD 5m | 2.21 USD | 1.33R | 0.13 to 0.27R | 0.45R |
| XAUUSD 15m | 3.69 USD | 0.80R | 0.08 to 0.16R | 0.27R |
| XAUUSD 1h | 7.38 USD | 0.40R | 0.04 to 0.08R | 0.14R |

Reading: at 5m, even ECN costs eat 0.13 to 0.56R, so 5m scalping remains hard. At 1h stops, ECN cost is 0.04 to 0.16R, workable. The lab's own cost-to-range table said the same: only stops of an hour or more and entries in 07:00 to 11:00 New York time are plausible.

What-if on the gold lab (round 3, holds to 16:55, results file round3-results-2026-12-12.txt): adding back 35% to 50% of costR to avgR gives H1 (Asia range break) +0.03 to +0.04 older, +0.04 to +0.05 newer. H4b +0.01 / +0.04. H2 London ORB becomes +0.07 to +0.08 older but stays negative newer (-0.03 to -0.05). Positive in both halves for only H1 and H4b, each with gross edge 0.03 to 0.07R. Required: t >= 2 with 100+ trades per half. H1 had t +0.45 / +0.58 at current costs; the cost cut would raise that to roughly 1.3 to 1.6 (my rough scaling, not computed from the raw trades). Not a pass. This is a hint, not a result; it would need a pre-registered rerun, and only one more test family, to avoid fishing.

## (c) Evidence on short-term approaches at ECN costs

1. FX fixing reversals (Krohn, Mueller, Whelan, Journal of Finance 2024; VERIFIED abstract). The US dollar rises before fixes and falls after, a W-shape over the day, in nine major currencies over 21 years; attributed to dealer inventory risk. Details from the Bank of Canada working paper (VERIFIED): about 2.5 bp pre-fix appreciation reversed afterwards; fixes are Tokyo 09:55, ECB 14:15 CET, London 16:00. Gross returns are large, but most disappear at full quoted spreads; at half the quoted spread the Tokyo strategy earns about 2.65% (EUR), 0.51% (GBP), 2.73% (JPY) a year (annualised, for the strategy at best-case cost). Effects are weaker in 2014 to 2019. The authors say half-spread is a best case an average trader may not capture. At 2.5 bp gross and ECN round trip about 1 bp, the edge is real on paper and thin in practice. Best published evidence for a retail-sized FX pattern, still marginal.
2. Local-hours drift (Breedon and Ranaldo, JMCB 2013; VERIFIED abstract). Currencies lose value during their own trading hours; order flow shows the same; the authors say a simple profitable EUR/USD strategy is possible. Decade of data ends around 2010; no post-publication confirmation read. UNVERIFIED that it survives today.
3. London 4pm fix equity hedging (Melvin and Prins, J. Financial Markets 2015; VERIFIED abstract). Strong equity gains over a month predict currency depreciation before the month-end fix. Monthly frequency, not a daily practice set-up.
4. Intraday momentum (Gao et al JFE 2018 for equities; Elaut et al 2018 for FX). Per round 2 notes (rethink-2026-12/02, mostly UNVERIFIED), FX intraday momentum is weak and fading. A Micro Nasdaq 5m study (arXiv 2605.04004, read in round 2) found no family passing after friction; 11 failed on friction alone. Same lesson as Viko's own result.
5. Carry (verified in rethink-2026-12/04 per the file list; not re-read). Multi-week holds; not compatible with same-day withdrawal, and swap eats it for small CFD accounts.
6. News drift and order-flow: I found no retail-accessible, cost-tested source this run. UNVERIFIED gap.
7. Practitioner claims (session range, London open breakouts, etc.): no cost-tested evidence found. Viko's own gold tests of Asian-range, London and NY ORB, prior-day break and fade, all failed (228 trials, 0 passes).

Net evidence: only the fix pattern has strong academic backing, and it is small (about 2.5 bp gross) against about 1 bp ECN cost.

## (d) Practice setups and the profit-day question

Computed in Python, 40,000 simulated paths per cell. "Real edge" means the assumed gross edge is true; "zero edge" means gross 0 and only costs. Payoffs are my assumptions; not a forecast.

| Setup | Exact rule | Assumed cost | Assumed real gross edge | P(day>0) real / zero | P(week>0) real / zero | P(4 weeks>0) real / zero |
|---|---|---|---|---|---|---|
| S1 EURUSD pre/post London-fix | Enter 15:30 London in the direction of the post-fix reversal as measured by the Krohn W-shape: sell USD into 15:30 to 15:55 buy-pressure, hold to about 16:30. Stop 10 pips (1R), no target, time exit 16:30. One trade a day, skip Friday after 15:00 and news days. Repeat on GBPUSD/USDJPY only after EURUSD logs 100 trades. | 1.0 pip = 0.10R | +0.15R (1.5 pips) | 0.52 / 0.46 | 0.55 / 0.40 | 0.60 / 0.31 |
| S2 Gold London/NY overlap | Trade only 12:30 to 16:00 UTC (spread 0.08 to 0.15). Stop = 1 x 1h ATR (about 7 USD), target 2R, break the previous 1h high or low in the direction of the daily trend (close above or below the 20-day EMA). One trade a day. Exit at 16:30 UTC at the latest. | 0.5 USD = 0.07R | +0.10R | 0.37 / 0.34 | 0.60 / 0.54 | lumpy, about 0.46 / 0.34 |
| S3 EURUSD local-hours drift | Sell EURUSD at 07:00 UTC, buy at 13:30 UTC (the Breedon and Ranaldo pattern), 12 pip stop, close at 12:00 and 16:30 UTC. Two trades a day. | 1 pip = 0.083R | +0.08R | 0.50 / 0.44 | 0.50 / 0.37 | 0.49 / 0.25 |
| Reference: S1 at Viko's 4.4 pip cost | same | 0.44R | same | 0.38 / 0.31 | 0.23 / 0.13 | 0.08 / 0.01 |

Honest reading for the withdrawal goal:
- Daily profit share is roughly the win rate. A genuine edge lifts it by only about 3 to 6 points. S2 has about a 37% daily hit rate by construction (2R target), so most days lose; its weeks are profitable more often (60%) because losses are small.
- Weekly profit share with a real edge is 50% to 60%; a trader with zero edge still has a profitable week 37% to 54% of the time. One good week proves nothing. A rule like "withdraw each profitable week" would trigger often under pure luck, and the owner should expect about 4 in 10 weeks to be losses even with a real edge.
- Withdrawal policy that fits the numbers: withdraw only realised profit above the account's starting balance at month-end, never intra-week, and after at least 100 practice trades per setup (CLAUDE.md bar).
- Setups need to be practised on demo or paper first: all three are weak or unproven in 2026. Treat S1 as the lead, S2 as the gold practice since Viko already has gold data, and S3 as a measurement exercise.

## (e) Gaps
- Kenyan-entity ECN pricing: Exness KE Raw/Zero commission for gold, HFM Zero, Pepperstone Kenya Razor all unverified; all figures above are global-entity or marketing numbers. Real fills include slippage and requotes that no page shows.
- Spread by session for EURUSD, GBPUSD, USDJPY: no primary source found. Gold session spreads are a blog's unmeasured ranges.
- ATR values are my assumptions; they should be measured from M5/H1 data (Dukascopy via the lab).
- Which cost model the 561 rules used for FX (not verified).
- The fix effect after 2015 (window moved to 5 minutes) is untested in the paper; weaker in 2014 to 2019. Post-2019 is unknown.
- I did not read Elaut et al., Neely and Weller, or Menkhoff on carry this run.
- Taxes, M-PESA, and swap-free/leverage rules in Kenya: see research3/01.

## (f) Sources
- Pepperstone spreads, swaps, commissions: https://pepperstone.com/en-eu/trading/spreads-swaps-commissions/
- Pepperstone Cost and Charges PDF June 2026 (via research3/01-kenya-costs-verified.md)
- IC Markets Raw Spread account: https://www.ic.com/en/trading-accounts/raw-spread-account ; spreads: https://www.ic.com/sc/en/trading-pricing/spreads
- BestBrokers IC Markets fees: https://www.bestbrokers.com/reviews/ic-markets/spreads-fees-and-commissions/
- CompareForexBrokers Pepperstone spreads: https://www.compareforexbrokers.com/reviews/pepperstone-review/fees/spreads/
- Investors Centre Pepperstone gold costs: https://www.theinvestorscentre.co.uk/reviews/pepperstone-review/gold-trading-costs/
- Exness Kenya account types: https://www.exness.ke/blog/exness-account-types ; commodities: https://www.exness.ke/commodities
- FXNX XAUUSD session spreads (unverified): https://fxnx.com/en/blog/xauusd-spread-mt5-typical-peak-session-averages
- Krohn, Mueller, Whelan, JF 2024: https://econpapers.repec.org/RePEc:bla:jfinan:v:79:y:2024:i:1:p:541-578 ; working paper: https://www.bankofcanada.ca/wp-content/uploads/2021/10/swp2021-48.pdf
- Breedon and Ranaldo, JMCB 2013: https://econpapers.repec.org/RePEc:wly:jmoncb:v:45:y:2013:i:5:p:953-965 ; https://www.snb.ch/en/mmr/papers/id/working_paper_2011_04
- Melvin and Prins 2015: https://ideas.repec.org/a/eee/finmar/v22y2015icp50-72.html
- Viko files: app/src/engine/costs.ts; lab/dtcosts.ts; lab/research/daytrading/PREREG.md; round3-results-2026-12-12.txt; rethink-2026-12/02-intraday-evidence.md
