# Katz and McCormick, "How to Start Day Trading Futures, Options, and Indices" (McGraw-Hill, 2000/2001)

Notes for the Viko gold intraday research project. Page numbers are the printed book pages (the PDF has roman-numeral front matter; page 1 is the Introduction). Everything is paraphrased. Nothing in this book was backtested on gold; treat every rule below as an idea, not as evidence.

## 1. Book in one paragraph

The authors (Jeffrey Katz, a PhD who teaches options strategy and builds mechanical systems and neural-network tools, and Donna McCormick, who joined as a self-described beginner) argue that day trading is not inherently reckless. The danger is oversized positions and careless orders, and the real long-run enemy is slow attrition from slippage and commissions. A day trader therefore needs a statistical edge, must keep costs minimal, and should place many small trades. The book is written for a retail beginner who is moving to electronic, direct-access trading of futures, stock options and index options. It is mostly about stocks, stock options, the S&P 500 and E-Mini futures, and the OEX/XAU-type index options. It covers three discretionary styles (momentum, swing/countertrend, contrarian news trading), plus opening-range ideas for indexes, then closes with cycles (MESA), expert systems, neural nets and genetic algorithms. Data and examples date from 1999 to May 2000, the late-1990s tech bubble, with pit-era hours, fractional pricing, dial-up modems and broker commissions of the time. The strategies are shown through hand-picked chart examples, not statistics, so the book is a source of hypotheses only.

## 2. Concrete trading setups

Common structure (pp. 136-137, 152-155): end-of-day scan the night before for candidates and bias, then intraday charts (5-minute in the examples) for the entry, then an exit within minutes to hours, always inside a longer-term context (pp. 111, 166).

### 2.1 Momentum trading with an end-of-day setup (pp. 116-118, 136-150)
- Market/timeframe: designed for stocks and their options, also said to suit slower futures that trend (currencies and energy, p. 137; coffee and the energy complex, p. 150). Daily chart for the setup, 5-minute chart for the trigger. Holding time: 10 minutes to several hours (p. 141).
- Setup (previous evening): the instrument is making new highs (long) or new lows (short), acceleration is visible, the moving average slopes with the move, a resistance trendline has just broken, stochastic is near the extreme in the trade direction, 14-day rate of change is positive and rising, volume is rising with price (pp. 142-144). Daily range must be large enough: a stock whose realistic gain was only about $50 per 100 shares (a $10 to $20 option profit per contract) was rejected because even a five-lot would not clear costs (p. 142). Reject charts with blow-off tops, head-and-shoulders, or trendline/average breaks against the move (p. 142).
- Trigger: do not trade the open. Wait for the opening shake-out to end and the original direction to resume (QGENF example waited until after 10:00 a.m., p. 146-147). Better entries are during pauses or plateaus (lower volume) so a limit order can work (pp. 137, 147-148). Entering into a fast move needs a market order and costs slippage (p. 115).
- Exit: do not hold for the last tick. Sell into remaining demand, "exit while momentum remains" (pp. 93, 118, 137). Alternative: post a limit profit target immediately after the entry is confirmed (p. 137). One example took a quick profit after about an hour; the author notes holding four hours would have paid more (p. 147). Another idea: take profit and re-enter rather than ride (p. 176).
- Stop: required but never quantified. Decide the tolerable adverse move before entry (p. 140). A stop is either mental or placed (p. 137).
- Failure: momentum entries are buying high or selling low, so reversals hurt; they need follow-through patterns (p. 118). The opening high after a big thrust often marks the peak (p. 117).

### 2.2 Momentum scalp in S&P 500 futures (pp. 150-152, Fig. 7-7)
- Intraday only, with tick-chart context. Short on 4 Aug 1999: price well under its moving average, break of the low from 15 minutes earlier, NYSE TICK index also breaking down, a proprietary momentum measure and a neural net agreeing. Sold at market (0.40 point slippage), covered about 3.5 minutes later while still falling, about $500 per contract. Printed prices in this passage are inconsistent (1131 vs 1331). Authors admit the S&P is poor for momentum because it mostly rolls in countertrend waves (pp. 137-138, 150).

