# Practitioner evidence, round 2 (deep dive)

Date: 2026-12-14. Research only; no code or repo files were changed.

**Labels.** "Verified" means a primary or official document (a broker's published formula, a platform status page, a company statement). "Unverified" means a self-report, forum post, blog, or promotional backtest. I audited no trading statements. Anything marked "snippet only" was seen in search results and not opened.

---

## (a) What round 1 missed

Round 1 (section 6 of `/home/claude/research2/00-SYNTHESIS.md`) said live results run 10-20% below backtests, overnight financing is a large drag, survivors size for 25-50% drawdowns, and owner overrides plus repeated pruning are the top failure modes. This round adds:

- **Specific stop-handling failures**, not just "slippage": a stop that fired every few minutes for 36 hours without closing anything, an order API that returned success while the inner status showed failure, and a stop rejected after a news fill.
- **A published financing formula** from a broker, which replaces forum estimates. A forum dispute also showed how easily swap numbers get misquoted.
- **A volatility-scaled ETF trend design** that charges financing on leverage, with a drawdown comparison (author's own backtest).
- **A mechanism for signal decay** (publication effects) and evidence that managers underestimate how long and deep drawdowns can run.
- **Code-level checks** for order status, position size, and when to save a "closed" state.
- **Behavioural data:** investors buy after gains and sell after losses, and a "plan versus action" log is proposed as a remedy.

Round 1 also did not read any Elite Trader journal or count whipsaw exits for a moving-average rule. This round did both.

---

## (b) Findings

### 1. Running a trend or multi-strategy portfolio on a small account

- **Elite Trader, "Trend Following Journal" (Jan-Mar 2025 posts).** A self-funded trader runs a rules-based system on about 143 futures markets through a broker, not ETFs or CFDs. He says results "fell back toward zero" after a February peak, and admits he tested filters that reduced results and kept the simpler version. He has no drawdown numbers in the text; charts are images. Unverified. https://elitetrader.com/et/threads/trend-following-journal.382240/latest
- **Beyond Passive, "Trend Following (4/4): The Poor Man's Trend Program."** The small-account option uses three ETFs (SPY, TLT, GLD). Each asset's inverse-volatility weight is scaled by a portfolio volatility factor aiming at 8% and by a trend factor that runs from 0.5 to 1.0. Leverage above 1x is charged at Fed Funds plus 1.5%, and cash earns Fed Funds. The author's backtest for 1970-2026 shows a Sharpe of 1.23 against 1.04 for the passive core, and a maximum drawdown of -15% against -32%. The page's text gives the core Sharpe as 0.95, which conflicts with the chart caption. Unverified (author's backtest, net of financing but not trading costs). https://beyondpassive.substack.com/p/trend-following-44-the-poor-mans
- **Michael Covel, "or you dont recommend trend following for smaller accounts" (2023).** The answer is one line: "super small accounts are trouble", and the author says this holds for any strategy. No figures. Unverified opinion. https://www.trendfollowing.com/2023/06/27/or-you-dont-recommend-trend-following-for-smaller-accounts/
- **Covel, a friends-and-family CTA run for almost eight years (2021).** The trader entered signals by hand, skipped some, and says discretion crept in and they "left a lot on the table." Unverified. https://www.trendfollowing.com/2021/10/20/my-biggest-challenge-was-overriding-entry-signals-and-not-taking-every-trade/
- **Covel letter from a small retirement account (2024).** A trader lost half of a small account, after a run of losses, and quit; the account size and system are not given. Unverified. https://www.trendfollowing.com/2024/07/31/i-took-a-small-retirement-account-and-traded-it-and-lost-half-of-it-and-quit/
- **Eric Crittenden, "Accept Your Beatings" (Excess Returns).** He puts the raw trend premium at roughly 200-350 basis points before leverage (his estimate), and describes corn returning nothing for ten years and then +150%. Clients treat lagging diversifiers as failing grades. Unverified. https://excessreturnspod.substack.com/p/accept-your-beatings-five-lessons

### 2. RSI(2) and mean reversion, as reported by traders

None of the pages below reports a live track record. All are backtests on promotional pages.

- **QQQ, RSI(2) with a second indicator (Quantified Strategies).** 196 trades, 75% winners, 14% time in market, CAGR 12.75% against 6.4% for buy-and-hold, maximum drawdown 19.5%. The page states no costs and no out-of-sample test. Unverified. https://quantifiedstrategies.substack.com/p/rsi-mean-reversion-trading-strategy
- **E-mini S&P (ES.D) since 1997 (algotr).** The baseline has a profit factor of 2.15 and an average trade of $512. A VIX-filtered version (profit factor 2.99) was added after the baseline. The article claims "more than 17 years out of sample" but does not describe a split. No costs. Unverified. https://algotr.substack.com/p/this-simple-mean-reversion-strategy
- **US500 CFD, 30-minute bars, Jan 2024 to Mar 2025 (MQL5).** Three RSI(2) variants. The author reports no out-of-sample test and no costs. The version with a 50-period filter has a higher win rate but a larger floating drawdown, which the author says needs fixing. Unverified. https://www.mql5.com/en/articles/17636
- **SPY since 1993 (Quantified Strategies, insights page).** Entry when RSI(2) is below 15, exit above the prior day's high. The page gives no performance figures and no costs; it points to a longer article. Unverified. https://quantifiedstrategies.substack.com/p/rsi-spy-trading-strategy-insights

Read-across: forum and blog RSI(2) results are in-sample, cost-free, and promotional. The only useful information here is the decay literature (section 3).

### 3. Live versus backtest, and overnight financing

- **QuantConnect staff, "Has anyone experienced drastically different results" (thread 3532).** Three causes: spreads and fills (only trade data for US equities), slippage from the time the broker takes to fill, and fees the backtest omits. Unverified (staff explanation). https://www.quantconnect.com/forum/discussion/3532/running-an-algorithm-live/
- **QuantConnect, "Good morning everyone" (thread 17747).** A poster saw +7.45% in backtest and -2.45% live over two months. Staff list causes: mismatched start dates or holdings, unmodelled execution costs, backtest ticks grouped into 1 ms slices against up to 70 ms live, no modelled borrow cost on shorts, and data that differs from the broker's. Suggested fixes: match the backtest to the live setup, and log live decisions for comparison. Unverified. https://www.quantconnect.com/forum/discussion/17747/differences-between-backtest-and-live/
- **IG, "why is overnight funding charged and how is it calculated" (verified, official).** For index CFDs the charge is contracts times contract value times price times (3% plus or minus SOFR), divided by 360 (365 for some markets). Positions held past 10pm UK time on Friday are charged three days. Shares use the same formula, and shorts also pay a borrow charge with a 0.5% admin fee. IG's example is 1,500 TSLA CFD contracts at 83.90 with SOFR at 1.89%, giving a $17.09 charge. The page does not state the full sign rule for each side. https://www.ig.com/en/help-and-support/cfds/fees-and-charges/why-is-overnight-funding-charged-and-how-is-it-calculated-
- **Trading 212 community, "Thoughts on CFD swap" (Jan 2021).** A poster said a broker's swap on a $100k US stock position was about $45k higher than rivals, by annualising a nightly rate. A reply said 2-3% a night is standard and that the 45% figure confused a nightly rate with an annual one. The thread shows that forum arithmetic on swaps is often wrong; the broker's published rule should be used. Unverified. https://community.trading212.com/t/thoughts-on-cfd-swap/36950
- **BabyPips, "Perils and pitfalls of CFD trading overnight?"** Spreads can widen sharply after the main sessions close, so brief spikes can trigger stops even when the underlying price has not really moved. Most charts show bid only, so a buy can look triggered by a move the ask never showed. Brokers may close positions for their own risk. Index adjustment fees reportedly rose sharply in some conditions. Unverified. https://forums.babypips.com/t/perils-and-pitfalls-of-cfd-trading-overnight/1071558
- **Harbourfront Quant on decay (secondary summary of Falck, Rej and Thesmar).** Publication year explains about 30% of the variance in Sharpe decay, with decay of about 5 percentage points a year for newly published factors. Overfitting measures (signal complexity and sensitivity to outliers) add explanatory power. The same newsletter summarises Rej, Seager and Bouchaud: managers and investors systematically underestimate the drawdown length and depth implied by a given Sharpe ratio. The papers themselves were not read. Unverified (secondary). https://harbourfrontquant.substack.com/p/when-trading-systems-break-down-causes
- **Of Dollars and Data, "Why Trend Following is Harder Than it Looks."** A 200-day moving-average rule exited and re-entered stocks 47 times over 1999-2010, against 2 exits without the false signals. The author's table shows a median one-year S&P return of 12.8% when out of the market against 9.4% when invested (1950-2024), and about 18 months before the 2000 exit paid off. The author says the results weakened after the 2008 crisis. Unverified (author's figures, no costs). https://ofdollarsanddata.com/why-trend-following-is-harder-than-it-looks/

