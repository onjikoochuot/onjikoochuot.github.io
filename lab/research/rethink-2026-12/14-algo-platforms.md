# Topic 14: Retail algo platforms, what they teach Viko

Research only. No code or repo files were changed. Search budget ran out partway through, so a few sub-topics are open (see section 2).

## 1. Findings

### 1a. Quantopian: the 888-strategy study and the shutdown

- The March 2016 study "All that Glitters Is Not Gold" (Wiecki, Campbell, Lent, Stauth) took 888 strategies written on the platform. In-sample ran from 2010 to each strategy's deployment (January to June 2015). Out-of-sample ran from June 2015 to February 2016. In-sample results explained only 1 to 2 percent of out-of-sample behaviour (R-squared 0.01 to 0.02), and annual returns were negatively correlated between the two periods. Source: https://www.cxoadvisory.com/big-ideas/in-sample-vs-out-of-sample-performance-of-888-trading-strategies
- The abstract, read on a community archive copy, is more specific. Sharpe ratio on its own had an R-squared below 0.025 as a predictor. Higher-order features (volatility, maximum drawdown) and portfolio-construction features such as hedging did carry predictive value. A non-linear classifier on backtest-behaviour features reached R-squared 0.17 on hold-out data, and a portfolio built on those predictions beat one built on the highest backtest Sharpe ratios. The authors also found that the more backtesting a researcher had done on a strategy, the larger the gap between backtest and live. Source: https://quantopian-archive.netlify.app/forum/threads/q-paper-all-that-glitters-is-not-gold-comparing-backtest-and-out-of-sample-performance-on-a-large-cohort-of-trading-algorithms
- Contest economics. Authors earned a 10 percent royalty on their algorithms' profits. By the first anniversary of the fund, 23 community members from 9 countries had received allocations, and over $150MM had been allocated (average about $6.5M). No live returns were published, and several contest winners said they got no feedback. Source: https://quantopian-archive.netlify.app/forum/threads/how-is-quantopian-doing
- The shutdown. Co-founder John Fawcett said in February 2020 that the low-risk, market-neutral strategy had not produced results for at least two years, and the company began returning investor money. Community services closed on about a week's notice, with users given until 14 November to save work. The company had raised $48.8 million, and Steven Cohen agreed in 2016 to a $250 million partnership. Source: https://www.businessofbusiness.com/articles/how-quantopian-died-shut-down-quant-investment-robinhood/
- Robot Wealth's analysis (Kris Longmore, October 2020) gives two structural causes. Allocation rules demanded alphas that were unique, slow-moving and tradable in liquid markets, which put individuals against large, well-resourced firms. And competition for allocations discouraged members from sharing their best work, which undercut the collaborative model. Source: https://robotwealth.com/my-thoughts-on-quantopians-closing/
- The QuantRocket post gives staffing and timeline details, though its headcount and cost figures are the author's own estimates: live trading ended in 2017, paper trading in 2019, daily contests in May 2020. Source: https://quantrocket.com/blog/quantopian-shutting-down

### 1b. QuantConnect: Alpha Streams and paper trading

- Alpha Streams (the marketplace where third parties sold strategy signals to institutions) is being wound down as 1.0. The company's own post says the old filter rewarded strategies that worked in every market regime, which it calls "strong overfitting". It also says sharing too much asset detail caused selection bias. Renewals were disabled and live Alpha servers were to be stopped within days. The planned 2.0 bundles many small factors that each apply in specific regimes, on a fixed anonymised universe of about 5,000 to 6,000 assets. Jared Broad estimated at least six months and tied it to fundraising. Source: https://www.quantconnect.com/forum/discussion/13441/alpha-streams-refactoring-2-0/ (the page I read is undated).
- Paper trading docs say the default brokerage model fills market orders immediately and completely, and that the default model uses no slippage. Fees are modelled (equities $0.005 per share, minimum $1, maximum 1 percent of trade value; futures $1.85 per contract; crypto, forex and CFDs zero). Source: https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/brokerages/quantconnect-paper-trading
- The reality-modelling docs confirm the default slippage model is a null model, and the default leverage for US equities is 2x. Source: https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/brokerages/supported-models/quantconnect-paper-trading.md and https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/brokerages/key-concepts.md

