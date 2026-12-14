# 01 - Time-series momentum / trend following as a retail core for Viko

Researcher notes, 14 Dec 2026. Numbers are as the sources state them. Page text was read through a fetch tool that summarises, so figures that sat only in charts are marked "not in text" rather than guessed.

## 1. Key findings with numbers

### 1.1 The original evidence
- **Moskowitz, Ooi, Pedersen (2012), "Time Series Momentum".** 58 liquid futures and forwards (24 commodities, 12 currency pairs, 9 equity indexes, 13 government bond futures). Data from Jan 1965; main test Jan 1985 to Dec 2009. Rule: sign of the past 12-month excess return sets long or short, held for 1 month, each position sized to 40% annualised volatility. The diversified portfolio had a Sharpe ratio above one, about 2.5 times that of the equity market. All 58 contracts had positive 12-month TSMOM returns, 52 of them significant at 5%. An out-of-sample check on 1966-1985 gave a Sharpe of 1.1. The Sharpes in the paper are gross (no costs, no fees). Returns were largest in the biggest up and down equity years (a "smile" or straddle-like payoff). https://fairmodel.econ.yale.edu/ec439/jpde.pdf
- **Hurst, Ooi, Pedersen (2017), "A Century of Evidence on Trend-Following Investing".** 67 markets (29 commodities, 11 equity indices, 15 bond markets, 12 currency pairs), 1880-2016. Rule: equal mix of 1-, 3- and 12-month signals, each market volatility-scaled, portfolio targeting 10% annual volatility. Reported through a secondary summary: net of costs and fees Sharpe 0.76; 11.0% annual excess return gross of fees but net of costs, 7.3% after a 2/20 fee; volatility 9.3%; net returns positive in every decade (lowest 1.6%, decade starting 1910); drawdowns of up to 25%; positive in 8 of the 10 worst 60/40 drawdowns. Average single-market Sharpe only about 0.4. Costs were assumed to be several times modern estimates in early decades. Roll costs were not included. https://fairmodel.econ.yale.edu/ec439/hurst.pdf and https://alphaarchitect.com/2018/02/08/time-series-momentum-aka-trend-following-the-historical-evidence/
- **Baltas & Kosowski (2013), "Momentum Strategies in Futures Markets and Trend-Following Funds".** 75 futures (26 commodities, 23 equity indices, 7 currencies, 19 bonds), Dec 1974 to Feb 2013. Sign-of-12-month-return strategy: Sharpe 1.04 with a 3-month Yang-Zhang volatility estimate (0.83 with a 1-month standard-deviation estimate), both before costs. Using a smoother TREND signal instead of the pure sign cut turnover from 162.38% to 54.76% while Sharpe moved from 1.04 to 0.99, which they say is not statistically different. The lesson is that cost control is cheap if the signal is smoothed. https://www.cmegroup.com/content/dam/cmegroup/education/files/improving-time-series-momentum-strategies.pdf

