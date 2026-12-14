# 02 - Trend following for a small retail portfolio: verified evidence (round 2)

Date: 14 Dec 2026. Research only. Status tags: VERIFIED = number read in a fetched copy of the primary source (URL given). UNVERIFIED = secondary, search snippet, or round-1 memory. COMPUTED = my Python (`/home/claude/scratch/tr3.py`, simulation assumptions stated).

Access note: direct `curl` to Yale, CME and AQR hosts is blocked by this session's network policy, and the AQR PDF URL returned a 404 page. The fetch tool reads the primary PDFs but returns only body text; the exhibit tables of Hurst-Ooi-Pedersen and the Moskowitz et al. tables are mostly not in the text layer. So a few headline numbers stay "secondary".

## (a) Round 1: right, wrong, missed

**Right (now verified):**
- MOP 2012: 58 futures; 40% vol scaling per position; sign of 12-month return; Sharpe "greater than one"; out-of-sample 1966-85 Sharpe 1.1; all 58 positive, 52 significant at 5%. VERIFIED (Yale jpde.pdf text).
- Hurst et al.: 67 markets, 1/3/12-month equal blend, 10% vol target, 2/20 fees. VERIFIED. Net Sharpe 0.76, gross 11.0%, vol 9.3%, net-of-fee 7.3%, worst decade net 1.6%, drawdowns up to 25%: seen in the Alpha Architect summary, not in the PDF text I received. Treat as UNVERIFIED-secondary (the PDF text I got confirms 25% drawdown and ~0.4 average single-market Sharpe).
- Baltas-Kosowski: SIGN Sharpe 1.04 / turnover 162.38%; TREND 0.99 / 54.76%; p-value of difference 53.31%. VERIFIED (CME-hosted PDF).
- SG Trend 12-month return -18.6% to 30 Apr 2025, previous worst -16.0% (Jan 2019); +9.8% average in the 12 months after a >10% rolling drawdown. VERIFIED (Man Group page). Cambridge Associates: -20.4% May 2024 to May 2025, second-largest since 2000, 16 drawdowns over 10% (about one per 18-24 months). VERIFIED.
- Graham: Sharpe rises to about 50 markets then plateaus (40-60). VERIFIED text, but no numeric table.
- Zarattini Donchian crypto, Faber, DBMF fee: not re-checked (out of scope here).

**Wrong or misleading:**
1. "Short-term trend has weakened; Sharpe-optimal blend 17% short / 83% long" (arXiv 2507.15876). The paper's Table 3 (read) shows STT (10-60d) Sharpe 0.20 and LTT (500d) 0.39, 50/50 blend 0.40. The 17/83 figure I could not find in the fetched text. Also the paper's claim is that adding a short-term sleeve to a market-beta position (MKT+STT, Sharpe 0.49) helps. Round 1 over-read this. Net: long horizons look better standalone; short horizons add diversification. VERIFIED (Table 3), blend weights UNVERIFIED.
2. "Baltas-Kosowski Sharpe 1.04 with 3-month Yang-Zhang" is right, but it is the sign-signal at a 3-month vol window. At a 1-month vol window the long-short Sharpe is 0.82-0.90 and the long-only constant-vol version is only 0.60-0.61 (Tables III/IV). Always gross of costs. VERIFIED. Round 1 omitted the long-only number.
3. Round 1 said Babbedge/Kerson found post-2009 Sharpe ~0.1; I did not re-verify it. Keep UNVERIFIED. Round 1 also cited "AQR -0.8% annualised 2009 to mid-2013 vs 8.0% prior five years": VERIFIED-secondary (Alpha Architect) with prior-five-year 8.0% which round 1 missed.

**Missed in round 1:**
- The AQR JPM 2020 paper's core claim: the weak 2010-2018 decade is explained by a lack of large risk-adjusted market moves, and the authors found no evidence of declining efficacy or reduced diversification. VERIFIED-secondary (Alpha Architect summary of Babu et al., JPM Mar 2020). I could not fetch the AQR PDF.
- Hutchinson-O'Brien (1921-2013): trend weak for about four years after a global crisis; average 4.0% in the first 24 months of a crisis versus 13.6% in non-crisis periods. VERIFIED-secondary (Alpha Architect page; paper cited there).
- Volatility-scaling effect (Harvey et al. 2018): Sharpe for US equities 1927-2017 rises from 0.40 to 0.48-0.51; bonds, commodities, currencies about zero effect. VERIFIED (Duke PDF text).
- SG Trend index "trailed a simple stock-bond portfolio by double digits three years running" before the 2026 rebound; +~4% in the first weeks of 2026. UNVERIFIED (Advisor Perspectives snippet via fetch; no full-year number).
- Round-1 benchmark specs lacked costs per market, swap model, and a pre-registered rule set (supplied in section c).

