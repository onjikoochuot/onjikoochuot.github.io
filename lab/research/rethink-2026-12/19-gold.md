# 19 - Gold: drivers, anomalies, and what a small Viko account could run

Research date: 2026-12-14. Research only; no repo files touched.

Search budget note: the WebSearch budget ran out after 12 searches, shared with other agents. I could not search for retail gold-trader practice, GDX-versus-gold studies, the LBMA fix literature, or 2026 ETF flow data. Those gaps are flagged below rather than filled from memory.

## 1. Findings

### 1a. Real yields and gold: strong before 2022, broken since
- Erb and Harvey, "The Golden Dilemma" (Financial Analysts Journal 2013; NBER w18706): month-end 10-year TIPS real yield vs real gold price from 1997 shows a correlation of about -0.82. The UK sample gives about -0.31 over a longer window, explaining about 9% of variance. The authors say correlation is not causation. Gold is a poor short-term inflation hedge, and trailing 10-year real gold returns were negative from 1988 to 2005. Gold/CPI was 7.3 in March 2012 against a long-run average near 3.2; reversion over 10 years would imply roughly -6% a year nominal. The authors also note a time trend fits recent real prices about as well as the real-yield story. URLs: https://www.nber.org/papers/w18706 and https://people.duke.edu/~charvey/Research/Published_Papers/P113_The_golden_dilemma.pdf
- RBC Wealth Management, "Gold's regime change?": R-squared between gold and 10-year TIPS was 69% for 1997-2004 and 84% for 2005-2021. It fell to about 3% in 2022-2023 and about 7% since 2024, while gold rallied with flat real yields. The article ties this to central-bank buying above 1,000 tonnes a year in 2022-2024 (vs a 473-tonne average over 2010-2021), and to the 2022 freeze of Russian reserves. It recommends gold as a strategic holding rather than a tactical trade. URL: https://www.rbcwealthmanagement.com/en-us/insights/golds-regime-change
- Implication: the textbook gold-versus-real-yield trade has lost most of its explanatory power in the last four years. A rule built on it would be fitted to the old regime.

