# Borzykowski & Logue, "Day Trading For Canadians For Dummies" (3rd ed., 2026): research notes

Status: final. The book was read page by page from printed p.1 to p.358 (PDF pp.1-374). The index after p.358 is an alphabetical lookup with no content and was skipped. Page numbers below are printed book pages. Gold is barely covered; see section 10 for what that means for testing.

## 1. Book in one paragraph

A beginner's guide to day trading in Canada, written in a chatty "For Dummies" style. Day trading is defined as opening and closing positions within one session, with nothing held overnight (pp.8-10). The authors frame it as a near zero-sum activity in which most participants lose money, and they cite academic samples in which only a small minority of day traders profit after costs (p.18). Their advice is about process more than edge: a written business plan and trading plan, risk capital, stop and limit orders, fixed hours, a short list of markets, and emotional discipline. The later chapters cover stocks, ETFs, options, futures, forex, crypto, margin and shorting, money management (fixed fractional, fixed ratio, Kelly, Optimal F, Monte Carlo, martingale), technical analysis (trends, chart patterns, indicators, volume), program trading, backtesting, record keeping, and Canadian regulation and tax. The book contains only a handful of concrete intraday setups. Its useful content for this project is the money-management formulas, the trade-plan checklist, the expected-value arithmetic, and the evaluation advice.

## 2. Trading setups

The book describes setups qualitatively. Entries are usually given as a pattern or indicator condition. Stops and exits are often missing or only sketched. Each entry below marks what the book supplies and what is missing.

- **S1. Pivot-point bias (p.153).** Pivot = (high + low + close) / 3 from the prior session. The next session's price holding above the pivot is treated as support, below as resistance. For continuous markets such as forex the book uses the 4 p.m. Eastern close as the session end. Book gives no stop or target. Market: any liquid market; for gold, the prior COMEX session close must be defined in the code.
- **S2. Two-close breakout (p.156).** A breakout is price moving past and staying beyond support or resistance. The book warns that single-bar breakouts often fail and says to look for two or more. Book gives no stop or target. Volume is discussed only for pennants (p.158), not for breakouts.
- **S3. Moving-average crossover and convergence (pp.153-154).** Buy when price crosses above a simple moving average and sell when it crosses below. The 5-, 10-, 20- and 60-day averages are the book's examples. Convergence of the short averages is said to signal a possible trend change, and divergence to signal continuation. The book calls moving averages lagging. The bar-length mapping for 5-minute data is not stated and must be chosen by the coder.
- **S4. Momentum above or below 100 (p.156).** Momentum = (close today / close 10 periods ago) x 100. Above 100 is up. The book calls it a leading indicator. No stop or target given.
- **S5. Range trading (p.196).** Buy near the bottom of a trading range and sell near the top. It needs moderate volatility and fails when a trend starts. Stops sit outside the range; no numbers given.
- **S6. Opening-gap wait (pp.160-161).** A gap-up is read as bullish and a gap-down as bearish, but the book warns of gap-and-trap failures. It advises waiting at least 30 minutes after the open before trading an opening gap (p.161).
- **S7. 1-2-3-4 criterion (pp.171-172).** After three up closes, expect a down close on day four; the mirror rule applies to down closes. The book says to test it by simulation (Ch.14).
- **S8. Head and shoulders, pennants and flags (pp.158-159).** Pennants and flags appear mid-trend and usually show falling volume; rising volume suggests a reversal. Head and shoulders is bearish once the right shoulder breaks the neckline. Entries are qualitative only.
- **S9. Reversal after three down days (p.97).** The book says traders often buy after three down days in a short-selling context. No stop or target.
- **S10. Fibonacci 61.8% retracement buy (p.163).** The book reports the rule and calls it disputed.
- **S11. Program-trading sketch (pp.189-195).** Scan for the 5-day average crossing above the 50-day average, buy with 5% of capital, and exit at two consecutive downticks or at end of day. The sample code on pp.193-195 does not implement the downtick exit, has no costs, and uses daily AAPL bars. Treat it as a sketch only.
- **S12. Scalping and arbitrage (pp.201-210).** Scalping depends on very low trade costs and is described as dangerous with high-frequency traders present (p.202). Arbitrage examples (convertible, index, ETF, merger, option synthetics) need instruments and data a single-market gold trader does not have.
- **S13. Pairs trading (p.198).** Long the stronger of two related assets and short the weaker. Metals against interest-rate futures are cited as an example.

## 3. Risk management and position sizing

Formulas as the book gives them, with the page and a worked number where the book supplies one.

