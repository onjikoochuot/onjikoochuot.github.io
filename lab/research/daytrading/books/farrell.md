# Farrell, "Day Trade Online" (2nd ed., Wiley 2009): research notes for gold intraday

Source: Christopher A. Farrell, *Day Trade Online*, 2nd edition (Wiley, 2009). All page numbers below are the printed book pages. Read in full, 210 PDF pages. Paraphrased throughout.

## 1. Book in one paragraph

A former Wall Street trader (Gruntal & Co., NYSE floor) argues that intraday stock trading is a zero-sum contest with a structural "house edge" built into the bid-ask spread and the NYSE specialist system. The book's thesis is that a retail day trader can earn that edge by acting as a limit-order "middleman": buying on the bid, selling on the offer, and trading alongside the specialist (the designated NYSE market maker) under NYSE priority rules. It covers quote mechanics (bid, ask, bid size, ask size, volume), how the specialist's book shows hidden depth, scalping 10-cent moves in quiet NYSE stocks, gap-open trades on bad news, overnight momentum and pullback trades on Nasdaq, and a long cautionary account of losing $12,000 in under 24 hours. Appendices cover broker selection, commissions, trade logs, the US pattern-day-trader rule, margin, and part-time versus full-time trading. The book is almost entirely about US-listed equities. It contains no futures, no commodities, no indicators, and no backtest or statistical evidence. Its numbers are anecdotal and mostly from 1998 to 2008.

## 2. Concrete trading setups

Farrell gives no formal rule sets. Each setup below is reconstructed from his worked examples, with the gaps marked.

**S1. Bid-side scalp in a quiet NYSE stock (pp. 97-110, worked example DF pp. 98-109)**
- Market: NYSE-listed, low-volatility stock that trades in a tight range (his example: Dean Foods, DF, around $23, 40-cent day range).
- Timeframe: tick and quote level, flat within minutes. He describes trades lasting about 20 minutes to an hour.
- Entry: bid one penny above a large visible resting buyer (his example: 20,000 shares at 23.30; he bid 23.31 for 1,000 shares). Use a limit order, never a market order. Confirm via time-and-sales that the stock is trading on the bid and that the specialist keeps the spread at 10 cents or wider (p. 103-105).
- Pre-trade filters: (a) a big buyer sitting on or just below the bid (p. 105); (b) no large seller on or just above the offer (p. 105); (c) thin sellers above the offer (800 shares at 23.45 in his example, p. 106); (d) the book shows more buyers stacked below, which he treats as support (p. 106-107).
- Exit: offer 1,000 shares about 10 cents higher (23.41, p. 108). He waited about 20 minutes for a fill. Keep the bid and offer you started with, and sell only if the spread is at least 10 cents wide.
- Stop: none numeric. He says to exit if the supply and demand picture changes adversely (p. 106), and to cancel an unfilled order when the reason to buy changes (p. 106). He also says he holds a losing trade and reassesses (p. 155).
- Size: 1,000 shares in the example, with an explicit recommendation that beginners use 100-share lots until consistently profitable gross (p. 110).
- Works when: spread is wide, big bid stacked, sellers thin, stock stationary. Fails when a large seller appears on the offer or the stock starts to move.

**S2. Gap-open "buy on bad news" (pp. 117-126)**
- Market: large, widely held NYSE stock (his example: Computer Associates, CA, 2008 earnings warning; opened about 15 points lower after a 2.5-million-share opening print).
- Trigger conditions (his four questions, p. 122-124): (1) large, widely held NYSE name; (2) the bad news is fully disseminated before the open (front page of the WSJ, or discussed on CNBC pre-market); (3) a true panic sell-off, roughly 5, 10 or 15 points down, not a point or two; (4) the opening print is expected to clear the specialist's book of sell limit orders.
- Entry: buy on the opening print, or place a buy market order before the open to be filled at the same print (p. 120). He stresses that this is not a speed contest.
- Clearing test (pp. 124-125): with 500,000 shares offered at 40.00 and the stock closing at 50, an opening print of 40.01 clears the sell book, while 39.99 does not. A print that fails to clear the book suggests the stock will stay on the bid.
- Exit: sell into the first upsurge within a few minutes (p. 125). Do not wait for a second wave (p. 125-126).
- Stop: none specified.
- Works when: capitulation is complete and the book clears. Fails when the stock keeps selling after the open.

