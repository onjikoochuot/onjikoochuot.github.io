# 15 - Gold, deep dive (round 2)

Research date: 2026-12-14 (data to 2026-12-13). Research only. No repo files touched.

Evidence tags: **VERIFIED** = computed in this session from a stored data file, or read on the primary page this session. **UNVERIFIED** = from a secondary summary, abstract only, or my own assumption; check before use.

Working files: `/tmp/goldwork/` (scripts `bt.py`, `ratio.py`, `cal.py`, `tsmom.py`; data `xau_daily.csv`, `xag_daily.csv`).

## (a) Round 1: right, wrong, missed

**Right**
- The real-yield relationship for gold has weakened. Erb, Harvey and Viskanta (FAJ 2020) found a strong in-sample fit before 2020, but they warn that it is a short sample and extrapolation is "fraught with danger." Round 1 said the same thing.
- Central-bank buying is large and persistent. Round 1's FY2025 WGC numbers are consistent with the WGC pages I can see now (not re-fetched this round).
- Intraday gold rules are a poor bet. Round 1's reasoning holds, and nothing I found this round contradicts it.
- The overnight-gap evidence is thin. Round 1's practitioner number (about 0.04% per trade) is unverified and should stay that way.

**Wrong or overstated**
- Round 1 said the real-yield regression gave a -0.82 correlation from 1997. I did not re-verify that figure. The RBC R-squared path (69%, 84%, 3%, 7%) is also unverified this round.
- Round 1's gold/silver ratio claim (45.6 in January 2026) is close to what the stored data shows (minimum 45.8). The ratio was 85.1 on 2026-12-13, not 70. The "about 70 at end-June" figure from the silver-institute report needs a check.

**Missed in round 1**
- The price path itself. Gold peaked at 5,518.21 on 2026-01-28 and closed at 3,533 on 2026-11-20, a 36.0% fall. It was 3,737.72 on 2026-12-13, 32.3% below the peak. This matters more for Viko than anything in round 1's narrative.
- ETF and bar flows in 2026 (Q3 data below).
- Kenya access costs, and the regulator picture for CFDs and ETFs.
- Any gold-specific trend test. Round 1 had none.
- The number of trades a gold-only rule can produce versus the lab's 100-per-half bar. This is the main structural problem (section c).

## (b) Verified findings

### b1. Price history and what trend rules did (computed)
Data: Alpha Vantage GOLD_SILVER_HISTORY, XAU daily, 2012-01-02 to 2026-12-13, 5,332 days. This is one daily price per day. The source's time-of-day and whether it is a fix, close or spot quote are not stated. It is not a futures contract, so there is no roll. Cross-check against a second feed is still needed (UNVERIFIED as a price series).

Calendar-year change (year-end close to year-end close; 2026 is to 13 Dec):

| Year | Change | Year | Change |
|---|---|---|---|
| 2013 | -28.2% | 2021 | -3.5% |
| 2014 | -1.6% | 2022 | -0.3% |
| 2015 | -10.3% | 2023 | +13.1% |
| 2016 | +8.5% | 2024 | +27.2% |
| 2017 | +13.0% | 2025 | +64.6% |
| 2018 | -1.6% | 2026 YTD | -13.5% |
| 2019 | +18.4% | | |
| 2020 | +24.9% | | |

Drawdowns of 10% or more (buy and hold, close basis):
- 2012-10-04 (1,789) to 2015-12-17 (1,051): -41.3%. Back at the old peak on 2020-07-07.
- 2020-08-06 (2,070) to 2022-10-20 (1,626): -21.4%. Back on 2023-12-01.
- 2026-01-28 (5,518) to 2026-11-20 (3,533): -36.0%. Not yet recovered.

Realised volatility (annualised, close-to-close): 8% to 19% in 2012-2024, 16% in 2025, 25% so far in 2026.

