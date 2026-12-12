# Borman, "The Everything Guide to Day Trading" (2011): knowledge base notes

Source: David Borman, Adams Media (F+W Media), 2011 printing, about 290 numbered pages plus appendices and index. Page numbers below are the book's printed numbers. The full PDF was read.

## 1. The book in one paragraph

This is an introductory, general-audience guide to retail day trading for people starting out. Its thesis is that day trading is a business, and that knowledge of markets, money management and emotional discipline matter more than any single system (p.2). The author is a trader and finance professional, and he deliberately avoids prescribing specific trades (front letter). It covers market structure, broker and account types, home-office setup, sectors (stocks, ETFs, FX, gold, commodities, futures), margin and cash management, position sizing, stops, news and market listening, fundamentals, chart tools and indicators, psychology, record keeping and taxes. Its era is pre-2012: examples come from the 2008-2010 crisis, the 2010 euro-debt worries and an unnamed Swiss-franc episode, and its broker, commission and leverage figures are dated. It contains almost no backtested evidence and almost no exact entry or exit rules. Most setups are described in words, so the codeable content is mainly risk-management arithmetic plus a few qualitative market-timing beliefs.

## 2. Concrete trading setups

The book names setups but rarely defines triggers. Each entry records what the book says and what is missing.

**2.1 Support/resistance breakout with volume and retest (p.125).** Draw support and resistance from average bottoms and tops. A break above resistance on above-average volume is a pivot point, often followed by a retest of the broken level before the move continues. Missing: lookback, volume threshold, retest tolerance, stop, target.

**2.2 Triangles and wedges (p.125).** A breakout from an ascending or descending triangle, or from a converging wedge, is said to tend toward the direction of the break. Missing: definition and measurement.

**2.3 Gap (p.125).** A gap is an opening above or below the prior session's close. The book attributes gaps to overnight news. No trading rule is given.

**2.4 Buying dips in a hot market (p.77-78, 151, 185).** In a strong trend, stay with the trade and avoid shorting; in a collapsing market there are no real dips. Buying dips is presented as a method for longer holds with several accumulation points.

**2.5 Pyramiding (p.14, 142, 160-161).** Split the intended position into three dollar-equal parts. Enter the first on signal, add the second and third at later or lower prices, and exit in thirds at successive profit points. The book also calls this dollar-cost averaging. Note the mismatch: the first use is averaging down into a position, while the exit use is scaling out.

**2.6 Scalping (p.98, 186-187).** Trades of five to ten minutes, several at once, with take-profit and stop set before entry. Committed buying power per trade no more than 5% of total; no more than 33% across five or six open positions. Watch 15-second to 30-second charts. Because price tends to creep slowly in these windows, the trader keeps the close-order screen open after entry.

**2.7 Ultra-short squat trades (p.181-183).** Hold for minutes, use larger size, tight stops and a pre-set profit exit. Combined margin for these trades no more than one-third of total available margin; with $10,000 that is $3,300 across one to three positions. If a trade does not move within a few minutes, exit; the book says the loss is then just the transaction cost.

**2.8 Overnight trades (p.75, 183-185).** Use stops and profit orders in FX or futures overnight, placed in the evening before the Asian session. The idea is to position before European and US traders open, based on the prior session's risk tone. The text's example is a 0.5% overnight FX move at 50:1 leverage, which the book says yields 25% on capital (p.184). The leverage arithmetic is correct; the edge is untested.

**2.9 Long time-length and carry trades (p.185-186).** Hold three days to a month, accumulate at three to five price levels, and set both a target date and a target price with a stop. Seasonal examples: gold accumulation in autumn; energy longs sold around mid-December; oil and natural gas expected to drift lower in warm spells. Carry trade: long the higher-yielding currency against the lower-yielding one (AUD/JPY and similar), earning the rate differential plus price moves.