- **Expected value per trade (pp.108-109):** (share of losers x average loss) + (share of winners x average gain). Book example: 40% losers at -1% and 60% winners at +1.5% gives +0.5% per trade.
- **Expected value of a simple bet (p.30):** sum of probability x payoff. Book example: a $10 stake with an 80% chance of $11 and 20% chance of $0 has expected value $8.80, so it is a losing bet.
- **Probability of ruin (pp.109-110):** R = ((1 - A) / (1 + A))^C, where A = win% minus loss% (the "advantage") and C = number of units. Book example: A = 0.20 and C = 10 gives about 1.7%. The model assumes a loss takes the unit to zero and that trades are independent. Both assumptions are weak for intraday gold.
- **Units (p.112):** dividing capital into N parts means N full losses are needed to ruin the account. More units means longer survival.
- **Fixed fractional (pp.114-115):** N = f x (equity / |trade risk|), with f typically 2% to 10%. Book example: f = 10%, equity $20,000, risk per contract $3,500 gives 0.57, rounded up to 1 contract.
- **Fixed ratio (p.115, Ryan Jones):** N = 0.5 x (sqrt(1 + 8 x (P / delta)) + 1), where P = accumulated profit and delta = profit needed per extra unit. Book example: P = $10,000, delta = $3,500 gives 2.94 contracts.
- **Gann 10% rule (p.116; p.341):** risk no more than 10% of account value on any one trade.
- **Kelly (pp.116-117, p.342):** Kelly % = W - (1 - W) / R, where W = win rate and R = average win / average loss. Book example: W = 60%, R = 1.5 gives 33.3%. The book suggests half-Kelly when Kelly is large, around 20% or more. Kelly needs a long trade history before its inputs can be estimated well.
- **Optimal F (pp.118-119, p.342; Ralph Vince):** N = (F x equity / worst loss per unit) / price. Book example: $25,000 account, F = 0.30, worst loss 40%, price $25 gives 750 shares. The book warns that the answer depends on the past sample.
- **Martingale (p.117; p.343):** double the size after each loss. The book says it fails without infinite capital. Its own example runs $2,000 to $128,000 over six losses.
- **Monte Carlo (p.118; p.343):** reshuffle the trade sequence to see the range of outcomes. Many platforms offer it.
- **Pyramiding (pp.121-122):** add to a winner using paper profit as collateral. The book shows the arithmetic asymmetry of a 17% gain versus a 17% loss on the same position.
- **Stop and limit orders (pp.131-133, p.340):** stop orders sit dormant until a price is reached; trailing stops follow price; stop-limit orders carry a fill risk; OCO and OSO link orders. Brokers may charge for stop orders.
- **Walk-away money (pp.290-291):** three months of expenses in cash is the book's starting point; if trading capital is gone, use this money to stop rather than to keep trading.
- **Business cushion (p.39):** keep operating costs separate from trading capital and stop trading when the cushion runs out.
- **Profit-taking and withdrawals (p.123, p.339):** withdraw 5% or 10% of each quarter's profit.
- **Risk-capital rule (p.17):** trade only money you can lose; use stops and limits; close all positions each night.
- **Sample futures plan (pp.134-135):** two contracts, stop of three ticks each, a profit goal of five ticks, maximum loss of three ticks each, add contracts on momentum, and close everything at day end. The book's numbers: $62.50 profit per contract on five ticks and $37.50 risk per contract on three ticks, with $3,500 margin per contract. Maximum exposure of about 28% of the account, with no single contract above 7%.
- **Plan checklist (pp.126-135):** asset, trading window, direction, borrowing, dollar and percent size, profit goal, loss limit, and the scheduled news list with times.

The book's own warning: a 60%-win system with stops can still be abandoned under high leverage (pp.105-106). Lower leverage helps discipline more than any exit tweak.

## 4. Time of day, sessions and end of day

- Close all positions every night (pp.8-10, 17). The book treats this as a discipline that avoids overnight gap risk.
- Day traders should set fixed hours and a dedicated workspace (p.12, p.272). Trading from a commute is called a poor practice.
- Some markets trade nearly around the clock, while others trade only in market hours (p.43). Forex runs from Sunday evening to Friday afternoon (p.79); Asian currencies are most active in the Asian evening (p.272).
- Agricultural and some commodity markets trade only in market hours or in certain seasons (p.43).
- The morning checklist covers the news calendar, overnight events, market holidays and what other traders may be positioned for (p.128).
- Book's end-of-day rule in the futures plan: close all positions at session end, even when no target has hit (p.134).
- Many futures traders risk two ticks to make three and close at day end if neither level is hit (p.131).
- For gold, session boundaries and holiday closures are not stated and must come from the exchange specification.