## (b) Verified findings

**1. Net Sharpe vs number of markets.** No source I could read gives a net Sharpe table at 10/20/50. What exists:
- Graham: with 10 assets, each Sharpe 0.2, equal weight; adding a 10% average correlation sharply cuts performance; Sharpe plateaus near 50 markets (40-60). VERIFIED.
- Hurst: average single-market Sharpe about 0.4, portfolio 0.76 net (secondary). VERIFIED text for 0.4.
- COMPUTED breadth formula SR_p = SR1 * sqrt(N/(1+(N-1)rho)):
  | SR1 | rho | N=1 | 5 | 10 | 20 | 40 | 50 | 100 |
  |---|---|---|---|---|---|---|---|---|
  | 0.2 | 0 | 0.20 | 0.45 | 0.63 | 0.89 | 1.26 | 1.41 | 2.00 |
  | 0.2 | 0.1 | 0.20 | 0.38 | 0.46 | 0.53 | 0.57 | 0.58 | 0.61 |
  | 0.4 | 0.1 | 0.40 | 0.76 | 0.92 | 1.05 | 1.14 | 1.16 | 1.21 |
  | 0.4 | 0.2 | 0.40 | 0.67 | 0.76 | 0.82 | 0.85 | 0.86 | 0.88 |
  This is a model, not data: with realistic correlation (0.1-0.2) the gain from 10 to 40 markets is only about 10-35%, and almost all benefit arrives by N=10 to 20 if they are genuinely different. Real gross-to-net haircuts apply on top.
- Reading for Viko: 20-40 *different* ETF/CFD markets across asset classes captures most diversification; 300 correlated stocks do not.

**2. Long-only vs long-short.** MOP: TSMOM beat a passive long in 90% of instruments (26% significant); no equity-only long-only table in the text. Baltas-Kosowski: long-only constant-vol 0.60 vs long-short 0.82-0.90 (1-month vol window), gross, all 75 futures, Dec 1975-Feb 2013. So the short side adds roughly a third of Sharpe in futures, mostly from bonds/commodities/FX, not shown by class. Hutchinson: trend is weak after crises. For equity indices specifically I have no verified long-only vs long-short table. UNVERIFIED gap.

**3. Signal speed.** Hurst uses equal 1/3/12 blend; per-signal results were positive in every decade (text) but numbers not in text. arXiv 2510.23150 (23 futures, Aug 2015 - Aug 2025, costs 2 bp round turn, roll 10-15 bp, 50 bp fee; Table 6): 20d 0.20, 60d 0.21, 125d 0.21, 250d 0.42, 500d 0.47, all combined 0.36. VERIFIED. arXiv 2507.15876 Table 3: 10-60d 0.20, 500d 0.39, blend 0.40. VERIFIED. AQR "Which Trend Is Your Friend": filters are mathematically related; implementation quality matters more than filter choice. VERIFIED (abstract). Both arXiv studies are single-author replications, short window, so slow > fast is suggestive only.

**4. Smoothing/turnover.** Baltas-Kosowski TREND signal cut turnover 66% for no significant loss in Sharpe. VERIFIED.

**5. Volatility scaling.** Harvey et al.: helps equities (0.40 to ~0.5), little for bonds/commodities/currencies; cuts left tail; per-asset turnover under once to five times a year depending on estimator; costs assumed 0.5-3.5 bp (futures-level; much lower than CFD). VERIFIED. Baltas-Kosowski: 3-month vol window maximised Sharpe, but no unscaled baseline in text.

**6. 2020-2026 trend.** SG Trend: +27.3-27.4% in 2022; -20.4% May 2024 to May 2025; three straight years trailing 60/40 by double digits (UNVERIFIED snippet); +~4% in first weeks of 2026 (UNVERIFIED). Barclay CTA Index: 2025 +3.16% provisional, 2023 -0.39% (thefullfx; VERIFIED page, provisional). HFRX Systematic Diversified +5.6% YTD to 26 Dec 2025 (LPL, VERIFIED). I could not obtain a verified SG Trend or BTOP50 calendar-year table for 2023-2025. Do not quote one.