### 1b. Official and investment demand (World Gold Council, full year 2025)
- Central bank net purchases: 863.3 tonnes in 2025, down 21% from 1,092.4 tonnes in 2024. Q4 2025 was 230 tonnes, up 6% on Q3's 218. Poland was the largest buyer (102 t in 2025, to 550 t total). Kazakhstan bought 57 t, its highest annual figure on record since 1993. Brazil re-entered. China's central bank added 27 t for the year. Singapore, Russia, the Bundesbank and Jordan were net sellers. The report says unreported buying made up 57% of the annual total and expects the trend to continue into 2026. URL: https://gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025/central-banks
- Total demand: about 5,002 t including OTC, worth US$555bn (+45%). Total investment was 2,175.3 t (+84%). ETFs and similar products took 801.2 t, against -2.9 t in 2024. Bar and coin demand was 1,374.1 t, a 12-year high. Jewellery fell 19% to 1,638.0 t. Technology was 322.8 t. The 2025 average price was US$3,431/oz (+44%), with a Q4 average of US$4,135/oz. The page body does not discuss China or India beyond keywords. URL: https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025
- Note the Kitco piece (https://www.kitco.com/news/article/2026-02-04/central-banks-buy-19t-gold-december-total-328t-2025-averaging-27tm-world) gives a 2025 central-bank total of 328 t. That is a different data series (reported-only figures), and it should not be mixed with the 863 t WGC total in any model.
- Implication: investment demand, especially ETF flows, is now the most price-reflexive part of demand. Official buying is persistent but reported with a lag and partly hidden, so it is a poor daily signal.

### 1c. Calendar and microstructure anomalies in gold
- Overnight vs day: Blose and Gondhalekar (Applied Economics Letters, 2014, DOI 10.1080/13504851.2014.922661) found COMEX gold front-month overnight returns significantly positive and daytime returns significantly negative over 1985-2012. The gap has weakened over time but remains. URL: https://ideas.repec.org/a/taf/apeclt/v21y2014i18p1269-1272.html
- A practitioner test (QuantifiedStrategies, undated Substack, test period not stated on the page): buying GLD at the close and selling at the next open gave about 11.4% a year vs 11.8% for buy-and-hold. Average overnight gain was about 0.04% per trade; intraday-only was described as essentially flat. GDX overnight averaged about 0.11% per trade, and the author judged the edge likely too small after costs. A filtered version reportedly made 836 trades at about 0.15% each, with rules behind a paywall and no out-of-sample test. URL: https://quantifiedstrategies.substack.com/p/a-quantitative-look-at-the-gold-overnight
- Turn of month: I could not read the IBKR campus article (the fetch was refused). An arXiv paper on turn-of-year gold decomposition exists (https://arxiv.org/abs/2003.11027) but I did not fetch it, so I cannot quote its numbers.
- Pre-FOMC drift: the best-known paper I checked (NY Fed / NBER w25817, Lucca and Moench) is about S&P 500 futures, not gold. It finds 27.1 bp on average from the 4 pm close to five minutes before announcements (t = 5.95) vs 1.1 bp on non-FOMC days, but the drift is weaker after 2011 (8.9 bp, not significant). URL: https://www.nber.org/system/files/working_papers/w25817/revisions/w25817.rev0.pdf. Gold is untested in what I read.
- London fix: I found only the benchmark description (LBMA and ICE pages). I found no independent out-of-sample study of fix-time effects, so I cannot rate that anomaly.

### 1d. Trend persistence
- A commodity time-series momentum study (1970 to August 2015, 22 S&P GSCI-based indices, not single contracts) found the 12-1 rule (12-month lookback, one month skipped, one-month hold) earned 9.25% a year with a Sharpe of 0.57. Longer holds lost edge: 4.41% at 3 months, 2.18% at 6 months, roughly zero at 24 months. Transaction costs were not modelled and no out-of-sample test was reported. Gold appeared only in descriptive stats (mean -1.72%, volatility 15.57%). URL: https://pure.manchester.ac.uk/ws/portalfiles/portal/39718724/The_Trend_is_Your_Friend_Time_Series_Momentum_Strategies_Across_Equity_and_Commodity_Markets.pdf
- Viko's own rule already uses daily trend (close above 200-day EMA, wave-3 entries), so commodity trend is partly tested. Gold-only results are not visible in my sources.

### 1e. Gold/silver ratio
- An industry-style report (silverinstitute.org host, publisher not named in the text I received) gives a long-run equilibrium of about 59.65:1 from monthly data 1970 to May 2026. Johansen cointegration was significant, and deviations halved in about 17.3 months, with gold doing most of the adjusting. Monthly median since 1971 was 62.9:1. The ratio hit 45.6 in January 2026 and reportedly about 70 at end-June 2026. Past deviations above 20% reverted in 1980-2020, but the January 2026 episode did not follow that pattern. The report says a post-2022 regime shift may be under way. URL: https://silverinstitute.org/wp-content/uploads/2026/07/Is-the-Gold-Silver-Ratio-Relevant-Today.pdf
- The ratio is a slow, in-sample relationship (half-life about 17 months). Out-of-sample tests were not shown. Treat it as context, not an entry signal.

### 1f. Gold vs miners
- I found industry pages (VanEck, Nasdaq) describing miners as levered to gold, but no quantified study of GDX-versus-gold returns or of the cost of that leverage. Unverified.

### 1g. Practitioners
- Not verified. The Reddit and practitioner search did not run. I will not describe trader horizons or tools from memory.

## 2. Evidence quality

- Strongest: Erb and Harvey, and the WGC data. Peer-reviewed or primary, but Erb and Harvey predate 2022 and their real-yield result is in-sample.
- Moderate: Blose and Gondhalekar (1985-2012 overnight gap, peer-reviewed, costs not the focus). Lucca-Moench pre-FOMC (strong t-stat, equities only, decays after 2011).
- Weak: the QuantifiedStrategies overnight page (no test period, no costs, no out-of-sample, paywalled rules). The silver-ratio report (industry-commissioned, monthly data, in-sample). The commodity momentum paper (index-level, no costs, no out-of-sample).
- No source I read gives a cost-adjusted, out-of-sample result for an intraday gold rule. That matches the lab's own 156-rule failure.

## 3. Ideas for Viko

### Idea 1 - Report gold on its own inside the existing daily rule
- How: split the current daily approval rule's trades by instrument class and report XAU separately, with the 70/30 time split, costs, and the lab's 100-trade minimum per half.
- Benefit: the owner's main goal is gold, and the current +0.23R is pooled across stocks, indices and commodities. Gold's own number may be much better or worse.
- Risk: gold may have too few daily trades to clear the 100-per-half minimum. If so, the answer is "not enough evidence", not "it works".
- Test: lab script filter on instrument = gold; log in lab/research/README.md; run audit.py.

### Idea 2 - Use gold's own overnight gap as a timing filter, not a standalone rule
- How: for trades the existing rule already approves, test whether entering at the previous close (not the next open) or avoiding entries with a large overnight gap changes expectancy after realistic gold spreads.
- Benefit: uses the approval rule's trade count rather than creating a new high-frequency system, respecting the owner's one-approval-a-day goal.
- Risk: the overnight effect is small (about 0.04% per trade in the one practitioner test). Spreads in a retail gold CFD could wipe it out. Expect failure unless costs are very low.
- Test: only accept if it holds on both halves, t >= 2, after costs in costs.ts.

### Idea 3 - A slow real-yield regime gate, tested with its own failure in mind
- How: add a 10-year TIPS trend (e.g., price-of-gold vs 6-month change in real yield) as a gate on gold approvals only. Test on pre-2022 and post-2022 halves separately.
- Benefit: it has a clear economic story and is cheap to compute.
- Risk: RBC shows the correlation collapsed to about 3% in 2022-2023 and 7% since 2024. A gate fitted on 1997-2021 will likely fail on the newer 30%. That result is still useful: it would stop the owner building on a dead relationship.
- Test: data from a free source (FRED TIPS series, check licence before use); must pass both halves.

### Idea 4 - Gold/silver ratio as a relative-value filter on gold trades
- How: only take gold approvals when the 52-week gold/silver ratio is above its own rolling median (or below, whichever the lab supports), computed from a point-in-time series.
- Benefit: slow, cheap, interpretable.
- Risk: the reversion half-life (about 17 months) means very few independent signals. At monthly frequency the sample is likely too small to reach 100 trades per half. It may fail on sample size alone.
- Test: run only if the lab can source silver daily data; otherwise drop.

### Idea 5 - Calendar overlay test on gold approvals (pre-FOMC and turn-of-month)
- How: tag each approved gold entry by whether it falls within the 2 days before an FOMC announcement or the last/first 2 trading days of the month. Compare expectancy across tags on both halves.
- Benefit: calendar dates are known in advance, so there is no look-ahead, and the test is cheap.
- Risk: the pre-FOMC evidence is for equities and has weakened since 2011. Gold may show nothing. Multiple-testing risk is high: test only the two preregistered windows.
- Test: preregister the windows in lab/research/README.md before running.

### Idea 6 - Hard cap on gold exposure, not a new signal
- How: because ETF flows drove 801 t of 2025 demand and gold moved 44% in 2025, gold risk is regime-driven. Lower the per-trade risk or cap combined gold exposure in the same Monte Carlo audit the rules already use.
- Benefit: protects the account against the reflexive part of gold demand without any forecasting claim.
- Risk: lower returns in good regimes; it is a risk control, not an edge. Needs owner approval because it changes default sizing.
- Test: audit.py with the 95th-percentile drawdown test at the default risk.

## 4. What a small retail account can realistically run

- Daily, approval-rule trades on gold, sized at the default 0.5% risk, with the stop-loss, costs and trailing stop the app already applies. This is the only gold approach in my sources that the lab can test without new rules.
- A monthly review of the central-bank and ETF data for context, not as a trigger.
- Avoid intraday gold rules: the lab's 156 failures and the thin overnight edge both point the same way.
- Check which gold instruments the owner can actually access and the spread on each before any test; my sources do not cover Kenyan broker access or spreads.

## 5. Sources

- Erb, C. and Harvey, C., "The Golden Dilemma" (NBER w18706; FAJ 2013): https://www.nber.org/papers/w18706 ; https://people.duke.edu/~charvey/Research/Published_Papers/P113_The_golden_dilemma.pdf
- RBC Wealth Management, "Gold's regime change?": https://www.rbcwealthmanagement.com/en-us/insights/golds-regime-change
- World Gold Council, central banks FY2025: https://gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025/central-banks
- World Gold Council, Gold Demand Trends FY2025: https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025
- Kitco (central bank 328 t, different series): https://www.kitco.com/news/article/2026-02-04/central-banks-buy-19t-gold-december-total-328t-2025-averaging-27tm-world
- Blose and Gondhalekar (2014), overnight gold returns: https://ideas.repec.org/a/taf/apeclt/v21y2014i18p1269-1272.html
- QuantifiedStrategies, gold overnight strategy: https://quantifiedstrategies.substack.com/p/a-quantitative-look-at-the-gold-overnight
- Lucca and Moench, pre-FOMC drift (NBER w25817 rev0): https://www.nber.org/system/files/working_papers/w25817/revisions/w25817.rev0.pdf
- Commodity time-series momentum (1970-2015): https://pure.manchester.ac.uk/ws/portalfiles/portal/39718724/The_Trend_is_Your_Friend_Time_Series_Momentum_Strategies_Across_Equity_and_Commodity_Markets.pdf
- Gold/silver ratio report: https://silverinstitute.org/wp-content/uploads/2026/07/Is-the-Gold-Silver-Ratio-Relevant-Today.pdf
- Not fetched or blocked: IBKR turn-of-month article (access refused); arXiv 2003.11027 (listed, not read).