## 5. News and reports

- Trading on material non-public information is illegal (p.34, p.302). The book says quick reaction to public news is a day-trader advantage (p.34).
- Scheduled releases (earnings, central-bank decisions, employment, housing starts) differ from unscheduled shocks (p.183). Markets halted in March 2020 after a shock.
- News trading is described as hard to automate and as needing a human to place the order (p.198).
- The book's rumour-then-news maxim (pp.140, 197) is not tested.
- Whenever a major announcement lands, exchanges review nearby trades for unusual activity (p.302). That is a surveillance effect, not a tradable edge.
- For a gold 5-minute model, scheduled macro releases can be used as an exclusion calendar, which the book's plan structure supports (p.126).

## 6. Gold, metals, energy and commodity futures

Commodity content is thin. The book covers commodities on pp.59-60 and in general passages on pp.43, 45 and 61-66.

- Day traders usually reach commodities through futures or commodity ETFs, not physical goods (p.60, p.27).
- Commodity prices feed into the broader economy and index moves (p.60).
- Commodity markets were first designed so producers could hedge output; speculation came later (pp.9-10).
- Corn is cited as a liquid agricultural market suitable for day trading (p.271, Table 15-1). Treasury bond futures, stock-index futures and forex are the other listed examples.
- ATR is described as commonly used in commodity markets (p.176).
- Tick values quoted in the book: S&P/TSX Composite mini (SCF) tick = $25 (5 index points x $5); CME E-mini S&P 500 tick = 0.25 points x $50 = $12.50; E-mini soybeans tick $1.25 (p.130). The book gives no gold tick value. Gold contract specifications must be checked from the exchange before any code uses them.
- Pip = smallest forex move, usually 0.0001 (p.130).
- Gold, silver, copper, crude oil and natural gas are not discussed individually anywhere in the book.

## 7. Indicators, chart patterns and settings

- **Bars and volume (pp.148-149):** OHLC bars with volume beneath. The book's view is that price shows what the market knows, and volume shows how many participate.
- **Trendlines and channels (pp.150-152):** draw support through lows and resistance through highs; trade within the channel until it breaks.
- **Trend phases (p.155):** accumulation, main phase, consolidation, retracement, distribution, reversal. The book warns that retracements can hurt traders who chase trends.
- **Momentum oscillator (p.171):** the gap between a moving average and the price line; the book calls positive readings overbought and negative readings oversold.
- **Tick (p.172):** count of stocks up on the last trade minus count down. Positive suggests buying pressure. Equity-specific.
- **TRIN (pp.172-173):** (advances / declines) / (advance volume / decline volume). Below 1.00 is bullish, above 1.00 bearish. Equity-specific.
- **Force index (p.173):** volume x (today's average - yesterday's average), as the book states it.
- **On-balance volume (p.174):** add volume on up closes, subtract on down closes, leave unchanged on equal closes.
- **Average true range (p.175-176):** TR = max(high - low, |high - previous close|, |low - previous close|); ATR = 14-period average of TR. Use for stop sizing.
- **Accumulation/distribution (p.178):** ((close - low) - (high - close)) / (high - low) x volume, accumulated.
- **Money-flow index (p.179):** MFI = 100 - 100 / (1 + money-flow ratio). Above 80 overbought, below 20 oversold, as the book states.
- **MACD and stochastics (p.221):** named as momentum tools; no settings given in the text read.
- **Gann angles (p.164):** 1x1 and 2x1 lines; a 50% retracement buy rule. The book notes Gann's astrology-based origins as a reason for doubt.
- **Fibonacci (pp.162-163):** the 61.8% level only.
- **Candlesticks (pp.163-164):** body from open to close; wicks show the high and low; colour on up or down days.
- **Pitchfork (p.161):** Andrews pitchfork drawn from three pivots.
- **VIX (pp.176-177):** a fear gauge, with a Canadian equivalent on TSX 60 index options.
- **Beta (p.176) and standard deviation (pp.31-32, 44):** sigma = sqrt((1/N) x sum (x_i - mean)^2).
- **Short-interest data (pp.179-180):** CIRO publishes twice a month. The book says the figures are too stale for day trading.
- **Settings:** the book gives moving-average lengths in days (5, 10, 20, 60) and no intraday settings.

## 8. Backtesting and evaluation