**S3. Overnight momentum hold (pp. 136-139)**
- Market: Nasdaq or high-volatility stocks; he says it also works on NYSE.
- Entry: buy in the afternoon, when the stock is strong and the good news is not yet fully disseminated (no front-page or newswire coverage that day). Buy before the next morning's coverage.
- Exit: sell at the next day's open, or into a gap up (p. 137-139).
- Two conditions (p. 137): never hold a weak stock overnight; hold only stocks that closed strong.
- Works when: the buying spills into the next session, and market makers covering shorts drive the gap. Fails when the stock gaps down or the news is already out.
- Conflicts with the owner's requirement to be flat at session end. Logged here, but not usable as written.

**S4. Rumour buy and fact sell (pp. 139-140, Apple example)**
- Buy the afternoon before an expected favourable news event that is likely to be viewed positively the next morning. Sell into the open after the news airs. He bought on the eve of a favourable TV segment and sold on the opening print, with the stock opening 75 cents higher.
- This is a single anecdote. No stop given.

**S5. Pullback buy in a strong stock (pp. 140-141)**
- Market: Nasdaq momentum stock (his example: a thinly traded stock with buy orders above normal volume).
- Trigger: stock opens high, then falls back 10-15 minutes after the open. He buys the pullback, reasoning that market makers, forced to fill buyers, will be short and will need to buy back.
- No stop, target, or time exit given.

**S6. Buy alongside the specialist after a fall (pp. 117-118, 142-143)**
- A stop that opens abnormally high and then drops can be followed by a second wave of buying that forces the market makers to cover shorts. Enter on a later push while market makers are short. No numeric trigger given.

**S7. Sell into strength / avoid buying rallies with limit bids (pp. 127-131)**
- In rallies, sellers lift offers, and a limit bid under the market is missed. Sell into strength rather than trying to buy on the bid. Use the Dow and S&P 500 futures as the leading gauge: if the S&P futures stop rallying while the Dow rises, treat the Dow rally as unsustainable (p. 129). Concept only, no thresholds.

**S8. Short selling (pp. 135-136)**
- Described but not recommended for novices. Risk is unlimited. Shorting on a downtick was once restricted and no longer is (as of his 2009 writing). No rules given.

## 3. Risk management and position sizing

- Start with 100-share lots. Do not increase above 100 shares until consistently profitable gross of commissions (p. 110). For part-time traders he also suggests no more than 100 shares per trade until consistently profitable (p. 180). The 1,000-share size in his worked examples is an illustration, not a rule.
- Target size: a 10-cent move on 1,000 shares equals $100 gross (pp. 21, 99, 110). Four such trades equals $400 gross (p. 21).
- Asymmetry rule: if the upside is 10 cents, do not accept a downside of 25 or 50 cents (p. 101). He treats a stop wider than the target as a path to giving back all profits.
- Stop-loss: no fixed percentage or ATR multiple. He advises cutting a losing trade when the spread is wide and the stock is moving against you (p. 155), and getting out of a position when the supply/demand picture turns adversely (p. 106). His own personal loss threshold was $1,500 (p. 148, 150), and he broke it repeatedly.
- Daily loss limit: no formal rule in the book. He describes a personal threshold of $1,500 (p. 148).
- Cost per trade: commission is the main cost. A $10 commission on 50 trades per day is $500 (p. 21). He says online commissions were under $10 at most firms in 2009 (p. 21). Compare $7 and $10 per trade: over 5,000 trades a year, the gap is $15,000 (p. 162).
- Net P&L example (pp. 168-169): gross $565, minus $84 commissions on 12 trades at $7 each, gives $481 net.
- Trade records: keep a separate card for each trade with time, order or confirmation number, and quote at placement, and keep a daily log. Brokers' records are not always right (p. 167-169).
- Capital: the pattern-day-trader rule requires at least $25,000 of equity for more than four day trades in five business days (p. 177). Book says $25,000 is risk capital only, and $50,000 is his minimum for full-time (p. 180). Risk capital must be money you can afford to lose; never trade rent money or credit (p. 174).
- Margin: under the pattern-day-trader rule, intraday buying power is up to 4:1 and overnight 2:1 (p. 177). Margin interest is about 8% a year in his example (p. 178). Margin call example: $100,000 deposit plus $100,000 borrowed, 1,000 shares at $200 down 70% leaves $60,000 of stock against $100,000 owed (p. 179). Stocks under $5 are generally not marginable (p. 179).
- Doubling down: never buy more shares after a loss than you did on the first trade (p. 156). Never go back into a stock after losing in it (p. 155, p. 148).