### 2.3 Swing / countertrend trading at support or resistance (pp. 119-120, 152-166)
- Market/timeframe: stocks and options; daily setup, intraday execution; same idea tried on indexes (XAU, SOX, IIX, DRG) in ch. 8.
- Setup: a pullback that arrives at a "critical level" predicted for the next day. Levels: Fibonacci retracement of the previous swing, 50 percent rule, 25 and 75 percent levels, trendline extension, moving average. Best when two or three coincide, and when a projected cycle low/high falls on the same day (pp. 155-156, 165). Check that the instrument has reacted at similar levels before (p. 154, 177).
- Fibonacci formula used: level = low + 0.618 x (high - low) for support in an up-move; the mirror from the high gives the lower level (p. 156). Dell example: low 35, high 59.69, level 50.26.
- Entry: sitting limit order just above support (buy) or just below resistance (sell), or wait for price to approach the level and work the order (pp. 155-157). Pull the order if price does not reach the level in the expected time window (pp. 153-154).
- Stop/exit-on-failure: if price pushes through the level by more than the typical penetration seen in past bounces, close immediately; the idea has been disproven (pp. 155, 165).
- Target: limit order placed as soon as the entry fills, near the next level, trendline, or the 50 percent retrace of the move (pp. 155, 164).
- Filters: trade in the direction of the daily trend, as shown by moving average slope and trendline (pp. 165-166). Entry must happen early: do not start a bounce trade later than 2 to 3 hours before the close because you need time to reach target or take a small loss (p. 162). The Microchip setup that only triggered at the close was skipped.
- When it works or fails: authors say it is harder than momentum because continuation is more frequent than reversal, but limit-order fills compensate (p. 120). Many setups never trigger and some levels are blown through (pp. 164-165, 190).

### 2.4 Opening-gap fade (pp. 120, 154, 166-168)
- Stocks mainly. When overnight orders pile up and the open prints far from the prior close, the first hours retrace part of it; fade the gap. Exit near a 50 percent retrace or when momentum fades; examples exited between 11:00 a.m. and noon. Needs a real avalanche of orders to overshoot (p. 120); after strongly positive news the sell-off can last long (p. 150).

### 2.5 Contrarian news trading (pp. 125-128, 166-175)
- Pre-open (or early day) scan of newswires for unambiguous extreme headlines released after yesterday's close and before today's open. Look at 2-3 day chart: the price should have anticipated the story and be near a high (good news) or low (bad news) at the open.
- Entry: good news and a high open, sell short or buy at-the-money puts. Bad news and a low open, buy. If news hits intraday and price stalls after a spike, fade it. Examples: IONA (record revenue, gap up, fell about 5 points by noon), Time Warner, Checkpoint (spike up 20 minutes then collapse), Horace Mann (bad news, bounced).
- Stop: pre-planned adverse excursion; for a $50 stock about $1.50 (2 to 3 percent) (p. 167).
- Exit: expect the move to start quickly with little adverse excursion; exit on a blow-off spike on high volume, or limit order near a 50 percent retrace of the pre-news run-up (p. 168).
- Reasoning: early buyers sell to the public when the story appears, so the headline marks the end of the move (pp. 125-126). The more extreme the news, the bigger the bounce (p. 175); mild news is absorbed and the trend resumes (p. 150).

### 2.6 Opening range breakout (ORB), early direction, simple breakout (indexes, pp. 196-200)
- Opening range breakout: after the open, wait for price to travel a threshold distance from the open, then enter in that direction. Usually mechanized with a volatility-based threshold, but "horse sense" is allowed (p. 196). Example: OEX on 5 May 2000 consolidated 9:45-10:05, long on a limit then, caught 8-12 points. No distance, stop or exit rule is given.
- Works best when the index shows some directional movement all day; fails when price rolls in a range (p. 197).
- Early direction: look at the index a fixed time after the open (they used 11:00 a.m., about 90 minutes in) and trade in the direction price has moved from the open, holding into the afternoon. Examples: OEX short on 9 May 2000, DRG long on 8 May 2000, each capturing a few index points (about 5). Sometimes the move is nearly exhausted by 11:00 (p. 198). Exit immediately if it reverses.
- Simple breakout: buy when price breaks the earlier high (sell the earlier low). DRG example broke the prior high of 386.92 at about 1:40 p.m. and gained about 4 points in under 2 hours (p. 199).
- Untested extras: lunchtime behavior as a predictor, open versus prior close (p. 200). Authors favor at least partly mechanical systems for indexes (pp. 200-201).

