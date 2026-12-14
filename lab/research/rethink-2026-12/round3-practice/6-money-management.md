# 6. Money management for a capped Viko practice account (USD 100-500)

Scope: risk of ruin, drawdown, min-lot constraints, prop-firm rules, weekly P&L odds, and (per coordinator update) withdrawal policies for a small account where the owner wants profits out within hours, daily and weekly.
Code: `/home/claude/research4/py/` (`sim_ruin.py`, `sim_withdraw.py`, `minlot.py`, `minlot2.py`, `notional.py`). Seeded RNG (20261214). Research only; no repo files touched.

## (a) Verified findings

**Sources and facts (VERIFIED from fetched pages unless noted)**
- Prop-firm rule examples (BabyPips challenge-rules page): profit targets 8-10% (phase 1) and 4-5% (phase 2); a 5% daily-loss example and a 10% max-drawdown example; minimum trading days of 4-10, with the stated purpose of stopping a pass by "gambling" in one session; many firms bar holding trades within 2-5 minutes of NFP, FOMC or CPI; some disallow weekend holds, "particularly for forex"; some cap one day at 40-50% of total profit. Source: https://www.babypips.com/prop-firms/challenge-rules . The FTMO-specific figures were not verified (search returned no rule text).
- ESMA retail CFD leverage caps, applied from 1 August 2018: majors 30:1; non-major FX, gold and major indices 20:1; other commodities 10:1; single equities 5:1; crypto 2:1; forced close-out at 50% of required margin. Source: https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options
- Gold contract: where 1 lot = 100 oz, 0.01 lot = 1 oz, so a $1 gold move is $1 on 0.01 lot. The page says brokers differ and to check the symbol spec. Gold at 4,024.32 on 22 Oct 2026 and an average 2026 day of about 12% of $1,000 on 0.01 lot (about $120, roughly 3% of price) come from one blog, so UNVERIFIED as market data. Source: https://www.mql5.com/en/blogs/post/779060
- Cent accounts: balance denominated in US cents, no minimum deposit, higher spreads, and many brokers cap size. The page gives the minimum position as 0.0001 of a standard lot. How that maps to a 0.01 lot per broker is UNVERIFIED. Source: https://en.wikipedia.org/wiki/Cent_accounts
- Day trading (Brazilian equity futures, entrants 2013-2015): 97% of those who persisted more than 300 days lost money; 1.1% earned more than the Brazilian minimum wage. Source (abstract): https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101
- Retail loss share: 74.2% of German retail turbo-certificate traders lost money in 2019-2023 (BaFin, as reported). Not spot FX. Source: https://www.financemagnates.com/forex/regulation/cfds-account-for-35-of-eu-retail-complex-product-trades-esma-finds/

**Min-lot arithmetic (computed; ATR values are ASSUMED, UNVERIFIED)**

Assumptions: gold 4,024.32; EURUSD 1.15; EURUSD 1h ATR 9.5 pips; gold 1h ATR 0.35%; 15m and daily as in `minlot2.py`.

| Instrument, TF (assumed ATR) | Min $ risk at 0.01 lot | Balance for 1% risk | Balance for 0.5% risk |
|---|---|---|---|
| XAUUSD 15m (0.15%) | $6.04 | $604 | $1,207 |
| XAUUSD 1h (0.35%) | $14.09 | $1,409 | $2,817 |
| XAUUSD D1 (1.1%) | $44.27 | $4,427 | $8,854 |
| EURUSD 15m (~5 pips) | $0.52 | $52 | $103 |
| EURUSD 1h (9.5 pips) | $1.09 | $109 | $218 |
| EURUSD D1 (~60 pips) | $6.90 | $690 | $1,380 |

Largest 1xATR stop the account can carry at 0.01 lot:
- USD 100: 0.5% risk allows $0.50 gold / 5 pips EURUSD; 1% allows $1.00 / 10 pips.
- USD 200: 1% allows $2.00 / 20 pips.
- USD 500: 1% allows $5.00 / 50 pips.

Effective leverage forced by the 0.01 lot minimum (computed, `notional.py`):

| Balance | 0.01 XAUUSD notional $4,024 | 0.01 EURUSD notional $1,150 |
|---|---|---|
| USD 100 | 40.2x | 11.5x |
| USD 200 | 20.1x | 5.75x |
| USD 500 | 8.0x | 2.3x |

