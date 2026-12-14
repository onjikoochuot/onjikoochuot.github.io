# The profitable minority of retail FX / CFD / gold traders

Research only. Date 2026-12-14. Tags: VERIFIED = number read on the page of the cited source (URL in section e). UNVERIFIED = read only in a secondary source or snippet, or not read. Calculations were done in Python and are labelled COMPUTED.

## Short answer

1. In every dataset I could read, a minority of retail FX/CFD accounts is in profit at any one time (roughly 13% to 33%). That minority shrinks the longer you follow people and the more they trade.
2. I found no verified retail FX/CFD group with steady daily or weekly profits. The best verified group (Taiwan day traders in the top 500 of the previous year) had a positive edge, but a daily Sharpe of only 0.21. That implies roughly 58% positive days and 68% positive weeks (COMPUTED, model-based, in-sample).
3. "Profit every day/week" is not a realistic target. Even the winners are down on about 4 in 10 days and 3 in 10 weeks. Frequent withdrawals mean withdrawing from an account that will be down on many of those occasions.

## (a) Verified findings

### Share profitable at a point in time

| Dataset | Result | Status |
|---|---|---|
| ASIC REP828, 52 Australian CFD issuers, FY24 retail clients (195,386) | 68.42% lost, 29.27% profited, 2.32% flat (Table 2). 67% of new clients who first traded in Q1 FY24 had stopped by year-end. 19% of profitable active traders (50+ positions a month) lost money after fees. | VERIFIED |
| Total retail net result, same report | Net loss $458.01m vs net profit $172.33m. About 5% of clients were profitable before fees but lost after fees. | VERIFIED |
| Ben-David, Birru, Prokopenya (Polish FX broker, 3,103 traders, 1.1m trades, 2010-12) | 16.21% profitable when they left the sample. 44.07% of trader-weeks profitable. 62.76% of trades won. Average trade return -0.035%. Median stay 155 days. | VERIFIED |
| Heimer & Simon (myForexBook, 3,117 traders with 25+ trades, 2009-10, 111,928 trader-weeks) | Mean weekly return -0.028 (median 0.00). Average leverage 8.6x. | VERIFIED |
| Heimer 2014 (1,071 traders, leverage cap) | Mean trade lost about 0.2%. Each extra unit of leverage goes with about -0.016% per-trade return. The 2010 US cap (50:1) raised per-trade return 0.10-0.15 points vs Europe. | VERIFIED |
| Forman & Horton (about 5,349 accounts, social network) | Traders profitable in 38.9% of quarters. Mean monthly return -5.94%, median -1.83%. Median active life about 3 months. | VERIFIED |
| Davison (secondary review of Heimer & Simon, competitions and CFTC-reported broker data) | 21.0% profitable at period end. 75% of participants quit in two years. US broker accounts 33.4% profitable, which is just under 20% if closed accounts are counted. | Read in the paper but it is a secondary summary: UNVERIFIED against the original |
| Finance Magnates broker disclosure article (2018) | eToro 35%, Darwinex 31%, Saxo about 29% of clients made money. "70 to 80 percent losing is the norm." | VERIFIED (text only; per-broker charts were images) |
| Hayo & Iwatsubo (Japan survey, 962 traders, self-reported 2017) | Not about share profitable. See (b). | VERIFIED |

### Persistence: do winners stay winners?

- Brazil, Chague, De-Losso, Giovannetti (every person who started day-trading equity futures 2013-15). Read via Quantpedia, a secondary summary of the paper, so UNVERIFIED. The share profitable falls as days traded rise: 29.8% after 1 day, 15.5% for 2-50 days, 8.9% for 51-100, 6.8% for 101-200, 5.4% for 201-300, 3.0% for 300+ days (n=1,551). Only 0.4% to 0.5% beat a bank teller's pay (about US$54/day) and 1.1% beat the minimum wage. The top earner made about $310/day with a daily standard deviation of about $2,560. The abstract on IDEAS (VERIFIED) confirms 97% lost and 0.4% beat the teller wage, and no evidence of learning.
- Taiwan, Barber, Lee, Liu, Odean (1992-2006, about 360,000 day traders a year). VERIFIED. About 13-15% of day traders were net profitable in a typical year. Fewer than 1% (about 1,000) reliably outperformed. Sorting by prior-year performance, the top 500 earned 28.1 bps a day net the next year and the bottom group lost 34.2 bps a day net. Past profitability was the strongest predictor. Even a trader with every trait at the 75th percentile had only about a 25% chance of a positive net result. This is the best evidence that skill exists and persists, but it is stock day trading in a market with low costs, not leveraged FX/CFD.
- Retail FX specifically: Ben-David et al. find past returns do not predict future returns (coefficient -0.02, t = -1.23). Hayley & Marsh (about 100,000 traders, 2.5 years; read from the university summary page) found no learning by doing, average performance slightly worse with experience, and exits after losses. Abbey & Doukas (428 accounts, 2004-09; I could only read the abstract via IDEAS) report positive abnormal returns after costs for their sample, with day traders doing better than others. That is a small, self-selected sample, and I could not read the body.
- Not found: a clean statistic of what share of FX/CFD traders are profitable in year 1, 2 and 3 as the same people. The closest proxies are the Brazil days-traded gradient (3% by day 300), the ASIC 67% first-year dropout, the Heimer & Simon 75% two-year quit rate, and the Taiwan top-group persistence. I would label any "X% stay profitable 3 years" figure for FX as UNVERIFIED.

