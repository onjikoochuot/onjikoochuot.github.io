# Joe Duarte, Day Trading 101 (2nd edition, 2024): knowledge base for the gold 5m research

Source: Joe Duarte, MD, Day Trading 101, 2nd edition (Adams Media, 2024; first edition 2018). Read in full from the epub. Chapter references: Ch1 Markets and Trading, Ch2 Creating a Trading Plan, Ch3 The Cost of Trading, Ch4 Getting Started, Ch5 Handling Risk, Ch6 Trade Setups and Information, Ch7 Analyzing the Market, Ch8 Advanced Day Trading, Ch9 Managing Your Accounts and Profits.

## 1. The book in one paragraph

A beginner-oriented primer that treats day trading as a small business run from cash. Duarte defines it as starting each session in 100% cash, trading within one session, and returning to cash at the close. He covers market structure (market makers, bid/ask, primary and secondary markets, hedge funds, CTAs, HFTs), the products (stocks, ETFs and leveraged ETFs, futures, FX, crypto, gold, commodities), and then long stretches of mostly qualitative advice: write a plan for each trade, set stops and targets at entry, practise in a demo account, size positions by a percentage rule, stay out of news releases, and watch sentiment. Analysis runs fundamentals first, charts second, with a list of indicators and seasonal notes. Almost none of it is a precise, testable rule. The concrete numbers are mostly position sizing and cost arithmetic. The second edition added AI tools, single-stock leveraged ETFs and crypto products, which date parts of it.

## 2. Concrete trading setups in the book

The book has no setup with a precise intraday entry trigger, bar timeframe and exit rule. Its setups are news- or sentiment-driven. The list below gives the logic in brief so the lab can decide what to codify.

- **Risk-on / risk-off day (Ch2, Ch4, Ch8).** Risk-off means major indexes down more than 1% with negative headlines; risk-on is the mirror image. Go long safe-haven assets (gold, yen, Swiss franc) on risk-off days and long risk-sensitive assets on risk-on days. Hedge a long position with a short in a safe currency, or the reverse. No exact trigger, timeframe or exit.
- **Overnight FX and index trades (Ch8).** Read the Asian session (opens about 7:00 p.m. Eastern) and the European session. If risk sentiment has run up for several sessions and the Nikkei and Hang Seng turn down, short risk-sensitive pairs (AUD/JPY, EUR/SEK, USD/SEK) and buy gold or short the S&P. Entries are pre-set limit orders; stops and targets sit within 0.5% to 1%, the typical overnight FX move the book cites.
- **Momentum / hot market (Ch4).** Enter a running market before a bubble collapses, but keep every trade inside one session, with no overnight holds. Do not buy dips in a correcting sector, and do not trade a collapsing one.
- **Extreme-sentiment contrarian (Ch8).** Euphoria (everyone talking about the market) marks tops; panic marks bottoms. Hedge or short at euphoria; build staggered positions at panic. The book's example is a March 2023 bank-failure sell-off that rebounded within days.
- **Volume-cluster support with a moving average (Ch7).** The 50-day moving average defines trend. Volume-by-price clusters that coincide with it are stronger support or resistance. No bar counts or thresholds are given.
- **Breakout with volume and a retest (Ch7).** A break above resistance on above-average volume signals a new trend. Price often retests the broken level. OBV should rise on the break. Stop below the breakout level, not defined precisely.
- **Pyramid entries and exits in thirds (Ch4, Ch8).** Split the planned size into three parts. Enter the first at the signal and the rest at later favourable prices, which need not be lower. Close in thirds at successive profit points. In a panic, use four to six smaller entries over about a week.
- **Squat trades (Ch8).** Minutes to ten minutes. Commit more margin to one or two trades with tight stop and target. Total margin for these no more than one-third of the account. Exit at once if the trade does not move.
- **Scalping (Ch8).** Average trade under ten minutes; three to five positions open; each risking 5% or less of buying power; no more than 33% of buying power in use at any time. A five-minute chart for context, then 15- or 30-second charts for execution.
- **Carry trades (Ch8).** Buy the higher-yielding currency against the lower-yielding one and collect the rate differential daily. Hold days to a month. Add on dips at three to five levels; sell in three equal parts.
- **Preset profit points (Ch5, Ch8).** Set stop and take-profit at entry. Example: buy at $400, stop 4% below, target 6% above (1.5:1 reward-to-risk). The book's casino-style idea is to run many such trades so the average plays out.
- **Moving stops (Ch5, Ch8).** Keep the stop a fixed distance behind price and raise it only. Example: stop $2.50 behind; a move to $18.75 lifts the stop to $16.25. Not tested against volatility-scaled stops.
- **Limit-order entries (Ch8).** Buy-limit at a level chosen in advance, with a good-till date, paired with a sell order at the target.