### 1.2 What happened after 2009
- Babbedge and Kerson (Gresham, 2019): Barclay CTA Index Sharpe about 0.8 before the financial crisis versus about 0.1 after (March 2009 on). They find no crowding evidence. Large trends fell from 10% of quarters to 5%. Caveat: the authors sell alternative-commodity trend, so the paper promotes their own product. https://www.cmegroup.com/education/files/trends-not-dead-babbedge-kerson-2019.pdf
- AQR (summary above): SG CTA Trend sub-index was -0.8% annualised for 2009 to mid-2013. AQR blames fewer large moves, not broken mechanics, and sees little evidence of a permanent change. https://www.aqr.com/Insights/Research/Journal-Article/You-Cant-Always-Trend-When-You-Want
- Man Group: SG Trend 2009-2013 returned -1.8% in total, then +19.7% in 2014. Rolling 12-month return to 30 April 2025 was -18.6%; only twice has it lost more than 15% over 12 months (previous -16.0% in Jan 2019). After all rolling 12-month drawdowns over 10%, the next 12 months averaged +9.8%. A simulated 0.6 Sharpe, 15%-volatility strategy shows a 32% drawdown with investors underwater nine years. https://www.man.com/insights/is-this-time-different (Man sells trend funds.)
- Cambridge Associates: SG Trend fell 20.4% from May 2024 to May 2025, its second-largest drawdown since 2000; 16 drawdowns over 10% since 2000 (one every 18-24 months); +20.9% in 2008 and +27.4% in 2022. https://publishedresearch.cambridgeassociates.com/?p=19140
- Hedgeweek: SG Trend +27.3% in 2022. https://www.hedgeweek.com/trend-followers-turn-leaders-ctas-deliver-record-returns-2022/
- Short-term trend has weakened: an arXiv replication paper (24 liquid futures, 2010-2025, 2 bp round-turn cost) finds a Sharpe-optimal blend of about 17% short-term (10-60 day) to 83% long-term (500 day). https://arxiv.org/html/2507.15876v1 A second paper (about 23 futures, Aug 2015 to Aug 2025, costs 2-15 bp) shows Sharpe of 0.20 (20d), 0.21 (60d), 0.21 (125d), 0.42 (250d), 0.47 (500d). Slow horizons did better than fast ones. https://arxiv.org/html/2510.23150v2

### 1.3 Diversification and signal design
- Graham Capital: trend-following Sharpe rises with the number of markets and saturates around 40-60 (about 50 named as the point it stops rising). Even 10% average correlation between markets sharply reduces the gain. Test signal: a (20,120) moving-average crossover. https://www.grahamcapital.com/blog/market-diversification
- Single-EMA argument: one EMA with its speed tied to the market's trend persistence may be as good as a basket of indicators, and the best parameters change with universe size (the optimal rule is more cautious with many correlated assets). https://arxiv.org/html/2504.10914v9
- Robert Carver's published view, via a paywalled CXO summary, is that realistic Sharpe ratios "rarely exceed 1.0". https://www.cxoadvisory.com/big-ideas/a-few-notes-on-systematic-trading (Only that one number was readable.)

### 1.4 Retail-friendly variants
- **Donchian ensemble on crypto** (Zarattini, Pagani, Barbon, 2025): long-only; each lookback from 5 to 360 days enters when the close exceeds the prior maximum close, with a trailing stop; sized to 25% volatility with leverage capped at 200%; equal-weight ensemble. Abstract: Sharpe above 1.5 net of fees and 10.8% annualised alpha versus Bitcoin on a rotational top-20 liquid-coin portfolio. Costs of 0.10%, 0.25%, 0.50% were tested; a cost-reduction technique is proposed. Authors are from an asset-management group; paper not independently replicated (as far as I found). https://ideas.repec.org/p/chf/rpseri/rp2580.html and https://www.cxoadvisory.com/technical-trading/crypto-asset-trend-following-strategies/
- **ETF-level timing:** Faber-style 10-month SMA timing over five asset classes returned 10.5% annualised versus 9.9% for buy and hold (1973-2012), mostly a drawdown benefit. CXO flagged data-snooping and no real costs. https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages
- **Trend ETFs:** DBMF charges 0.85% and mimics the 20 largest CTA funds using about ten core factors. https://www.nasdaq.com/articles/a-historical-look-at-managed-futures-returns-and-performance Replication papers cite 0.70-0.80 correlation with SG Trend (from other papers, via the arXiv replication page).
- **Small-account futures:** NinjaTrader suggests micros for $1,000 to $10,000 accounts and a $100,000 account for real cross-asset diversification. https://ninjatrader.com/futures/blogs/futures-trading-account-size/ Retail forum users complain CFD costs (spread, overnight financing) erode multi-day trend systems; no hard cost numbers there. https://www.prorealcode.com/reply/259145

## 2. Evidence quality and caveats

