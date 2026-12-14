# 18. Fundamental and positioning data for commodities (CFTC COT, EIA, USDA, gold drivers)

Research only. No code or repo files were changed. Search budget ran out partway through (shared 200-search cap for the turn), so the weather/HDD and COT-index evidence is thinner than the other sections. Gaps are marked.

## 1. Findings and sources

**Hedging pressure and futures returns (academic, mixed).**
- De Roon, Nijman and Veld (Journal of Finance, 2000, vol. 55 no. 3) built a model where futures risk premia depend on hedging pressure in the market itself and in related markets. On 20 futures markets, own and group hedging pressure were significantly related to returns after systematic risk and price pressure. https://ideas.repec.org/a/bla/jfinan/v55y2000i3p1437-1456.html
- Hirshleifer (JFQA, 1989) gives the theory: producer hedging adds to the risk premium through supply and demand shock correlation. Theory only, no numbers. https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/abs/determinants-of-hedging-and-risk-premia-in-commodity-futures-markets/3EC7263007B2DC2318076ED90554639A
- Gorton, Hayashi and Rouwenhorst (NBER w13249, Review of Finance 2013) used 31 commodity futures, 1969-2006. Risk premia move with inventories (the convenience yield falls non-linearly as stocks rise). Basis, past returns and spot returns help predict premia. The authors explicitly reject hedging pressure as an important determinant of premia, even though positions correlate with prices. This is the strongest counter-evidence. https://www.nber.org/papers/w13249
- Basu, Oomen and Stremme (working paper, 2006) built a weekly long-only allocation across S&P 500, copper, oil and cash using COT hedging-pressure signals, with Monday rebalancing after the Friday release. Out-of-sample May 2000-May 2006: about 16.8% a year, 10.3% volatility, Sharpe 1.23. A robustness window (May 2002-May 2006) gave Sharpe 1.64. A static portfolio had Sharpe -0.14. Sample is short, the model is fitted in-sample to April 2000, and the paper has no visible transaction-cost table in what I read. https://openaccess.city.ac.uk/23283/1/FINAL_JFM__Accepted_27Nov2019_SSRN.pdf (fetch was blocked by bot protection; figures come from the search-result summary and were not re-verified in the full text.)

**Speculator positioning: who follows whom.**
- Aulerich, Irwin and Garcia (NBER w19065, 2013) used non-public daily CFTC large-trader data for index traders in 12 agricultural markets, January 2004-September 2009, 1,147 days per market. A one-SD rise in index-trader positions moves cumulative returns by about -0.022%, roughly 2 basis points. The null of no effect is rejected in only 3 of 12 markets. Past returns lead index-trader positions in 8 of 12 markets. Conclusion: these traders are price-sensitive trend-followers. https://www.nber.org/papers/w19065.pdf
- Boos and Grob (ZHAW, 2022) found that daily past returns, with lookbacks up to 12 months, explain weekly changes in speculative positions across 23 commodities. Out-of-sample R-squared is about 27-32% for a speculative pressure index and 38-42% for dollar exposure. The paper tests returns-to-positions, not positions-to-returns. https://digitalcollection.zhaw.ch/bitstream/11475/26934/3/2022_Boos-Grob_Tracking-speculative-trading.pdf
- A farmdoc summary of CFTC Commitments of Traders Granger tests reports "very little evidence" that trader positions lead market returns. I could not confirm the authors, markets or horizons. https://farmdoc.illinois.edu/publications/smart-money-the-forecasting-ability-of-cftc-large-traders

**Open interest (macro and commodity predictor).**
- Hong and Yogo (JFE 2012; NBER w16712 working-paper version) report that changes in commodity-market open interest predict commodity returns at a monthly horizon, with predictors lagged a month and open-interest growth smoothed over 12 months. A one-SD rise raises expected monthly commodity returns by about 0.73% (t about 2.50). Adding it lifts commodity R-squared from 2.58% to 4.96%. Commodity sample 1966-2008. These figures come from a secondary summary of the working paper and should be checked against the published text. https://www.nber.org/system/files/working_papers/w16712/w16712.pdf