## 3. Risk management and position sizing (all book numbers)

- **Cash-account mindset (Ch5).** Default is 100% cash. Each trade should add to the interest earned on idle cash. Example: 2.5% on $50,000 is $1,250 a year, about $6.25 per session.
- **2% rule (Ch5, Ch8).** Stop placed so the maximum loss is no more than 2% of total account equity. Worked example: $10,000 account, 100 shares at $10 ($1,000 position), stop at $8, maximum loss $200. Allowed loss divided by shares gives the stop distance. The owner's default is 0.5% per trade, which is tighter.
- **Position-size cap (Ch5).** No single position above 20% of trading value; 15% to 10% for more diversification.
- **Sector bundling (Ch5).** Treat all positions in one industry, or one market type, as a single position for limit purposes.
- **Open-position count (Ch4, Ch8).** Beginners: one to three positions. Later: more, but scalping examples keep five or six at most.
- **Margin (Ch6).** Stocks: roughly 50% of account value in volatile names, with regulators setting the ceiling. FX: 10:1 to 500:1 depending on broker and region. Futures: up to 50:1 margin with about $2,500 minimum per account. These figures are from the book; verify current exchange and broker margin before relying on any of them.
- **Margin calls (Ch6).** Brokers may demand cash or liquidate when equity falls below the minimum. Keep a cushion; avoid overnight holds at high leverage.
- **Stops are triggers, not guarantees (Ch5, Ch6).** The book's Swiss franc example (section 11) shows stops failing to fill in a gap.
- **Plan at entry (Ch5).** Write entry, expected holding time, stop and target before the order.
- **Holding-time annualisation (Ch9).** Duarte multiplies a per-trade return by holding periods to show intraday returns look large when annualised. This is a comparison device that ignores compounding and costs.
- **Hedge position (Ch2, Ch8).** Hold an offsetting position: a long gold future against a short S&P future, or a 10% alternative-fund buffer.
- **Business ledger (Ch9).** Record deposits, withdrawals, and each session's gains and losses. Treat a loss as a withdrawal the account must earn back.

## 4. Time of day, sessions, end-of-day

- **US cash session (Ch1).** Regular hours 9:30 a.m. to 4:00 p.m. Eastern; pre-market 4:00 to 9:30 a.m.; after-hours 4:00 to 8:00 p.m. No rules are given per window.
- **Futures and commodity hours (Ch4).** Given for CBOT, COMEX and NYMEX products. These are dated and must be checked against the current exchange calendar. The book notes that futures are generally open in the morning and close early afternoon.
- **FX (Ch4).** Roughly 24 hours from Sunday afternoon to Friday afternoon US time. Asian news about 7:00 p.m. to 1:00 a.m. Eastern; European news about 1:00 to 6:00 a.m. Eastern.
- **Flat at the close (Ch1, Ch8).** Stock day trading requires all positions closed by the session end. Overnight or carry trades are allowed but carry more risk with hold time. Hot markets: no overnight holds.
- **Closing-auction fills (Ch8).** Orders placed in the last seconds may not fill, so closing everything at the bell can leave positions open.
- **Morning review (Ch2).** Use the early-morning news review to decide whether to trade at all. A day off is suggested when overnight markets are in disarray or a major central-bank decision is due.
- **Trade count (Ch9).** The book argues that a few well-planned trades beat many. Professionals, it says, would pass on about a quarter of the trades they take.
- **Scalp time-in-trade (Ch8).** The stated limit for ultra-short trades is around five to ten minutes.