**Strong:** that a diversified, volatility-scaled long/short trend portfolio had positive returns across a century, across many asset classes, with positive convexity in crashes. Multiple independent authors, long out-of-sample.
**Medium:** the expected Sharpe. Gross 1.0+ in 1985-2009, net about 0.76 over 1880-2016 for a 67-market portfolio, and about zero to 0.5 in 2009-2025 depending on index and window. A fair planning number for a NEW retail implementation is Sharpe 0.3-0.6 net, with 10-20 year spells of mediocre results.
**Weak:** crypto Donchian (few years of data, one team, high bull-market drift); anything claiming replication ETFs beat true CTAs; vendor-authored papers (Gresham, Man, AQR, Cambridge sell or advise on trend).
**Caveats that matter for Viko:**
1. The edge needs many uncorrelated markets. With 6-10 markets the headline Sharpe does not apply; the portfolio is lumpy and a single whipsaw year can cost 15-25%.
2. Single-market trend Sharpe is only about 0.4 (Hurst et al.). Most of the portfolio Sharpe comes from diversification, not from any one chart.
3. Win rate is low (typically 35-45%) and the payoff is a few big winners. Long drawdowns (several years flat) are normal; 20-30% drawdowns at 10-15% vol.
4. Costs: papers use 1-2 bp per trade for liquid futures. Retail CFDs cost more (spread plus financing on short and long positions held for weeks). Rolling costs are often excluded.
5. Papers use leverage up to 10-40% volatility targets. A small account cannot always hold the contract size the formula wants (lot minimums).
6. My sources were read through a summarising tool; the original PDFs should be checked before any number is quoted to the owner.

## 3. How this compares with Viko today
- Viko's one working slice (daily, long-only, wave-3 entry above EMA200, wide stops, +0.23R after costs, about 1 signal a day over 300 markets) is already a disguised trend-following rule: long-only, above a 200-day average, wide ATR stops. That supports the thesis that the trend part is what works and the wave counting adds little.
- What it lacks versus a CTA-style core: (a) position sizing by volatility across all open trades (Viko sizes by stop distance at 0.5% risk, which is similar but risk is not capped per asset class); (b) shorts; (c) cross-asset balance; (d) a portfolio-level Sharpe/drawdown view instead of per-trade R; (e) slow exits (trailing stops exist; trend rules exit on signal reversal); (f) the 12-month sign rule has never been tested as a baseline.
- Evidence standard: Viko requires t at least 2 and 100 or more trades per half. A trend portfolio is judged by monthly returns, not trade counts, so the lab needs a portfolio-level test (below).

## 4. Concrete ideas for Viko

### Idea A. "Trend baseline" benchmark in the lab (no-skill reference)
- **How:** add a lab script that trades the plain MOP rule on the scanned daily universe: long if the 12-month return is positive, short (or flat for long-only) if negative, each market sized to equal volatility (for example 10% annualised volatility divided across markets), rebalanced monthly. Report portfolio Sharpe, CAGR, max drawdown, per half (70/30 time split).
- **Benefit:** tells the owner whether Elliott/Wyckoff adds anything over a 20-line rule. If the plain rule matches +0.23R-equivalent, the wave layer can be removed (less code, fewer bugs).
- **Risks:** the owner's universe has survivorship bias if it includes today's listed stocks; use indices, commodities, FX majors, bond ETFs first.
- **Test:** Sharpe after Viko costs on old 70% and new 30%; compare to the current slice at equal volatility.

### Idea B. Multi-horizon EWMAC / Donchian ensemble with volatility targeting (the "one core engine")
- **How:** per market, average several signals (for example EMA crossover pairs 16/64, 32/128, 64/256, or Donchian 20/50/100/250/500), scale to a forecast between -1 and +1, size to a volatility target (for example 10% a year across the book). The slow end gets most of the weight per the 2024-25 horizon evidence (250d and 500d Sharpe 0.42-0.47 versus 0.2 for 20-125d).
- **Benefit:** replaces the all-or-nothing "approve a wave-3 buy" with a continuous position; smooth exposure means fewer binary decisions, lower turnover (Baltas-Kosowski: TREND vs SIGN cut turnover 66% with Sharpe 1.04 to 0.99).
- **Risks:** many parameters invite overfitting; use fixed textbook parameters, no optimisation per market. Short selling may not be available at some brokers.
- **Test:** run on all 300 markets, time-ordered split; include double-cost stress; require positive in both halves and across asset classes. Compare with Idea A.