## 4. Time of day, sessions, end-of-day

- The opening print at 9:30 a.m. New York time is the main event for gap trades (pp. 118-126). He says news-driven gaps are fully priced in before the open once the story has reached the front page or CNBC (pp. 122, 126).
- Pre-open preparation: check CNBC (Squawk Box) before the open for what is being talked about, and check S&P 500 futures before the open to gauge the day's direction (pp. 126, 129, 149-150).
- Quiet-stock scalping ran through the morning in his DF example (9:31 to 10:30 a.m. prints, p. 104-105).
- Late afternoon: strength into the close is the setup for the overnight trade (p. 137).
- Fed announcement: he traded the 2:10 p.m. FOMC release, with markets reacting within seconds (pp. 157-159).
- Avoid buying volatile stocks in the afternoon before a holiday weekend (p. 156).
- End of day: the book never states a flat-by-close rule. Most of his setups are short-duration trades, but the overnight momentum trade (S3) deliberately holds into the next session. He calls any overnight hold a bet outside the day's supply and demand (p. 136).

## 5. News and reports

- Bad news: buying at the open works only once the news is fully disseminated (pp. 22-23, 123, 126). His tests: front page of the WSJ or Investor's Business Daily, or discussed live on CNBC before the open.
- Good news: do not buy a strong stock on the open on good news. Once the public is buying, be on the other side (pp. 19, 22, 30). Good-news rallies create market tops.
- Holding into news: hold overnight only when the good news is not yet widely reported (p. 137-139).
- Scheduled macro shock (FOMC, p. 157): he lost $750 by market-buying a stock at 2:16 p.m. after a rates-unchanged decision, filling 1 point above the quote. Lesson: do not enter market orders into a news spike; a fast move can fill far from the quote.
- Pre-holiday and pre-weekend: avoid being long a volatile stock going into a long weekend (p. 156).
- Rumour vs fact: buy the rumour and sell the fact (Apple, pp. 139-140).

## 6. Market microstructure and transfer to futures

Ideas and whether they transfer to gold futures (COMEX GC, or micro contracts). The "futures" comments are my reading, not the book's.

