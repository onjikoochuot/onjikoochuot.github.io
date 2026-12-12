# Heitkoetter, "The Complete Guide to Day Trading" (knowledge-base notes)

Source: Markus Heitkoetter, *The Complete Guide to Day Trading: A Practical Manual From a Professional Day Trading Coach* (self-published, Rockwell Trading). Page references are the book's printed page numbers (printed page = PDF page minus 19). The whole book was read, including the appendices and glossary.

## 1. The book in one paragraph

The book is a beginner-to-intermediate coaching manual written by the head of Rockwell Trading, a firm that sells courses and coaching. Its thesis is that day trading is a numbers game that rewards a simple, written strategy, strict stops and exits, realistic expectations and emotional discipline, and that most failures come from execution and psychology rather than from missing a secret indicator. It covers four markets (stocks, forex, futures, stock options), charting types, a handful of classic indicators and approaches, stop/target/time-stop methods, back-testing and paper trading, and a "10 power principles" checklist. The era is 2007–2008: all prices, margins, fees, the pattern-day-trading rule and software prices are from that period. The book contains almost no statistical evidence and no gold-specific rules. Its concrete futures examples are E-mini S&P 500 (ES), E-mini Nasdaq (NQ), Euro FX and corn, plus stock examples (IBM, AAPL, AMZN).

## 2. Concrete setups and mechanical rules

The book gives few complete systems. Entries are mostly described qualitatively and exits are described as menus. Below, "book" means the rule as stated; anything marked "assumption" is my gap-filling and must not be treated as the book's rule.

**2.1 Single moving-average trend follow (pp. 129–130).** Buy when the close moves above a moving average; sell when the close dips below it. Example: 10-minute AMZN. The text suggests a 5- or 10-day average for responsiveness. Book warns it only works in trending markets and loses money in sideways markets (whipsaw). Stop and target: not specified here.

**2.2 Two-average crossover (pp. 131).** Fast average (example 14 bars) and slow average (example 20 bars; slow must be longer). Buy when the fast crosses above the slow from below; sell on the reverse. Example: 60-minute NQ. Book does not say whether the averages are simple or exponential. Trend-following only.

**2.3 Turtle-style 20-bar breakout (pp. 132).** Buy when price moves above the highest high of the previous 20 bars; sell when price moves below the lowest low of the previous 20 bars. Example: EUR/USD 60-minute, sell signal after a break below a 20-bar low at 1.4372, price then fell to 1.4324 (48 pips) before retracing. The book explicitly defers stops and targets to later chapters; the exit for this system is never given in the text.

**2.4 MACD signal-line cross (pp. 133–134).** MACD = 26-bar EMA minus 12-bar EMA (book says "26-bar exponential" and "12-bar"); signal line = 9-bar EMA of MACD. Buy when the signal line crosses the MACD line from below; sell on the reverse. Example: 60-minute NQ. Book's wording on which line is which is confusing; the standard convention is the intended one. Trend-following.

**2.5 Williams %R (14 bars) (pp. 135–136).** Sell when the reading is above 80; buy when below 20. Book says it works best in sideways markets. Example: GOOG 10-minute sell at a reading above 80. See warning in section 11 about its formula text.

**2.6 RSI (14, Wilder) (p. 137).** Sell when RSI crosses 70 from above; buy when RSI crosses 30 from below. Example: IBM 5-minute buy coinciding with the low of the day. Book says it works best in sideways markets.

**2.7 Bollinger Bands (21-bar SMA, 2 standard deviations) (pp. 138–139).** Buy when price closes below the lower band; sell when price closes above the upper band. Example: ES 10-minute sell above the upper band, buy below the lower band two hours later. Book says it works best in sideways markets. Target (band midline or other) is not specified.