### 2.7 Cycle-based direction (pp. 201-203, 235-237)
- MESA on daily bars gives a dominant cycle (5.26 days Dell, about 11 days XAU, 4-5 days oil index) and an up/down forecast for the next days; used to pick daily direction. Evidence is three or four hand-picked cases.

### 2.8 Spread play, arbitrage, multi-leg options, proxies (pp. 112-126, 203-225)
- Bid-ask spread play is no longer profitable alone; use limit orders only to cut costs. Arbitrage is impractical for retail. Multi-leg option structures are discouraged. None apply to gold futures.
- Proxy idea: use liquid options on high-loading stocks instead of illiquid index options. For the XAU gold/silver index the proxies were Barrick, Placer Dome and Battle Mountain; Barrick tracked XAU well intraday on 22 May 2000 (pp. 223-225). Gold miners form their own factor (Table 8-2, factor 7).

## 3. Risk management and position sizing

- Per-trade risk: should be small, perhaps one-twentieth to one-tenth of the account (p. 11), and the summary says never more than 10 percent of the account on a single trade (p. 14). That is far looser than modern practice; the project's 0.5 to 1 percent default is more defensible.
- Intraday size may be a few times a position trader's (500 shares for a 2-3 week hold, 1,000 to 5,000 intraday, not 50,000, p. 90); size should follow dollar volatility, not leverage (pp. 11-12, 21).
- Dollar volatility target: large enough that a good trade covers costs, small enough that a bad trade does not hurt (p. 12). Appendix A gives percentile dollar volatility per market for sizing (p. 258).
- Cut losses fast: the central skill is exiting a loser without hesitation; one can always re-enter later, and extra commissions are cheap compared with a big loss (pp. 91-92).
- Failure tests (p. 92): a trendline or level breaks; the adverse move exceeds what volatility statistically allows; time passes without the expected move. No numbers beyond the 2-3 percent stock example (p. 167).
- Let profits run but do not let a profit turn into a loss, and trail stops, moving them as often as needed (p. 97). The book also quotes the old rule "cut losses short, but let profits run" (p. 92), yet repeatedly prefers exiting into strength.
- Order mechanics for risk (pp. 96-97, 106): do not leave real stops visible in the market (floor traders may "gun" them); use mental stops or alerts with a market order when triggered, and a wide catastrophe stop at the broker only as insurance against a crash or connection loss. This is a 2000 view; today a hard stop on every order is the safer practice (see Warnings).
- End flat with no live orders (pp. 84, 86).
- Costs: slippage and commissions are the main drag; typical 1990s futures round turn under $30 and $15 for active traders (p. 6). A near-random trader loses roughly $25 to $50 per trade through costs (p. 4). S&P spread of 0.10 point equals $50 per trade, widening to 0.20 in thin periods (p. 113).
- Day-trade margin is far below overnight margin (p. 3); do not use maximum leverage (p. 11).

## 4. Time of day, sessions, opening range, end-of-day behavior

- Do not place orders at the open; early prices respond to overnight orders. Wait until behavior settles (pp. 145-146, 176).
- Mean reversion after overnight news: gaps tend to partly retrace over the first one to five hours (pp. 120, 166-175).
- Intraday direction: the early direction rule uses about 90 minutes after the open (p. 197).
- Plateaus on declining volume in the late morning are good entries for continuation trades (pp. 147-148, 10:45-11:30 example).
- Bounce trades must be entered at least 2-3 hours before the close (p. 162); late-day triggers are skipped.
- End of day: check all positions are closed and all pending orders canceled; orders usually die at the session end unless good-till-canceled; some venues cancel orders after as little as 15 minutes (pp. 84, 86). Day traders are flat at the close (p. 2).
- Market modes alternate: rolling waves (S&P troughs about 10 minutes apart) versus trending, and staircase patterns in small caps (pp. 98-99).
- Session hours for metals and energy are in section 6.

## 5. News, scheduled reports, economic events