**7. How often does trend lose for 2+ years?**
- Observed: SG Trend 2009-2013 total -1.8% (Man, VERIFIED); AQR -0.8% annualised Jan 2009-Jun 2013 (VERIFIED-secondary); 2010-2018 "dismal" (AQR via Alpha Architect). 16 drawdowns over 10% in about 25 years (Cambridge, VERIFIED).
- COMPUTED (normal i.i.d., 10% vol, 30 years, 20,000 paths): probability a k-year excess return is negative = Phi(-SR*sqrt(k)):
  | SR | k=1 | k=2 | k=3 | k=5 |
  |---|---|---|---|---|
  | 0.3 | 38% | 34% | 30% | 25% |
  | 0.5 | 31% | 24% | 19% | 13% |
  | 0.76 | 22% | 14% | 9% | 4.5% |
  Over 30 years, at SR 0.5: median max drawdown 26%, probability of a 20%+ drawdown 84%, median longest underwater spell 6.4 years, 69% chance of one 5+ year spell. At SR 0.3: 32%, 95%, 9.8 years. At 0.76: 21%, 59%, 4.1 years. Man's own simulation agrees directionally (0.5 Sharpe, 10% vol: about four in five chance of a 20%+ drawdown in 25 years; 0.6 Sharpe, 15% vol: nine years underwater). So multi-year flat or losing spells are normal, not a sign of breakage.

## (c) Concrete ideas for Viko