### 1c. TradingView Pine strategies and the strategy tester

- Fill timing. Under default calculation, a market order placed on bar N fills at the open of bar N+1. Intrabar order is inferred from the OHLC shape (if the open is nearer the high, the path is assumed to be open-high-low-close). The finer "bar magnifier" that uses lower-timeframe data is restricted to paid plans. Source: https://www.tradingview.com/pine-script-docs/concepts/strategies/
- Broker emulator. The execution-delay setting can be "none" (same bar) or "one tick". Commission applies to entries and exits, as percent, fixed or per contract. Slippage is in ticks and applies to market and stop orders. Limit orders can fill exactly at the requested price or one tick beyond it. Source: https://www.tradingview.com/support/solutions/43000786181-broker-emulator/
- Lookahead. Requesting higher-timeframe data with lookahead turned on lets a backtest see values before the bar that would reveal them has closed. The fix is to keep lookahead off (its default) or to request the previous bar's values. Source: https://tradingview.com/support/solutions/43000614705-strategy-produces-unrealistically-good-results-by-peeking-into-the-future
- Repainting is a separate issue: indicator values can change after the bar closes, so the chart looks different after a refresh. Source: https://tradingview.com/support/solutions/43000478429-script-or-strategy-gives-different-results-after-refreshing-the-page-repainting
- Pitfall list. A promotional article from an automation vendor lists five traps: commission left at zero, slippage left at zero, 100 percent of equity per trade, non-standard charts (Heikin Ashi, Renko) altering prices, and repainting. Its figures (for example "40 to 60 percent" haircut for live trading) are not sourced, so treat them as opinion. Source: https://dev.to/s_morozov/5-ways-tradingview-backtests-lie-to-you-and-how-to-fix-each-one-2hn8

### 1d. MQL5 and MetaTrader Expert Advisors

- A holdout case from an MQL5 blogger: optimising on 2010 to 2018 gave a profit factor of 2.33 in the selection years and 1.20 on untouched 2019 to 2024, while the unfitted settings scored 1.36 on the same holdout. The author also checks whether the winning setting sits on a plateau (neighbours still profitable), whether the trade list explains the gain, and whether a trending market is doing the work. He sells a checking utility, so treat this as an illustration, not a benchmark. Source: https://www.mql5.com/en/blogs/post/783404
- A robustness article describes Monte Carlo by shuffling trade order, keeping fewer than five tunable parameters, and out-of-sample splits of 7:3 to 9:1. It suggests profit factor of 1.2 to 1.5 as reasonable and flags anything above 1.5 as a possible small-sample or cost-ignoring artefact. It also proposes an equity-curve linear-regression R above 0.9, and cost stress (a 55 percent win rate at 1:1 can be wiped out by roughly 10 percent cost per trade). Thresholds are rules of thumb with no source. Source: https://www.mql5.com/en/articles/16957
- A market-listing guide says seller claims of 10 to 200 percent a year are plausible, and doubts 1,000 percent. It warns that grid, martingale and averaging systems look excellent until a loss arrives. Source: https://www.mql5.com/en/articles/10212

### 1e. Composer, StrategyQuant, NinjaTrader, Trade Ideas, Build Alpha