Reading: gold on a 1h or daily stop is infeasible below roughly $1,400 at 1% risk. At USD 100 even the minimum EURUSD lot is about 11.5x effective leverage, above the 10:1 cap I would otherwise propose. The minimum lot, not the risk rule, is the binding constraint.

## (b) Simulation tables

### B1. Ruin and drawdown, fixed fractional risk (`sim_ruin.py`, 20,000 paths, 52 weeks, b = 1.5, loss = -1R)
Probabilities in %. Edge = R per trade after costs (assumed).

| Edge (R) | Risk | Trades/wk | P(max DD >= 30%) | P(max DD >= 50%) | P(end year <= -30%) | P(end year <= -50%) | Median end multiple |
|---|---|---|---|---|---|---|---|
| 0.0 | 0.5% | 10 | 1.9 | 0.0 | 0.7 | 0.0 | 0.99 |
| 0.0 | 1.0% | 10 | 41.9 | 3.1 | 13.2 | 0.9 | 0.96 |
| 0.0 | 2.0% | 10 | 94.0 | 49.0 | 34.3 | 17.0 | 0.86 |
| +0.1 | 0.5% | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 1.29 |
| +0.1 | 1.0% | 10 | 4.8 | 0.0 | 0.2 | 0.0 | 1.62 |
| +0.1 | 2.0% | 10 | 60.1 | 6.5 | 1.4 | 0.2 | 2.44 |
| +0.2 | 1.0% | 10 | 0.1 | 0.0 | 0.0 | 0.0 | 2.67 |
| +0.2 | 2.0% | 10 | 20.3 | 0.3 | 0.0 | 0.0 | 6.92 |

With b = 2.0 the zero-edge case is harder: at 1% risk and 10 trades/week, P(end year <= -30%) is 17.9% and P(end year <= -50%) is 2.0%. Zero edge also has a median below 1.0 because of compounding drag. At 2% risk, zero edge loses 50% of the account in roughly 1 in 6 years of trading.

### B2. Weekly P&L odds (`sim_ruin.py`, 1% risk)

| Edge (R/trade) | Payoff b | 5 trades/wk: % weeks positive | 10/wk | 15/wk |
|---|---|---|---|---|
| 0.0 | 1.5 | 31.8 | 36.6 | 38.9 |
| +0.1 | 1.5 | 38.9 | 47.0 | 51.6 |
| +0.2 | 1.5 | 46.2 | 57.3 | 63.9 |
| 0.0 | 2.0 | 53.9 | 44.0 | 38.2 |
| +0.1 | 2.0 | 60.3 | 53.2 | 49.1 |
| +0.2 | 2.0 | 66.3 | 61.7 | 59.7 |

"Profit every week" is not a realistic target. Even at +0.2R with 10 trades per week, about four weeks in ten are negative, and with a zero edge and 1.5R payoffs only a third of weeks are positive. The shape of the payoff matters as much as the edge.

### B3. Withdrawal policies (`sim_withdraw.py`, 20,000 paths, 252 trading days, 2 trades/day, risk 0.5% of equity unless noted)