**CFTC data mechanics (verified).**
- Released Fridays at 3:30 p.m. ET, with positions as of the prior Tuesday. Holidays shift the schedule. Categories: Legacy, Supplemental (13 ag contracts), Disaggregated (ag, energy, metals; managed money is in here), and Traders in Financial Futures. https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm
- Free weekly text files, for example disaggregated futures-only: https://www.cftc.gov/dea/newcot/f_disagg.txt (and c_disagg.txt for combined). Disaggregated history starts June 13, 2006; legacy starts January 15, 1986. The public reporting API (https://publicreporting.cftc.gov/) works without a token for light use.
- Look-ahead point: a Tuesday position is not public until Friday afternoon. Any test must start trading no earlier than the Monday after release.

**EIA inventory reports and price reaction (verified for timing and size).**
- Weekly Petroleum Status Report: Wednesdays 10:30 a.m. ET. Weekly Natural Gas Storage Report: Thursdays 10:30 a.m. ET. Halova, Kurov and Kucher (Journal of Futures Markets, 2013) used 15-minute NYMEX returns from 5 minutes before to 10 after release, July 2003-June 2012. Their ITC estimates are about 1.7-1.9 times OLS for petroleum and about 4 times OLS for natural gas. Natural gas storage: OLS -2.4, ITC -9.6 (for a 1% surprise). Measurement noise explains about 73% of the variance of the measured gas surprise. The oil-gas link fell after December 2009 (correlation from about 0.45 to about 0.09). https://www.skidmore.edu/economics/documents/NoisyInventoryAnnouncementsAndEnergyPrices.pdf
- Ye and Karali (AAEA poster, 2015): unexpected crude changes move 15-minute returns; expected changes do not. EIA crude shock coefficients about -0.23 to -0.25. Only 11 of 50 EIA reports produced a significant jump. https://ageconsearch.umn.edu/record/205595/files/AAEA_Ye_Karali-2015.pdf
- A FactSet note on natural gas (2026) reported a storage surplus of about 200 Bcf over the five-year average, managed-money shorts up 27.2% in May-June, and front-month Henry Hub down $0.87 from early May to August. It is a narrative, not a test. https://insight.factset.com/how-storage-levels-parallel-natural-gas-price-movements?hs_amp=true

**USDA reports.**
- Grain Stocks reports had the largest average surprises, then August Crop Production. Surprises (actual minus expected) move prices more than raw event studies suggest. Karali, Irwin and Isengildina Massa (2020) warn that the usual surprise measure has large measurement error. https://aaec.vt.edu/people/faculty/Isengildina_Olga/report/market_surprise.html
- The surprise needs a consensus forecast, which is not free. Gap.