**2.8 Trendline construction (pp. 96–120).** Uptrend line: drawn below price, connecting at least two successive higher lows. Anchor point 1 = the low of the day. Anchor point 2 = the first bar where price fails to make a higher low. Rules stated by the book:
- A trendline may only be flattened, never steepened. Each new lower low that touches the line may flatten it; a lower low that would require a steeper line is ignored.
- The line must never run through price bars (an uptrend line lies below the bars).
- A line that is too far from the recent lower lows is a warning of a trend change.
- The trend is broken when price closes through the line. Then the first higher high after a series of lower highs is used to draw a downtrend line above price, using the same rules mirrored.
- Validity of a line rises with the number of successful tests and its duration.
The book's ES 5-minute example (20 Dec 2007) walks through the procedure bar by bar: uptrend in place from 12:25 to 14:25 (book's text), downtrend drawn from the 08:45 open and broken around 11:30. Trendlines are the book's main tool for direction ("the trend is your friend").

**2.9 Trend channels (pp. 125–127).** Draw a parallel "channel line" to the primary trendline. In a downtrend: sell at the primary downtrend line and buy back at the secondary channel line. Entry/exit levels are derived from the channel.

**2.10 Support/resistance (pp. 121–124).** A level is a price where the chart reverses repeatedly (book example: "triple resistance" at 1464.00 tested several times over about 2.5 hours). When a level breaks, the old resistance becomes support. Key confirmation rule (p. 123): a break is "not significant" if the bar closes back on the original side of the level. Stop/target placement at these levels is recommended (p. 149).

**2.11 Opening drive with a 15-minute window (AAPL, pp. 149–150).** Wait for the first bar of the day. Once price is clearly moving down over the first 15 minutes, sell short (example: 184.80). Stop at a trendline drawn from the previous day's high to the high of the morning bar (example stop 187.50).

**2.12 First-15-minute direction with previous-day extreme as target (ES 15-minute, p. 157).** If the market is moving up in the first 15 minutes, enter long (example entry 1452). Profit target = previous day's high (example 1465.25; 13.25 points = $662.50). After the target is hit the book reverses short ("exit and reverse") and uses the previous day's low (example: a further 21.75 points = $1,087.50). The book describes this as suited to markets moving sideways between major support and resistance.

**2.13 Trailing-stop short (60-minute ES, p. 159).** Short at 1502; initial stop 1504; each new bar's high moves the stop to the high of the prior bar; trade exits at 1494.50 (7.5 points, $375), with three points ($150) locked before the first retracement. The book says trailing suits trending markets.

**2.14 "Currency Breakouts – Euro simplified" (pp. 173–180).** Book shows an optimisation of a breakout system in Genesis Trade Navigator against a parameter called TF_Param, and selects 0.3 as the "best" value from a plateau of 0.25–0.5. The entry/exit logic behind TF_Param is never explained; treat as not reproducible. Its only transferable point is that the book shows net profit, max drawdown, average trade, win % and trade count across parameter values.

## 3. Risk management, sizing and money management

**Stops are mandatory.** Set the stop immediately after entry; never trade without one (pp. 142–143). Good traders use a stop; great traders use a profit target (p. 151). Use bracket or OCO orders so the stop cancels when the target fills and vice versa (pp. 144, 187). Book's cautionary story: a forgotten stop turned a closed win into a reversed short position.

**Four stop methods (p. 142).**
- Fixed dollar: entry minus a dollar amount (EUR/USD example: risk $100 with 1 pip = $10, so stop 10 pips below 1.4585, at 1.4575).
- Percentage of price: entry × (1 − stop%) (example: 0.5% on NQ 2151.75 gives 2141).
- Percentage of volatility: stop = X% of average true range (ATR). Example: corn average daily range $16, times 50% = $8. Book says this suits volatile commodities.
- Technical: beyond a trendline, support/resistance, pivot points, Fibonacci, channel lines or Bollinger bands.

**Volatility-stop rule in the principles chapter (p. 187).** Example: exit rule about 2/3 of the 5-day average true range.