**2.10 Trend and moving averages (p.126-127).** The 40-week moving average is equated with a 200-day moving average (p.126). A 50-day average is used, and moving-average deviation is price divided by a 10-week average (the book's wording is inconsistent, p.127). Price relative to these averages is the main trend filter.

**2.11 Dow Theory (p.125-126).** A move is confirmed when the Dow Jones Industrial and Transportation averages show the same trend. Qualitative only.

**2.12 Elliott Wave (p.126).** Five-wave impulse followed by a three-wave correction; the completion of a cycle marks a new trend. The author concedes wave counts are hard to pin down.

**2.13 News-driven continuation and reversal (p.110-111).** The book says the S&P 500 tends to run in one direction for two to three days and then reverse, and that traders take profit after multi-day gains, often on Monday. Positions tend to be sold after an announcement that matches expectations, because the outcome is already priced in (p.111). These are beliefs without evidence.

## 3. Risk management and position sizing

All figures as stated in the book, with the arithmetic checked.

- **2% rule (p.143, 150-151).** Place a stop so a single loss is no more than 2% of the account. The book alternates between cash balance and total account balance; pick one and keep it consistent. Worked example (p.150): $10,000 account, 100 shares at $10 ($1,000 position), maximum loss $200, stop at $8. The formula is size = (0.02 x equity) / (entry - stop), which gives 100 shares. The book's own derivation is muddled, so use the formula. The toy line a loss-streak toy calculation (p.143) ignores costs and is a loss-streak illustration only.
- **20% position limit (p.157).** A single position should be no more than 20% of available trading value. The book's example: a $50,000 account with one-half margin gives $75,000 buying power; at a 50% usage rule that is $37,500; 20% of that is $7,500 per position. Spread across at least five positions.
- **Market buckets (p.157-158, 163).** A sample allocation puts one-third in commodities, one-third in equities and one-third in FX, with no more than three positions at first (p.161-162).
- **Stops on every position (p.158).** The book's example: 10% stops across ten equal positions wipe the account only if all ten fail. The stop is defensive; a profit order is the offensive counterpart.
- **Reward-to-risk (p.159).** Example: stop 4% below entry, target 6% above, a 2:3 ratio. The book says a random walk with this ratio makes about 2% per trade. That is wrong: with win probability p, expectancy is 6p - 4(1-p) = 10p - 4 percent. At a coin-flip hit rate (50%) it is +1% per trade; the book's 2% needs a 60% hit rate.
- **Trailing stop (p.151).** Example: stock bought at $15 with a $2.50 trail. When price reaches $18.75 the stop moves to $16.25, and it only moves up. The book's main risk advice is to cut losses and let profits run (p.150).
- **Margin (p.139-143).** Equity margin is set at 1.5:1 on the low side (about two-thirds cash, p.139). Futures and FX margin are far higher. A margin call requires cash or forces liquidation; the book advises a spare cushion for overnight or unattended trades (p.142).
- **Cash account framing (p.134-139).** Treat the account as 100% cash by default; each trade is a supplement to interest income. Pay expenses from the account; rebuild after losses.
- **Pyramid exits (p.161).** Close in thirds at successive profit levels, leaving the last third to run.
- **Trade plan (p.147-149).** Write entry, expected holding time, exit and expected outcome before the trade; set profit and loss limits per trade.
- **Period limits (p.196-197).** Stop trading for the day once a monthly or quarterly break-even target is reached.

## 4. Time of day, sessions, opening range and end of day

The book has no opening-range method. Relevant statements:

- Beginning of day is when traders react to overnight news; the end of day is when participants adjust positions to the session (p.21).
- European and US hours overlap roughly 4-8 a.m. ET, cited as the busiest FX window (p.74). Early-evening FX volume is thin until Asian markets fill in (p.75).
- The book's commodity hours table (p.62) is a 2011 snapshot: grains 9:30 a.m. to 1:15 p.m. Central; copper 8:10 a.m. to 1 p.m. Eastern; silver 8:25 a.m. to 1:25 p.m. Eastern; crude oil and natural gas 10 a.m. to 2:30 p.m. Eastern. Verify against the current contract calendar before use.
- Early-morning routines are recommended for setting up the day (p.43-44), but no time-specific entry rules are given.
- End of session: the book's standard is to close out before the bell and to walk away after a strong day (p.21, 175).
- Scheduled releases: the book's example is a 2 p.m. ET US rate decision (p.45). Plan around releases rather than trading into them.
- Overnight routine: place orders in the evening and check fills before the US open (p.183-184).

## 5. News and reports

- Economic news days: avoid positions into scheduled announcements, especially in the sector the news affects (p.111). Forecasts and TV predictions are noisy, and the market reacts to how far the actual figure differs from the consensus; it can also move back afterwards (p.111).
- Use central-bank and statistics calendars to know release dates (p.25 alert).
- Market chatter, TV and internet forums are sensational and reactive (p.106-110). Use them as intelligence, not as triggers.
- Broker research: useful for trend context and long-horizon reading; the author cautions it reflects the broker's bias (p.105-106).
- Top-down approach (p.122): read macro and fundamentals first, then charts for the actual entry and exit.
- Example in the book (p.24-25): a currency rose and fell for about five minutes after an order filled, then the central bank's statement reversed the move. The author's lesson is to check announcement dates before trading.
- Commodity news: weather and supply shocks (p.63-64). Energy can gap on weekend events.

## 6. Gold, metals, energy, commodity futures

**Gold (p.3-5, 60-61, 75-76, 185).**
- The book treats gold as both a commodity and a monetary asset. Its price rises when the supply of paper money grows and when the economic outlook worsens (p.60). Inflation sentiment is the main driver in the book's framing.
- Physical demand: the book cites Indian wedding season (autumn) and Chinese New Year (which it places in spring) as physical-buying peaks, and advises studying gold from early autumn, when it is expected to be up (p.60). Unverified; a natural test.
- Autumn-to-spring seasonality: the book says gold tends to build upward momentum from fall into spring and that long positions suit that window (p.76). Flag as possibly outdated.
- Central banks: their buying and selling of gold is large, can be sudden, and is booked by accounting entry rather than physical movement (p.61). Treat as background.
- Tradeable forms: gold ETFs carry little margin; gold futures require large minimum accounts (p.61). The book's the 400-ounce bar unit reference is a unit description. Its claim that gold cannot go bankrupt and has no balance sheet is a description, not a forecast.
- Contract size: gold futures are 100 troy ounces (p.3-4).
- FX cross-check: gold is linked to commodity currencies (AUD, CAD, NZD) and to the dollar (p.60, 76).

**Silver, copper, platinum (p.62, 118).** Silver: 5,000 troy ounces, CMX. Copper: 25,000 lb, CMX. Platinum: 50 troy ounces, CMX. Copper and metal demand is linked to China and India industrial growth (p.118). Contract specs are 2011 values.

**Crude oil and energy (p.62-64, 76-77, 185-186).**
- Crude oil: 1,000 barrels, NYMEX. Natural gas: 10,000 MMBtu, NYMEX. Heating oil: 42,000 gallons. Gasoline: 42,000 gallons.
- Seasonality as stated: gasoline and crude tend to be stronger into the spring and summer driving season; heating oil and natural gas into winter (p.63, 76-77). The book calls autumn and spring energy trades good opportunities (p.77).
- Supply shocks (p.63-64): a bitter northeast weekend can lift heating oil sharply; a Gulf hurricane can lift gasoline overnight; Middle East events can affect petroleum without warning.
- Energy longs placed in autumn with a mid-December target (p.186). Pure seasonal claim; flag.

**Grains and soft commodities (p.63).** Live cattle, hogs and grains react to Midwest weather; orange juice reacts to Florida cold. No trading rules.

**Commodity futures mechanics (p.65-67).** Futures are standardised, and zero-based accounts settle gains and losses daily, so winners can compound through margin (p.66). The book notes large contract sizes and account minimums (p.67).

## 7. Indicators and settings

Only the numbers the book states are listed. Most indicators are described qualitatively.

- **Moving averages:** 40-week (200-day) (p.126); 50-day (p.127); 10-week (p.127). No intraday equivalents are given.
- **Moving-average deviation:** price divided by the 10-week moving average (p.127).
- **Stochastic:** price position within its range; 0 is the bottom, 100 the top (p.127).
- **McClellan Oscillator:** 39-day and 19-day exponential averages; the book says above 75 is overbought and below 75 is oversold, which is ambiguous as written (p.131). Breadth indicator for equities.
- **Arms index:** below 1.0 reads as buyers dominating; above 1.0 as sellers; use a 10-day average (p.131). Equity breadth.
- **VIX:** normal reading 15-25; about 80 in the 2008-2009 panic (p.131).
- **Money-supply indicator:** start at 100, add the M2 growth rate, subtract the CPI change; below 100 equities lagged historically, above 100 they did well (p.129). Monthly.
- **EPS / 90-day T-bill yield ratio:** above 1.19 favours buying equities; below 0.91 favours selling (p.129).
- **Short-interest ratio:** below 1.0 bearish; 2.0 or above a buy signal (p.130).
- **WST ratio (options traders):** below 38 bullish; above 62 bearish; the book says it suits a three-day horizon (p.130).
- **Relative strength (year-prior performance):** 80 or above is exceptional (p.127).
- **Candlesticks:** same open, high, low and close data as bars, with the close relative to the open emphasised; the author says many professionals find them too complicated (p.128). No rules.
- **Volume:** the book uses volume to confirm support, resistance and breakouts (p.124-125).
- **Timeframes:** 15-second, 30-second and one-minute charts for ultra-short trades; five- and fifteen-minute charts for short-term; hourly for intraday swings; daily and weekly for context (p.47, 94, 124).

## 8. Psychology and discipline

- Treat trading as a business and a profession, not entertainment (p.168-169).
- Act against extreme feelings: panic lows and euphoric highs can offer entries, but only with stops and scaled sizing (p.205-209).
- Do not trade while upset; step away after losses or after a large win, and take a cooling-off period (p.175-176, 207).
- Greed is a risk: raising size after success is a warning sign (p.153-154, 173).
- Keep a trade journal recording entry, exit, duration and market conditions, reviewed at each close and monthly (p.100-101, 174-175).
- Use demo accounts to practise order entry and test ideas (p.97-102).
- Contrarian signal: when people say conditions are different now, a turn is often near (p.209).

## 9. Stated statistics and evidence

Every number the book gives, with its status:

- Currency markets trade over $3 trillion a day; world equity markets are valued at about $30 trillion (p.5). Dated.
- Hedge-fund fees of 2% of assets and 20% of profits (p.8). Industry description.
- The Dow Jones Industrial Average fell 34% in 2008, its worst year since the 1930s (p.180). Historical fact to verify.
- The S&P 500 has averaged about 10% a year (p.180). No source.
- A 9% intraday plunge on one day in May 2010, mostly recovered by the close, followed by a further 4% gain the next Monday (p.64). Verify before use.
- A claim that security prices rose with expansionary money supply in the 60 years after WWII (p.129). No citation.
- A rule of thumb that a sample of about 100 trades is enough to study a method (p.159-160). Not evidence.
- Sizing, stops, pyramiding and 2:3 ratios are arithmetic examples, not backtests.
- No win rates, expectancies, drawdowns or cost-adjusted results are reported for any setup.

## 10. TESTABLE SPECS FOR GOLD 5m

All eight are hypotheses from the book, untested. The book gives the idea; the numeric parameters below are my choices and must be tuned only on the training half. Test on gold futures (GC) 5-minute bars, costs from `app/src/engine/costs.ts`, no look-ahead (closed bars only), a time-ordered 70/30 split, at least 100 trades in each half, and the lab's audit. Flat by session end.

**G1. Breakout-retest on volume (book 2.1).**
- Level: the highest high of the last 60 five-minute bars (5 hours) that has three lower highs on each side (a fractal swing high). Test the prior-day high as an alternative.
- Breakout: a bar closes above the level with volume above 1.5 times the 20-bar average.
- Retest entry: within 12 bars of the breakout, a bar trades down to within 0.25 x ATR(14) of the level and closes back above it. Enter at the next bar's open.
- Stop: lowest low of the retest bar minus 0.1 x ATR(14).
- Target: 1.5 x initial risk (book's 2:3 ratio, p.159). Exit on target, stop, or session close.
- Added filter, not in the book: no entries in the first 15 minutes of the session.

**G2. Dip-buy in an uptrend (book 2.4, 2.10).**
- Trend: close above SMA(200) on 5-minute bars, and SMA(200) higher than 20 bars earlier.
- Dip: a bar closes at least 0.5 x ATR(14) below SMA(20).
- Entry: the first bar that closes back above SMA(20); enter at the next open.
- Stop: the lower of the lowest low of the last 10 bars and entry minus 1.5 x ATR(14), which is the wider stop of the two.
- Exit: 2R target, or the trailing stop in G5.
- Variant G2b (book 2.5, pyramiding): one third on signal; a second third at a further 0.5 x ATR below entry; the last third only after a close back above SMA(20). Exit in thirds at +1R, +2R, and let the last third run on the G5 trail. Compare with G2 at equal total risk.

**G3. Scalp with time stop (book 2.6, 2.7).**
- Setup: a 5-minute bar closes above the prior three bars' high while price is above SMA(20).
- Entry: next bar's open. Size so the notional per trade is at most 5% of equity and total open scalp notional is at most 33% of equity, with no more than five positions.
- Stop: entry minus 0.5 x ATR(14). Target: entry plus 0.75 x ATR(14).
- Time stop: exit at the close of bar 3 if the trade has not reached +0.3R; hard exit after 6 bars.
- Costs decide this one: the target is small. Report net expectancy after costs and drop the spec if it is negative.

**G4. Position sizing and stop (book 3: 2% rule and 20% limit).**
- Risk per trade: 0.5% of equity (the app default), with 2% as a sensitivity test.
- Size = (risk x equity) / (entry - stop); cap notional at 20% of equity.
- Use as the control sizing for all other specs so results are comparable. Report the 95th-percentile drawdown from the audit.

**G5. Trailing stop (book 3, p.151).**
- Once price has reached +1R, stop = max(current stop, highest close since entry minus k x ATR(14)), with k in {1.5, 2.0, 2.5}.
- The stop only moves toward profit, which is also the app's own rule.
- Compare with a fixed-target exit in G1 and G2.

**G6. Seasonal long-bias gate (book 6, p.60, 76, 185).**
- Allow long-only signals (G1, G2) only in October through April; no gold longs in May through September.
- Baseline: all months, both directions. Report by year and by season to avoid one regime driving the result.
- Seasonality is flagged as possibly outdated (section 11). Treat as a regime test; it is not a rule unless it holds in both halves of the data.

**G7. News blackout (book 5, p.111, p.25).**
- No new entries within 30 minutes before or after a scheduled high-impact US release (non-farm payrolls, CPI, FOMC decision). Flatten any open gold position 5 minutes before the release.
- Needs a dated, point-in-time calendar from the Federal Reserve and the Bureau of Labor Statistics; the book provides none.
- Compare with holding through the release and with trading only after the first post-release bar closes.

**G8. Dollar-trend confirmation (book 6, p.60, 119).**
- Gold longs only when a dollar index proxy (DXY or trade-weighted equivalent) closes below its 20-day average on the prior daily bar; gold shorts only when it closes above.
- The book's claim is that gold moves inversely to the value of paper money. This tests it on intraday data. Confirm the proxy series exists before the test.

## 11. Warnings: stale, untestable or contradicted

- **Stale era.** Written in 2011 with 2008-2010 examples. Commission levels ($10 to $100 per equity trade, p.xii), margin rates, FX leverage ranges (10:1 to 500:1, p.58, 141), and futures contract specs and hours (p.62) are out of date. Check each before use.
- **Tax claims.** The book says trading gains are not capital gains and are taxed as ordinary income (p.204). Tax treatment depends on jurisdiction and circumstances. Do not build on it; get tax advice.
- **Offshore accounts and IRS forms (p.10-11).** Legal and reporting statements are dated. Treat as untested.
- **Seasonality (gold, energy, FX).** Stated as fact with no data. The mid-December energy timing and the autumn gold claims are the weakest.
- **Gold narrative.** The claims that gold cannot go bankrupt and that central-bank transfers happen by book entry are descriptions, not forecasts.
- **Internal contradictions.** Stop sizing is defined on cash balance (p.143) and total account balance (p.150). Pyramiding is described both as dollar-cost averaging into a position (p.14) and as scaling out in thirds (p.161). The McClellan threshold is ambiguous (p.131). The 2:3 ratio is said to yield 2% per trade on random entries (p.159), which is wrong (correct figure about +1% at a coin-flip hit rate).
- **Mixed messages on news.** The book tells readers to gather several sources (p.104) and also to treat most of them as noise (p.107-108). Its advice is not consistent enough to be a rule.
- **Unverifiable market beliefs.** Two-to-three-day reversals in the S&P 500 (p.110); multi-day rallies sold on Monday (p.110-111); the Asian session driving the US open (p.74-75, 183); weather moving grain and energy prices (p.63). Each needs a test before anyone relies on it.
- **Untestable as written.** Elliott Wave counts (p.126), Dow Theory confirmation (p.125-126), triangle and wedge breakouts (p.125), already priced in reactions (p.111) and dip-buying in a hot market (p.77-78) have no defined triggers.
- **Leverage advice.** The 50:1 to 500:1 FX examples and the amplified overnight return example (p.184) describe the mechanics of leverage, not an edge. Any gold test must report drawdown and margin use alongside returns.
- **No evidence.** No setup in the book reports win rate, expectancy, sample size or an out-of-sample test. The statistics in section 9 are anecdotal or historical facts.
- **Psychology claims** (p.205-209) are not testable in the lab and should not be turned into rules.
- **Scope.** The whole book was read. Sections 2, 3, 6, 7 and 10 are the candidate inputs to gold 5m research; the rest is background.

## Additions from a full read of the book (Dec 12 2026)

- Loss streaks (p.143): 50 losses of 2% each, compounded, leave about 36% of the account, not zero. The "zero" result only holds if each 2% is taken from the starting balance.
- Margin example (pp.139-140): labelled 50%, but $10,000 cash plus $5,000 borrowed on $15,000 is 1.5:1 (about 67% cash). Check the book's stock margin figure against current rules before use.
- Allocation example (pp.162-163): the dollar figures per $10,000 do not reconcile to thirds and the leverage is not stated. Do not reuse the numbers.
- Annualisation (pp.193-194): 1% per 6-hour hold shown as 1,460% a year (simple). The method assumes unlimited repeatable capacity, so it is not a return forecast. A 2.5% monthly return equals 34.5% a year only if it repeats.
- News gaps (pp.22-25): a stop placed before a central-bank statement filled into the spike. Stops do not cap loss through a news gap; model slippage beyond the stop on news days.
- No-setup rule (pp.171-172): not trading is a valid outcome, so stop when no setup appears. Study the market before trading the first minutes of the session, and do not trade without a written plan (p.169).
- Reserve rule (pp.231-233): keep about 12 months of living costs before going full time. Never trade rent or bill money, and keep retirement accounts out of trading.
- Terminology (pp.59, 119-120): the book uses quantitative easing for central-bank FX intervention. QE normally means central-bank bond purchases to expand money supply.
- Commission (p.85): the FX per-trade commission is described as flat, but the examples scale with trade size. The glossary equates a basis point with a pip, which is not a general identity.
- Gold contract (p.17): the book states .999 fineness. COMEX gold futures are generally described with a 0.995 minimum. Verify before coding the contract spec.
- Metals (p.74): the book names e-mini gold and silver contracts. Current CME specs differ, so verify. Safe-haven partners include CHF and JPY (pp.76, 90-91), not only the commodity currencies.
- Commodity cycles (pp.63, 118-119): the book says commodities trend over multi-year cycles and can move independently of stocks, with no statistics. Futures margin is raised in volatile periods (p.89).
- Tax (not in the book): regulated futures, including many gold contracts, get blended 60/40 treatment, and the 30-day wash-sale rule applies to losses. The book's advice to sell losers to offset gains ignores wash sales. Verify with a tax adviser.