## (b) What the profitable minority does differently

Evidence is mixed and mostly correlational. I would not build rules from any one line.

- Fewer trades, not more. ASIC reports more trading goes with more losses. Davison's random-entry simulation (self-published, not peer reviewed, UNVERIFIED as science) shows profitable runs falling from 43.4% at 25 trades to 25.0% at 500 trades. Counter-evidence: Taiwan skilled day traders trade a lot, and Abbey & Doukas find active traders did better. The common point is that costs matter: activity only works with a real edge and low costs.
- Lower leverage. Heimer's cap result and Hayo & Iwatsubo (leverage -27,077 yen of profit per unit, not robust) point the same way.
- A written strategy. Hayo & Iwatsubo: having no specific strategy had a large negative link with returns. Self-reported skill and experience also link to profit. Survey data, one year, not causal.
- Longer trade horizon: Hayo & Iwatsubo found a long-term horizon negatively linked to yen profit. This is the opposite of what Viko's lab uses (daily chart). It comes from one Japanese self-report survey, so I would not weigh it against Viko's own data.
- Reward-to-risk well above 1: Davison's simulation (UNVERIFIED) finds edge only appears at reward:risk above about 2-3. Winners in that setup are rare and large.
- Past profitability (Sharpe) and willingness to short are the best Taiwan predictors. Account size, specific pairs, sessions and stop use: I found no verified data for retail FX on these.
- Risk of looking skilled: the Brazil top earner's daily standard deviation was about 8 times the daily mean. Heimer & Simon find that good returns raise trade frequency and risk, which is a loop that loses later.

## (c) Withdrawal focus: how often can profit be taken out?

Question asked by the owner: for the profitable minority, what share of days and weeks are positive, and does any verified group show consistent daily/weekly profit?

Verified direct data:
- Ben-David et al., all traders: 44.07% of trader-weeks profitable, but only 16.21% of traders ended in profit. So even weekly "win rates" in the 40s coexist with net loss.
- Forman & Horton: 38.9% of quarters profitable across all traders.
- No source I read gives the share of positive days or weeks for the profitable subgroup directly.

Computed estimates (COMPUTED in Python, normal-returns assumption, no autocorrelation, so only an indication):

| Group | Daily Sharpe | % positive days | % positive weeks (5d) | % positive months (21d) |
|---|---|---|---|---|
| Taiwan top-500 prior-year group, in-sample Sharpe 0.21 | 0.21 | 58% | 68% | 83% |
| Brazil top earner ($310 mean, $2,560 sd) | 0.12 | 55% | 61% | 71% |

Reading it: the best verified group is positive on 55-58% of days and 61-68% of weeks. That is about 2 to 3 down weeks in 10. They are also the extreme tail (about 1% of traders), measured before they are followed forward, so a new trader should expect lower numbers.

Prop-firm payout data (the nearest thing to "withdraw regularly"), from Finance Magnates reporting FPFX Tech data on over 300,000 accounts: about 14% pass a challenge, about 45% of those reach a payout, so about 7% of traders get paid. COMPUTED 0.14 x 0.45 = 6.3%, close to the reported 7%. Average payout is about 4% of account size, and the CEO says the average funded trader lasts about 22 days (per the Coingape summary). Both are industry figures, not audited, and the period is not stated (UNVERIFIED). Payout is also constrained by firm rules, not only by skill. This suggests that at best a skilled trader sees an occasional payout of a few percent, not daily or weekly cash.

Answer: no verified retail FX/CFD group shows consistent daily or weekly positive results. The verified skilled group is positive roughly three weeks in five to seven in ten, with daily returns tiny compared with daily swings. Withdrawing "within hours, daily, weekly" is not supported by any evidence I found. On a small account the arithmetic also fails: skimming 1% a week from a $1,000 account is $10 a week, and a trader with a few percent a month edge cannot also compound.

Return size and drawdown: I found no verified distribution of annual return or max drawdown for the profitable minority. Taiwan top group: net edge 28 bps a day on day-trading capital in the sample year, which is not an annual figure a new trader can plan on. Marked as a gap.

## (d) Implications for the capped practice account