- **Bid-ask spread as the trading edge (pp. 11-16, 37-60).** Partly transfers. Futures usually trade at one or a few ticks, so the spread is smaller and the 10-cent scalp concept is not directly portable. The idea of posting limit orders inside the spread to earn the spread transfers, but fills are not guaranteed, and in fast markets adverse selection dominates.
- **Round-lot signature (p. 86).** The book says round-number displayed sizes (e.g. 500, 1,000) indicate a specialist, and odd sizes (e.g. 2,700) indicate customers. This is specific to NYSE specialist inventory and has no clear analogue in futures. Do not port.
- **Market orders fill at the opposing quote (pp. 46-48, 97-104).** Transfers. The rule that a market buy lifts the offer and a market sell hits the bid is standard in any order book.
- **Limit order book depth (pp. 69-71, 106-109).** Transfers in principle, but only if you have depth-of-market (DOM) or Level 2 data. OHLC candles cannot test this. Priority rules differ: NYSE gave customer limits priority over the specialist at the same price (pp. 80-82). CME Globex uses price-time priority with no designated specialist. Verify the CME rule before relying on it.
- **Time-and-sales tape (p. 104).** Transfers to any futures feed. Useful for spotting large prints and whether trades occur on the bid or the offer. Not reproducible from 5-minute bars.
- **Market makers covering shorts (pp. 137-138, 141-143).** Nasdaq-specific. Futures have liquidity providers, not obligated market makers. The short-squeeze mechanics do not transfer directly.
- **Late fills and system crashes (pp. 165-166).** Transfers as a practical risk: a market order in a fast market can fill far from the quote. Use limit or capped-slippage orders.
- **Routing (pp. 163-164, 119-120).** Broker routing to a non-primary venue is NYSE-specific.

## 7. Indicators and settings

The book uses no technical indicators. No moving averages, RSI, ATR, MACD, VWAP, pivots, volume profile, or chart patterns. The only "indicators" are:
- Bid, ask, bid size, ask size, last trade, volume (pp. 41-45).
- Time-and-sales prints (p. 104).
- The Dow Jones Industrial Average, S&P 500 futures, and the Nasdaq Composite as market gauges (pp. 127-134).
- Specialist book size and location (pp. 69-71).

Farrell describes his approach as anticipating supply and demand, not using lagging signals. Do not port any indicator thresholds from this book; there are none.

## 8. Psychology and discipline

- Losses are part of the game. The difference between traders is how they handle them (p. 145).
- Missing a trade hurts, and the urge to chase it is the main way novices blow up (pp. 147-148).
- Breaking your own loss limit is the most expensive mistake (pp. 148-150).
- Do not trade to break even on a prior loss (p. 150).
- Do not revenge trade. Do not go back into the same stock (p. 155).
- Greed and fear drive the market, and the trader must be the calm counterparty (pp. 19-22, 159).
- Trading from home is isolating; plan for it (pp. 170-172).
- Do not trade rent money or money you need to live on. Losses are unpredictable (pp. 174-177).
- Taking small profits is the way to a sustainable living (p. 155).

## 9. Stated statistics and evidence

No backtest, no sample, no dated trade log. Every figure is an anecdote or an estimate by the author.
- "Majority of day traders lose money" (p. 2). No source or number.
- About 30 to 50 trades a day (p. 21); about $1 million in commissions over his career (pp. xvi-xvii, 162).
- About 5,000 portfolio turns in 11 years and about $3 billion traded (p. xvii). Author's own estimate.
- "99 percent of my trades" in NYSE stocks (p. 24). Author's own count.
- "99 percent of the time" the system works, with 1 percent loss-making (p. 166). Refers to order routing and technology.
- "Lose money nine out of ten times" in panic buying (p. 159). Author's judgement.
- Scalping: he says he holds 100 or more stocks on his watch list at any time (p. 110). Anecdotal.
- No win rate, average R, drawdown, or cost-adjusted expectancy is reported anywhere.

## 10. TESTABLE SPECS FOR GOLD 5m

All specs below are hypotheses from the book, untested. Where the book gives no number, I have chosen one and marked it "my parameter". Gold has no NYSE specialist, so the specialist-derived rules are not portable. The usable ideas are the gap-open shock fade, the pullback in a strong trend, and the flat-only session filters. Everything is stock-only except where noted.