Monthly seasonality (14-15 years each, computed): January averaged +3.8% (10 of 14 up; t about 3.3). August averaged +2.4% (t about 2.4). Both are one of 12 tested months, so multiple-testing risk is high. Sub-period check: January was positive in both halves (mean +4.0% then +3.6%). August was positive in both halves (+2.1% then +2.6%). The January sample includes the +13.2% of January 2026.

### b2. Systematic daily and monthly rules (computed, 0.10% round-trip cost assumed, half per side; 70/30 time split at 2022-07-28)

Position uses the signal at the prior close, so there is no look-ahead. Long or flat only. Costs are my assumption, not `costs.ts` values; I did not read that file this round.

| Rule | Full CAGR | Full Sharpe | Max DD | Old 70% Sharpe / t | New 30% Sharpe / t | Entries (old / new) |
|---|---|---|---|---|---|---|
| Buy and hold | 4.2% | 0.36 | -41.3% | 0.12 / 0.46 | 0.81 / 2.04 | 1 |
| SMA 20/100 | 5.0% | 0.52 | -22.5% | 0.32 / 1.22 | 0.86 / 2.17 | 24 / 8 |
| SMA 50/200 | 4.6% | 0.48 | -29.1% | 0.09 / 0.34 | 1.09 / 2.74 | 13 / 2 |
| Donchian 55 in / 20 out | 3.7% | 0.47 | -14.0% | 0.39 / 1.52 | 0.61 / 1.54 | (42 total) |
| Donchian 100 in / 50 out | 2.3% | 0.29 | -33.3% | -0.08 / -0.32 | 0.83 / 2.09 | (23 total) |
| SMA 20/100, vol target 15% | 5.1% | 0.59 | -19.4% | 0.32 / 1.24 | 1.07 / 2.70 | 24 / 8 |
| SMA 50/200, vol target 15% | 4.9% | 0.57 | -27.9% | 0.11 / 0.41 | 1.33 / 3.36 | 13 / 2 |
| Monthly time-series momentum, 12-1 | 3.6% | 0.37 | -36.0% | 0.14 / 0.52 | 0.71 / 1.78 | n/a |
| Silver SMA 50/200 (for reference) | 2.5% | 0.22 | -42.5% | t -0.19 | t 1.44 | n/a |

What this shows:
- Every gold trend rule roughly matches buy and hold on return. Their main gain is smaller drawdowns (Donchian 55/20 cut the worst drawdown from -41% to -14%).
- The whole edge sits in the newest 30% (2022-2026). The older 70% gives t below 1.6 for every rule. The owner's approval bar needs both halves at t of 2 or more. **No gold trend rule passes it.** This is a result, and it should be logged in `lab/research/README.md`.
- Result at 0.20% round-trip cost (computed): the best rule loses about 0.1 to 0.2 points of CAGR. Costs are not what decides the outcome.
- Gold's 2022-2026 is a trend-friendly regime. A rule that looks good on the last 30% mostly reflects a long rally with one sharp reversal in 2026. The 2026 reversal is the real test, and every trend rule has been out of the market since the drawdown (SMA 50/200 was flat on 2026-12-13). It made +4.4% in 2026 to date, against -13.7% for buy and hold from 2 January.

### b3. Gold/silver ratio (computed, same data source)
- Ratio range 2012-2026: 45.8 to 122.2; median 76.7. On 2026-12-13 it was 85.1 (rolling z-score of log ratio over 504 days: +1.3).
- A filter that holds gold only when that z-score is below +1, applied to buy and hold, cut the Sharpe in both halves (old 70% t -0.24; new 30% t 1.16). Applied to SMA 50/200, it lowered the drawdown (-29% to -20%) but also cut the Sharpe (full 0.32 vs 0.48). These two runs use a different evaluation window (the z-score needs 504 days of warm-up), so the comparison is not like-for-like. **The ratio filter does not help on this sample.** It is an open question whether it helps on the approval rule's trades (section c).
- Silver's own trend rule also fails the old-half test.