**Profit-target methods (pp. 151–156).** Same four families: fixed dollars (IBM: enter 110.13, target $1 move); percentage (1% target, book's IBM and Ford contrast shows why % targets must be scaled to price); volatility (e.g., 50% of ATR); technical (previous day's high/low, pivots, Fibonacci, channel lines, Bollinger bands).

**Risk:reward.** Principle 4 (p. 184): reward should be at least 1.5× risk. Earlier (p. 11): average win should be at least 50% above average loss, preferably twice. Average loss must be smaller than average win (p. 202).

**Trailing stops (pp. 158–159).** Trailing stop moves only in the trade's favour. Methods listed: fixed dollars (e.g., $300 behind price), prior bar high/low, moving averages, Parabolic SAR. Book admits this "requires constant attention".

**Partial profits (p. 160).** Example combinations: close half at a fixed target and run the rest to the next support/resistance; or take one-third at a target, one-third at the next level, trail the last third. Book's own statement is that partials are a way to optimise exits. Note: this conflicts with the project owner's single-target exit decision; test only through the lab.

**Time stop (pp. 160–161).** Exit if the trade has not moved toward target within a set time, regardless of stop or target. Rule of thumb: three times the chart timeframe (15-minute chart: 45 minutes; 60-minute chart: 3 hours). Book says to use this on every entry.

**Position sizing.** Book has no formula like fixed-fraction or Kelly. Its worked example: to make $3,000 a week with a $300 weekly target per contract, trade 10 contracts (or 1,000 shares); scale by dividing the weekly goal by profit per contract (pp. 11, 14). Starting size: one contract or 100 shares (p. 11). Account risk example: $1,000 loss equals 1% of a $100,000 account (p. 25). Risking $100 on a $100,000 account may look like "peanuts", but the book says losses should still be respected (p. 40).