- Backtest with historical prices before risking money, and paper-trade afterwards (pp.33, 195, 246-249). The book makes the familiar point that flawed inputs produce flawed results (p.195).
- Systems tend to be chosen on a few early wins, and the first big win is often luck (p.12).
- Evidence cited: a Taiwan study of 1995-1999 found about 20% of day traders made money in a six-month period after costs (p.18). A UK study of 95,000 retail FX investors found that traders who had a bad day traded less or stopped (p.19). The book cites roughly 80% of day traders washing out in their first year (pp.333, 350).
- Over-optimisation: the book defines curve-fitting as a model carrying unnecessary variables (p.247).
- Test across market regimes: inflation, growth, rate changes, volatility shifts, and changes in how a security trades (p.248).
- Hypotheses must be specific enough for a computer to run them (p.246).
- Simulation cannot model slippage or market impact in thin markets (p.249). Costs must be added in the backtest.
- Hypothetical performance can be data-mined (p.243).
- Performance measures (pp.256-264): simple return; CAGR = (end/start)^(1/N) - 1; modified Dietz; time-weighted return; dollar-weighted return (IRR); batting average (win/loss %); standard deviation of returns.
- Reported third-party returns are often unreliable (p.265). Judge your own results against your risk and time.
- Book's advice on trade frequency (p.337): fewer trades can leave more profit after commissions. This is a claim to test, not a rule.

## 9. Psychology and discipline (brief)

- Four emotions are called the main enemies: doubt, fear, greed and hope (pp.10, 284).
- Fear makes traders limit themselves and stop following a system that has worked for them before (p.285).
- Greed causes traders to abandon the plan and hold losers (pp.285-286). Set a need-to-make number and a want-to-make number (p.286).
- Anger: close positions and step away (p.286).
- Boredom and overtrading: block distracting sites during trading hours (pp.287-288, 337).
- Switching systems after each losing run stops a trader from ever getting a full cycle of results (p.337).
- Sticking with losing trades is a common mistake; stops are the book's remedy (p.338).
- Support: a counsellor, a coach or a trading group (pp.289-290).
- Trade small after a losing stretch to rebuild confidence (p.291).

## 10. TESTABLE SPECS FOR GOLD 5m

Warning first. The book has no gold-specific rules and no intraday entry rule with a stop, a target and costs. Every spec below is a hypothesis from the book, untested. Where a spec needs a number the book does not give (stops, windows, volume thresholds), the number is our addition and is labelled as such. Each spec must go through the lab with costs, a time-ordered 70/30 split, at least 100 trades per half, and the `lab/audit.py` robustness checks before it counts as evidence.

**H1. Pivot bias, long or short (S1, p.153). Hypothesis from book, untested.**
- Market and timeframe: gold futures, 5-minute bars, session defined by the exchange.
- Daily pivot P = (prior session high + low + close) / 3.
- Filter: no trade in the first 30 minutes after the open (p.161 wait rule, our extension to the open). Longs only when price closes above P on two consecutive 5-minute bars; shorts only below P on two closes.
- Stop (our addition): 1.0 x ATR(14) on 5-minute bars beyond the entry bar.
- Target (our addition): 2R. Flat at session end.

**H2. Two-close breakout with volume confirmation (S2, p.156). Hypothesis from book, untested.**
- Range = highest high and lowest low of the prior 20 five-minute bars (our length; the book gives none).
- Entry: two consecutive closes beyond the range boundary.
- Volume filter (our addition, not in the book): the average volume of the two breakout bars is above the 20-bar average.
- Stop: opposite boundary of the range. Target: 2R. Flat at session end.

**H3. Opening-gap continuation after a 30-minute wait (S6, pp.160-161). Hypothesis from book, untested.**
- Gap = session open minus prior session close, in ATR units.
- No entry before 30 minutes after the open.
- Long if the gap is up and price holds above the gap open for two 5-minute closes; mirror for down gaps. Also test the opposite (fade) version as a separate hypothesis.
- Stop: the gap open. Exit: 2R or session end.