### b4. Central bank and investment demand (WGC, FY2025, carried from round 1, not re-fetched)
- Central bank net purchases 863 t in 2025 (-21% vs 2024). Reported-only series is about 328 t, a different series; do not mix them.
- Investment 2,175 t (+84%). ETFs 801 t. Bar and coin 1,374 t.

### b5. WGC Q3 2026 (fetched this round, figures as extracted from the page summary)
Source: https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-q3-2026/investment
- Q3 2026 investment demand 479.0 t, down 14% from Q3 2025 (554.3 t).
- ETF and similar products: inflow of 211.2 t in Q3. Holdings reached a record 4,256 t. Q3 inflow value a record US$31bn.
- Bar and coin: 267.8 t in Q3, down 19% y/y, a four-year low. Year to date 1,053 t, the strongest first nine months since 2013.
- North American funds returned to inflow (+81 t in Q3), but the page says they saw outflows in October. Asian funds added 34 t, the third straight quarter of inflows.
- Implication: the 2026 price fall happened while ETF holdings hit a record. Flows are not a reliable timing signal on their own.

### b6. Academic evidence on gold and real rates
- Erb, Harvey and Viskanta, "Gold, the Golden Constant, and Deja Vu" (FAJ, Q4 2020): real gold price = 6.1 - 129.6 x (10-year real yield), R-squared 0.71, Nov 2004 to Jul 2020 (in-sample; no out-of-sample test reported). Authors call the sample "very short." Source: https://people.duke.edu/~charvey/Research/Published_Papers/P148_Gold_golden_constant.pdf
- Erb and Harvey, "Understanding Gold" (SSRN, posted Oct 2025, revised Dec 2025): abstract says hedging assets have low expected returns, and that after all-time highs, multi-year returns have been low or negative. Abstract only; I did not read the PDF. Source: https://papers.ssrn.com/abstract=5525138

### b7. Trend literature (secondary reads)
- Szakmary, Shen and Sharma (JBF 2010): 28 commodity futures, 1959-2007, gold from April 1975. Moving-average crossover and channel breakout rules, 0.1% round-trip cost for recent years and 0.3% before 1990. Source summary: https://qgtm-docs.pages.dev/research/gold_silver/paper_szakmary_trend_following. The gold crossover Sharpe (about 0.35 net) comes from that site's commentary, not the paper's own text. **UNVERIFIED.**
- Hurst, Ooi and Pedersen (round 1): commodity time-series momentum; gold was not tested on its own.

### b8. Kenya access and costs
- Kenya's Capital Markets Authority issued an investor alert on 8 May 2026 warning against unlicensed online schemes. It names forex, crypto and digital savings products. It does not name CFDs, and it names no firms. Source: https://techtrendske.co.ke/2026/05/10/cma-warning-unlicensed-investment-schemes-kenya/ . The advice is to confirm a firm is licensed before committing funds.
- A 2020 CMA notice (about unlicensed online forex) lists three then-regulated brokers. That list is six years old and should not be used. Source: https://www.financemagnates.com/forex/brokers/kenyas-cma-warns-against-using-unlicensed-fx-brokers/
- An easyMarkets-sponsored guide on Kenyan gold CFDs warns about leverage, negative balance protection, gap risk, and USD pricing against KES. It does not mention swaps, overnight financing, or Kenyan regulators, so it is weak on costs. Source: https://citizen.digital/article/gold-trading-in-kenya-what-it-actually-involves-before-you-start-n351057
- ETF fees (reported by Motley Fool, 11 May 2026): GLD expense ratio 0.40%, IAU 0.25%. GLD is larger and more liquid. Source: https://www.fool.com/coverage/etfs/2026/05/11/spdr-gold-shares-vs-ishares-gold-trust-fees-liquidity-compared/ . Bid-ask spreads were not given. **UNVERIFIED** against the issuers' own pages.
- CME's micro gold contract is sized at one tenth of the standard gold (GC) future, Globex code MGC. Contract size, margin and tick values were not on the page I read. Source: https://www.cmegroup.com/markets/metals/precious/e-micro-gold/overview . GC is 100 troy ounces from memory; **UNVERIFIED** here.
- A Kenyan source (Citizen, Sept 2025) promotes tokenised US ETFs on Bitget, with up to 10x leverage through a "quick trading loan." Venue, regulator and fees were not stated. I do not recommend it. It is a promotional source for a leveraged crypto venue.
- I could not find a verified Kenyan route to hold GLD or IAU directly. Whether a Kenyan-resident account can buy them is an open gap.