- General rule: once news is widely out, the edge is gone; the time to trade news is before it happens, on a rumor (pp. 125-126). A momentum trade should be treated with caution if confirming news has just arrived, because the move may be over (p. 127).
- Scheduled reports (crop, interest-rate, employment) (p. 127): check beforehand whether the market shows signs of informed positioning, and trade that inference but exit before the release. After the release, consider fading a move that looks like an overreaction. No size, time window or threshold is given.
- Index and sector news: use macro stories (interest-rate fears, Middle East crises, political crises that affect gold, p. 191). On 5 May 2000, a mildly unexpected productivity figure did not produce the contrarian reversal; the index moved with the news (p. 191). The authors conclude that for indexes news reactions are slower and may take a day or two to reverse (pp. 192-193), so contrarian news trading is less reliable there.
- After-hours trading does not eliminate the next-day overshoot (pp. 166-167); pros may trade the story pre-open and sell to the public at the open (p. 173).

## 6. Gold, metals, energy, commodity futures (flag: all as of March 2000 and now stale)

- Gold leverage example: one 100-ounce contract worth about $30,000 needed about $1,620 margin; a move of a few dollars per ounce means hundreds of dollars (p. 9). Smaller contract: the Mid-America gold contract versus COMEX gold is named as a way to scale leverage (p. 12).
- Appendix A (pp. 247-258) lists contract data. COMEX gold: pit symbol GC, pit hours 8:20 a.m. to 2:30 p.m. ET; electronic version (NYMEX ACCESS, symbol YG) trading Sunday 7 p.m. to 8 a.m. ET and Monday-Friday 4 p.m. to 8 a.m. ET; expiry months G, J, M, Q, V, Z; suggested roll on the 22nd of the month before delivery; tick 0.10 per ounce, tick value $10; dollar volatility percentiles for 1999 days: 5th $110, median $230, 95th $500 (read as the dollar range of a day per contract; the book does not define it more precisely than "dollar volatility", pp. 257-258).
- Silver (COMEX/NYMEX): pit 8:25 a.m. to 2:25 p.m. ET, electronic symbol YV in the same overnight windows as gold, tick 0.5 cent, tick value $25 (5,000 ounce contract), months H, K, N, U, Z, F, roll 22nd of prior month; dollar volatility $225 / $575 / $1,250.
- Copper (HG, NYMEX, 25,000 lb): pit 8:10 a.m. to 2:00 p.m. ET, electronic symbol YH, tick 0.05 cent with a tick value of $12.50, roll on the 22nd of the prior month; the dollar-volatility figures for copper are garbled in the table and should not be used.
- Crude oil (CL): pit 9:45 a.m. to 3:10 p.m. ET, tick 0.01 per barrel = $10, roll 11th of the prior month; dollar volatility appears to be about $220 / $420 / $800 (the column alignment in this table is ambiguous).
- Natural gas (NG): pit 10:00 a.m. to 3:10 p.m. ET, tick $0.001 = $10, roll 11th of the prior month, an electronic session of 4-7 p.m. ET in the table; volatility figures are ambiguous in the table.
- Energy and currencies often trend intraday (pp. 137, 150).
- XAU (gold/silver stock index, not futures) examples: swing short near a 50 percent retracement on 5 May 2000 worked (62.5 to 59.2 by 11:00); index options had very wide spreads (pp. 186-189, 194).

## 7. Indicators and settings