**Idea 1: Pre-registered "TSMOM-ETF benchmark" (the no-skill reference).**
Spec to freeze before running:
- Universe: 20-40 liquid instruments Viko's brokers can actually trade: major equity indices (US, EU, Japan, EM), gold, silver, oil, copper, broad bond/rates proxies, USD pairs, plus a few sector or country ETFs; max 25% of risk per asset class. Exclude single stocks and crypto from the first run (crypto as a separate sleeve test). Include only instruments with at least 10 years of daily history; list the set before testing, never add after seeing results.
- Signals (daily close): s1 = sign(12-month return); s3 = sign(3-month); s1m = sign(1-month). Also run the smoothed version: forecast = clip(mean of EMA-crossover forecasts 16/64, 32/128, 64/256 divided by 10-day-vol-scaled price, scaled to +/-1). Run two variants: A = equal-weight 1/3/12-month sign blend (Hurst); B = 12-month sign only (MOP). Fixed, no per-market tuning.
- Sizing: per-instrument weight = (target vol / N_eff-scaled) / sigma_i, sigma from EWMA of squared daily returns with 60-day centre of mass (MOP), capped at 3x notional per instrument, portfolio target 10% annualised vol (re-scaled monthly using trailing 60-day portfolio vol, ceiling 1.5x leverage for a small account).
- Rebalance: monthly last trading day, trade only if target differs by more than 10% from current (buffer), to limit costs.
- Versions: long-short and long-only (negative signal to cash). Report both, plus equal-weight buy-and-hold of the same universe and a 60/40 proxy.
- Costs: use `costs.ts` spread per instrument plus a swap/financing model per night held (long and short differ; use broker's actual rate table for each instrument). Stress: 2x costs and +50 bp annual fee equivalent. State the costs per market in the pre-registration.
- Splits: time-ordered 70/30 per market, plus rolling 5-year windows; metrics: net Sharpe, CAGR, vol, max DD, time underwater, Calmar, turnover, share of profit from top 10% of months. Since this is portfolio-level, the "100 trades" rule is replaced by 100+ monthly observations per half (needs at least 17 years of daily data) and t >= 2 on monthly excess return. Report block-bootstrap (12-month blocks) 95th-percentile drawdown against the 20% limit.
- Pass criteria: net Sharpe above 0 in BOTH halves, after double-cost stress, and not negative in more than two of the asset-class sub-portfolios.
- Benefit: tells the owner what a 20-line rule delivers vs the wave engine; directly addresses ablation. Risk: short history for CFD-only instruments; survivorship if ETFs picked today; Viko's brokers may lack some markets.

**Idea 2: Fixed horizon grid, not an optimised one.** Run 1, 3, 12 month and 250/500-day Donchian/EMA horizons separately and blended, gross and net; do not select a "best". Expect slow horizons to carry more weight (0.42-0.47 vs ~0.2 in the two arXiv studies), but only adopt a tilt if it holds in both halves. Risk: those studies cover about 10 years only.

**Idea 3: Add costs honestly for small accounts.** MOP/Hurst/Baltas costs are futures-grade (0.5-3.5 bp per Harvey; 2 bp round turn arXiv). CFD spread plus swap may be 5-50x higher. The lab must show break-even: how many bp of annual cost kills Sharpe. COMPUTED rule of thumb: at 10% vol and turnover of 5 round trips a year per market, each extra 10 bp per round trip costs about 0.5% of notional per year; with 1x average gross exposure that is about 0.05 Sharpe. Use the lab to compute exact figures per instrument.

**Idea 4: Per-sleeve drawdown and flat-spell guardrails.** Build the portfolio page around the table above: "a 2-year negative stretch has probability about 24% at Sharpe 0.5". Alert only when drawdown passes the block-bootstrap 95th percentile, not on feelings. Risk: can excuse a broken rule; tie to pre-registered limits.

**Idea 5: Keep the current wave-3 rule as a separate "satellite".** Compare it with variant B on identical dates; if the satellite adds no incremental alpha after regressing its returns on the benchmark, remove it from the engine and keep Elliott/Wyckoff as explanation only.

**Idea 6: Test the short side only where it matters.** Baltas-Kosowski show long-only trails long-short by about a third in gross Sharpe; test shorts on index and commodity CFDs with the same 12-month rule. The earlier lab finding "shorts fail" used the wave rule, not this one. Risk: swap on shorts; Hutchinson shows weak trend after crises.

## (d) Open gaps (not verified)
1. Net-of-cost Sharpe by market count (10/20/50) in any primary paper. Not found; only the Graham plot and my formula.
2. Hurst exhibit tables (net Sharpe by decade, by asset class, by signal speed): need the PDF itself.
3. Equity-index-only long-only vs long-short trend result.
4. Verified SG Trend and BTOP50 calendar returns for 2023, 2024, 2025 (only Man and Cambridge rolling numbers verified).
5. Babu et al. numbers (Sharpe by sub-period, share of "large trend" months): AQR PDF not reachable.
6. Real CFD cost and swap tables for the owner's brokers.
7. Whether post-2009 slump is mostly noise: Gresham claim of Sharpe 0.8 pre vs 0.1 post still UNVERIFIED.

## (e) Sources
- Moskowitz, Ooi, Pedersen, Time Series Momentum: https://fairmodel.econ.yale.edu/ec439/jpde.pdf (fetched, body text)
- Hurst, Ooi, Pedersen, A Century of Evidence: https://fairmodel.econ.yale.edu/ec439/hurst.pdf (fetched, tables missing); summary https://alphaarchitect.com/2018/02/08/time-series-momentum-aka-trend-following-the-historical-evidence/
- Baltas & Kosowski: https://www.cmegroup.com/content/dam/cmegroup/education/files/improving-time-series-momentum-strategies.pdf (fetched, Tables III-V)
- Babu et al. summary: https://alphaarchitect.com/2020/04/13/trend-following-reality-you-need-trends-to-trend-follow/ ; AQR "Which Trend Is Your Friend" abstract: https://www.aqr.com/Insights/Research/Journal-Article/Which-Trend-Is-Your-Friend
- Man Group: https://www.man.com/insights/is-this-time-different
- Cambridge Associates: https://publishedresearch.cambridgeassociates.com/?p=19140
- Graham Capital: https://www.grahamcapital.com/blog/market-diversification
- Harvey et al., Impact of Volatility Targeting: https://people.duke.edu/~charvey/Research/Published_Papers/P135_The_impact_of.pdf
- arXiv 2507.15876: https://arxiv.org/html/2507.15876v1 ; arXiv 2510.23150: https://arxiv.org/html/2510.23150v2
- LPL 2025 review: https://www.lpl.com/research/blog/2025-alternatives-review-how-strategies-performed.html ; thefullfx: https://thefullfx.com/ctas-end-2025-on-a-positive-note/ ; Advisor Perspectives (Jan 2026): https://approd6.advisorperspectives.com/articles/2026/01/22/trend-chasing-traders-soar-market-whiplash-tests-models