**H4. Moving-average convergence trend entry (S3, pp.153-154). Hypothesis from book, untested.**
- Use 5, 10 and 20 bar simple moving averages on 5-minute closes (the book's 5/10/20 mapped to bars; mapping is our assumption, test 5/10/20 bars and 5/10/20 hours).
- Convergence = the three averages lie within 0.5 x ATR(14) of one another.
- Entry: after convergence, the fast average crosses above the slow average and the close is above all three.
- Stop: the 20-bar average minus 1.0 x ATR. Exit: the fast average crosses back below the slow average, or session end.

**H5. Momentum 100 cross on hourly bars (S4, p.156). Hypothesis from book, untested.**
- Momentum = close / close 10 bars earlier x 100, on 1-hour bars.
- Long when momentum crosses above 100 and the close is above the prior bar's high; short mirror.
- Stop: the 10-bar low (long). Exit: momentum crosses back through 100, or session end.
- Test the same rule on 5-minute bars as a separate hypothesis.

**H6. Three-bar exhaustion reversal (S7, pp.171-172). Hypothesis from book, untested.**
- Hourly bars. After three consecutive higher closes, short at the next bar's open; after three lower closes, long.
- Stop: 1.0 x ATR(14) beyond the high (short) or low (long) of the reversal bar. Target: 1.5R. Flat at session end.
- Filter: skip when the ATR is in the top quartile of its 60-day history (the book's caution that well-known patterns may have lost their edge, p.165, is the reason for testing this filter).

**H7. Range fade when volatility is low (S5, p.196). Hypothesis from book, untested.**
- Range = prior 1-hour high and low. Gate: ATR(14, 5-minute) below its 20-day median, so volatility is moderate rather than absent or extreme.
- Entry: long within 10% of the range low, short within 10% of the high, after a rejection bar.
- Stop: 0.2 x range beyond the boundary. Target: range midpoint. Disable the rule after two closes outside the range.

**H8. Expected-value gate on signal families (pp.108-109, Monte Carlo p.118). Hypothesis from book, untested.**
- For each family above, use only trades out of sample: a family enters trading only if its trailing 100-trade expected value after costs is positive, as (losers share x average loss) + (winners share x average gain).
- Compare with an ungated version on the same data. This is a filter test, not a new setup.

**H9. Sizing test: fixed fraction against half-Kelly (pp.114-117). Hypothesis from book, untested.**
- Same signals, three sizings: fixed fraction f = 0.5%, 1% and 2% of equity; and half of Kelly computed from the training half only.
- Kelly = W - (1 - W) / R using only the training-half trade statistics; never from the full sample.
- Report drawdown, ruin probability from the book's formula, and the Monte Carlo 95th-percentile drawdown.

**H10. Two-tick stop, three-tick target scalp (pp.131, 134-135). Hypothesis from book, untested.**
- Gold futures only, 5-minute bars. The book's tick numbers are for stock-index futures; gold tick size and value must come from the exchange specification before coding.
- Enter on a momentum confirmation in the trade direction; stop two ticks, target three ticks, flat at session end.
- Expect costs to dominate at this size. Run it only with realistic costs from `app/src/engine/costs.ts`.

Specs H1-H7 are the candidates the book itself describes most concretely. H8 and H9 are sizing and filtering tests from the book's formulas. H10 is a scalping variant the book describes only in outline and is likely to fail on costs.

## 11. Warnings: stale, untestable or contradicted claims

- Several claims are untestable as written: the view that the market is always right (p.37), the view that volume reveals where prices are heading (p.43), and the trend-following slogan (p.139). The book's maxims also conflict with each other. Its own warning is the one direct quote in this file: "pigs get fat, hogs get slaughtered" (p.141), set against the advice to let winners run. Treat maxims as hypotheses at best.
- Gold-specific coverage is essentially absent. Commodity content (pp.59-60) is general.
- The book's success figures come from older academic samples (1995-2008) and are context only.
- The book warns that its own Canadian regulatory information may be obsolete (p.296). Chapters 16-18 (regulation, accounts, tax) are dated and should not be used for modelling. Summary of Ch. 17-18: registered accounts (RRSP, TFSA, RRIF) limit margin, shorting and naked options, while non-registered accounts allow them. Day-trading income is taxed as business income, and the superficial-loss rule (30 days before to 30 days after) applies to repurchases. Contribution limits and tax brackets are year-specific.
- Program-trading code on pp.193-195 is incomplete: it omits the downtick exit and has no costs.
- The 1-2-3-4 criterion, Fibonacci 61.8% rule, head-and-shoulders and Gann rules are presented without tests or sample sizes.
- The probability-of-ruin model assumes a loss takes the whole unit and that trades are independent. Neither holds reliably for intraday gold.
- Kelly, Optimal F and martingale are presented as tools without warnings about estimation error from small samples. Use only out-of-sample estimates.
- Crypto, forex leverage and bond claims are dated. The book's forex leverage figure of 50:1 is a common maximum for Canadian forex brokers, per the book; it is not a current rule.
- The book's Canadian margin rules (70% lending, $2,000 or 50% initial, 25% maintenance) are regulator-specific and should be checked against current CIRO rules before use.