## 5. News, economic reports, and how to trade or avoid them

- **Know the calendar (Ch2).** Check central-bank speeches, employment and inflation releases, the weekly EIA oil report and mortgage data. The book's example week has a New York Fed inflation-expectations release on Monday, EIA and mortgage data on Wednesday and US CPI on Thursday.
- **Consensus estimates (Ch4).** Markets react to the gap between the actual figure and the consensus forecast. An in-line number often moves little.
- **Avoid news days (Ch4).** Capital preservation comes first. Stay out of the affected sector before a release and trade after it.
- **Central-bank interventions (Ch1, Ch8).** Rare and violent. The book's example is a Swiss franc peg removal that moved EUR/CHF from 1.10 to 0.98 in seconds and stopped out many positions. Keep size small around such events.
- **Earnings seasons (Ch7).** Roughly January, April, July and October. A miss by one company can pull down a whole sector. No avoidance rule is given.
- **Market chatter (Ch4).** Short news reports and wire alerts show what others are watching. Use them as intelligence, not as signals.
- **Broker and advisory reports (Ch4, Ch6).** Check the source and its track record. Research is also a sales tool.
- **Unannounced events (Ch8).** If an unannounced event hits during a test, void the test. For a strategy, check whether a setup's edge depends on quiet news flow.

## 6. Gold, metals, energy, and commodity futures specifics

**Gold**

- Gold is both a commodity and a currency (Ch4). Its supply is inelastic, so it tends to rise when more money is chasing a fixed stock. The book says central-bank buying and selling has weakened this link.
- Gold is a safe haven and tends to rise in risk-off markets and panics (Ch8). The book suggests treating it as a trade for bad markets rather than a short.
- **Seasonality (Ch4, Ch8).** Physical buying rises in autumn (the Indian wedding season) and before Chinese New Year. The book says gold tends to rise from early fall into spring, with a possible target of late December to late January. No statistics or sample years are given.
- Commodity currencies (AUD, CAD, NZD) are suggested as long-gold confirmation, since Australia and Canada produce gold. Untested.
- **Contracts (Ch4).** Gold futures and ETFs are the main vehicles. ETFs have low margin; futures need a larger account. A 100-ounce gold future's bid/ask spread can be as little as $10. The book gives no gold session hours.

**Silver, copper, platinum**

- Industrial metals rise with building and manufacturing booms (Ch4, Ch7). The book lists COMEX copper (25,000 lb), COMEX silver (5,000 oz) and NYMEX platinum (50 oz) contracts. Verify specs and hours.

**Crude oil and products**

- Light sweet crude: 1,000-barrel contract, with an e-mini at 500 barrels (Ch2, Ch4). Drivers: supply, Middle East events, rates, US fuel demand. Gasoline peaks in summer driving months; heating oil and natural gas in winter.
- Duarte's seasonal rule: energy in autumn for winter heating demand; gasoline and crude in spring into summer (Ch4). Accumulating energy into mid-December is one of his examples (Ch8).
- He notes that electric-vehicle adoption and renewable generation have weakened the oil and gas demand story (Ch6). A warning, not a rule.

**Natural gas**

- Winter heating demand; hard to source and move. The book suggests accumulating on warm autumn days when heating-oil and gas prices dip, with a selling target into winter (Ch8).

**Grains and softs**

