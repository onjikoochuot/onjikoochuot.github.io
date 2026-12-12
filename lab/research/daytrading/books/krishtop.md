# Krishtop, Getting Started with Forex Trading Using Python (Packt, 2023): research notes for the Viko gold 5m project

Status: complete. The whole book has been read (PDF pp. 1-381; book pages 1-347 plus index). Page numbers are book page numbers. Claims are the book's own unless marked Viko reading. Arithmetic shown is the book's and was not re-computed by code.

## 1. Book in one paragraph

Alex Krishtop writes a beginner-to-intermediate guide to building automated FX trading systems in Python. His central argument is that most failed algo projects fail through an incomplete picture of the market (how prices form, what data really looks like, where orders actually fill), not through coding slips. The book covers why trading is risk management (operational, systemic and transactional risk), a modular trading-app architecture (data receiver, cleaning, bar builder, trading logic, pre-trade checks, order execution, post-trade management), data handling (ticks, snapshot bars, order-book depth, compression), indicators implemented without look-ahead, an event-driven backtester built on queues and threads, order types and their simulation, performance metrics (average trade, alpha, drawdown, leverage), and two sample strategies: a daily moving-average trend-follower on AUDUSD (Chapter 12) and a limit-and-stop overnight strategy on 1-minute EURUSD (Chapter 14). Chapter 14 is a grab-bag of further ideas. The book is FX-centric, has no gold content, and reports strategy results with little detail. It is most useful for architecture, data hygiene and order-simulation discipline.

## 2. Market microstructure, and what it means for XAU/USD

Book content (Chapters 1 and 3, pp. 3-13 and 29-57):
- Venue types: an open-outcry pit, and electronic exchanges with a central order book matched first in, first out (FIFO). The visible book is the depth of market (DOM); Level 2 shows aggregated size per price level (pp. 31-35). A market order takes whatever the book offers; a limit order fills only at its price or better, and may never fill (p. 31).
- The book states that only about 40-50% of limit orders execute in practice (p. 33). This is unsourced. Viko should measure fill rates, not assume them.
- OTC markets have no public tape. Each dealer quotes its own price, several prices for one instrument can coexist, and any quoted price is only indicative (pp. 35-37). The book says roughly 90% of FX trading is OTC (p. 37). Spot gold is traded the same way.
- Price takers pay the spread: a market order opened at the touch starts in loss by the spread (p. 38). Price givers (liquidity providers, market makers) earn it (pp. 37-45).
- Market makers hedge their net client position elsewhere or widen spreads (p. 42). The Swiss franc event of 15 January 2015 is the book's stress example (p. 44).
- ECN venues keep orders hidden in a matching engine. Aggressive one-sided flow is called toxic and can get an account restricted (pp. 47-50).
- Instruments: spot, forwards (TOD, TOM, SPOT), swaps and CME futures (pp. 51-53). The book flags thin liquidity around the 5 pm New York settlement, roughly 15 minutes before to 15-30 minutes after (p. 53).
- Pip: fourth decimal, or second for JPY; fractional pips are the fifth digit (p. 54).
- Leverage: 30:1 for retail and 100:1 for professionals in the book's FX context (p. 39). Margin calls force liquidation (p. 39).
- Brokers route orders, may act as the counterparty, and may net client flow internally. The book criticises brokers who do neither a clean agency nor a transparent market-making job (pp. 55-56). The author connects his own algos directly to a venue (p. 56).
- Pre-backtest checks (p. 57): the data must carry the price field the strategy uses (last, bid, ask or mid); timestamps must be correct; volume must be present; and the strategy must clear spread and commission.

Viko reading for XAU/USD:
- There is no central gold tape. Any gold price is one broker's or vendor's quote stream, so every backtest must name its feed and execution model.
- If the counterparty is the broker, the broker's netting and dealing model matters as much as the market. Record it with every result.
- Gold CFDs carry high leverage, so forced liquidation is a live risk.

## 3. Data: ticks, bars, cleaning and pitfalls