**G1. Shock-reaction long after a sharp drop (from S2, adapted; hypothesis from book, untested)**
- Universe: GC front-month or 1-minute-standardised continuous contract, 5-minute bars, US session only.
- Event: a 5m bar whose range is at least 2.0 x ATR(14, 5m) (my parameter) and whose close is in the lowest 25% of its range (my parameter), occurring within 15 minutes of a scheduled US macro release (CPI, NFP, FOMC) or a session open.
- Confirmation: volume of the shock bar at least 2.0 x the 20-bar average volume (my parameter).
- Entry: long at the close of the first 5m bar that closes above the high of the shock bar. Limit order at that high; cancel if not filled within 2 bars.
- Stop: low of the shock bar minus 0.25 x ATR(14) (my parameter).
- Target: exit at +1R, or after 6 bars (30 minutes, my parameter), whichever first. The book says to sell into the first upsurge and not wait for a second wave.
- Filter: skip if the shock-bar low is below the prior session low by more than 2.0 x daily ATR (my parameter), since the book's "clears the book" test has no gold equivalent and such moves signal a trend, not a panic.
- Flat at session end.

**G2. Pullback long in an intraday uptrend (from S5, adapted; hypothesis from book, untested)**
- Trend filter: session open is up on the day, meaning the price is above the session open and above VWAP (session-anchored, my construction).
- Pullback: after an impulse leg of at least 1.0 x ATR(14), price retraces at most 50% of the leg and holds above VWAP over 2 to 6 bars (my parameters).
- Entry: long on the first 5m bar that closes above the high of the pullback's last bar.
- Stop: pullback low minus 0.1 x ATR(14).
- Target: +1.5R, or session close (flat by end).
- Time filter: only inside the first 3 hours after the US cash open (my parameter). The book does not give a time window for pullbacks.

**G3. Late-session momentum into the close (from S3 intraday version, adapted; hypothesis from book, untested)**
- Filter: price above session open and above prior-day close at 14:00 ET (my parameter for the cut-off), with the 13:00-14:00 range below 1.0 x ATR(14).
- Entry: long on a break of the 13:00-14:00 high.
- Stop: 13:00-14:00 low.
- Exit: flat at 15:30 ET (my parameter), never held overnight.
- Note: this is the book's "strong stock in the afternoon" idea compressed to an intraday window to satisfy the flat-at-end rule.

**G4. No re-entry after a stop (book p. 155; hypothesis from book, untested)**
- After any stop-out on the instrument in the session, block new entries on that instrument for the rest of the session.
- Also block any position larger than the first entry's size in the same session (p. 156).
- Testable as an overlay on G1-G3. Cost-free in the sense that it only removes trades.

**G5. Lead filter from S&P futures (S7 concept; adaptation, hypothesis from book, untested)**
- The book uses S&P 500 futures to confirm a Dow rally (p. 129). For gold, test the analogue lead: a dollar index or real-yield proxy (my choice, not in book) over the prior 15 minutes must confirm the direction of the gold entry.
- Gate for G1-G3. Test whether it helps after costs.

**G6. Execution rule (book pp. 46-48, 165-166; hypothesis from book, untested)**
- Never use market orders into a news spike. Use a limit at the last traded price plus a capped slippage of 1 tick (my parameter). Cancel if not filled within one bar.
- Testable by backtesting with a fill model: fill at the next bar's open plus slippage, versus limit-or-cancel.

**Not portable (stock-only):** specialist round-lot inference (p. 86); NYSE priority rules (pp. 80-82); the 10-cent-on-1,000-share scalp (S1); overnight holds in stocks (S3, not flat-compatible); pattern-day-trader rule (p. 177); margin on stocks (pp. 177-179); $5 price floor for marginability (p. 179); Nasdaq market-maker short squeezes (pp. 137-138, 141-143).

## 11. Warnings: stale, untestable, or contradicted