Measure (computed by code from his own log, not from memory):
- Net result after realistic costs (spread, commission, swap, slippage) per trade, per week and per month, plus count of trades. Report expectancy in R with a confidence interval, and the number of trades needed. Taiwan and Brazil show many trades before skill is visible.
- Share of positive days, weeks and months, shown next to the benchmarks above (about 44% of weeks for all traders, about 61-68% for the best group). A trader who sees 55% positive weeks should not read it as proof.
- Maximum drawdown and the longest losing streak in days and weeks.
- Result vs a benchmark of random entries with the same stop and target rules, and vs T-bills at about 7.5%.
- Trades per week, leverage used, risk per trade, and whether size rose after wins (the Heimer & Simon pattern).
- Persistence test: compare first half vs second half of the record, and only step up after the second half also passes. A past-year winner who is no better than chance next year is the common outcome.

Habits to enforce:
- Fixed small risk per trade, low leverage, a stop on every trade, and a written plan before entry (the one habit with direct support in the Japan survey).
- Cap trades per week; show cost drag per trade on screen. Loss-chasing and size-after-wins should be blocked or flagged.
- No withdrawal of "profit" on a schedule. Withdraw only from a month or quarter where the rolling record clears a stated bar. This avoids selling the lucky streak that loses next.
- Count dropout honestly: the study populations lose 67-75% of new traders within one to two years, so the record should include a "paused or quit" status.

Step-up bar (suggestion for Viko's rule, to be tested, not claimed): at least 100 trades after costs, positive on the older and newer halves, t of 2 or more, and drawdown within a stated limit. This matches the owner's own lab rule.

## (e) Open gaps

- Broker quarterly disclosures over many quarters (ESMA-era EU brokers, FCA, ASIC history) per broker: I read only one 2018 article and the ASIC FY24 report. The Finance Magnates profitability series for US brokers has per-broker tables as images I could not read; the Q4 2012 page gave 89,577 active accounts at 11 brokers only. I did not obtain the CFTC/NFA quarterly figures themselves.
- Verified year-1/2/3 survival of profitable FX accounts. Not found.
- Share of days/weeks positive for the profitable subgroup in real data. Only computed estimates.
- Annual return and drawdown distribution for the winners. Not found.
- Winner traits in retail FX (instruments, gold vs pairs, sessions, stop use, account size): no verified data. Gold-specific retail data: none found.
- Abbey & Doukas body text and the original Chague paper PDF could not be opened (blocked or abstract only). Their figures should be rechecked before citing.
- The Heimer & Simon paper behind the Cleveland Fed link is titled "Facebook Finance" in that PDF; I did not find a paper called "Peer pressure: social interaction and the disposition effect" and did not verify that title.

## (f) Sources

- ASIC Report 828 (Jan 2026): https://download.asic.gov.au/media/tq0he35c/rep828-published-20-january-2026.pdf
- Ben-David, Birru, Prokopenya, NBER w22146: https://www.nber.org/papers/w22146.pdf
- Heimer & Simon, Facebook Finance (Cleveland Fed WP 15-22): https://www.clevelandfed.org/-/media/project/clevelandfedtenant/clevelandfedsite/publications/working-papers/2015/wp-1522-facebook-finance-social-interaction-investing-pdf.pdf
- Heimer, leverage constraints (Cleveland Fed WP 14-33): https://www.clevelandfed.org/-/media/project/clevelandfedtenant/clevelandfedsite/publications/working-papers/2014/wp-1433-can-leverage-constraints-help-investors-pdf.pdf
- Forman & Horton (Warwick WRAP/core): https://core.ac.uk/download/227107775.pdf
- Barber, Lee, Liu, Odean, Taiwan day traders: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf
- Chague et al. abstract (IDEAS): https://ideas.repec.org/p/fgv/eesptd/525.html ; Quantpedia summary (secondary): https://quantpedia.com/retail-day-trading-is-an-uphill-battle/
- Abbey & Doukas abstract (IDEAS): https://ideas.repec.org/a/eee/jimfin/v56y2015icp158-177.html
- Hayley & Marsh summary (Cass/City): https://www.cass.city.ac.uk/faculties-and-research/research/cass-knowledge/2017/november/what-do-retail-fx-traders-learn
- Hayo & Iwatsubo, Kobe DP 1909: https://www.econ.kobe-u.ac.jp/wp/wp-content/uploads/2023/06/1909.pdf
- Davison, Random Trading and the Negative Sum Game (secondary): https://c.mql5.com/forextsd/forum/205/SSRN-id2711214.pdf ; Rising Above Random: https://c.mql5.com/forextsd/forum/210/The Retail FX Trader - Rising Above Random.pdf
- Finance Magnates broker winners 2018: https://www.financemagnates.com/forex/brokers/which-brokers-house-the-most-winning-clients-post-esma/
- Finance Magnates Q4 2012 US report: https://www.financemagnates.com/forex/brokers/q4-2012-forex-traders-profitability-report-us-forex-market-keeps-losing-brokers-and-accounts
- Finance Magnates prop payouts: https://financemagnates.com/forex/analysis/exclusive-only-7-of-300000-prop-trading-accounts-achieved-payouts ; Coingape summary of Velotrade report: https://coingape.com/blog/93-of-funded-prop-traders-never-see-a-payout-a-new-report-explains-why/