Definitions and sources (Chapters 1, 4, 5; pp. 8-11, 61-99):
- A tick is one registered trade or quote change with timestamp, price and size; vendors rarely disclose counterparty fields (p. 8). Real-time data drives live trading. Historical data is for research and hypothetical reconstruction. The two can differ in content, so research feeds must match live feeds (p. 8).
- Raw tick streams are very large. Vendors compress them by dropping repeated same-price ticks, which the book says does not distort price movement but removes timing information (p. 9). Bid and ask bounces are often stripped from cleaned data (p. 9).
- Snapshot (bar) data gives one record per fixed interval: date, time, open, high, low, close, volume (pp. 9, 89-90). It discards the order of trades inside the interval.
- Storage (p. 90): about four years of 1-minute bars is about 152 MB as ASCII; the same span of ticks is 1.4 to 3 GB.
- Vendor bars may carry up-volume, down-volume and tick counts (p. 91). Note whether volume is real (futures) or tick volume (spot).
- Instrument names differ by vendor. Normalise to one internal symbol (p. 83).
- Timestamps must be native datetime objects, not strings, for sorting and keys (p. 85). Duplicate timestamps need unique IDs (p. 86).

Cleaning rules:
- Consistency (p. 74): if tick A arrives before tick B, A's timestamp must not be later; large time or price gaps need an explanation.
- Time gaps (pp. 74-75): flag a pause longer than the mean plus two standard deviations, then explain it with known causes (weekend, settlement pause, scheduled news). Keep the data only if the unexplained remainder is small.
- Price gaps (pp. 75-76): flag moves beyond mean plus 2 sigma and use a 3-sigma or larger filter to find non-market prints such as fat-finger quotes and zero prices. Filter them; do not trade on them.
- Demo quotes differ slightly from live ones, about 0.1 to 0.5 pips in the book's example (p. 71).
- Spikes (p. 10): one wrong quote can trigger an algorithm. Viko should compare each bar with a past-only rolling median and log every rejection.

Bar construction (Chapter 5, pp. 89-108):
- The book's first bar builder starts a new bar when the elapsed time since the last bar's start exceeds the resolution. Bars then drift off clock boundaries, which the book itself notes (p. 99). Viko must align bars to clock boundaries and document whether a bar is labelled by open or close.
- A Python aliasing bug (pp. 96-97): reusing one dictionary for every bar makes every stored bar identical. Store a copy.
- The universal data connector (pp. 100-105): one interface serves historical files and live feeds, so strategy code does not change between research and live.
- Threads and queues (pp. 102-103, 106-108): data, bars, orders and metadata pass through queues; a timer or timestamp comparison forms bars. Compression is revisited on pp. 106-108.