### Idea C. Diversification gate: risk-parity across asset classes and a correlation cap
- **How:** group markets into classes (equity indices, bonds, metals, energy, agriculture, FX, crypto). Cap risk per class (for example 25% of total risk budget) and scale down when average pairwise correlation of open positions rises (Graham: even 10% average correlation sharply reduces the gain; benefit saturates at about 40-60 markets). Viko already has `MAX_OPEN = 5` and scans about 300 markets, so the data is there.
- **Benefit:** the current rule, with five positions, may hold five correlated stock-index longs. This ensures the five approved trades are different bets.
- **Risks:** may reduce frequency toward below one trade a day; compare against the owner's "one approval a day" goal.
- **Test:** in the lab, replay approved signals with and without the class cap; compare portfolio Sharpe and 95th-percentile drawdown (the existing audit threshold of 20%).

### Idea D. Add the short side and the "crisis" leg, but only via instruments that suit the account
- **How:** MOP shows the payoff is convex: biggest gains in the largest up and down equity years, and positive in 8 of the 10 worst 60/40 drawdowns. Viko is buy-only, so in a bear market it sits out or loses. Test shorts on indices, gold/commodities, bonds and FX (via CFDs) with the same 200-day rule mirrored (close below EMA200, wave-3 down).
- **Benefit:** a hedge that pays when the long book hurts; cuts portfolio drawdown more than it raises return.
- **Risks:** the lab found buy-only works and shorts did not (per Viko notes). A mirrored rule may fail; swap/financing on short CFDs. Test only the 12-month sign rule on shorts, not the wave count.
- **Test:** short-only half of Idea A, per half and per class; needs 100 or more trades per half or aggregate as a portfolio.

### Idea E. Slow-signal exits: replace target-2/trailing combo with a signal-reversal exit test
- **How:** CTA rules hold until the trend signal flips (for example price closes below a 100-day low or EMA crossover reversal) rather than at fixed R targets. Current exit is take profit at target 2 or trailing stop. Test an alternative: no target, exit only on a Donchian 50- or 100-day low or ATR chandelier (3x ATR).
- **Benefit:** trend payoff is a few big winners; capping at target 2 may cut the right tail that makes up the profit. Baltas-Kosowski and Zarattini both rely on trailing exits, not targets.
- **Risks:** lower win rate, larger give-back; psychological and drawdown cost for a small account; the owner decided on target 2 on Nov 30 2026, so this needs his sign-off and evidence.
- **Test:** same entries, three exit rules (current, no-target trailing, Donchian low), compare expectancy in R after costs, per half. Report the share of profit from the top 10% of trades.

### Idea F. Implementation options for the small, Kenya-based, phone-first account
- **ETF route (cheapest, simplest, long-only):** monthly 10-month-SMA (or 12-month return) timing on a basket of ETFs (equities by region, bonds, gold, commodities, REITs). Only works where the broker offers these ETFs; Viko's brokers (MT5, Deriv, Binance, Bybit) mostly give CFDs, so check availability first.
- **CFD route (what Viko has):** index, metal, energy CFDs on MT5/Deriv. Cost is spread plus overnight swap; model swap explicitly in `costs.ts` (rates differ for long and short). Check lot minimums so that risk 0.5% is reachable.
- **Fund route:** a trend ETF such as DBMF (0.85% fee) could serve as a benchmark and a no-effort alternative; it is a replication of CTA funds, not a copy.
- **Micro futures** (CME micros) need a US/EU futures broker; probably not reachable from Kenya via Viko's current brokers; mention only as benchmark.
- **Test:** compute breakeven: holding cost per day times average days held (trend trades last weeks) versus the average winner; add to `costs.ts`, rerun the current slice, see whether +0.23R survives swaps.