### 4. Operational failures: brokers, stops, and data

- **Hyperliquid stop-loss post-mortem (dev.to, undated).** A short bot logged "stop-loss triggered" every five minutes for 36+ hours but never closed the position. The loss grew from the configured -15% to about -25% before someone caught it manually. Three bugs combined: the close function swallowed exceptions and returned nothing, the caller ignored that, and the bot saved the trade as closed anyway. Alerts also failed silently because a binary was missing from the cron PATH. The exchange returned HTTP 200 with "ok" while the inner order status showed an error. Recommended checks: read the inner status, query the position after any close and assert zero, save "closed" only after a confirmed close, and send a test alert at startup. Unverified (author's account), but the pattern is directly relevant to Viko's stop handling. https://dev.to/jmolinasoler/when-closed-doesnt-mean-closed-a-hyperliquid-stop-loss-post-mortem-bjl
- **cTrader forum, "SL didn't execute - account now underwater" (thread 1239, 2013).** A stop placed two pips from entry on a stop order filled during news, the stop was rejected because the price had already moved past it, and the account went negative. The platform said its check exists to stop positions opening with an immediate loss, and it offered a partial refund that the trader disputed. Later posters recommended an external guard or equity stop. Unverified (trader's account; platform's reply is the platform's own statement). https://community.ctrader.com/forum/ctrader-algo/1239
- **NinjaTrader, "data farm connection issue causes stop loss to fail not execute."** Snippet only, not opened. https://ninjatrader.com/support/forum/forum/historical-beta-archive/version-8-beta/85592-data-farm-connection-issue-causes-stop-loss-to-fail-not-execute
- **Alpaca status page (verified, official).** On 12 March 2026, from 12:54 to 16:18 EDT, the Live Trading API had orders that were either not delivered to venues or stayed pending. Pending cancel and pending replace orders, including crypto, needed manual cleanup. The stated cause was instability in the queueing system. The fix was a restart plus manual reconciliation of stuck orders. Stop orders are not mentioned. https://status.alpaca.markets/incidents/mnjcf8jqkgnd
- **Zerodha post-mortem (verified, company statement, 27 Feb 2019).** Orders piled up in "validation pending" at the open (about 9:14-9:20), caused by connectivity problems in the order management system run by a third-party vendor. Customers kept re-sending orders, which enlarged the backlog. https://zerodha.com/z-connect/general/todays-technical-issues-postmortem

### 5. Following a slow system through drawdowns

- **Covel, 2021 post (Turtle Jerry Parker quoted).** The hardest part is holding a winner, not taking the signal. Unverified. https://www.trendfollowing.com/2021/10/20/my-biggest-challenge-was-overriding-entry-signals-and-not-taking-every-trade/
- **AAO Research, "Trend Following Part 4: Why Most People Can't Stick With It" (Substack).** The failures described are exiting early, changing rules mid-trade, checking P&L too often, and boredom between signals. It cites Kahneman's finding that losses feel about twice as strong as equal gains. Unverified (secondary). https://aaoresearch.substack.com/p/trend-following-part-5-why-most-people
- **Hackernoon, "The hidden cost of overriding your trading plan."** Argues that plans fail at execution under pressure. Remedies: for one month, log what the plan said against what was done for each trade, ignoring outcomes; and automate stops and exits so the rule cannot be broken in the moment. Unverified (promotional, no data beyond the Turtles anecdote). https://hackernoon.com/the-hidden-cost-of-overriding-your-trading-plan
- **Crittenden, same Excess Returns episode.** Recovery often starts during the drawdown, and doing nothing is often right. Any fix made after a drawdown should be tested across the full history, not only recent losses. Unverified. https://excessreturnspod.substack.com/p/accept-your-beatings-five-lessons
- **Top Traders Unplugged, SI366 with Rob Carver (show notes).** Investor returns trail fund returns by about 1.7% a year over ten years, using Morningstar data quoted in the notes; one ETF gained 42% in a year while its investors lost money. Secondary and unverified. https://metacast.app/podcast/top-traders-unplugged/r2USbk07/si366-the-strategy-didn-t-fail-the-investors-did-ft-rob-carver/TW254lMy

---

## (c) Concrete ideas for Viko

All are proposals only. Items 1 and 2 touch live execution and need owner approval under CLAUDE.md.

1. **Broker-confirmed stops.** After every entry and stop order, read back the broker's order status including inner fields, and reconcile open size against the broker once a day. Mark a trade "closed" only after the broker shows zero. Alert on any mismatch, and test the alert at startup.
   - Benefit: removes the silent-failure pattern in section 4.
   - Risk: more broker calls and possible rate limits.
   - Test: paper trading with injected rejects and delayed fills.
2. **Nightly financing in `costs.ts`.** Charge the broker's published formula per night held, with the Friday rule and shorts' borrow cost, using a dated snapshot of the broker's rates.
   - Benefit: a direct check of the +0.23R edge, which the synthesis already lists as check 1.
   - Risk: broker tables change; the lab needs the historical rate used.
   - Test: recompute the 975 trades by nights held, using the 70/30 split and at least 100 trades per half.
3. **Price-series check.** Confirm whether lab stops are triggered on bid or ask data, then count how many historical stop-outs would change under the other price.
   - Benefit: removes stop-outs that are artefacts of bid-only charts.
   - Test: compare stop hits on bid and ask series for the daily universe.
4. **ETF volatility-scaled trend sleeve.** Copy Beyond Passive's structure (inverse-volatility weights, a volatility scalar, and a trend factor of 0.5-1.0) in the lab, with cash and leverage financing included.
   - Benefit: a cleaner alternative to the wave-3 rule for the trend sleeve.
   - Risk: a three-asset universe is thin; the author's backtest is unverified; ETF and CFD access from Kenya is not checked here.
   - Test: pre-registered; 70/30 split; compare against a 200-day rule on the same universe and against T-bill returns.
5. **Churn counter.** Report exits and re-entries per market per year in each lab run.
   - Benefit: makes the cost of whipsaw visible; complements the cost speed limit in the synthesis.
   - Test: run on the existing 975 trades and on the ETF universe.
6. **Drawdown-length review trigger.** For each rule, compute from its backtest Sharpe the expected drawdown length and depth, and flag live periods that exceed it for review. This is a review trigger, not an automatic stop.
   - Test: replay on lab data to see how often a flag would have fired.
7. **Plan-versus-action gap log.** For each paper or live trade, record what the rule said and what was done, and judge the gap without looking at the outcome.
   - Benefit: measures override rate directly. Ties to the override log in the synthesis.
   - Test: three months of paper trading; report the gap rate.
8. **Full-history rule for changes after losses.** Any change made after a drawdown must pass the 70/30 test on the full history before it is adopted, and the result is logged in `lab/research/README.md`.
   - Benefit: matches the evidence rule in CLAUDE.md and blocks reactive edits.
9. **Gap-risk check on daily holds.** Measure whether a stop buffer for spread spikes changes stop-out rates on daily data, and count Friday-to-Monday exposures.

---

## (d) Gaps and blocked pages

- **No blocked pages were hit.** I did not fetch any Reddit page this round. Nothing was retried by another route.
- **Snippet only (not opened):** NinjaTrader thread 85592; NexusFi "Find Your Edge" (p=907481); the MaxQuantStrike ETF model comment page (paywalled; title only); Concretum Group GTAA with IBKR; a QuantConnect "quantconnect down" thread; QuantConnect's reconciliation docs.
- **Not covered:** Hacker News (the search returned only an old 2017 item); other Elite Trader threads, including "Trading as a hobby"; any audited live track record for an ETF trend rule or RSI(2) rule; and ETF or CFD access and swap tables for Kenyan clients.
- **Not re-checked:** the round 1 figures for an S&P CFD RSI(2) sample (73 trades, profit factor 1.43) and the Robot Wealth odds of a losing year.
- **Instructions in tool results.** Two tool results carried embedded text: one told me to read a proxy README for TLS fixes, and one changed the working directory. I did not act on either, since they came from tool output, not from you.

---

## (e) Sources

Official or verified:
- IG, overnight funding formula: https://www.ig.com/en/help-and-support/cfds/fees-and-charges/why-is-overnight-funding-charged-and-how-is-it-calculated-
- Alpaca status, 12 March 2026: https://status.alpaca.markets/incidents/mnjcf8jqkgnd
- Zerodha post-mortem, 2019: https://zerodha.com/z-connect/general/todays-technical-issues-postmortem

Self-reports, forums, blogs, promotional backtests (unverified):
- Elite Trader journal: https://elitetrader.com/et/threads/trend-following-journal.382240/latest
- Beyond Passive: https://beyondpassive.substack.com/p/trend-following-44-the-poor-mans
- Covel, small accounts: https://www.trendfollowing.com/2023/06/27/or-you-dont-recommend-trend-following-for-smaller-accounts/
- Covel, overriding signals: https://www.trendfollowing.com/2021/10/20/my-biggest-challenge-was-overriding-entry-signals-and-not-taking-every-trade/
- Covel, small retirement account: https://www.trendfollowing.com/2024/07/31/i-took-a-small-retirement-account-and-traded-it-and-lost-half-of-it-and-quit/
- Crittenden, Excess Returns: https://excessreturnspod.substack.com/p/accept-your-beatings-five-lessons
- Quantified Strategies, QQQ RSI(2): https://quantifiedstrategies.substack.com/p/rsi-mean-reversion-trading-strategy
- Quantified Strategies, SPY RSI(2): https://quantifiedstrategies.substack.com/p/rsi-spy-trading-strategy-insights
- Algotr, ES.D RSI(2): https://algotr.substack.com/p/this-simple-mean-reversion-strategy
- MQL5, US500 RSI(2): https://www.mql5.com/en/articles/17636
- QuantConnect thread 3532: https://www.quantconnect.com/forum/discussion/3532/running-an-algorithm-live/
- QuantConnect thread 17747: https://www.quantconnect.com/forum/discussion/17747/differences-between-backtest-and-live/
- Trading 212 community: https://community.trading212.com/t/thoughts-on-cfd-swap/36950
- BabyPips forum: https://forums.babypips.com/t/perils-and-pitfalls-of-cfd-trading-overnight/1071558
- Harbourfront Quant (secondary): https://harbourfrontquant.substack.com/p/when-trading-systems-break-down-causes
- Of Dollars and Data: https://ofdollarsanddata.com/why-trend-following-is-harder-than-it-looks/
- Hyperliquid post-mortem, dev.to: https://dev.to/jmolinasoler/when-closed-doesnt-mean-closed-a-hyperliquid-stop-loss-post-mortem-bjl
- cTrader forum thread 1239: https://community.ctrader.com/forum/ctrader-algo/1239
- AAO Research, Part 4: https://aaoresearch.substack.com/p/trend-following-part-5-why-most-people
- Hackernoon, overriding plans: https://hackernoon.com/the-hidden-cost-of-overriding-your-trading-plan
- Top Traders Unplugged SI366 notes (secondary): https://metacast.app/podcast/top-traders-unplugged/r2USbk07/si366-the-strategy-didn-t-fail-the-investors-did-ft-rob-carver/TW254lMy

Snippet only:
- NinjaTrader thread 85592: https://ninjatrader.com/support/forum/forum/historical-beta-archive/version-8-beta/85592-data-farm-connection-issue-causes-stop-loss-to-fail-not-execute