### b9. Arxiv claim I would not use
arXiv 2511.08571 (Forecast-to-Fill, 2015-2025) reports an out-of-sample Sharpe of 2.88, a maximum drawdown of 0.52% net, and capacity near US$1bn, with costs of 0.7 basis points round-trip plus an impact term. Those costs and that drawdown are far below what a retail gold account can achieve, and it is a preprint with no replication. Treat it as unverified and not transferable to Viko. Source: https://arxiv.org/html/2511.08571v1

## (c) Concrete ideas, with lab tests

### Idea 1 - Gold daily trend, vol-targeted (pre-register as G1)
- **Spec:** instrument XAUUSD daily close (or GLD close as a second check). Long when SMA(20) > SMA(100) on the day's close; flat otherwise. Size = min(1, 15% / 20-day realised annual vol). Signal at close t, trade at close t+1. Cost 0.10% round trip, sensitivity at 0.20%.
- **Benefit:** the cheapest test of the owner's goal; it keeps gold exposure in the trend sleeve.
- **Risk:** every trend rule fails the older 70%. It has about 24 entries in the old half and 8 in the new half, so it cannot reach the lab's 100-trades-per-half bar on gold alone.
- **Expected result:** fail. Log it either way.

### Idea 2 - Pooled commodity trend basket (pre-register as G2)
- **Spec:** the G1 rule applied to all commodities already in the lab's data (gold, silver, copper, oil, gas, grains where available), equal-weighted, with each market's own 70/30 split. Report gold as a subset.
- **Benefit:** trade count goes up to the lab minimum. It answers whether gold trend is part of a broader commodity effect or a gold-only story.
- **Risk:** it may hide gold's result inside a basket. Report gold separately as well.
- **Why it is worth doing:** the 2022-2026 gold regime may simply be a commodity regime.

### Idea 3 - Gold/silver ratio gate on existing approvals (pre-register as G3)
- **Spec:** on the current approval rule's gold trades only, skip entries when the 504-day z-score of log(gold/silver) is above +1. Silver must be point-in-time; the 2012-2026 data above is from Alpha Vantage (**UNVERIFIED** as a silver feed).
- **Benefit:** uses trades the existing rule already approves, so it does not reduce trade frequency much.
- **Risk:** the stand-alone test cut returns. On the approval rule it may simply drop trades.
- **Current state:** the z-score was +1.3 on 2026-12-13, so the gate would be closed now. Not a trading signal; the approval rule is what matters.

### Optional Idea 4 - January-to-end-January window (pre-register only if the owner wants it)
- **Spec:** hold gold from the last trading day of December to the last trading day of January.
- **Evidence:** about 14 January observations, 10 positive, both halves positive. One of 12 months tested, and 2026 alone contributes +13%. Too few observations to pass the lab's bar, so it is a hypothesis only.

### Not recommended
- Intraday gold rules: the lab's 156 failures and the thin overnight evidence point the same way.
- Overnight-gap rules on a CFD: the cost of a swap is unknown and may erase the edge.
- The arXiv Sharpe 2.88 approach, or any copy of it.

### Cost check for holding gold
- ETF: 0.25% (IAU) or 0.40% (GLD) a year, plus spreads and any FX cost, if an account is available.
- Spot CFD: spread plus overnight swap, which I could not find. Until the owner gets a swap table from a licensed broker, the holding cost is unknown.
- Micro futures: exchange costs are low, but rollover, margin and currency need a broker with a futures account. Not checked.
- A 0.10% round-trip cost (assumed) is probably too low for a CFD, so the cost sensitivity at 0.20% matters.