Look-ahead and time (Chapters 4, 8, 12):
- Use only prices up to the bar being judged. Refer to the latest bar through a queue or pointer, not an index into the full series (pp. 18-19, 76-78, 148-151).
- Time zones: the book's FX file is in GMT+1, so the 17:00 New York settlement is 23:00 in that file (Chapter 8, p. 175). Fix one timezone and convention and document it.
- Bar timestamps: Chapter 8 says bars carry the time of the last tick or close (p. 176). Chapter 5 uses open-time labels. Viko must pick one.
- Daily bars (Chapter 12, pp. 290-292): the 0:00 timestamp is ambiguous (it may mean the day's start or end). Some vendors label a Friday's last bar 17:00, others 23:59. Such a convention must be fixed before daily aggregation.
- Weekend hours and holiday closes differ by source (p. 291). Gold has the same problem.

Snapshot-bar limit: inside a 5m gold bar, the order of stop and target hits is unknown from OHLC alone (pp. 9, 343-344). The conservative rule is in section 9.

## 4. Strategies

### 4a. Strategy families (Chapter 9, pp. 197-222, descriptive only; no results shown)
- Alpha is excess return over a benchmark; beta is volatility of returns (pp. 198-205). For FX the book proposes the currency itself or a currency index as benchmark (pp. 199-203). Gold's analogue is spot gold buy-and-hold.
- Trend-following (pp. 208-210): a trend exists when the net change over a window exceeds the average move and the window is not too volatile. Daily data uses 50 to 200 days. The book claims four to six FX trades in three years (p. 211).
- Mean reversion (pp. 210-214): the book says intraday FX is mostly mean-reverting, linked to session liquidity (p. 212). No statistics.
- Counter-trend: buy oversold and sell overbought readings from RSI or stochastic (p. 214).
- Breakouts (pp. 214-216): a narrow range, then a move out of it while volatility is above average. The book admits the narrow-range condition is undefined and that false breakouts are common (p. 215).
- Arbitrage (pp. 216-218): spatial (same pair at two venues) and triangular (synthetic cross). The book says the edge is about 0.1 to 0.9 pip before costs and speed decides it (pp. 216-217). Not viable for a 5m gold strategy except as a futures-spot basis check.
- Statistical arbitrage (pp. 217-219): deviation from a fair value, usually via cointegration, with futures-spot basis as the example (p. 218). No procedure is given.
- Event-driven (p. 219): the book says news-based entries have not been consistently profitable since about 2010 and uses no non-price information, except possibly to stop trading near major news. A design choice, not evidence.

### 4b. Indicators (Chapter 7, pp. 123-156, charts only, no results)
- Momentum (pp. 127-130): close now minus close n bars ago. The book uses n = 1 and n = 24 on hourly bars (p. 129). It says there is no universal threshold (p. 130).
- RSI (pp. 130-132): Wilder's 1978 index. RS = average gain over the period divided by average loss; RSI = 100 minus 100 divided by (1 + RS). The book reads above 70 as overbought and below 30 as oversold (p. 132). Its text describes simple averages, while Wilder's original smooths them; check before coding.
- Moving averages (pp. 133-137, 154): simple mean of the last n closes, undefined for the first n-1 bars. The book uses 3, 7, 13 (p. 135) and 20, 50, 200 (p. 136). It says a close above the 200-bar MA is bullish and suggests pairing an MA trend filter with a momentum trigger (p. 136).
- Range position (pp. 137-138): where the close sits inside the highest-high to lowest-low range, as a percentage; above 80 is high, below 20 is low.
- Stochastic (pp. 138-140, 154-155): (close minus lowest low) divided by (highest high minus lowest low), times 100, over a window. The book's example uses 24 on hourly USDJPY (p. 139). It says readings tend to stay above 50 in trends (p. 139).
- Volatility (pp. 141-146): the book argues for the standard deviation of price changes (close minus previous close), not of closes (p. 144). It names two uses: breakout entries in the direction of a sharp move, and regime filters (p. 145).
- Bollinger bands (pp. 145-146): middle line a 20-period MA; bands at plus or minus 2 standard deviations. The book's 90%-within-two-sigma figure holds only for normal distributions, so treat it as a warning. It gives no test.
- Peek-ahead (pp. 147-153): slicing a full list can silently read future bars. The fix is a fixed-length window fed by a queue.
- Verdict (pp. 146, 155): indicators only identify situations; the logic built on them decides the result. No out-of-sample test is given.

### 4c. Sample: daily trend-following on AUDUSD (Chapter 12, pp. 281-296)
- Market model: always in the market, no flat state (p. 286). The book chooses the always-in model as the simplest to test.
- Trend detection: a short and a long moving average (5 and 20 in code, p. 293). The book notes 5 and 20 are conventions, not optima (p. 293); 50 and 200 are the usual alternatives.
- Entry and exit: long when the close is above the short MA and the short MA is above the long MA; short on the mirror condition. Each opposite signal reverses the position (pp. 286, 293-294). No stop, no target.
- Sizing: constant 10,000 units, doubled on reversal (p. 286).
- Why AUDUSD and daily bars: commodity-driven AUD cycles, and intraday periodicity that creates false trends (pp. 287-288). Rationales, not tests.
- Result: equity rising to about 3,000 over about 900 daily bars (Figure 12.3, p. 295). Chapter 13 reports 37 trades, an average trade of about 79 pips and a 30% return over three years (pp. 299, 314). Chapter 12's test has no spread, commission or swap.

### 4d. Sample: limit and stop orders on 1-minute EURUSD (Chapter 14, pp. 325-340)
- Fill rules (Table 14.1, p. 326), on the bar's own range:
  - Buy limit fills when the bar's low is below the limit; fill price is the lower of the limit and the bar's open.
  - Sell limit fills when the bar's high is above the limit; fill price is the higher of the limit and the open.
  - Buy stop fills when the bar's high is above the stop; fill price is the higher of the stop and the open.
  - Sell stop fills when the bar's low is below the stop; fill price is the lower of the stop and the open.
- Inconsistency: the table uses strict comparisons, but the book's own code uses non-strict ones (pp. 328-329). The book itself notes the choice. Viko should test both and report both.
- Gap logic: a stop can fill far beyond its level after a gap; a Friday-to-Monday example moved over 100 pips (pp. 327-328).
- Test case: a buy limit at 1.1290 and a sell stop at 1.1285 on 20 bars (pp. 330-332). Two orders, one trade. The first version miscounted trades and gave an average of -2.7 pips where -5 pips was correct (pp. 333-334), so counting trades needs a position-change rule.
- Trade-counting rule: count a trade when the position goes from flat to non-flat (pp. 333-334).
- Pair-of-contingent-orders workaround (p. 337): when one of a stop-and-target pair fills, clear the whole queue. The book admits this only works for a single pair.
- Overnight strategy (pp. 335-339): at 5 pm New York record the close; at 4:50 pm the next day compare with it; buy if higher, sell if lower; place a 5-pip target and a stop. Result: 1,464 trades, average about -0.12 pips with a 5-pip stop (p. 339). With a 50-pip stop the book reports 1,428 trades and average +1.18 pips (p. 340). The book then warns about optimization (pp. 345-346).
- Resolution rule of thumb (p. 344): choose a bar size whose range is smaller than the distance between the orders. Daily bars suit 100-pip-plus distances; 20-plus pips may need 30-minute bars; tight orders need 1-minute data or ticks.

### 4e. Money management and averaging (pp. 341-343)
- Martingale: doubling after losses seems to win a coin-toss game, but it needs huge stakes after a short losing run ($100 times 2 to the n). The book rejects it for practice (p. 342).
- Averaging down: adding size as price falls, with similar risk (p. 342).

## 5. Backtesting architecture

Status: Chapters 10 and 11 read in full.

Order-simulation rules (Chapter 10, pp. 223-235):
- Market order against a full book: fills walk the levels; the average is size-weighted. The book's example (1,000 contracts over four levels) gives an average of 2149.658 against a best ask of 2149.25 (p. 226). With top-of-book data only, model a fill as best price plus a size-dependent slippage term.
- Market orders are the only type every venue accepts (p. 227).
- Limit orders: guaranteed price, no guaranteed fill. The book warns that the most common research error is to fill a limit when price merely touches the level (p. 229). Viko's simulator should require a trade-through, or touch plus a delay, and record partial fills.
- Stop orders become market orders when touched, so fills are unbounded (pp. 232-233). The book's NFP example is a stop at 1.02250 filling at 1.02100 or worse (p. 233).
- Time-in-force (pp. 230-232): IOC (fill what is available, cancel the rest), FOK (all or nothing), GTD (end of day, usually 5 pm New York), GTC (until cancelled).
- Stop-limit can miss the fill entirely (p. 235) and is unsuitable as a stop-loss.
- For breakouts the book keeps the stop locally and sends a market or limit order on trigger (p. 234).
- Consolidated position (pp. 238-239): size-weighted entry, long and short netted, running P/L equal to (price minus average entry) times net size.

Engine design (Chapter 11, pp. 240-276):
- Components: data receiver, bar builder, trading logic, order queue, order execution, and a shared metadata object (capital, leverage, position, last price, equity series) (pp. 241-245).
- Research and production share one code path; only the data source and execution emulator are swapped (p. 246).
- Ordering: the book uses queues or event flags so logic, order creation and execution run in a fixed sequence (pp. 248-249, 261-263). Unsynchronised threads produce random output (pp. 246-247). Viko's engine should be a single ordered loop, not timing-based.
- Historical replay (pp. 264-273): the book reads a file bar by bar, and its equity update is (close minus previous close) times position. It ignores spread, slippage and swap. Verify the curve by rebuilding it in a spreadsheet (pp. 270-273).
- Lesson (pp. 273-275): a curve that made money on paper lost about 100,000 over roughly 1,000,000 bars once a half-pip spread was added, because the average gain per trade was below the spread. Check trade-level economics before equity.
- The book's available-funds formula (p. 255) subtracts position over leverage inside a product, so the operator order is wrong. The book admits the calculation is imprecise. Do not copy it.

## 6. Risk management and position sizing

- Risk classes (pp. 6-7, 12): operational (procedures, brokers, venues, leverage misuse), systemic (the model's logic is wrong for the market), transactional (executed price, time or size differs from what was expected, or no fill).
- Average-win check (p. 11): with fixed sizing, a strategy with under half winners needs an average win above its average loss.
- Trade analysis (pp. 298-299): average trade = net profit divided by number of trades. The book suggests 20-30 trades as a minimum sample, far weaker than Viko's 100-per-half rule.
- Costs (pp. 298-305): the book's cost stack is spread, slippage, commission (25-40 dollars per million, 30 per million used, p. 302) and overnight swap. Its total in the text is 2.71 pips per trade, computed from a formula that multiplies the overnight swap by 20 days, yet the arithmetic it shows adds the swap only once (p. 305). The book's own cost numbers are internally inconsistent.
- Swaps (pp. 302-304): the daily swap is the rate differential divided by 365, times position, times the exchange rate. Broker markups make the true cost unknown. Gold's equivalent is the broker's financing and lease rate, not covered by the book.
- Alpha (pp. 305-315): alpha = R minus Rf minus beta times (Rb minus Rf). The book's beta is a simplified return-to-drawdown ratio that differs from the classical beta (p. 311). Do not use it as a risk measure.
- Drawdown (pp. 315-319): peak-to-trough fall. The book computes it as the running maximum minus the equity. Its maximum on AUDUSD is 646 pips (p. 320). Mean and standard deviation of drawdowns, plus lines at mean minus 1 and 2 sigma, serve as a stress view (pp. 318-319).
- Return on drawdown and risk-reward (pp. 318-320): return divided by maximum drawdown. The book says a value under 0.5 is attractive (p. 320). Viko has no such threshold; any such check must go through the lab.
- Leverage (pp. 321-323): pick the pip value so the maximum historical drawdown equals the loss the investor can tolerate (10% in the book's example), giving leverage of 1.5:1 rather than the broker's 30:1 (p. 322). Practical rule: size the position so the historical worst case stays inside the loss limit. Viko's audit does this with Monte Carlo.

## 7. Session, time-of-day and news effects

- News microstructure (Chapter 6, pp. 109-119): before the US non-farm payrolls release, liquidity providers pull quotes; at release the book is nearly empty and spreads widen many times (pp. 112-113). The book's tick chart shows a 20-pip drop within one tick on 5 August 2022 (p. 113).
- UK GDP, 12 August 2022 (pp. 114-115): the book notes no executable prices in a range right after the print, then a quick recovery.
- Political events (pp. 117-119): the 2016 US election moved EURUSD about 300 pips over 3-4 hours (p. 118). The 2016 Brexit vote moved GBPUSD about 600 pips in roughly 2 minutes, then retraced (p. 119).
- The book's advice (p. 116): do not open or close positions in the minutes before or after an important release. It says about 9 of 10 historical cases confirm this, with no data (see section 10).
- Session effects: FX is quieter overnight (p. 46). The 5 pm New York settlement is a thin-liquidity window for USD pairs (p. 53). The book does not test session rules.
- Commodity-currency news (pp. 119-121) is not covered for gold. Viko reading: gold's news drivers (US releases, real yields) lie outside this book.

## 8. Live-trading and execution lessons

- Protocols (Chapter 4, pp. 62-71): FIX is the industry standard for orders but needs broker-specific tags and session rules. The book's build rules: name tags in a dictionary; compute body length and checksum in code; never hard-code messages (pp. 66-69). Brokers usually offer REST for occasional quotes and WebSocket for streams (p. 71). Heartbeats keep the session alive (p. 74).
- Separate the data connection from the order connection (p. 79). The ordering module keeps the connection alive, converts signals to orders, handles acknowledgements, partial fills and rejects, and resubmits only when logic says so (p. 78).
- Python is not suited to high-frequency work (pp. 25-26, 220). The book's note on feed rates assumes no more than about 10 ticks per second (p. 250).
- Compare demo and live bars before trusting either (p. 71).
- Execution rules from Chapter 14 apply: check whether the order price is beyond the bar's open, and fill gaps at the open (pp. 327-328).

## 9. TESTABLE SPECS FOR GOLD 5m

Each spec is a hypothesis from the book, not validated for gold. Every test must go through the lab with realistic costs, no look-ahead, and a time-ordered split (older 70%, newer 30%), with at least 100 trades in each half, following the Viko approval rule.

1. Bar alignment (hypothesis from book, untested). Build 5-minute bars on clock boundaries (for example 09:00, 09:05). Label each bar by its open time. Reject any bar whose timestamp is off-boundary. Test: count off-boundary bars in the data; the target is zero.
2. Limit fill, strict variant (hypothesis from book, untested). Buy limit at L fills on a bar if low is below L; fill price is min(L, open). Sell limit fills if high is above L; fill price is max(L, open). Test the non-strict variant beside it and report both.
3. Stop fill with gap (hypothesis from book, untested). Buy stop at S fills if high is above S; fill price is max(S, open). Sell stop fills if low is below S at min(S, open). Test: the average slippage beyond S on gap bars, measured in dollars per ounce.
4. Same-bar ambiguity (Viko conservative rule; the book gives none, untested). If a stop and a target both lie inside one bar's range, assume the stop hit first. Count such bars; test a variant that excludes them and one that uses 1-minute data where available.
5. Resolution rule of thumb (hypothesis from book, untested). A 5m gold bar's range should be below the distance between stop and target. Test: the share of bars failing this rule per trade set. Above a set share, the result is untrusted.
6. Trend filter with momentum trigger (hypothesis from book, untested). Long only when close is above a 200-bar SMA; entry on momentum (close minus close n bars earlier) turning positive, with n set from a short list and every choice logged in the lab. Short mirror. Test with costs.
7. Always-in MA crossover baseline (hypothesis from book, untested). Moving averages 5 and 20 on 5m closes; long when the 5 is above the 20 and the close is above the 5; reverse on cross. Use as a control, not a candidate. The book's cost logic predicts weak results once spread is included.
8. RSI counter-trend (hypothesis from book, untested). Wilder RSI with period 14 (or the period from a short list). Long below 30, short above 70. The book gives no exit; Viko's assumed exit is a return to 50, to be tested as a separate variant. Test only inside a low-volatility regime defined in advance.
9. Stochastic counter-trend (hypothesis from book, untested). Stochastic with a 24-bar window (2 hours on 5m, the book's period scaled). Buy below 20, sell above 80. Same exit caveat as spec 8.
10. Bollinger breakout (hypothesis from book, untested). Upper band = 20-bar SMA plus 2 standard deviations of 1-bar price changes; a close above it opens a long, mirror for short. Test the close-price standard deviation variant beside it.
11. Narrow-range breakout (hypothesis from book, untested). Range of the last N bars below k times its own average; the next bar's range above average; enter in the direction of its close. N and k are undefined in the book; Viko's starting values must be logged as its own assumption.
12. News-window avoidance (hypothesis from book, untested). No new entries from 10 minutes before to 15 minutes after a high-impact US release (payrolls, CPI, FOMC). Test: the gain or loss in trades removed versus kept, on both halves. Approval rule: the filter must add clear edge without halving trade frequency.
13. Settlement-window avoidance (hypothesis from book, untested). No new entries 15 minutes before to 30 minutes after the 5 pm New York settlement, converted to exchange time with daylight saving. Test: the same two-half comparison as spec 12.
14. Daily close convention (hypothesis from book, untested). Daily bars close at the 5 pm New York boundary. No bar may straddle it. Test: zero straddling bars after conversion.
15. Consolidated P/L check (hypothesis from book, untested). After every fill, running P/L must equal (price minus average entry) times net size, with trades counted only when the position goes from flat to open. Unit-test with the book's averaging example (its 155, 306, 291, 248 lot fills).
16. Cost stress (hypothesis from book, untested). Run with actual measured spread, a slippage term scaled to size, commission, and the financing cost per night held. Repeat with all costs doubled, as the audit requires.
17. Sizing and drawdown (hypothesis from book, untested). Pick size so the audited 95th-percentile drawdown at default risk stays below 20%. Use the book's pip-value method as a cross-check, computed by code.
18. Walk-forward (hypothesis from book, untested). Optimise only on the older 70%; freeze parameters; test on the newer 30%. Log every parameter tried, including dropped ones, in lab/research/README.md.

## 10. Warnings: stale, contradicted or unsupported claims

- The book is dated (2023 Packt edition). Broker APIs, FIX versions and library syntax change; verify before reuse.
- The 70%-of-traders-lose figure (p. 6) has no source. Do not use it as a rule basis.
- The claim that roughly nine in ten historical news cases confirm avoidance (p. 116) is unsourced. Test it (spec 12).
- The 90%-within-two-sigma idea (p. 145) assumes normal returns. Returns are fat-tailed.
- The 40-50% limit fill claim (p. 33) is unsourced. Measure fill rates.
- The Chapter 13 cost total (2.71 pips) does not follow from the formula printed beside it (p. 305). Do not reuse the book's cost figures.
- The Chapter 13 average trade of about 79 pips and the 30% return (pp. 299, 314) come from one AUDUSD daily toy strategy with no costs in Chapter 12. They are not evidence of edge.
- The alpha and beta figures (pp. 305-315) use a simplified beta and a risk-free estimate built from inflation and bill yields. Not comparable to classical alpha.
- The 1.5:1 leverage choice (p. 322) follows from one drawdown on one path. It illustrates a method, not a setting.
- The Chapter 14 overnight strategy's 50-pip result (p. 340) was found after a 5-pip version failed. That is a parameter sweep, which the book itself warns about (pp. 345-346). Treat it as overfitting until the lab says otherwise.
- The limit-order table (p. 326) uses strict comparisons, the code (pp. 328-329) uses non-strict ones. Test both.
- The contingent-order workaround (p. 337) clears the whole queue and only works for one pair. Do not generalise.
- The available-funds formula (p. 255) has an operator-order problem. Do not copy it.
- Momentum, RSI and moving-average settings in Chapter 7 are chart examples, not tuned parameters.
- The book's claim that Python is the standard tool for finance (p. 16) is a preference, not a measured result.
- The Chapter 11 speed figures (pp. 273) were measured on one 2012 laptop with print statements in the loop. Not a benchmark.

## Additions from a full read of the book (Dec 12 2026)

- Cost total (Ch.13, p.305): with the book's own inputs (1 pip spread, 1 pip slippage, 0.21 pip commission, 0.5 pip swap a night for 20 nights) the total is about 12.2 pips, not the stated 2.71. 12.2 is about 15% of the 79-pip average trade, which matches the book's own 15% remark. 2.71 is about 3.4%. The 2.71 figure is a typo or uses a different swap assumption.
- Spread levels (Ch.4): EUR/USD is normally 0.5 to 1 pip in liquid hours and can reach about 10 times normal around NFP. AUD/USD is 0.5 to 2 pips normally and over 5 pips near news. Gold needs its own measured spread, not these figures.
- Units: the same passages mix pips, dollars and percent, for example 3,000 pips next to $3,000 at 10k units. Alpha is about 30% in one place and 31.5% in another. Compare results in one unit only.
- Spread unit (Ch.14): the book writes EUR/USD spreads of 0.00001 to 0.00002 as pips. That is a fraction of a pip, one-tenth of a pip for the first value. Confirm which unit is meant before modelling.
- Mid prices: charts built on mid prices overstate fills. Buys fill at the ask and sells at the bid, so test with bid and ask data.
- Spec G1 (new, Asia-range breakout at London open): Asia range from 00:00 to 06:59 London. Skip the day if the range is below 0.5 or above 2 times the 20-day average 5m range. Stop orders 07:00 to 09:00 London at the range high or low plus a buffer of 0 or 0.25 times the range. Stop at the opposite side, target 1 or 2 times the range, flat at 12:00 London.
- Spec G2 (new, quiet-hour Bollinger fade): 08:00 to 11:00 London. 20-bar bands at 2.0 or 2.5 standard deviations. Short on a close above the upper band, long below the lower band. Target the 20-bar midline, stop 1.0 ATR(14), time stop 12 bars. The owner's spec 10 tests the breakout version, not the fade.
- Spec G3 (new, stop-width test at 10:00 NY): direction taken from the prior 30-minute bar. Target 1 ATR(14). Stop of 1 or 3 ATR(14). Report net average trade and win rate after costs, since the book's pattern (tight stops fail, wide stops look better) is the claim being tested.
- Spec G5 (new, settlement-anchored bias on 5m): reference is the close at the gold settlement anchor (not the FX 17:00 NY time). Decide 10 minutes before the anchor. Exit at 1 ATR symmetric, or at a 5 times target stop as the wide variant. Time stop at the next anchor.
- Spec G6 (new, low priority): skip the first 30 or 60 minutes after the weekend reopen, and count gap-related losses against the baseline.