### Idea G. Portfolio view and "trend season" dashboard
- **How:** add a portfolio page: monthly returns, rolling 12-month Sharpe, current drawdown versus the typical depth for trend (10-25% drawdowns, 18-24 months between 10% ones, flat for years). Show a message like "this is a normal flat spell" only when the current drawdown is within the lab's historical envelope.
- **Benefit:** helps the owner avoid abandoning a working edge during an ordinary drawdown, and helps him spot a real break (when the drawdown exceeds the Monte Carlo 95th percentile).
- **Risks:** can excuse a broken rule; tie it to the audit's pre-registered threshold, not to feelings.

## 5. Bottom line
Trend following has the strongest long-run, cross-asset evidence in this literature, but its net Sharpe since 2009 is modest (about 0 to 0.5), it needs 40-60 markets, and it brings multi-year flat spells. Viko's surviving slice is already a simple trend rule; the best use of this research is to (1) benchmark it against a plain volatility-scaled 12-month trend portfolio, (2) add portfolio-level risk (asset-class caps, volatility targeting), (3) test slow exits and shorts, and (4) price swap costs properly. Do not expect more than a net portfolio Sharpe of about 0.3-0.6; it will not fix a losing account quickly.

## 6. Sources
- Moskowitz, Ooi, Pedersen, Time Series Momentum: https://fairmodel.econ.yale.edu/ec439/jpde.pdf (also https://papers.ssrn.com/abstract=2089463)
- Hurst, Ooi, Pedersen, A Century of Evidence: https://fairmodel.econ.yale.edu/ec439/hurst.pdf ; summary https://alphaarchitect.com/2018/02/08/time-series-momentum-aka-trend-following-the-historical-evidence/
- Baltas & Kosowski (CME-hosted versions): https://www.cmegroup.com/content/dam/cmegroup/education/files/improving-time-series-momentum-strategies.pdf
- Babbedge & Kerson, Trend is not dead: https://www.cmegroup.com/education/files/trends-not-dead-babbedge-kerson-2019.pdf
- AQR, You Can't Always Trend When You Want: https://www.aqr.com/Insights/Research/Journal-Article/You-Cant-Always-Trend-When-You-Want
- Man Group, Is this time different: https://www.man.com/insights/is-this-time-different ; Deep dive: https://www.man.com/insights/deep-dive-trend-following
- Cambridge Associates: https://publishedresearch.cambridgeassociates.com/?p=19140
- Hedgeweek 2022: https://www.hedgeweek.com/trend-followers-turn-leaders-ctas-deliver-record-returns-2022/
- Graham Capital, Market Diversification: https://www.grahamcapital.com/blog/market-diversification
- arXiv 2507.15876 (short vs long trend): https://arxiv.org/html/2507.15876v1
- arXiv 2510.23150 (trend premia structure): https://arxiv.org/html/2510.23150v2
- arXiv 2504.10914 (single EMA, cherry-picking): https://arxiv.org/html/2504.10914v9
- Zarattini, Pagani, Barbon, Catching Crypto Trends: https://ideas.repec.org/p/chf/rpseri/rp2580.html ; https://www.cxoadvisory.com/technical-trading/crypto-asset-trend-following-strategies/
- CXO on Faber SMA timing: https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages
- CXO on Carver: https://www.cxoadvisory.com/big-ideas/a-few-notes-on-systematic-trading
- DBMF background: https://www.nasdaq.com/articles/a-historical-look-at-managed-futures-returns-and-performance
- NinjaTrader account sizes: https://ninjatrader.com/futures/blogs/futures-trading-account-size/
- Retail CFD cost discussion: https://www.prorealcode.com/reply/259145