- Corn, soybeans, sugar, cocoa and orange juice follow weather, growing seasons and trade contracts more than macro news (Ch4, Ch7). The book advises beginners to avoid them.

**General commodity themes (Ch4, Ch7)**

- Commodities can trend for years and often move independently of equities. Low interest rates and expanding money supply support prices over time (Ch7).

## 7. Indicators and patterns with settings

Where the book gives no period, that is stated.

- **50-day moving average (Ch7).** Rising means up trend; a sustained break below means reversal. The book does not describe an intraday version.
- **On-balance volume (OBV) (Ch7).** Rising line means buyers are coming in. Use as a breakout check.
- **Accumulation/distribution indicator (ADI) (Ch7).** A fall suggests short sellers are active. A rise before OBV rises is an early reversal warning.
- **Volume by price (VBP) (Ch7).** Horizontal bars show where volume traded. Clusters matter more; a cluster that lines up with a moving average gains weight.
- **Support and resistance (Ch7).** Draw the average bottom and top of a range. Heavy volume at the level makes a break more meaningful.
- **RSI (Ch7).** Above 70 often precedes a pause or fall; 30 or below often precedes a bottom. Period not stated (14 is convention, not in the book).
- **Relative strength rating (Ch7).** 80 and above is exceptional (Investor's Business Daily measure).
- **VIX (Ch7).** Normal range 15 to 25; near 80 at the 2008–2009 peak of stress; roughly 12 to 18 during the 2023–2024 rally. Use as a regime label, not a trigger.
- **CBOE put/call ratio (Ch1).** Heavy put buying can mark a bottom, when most investors are hedging.
- **NYSE Advance-Decline line (NYAD) (Ch7).** Rising: more stocks advancing. Falling: stand aside or short.
- **Chicago Fed NFCI (Ch7).** Downtrend means easier financial conditions and usually higher stocks.
- **Money-supply indicator (Ch7).** Start at 100, add the percent change in M2, subtract the percent change in CPI. Below 100 flat equities; above 100 usually positive.
- **EPS over 90-day T-bill yield (Ch7).** Above 1.19 suggests buying equities; below 0.91 suggests selling.
- **CNN Fear and Greed Index (Ch8).** Below 50 fear rising; below 25 extreme fear; above 60 greed rising; above 70 extreme greed. Extremes often came near major turns. An equity-market gauge.
- **Candlestick charts (Ch4, Ch7).** Open, high, low, close per period. Patterns are optional.
- **Timeframes (Ch5, Ch7, Ch8).** Weekly for long-term view; hourly and 10-minute for day trading; 15-minute and daily for context; 15-, 30-second and one-minute for scalps.

## 8. Automated and algorithmic trading advice from the book

- Algorithmic programs (CTAs, HFTs) follow if-then logic keyed to price levels and economic releases (Ch1). Their footprints show on charts.
- For a retail trader, limit orders at a pre-set price, with pre-set stop and target, are the recommended automation (Ch8). Set a good-till date on pending orders.
- Fully automatic FX robots are discouraged. Use them to suggest trades and learn chart reading; the trader decides what and when (Ch8).
- Automation does not remove oversight. Experts check the machine's logic on every trade (Ch9).
- Signal subscriptions that promise to say what to trade should be treated with suspicion (Ch8).
- Pre-programmed orders should be checked each morning for fills (Ch8).
- Costs: about $5 per stock trade each way is typical; FX costs are pips paid at entry. Build costs into every expected return (Ch3, Ch9).
- Practise every automated and manual setup in a demo account that stays open for the life of the live one (Ch4). Some demo accounts expire monthly.

## 9. Psychology and discipline (brief)

- Run it as a business: fixed hours, written plan, a start-and-end routine, and a review of each trade.
- Plan each trade before entry. Do not move stops or add to a losing trade mid-test.
- Cut losses fast; let winners run only to target or trailing stop.
- Stop after a profitable day or once the daily target is reached.
- Trade only with money set aside for trading, never money needed for living costs.
- Sit on your hands when no setup exists (Ch8).
- Be wary of euphoria and of talk that says the old rules no longer apply; these often mark turning points.
- Exercise and time away from the screen are part of the method.
- Keep a strategy notebook: date, season, market levels, source of the idea, result.

## 10. TESTABLE SPECS FOR GOLD 5m

Every spec below is a hypothesis from the book, untested. Parameters marked "(my choice)" are not in the book and must be set by the lab. Every spec must clear the lab gate: positive after realistic costs (`app/src/engine/costs.ts`) on both the older 70% and newer 30% of time-ordered data, at least 100 trades in each half, t of at least 2, and robust under `lab/audit.py`. Data: 5-minute bars for the gold front-month future or a gold ETF; daily bars for the 50-day SMA. ATR(14) on 5m, OBV and volume averages use closed bars only.

The owner's current approval rule (`testedEdge()` in `app/src/engine/analyze.ts`) is daily, buy-only, and does not cover 5m gold. Every spec here is new and must be tested separately.

**H1. Breakout with volume and OBV confirmation, then retest.** HYPOTHESIS FROM BOOK, UNTESTED.
- Range: highest high and lowest low of prior 24 bars (2 hours, my choice).
- Breakout bar: 5m close above range high; volume at least 1.5 times its 20-bar average (my choice); OBV at a 20-bar high.
- Entry: buy-limit at range high on the first retest within 12 bars (bar low within 0.1 ATR of range high, closing above it).
- Stop: retest low minus 0.1 ATR (buffer my choice). Skip if stop distance is under 1.5 ATR (owner's stock-rule floor, applied as my choice).
- Target: 2R. Whole position exits at target or on trailing stop (owner decision; no partial exit at target 1).
- Filter: close above the daily 50-SMA. Flat before session end.

**H2. Risk-off gold hedge on an index sell-off.** HYPOTHESIS FROM BOOK, UNTESTED. Book's risk-off test: indexes down more than 1%.
- Trigger: S&P e-mini down at least 1.0% from prior session close at any bar before 11:00 Eastern (cut-off my choice).
- Entry: buy gold on the first 5m close above the 20-bar high after the trigger, within 2 hours (my choice).
- Stop: entry minus 1.5 ATR. Target: 2R. Time stop: 4 hours. Flat at session end.
- Control: same entry rule on non-trigger days, to separate the hedge effect from gold's general drift.

**H3. Seasonal gate on gold long setups.** HYPOTHESIS FROM BOOK, UNTESTED.
- Overlay on H1 and H2: long gold entries only from the first trading day of September through the last trading day of May. Block June to August.
- Test with and without the gate, on both halves. Watch sample size; a narrow window may leave too few trades.

**H4. Time-stop overlay for quick trades.** HYPOTHESIS FROM BOOK, UNTESTED.
- Applied to any spec above: if after 6 bars (30 minutes, my choice) the trade has not reached +0.5R, exit at the next bar's open.
- Compare expectancy and trade count with and without, on both halves.

**H5. Pyramid entries in thirds.** HYPOTHESIS FROM BOOK, UNTESTED. The book is qualitative; the operational rule is my choice.
- Total size set by the risk rule. Clip 1 (one-third) at trigger. Clip 2 at the first 5m close at least 0.5 ATR below clip 1's price but above stop. Clip 3 at the next such pullback.
- Exit: whole position at target or trailing stop, per owner rule. The book's thirds-out exit is not used, because the owner decided against it.
- Charge costs for every clip; test whether averaged entry improves net of costs.

**H6. Fixed-distance trailing stop.** HYPOTHESIS FROM BOOK, UNTESTED.
- Trail = highest 5m close since entry minus a fixed distance of 1.0 ATR set at entry (my choice). Only moves up.
- Compare with the owner's existing trailing method (`SPLIT_AT_T1` path in viko-auto and viko-paper) on identical entries. The book does not say fixed distance beats volatility scaling.

**H7. Volume-by-price cluster confluent with daily 50-SMA.** HYPOTHESIS FROM BOOK, UNTESTED. Weakest of the set; no thresholds in the book.
- Levels: volume-by-price bins over prior 5 sessions of 5m bars (my choice); clusters are bins in the top 20% of volume.
- Confirmed if the cluster centre is within 0.25 ATR of the daily 50-SMA.
- Entry: price pulls back into a confirmed cluster from above, then 5m close above cluster top on above-average volume.
- Stop: cluster bottom minus 0.25 ATR. Target: 2R. Flat at session end.

**H8. Random-entry null control (the book's casino exercise).** BENCHMARK, NOT A STRATEGY. HYPOTHESIS FROM BOOK, UNTESTED.
- Each session's first bar: enter long or short by coin flip. Stop 1 ATR (my choice; the book uses 4% of price). Target 1.5 times the stop.
- Purpose: every spec above must beat this null after costs, on both halves.
- Caution: the book says random entries average 2% per trade. On its own numbers (+6%, -4%, equal odds) the average is (6 - 4) / 2 = 1%. Recheck in code before using any figure from that example.

Priority: H8 first, as the control. Then H1 and H2, which rest on clearer mechanisms (breakout confirmed by volume; gold's safe-haven response to equity stress). H3 and H4 are cheap overlays to test on top.

## 11. Warnings: stale, untestable, or contradicted claims

**Stale or dated**
- Edition dates 2018 and 2024. Many examples come from 2008, 2010, 2020 and 2023. Do not use their numbers as current parameters.
- Crypto content (Bitcoin and Ethereum ETFs, satoshi trading, the FTX case) and AI-trading platforms are dated and product-specific.
- Commodity-hours table and futures hour descriptions are old. Verify with the exchange before any session filter.
- The Credit Suisse index link and the Goldman Sachs ETF example are out of date.
- Futures margin (the book cites up to 50:1) and stock margin percentages are not current exchange or broker figures.
- The tax treatment (day-trading gains as ordinary income) is US-specific and not tax advice. Verify.

**Untestable as written**
- Statements such as trade what you like, trade what is hot, know when the crowd is all in, do the opposite of what you feel, and treat talk that the old rules no longer apply as an alarm. None has a defined trigger.
- Fear and Greed thresholds belong to the equity market and have no defined link to a gold 5m bar. Test only with a measurable hypothesis.
- Seasonal claims (gold; equities bullish in November and December and weak in September and October; energy) have no sample years, counts or dispersion. Test before use.
- Risk-on and risk-off are defined by feel, except the 1% index threshold.
- Market-maker and hedge-fund behaviour is narrative, not measured.

**Contradicted or arithmetically wrong**
- Random-entry average of 2% per trade (Ch8): on the book's own figures it is 1%. Arithmetic error.
- Annualisation examples (Ch9) multiply one trade's return by periods per year. This overstates what a strategy earns because it ignores compounding limits, costs and drawdowns.
- Stops are presented as capping loss at the set percentage. The Swiss franc example shows a gap through the stop producing a 40% loss of account value. Stops are triggers. The lab must model gap fills and slippage.
- Pyramid entries and exits are presented as lowering risk, with no evidence given. Test it.
- Gold is said to rise when money supply rises, while the book also says central-bank activity weakens that link. Treat as hypothesis.
- Partial exits at successive profit points (Ch8) conflict with the owner's decision: nothing closes at target 1; whole position exits at target 2 or on the trailing stop.
- Leveraged and bear ETFs are presented as a simple way to profit from falls. The book does not mention daily rebalancing, which makes multi-day holds of leveraged products diverge from a simple multiple of the index. Verify before use.
- Pattern-day-trader rules for US margin accounts (a minimum-equity requirement for frequent day trading) are not mentioned. Verify current FINRA rules before any 5m strategy runs on a small margin account.

**Not in the book, but the lab must cover it**
- Costs: the book has no per-trade cost model for futures or gold. Use `app/src/engine/costs.ts`.
- Event calendar: H2 and any news blackout need a dated source for US releases. The Alpha Vantage connector is not enough for this (CLAUDE.md, data connectors).
- Contract rolls: front-month gold roll dates must be handled to avoid false breakouts.

## Additions from a full read of the book (Dec 12 2026)

- Stock example (Ch.1): 15 trades at $15 net is $225, or 22.5% of $1,000 a month. The book's 250%-a-year and $2,500-by-year-end figures match neither simple nor compounded maths. Adding $225 a month to $1,000 gives about $3,700.
- Margin example (Ch.6): the book says 50% margin and then says the buyer pays two-thirds down. $660 per $1,000 of stock implies about 34% margin.
- Index futures (Ch.1): the book says a contract trades at the index level in dollars. The S&P 500 e-mini is priced at $50 per index point, so the book is off by a factor of 50.
- Two-percent rule (Ch.5, Ch.6): 50 losses reach zero only if each 2% is of starting capital. If it is of current equity, the balance never reaches zero. The book does not say which it means.
- FX sizing example (Ch.8): the stated formula gives about $55,556, not $11,088.90, and the allocations add to more than the account. Do not reproduce it.
- Pip (Ch.3): the book defines a pip as a basis-point commission. For most pairs the standard pip is a 0.0001 price move.
- Swiss franc event (Ch.1, Ch.9): the EUR/CHF levels given (1.10 to 0.98) do not match the widely reported move from the 1.20 floor removed in January 2015. Treat it as an anecdote and model gap slippage separately.
- Accumulation/distribution (Ch.7): described as a short-seller measure. It is a money-flow measure, so the book's reading of it is wrong.
- Tax (Ch.1, Ch.9): the book omits the 30-day wash-sale rule, which breaks its advice to sell losers to offset gains. Regulated futures get blended 60/40 treatment (Section 1256), which is not mentioned. Verify with a tax adviser.
- Margin rules: the book's margin figures do not match current US stock initial margin (50%) or current US retail FX caps on major pairs. Its claim that $1,000 is enough for stock day trading conflicts with the $25,000 pattern day trader rule.
- Cash interest (Ch.5): $50,000 at 2.5% is $1,250 a year, or $6.25 per session only over about 200 sessions. The book assumes this silently.
- Spot gold volume: the book's volume advice assumes futures. Spot gold has no central volume, so futures volume is the usable proxy.
- Demo sequencing (Ch.8): the book suggests equities or ETFs first, leveraged ETFs after about 3 months, and FX or futures later. It also says to switch markets every 2 to 3 months rather than raise leverage after a flat spell.
- Spec D1 (new, opening range): range from 08:00 to 08:30 ET. Entries 08:30 to 11:30 ET on a close beyond the range. Stop at the opposite side or 1.0 ATR, target 1R or 2R, flat at 11:30 ET.
- Spec D2 (new, prior-day high/low): break of the prior day's high or low on a bar with volume at least 1.5 times its 20-bar average. Stop 0.75 or 1.0 ATR, target 1.5R or 2R, time stop 12:00 ET. Optional 6-bar retest variant.
- Spec D3 (new, RSI fade in a flat range): RSI(14) crosses back inside 70/30 (or 80/20). Flat range means the 1-hour ATR is below 0.8 or 1.0 times its 20-day average. Stop 1.0 ATR beyond the extreme, target 0.5 ATR to the midline or 1R, time stop 45 minutes.
- Spec D4 (new, news blackout): no entries from 5 minutes before to 15 or 30 minutes after CPI, NFP, the 14:00 ET FOMC decision, PCE and ISM releases. Needs a dated calendar. Run D1 and D2 with and without it.