Policies: `none` (never withdraw); `daily_pos` (withdraw every positive day's P&L, no high-water-mark protection); `daily_hwm` (at each day close withdraw equity above the deposit); `weekly_hwm` (Friday close, same rule); `monthly_hwm` (month end, same rule). HWM = deposit. Survival = equity never below 50% of deposit.

Min-lot handling: `skip` = no trade when 0.5% or 1% of equity is below $1.09 (the EURUSD 1h minimum); `force` = raise risk to $1.09 (over-risks a small account).

| Deposit | Edge | Sizing | Policy | Survive % | Median withdrawn (USD/yr) | Mean withdrawn per week (USD) | % days with withdrawal | Median final equity |
|---|---|---|---|---|---|---|---|---|
| 100 | 0.1 | force | none | 99.9 | 0 | 0 | 0 | 155.6 |
| 100 | 0.1 | force | daily_pos | 0.0 | 64.9 | 1.31 | 19.9 | 49.9 |
| 100 | 0.1 | force | daily_hwm | 99.4 | 61.0 | 1.23 | 18.2 | 95.1 |
| 100 | 0.1 | force | weekly_hwm | 99.6 | 60.0 | 1.19 | 5.2 | 95.6 |
| 100 | 0.2 | force | daily_pos | 0.0 | 85.6 | 1.74 | 24.7 | 49.9 |
| 100 | 0.2 | force | weekly_hwm | 100.0 | 111.7 | 2.20 | 8.7 | 98.4 |
| 200 | 0.1 | skip (1%) | daily_pos | 100.0* | 119.0 | 2.40 | 26.4 | 108.3 |
| 200 | 0.1 | skip (1%) | daily_hwm | 100.0 | 106.2 | 2.14 | 17.9 | 190.9 |
| 200 | 0.1 | skip (1%) | weekly_hwm | 100.0 | 105.0 | 2.12 | 5.2 | 192.1 |
| 200 | 0.1 | skip (1%) | monthly_hwm | 100.0 | 104.3 | 2.13 | 2.8 | 200.0 |
| 500 | 0.0 | skip | daily_pos | 0.3 | 250.1 | 5.00 | 49.4 | 247.9 |
| 500 | 0.0 | skip | weekly_hwm | 100.0 | 37.6 | 0.93 | 2.0 | 458.4 |
| 500 | 0.1 | skip | daily_pos | 10.1 | 330.1 | 6.58 | 60.5 | 247.9 |
| 500 | 0.1 | skip | daily_hwm | 100.0 | 135.9 | 2.75 | 18.1 | 488.8 |
| 500 | 0.1 | skip | weekly_hwm | 100.0 | 134.6 | 2.71 | 5.2 | 490.1 |
| 500 | 0.1 | skip (1%) | daily_pos | 0.0 | 327.9 | 6.61 | 30.4 | 247.4 |
| 500 | 0.2 | skip | daily_pos | 57.5 | 423.5 | 8.36 | 70.8 | 252.9 |
| 500 | 0.2 | skip | weekly_hwm | 100.0 | 254.9 | 5.05 | 8.8 | 496.2 |
| 500 | 0.2 | skip | monthly_hwm | 100.0 | 256.3 | 5.12 | 4.0 | 500.0 |

\* At $200 with `skip` and 1% risk, 61.5% of days were stalled (below minimum size). The account froze near $100 rather than failing. "Survive" here is loose: equity never fell below 50% of deposit.

Total value (withdrawn plus final equity, mean, USD):
- Deposit 200, edge 0.1, 1%, force: none 330.6; daily_hwm 295.9; weekly_hwm 296.4; monthly_hwm 300.3; daily_pos 232.5 (and dead).
- Deposit 500, edge 0.1, 0.5%, skip: none 644.3; daily_hwm 622.4; weekly_hwm 624.2; monthly_hwm 626.2; daily_pos 580.1.
- Deposit 500, edge 0.0: all policies about 500.

Reading:
1. Withdrawing every positive day is the one policy that kills small accounts. Losing days are not refilled, so equity ratchets down; the account then cannot size a trade at 0.5% or 1% and either freezes or fails. At zero edge the daily-profit policy has 0.2-0.3% survival at $500.
2. A high-water-mark sweep keeps survival near 100% and captures most of the cash. At $500 with +0.1R, weekly HWM sweeps about $2.70 per week (about $135 a year, 27% of the deposit). At $200 with 1% risk, about $2.10 per week.
3. Withdrawing costs expected growth. Total value falls from 644 (no withdrawals) to 624-626 under HWM policies at $500, a small but real cost. The daily-profit policy costs about 10% of total value and carries most of the ruin risk.
4. At zero edge, HWM sweeps still pay out roughly $1 per week from lucky highs. That is variance, not income. Each withdrawal leaves a smaller base for the next lucky run.
5. Monthly and weekly HWM sweeps differ little in survival or total value. Daily HWM pulls about 2-3x more per week in the account's stalls and early growth, at a slightly higher total-value cost.
6. The minimum lot forces a choice: at $100 and 0.5%, EURUSD 1h cannot be sized without going above 1%. The `skip` rule stops all trades at zero edge ($100 never trades). This is a feature, not a bug, but it means the owner's "profit daily" expectation cannot be met at $100 without over-risking.

Expected daily/weekly income, realistic case (edge +0.1R, 2 trades/day, 0.5-1% risk, HWM sweep): about $1-3 per week at $100-500. Positive days are about 69% of trading days and positive weeks about 47%, both before any withdrawal. These are the raw P&L shares, not the share of days a withdrawal happens.

## (c) Recommended rule set (for the owner's approval; these are proposals, not implemented)

1. **Instrument gate.** Trade EURUSD (or a major) on 1h first. Gold only when `balance x risk >= min $ risk for the planned stop`, i.e. about $1,400 at 1% on a 1h stop. Below that the trade is skipped, never upsized.
2. **Risk per trade.** 0.5% of equity; 0.25% until 100 logged trades. Hard max 1%. Skip, do not round up, when the minimum lot exceeds the risk cap.
3. **Effective leverage cap.** Notional at most 10x equity in total. This blocks gold below about $400 and EURUSD 0.01 below about $115. Use the broker's max-leverage setting to match.
4. **Daily limits.** No new entries after 2 losing trades or -1.5% for the day. Hard stop for the day at -2%. Stricter than the real-money default in CLAUDE.md (3%).
5. **Weekly limit.** Stop for the week at -4% of the week-start balance.
6. **Drawdown from high-water mark.** -10%: pause, owner review, risk halves. -20%: account stops; resume only by owner confirmation.
7. **Max trades.** 2 per day and 1 open position at a time while balance is under $1,000.
8. **News.** No new entries 30 minutes before or after high-impact USD/EUR events (NFP, CPI, FOMC, ECB). Close before NFP and FOMC. Stricter than prop firms' 2-5 minute rule; the reason is gap risk, not evidence of edge.
9. **Weekend.** Flat by Friday close.
10. **Withdrawal policy.** Use a weekly high-water-mark sweep: at Friday close, move equity above the deposit to a separate ledger. Daily HWM is an acceptable alternative for the owner's "daily" wish. Do not use the withdraw-every-profit-day policy. In the simulation it had 0-10% survival at $100-500 for edge 0.1R or lower and 0.5-1% risk (except $200, where the account stalled near $100 instead of failing, which is not a safe outcome either). Also: withdrawals only from the HWM excess, never from the deposit.
11. **Step-up.** Raise the deposit or risk tier only after 3 months with no rule breach, at least 100 logged trades with positive R after costs in both halves of the data, and no single trade above 40% of the week's profit (the prop-firm consistency idea).
12. **Scoring.** Score in R, not USD, so the honest scoreboard is not driven by the lot minimum.

## (d) Gaps

- Prop-firm rule effectiveness: no study found on whether daily caps or news blackouts improve results. Only the rule descriptions are verified. The daily-cap benefit is reasoning (tail and tilt control), not measured.
- Gap risk and slippage: the simulation uses exactly -1R losses. A 1.2R loss on gold or news days is not modelled.
- ATR and contract sizes: ATR is assumed. Contract specs (0.01 lot = 1 oz gold, 1,000 EUR EURUSD) and the cent-account lot mapping need the actual broker spec.
- Spread: spread is included only as a % of 1R (about 9% of 1R for EURUSD 1h, about 3% for gold 1h), not per trade in the sims.
- Edge realism: 0.1-0.2R is an assumption. The retail base rates above (74% of CFD/turbo traders losing; 97% of persistent day traders losing) suggest the planning case should be 0R, not +0.2R.
- Taiwan and other retail day-trader studies were not checked.

## (e) Sources

- BabyPips, prop-firm challenge rules: https://www.babypips.com/prop-firms/challenge-rules
- ESMA, final product intervention on CFDs and binary options: https://www.esma.europa.eu/press-news/esma-news/esma-adopts-final-product-intervention-measures-cfds-and-binary-options
- MQL5 blog, 0.01 lot of gold (exposure and daily range): https://www.mql5.com/en/blogs/post/779060
- Wikipedia, cent accounts: https://en.wikipedia.org/wiki/Cent_accounts
- Chague, De-Losso, Giovannetti, "Day Trading for a Living?" (SSRN abstract): https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101
- Financemagnates, BaFin retail turbo figure: https://www.financemagnates.com/forex/regulation/cfds-account-for-35-of-eu-retail-complex-product-trades-esma-finds/
