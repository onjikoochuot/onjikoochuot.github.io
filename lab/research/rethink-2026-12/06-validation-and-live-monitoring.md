# 06 - Validation and live monitoring: how professionals decide a strategy is real

Scope note: research only. The web-search budget ran out after about 12 searches and 8 fetches. Two pages (Chan's blog, an IBKR Campus article) and the AMS "pseudo-mathematics" paper were blocked. Numbers below come only from pages I actually read, or from my own Python arithmetic (labelled "computed"). Where I rely on memory, I say so.

## 1. Findings

### 1.1 The professional bar for "real" is higher than t >= 2
- Harvey, Liu and Zhu (2016) argue that a newly discovered factor should clear a t-ratio above 3.0, not 2.0, because hundreds of factors have been tried. They also state that most claimed findings in financial economics are likely false. https://www.nber.org/papers/w20592
- Harvey and Liu's "Evaluating Trading Strategies" shows how fast the hurdle rises with the number of tests. Bonferroni hurdles are about 2.8 for 10 tests, 3.66 for 200, and 4.1 for 1,000. A strategy with Sharpe 0.92 and t = 2.91 shrinks to about 0.08 after adjusting for 200 tests (a 91% haircut). They add that splitting data into an out-of-sample (OOS) period costs power: with only 60 monthly OOS points, a truly good strategy can easily fail. https://people.duke.edu/~charvey/Research/Published_Papers/P116_Evaluating_trading_strategies.pdf
- Harvey, writing for Man Institute, calls the old "cut backtest Sharpe by 50%" rule a serious mistake. The correct haircut is nonlinear: very high Sharpes lose little, marginal ones lose most. The number of prior tests is an input you must honestly assume. https://www.man.com/insights/backtesting
- Bailey and López de Prado's Deflated Sharpe Ratio (DSR) replaces the zero benchmark with the expected maximum Sharpe you would get from N independent trials of pure noise. It also adjusts for skew, kurtosis and track-record length. https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio and https://papers.ssrn.com/abstract=2460551
- The Probabilistic Sharpe Ratio (PSR) and Minimum Track Record Length (MinTRL) answer "how long must I observe this strategy before I can reject a true Sharpe below X at confidence Y". https://www.risk.net/journal-risk/2223785/sharpe-ratio-efficient-frontier
- The Probability of Backtest Overfitting (PBO, via CSCV) estimates how often the in-sample winner ranks below median OOS. The authors say plain hold-out samples are unreliable for investment backtests. https://papers.ssrn.com/abstract=2326253. Harvey and Liu report a PBO of 0.45 on their 200 random strategies, meaning PBO is a useful complement and not a substitute.

### 1.2 Backtests barely predict live results
- Quantopian study (Wiecki et al.), 888 algorithms, at least 6 months live: backtest Sharpe predicted OOS Sharpe with R-squared below 0.025. More backtesting by the author meant a bigger in-sample/OOS gap, which they read as overfitting. Picking by highest backtest Sharpe did worse than alternatives. The best single predictor was the most recent in-sample year's Sharpe, plus volatility, drawdown and hedging features. https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/
- McLean and Pontiff, 97 published stock predictors: returns were 26 points lower out-of-sample (before publication), and 58 points lower after publication. The authors read the extra 32 points as arbitrageurs trading the published idea. Monthly averages: 0.582% in-sample, 0.402% post-sample pre-publication, 0.264% post-publication. https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary
- Practical reading: expect a 26% shrink even for an honest, never-published, held-out edge. Expect up to 58% for a famous idea such as "buy above the 200-day EMA". Viko's wave-3 setup is obscure, but the EMA200 and trend filters are not.

### 1.3 Live monitoring is a change-detection problem, and naive monitors fire falsely
From an MQL5 article that simulates monitors on trade streams (a practitioner source, not peer reviewed): https://www.mql5.com/en/articles/24470
- A Bayesian "retire when P(win rate below baseline) > 0.95" rule, checked after every trade, false-alarmed in 33.4% of 300-trade healthy runs, versus 5.2% for a single look. This is the classic repeated-testing trap.
- A one-shot Wald SPRT with latching decisions detected a degraded stream in only 3.3% of runs. It accepts "healthy" early and stops looking.
- Page's CUSUM with a reflecting barrier (the recommended design) with the default boundary detected a 10-point win-rate drop 78.3% of the time but false-alarmed in 20.7% of healthy runs. Calibrated to a 5% false-alarm rate over 300 trades, it detected the drop in 88.4% of runs, with median delay 119 trades.
- A profit-factor trend test with monthly checks false-alarmed 25.8% at p = 0.05 but 5.3% at p = 0.005. Autocorrelated trades inflate false alarms (19.7% at lag-1 autocorrelation 0.6 under a naive permutation test), so use block resampling.
- Lesson: any monitor must be calibrated to a planned false-alarm budget. Detection of a modest decay takes on the order of 100+ trades, so a kill-switch is for catastrophic breaks, not early tuning.

### 1.4 Is Viko's daily edge likely real? (computed)
Inputs from CLAUDE.md: 975 trades, 43% wins, +0.23R mean, +0.30R on the newest 30%. The standard deviation of R is not given. I back it out assuming losers average -1R: the mean implies an average win of about 1.86R. With the winner-spread assumption varied from 0.5 to 2.0 R-squared units, SD of R is 1.5 to 1.7.
- Naive t = 4.2 to 4.8 (computed), above Harvey's 3.0 and above Bonferroni 3.66 for 200 tests.
- Newest 30% (about 292 trades): t = 3.0 to 3.4 (computed). That is above the t >= 2 rule, but the sample is smaller and the number is optimistic (see below).
- Problem 1, clustering: daily trades across ~50+ correlated stocks and indices fire on the same market days (a bull-market breakout cluster). If the design effect is 1.9 to 3.7 (roughly 10 trades per cluster at pairwise correlation 0.1 to 0.3, my assumption), the effective t drops to 3.1 to 3.5 (design effect 1.9) or 2.2 to 2.5 (design effect 3.7) (computed). Test this directly by taking one portfolio return per calendar day or week and computing its t-stat.
- Problem 2, multiple testing: the lab ran 156 + 405 intraday variants plus daily slices, so at least ~560 trials. For 561 pure-noise trials, the expected best t-stat is about 3.1 (computed, standard extreme-value approximation). A single winning slice at t ~ 3 to 4.8 survives that, but not by a wide margin once clustering is considered. DSR is the right calculator and the lab already plans it.
- Problem 3, regime: the sample is a 2010s-2020s bull-biased period, and the rule is long-only above EMA200. Long-only trend filters carry beta, so +0.23R may partly be "equities went up". Compare against a benchmark: buy any stock above EMA200 at random with the same exit.
- Verdict: probably real but smaller than shown. I'd plan for a 26% decay (about +0.17R) as the base case, and 58% (about +0.10R) as the pessimistic case. At 0.10R, the strategy is thin after real-world slippage, which is what the Kenyan phone account will face (broker spreads, FX conversion, delayed fills).

### 1.5 How much paper evidence is needed (computed)
For SD of R about 1.6 and true mean +0.23R:
- Trades needed to reject zero at t = 2: about 170 to 220. At t = 3: about 380 to 490. For 80% power at one-sided 5%: about 260 to 330.
- At the owner's target of about 1 trade a day, that means roughly 8 to 10 months to reach t = 2 and 18+ months to reach t = 3.
- Probability a truly good strategy (+0.23R) shows a negative mean after n trades (SD 1.7R): 25% at 25 trades, 15% at 60, 7% at 120, 2% at 250.
- Win rate SE: 7 points at 50 trades, 5 at 100, 3.5 at 200. So "paper lost money over 30 trades" says almost nothing.
- Implication: the paper test is not a proof, it is an incubation. Its job is to catch implementation bugs (fills, gaps, data), where a much smaller sample suffices, and to check for catastrophic decay.

## 2. Evidence quality
- Strong: Harvey-Liu-Zhu (peer-reviewed, Review of Financial Studies), McLean-Pontiff (Journal of Finance), Bailey and López de Prado (peer reviewed). I read only abstracts and secondary summaries for these. I did not read full papers.
- Medium: Quantopian 888 study (large sample, working paper, only 6+ months OOS each, retail-platform algorithms, so close to Viko's population). Only summaries read.
- Weak but practical: the MQL5 simulation article. Its numbers depend on its own simulated streams. Treat them as illustrative and re-simulate on Viko's own trade distribution.
- My computations assume SD of R and cluster structure; they are not measured from Viko data. First task is to read the real trade list.
- Not verified here: CPCV path formulas, MinTRL formula text, exact PBO thresholds, SPRT-on-R literature (blocked or out of budget).

## 3. New ideas for Viko

### Idea 1: "Honest t-stat" gate (clustered, deflated, benchmarked)
- How: for every candidate rule, aggregate trades to one return per week (or cluster by entry date), compute the t-stat on those clusters, then compute DSR with N = total variants ever tested (keep a counter in `lab/research/README.md`). Also compute the lift versus a random-entry baseline (same stocks, same days, above EMA200, same exit).
- Benefit: fixes the 975-trades-looks-independent problem and the beta problem. The result is one number the owner can read: "deflated, clustered t".
- Risks: may show the daily rule is weaker (t 2.2 to 3.5). That is information, not failure. Counting N honestly is judgment-heavy.
- Test: run on the existing 975 trades. Pass = clustered t >= 2.5, random-baseline lift >= 0.10R with both halves positive.

### Idea 2: Decay-adjusted expectations ("26/58 haircut") written into every number the app shows
- How: the app shows backtest +0.23R but also a "planning expectation" of 0.74x (+0.17R) with a pessimistic 0.42x (+0.10R). Position sizing, "is this worth the cost" and the dashboard use the planning number. If the strategy is still above breakeven at 0.42x after realistic costs, ship. If not, it is a coin flip with fees.
- Benefit: stops optimistic sizing; sets owner expectations; cheap (arithmetic only).
- Risks: the haircut factors come from equity anomalies, not this system. Treat them as priors, to be replaced by the live data.
- Test: compare the haircut to Viko's own old-70% vs new-30% gap (+0.23 vs +0.30 suggests no decay so far, which is also a good sign).

### Idea 3: Incubation ladder with explicit evidence gates (no money until each gate clears)
- How: stage 0 = backtest (clustered t >= 2.5). Stage 1 = paper, auto-logged, minimum 120 trades or 6 months, with the only pass criteria being (a) fills and slippage within 1.5x the cost model, (b) mean R above 0 with the CUSUM not alarmed, (c) no data or logic bugs. Stage 2 = real money at 0.1% risk until 200 trades and t >= 2 on live R, then 0.25%, then 0.5%. Any new rule (the untested setups that caused paper losses) enters at stage 0 and cannot skip.
- Benefit: encodes the lesson that paper lost money mostly on untested setups. Money scales with evidence, not with enthusiasm. Matches the Harvey and Liu point that short OOS windows cannot prove skill, so the gates test for breakage and decay, not proof.
- Risks: slow (about 8 to 10 months for the first real-money step-up). Owner may be impatient. Mitigate with a visible progress bar: "trades so far, t so far, trades still needed".
- Test: back-simulate the ladder on the 975 trades: how long would stage gating have taken, and would it have stopped the known bad setups?

### Idea 4: Calibrated CUSUM kill-switch on live R, per rule
- How: one Page CUSUM per rule on the R-multiple series (reference mean = the haircut planning value, e.g. +0.17R, alternative = 0R or lower; standardize by backtest SD). Choose the boundary by Monte Carlo so false alarms are about 5% per year at about 250 trades. States: green, amber at 60% of boundary (stop adding size), red (pause that rule, require owner confirmation to resume, using `Confirm.tsx`). Run on paper and live P&L, and also on realized slippage vs modeled cost (a separate CUSUM, which catches broker or data issues faster than P&L).
- Benefit: objective "stop" that is not emotional; the simulation work shows naive Bayesian or repeated-p-value monitors fire falsely a third of the time, so calibration matters.
- Risks: detection delay is about 100 to 200 trades for a modest decay, so this guards against disasters, not small erosion. Autocorrelation (clusters) inflates alarms; resample in blocks. Never auto-resume.
- Test: simulate on resampled backtest R streams (block bootstrap), with and without an injected drop to 0R. Targets: false alarm about 5% per year, median detection under 150 trades for a full edge loss.

### Idea 5: Shadow ("ghost") book of every rule, including rejected signals
- How: log every signal the engine generates, the approved ones and the rejected ones (filter fails), with the fill that would have occurred. Update both live. Compare approved vs rejected R over time. This directly measures whether each filter still adds value and gives far more live data than approvals alone (about 1 per day).
- Benefit: more trials per month for the monitoring and for filter validation, with no extra risk. Detects drift in a filter before it costs money. Quantopian found that features of recent performance predicted OOS better than the backtest, so recent live shadow data is the useful signal.
- Risks: storage and compute (small); temptation to retune filters on shadow data, which would reintroduce look-ahead. Rule: shadow data may only trigger a lab test, never a change.
- Test: replay for the last 6 months of data and check that approved-minus-rejected lift is positive and consistent with the lab.

### Idea 6: Regime-conditional reporting with a pre-registered "off switch"
- How: before any shipping, pre-register 2 or 3 regime definitions (e.g. index above/below its EMA200, VIX tercile, ATR percentile). The report card shows R and clustered t per regime. If the edge exists only in the "index above EMA200" regime, the app says so and only approves in that regime, which the owner can see ("market regime: OK/off").
- Benefit: handles the long-only beta problem and makes the 2022 type of regime failure visible before it costs money.
- Risks: more filters means fewer trades (the owner wants about 1 per day), and regime slicing multiplies tests. Pre-register to cap the count and count them in N.
- Test: slice the 975 trades by index regime; keep only if the filtered rule improves R on both halves with at least 100 trades each, per the existing CLAUDE.md rule.

### Idea 7 (smaller): Walk-forward re-estimation, not re-optimization
- How: instead of one 70/30 split, roll expanding windows (train to year Y, test year Y+1) for 2 or 3 test years, and report the stitched OOS R and t. Parameters stay frozen; only the decision "still ship it?" is re-evaluated each year.
- Benefit: shows the stability of the edge over time with one more number. Cheap.
- Risks: López de Prado criticizes walk-forward as a single path with high variance; use it as a stability check, not as proof. The CPCV method in his book gives many paths but I could not read the chapter text.

## 4. Sources
- Harvey, Liu, Zhu, "...and the Cross-Section of Expected Returns": https://www.nber.org/papers/w20592
- Harvey and Liu, "Evaluating Trading Strategies": https://people.duke.edu/~charvey/Research/Published_Papers/P116_Evaluating_trading_strategies.pdf
- Harvey, "Backtesting" (Man Institute): https://www.man.com/insights/backtesting
- Bailey and López de Prado, Deflated Sharpe Ratio: https://papers.ssrn.com/abstract=2460551 ; summary https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio
- Bailey and López de Prado, "The Sharpe Ratio Efficient Frontier" (PSR, MinTRL): https://www.risk.net/journal-risk/2223785/sharpe-ratio-efficient-frontier
- Bailey, Borwein, López de Prado, Zhu, "Probability of Backtest Overfitting": https://papers.ssrn.com/abstract=2326253
- Wiecki et al., "All that Glitters Is Not Gold" (via Quantpedia): https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/
- McLean and Pontiff (via CFA Institute digest): https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary
- Live-monitor simulations (CUSUM/SPRT): https://www.mql5.com/en/articles/24470
- Chapter 12 preview (CPCV listed, text paywalled): https://www.oreilly.com/library/view/advances-in-financial/9781119482086/c12.xhtml
- Blocked / not read: https://www.ams.org/notices/201405/rnoti-p458.pdf ; https://epchan.blogspot.com/2013/01/the-pseudo-science-of-hypothesis-testing.html ; https://ibkrcampus.com/campus/ibkr-quant-news/why-you-cant-tell-if-your-strategy-stopped-working-statistically-speaking/

Computations (my own Python, assumptions stated in section 1.4 and 1.5): average win 1.86R implied by 43% wins and +0.23R; SD of R 1.5 to 1.7; naive t 4.2 to 4.8; expected max of 561 null t-stats about 3.1; trades to t = 2 about 170 to 220.