The book gives almost no numeric settings. The authors say they stay close to price, levels, news and market internals, and dislike most oscillators (pp. 234-235).
- Moving average: length never stated. Used for slope (trend direction), and as support/resistance (pp. 128-129, 143, 234). Price above a rising average supports longs.
- Stochastic (George Lane's): measures where price sits in its recent range; length not given. Naive buy-low/sell-high use "will almost always lose" because extremes tend to extend (pp. 234-235). In momentum setups the stochastic near the top is used as confirmation of strength (p. 143).
- 14-day rate of change: current price minus price 14 days earlier (p. 234). Positive and rising confirms accelerating momentum (p. 144).
- MACD, CCI, random walk index: mentioned only (pp. 97, 128, 235).
- Volume: rising volume with rising price confirms; plateaus occur on lowered volume (pp. 144, 148); blow-off is a large spiky move on high volume (p. 168). The expert-system example defines a blow-off top as volume above four times its average and a rise of more than twice the daily range over two days (p. 238) (illustrative, not tested).
- Fibonacci retracements: 0.618 of the prior swing from the low, also 0.382 mirror, 50, 25, 75 percent (pp. 156, 186).
- Trendlines: break and retest of a broken line (pp. 143, 163-164).
- Intraday internals for S&P: NYSE TICK index and futures premium (pp. 98, 150-151). Not available for gold.
- Cycles: MESA power spectrum and extrapolated cycle histogram on daily bars; periods found: 5.26 days, about 11 days, 4-5 days (pp. 201-203, 236). MACD is described as a cycle-rhythm smoother that works only when the market rhythm matches its settings (p. 235).

## 8. Psychology and discipline

- Exit losers without arguing with yourself; holding losers is the gravest error (p. 91).
- Gamblers size too big; professionals trade small and often (pp. 3, 12-13).
- If you feel compelled to trade but see nothing you trust, use a simulator instead (p. xii).
- Practice: watch the market, then paper trade, then simulated trading or a trading game, then one-lot real trades. Paper-trade honestly: re-price each market order at the worst price in the following minute and subtract commissions, and expect the results to look worse (pp. 76-77, 101-105).

## 9. Stated statistics and evidence

All of it is anecdotal or illustrative. No trade counts, win rates, expectancy or drawdowns for any rule appear.
- Hand-picked chart examples with hindsight: QGENF (about $725 gross in 1 hr), RATL (about $1,425), an S&P scalp ($500 in 3 min), Dell, Plexus, Westamerica swings, IONA/TWX/CHKP/HMN news fades, a few index days in May 2000. Option fills are mostly modeled with Black-Scholes or described as probable.
- Horace Mann (14 Apr 2000) is offered as proof that news fading works even on a day the Dow fell over 617 points (pp. 173-175): one data point.
- Costs: a near-random day trader loses about $25-50 per trade (p. 4); S&P spread of 0.10 is $50 (p. 113). About 70 percent of options expire worthless (p. 10, unsourced).
- Factor analysis (pp. 206-207, 227): 60 factors explain over half of stock-price variance; 20-factor model from 1998-May 2000 data. Descriptive only.
- Authors say popular indicators did poorly in their own backtests (p. 235) and that a neural-net S&P system lost its edge as behavior changed (p. 242).

## 10. TESTABLE SPECS FOR GOLD 5m (all: hypothesis from book, untested)

Assumptions for all specs: use continuous gold futures (or a cash proxy) with realistic costs from the project cost model. Define the session by the regular COMEX day (the book's 2000 pit hours were 8:20 a.m. to 2:30 p.m. ET; check the current hours and use the actual liquid window) and, separately, test an overnight-inclusive session. Flatten all positions before the session end. Use only data up to the current bar. Compare in-sample and later-30 percent halves per the project rules. Sweep parameters instead of picking the book's illustrative numbers, since the book gives none.

**S1. Opening range breakout (ORB), volatility-scaled.** Hypothesis from book, untested (pp. 196-197).
- Reference open: first bar of the chosen session (try pit open, plus a 09:30 ET-style US-cash-equity open as a second variant).
- Range window: first 15, 30 or 60 minutes (3, 6, 12 five-minute bars).
- Entry: long when a bar closes above open + k x ATR (k in 0.25, 0.5, 0.75, 1.0, ATR = daily ATR(14) or 5-minute ATR scaled to the window); short symmetric. One trade per day, first signal only.
- Stop: opposite side of the opening range or 1.0 to 1.5 x intraday ATR from entry, whichever is closer; try both.
- Exit: trailing stop at 1.0 x ATR after a 1R gain; hard exit 30 minutes before session end; optional time stop (no 0.5R progress after N bars, N 6 to 24).
- Filter to test: daily close above/below a daily moving average for trade direction; skip days with no directional range; skip narrow daily ATR. The book says it fails on range days, so measure performance by trend/range regime.

**S2. Early direction (fixed-time drift).** Hypothesis from book, untested (pp. 197-198).
- At time T after the session open (T = 60, 90, 120, 150 minutes), compare price with the open. If the absolute displacement exceeds m x ATR (m in 0.0, 0.25, 0.5), enter in that direction at the next bar.
- Stop: back through the open or 1.5 x ATR. Exit: session end minus 30 minutes, or a trailing stop. Best expressed as a pure time-based drift test first (no stop) to see if the signal has any edge.

**S3. Break of an earlier high or low (simple breakout).** Hypothesis from book, untested (p. 199).
- Levels: prior day high/low, or intraday high/low of the last N bars (N = 36 to 96), or the opening-range extreme.
- Entry: close beyond the level by at least b ticks, b tested at 0 to 0.1 x ATR; require the breakout bar to close in its upper (lower) third.
- Stop: back inside the level by 0.5 x ATR or at the breakout bar extreme. Target: 2R, or trail. Filter on daily trend; test both with and without volume expansion (volume above 1.5x the 20-bar average).
- Entry window: not in the first 15 minutes (the book avoids the open); allow until 90 minutes before the close.

**S4. Plateau-pause continuation in the daily-trend direction.** Hypothesis from book, untested (pp. 136-137, 147-149).
- Daily filter: daily close above a rising daily moving average (try 20 and 50), rate of change (14) above zero and rising; daily range above its median; sell-side mirror for shorts.
- Intraday: after an initial thrust of at least 1.0 x ATR(5m, 14) x several bars, wait for a pause: N bars (N = 6 to 12) with range under 0.6 x the thrust and lower volume; enter on a break of the pause high (low). Skip entries before the first 30 minutes.
- Stop: below the pause low (above for shorts) or 1.5 x ATR. Exit: profit target near 1.5 to 2 x the thrust size, or a limit exit when a bar shows volume spike plus long range (blow-off proxy), or a time exit.
- Variation: limit entry at the pause midpoint to test the fill-quality claim (fill only if price trades one tick through).

**S5. Fibonacci/level bounce in the direction of the daily trend.** Hypothesis from book, untested (pp. 153-166).
- Compute the previous daily swing high and low (swing definition: 5-bar fractal or ZigZag at 1.5 x daily ATR). Support levels at 0.382, 0.5, 0.618 retracement; resistance mirrors. Confluence score = count of (retracement level, prior swing level, daily moving average, trendline) within 0.25 x ATR. Trade only a score of 2 or more.
- Entry: limit order at the level on the 5-minute chart, placed only if the daily trend filter agrees and the time is at least 3 hours before the close. Cancel the order after 90 minutes.
- Stop: beyond the level by p x ATR, p estimated from historical average penetration (test 0.3, 0.5, 0.75). Exit: 50 percent retrace of the move into the level, or the next level; time exit before the close.
- The swing definition is a researcher degree of freedom; count it as such.

**S6. Gap fade at the session open.** Hypothesis from book, untested (pp. 120, 154, 166-168).
- Gap = open minus prior session close (or minus the prior COMEX settlement). Trade only when abs(gap) exceeds g x daily ATR (g in 0.5, 0.75, 1.0).
- Entry: in the opposite direction after the first 15 to 30 minutes, once a bar closes back toward the prior close (do not fade the first bar). Stop: beyond the opening extreme by 0.25 x ATR. Target: 50 percent gap fill, or the full fill. Time exit at 11:00 a.m. ET-equivalent or 3 hours after the open.
- Caveat: gold trades nearly 24 hours, so open gaps are smaller than the book's stock gaps; test both session definitions.

**S7. Scheduled-release fade (or flat-before-release).** Hypothesis from book, untested (p. 127).
- Needs a calendar (US jobs report, CPI, FOMC decision, perhaps 08:30 ET and 14:00 ET releases). Variant A: flat 5 minutes before the release (risk rule). Variant B: after the release, if the first five-minute bar after the release has a range above k x ATR (k = 2, 3), and a later bar closes back through the 50 percent retrace of that spike, trade the reversal toward the pre-release price. Stop: beyond the spike extreme. Exit: pre-release level or 60 minutes. Variant B is the "fade overreaction" idea; Variant A is a plain filter that can be tested on every other rule.

**S8. Overlays (apply to S1-S7).** Hypothesis from book, untested (pp. 92-93, 137, 152). (a) Volatility stop: exit if the adverse move exceeds q x ATR(5m), q 1.0 to 2.0; time stop: exit if +0.5R is not reached within N bars (6, 12, 24). (b) Limit exit at entry + T x ATR (T 1, 1.5, 2) versus market/trailing exit, counting a fill only if price trades one tick through. (c) Cost model: market-order entries and stops fill at the worst price within the next 60 seconds plus commissions (pp. 4, 102, 113).

Low priority: MESA cycle direction filter on daily data (p. 201); gold-miner confirmation/divergence filter (pp. 223-225).

## 11. Warnings: stale, untestable, or contradicted

- Age: data are from 1999 to May 2000, just before the dot-com collapse; the trend and news examples are mostly tech stocks in a bubble. Market structure has changed: decimal prices, high-frequency trading, 23-hour futures, no pit.
- Contract facts in Appendix A (hours, margin, tick size, roll dates, dollar-volatility percentiles) are 2000 values. Gold has been far above $300 an ounce, so dollar volatility is many times larger now; recompute everything from current data. Check actual current hours and contract specs, including micro gold contracts.
- Book advice that is risky today: no hard stop in the market (use mental stops, only a wide broker stop for insurance); stops are said to be unavailable on GLOBEX (they are available now). Keep a hard stop on every order, per project safety rules.
- The "never risk more than 10 percent per trade" rule (p. 14) and the compounding $100-trade fantasy (p. 12) are not acceptable risk limits. They contradict the book's own warning about attrition.
- The book contradicts itself on stops: tells you to let profits run (p. 92), yet repeatedly says to exit into strength before the move stalls (pp. 93, 137, 152). Both need to be tested as exit variants.
- It says momentum is the better style (more continuation than reversal, p. 120) but calls S&P and index momentum hard to find (pp. 137-138, 183-185), then recommends opening-range and early-direction rules for indexes. No statistics support any of it.
- Contrarian news fade works on single stocks in the book's examples but is weak on indexes (pp. 192-193); gold is a macro, index-like market, so the news-fade evidence is likely to transfer poorly.
- Many setups are discretionary (blow-off, plateau, trendline, Fibonacci swing choice); strict definitions add overfitting risk.
- The book gives no numeric settings for moving averages, stochastics, or ORB thresholds, no stops in rule form for momentum trades, and no stated test statistics. Printed numbers in the S&P example (p. 151) are internally inconsistent.
- Appendix A volatility cells for copper, natural gas, crude and heating oil are misaligned; do not use them.
- Option mechanics, factor analysis, hardware/broker advice and arbitrage are irrelevant to gold futures.

## Additions from a full read of the book (Dec 12 2026)
- Limit-order handling: post inside the spread, reprice or cancel after one to two minutes, and use a market order only to exit a losing trade.
- Stock-option momentum (options only, not gold): nearest expiry, at or slightly in the money, delta about 0.4 or more for a five-lot after costs; the book prefers about 0.6.
- Swing trades: in the examples the limit buy sits about 0.25 to 0.50 above support.
- Time zones: the book mixes Central and Eastern times with no daylight-saving notes. Confirm each time before coding.
- Arithmetic: a call bought at $5 and worth $20 after a 40% stock rise is a 300% gain; the book's 400% figure is wrong.
- Arithmetic: the Table 4-1 short (1338.80 covered at 1340.80) is two points, or $500 at $250 a point; the table shows $1,000.
- XAU resistance is printed as $63.31 in one place and $63.72 in another; treat that level as uncertain.
- Slippage (p.139): the book first says about 1/4 point, then costs five options at $250 (1/2 point per contract). Whether this is round-trip or per side is not stated.
- Opening range (T1 spec): add a variant with no new entries after 11:00 ET and a flat exit at 11:00 ET, plus a target of 1x range width, instead of only the 30-minute pre-close exit.
- Early direction (T2 spec): a fixed-clock test, decision at 10:00 or 11:00 ET against the 08:20 ET open, with the threshold as a percent of price (0 or 0.10%), stop at the open, exit at 14:00 ET or on stop. Test this against the ATR-threshold version.
- Gap fade (T6 spec): gap = 08:20 ET open minus prior 14:30 ET close, threshold 0.5% or 1.0% of price, stop 2 bars beyond the opening extreme, exit at 11:00 ET or a 50% fill, and exclude days with an 08:30 ET release.
