# 09 - Low-frequency tactical allocation (GTAA, GEM, PAA/VAA/BAA, permanent portfolios)

Researcher note: the shared web-search budget ran out partway through, and Allocate Smartly was blocked by a permission prompt. So I have no Allocate Smartly or Portfolio Visualizer post-publication tables. I also have no sourced numbers for permanent/all-weather portfolios or sector rotation. Where I rely on general knowledge instead of a fetched page, I say so. Nothing here was computed by me. Every figure comes from a cited page.

## 1. Findings

### 1a. Faber GTAA (10-month SMA on five asset classes)
- Rule: hold each of SPY, EFA, BND, VNQ, GSG when above its 10-month SMA, else cash, with equal weights and monthly checks. Source: [Quantpedia](https://quantpedia.com/strategies/asset-class-trend-following).
- Original paper claim, per the CXO summary: 10.5% vs 9.9% a year for buy-and-hold over 1973-2012. The edge is mostly lower drawdown, not higher return. CXO flags the numbers as gross of costs and taxes, with data-snooping risk and same-day signal/entry look-ahead. [CXO](https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages)
- Concretum's update: Sharpe 0.81, CAGR 11.7%, max drawdown 9.5% for 1972-2005. For 2006 to Mar 2025 (after publication) it was Sharpe 0.68, CAGR 6.05%, max drawdown 11.7%. [Concretum](https://concretumgroup.substack.com/p/global-tactical-asset-allocation)
- Meaning: after publication the strategy lost about half its CAGR. The risk control (drawdown near 12%) held up, but it no longer produces stock-like returns. This matches the general "it protects, it does not boost" reputation.
- CXO also cites a counterexample: an SMA21/SMA200 ratio on the S&P 500 underperformed buy-and-hold from 1950 (7.30% vs 8.17% CAGR). Not every moving-average rule works.

### 1b. Antonacci Dual Momentum / GEM
- Antonacci's own 1974-2013 test: 17.43% a year vs 9.55% for buy-and-hold ACWI, monthly, gross of costs. [CXO](https://www.cxoadvisory.com/momentum-investing/a-few-notes-on-dual-momentum-investing) A blogger quotes 17.43% vs 12.34% for the S&P 500 and a worst year of -17.84%. [einvestingforbeginners](https://einvestingforbeginners.com/?p=11641)
- Extended backtest from 1950 to Sep 2018: GEM 15.8% CAGR with worst drawdown -17.8%, against a global-allocation benchmark at 10.0% and -41.2%. [HVST](https://www.hvst.com/posts/extended-backtest-of-global-equities-momentum-X34TPYzQ) That is long in-sample, mostly before the 2013 publication.
- Robustness work (Newfound, 2019): the 1950-2018 hypothetical average of the five worst drawdowns was 16.5% for the original specification. Pairwise correlation between look-back specifications was about 0.77, and the authors concluded all specifications have equal merit, favoring an ensemble of lookbacks. Their ensemble got Sharpe 0.93 vs 0.90 original. The article says nothing about post-2018 results. [Advisor Perspectives](https://api.advisorperspectives.com/articles/2019/05/06/global-equity-momentum-a-craftsmans-perspective)
- A Substack author admits some permutations "slipped into data-mining territory," and notes GEM whipsawed in March 2020 (moved to bonds as equities recovered). [freefloat](https://freefloat.substack.com/p/global-equities-momentum)
- CXO has a teaser that a dual-momentum variant underperformed a 60/40 SPY/IEF mix in an Oct 2026 test; the page gave no detail, so treat as an unverified pointer.
- I could not retrieve hard post-2013 GEM numbers. Widely repeated community experience (from my background knowledge, not verified here): GEM spent years in US equities, lagged slightly in 2014-2019, and was whipsawed in 2020 and 2022. Needs checking with real data.

### 1c. Keller family (PAA 2016, VAA 2017, HAA 2018, BAA 2022)
- VAA (Keller & Keuning): headline was 10-16% CAGR vs 7-8% for benchmarks, "out-of-sample 1993-2016." But the breadth thresholds were optimized in the first half, so this is a split-sample result, not a true forward test. Costs modeled at 0.1% one-way. [CXO on VAA](https://www.cxoadvisory.com/technical-trading/conservative-breadth-rule-for-asset-class-momentum-crash-protection/)
- BAA (Keller, SSRN 4166845, Dec 1970 to Jun 2022): the balanced version G12/T6 had 14.6% CAGR, 8.7% max monthly drawdown, Sharpe 1.19, and 472% annual turnover. The aggressive G4/T1 had 21.0% CAGR, 14.6% drawdown, Sharpe 1.21, and 523% turnover. The author tuned on 1970-1980 and 2012-2022, leaving 1980-2012 as the "out-of-sample" window. [SSRN PDF mirror](https://thechartist.com.au/wp-content/uploads/2024/12/5369/SSRN-id4166845.pdf). Rules: if any of SPY/VWO/VEA/BND has negative 13612W momentum, switch to a defensive set (TIP, DBC, BIL, IEF, TLT, LQD, BND), else hold top picks from the offensive set. [CXO on BAA](https://www.cxoadvisory.com/momentum-investing/complex-offensive-defensive-asset-class-momentum). ETF returns before inception were modeled.
- Critical read: the BAA results are essentially in-sample (the author tuned on both ends), the paper was published in mid-2022, and 400-500% annual turnover means costs and taxes matter. Aggressive versions concentrate in 1-4 assets, so luck of the month matters. Post-July-2022 live performance: not found.
- A third-party BAA page says the strategy trailed its benchmark in most years, with gains concentrated in 2008 and 2022. Short live record. [TuringTrader](https://turingtrader-com.web.app/portfolios/keller-bold-asset-allocation)

### 1d. Wider evidence on trend following
- Long-horizon academic support: Hurst-Ooi-Pedersen 1880-2016, 67 markets, net 11.2% a year at about 9.7% volatility, and trend was positive in 8 of the 10 biggest 60/40 drawdowns. [Alpha Architect](https://alphaarchitect.com/portfolio-efficiency/). The same piece notes trend often lags for long stretches after crises, and that stocks lagged T-bills for 15, 17 and 13 years in three episodes.
- Post-2008 decay in futures trend: static 12-month trend averaged about 6.4% over 1990-2022 but only 0.3% in 2009-2019 (Sharpe 0.03). A dynamic version that adjusts for market "turning points" did better (Sharpe 0.22-0.34 post-GFC). Paper notes SG Trend Index Sharpe fell from about 0.41 (2000-2009) to 0.21 (2010-2019). [Harvey et al., Breaking Bad Trends](https://people.duke.edu/~charvey/Research/Published_Papers/P167_Breaking_bad_trends.pdf)
- A July 2026 paper (as summarized by Swedroe) found short-term trend (5-20 day signals) stopped working after 2008-09, while slow signals were largely unaffected. [Alpha Architect](https://alphaarchitect.com/short-term-trend-following/). Relevant to Viko: slow signals survive; fast ones decay. This lines up with Viko's own finding that intraday fails and daily survives.
- Real-world funds: tactical-allocation mutual funds averaged about 5.0% a year over 20 years vs 7.8% for 60/40, with expense ratios near 1.4%, and 126 of 243 funds were merged or closed. Funds are discretionary and costly, so not the same as rules-based, but it is a caution. [Morningstar](https://www.morningstar.com/funds/why-tactical-allocation-funds-failedagain)

### 1e. Leveraged community variant
- A Reddit r/LETFs post backtested dual momentum with leveraged ETFs: 17.26% CAGR, -45% max drawdown, Sharpe 0.58. Commenters raised volatility decay and the author splits rebalancing across two dates a month to reduce timing luck. [r/LETFs mirror](https://redlib.ssps.io/r/LETFs/comments/1jj4tad/leveraged_dual_momentum_backtest/mjo2h4m/?context=3). A -45% drawdown is nowhere near compatible with Viko's drawdown limits.

### 1f. Gaps
Permanent portfolio, All-Weather and sector rotation: no fetched evidence. From general knowledge (unverified), the permanent portfolio (25% each stocks, long bonds, gold, cash) has low drawdowns but was hit in 2022 when stocks and bonds fell together; sector rotation has a mixed record after costs. Do not rely on this without testing.

## 2. Evidence quality

| Source type | Quality | Why |
|---|---|---|
| Original papers (Faber, Antonacci, Keller) | Low-moderate | Gross or lightly costed, parameters picked on the same data, results pre-publication. |
| Concretum GTAA update | Moderate | Genuine post-publication period 2006-2025, but one blog, rules slightly differ. |
| Newfound ensemble | Moderate | Honest about spec-equivalence, but ends 2018. |
| Keller BAA | Low | Tuned on both ends, ETF history modeled, 400-500% turnover. |
| Harvey and Swedroe trend papers | High | Large samples, but futures, not retail ETFs. |
| Morningstar fund data | Moderate | Real money, but discretionary funds with high fees. |
| Reddit / blogs | Low | Anecdotal, unverified backtests. |

Consistent pattern: these systems cut drawdowns more than they raise returns, and the headline return advantages shrink after publication. Selection bias is large: Allocate Smartly-style lists show only strategies someone published.

## 3. Concrete ideas for Viko

### Idea 1: "Regime gate" from slow trend, used as an overlay on the existing daily wave-3 strategy
- How: compute a monthly-updated market state per asset class (price vs 10-month SMA, plus 12-1 momentum) and only let the existing wave-3 buy signals fire in markets whose class is "on." Viko already requires close above EMA200; this adds the monthly class-level view and a global breadth count (how many of ~12 classes are on).
- Benefit: reduces exposure during broad risk-off months, such as 2022, without adding a new rulebook. Cheap to build because data and engine already exist.
- Risks: probably redundant with the EMA200 filter; may drop trade count below one approval a day.
- Test: add as a filter in the lab; judge by the project rule (older 70% / newer 30%, 100+ trades each, t>=2). Log the result in lab/research/README.md.

### Idea 2: Core "monthly allocation" tab with paper-only tracking (a second product, not a replacement)
- How: once a month (first trading day), the app shows target weights for a small basket: e.g. GTAA-5 (SPY, EFA, BND, VNQ, GSG) plus gold. A "do this one trade list" screen: sells and buys with the sizes. Paper-first, with a live paper track record versus buy-and-hold SPY and versus Viko's own results.
- Benefit: converts the owner's attention from daily noise to a 10-minute monthly task; turnover tiny compared with daily trading (for GTAA-5 the signal flips a few times a year per asset; I did not find a sourced turnover figure, so measure it). Costs are mostly spread, and a small account suffers far less from commissions at monthly frequency.
- Risks: expect only 6% CAGR-like returns, per Concretum's post-2006 numbers, i.e., it will not "make the account grow fast." Positioning must be sold as risk control. Kenya-based access to US ETFs and tax treatment need checking (CFD or tracking-product equivalents may be needed; not verified).
- Test: replicate Concretum's 2006-2025 numbers (Sharpe 0.68, CAGR 6.05%, DD 11.7%) from Viko's own data as a sanity check; if reproduction fails, drop it.

### Idea 3: Ensemble + tranching to cut timing luck and signal whipsaw
- How: instead of one rule, average several lookbacks (e.g. 3/6/9/12-month momentum, 10-month SMA) and split the monthly rebalance in two halves on different days (the r/LETFs author does this on the 1st and 15th). Newfound found spec correlation of 0.77 and equal merit, so averaging costs little.
- Benefit: avoids picking the one lucky parameter, which is exactly the data-mining critique. Lowers the chance that a single day's close decides a whole month.
- Risks: more trades, more costs; averaging cannot rescue a dead idea.
- Test: run each single spec and the ensemble in the lab with realistic costs from `costs.ts`, and compare the spread of results across specs. A wide spread signals fragility.

### Idea 4: Canary-based "go to cash/defensive" switch for the whole account (position-sizing, not new trades)
- How: borrow the BAA canary idea. If SPY, VEA, VWO and BND all show positive momentum, normal risk (0.5% per trade). If any is negative, reduce risk per trade (for example to half) or pause new buys. Simple and explainable on a phone.
- Benefit: Viko only has an edge buy-side above EMA200, so this scales exposure down when the broad market weakens. Keller reports big drawdown reduction (about 8.7-14.6% max monthly DD, tuned in-sample), but that is not proof for Viko.
- Risks: canary rules whipsaw (GEM in March 2020); also more in-sample risk if thresholds are tuned.
- Test: backtest Viko trades split by canary state; require the stronger state to show higher R after costs in both time halves.

### Idea 5: Show an honest "benchmark and cash" scoreboard; treat "do nothing" as a valid output
- How: every dashboard compares Viko's equity curve with SPY buy-and-hold, with a monthly GTAA-5 paper portfolio, and with cash/T-bills. If Viko's rolling 12-month result trails these, display it plainly and suggest lowering risk or moving funds to the allocation sleeve.
- Benefit: the owner says the app is losing money; this makes the opportunity cost visible and puts the safe default (allocation) in front of the trading signals. Morningstar's fund data suggests static or simple mixes beat active tactical tinkering, so the benchmark is a high bar.
- Risks: may reveal that simple wins; that is the point.
- Test: no strategy test; a reporting feature with the same costs.

### Idea 6 (lower priority): Sector/country rotation sleeve, tested only as a lab experiment
- How: monthly top-3 of about 11 sector ETFs or about 8 country ETFs by 6-12 month return, only when the asset is above its 10-month SMA, else cash.
- Benefit: more trades than GTAA-5, still monthly.
- Risks: I found no fetched post-publication evidence here, so the prior is skeptical. High overlap with US equity beta.
- Test: the standard lab protocol with the 100-trade-per-half rule. Monthly rotation across 11 sectors for 10-15 years may not reach 100 trades per half; then it fails the rule and gets dropped. Note that honestly.

### Idea 7 (do not build): leveraged variants and Keller aggressive G4/T1
Reddit's -45% drawdown and 500% turnover break Viko's loss-limit philosophy. Keep out.

## 4. Suggested order if the owner wants to pursue this
1. Reproduce Concretum's GTAA numbers on Viko data (Idea 2 sanity check).
2. Test the regime-gate and canary overlays on the existing wave-3 trade list (Ideas 1 and 4). This costs the least and fits the lab rules.
3. Only then build the monthly allocation tab. Expected return: about equity-like minus a bit, with drawdowns of roughly 10-12%, not a profit engine for a small account. Say so in the app.

## 5. Open questions for later researchers
- Real post-2013 GEM and post-2016 VAA/PAA/HAA results. Allocate Smartly is the obvious place but was not reachable here.
- Kenyan broker access to the ETFs (SPY, EFA, BND, VNQ, GSG, GLD) or CFD equivalents, overnight financing on CFDs, and Kenyan tax on foreign gains.
- Permanent portfolio and All-Weather post-2022 numbers.

## 6. Sources
- https://quantpedia.com/strategies/asset-class-trend-following
- https://concretumgroup.substack.com/p/global-tactical-asset-allocation
- https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages
- https://www.cxoadvisory.com/momentum-investing/a-few-notes-on-dual-momentum-investing
- https://einvestingforbeginners.com/?p=11641
- https://www.hvst.com/posts/extended-backtest-of-global-equities-momentum-X34TPYzQ
- https://api.advisorperspectives.com/articles/2019/05/06/global-equity-momentum-a-craftsmans-perspective
- https://freefloat.substack.com/p/global-equities-momentum
- https://www.cxoadvisory.com/technical-trading/conservative-breadth-rule-for-asset-class-momentum-crash-protection/
- https://www.cxoadvisory.com/momentum-investing/complex-offensive-defensive-asset-class-momentum
- https://thechartist.com.au/wp-content/uploads/2024/12/5369/SSRN-id4166845.pdf (mirror of Keller, SSRN 4166845)
- https://turingtrader-com.web.app/portfolios/keller-bold-asset-allocation
- https://alphaarchitect.com/portfolio-efficiency/
- https://alphaarchitect.com/short-term-trend-following/
- https://people.duke.edu/~charvey/Research/Published_Papers/P167_Breaking_bad_trends.pdf
- https://www.morningstar.com/funds/why-tactical-allocation-funds-failedagain
- https://redlib.ssps.io/r/LETFs/comments/1jj4tad/leveraged_dual_momentum_backtest/mjo2h4m/?context=3
- Not reachable: allocatesmartly.com (permission prompt unanswered). Not retrieved: Portfolio Visualizer, SSRN originals for Faber (962461), Antonacci, PAA (2759734), VAA (3002624).