**Gold: real yields, ETF flows, central banks.**
- Erb and Harvey (NBER w18706, 2013) find gold is an unreliable inflation hedge over practical horizons. When the real price of gold is above its historical average, subsequent real returns tend to be below average. No real-yield regression is reported. https://www.nber.org/papers/w18706
- Saxo's Ole Hansen (Kitco, September 22, 2026) argued that gold and gold ETF holdings have decoupled from US 10-year real yields, which hit 2.63% on September 18, 2026. He proposes fiscal-risk concerns as the reason. This is an opinion with no test. https://www.kitco.com/news/article/2026-09-22/etf-flows-show-gold-price-decoupled-real-yields-fiscal-concerns-now-drive
- World Gold Council (2025 full year): central bank net buying was 863.3 tonnes, down 21% from 1,092.4 tonnes in 2024. Q4 was 230 tonnes. Poland bought 102 tonnes and Kazakhstan 57. Unreported buying was about 57% of the total. https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025/central-banks
- FRED publishes the 10-year TIPS real yield (series DFII10, https://fred.stlouisfed.org/series/DFII10). The FRED API needs a free key (not re-verified this run).

**EIA API.** Base URL https://api.eia.gov/v2/, HTTPS only, free key required in the query string. JSON responses return at most 5,000 rows, with length and offset paging. Per-second and per-hour limits exist but are not stated; exceeding them suspends the key. The docs I could read show only monthly examples. The weekly natural gas and petroleum route names are not confirmed. https://www.eia.gov/opendata/documentation.php

**Weather / heating degree days.** No source gathered (search budget exhausted). Gap.

## 2. Evidence quality

- **Strong:** the CFTC release mechanics and EIA release times (official docs). The EIA surprise studies show a real price response, but it is intraday, and the effect on the daily bars Viko uses is unknown.
- **Moderate:** De Roon et al. (JF, peer-reviewed, 20 markets). Hong and Yogo (JFE). Aulerich, Irwin and Garcia (NBER, non-public data, 12 markets, shows index traders are price-chasers).
- **Weak / contested:** Basu, Oomen and Stremme (working paper, one short out-of-sample window, four assets). Gorton et al. contradict the hedging-pressure channel. Boos and Grob show speculators follow price, which means positioning extremes may be a lagging symptom of trend rather than an independent signal.
- **Anecdote or opinion:** the Saxo decoupling argument, the FactSet storage narrative, and the "short squeeze" claims.

Overall: positioning has some predictive content at weekly to monthly horizons, but much of it is explained by price momentum. Any edge on top of the existing price signal will be small. Viko's own lab bar (70/30 split, 100+ trades each half, t >= 2, after costs) is the right test.

## 3. Concrete ideas for Viko

**Idea 1: Crowding veto on the existing commodity approvals (medium priority).**
- How: for each commodity approval, compute the managed-money net long from the disaggregated report as a percentile over the prior 156 weeks, using only data published before the entry day. Skip buys when the percentile is in the top decile (crowded long).
- Benefit: removes trades where longs are most stretched. Boos and Grob suggest positioning moves with trend, so the gate may mostly filter out good trades. Test it, do not assume it helps.
- Risk: it cuts frequency. The owner's rule is about one approval a day across the markets. The commodity subset is small, so the 100-trades-per-half threshold may not be met.
- Test: lab script on the daily 975-trade set, commodity subset only, with the Monday-after-release lag, 70/30 split, costs from `costs.ts`, and `audit.py`.

**Idea 2: Backwardation and inventory-state ranking (medium-high priority, most grounded).**
- How: monthly cross-sectional rank of commodities by front-to-second futures basis, with positive-basis (backwardated) names favoured when EIA (crude, gas) or USDA stocks are below their historical range. This follows Gorton et al.'s inventory and basis results directly.
- Benefit: a slow, few-trade-per-month signal that adds a different source of edge to the price-only daily rules.
- Risk: needs continuous futures data with roll adjustments; roll costs are large. Inventory data for grains and metals are weaker.
- Test: monthly rebalance, equal-weight top third versus bottom third, costs at each roll, 70/30 split, no inventory data before its release date.

**Idea 3: Commodity open-interest regime gate (low-medium priority, weak fit).**
- How: a monthly gate. Turn on daily commodity buys only in months where the 12-month smoothed change in commodity open interest is positive (Hong and Yogo's predictor).
- Benefit: a single slow switch that might add a little edge at almost no cost in trades.
- Risk: R-squared is about 5%, the signal is monthly, and it will overlap heavily across markets. Few independent observations.
- Test: count independent months, not trades. Require the gate to beat a random monthly gate in both halves.

**Idea 4: Event-day filter around EIA reports for crude and gas (medium priority).**
- How: free proxy for the surprise: actual weekly change versus the five-year same-week average from EIA data. Flag large surprises (top and bottom decile). Test whether the daily close-to-close drift after a surprise adds to the daily wave-3 entries that trigger in the following two sessions.
- Benefit: about 50 events a year per report; cheap to add.
- Risk: the research shows the price response is mostly intraday, so a daily-close test may find nothing. Using a proxy instead of consensus adds noise (Halova et al. show noisy surprises shrink measured effects).
- Test: falsification first. If the daily effect is weaker than costs, drop it and record that in `lab/research/README.md`.

**Idea 5: Real-yield gate on gold buys (medium priority).**
- How: allow gold wave-3 buys only when the 20-day change in the 10-year TIPS yield (DFII10) is not above a threshold. Use the newest 30% of data to see whether the link has broken, since Saxo argues it has.
- Benefit: a macro regime check that is free and daily. It tests the decoupling claim directly rather than trusting it.
- Risk: the central-bank and ETF data are monthly or lagged, and 57% of central-bank buying is unreported, so do not build on those yet.
- Test: time-ordered 70/30 split; if the gate helps only in the old half, the decoupling claim is supported and the gate should be dropped.

**Idea 6: Natural gas surplus-versus-squeeze filter (low priority, hypothesis only).**
- How: for natural gas buys, flag cases where storage is well above the five-year average and managed money is at or near record shorts, then test whether these cases show a short-covering rally that the rules can catch.
- Benefit: uses the one fundamental that the 2026 narrative ties to positioning.
- Risk: only anecdote so far. Weather (HDD forecast changes) is the main missing driver and has not been checked.
- Test: needs the weather data first. Do not build on this until a weather source is verified.

**Idea 7: EIA API pipeline as shared infrastructure (enabler, not a rule).**
- The EIA v2 key and 5,000-row JSON limit are workable for weekly pulls, but the weekly route names must be confirmed via the parent route metadata. Cache responses in the lab with release timestamps so no test reads data before it was published.

## 4. Recommendation

Start with Idea 2 (basis and inventory ranking), which has the best academic grounding and a monthly cadence that adds a different kind of edge without adding daily trades. Then Idea 5 (real-yield gate), which is free to test and directly checks a live claim. Idea 1 is useful but could fail the 100-trades rule. Ideas 3, 6 and 7 need data checks first.

## 5. Sources

- De Roon, Nijman, Veld (2000), JF: https://ideas.repec.org/a/bla/jfinan/v55y2000i3p1437-1456.html
- Hirshleifer (1989), JFQA: https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/abs/determinants-of-hedging-and-risk-premia-in-commodity-futures-markets/3EC7263007B2DC2318076ED90554639A
- Gorton, Hayashi, Rouwenhorst (NBER w13249): https://www.nber.org/papers/w13249
- Basu, Oomen, Stremme (2006): https://openaccess.city.ac.uk/23283/1/FINAL_JFM__Accepted_27Nov2019_SSRN.pdf
- Aulerich, Irwin, Garcia (NBER w19065): https://www.nber.org/papers/w19065.pdf
- Boos and Grob (2022): https://digitalcollection.zhaw.ch/bitstream/11475/26934/3/2022_Boos-Grob_Tracking-speculative-trading.pdf
- farmdoc CFTC summary: https://farmdoc.illinois.edu/publications/smart-money-the-forecasting-ability-of-cftc-large-traders
- Hong and Yogo (NBER w16712): https://www.nber.org/system/files/working_papers/w16712/w16712.pdf
- CFTC COT overview: https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm
- CFTC disaggregated file: https://www.cftc.gov/dea/newcot/f_disagg.txt
- CFTC public reporting API: https://publicreporting.cftc.gov/
- Halova, Kurov, Kucher (2013): https://www.skidmore.edu/economics/documents/NoisyInventoryAnnouncementsAndEnergyPrices.pdf
- Ye and Karali (2015): https://ageconsearch.umn.edu/record/205595/files/AAEA_Ye_Karali-2015.pdf
- FactSet natural gas note: https://insight.factset.com/how-storage-levels-parallel-natural-gas-price-movements?hs_amp=true
- USDA report surprises (Isengildina Massa and coauthors): https://aaec.vt.edu/people/faculty/Isengildina_Olga/report/market_surprise.html
- Erb and Harvey (NBER w18706): https://www.nber.org/papers/w18706
- Saxo / Kitco gold real-yield article: https://www.kitco.com/news/article/2026-09-22/etf-flows-show-gold-price-decoupled-real-yields-fiscal-concerns-now-drive
- World Gold Council 2025 central bank data: https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-full-year-2025/central-banks
- FRED DFII10: https://fred.stlouisfed.org/series/DFII10
- EIA API documentation: https://www.eia.gov/opendata/documentation.php