- **Stale.** Written 2008-2009. He notes the NYSE specialist's role has shrunk and that electronic trading changed the market (pp. 63, 100). The SOES bandit era and the uptick short-sale rule are gone (pp. 133-136). Commission figures ($7-$10) are dated. The pattern-day-trader rule and its $25,000 figure should be checked against current FINRA and broker rules before any use. Verify.
- **Untestable with 5-minute bars.** Anything relying on the order book, bid size, ask size, time-and-sales, or the specialist's inventory. Without DOM data these cannot be backtested. Mark them "requires tick or DOM data".
- **Vague or unfalsifiable.** "Fully disseminated" news, "clears the order book", "supply and demand is favourable", "trust your instinct". The book gives no operational definition for any of them.
- **Anecdote, not evidence.** Every profit figure is a single trade or a short sequence. The book reports no win rate, no sample, and no cost-adjusted results.
- **Internally inconsistent.** He says to hold only strong stocks overnight (p. 137), but also says any bet outside the day's supply and demand is a bet against the house (p. 136). He calls 10 cents a scalp target, but also says the bid-ask spread is usually no wider than 10 cents (p. 103), so the target is often unavailable.
- **Ignores costs in the examples.** Example gross profits (e.g. $100 on DF, pp. 109-110) are before slippage and, in his own account, before commissions. The net figures he does give (pp. 168-169) are small.
- **Contradicted by his own losses.** He breaks his stop rules repeatedly (pp. 148-156). His advice to cut losses is not a rule that protected him.
- **Specialist-based ideas do not transfer to gold.** No designated market maker exists in COMEX gold, so the specialist's obligation to buy into a sell-off (pp. 67-68, 119-120) has no equivalent.
- **Unverified claims in the book:** "Majority of day traders lose money" (p. 2); "99 percent" system reliability (p. 166); estimates of commissions and trading volume (pp. 17, 162). All author estimates, none sourced.

Word count: about 3,800 (checked with wc -w after writing).

## Additions from a full read of the book (Dec 12 2026)

- Commission arithmetic (pp.3-4, 161-162): 5,000 trades at $8 is about $40,000, not the upwards of $1 million the book also quotes. One figure is wrong, so do not use either as a cost input.
- Breakeven (p.14): a $500 commission on 1,000 shares is $0.50 a share. A round trip costs about $1 a share, so the half-point breakeven ignores the exit leg.
- Chapter 8 loss (pp.146-151): the losing legs sum to about $12,560. Netting the roughly $685 gain on the 500-share trade gives a net loss of about $11,880. The "more than $12,000" figure is gross.
- Chapter 8 fills (pp.146-151): several fill totals are off by $10 to $15 (for example $2,260, not $2,250). Recompute any figure before reuse.
- Lopsided book (pp.44-45): a bid size many times the ask size is an early sign of imbalance. This needs depth-of-market data and cannot be tested on 5m bars.
- Spot gold fills: retail spot gold is a dealer quote, not an exchange book. A limit order can be re-quoted or subject to last-look rules. Check the broker's fill rules before assuming a limit fills at the touch.
- Gold session timing: CME gold futures trade almost around the clock with a daily break, so there is no 09:30 print. Use the current Globex calendar. The 17:00 ET spot close and the 18:00 ET futures reopen are the nearest analogues.
- Cost hurdle: measure round-trip cost (spread plus slippage) in ATR units on the 5m gold data before any test. If cost takes most of an average bar's range, drop the spec.
- Stale-quote guard (pp.154, 176; not in owner rules): block new orders when the last quote is older than a few seconds or trades print outside the quote.
- Spec H-D (new, liquidity-spike filter): block market orders when a 5m range exceeds 2 or 3 times ATR(20), or when the spread is above its 90th percentile, for 2 or 4 bars. While blocked, wait for a limit at the pre-spike midpoint or skip. Measure fill price against signal price.
- Spec H-F (new, daily loss cap): after losses of 2R or 3R in a session, stop new entries and lock out the same direction for 6 or 12 bars. Measure expectancy, maximum drawdown and blocked trades.
- Spec G1 (add): test the short mirror (shock bar closes up by K times ATR(14), K of 1.5 or 2.5). Spec G6 (add): test a hold variant that enters in the gap direction after three consecutive 5m closes beyond the prior close.