**Account minimums (book's figures, 2007–08).** Stocks: $25,000 under the pattern-day-trading rule (4+ day trades in 5 business days) (p. 50); futures: $5,000–$10,000 (p. 21) or $2,000 at some brokers (p. 72); options: $1,000–$5,000 (p. 21); forex: $500–$1,000 (p. 21, 57).

**No martingale.** Doubling after each loss is rejected (pp. 185–186). Book's table: $100 risk per trade doubled after each loss gives $102,300 total loss after ten losses, at 1,024 contracts or 102,400 shares. Book computes a $63,200 account for 16 E-mini S&P contracts (p. 186).

**Loss-limit and drawdown planning.** Plan for drawdowns: recovery from a 20% loss needs a 25% gain (p. 171). Suggested planning: double the historical maximum drawdown (p. 171). Stop trading after reaching the weekly goal (pp. 12–14, 219). Keep three to six months of expenses in savings; never borrow to trade (pp. 22, 198).

**Costs.** Commissions in futures: "usually below $5 per transaction" (p. 73); earlier "less than $10 per transaction" (p. 3). Book emphasises slippage and fills in electronic vs pit markets (p. 183). Dated.

## 4. Time of day, sessions and end-of-day

The book gives very little session guidance.
- Trade only in the morning and afternoon, two sessions per day, for the first two to three months to avoid overtrading (p. 219). Book's other rule: quality over quantity.
- Avoid low-volume days: the day after Thanksgiving, 24 and 26 December, and the days between Christmas and New Year's Day (p. 10). Book warns markets can be manipulated on thin volume.
- Avoid the days around holidays and the days before major scheduled releases such as federal rate decisions or the unemployment report (p. 9).
- The first 15 minutes of the session are used as a decision window in several examples (AAPL p. 149; ES p. 157). Book describes the open as the first trade of the day and the close as institutional (p. 86).
- Lunch-hour sideways trade is noted in the ES example (p. 98). Chart times are Central Time; p. 100's "11:50pm" is a typo for 11:50am.
- Book says the E-mini S&P trades almost 24 hours a week (p. 61). Dated.
- End of day: no explicit flatten rule. Session-end logic is only the time stop and the weekly-goal stop.

## 5. News, reports and reactions

- Core claim: "It is not the news that moves the market – it's the reaction" (p. 85). The book argues that price data is more objective than economic statements, because the same report can be read in opposite ways.
- Example: unemployment came in better than the 4.8% expected (4.7%) on 7 April 2006, yet E-mini S&P dropped 20 points because the Treasury market reacted to the report. Book uses it to show fundamentals fail as a sole guide (pp. 84–85).
- Rates: Fed cut in Dec 2007 and the Dow dropped 300 points; cut in Jan 2008 and it rose 200 (p. 81). Book treats interest-rate news as sometimes counter-intuitive.
- Fundamental data the book names: PPI, CPI, PMI, GDP, housing statistics, unemployment (p. 81). For grains: crop and weather reports; for energy: Middle East developments and refinery/pipeline status (p. 81).
- Avoidance: do not trade around the days before big releases (p. 9). No time window (e.g., minutes before/after) is specified.
- Scam warning: "free stock tip" pump-and-dump services (pp. 47–49).

## 6. Gold, metals, energy and commodity specifics (flag outdated)

Most figures are from 2007–Jan 2008 and must be re-verified before use.

**Gold.**
- E-mini Gold: margin "as low as $400" for a roughly $27,000 contract, leverage 1:67.5 (p. 72). Dated; check current CME margins.
- Average daily move in E-mini Gold: 1% to 2.5% (p. 73). The book's Euro/ES moves are similar in size. Compute from data, don't trust.
- Gold futures are "frequently used in hedge funds" (p. 61).
- The book says gold tends to move opposite to the US dollar (p. 61). Qualitative, untested; a candidate filter for the lab (see H-candidates), not a fact.
- Factual error: the book says the US "adopted the Gold Standard" in the 1970s (p. 61). The US ended dollar-gold convertibility in 1971; the book's history is wrong.
- Price-level effect illustrated (p. 155): gold went from about $650 (Jan 2007) to about $850 (Nov 2007), ~30%. A $20 move was ~3% in January and ~2.3% in November. Useful reminder that ATR or %-based stops must be recalibrated across price levels, not fixed in dollars.

**Silver.** Quote on 1 Jan 2007 near 14.78 (pp. 54–55). No contract specs in book.

**Crude oil.** Light Sweet Crude listed as "one of the most well-known commodities" (p. 61). News example: "Oil prices trading above $69 per barrel" and the debate it prompts (p. 85). No specs given.

**Natural gas, heating oil.** Listed as energy futures (p. 59). No specs.

**Copper.** Listed under metals (p. 60). No specs.

**Corn and grains.** Average daily range $16 (p. 148). Corn is more volatile in summer than winter (p. 149). Grain futures went electronic in August 2006; by December 2007 the electronic corn contract traded about 2.44 million contracts against about 0.62 million in the pit (p. 183). Book's warning: when a market moves from pit to electronic, its behaviour changes; do not back-test on old pit data.

**Futures mechanics.**
- Tick and point values given: ES min tick 0.25 point = $12.50; 1 point = $50 (pp. 68–69). Book does not give tick values for gold, crude or NQ. Verify with exchange specs.
- Book's example of ES margins: initial margin about $4,000 (2007); day-trading margin about $2,000 (p. 66). Dated.
- Initial margin vs maintenance margin; daily settlement; margin call when the account drops below maintenance (pp. 70–71).
- Expiry: contracts are valid for a set period (E-mini: about 3 months); the broker rolls positions (p. 67). Book says you should not worry about physical delivery. For an intraday strategy this is a non-issue if flat each day, but back-tests need a roll rule.
- Liquidity figures (2007, p. 73): ES about 2.5 million contracts/day; NQ about 500,000; Euro FX about 200,000. None for gold.
- Average daily moves (p. 73): ES 1–3%; NQ 1–2.5%; Euro FX 0.5–1.5%.

## 7. Indicators and settings

- Moving average: "5- or 10-day" for responsiveness, 40/200 for trend (pp. 129, 96). Simple vs exponential not stated.
- Two-average crossover: 14 and 20 bars (p. 131).
- MACD: 12, 26 (EMA), signal 9 (p. 133).
- RSI: 14 (Wilder), levels 30/70 (p. 137). Principle example: RSI 20 for a stricter threshold (p. 182). Action item suggests testing 10–20 bars (p. 180).
- Williams %R: 14 bars, levels 20/80 (pp. 135–136).
- Bollinger: 21-bar SMA, 2 standard deviations (p. 138). Note: most references use 20; book calls 21 "most popular".
- ATR: Wilder ATR; examples use average of the past 5 trading days (p. 187) and average daily range (p. 148).
- Turtle breakout: 20 bars (p. 132).
- ADX: mentioned only in the principle-1 "bad rule" example (7–12 range, p. 182). No rule.
- Stochastics, Parabolic SAR, pivot points, Fibonacci: named, no settings.

Caution: the Williams %R text (p. 135) describes subtracting the close from the lowest low and dividing by the high-low range, which gives a 0–100 reading that is high when price is near the top of the range. That is the reading the book uses (above 80 = overbought), but it is not the usual sign-flipped Williams %R formula. The coder must choose one and document it.

## 8. Psychology, discipline and trading plan (brief)

- Write a trading plan with: goals (monthly/weekly targets), account size, risk tolerance, market, timeframe, approach (trend-following or trend-fading), entry signals, exit signals (stop, target, time stop), and expectations (pp. 228–230).
- Trade one approach for trending markets and another for sideways markets; identify regime first (pp. 140, 130).
- Paper-trade at least 40 trades before real money (pp. 224–225).
- Do not change parameters after a handful of trades; "fine-tuning" after 5 trades is called out as wrong (pp. 223).
- Overtrading causes: greed after a win, revenge after a loss, boredom (pp. 206–207).
- Emotions: greed, fear, panic, indecision, excitement; the same rule-based plan covers all (pp. 205–206).
- Mindset list: play above the line (take ownership), positive attitude, honesty, commitment, keep a trading journal (pp. 5–7).
- Successful-trader checklist (pp. 210–211): accept losses, honour stops, do not rush, adapt, bank small consistent profits. Use weekly rather than daily goals (pp. 10, 13).

## 9. Stated statistics and evidence

- Success rate: a quoted regulator figure that about 11.5% of traders profitably trade the markets and about 70% lose money (pp. 193–194). Source given vaguely as NASAA. Anecdotal; not reproducible here.
- Ralph Vince experiment: 40 PhD holders, each with a $1,000 account and 100 trades at a 60% win rate; only 2 made money (p. 195; CSI News Journal, March 1992). Anecdotal; the explanation offered is the book's own.
- Monte Carlo example (p. 163): resample trades 1,000 times; if 940 runs keep max drawdown under 25% at 5% risk per trade, the chance is 94%. Book describes the method but gives no numbers for a real system.
- Trade count vs margin of error (pp. 164, 188). Book's figures are about 14% at 50 trades, 10% at 100, 7% at 200, 6% at 300, 4% at 500. These equal 1 divided by the square root of n, which is the 95% half-width of a win-rate estimate at 50% win probability. Useful, but the book's rule of "40 trades is statistically relevant" is a weak minimum.
- Performance-report example (p. 167): 34 trades, 73.5% winners, profit factor 6.06, max drawdown $200. Illustration only.
- Robust-system ranges (p. 184): 60–80% win rate, profit factor 1.3–2.5, max drawdown 10–20% of yearly profit. Heuristic; not tested.
- Profit factor (p. 170): aim for at least 1.5; above 3 "may be over-optimised". Heuristic.
- Trend claim: prices are in a definite trend about 30% of the time (p. 96). Unsourced.
- Market change: ES daily range fell from 100–150 ticks (2000) to 40–60 (2004); trend systems on ES stopped working after 2002. Book attributes it to the pattern-day-trading rule, scalping and automated trading (pp. 165). Causal story untested; an interesting regime hypothesis.
- TradeStation automation usage rose 268% in 2002 (p. 165). Anecdote.
- Book's own optimisation (pp. 173–180) tests one parameter over one sample and picks the plateau; no out-of-sample test.

## 10. Testable specs for gold 5-minute bars

The book contains no gold 5-minute rules. Every spec below is a hypothesis from the book, untested. Before any spec reaches a result, it must pass the project's rules: costs included, no look-ahead, time-ordered 70/30 split with at least 100 trades in each half, and an entry in `lab/research/README.md`. Definitions marked "assumption" are mine.

**H1. Opening drive with prior-day high/low target (pp. 149–150, 157). Hypothesis from book, untested.**
- Market/timeframe: gold futures, 5-minute bars, regular session only.
- Session window: first three 5-minute bars of the regular session (the "first 15 minutes").
- Long entry: if the close of bar 3 is above the open of bar 1, buy at the open of bar 4. Short mirror.
- Stop (variant A): lowest low of the first three bars for longs (highest high for shorts). Variant B: 2/3 of the 5-day ATR of daily bars (p. 187).
- Target: previous session's high for longs; previous session's low for shorts (p. 157).
- Time stop: exit after 3 bars (15 minutes) if neither stop nor target hit (p. 160; variants 6 and 12 bars).
- Frequency: at most one trade per direction per day (assumption; book's own limit is two sessions a day, p. 219).
- Exit at session end if still open (assumption).
- Expect few trades per week; the 100-trades-per-half rule may need several markets.

**H2. Trendline bounce entry (pp. 96–104, 121, 126–127). Hypothesis from book, untested.**
- Swing points: assumption: a swing low is a bar whose low is lower than the two bars before and after it (book does not define).
- Build an uptrend line only from the session low and the first higher low; flatten only; never steepen; never cross a bar (p. 96–120).
- Long entry: price touches the line (low within X ticks of the line, X assumption) and the next bar closes higher than the touch bar's high.
- Stop: 1 tick below the line's touch point, or ATR-based (assumption).
- Exit: first close below the line (trend break, pp. 108–110), or profit target at the prior swing high (assumption).
- Filter: trade only while the uptrend line is valid (at least two successful tests).

**H3. Support/resistance breakout with close confirmation (pp. 121–124). Hypothesis from book, untested.**
- Level: a price that has been tested at least three times within an assumed lookback (book example: three times in about 2.5 hours).
- Long entry: a 5-minute bar closes above a resistance level that has been tested three times; enter at the next open.
- Stop: below the breakout bar's low or the level minus ATR fraction (assumption).
- Failure exit: close back below the level within N bars (book: break not significant if it closes back, p. 123; N assumption).
- Target: next resistance (p. 160 partial-profit idea, lab test only).

**H4. Two-average crossover in trending regime (pp. 129–131). Hypothesis from book, untested.**
- Averages: 14 and 20 bars (book's values, 60-minute data) on 5-minute gold; test both SMA and EMA, since the book does not say.
- Long on fast crossing above slow; short on fast crossing below slow.
- Regime filter (book says only trade when trending, p. 130): require the price to close on the same side of the slower average for at least N bars (N assumption) or a valid trendline.
- Exit: opposite crossover. Stop: book gives none; use ATR-based stop as a fixed reference (assumption).

**H5. MACD signal-line cross, trending regime only (pp. 133–134). Hypothesis from book, untested.**
- Settings: 12, 26, 9 (book). Long when the signal line crosses above the MACD line; short on the reverse.
- Filter: same trend filter as H4.
- Exit: opposite cross; time stop 3 bars (p. 160).
- Stop: 1.5 × 5-minute ATR (assumption, consistent with book's 1.5R principle, p. 184).

**H6. Fade extremes in sideways regime (pp. 135–139). Hypothesis from book, untested. Keep separate from H4/H5.**
- Indicators: RSI(14) crosses back above 30 (long) or below 70 (short); Williams %R(14) leaves below 20 or above 80; Bollinger(21, 2) close outside the band then back inside.
- Regime filter: sideways market only. Book does not define sideways; assumption: no valid trendline (H2) and price inside a channel of defined width. Without this filter, the book's approach is the classic whipsaw (p. 130).
- Target: 21-bar SMA midline (assumption; book says "catch the small move back to normalcy", p. 128).
- Stop: 1 ATR beyond the extreme (assumption). Time stop 3 bars.

**H7. Turtle 20-bar breakout (p. 132). Hypothesis from book, untested.**
- Long: close above highest high of prior 20 bars. Short: close below lowest low of prior 20 bars.
- Exit: book silent; test (a) opposite 20-bar break, (b) time stop, (c) prior-bar trailing stop (p. 158). Each variant must be a separate hypothesis.
- Filter: regime as in H4 (book's emphasis on trending markets). Note: the original Turtle exits are outside this book; test only what is written here or mark external.

**H8. Volatility stop and 1.5R target (pp. 142–148, 184, 187). Hypothesis from book, untested.**
- Stop distance: 2/3 × 5-day ATR of daily bars (p. 187), converted to price units; alternative: k × 5-minute ATR(14) with k in {1.0, 1.5} (assumption).
- Target: 1.5 × stop distance (book's minimum, p. 184).
- Ensure brackets are used (p. 144) so stop and target are placed at entry.
- This is an exit-only hypothesis; apply it to H1–H7 as a comparison, not as a new entry.

**H9. Trailing stop after first gain (pp. 158–159). Hypothesis from book, untested.**
- After the trade reaches +1R, move the stop to the prior bar's low (long) or high (short) each bar; never move it against the trade.
- Compare with fixed target at 1.5R and with no trailing.

**H10. Daily profit cap (pp. 12–14, 219). Hypothesis from book, untested; conflicts with the project's exit rule and needs owner review before any test.**
- After the day's realised profit reaches N × daily risk (N assumption; book uses weekly $250–$300 per contract), stop taking new entries for the day. Book says to stop until next week.
- Risk: book's own claim that this improves consistency is untested. Expect a cost in average trade.

## 11. Warnings: stale, untestable or contradicted claims

**Stale.** Every price, margin, commission, fee, software price and rule date is from 2007–2008. The pattern-day-trading rule (p. 50) applies to stock margin accounts and its current status should be checked; the book's futures margins, commissions, minimum deposits and data-feed options are outdated. Futures trading on electronic platforms has changed since the book; the pit-to-electronic note (p. 183) is one example. Micro-sized gold and other contract variants did not exist in the book; verify current specs before using any book number.

**Not gold-specific.** No gold, silver, copper, crude or natural gas setup is given. All systems are shown on ES, NQ, EUR/USD, corn, equities and forex charts. Gold commentary is limited to a margin number, a volatility range and a 2007 price move.

**Contradicted or inconsistent.**
- Futures minimum deposit: $5,000–$10,000 (p. 21) vs "$5,000 at most brokers, some $2,000" (p. 72).
- Profit factor: "at least 1.5" (p. 170) and "1.3–2.5 is robust" (p. 184) vs "above 3 may be over-optimised" (p. 170). Pick the pair that the lab validates.
- Bollinger: book calls 21 bars the most popular; most sources use 20. Test both.
- Williams %R formula text (p. 135), as noted in section 7.
- MACD signal-line naming (p. 134) is reversed relative to the usual wording.
- Gold standard history (p. 61): factually wrong.
- Time-of-day example (p. 100): "11:50pm Central" is a typo.
- Book says "don't curve-fit", then presents an optimisation of one parameter on the full sample and picks a plateau (pp. 173–180). Treat that optimisation as in-sample only.
- Book says "never fine-tune after 5 trades" (p. 223) and also says test on 700–1,000 trades. Both are consistent only if the system has a logic reason; the book does not define that test.
- Book rejects martingale (pp. 185–186). Any sizing that grows after losses must be rejected by the lab's drawdown test.
- Book says trade only high-probability setups and "less is more" (p. 207), yet its principles chapter recommends at least five trades a week (p. 185). The owner's goal of one approval per day across markets is a separate question; treat the book's trade-frequency claim as untested.

**Untestable or anecdotal.** The 11.5% success figure and the 70% loss figure (pp. 193–194); the Ralph Vince experiment (p. 195); "trend 30% of the time" (p. 96); the claim that trend systems on ES died after 2002 because of the PDT rule and automation (p. 165); "news is only the reaction" (p. 85); "gold moves opposite the dollar" (p. 61); "trade twice a day" and "weekly goal" rules (pp. 219, 12–14). Each needs a lab test, not acceptance.

**Sample size.** The "40 trades is statistically relevant" rule (p. 164) is a minimum for a rough estimate, not a validation. The book's own 1/√n margins mean a 60% win rate on 40 trades is only pinned to about ±15 points at 95%. Use the lab's 100-trade-per-half rule plus costs, not the book's threshold.

**Incentives and costs.** The author sells coaching and software (pp. 254–256), and some claims are marketing (performance guarantees, the "Law of Attraction" exercise on p. 213). Its examples mostly ignore slippage and commissions, so the project's cost model must be applied to every spec in section 10.

## Additions from a full read of the book (Dec 12 2026)
- Ralph Vince arithmetic (p.195): at 100 trades, a 60% win rate and a 1:1 payoff, each trader's expected gain is about +20 units with a standard deviation near 10, so a loss is roughly a 2% chance. Expected losers are about 0.8, not 38. The story contradicts its own terms.
- Success-rate figure (pp.193-194): 11.5% is about 1 in 9, not 1 in 10; the figure is secondhand.
- Win-rate ranges: the robust-system range of 60-80% conflicts with the book's praise for systems at 30% win rates. Do not take a win-rate target from it.
- Per-trade risk (book guidance): many traders risk about 10% of the starting deposit on a trade. Treat that as a warning, not a limit.
- Entry windows (missing from owner notes): W1 08:00-11:30 ET (primary); W2 13:00-15:00 ET (robustness). No entries outside them; flatten at window end plus one bar. A signal on bar t fills at the open of bar t+1 with one tick of slippage per side.
- News buffer times (H4): US releases at 08:30, 10:00 and 14:00 ET; no entries from 15 minutes before to 30 minutes after. Skip rate-decision and jobs-report days.
- Cost grid (missing): test each spec at $10 and $25 per round trip, then replace with current quotes.
- Timeframe control (missing): run A to D on 15-minute bars as well, since the book itself favours 15-minute charts over 5-minute ones.
- Crossover (H4 spec): add a minimum gap of 0.25 x ATR between the averages before a signal. Grid fast 9 or 14, slow 20 or 40. One summary reads the averages as simple; the owner notes say the book does not state the type. Check the text.
- RSI fade (H6 spec): range filter of 12-bar range at most 1.5 x ATR; target the prior-day high or low when it is 0.5 to 3 ATR away, otherwise 1.5R; stop 1 ATR; time stop 6 bars; levels 30/70 and 20/80.
- Bollinger fade (H6 spec): add a band width of 2.5 standard deviations; use a 6-bar time stop as well as 3.
- Turtle (H7 spec): add a 40-bar lookback; stops at 1.0 or 1.5 ATR; targets at 1.5R or 2R; time stop 3 or 6 bars.
- Exit comparison (no owner spec): run the same entries with (i) fixed stop and target, (ii) stop, target and 3-bar time stop, (iii) trail after +1R with no fixed target. The book's main exit claim is that the time stop helps.
- Weekly overlay (no owner spec; H10 is daily): after weekly realised P&L reaches 1.5R or 3R, block new entries for the rest of the week.
- Process rule (book's own, missing): choose a parameter from the middle of a good plateau, not the best single value, and report on a later period than the one used to choose it.