- Composer. Its backtest help pages describe a backtest as a simulation of past performance with disclaimers that past results are not indicative. I could not reach the sections on data, fill timing, slippage and fees. Source: https://www.composer.trade/learn/backtesting-basics
- StrategyQuant. The vendor's own administrator, answering a forum user whose live results fell after walk-forward, recommends having a rationale behind a strategy (random generation works but succeeds less often), running the built-in robustness cross-checks, not relying on walk-forward alone, and using system parameter permutation to find a stable parameter zone. The thread gives no numbers. Source: https://strategyquant.com/forum/topic/handling-overfitting-in-strategyquant-generated-strategies/
- Deflated Sharpe ratio (Bailey and Lopez de Prado). It adjusts a Sharpe ratio for the number of trials, the spread of trial results, skew and kurtosis, and sample length. The benchmark is the best Sharpe expected from many unskilled strategies. In a worked case, 26 trials produced one passing cluster, which the authors attribute to a likely false outlier. For a 95 percent test with a single trial, about three years of daily returns is the minimum track record. Source: https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio (summary; primary paper at https://papers.ssrn.com/abstract=2460551)
- Probability of backtest overfitting (Bailey, Borwein, Lopez de Prado, Zhu). The paper proposes combinatorially symmetric cross-validation to estimate how likely a selected backtest is to be overfit. I only read the abstract, so I have no probability figures. Source: https://papers.ssrn.com/abstract=2326253
- Harvey, Liu and Zhu (2016, Review of Financial Studies). Among 316 catalogued factors, a newly discovered factor should clear a t-ratio of 3.0, not 2.0, because hundreds of factors were tried. A t of 3.0 corresponds to a p-value of about 0.27 percent. Source: https://www.nber.org/papers/w20592.pdf
- NinjaTrader walk-forward help page: the fetch was refused by a permission gate, so I have no content from it. Trade Ideas and Build Alpha: searches returned only review sites and directory listings, which I did not read in full.

## 2. Evidence quality

- Strongest: the Quantopian 888-strategy study (a platform's own data, large n, out-of-sample by design), the Harvey-Liu-Zhu multiple-testing paper (published, peer-reviewed), and QuantConnect's own statement on Alpha Streams. The 888 numbers come from a paywalled summary and an archive copy of the abstract, not the full paper.
- Medium: platform documentation (TradingView, QuantConnect). These are primary descriptions of defaults, not evidence of performance.
- Weak: vendor blogs, MQL5 sellers, dev.to pieces. Several make specific numeric claims with no source (for example the 40 to 60 percent haircut and the 10 to 200 percent yearly range). I have not used their numbers as evidence.
- Gaps: no full text of the 888 paper (so no Sharpe decay or drawdown numbers), no Composer cost model, no NinjaTrader or Trade Ideas evidence, no 2026 status for Alpha Streams 2.0, and no independent measure of how retail users actually fare. Platform success figures are almost always absent.

## 3. Ideas for Viko

### Idea 1: Prefix-invariance test for repainting (strongest)
- What: For a sample of bars, run the engine on candles up to bar t and again on the full history. The verdict, wave labels and pivots at bar t must be identical. Any difference means the engine used future bars.
- Why it matters: Elliott wave pivots are often confirmed only by later bars. A swing detector can label a pivot that the full run later moves, which is exactly the repainting that TradingView's documentation warns about. Viko's no-look-ahead rule is currently a rule on paper, not a test.
- Benefit: catches look-ahead bugs the lab cannot see, because the lab runs on complete files.
- Risk: may show that past results were partly driven by repainted pivots. That is a finding, not a failure.
- Test: add to `lab/audit.py` as a new check. Run on the 975 approved trades and on 200 random bars from non-approved setups. Pass means zero label changes.

### Idea 2: Deflated Sharpe / multiple-testing adjustment on the trial log
- What: count every variant in `lab/research/README.md` and the combos sweep, then compute a deflated Sharpe (or a simpler haircut) on the approved rule's R-multiples given that count.
- Why: the approved rule sits in a large search space. The Quantopian study and Harvey-Liu-Zhu both say that one good backtest out of many is weak evidence. A t of about 2 is the rule in CLAUDE.md, and the literature suggests about 3 when many variants were tried.
- Benefit: gives an honest number for "does +0.23R survive the search?"
- Risk: could show the edge does not survive, which would be painful but useful. It may also shrink the approved list.
- Test: compute the t-ratio of the approved rule as a function of the number of logged tests. Report how many variants reach t of 3, and how the rule's out-of-sample result on the newest 30 percent compares. Propose any change through the owner, under the CLAUDE.md evidence rule.

### Idea 3: Rank candidate setups by drawdown and volatility, not backtest return
- What: the Quantopian study found that backtest Sharpe barely predicted live behaviour (R-squared under 0.025), while volatility, drawdown and hedging carried more signal. In the lab, rank variants by the older 70 percent of data using max drawdown, trade-return volatility and cost sensitivity, then check the newer 30 percent.
- Benefit: a different selection criterion that the platform data supports, and it protects the small account from deep drawdowns.
- Risk: fewer candidates pass; drawdown ranking may favour low-activity rules (the owner's one-approval-a-day goal).
- Test: in `lab/combos.py`, compare rank correlation of each metric with newest-30-percent R. Accept only if it beats the current ranking on both halves with at least 100 trades each.

### Idea 4: Paper and live fill audit to calibrate costs
- What: log intended price, expected cost and actual fill for every paper and real order. Compare with the realistic cost model in `app/src/engine/costs.ts`.
- Why: QuantConnect's default paper model uses immediate fills and no slippage, and TradingView's default commission is zero. Paper results can flatter a strategy. The fill log tells Viko its real per-trade cost.
- Benefit: turns the cost assumption into a measured number, and shows whether the lab's costs are too kind.
- Risk: small sample at first; slippage may be mostly noise on a small account.
- Test: after 60 fills, compare mean measured slippage with the model. If it is more than 25 percent higher, re-run the lab with the measured cost before any rule changes.

### Idea 5: Regime-breadth requirement (learning from Alpha Streams)
- What: require a rule to show positive expectancy in a minimum share of market regimes (for example at least two-thirds of the audit's regime buckets), not just in aggregate.
- Why: QuantConnect itself says its old filter rewarded strategies that work in every regime and produced strong overfitting. Viko's audit already produces regime breakdowns, so this is a short addition.
- Benefit: removes rules that depend on one bull market, which the owner would otherwise discover in a drawdown.
- Risk: may remove the wave-3 rule if its edge is concentrated in one regime.
- Test: run `lab/audit.py` regime breakdown on the 975 trades. Report the share of regimes with positive expectancy and whether the rule passes a two-thirds threshold.

### Idea 6: Cost-stress and sizing gate before approval
- What: run the approved rule at 1x, 2x and 3x the realistic cost, plus a fixed-fraction vs full-equity sizing comparison (a common retail error that the vendors describe).
- Why: the MQL5 and TradingView sources both show that high-win-rate rules can turn negative with modest added cost. Viko already doubles costs in the Monte Carlo; this extends it to a visible gate.
- Benefit: makes the cost margin explicit for each approval.
- Risk: adds lab runtime; little new information if the rule already fails the double-cost test.
- Test: report the cost level at which expectancy reaches zero. Flag the rule if that level is below 1.5x realistic costs.

## 4. Sources

- https://www.cxoadvisory.com/big-ideas/in-sample-vs-out-of-sample-performance-of-888-trading-strategies
- https://quantopian-archive.netlify.app/forum/threads/q-paper-all-that-glitters-is-not-gold-comparing-backtest-and-out-of-sample-performance-on-a-large-cohort-of-trading-algorithms
- https://quantopian-archive.netlify.app/forum/threads/how-is-quantopian-doing
- https://www.businessofbusiness.com/articles/how-quantopian-died-shut-down-quant-investment-robinhood/
- https://robotwealth.com/my-thoughts-on-quantopians-closing/
- https://quantrocket.com/blog/quantopian-shutting-down
- https://www.quantconnect.com/forum/discussion/13441/alpha-streams-refactoring-2-0/
- https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/brokerages/quantconnect-paper-trading
- https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/brokerages/key-concepts.md
- https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/brokerages/supported-models/quantconnect-paper-trading.md
- https://www.tradingview.com/pine-script-docs/concepts/strategies/
- https://www.tradingview.com/support/solutions/43000786181-broker-emulator/
- https://tradingview.com/support/solutions/43000614705-strategy-produces-unrealistically-good-results-by-peeking-into-the-future
- https://tradingview.com/support/solutions/43000478429-script-or-strategy-gives-different-results-after-refreshing-the-page-repainting
- https://dev.to/s_morozov/5-ways-tradingview-backtests-lie-to-you-and-how-to-fix-each-one-2hn8
- https://www.mql5.com/en/blogs/post/783404
- https://www.mql5.com/en/articles/16957
- https://www.mql5.com/en/articles/10212
- https://www.composer.trade/learn/backtesting-basics
- https://strategyquant.com/forum/topic/handling-overfitting-in-strategyquant-generated-strategies/
- https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio
- https://papers.ssrn.com/abstract=2460551
- https://papers.ssrn.com/abstract=2326253
- https://www.nber.org/papers/w20592.pdf