## (d) Open gaps

1. **Price series check.** Confirm the XAU daily series against a second source (LBMA fix or a broker's close). Alpha Vantage's time-of-day and definition are not stated.
2. **Lab trade-count bar.** A gold-only daily rule cannot reach 100 trades per half. The owner should decide whether gold is tested inside a pooled commodity book (Idea 2) or the bar changes. Viko's rules say I should not change the bar myself; I flag it for a decision.
3. **Real-yield data.** No FRED access from this session. TIPS-based tests (Erb-Harvey style, RBC 2022-2026 collapse) still need the series.
4. **Costs.** `costs.ts` values for gold, the broker swap, and the actual spread were not checked. Those numbers drive the result.
5. **Kenyan access.** No verified Kenyan-resident route to GLD or IAU, and no CFD swap table. Ask the owner's broker directly.
6. **Erb-Harvey "Understanding Gold" PDF.** Only the abstract was read. The return and drawdown tables may matter.
7. **GLD vs gold miners (GDX).** Still no quantified study.
8. **Long-run trend evidence for gold.** The Szakmary paper is the right one, but the gold figures need checking against the paper itself.
9. **Silver feed.** The silver series is unverified and only used for the ratio test.
10. **2026 drawdown behaviour.** Once the price is confirmed, check how the approval rule's gold trades behaved from January to November 2026, if any were taken.

## (e) Sources

- World Gold Council, Gold Demand Trends Q3 2026, investment: https://www.gold.org/goldhub/research/gold-demand-trends/gold-demand-trends-q3-2026/investment
- World Gold Council, Gold ETF flows (monthly pages, 2026): https://www.gold.org/goldhub/research/gold-etfs-holdings-and-flows/2026/10
- Erb, Harvey, Viskanta, "Gold, the Golden Constant, and Deja Vu" (FAJ 2020): https://people.duke.edu/~charvey/Research/Published_Papers/P148_Gold_golden_constant.pdf
- Erb and Harvey, "Understanding Gold" (SSRN 5525138, abstract): https://papers.ssrn.com/abstract=5525138
- Szakmary, Shen, Sharma (JBF 2010), secondary summary: https://qgtm-docs.pages.dev/research/gold_silver/paper_szakmary_trend_following
- Kenya CMA investor alert, May 2026 (via techtrendske): https://techtrendske.co.ke/2026/05/10/cma-warning-unlicensed-investment-schemes-kenya/
- Kenya CMA, 2020 notice (historic, not used for broker list): https://www.financemagnates.com/forex/brokers/kenyas-cma-warns-against-using-unlicensed-fx-brokers/
- Gold CFD guide, Kenya (sponsored): https://citizen.digital/article/gold-trading-in-kenya-what-it-actually-involves-before-you-start-n351057
- GLD vs IAU fees, Motley Fool, 11 May 2026: https://www.fool.com/coverage/etfs/2026/05/11/spdr-gold-shares-vs-ishares-gold-trust-fees-liquidity-compared/
- CME, e-micro gold overview: https://www.cmegroup.com/markets/metals/precious/e-micro-gold/overview
- Bitget tokenised US ETFs, Kenya (promotional, not recommended): https://www.citizen.digital/tech/access-to-wall-street-in-nairobi-how-kenyans-are-now-trading-us-stocks-and-etfs-n370323
- arXiv 2511.08571 (not used as evidence): https://arxiv.org/html/2511.08571v1
- Alpha Vantage GOLD_SILVER_HISTORY, XAU and XAG daily, 2012-2026 (via the connector; full history stored in `/tmp/goldwork/`).
- Round 1 sources in `/home/claude/research2/19-gold.md` (Erb-Harvey 2013, RBC, WGC FY2025, Blose-Gondhalekar, Lucca-Moench, time-series momentum, silver-ratio report).
