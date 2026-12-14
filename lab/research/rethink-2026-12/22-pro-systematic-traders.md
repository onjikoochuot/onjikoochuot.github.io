# 22. Proven systematic traders: talks, interviews and books

Research date: 2026-12-14. Scope: Kevin Davey, Andreas Clenow, Tom Basso, Laurens Bensdorp, Larry Connors, Linda Raschke, Jerry Parker, Ernest Chan. Research only; no repo files were changed.

## 1. Findings

Most of the interview material I could reach is show-note blurbs or third-party blog write-ups. Primary transcripts were mostly unavailable (paywalls, audio-only, or a blocked fetch). The rules below are therefore as reported by secondary sources, and each is marked with its quality.

### Kevin Davey (Better System Trader, Chat With Traders ep. 038, Algo Advantage 036/037)
- Process, as described by the Algo Advantage write-up of his Part I and Part II interviews: set the objective first (a target return-to-drawdown ratio), prefer simple causal ideas, and run a one-shot walk-forward test. Once the rules are fixed on the in-sample period, they are not edited after seeing out-of-sample results. https://algoadvantage.substack.com/p/036-kevin-davey-part-i-its-all-about and https://algoadvantage.substack.com/p/037-kevin-davey-ii-selecting-optimal
- Selection as described: remove strategies that are highly correlated with each other, rank candidates on rolling 6 to 12 month drawdown and recent trend, then Monte Carlo on the equity curve. Warning in the same piece: an overly smooth equity curve can mean over-optimisation.
- Incubation: run new systems live with no or minimal capital for roughly 6 to 9 months (one write-up says 6 to 12, another 3 to 6 for paper trading). The page also says to shelve a system whose live equity shape diverges materially from its walk-forward results.
- Diversification: a library of about 200 strategies, with about 20 to 30 live at once and monthly review and rebalancing. Sector risk is balanced by margin use.
- Stops: simple dollar stops by default, with ATR caps as a backstop. Allowed loss per contract stays constant, so size shrinks as volatility rises.
- Warnings: tweaking parameters after seeing results is overfitting; a platform "sweet spot" validated on the same data confirms nothing; traders overestimate their drawdown tolerance.
- Quality: Medium for the concepts (consistent across several summaries and matching his book's known themes), low for the exact numbers, which come from blog paraphrase. The forex.in.rs pages are third-party with broker advertising and I treated their figures as unverified: https://www.forex.in.rs/algo-roots-consistency, https://www.forex.in.rs/simple-systems-diversified, https://www.forex.in.rs/algorithmic-rules-blueprint.

### Andreas Clenow (Better System Trader ep. 013, Top Traders Unplugged TTU91, Algo Advantage 022)
- Simplicity: he argues extra complexity must earn its place. Whether trend is measured by a simple, exponential or weighted average barely matters to him. He describes a 12-month trend rule as a benchmark: if a model cannot beat it, the model has a problem. He says the 12-month rule would have done well across 50 to 100 futures markets, but warns that one or five markets can give "very weird results". https://www.toptradersunplugged.com/captivate-podcast/ttu91-keeping-it-simple-in-trend-following-ft-andreas-clenow-of-acies-asset-management
- Counter-trend entry: a model that trades with the dominant trend after a pullback of three ATR from the recent extreme. He calls it "quite OK" as an entry and "not enough" as a full system.
- Position sizing is volatility parity. He flags the drawback that the system is in every market at all times, which needs high margin-to-equity.
- Diversify across building-block strategies rather than rely on one. https://algoadvantage.substack.com/p/022-andreas-clenow-a-most-private
- Stocks on the Move, as described by the Better System Trader episode listing, covers why cash-based allocation is the wrong frame and how hedge funds size and rebalance positions. The listing gave topics only, not rules. https://bettersystemtrader.libsyn.com/013-hedge-fund-manager-andreas-clenow-discusses-cash-vs-risk-allocation-position-rebalancing-and-why-traditional-trend-following-doesnt-work-in-stocks
- Momentum ranking (his book's method, as implemented by a third-party author): annualised slope of an exponential regression on log prices, times its R-squared, over about 90 days. Universe S&P 500; no buys when the index is below its 200-day average; stock must be above its 100-day average; exclude any stock that jumped 15% or more in one move; weekly rebalance. A 60-day, top-10, equal-weight replication gave 8.73% annual return, 8.45% volatility, max drawdown -11.67% against -27.33% for buy-and-hold over the same test. The author found 5-day forward correlations near zero (largest about 0.20), tested one lookback only, and said the relationship may not generalise. https://chrischow.github.io/dataandstuff/2018-11-10-how-not-to-invest-clenow-momentum
- Quality: Medium for the ideas (Clenow is a book author with consistent positions), low for the momentum numbers (single blog replication, one lookback).

### Tom Basso (Trend Following Mindset; Meb Faber and Michael Covel interviews)
- Third-party write-up of his approach (not his own words): risk 0.25% to 1% of equity per trade. Stop at N times ATR(20), with N 2.5 to 3.5 and widened in volatility spikes. Portfolio heat (sum of open initial risks) capped at 6% to 12%, with risk cut 25% above the threshold. No more than 2 or 3 positions in one correlated cluster; size halved when three or more positions share one macro factor. https://www.forex.in.rs/serenity-trend-discipline
- Drawdown rules in the same write-up: halve per-trade risk at 5% drawdown, cut by 75% at 10%, and change no system rules during drawdowns; evaluate only at new equity highs.
- Time stop: exit at market if a trade has not reached +1R after 20 bars. Structure exit: close below the 50-day average while the 100-day average is flat or falling.
- Psychology and validation in the write-up: a "sleep test" (size down if a position keeps you awake); review parameters quarterly; keep changes only if they improve out-of-sample robustness; add indicators only if they cut trade count while keeping total R roughly constant.
- Turtle Trader's profile of Basso says entry signals account for roughly 10% of long-term success and that his system used no profit targets. https://www.turtletrader.com/trader-basso/
- Quality: Low to medium. The numbers are a secondary author's framing of "Basso-style" rules. The concepts (heat caps, time stops, drawdown-linked sizing) are common in the trend-following literature.

### Laurens Bensdorp (Better System Trader ep. 239; Chat With Traders ep. 292; Algo Advantage 025)
- Scale: about 55 systems run through in-house automation, in four legs: trend long, trend short, mean-reversion long and mean-reversion short. Short trend trades are in ETFs. Most capital is in stocks. https://algoadvantage.substack.com/p/025-laurens-bensdorp-balancing-55
- Design principle: new models are built to "fill potholes", meaning they should be fundamentally different from the rest. He prefers several models that "wax and wane" over one that always works. He kept some strategies through the 2022 drawdown on conviction, while warning that quitting too soon can be costly.
- Before testing he asks when the strategy should make money, when it should lose money, and what the backtest cannot show. He calls small bet sizing the first line of defence, above the multi-model approach. He treats stops as non-negotiable, even for mean reversion.
- Warnings from the same page: hidden tail risks in almost all backtests; single stocks can halve or double overnight, and doubling is worse for shorts; short sales in biotech and meme stocks carry extra liquidity risk.
- Quality: Low to medium. The page is a summary; the episode blurbs give no rules or costs. The 55-systems claim is the owner-facing headline, not evidence of edge.

### Larry Connors (RSI(2) research, Short Term Trading Strategies That Work, 2008)
- Core rule, as given by a secondary source citing his work: buy when the close is above the 200-day average, the 2-period RSI is below 10 (below 5 did better), and sell when price closes above the 5-day average. https://chartschool.stockcharts.com/table-of-contents/trading-strategies-and-models/trading-strategies/rsi-2 and https://www.mql5.com/en/articles/17636
- Published tests cover daily data from 1995 to 2007 on S&P 500 stocks and indices, per the CXO Advisory summary of his research. That summary says the tests were hypothetical and had no transaction costs or data-mining correction (CXO's wording, not Connors'). https://cxoadvisory.com/technical-trading/a-few-notes-on-short-term-trading-strategies-that-work
- Stops: Connors argued stops hurt performance in his large stock and index tests. Viko's safety rules require a stop on every order, so this must not be adopted.
- Independent check: a Nasdaq-100 version with the same rule reported a 64.33% win rate, profit factor 1.45, 17.84% annual return and 29.15% max drawdown over about 20 years. The author says the average loser is larger than the average winner, so the system depends on the win rate, and the profit factor is below his own 1.65 target. Costs were not mentioned, and no out-of-sample test was run. https://backtest.substack.com/p/the-2-period-rsi-a-simple-system
- Quality: Medium for the rule (repeated across sources), low for the statistics (no trade counts or costs in the sources I could reach).

### Linda Raschke (secondary profile only)
- The Antoine Buteau profile gives themes, not rules: manage risk across the whole portfolio; trade management matters more than entry; keep a written journal; wait for setups rather than forcing breakouts. https://www.antoinebuteau.com/lessons-from-linda-bradford-raschke/
- A second blog write-up lists her setups (first pullback to the 9 to 20 EMA, Turtle Soup failed-breakout fades, opening-range breaks), risk of 0.25% to 0.75% per trade, and scale-out at +1R. Its author cites no primary source. Treat these as unverified. https://www.forex.in.rs/raschke-tape-reading
- Quality: Low. Intraday and discretionary-leaning; little that is testable as stated.

### Jerry Parker (Chesapeake Capital; TTU 13, 14, 145; Real Vision)
- The show notes list topics (Sharpe ratio limits, volatility use, the case for "trend following plus nothing", drawdown emotions, a sceptical view of "exits are more important than entries"). They give no rules. https://www.toptradersunplugged.com/captivate-podcast/ttu145-all-in-on-trend-following-ft-jerry-parker-founder-of-chesapeake-capital/ and https://www.theinvestorspodcast.com/business/14-youre-going-to-make-a-lot-of-money-doing-this-with-jerry-parker-the-full-turtle-story-2of2
- The Real Vision page gives a track record claim: Chesapeake has compounded above 10% a year with only seven down years over 32 years. That is a manager's claim, not an audited figure. https://www.realvision.com/jerry-parker-follow-the-rules-lessons-on-systematic-trend-following
- Quality: Low for rules, medium for the general thesis (the big-winners payoff logic is consistent with the trend-following literature).

### Ernest Chan (Flirting with Models, Better System Trader ep. 012, Chat With Traders ep. 052)
- A third-party summary of his validation standards: in-sample Sharpe at least 1.0 before costs and 0.6 after costs; out-of-sample Sharpe within 30% of in-sample or discard; conservative costs (0.5 to 1.5 ticks per round trip in futures; 2 to 5 basis points per side in equities); paper-trade 20 to 40 sessions before small-capital deployment. https://www.forex.in.rs/ml-tail-hedging
- Machine learning: use purged, embargoed time-series cross-validation (never random shuffling); limit features to economically sensible ones; regularise; a new model must beat the old one net of costs before it gets capital. Kill-switch: disable the ML filter if live hit rate falls more than 10 percentage points below the cross-validated average for 60 days.
- Quality: Medium for the framework (Chan's books carry the same themes), low for the exact thresholds, which come from a secondary write-up.

## 2. Evidence quality

- Strong: nothing in this topic reaches the bar set in CLAUDE.md. None of the sources gives a full out-of-sample test with trade counts, costs and a time-ordered split.
- Medium: process ideas repeated across several independent traders: one-shot out-of-sample tests, simplicity, portfolio-level risk caps, drawdown-linked sizing, incubation before real money, and kill rules.
- Weak: exact numbers from blog paraphrases (heat caps, time-stop bars, RSI thresholds as stated in summaries); marketing claims (55 systems, 10% a year over 32 years).
- Not reached: Top Traders Unplugged and Chat With Traders transcripts (mostly show-note blurbs), Raschke's own interviews on traders.com (not fetched), and Chan's books and the Davey book (not accessed in full). The chatwithtraders.com episode 239 page (Bensdorp) was blocked by the fetch tool and not retried.

## 3. Concrete ideas for Viko

Each idea is a candidate for the lab. None should reach the app without the CLAUDE.md gates (both halves of the 70/30 split, at least 100 trades each, t of at least 2, costs in, and `lab/audit.py`).

### Idea 1: Frozen incubation gate before any new rule goes live (Davey, Chan)
- How it works: a rule that passes the lab goes to paper trading for a fixed window (for example 8 weeks, or 100 closed trades, whichever is later) with no code changes. Compare realised R per trade and hit rate with the lab's expectation (+0.23R, 43% wins). Kill or shelve if the live distribution falls outside a band set before the test.
- Benefit: catches differences between the lab's gap-aware fills and real execution, and enforces the one-shot discipline the owner wants.
- Risks: slow; a small sample of about 1 approval a day may take months to reach 100 trades. Use fewer, longer windows and pre-set bands.
- Test: back-check the current rule's last 12 months of lab trades against a simulated "live" log to set the band width; no new strategy needed.

### Idea 2: Portfolio heat cap and drawdown-linked size cut (Basso, Davey)
- How it works: cap the sum of open initial risk, for example 2.5% to 6% of equity, then cut per-trade risk when drawdown reaches fixed levels (halve at 5%, cut further at 10%). Viko's existing "max open 5 at 0.5%" gives 2.5% heat, so the cap is partly in place already; the drawdown cut is new.
- Benefit: reduces tail losses without reducing trade frequency, which matches the owner's requirement to keep about one approval a day.
- Risks: a drawdown cut may lock in losses if a recovery follows; it changes the outcome distribution without improving the expected R.
- Test: run `lab/audit.py` Monte Carlo with and without the drawdown rule. Keep it only if the 95th-percentile drawdown falls under the 20% flag at the default risk, and the rule does not reduce return per unit of risk on both halves of the data.

### Idea 3: Mean-reversion sleeve as a second, uncorrelated approval source (Bensdorp, Connors)
- How it works: add a daily-stock RSI(2) rule that only buys when the close is above the 200-day average, with RSI(2) below 10, and exits above the 5-day average. Viko's current slice is trend-following (wave-3); a mean-reversion sleeve should be less correlated with it.
- Benefit: Bensdorp's "four quadrants" logic says diversifying across styles smooths the curve. The sleeve may also give more approvals per day.
- Risks: Connors' no-stop version must not be used, because Viko requires a stop on every order. The Nasdaq-100 test had a larger average loser than average winner. Costs were not modelled in the public tests. Gap risk on earnings is documented.
- Test: lab test on the same ~300-market universe, daily, with a stop at 1.5 times ATR, costs in, and 70/30 split. Report the daily-return correlation with the wave-3 sleeve. Adopt only if both halves clear the gate and the correlation is low.

### Idea 4: Clenow-style ranking to pick among the day's candidates, not to filter them (Clenow, Raschke's A/B/C grading)
- How it works: keep Viko's current entry rule, but when more than one candidate fires on the same day, rank them by a volatility-adjusted momentum score (exponential regression slope times R-squared over about 90 days) and approve the top ones. Frequency stays the same; only the order changes.
- Benefit: meets the "keep trades findable" rule because no entries are removed. It could lift edge without cutting trades.
- Risks: correlation between the rank and forward returns was near zero in the one replication found (largest about 0.20). The ranking may add nothing.
- Test: in the lab, compare the realised R of the ranked picks with a random pick from the same day on both halves of the data. Only adopt if the difference is significant (t of at least 2) and holds across market types.

### Idea 5: Time stop for trades that do not progress (Basso, Raschke)
- How it works: exit at market if a daily trade has not reached +1R after N bars (Basso's write-up suggests 20 bars for trend trades). Raschke's version is shorter (3 to 5 bars) but for intraday, which the lab has already rejected.
- Benefit: frees capital and cuts the tail of trades that stall before stopping out.
- Risks: wave-3 trades may need time to develop; a time stop could cut the winners that drive the +0.23R. The owner's trailing-stop exit may already do this job.
- Test: lab test of N in {10, 15, 20, 30} bars on the current rule, with costs, 70/30 split, and report card. Reject if it lowers the edge on either half.

### Idea 6: Live-versus-lab drift monitor with pre-set kill bands (Chan, Davey, Connors' own warning)
- How it works: track rolling 60-day realised R and hit rate for each live rule and compare with the lab expectation. Chan's suggested bands are a 10-point hit-rate drop over 60 days; Davey's version is to shelve a rule whose live equity shape diverges materially from its walk-forward results. Set the band before the first trade.
- Benefit: turns the "app is losing money" question into a measured signal instead of a judgement, and protects the real-money account, which has daily loss limits already.
- Risks: a 60-day window may contain only a few trades for a 1-approval-per-day system; false alarms. Keep the monitor advisory and do not switch rules off automatically, consistent with the rule that the owner decides real-money changes.
- Test: back-fill the monitor on the lab's historical trades to see how often it would have fired in the 70% half and the 30% half.

### Idea 7: Costs-first design check before any idea is tested (Chan, Bensdorp)
- How it works: before a rule is tested, measure the gross edge against assumed costs. Chan's write-up gives a rule of thumb (gross edge at least 2 times estimated costs); Viko's `costs.ts` already applies costs, so this is a check, not a new filter.
- Benefit: quickly rejects ideas whose edge is smaller than their cost, saving lab runs and credits.
- Risks: a rough gate can drop a valid idea that only needs a tighter stop. Use it as a screen, not an approval rule.
- Test: run it on the last 20 lab tests in `lab/research/README.md` and see whether it would have correctly rejected the failed intraday ideas.

## 4. Sources

Secondary write-ups (quality noted in section 2):
- https://algoadvantage.substack.com/p/036-kevin-davey-part-i-its-all-about (Davey, process; secondary)
- https://algoadvantage.substack.com/p/037-kevin-davey-ii-selecting-optimal (Davey, selection; secondary)
- https://www.forex.in.rs/algo-roots-consistency (Davey; third-party, broker ads)
- https://www.forex.in.rs/simple-systems-diversified (Davey; third-party)
- https://www.forex.in.rs/algorithmic-rules-blueprint (Davey; third-party, figures unverified)
- https://chatwithtraders.com/episode/038-kevin-davey-the-development-process-of-an-algo-trading-strategy-from-objectives-to-live-trading (Davey; show notes only)
- https://www.toptradersunplugged.com/captivate-podcast/ttu91-keeping-it-simple-in-trend-following-ft-andreas-clenow-of-acies-asset-management (Clenow; summary)
- https://algoadvantage.substack.com/p/022-andreas-clenow-a-most-private (Clenow; summary)
- https://bettersystemtrader.libsyn.com/013-hedge-fund-manager-andreas-clenow-discusses-cash-vs-risk-allocation-position-rebalancing-and-why-traditional-trend-following-doesnt-work-in-stocks (Clenow; topics only)
- https://chrischow.github.io/dataandstuff/2018-11-10-how-not-to-invest-clenow-momentum (Clenow momentum replication; one author)
- https://www.forex.in.rs/serenity-trend-discipline (Basso; third-party)
- https://www.turtletrader.com/trader-basso/ (Basso; Covel's site)
- https://algoadvantage.substack.com/p/025-laurens-bensdorp-balancing-55 (Bensdorp; summary)
- https://chatwithtraders.com/episode/292-laurens-bensdorp-running-55-systematic-trading-strategies-simultaneously (Bensdorp; blurb)
- https://chartschool.stockcharts.com/table-of-contents/trading-strategies-and-models/trading-strategies/rsi-2 (Connors RSI(2); StockCharts, secondary)
- https://www.mql5.com/en/articles/17636 (Connors-based variants on US500 M30, 14-month test; broker-platform article, no costs)
- https://cxoadvisory.com/technical-trading/a-few-notes-on-short-term-trading-strategies-that-work (Connors research summary; paywalled)
- https://backtest.substack.com/p/the-2-period-rsi-a-simple-system (RSI(2) replication on Nasdaq-100, about 20 years)
- https://www.antoinebuteau.com/lessons-from-linda-bradford-raschke/ (Raschke; third-party)
- https://www.forex.in.rs/raschke-tape-reading (Raschke; third-party, unverified)
- https://www.realvision.com/jerry-parker-follow-the-rules-lessons-on-systematic-trend-following (Parker; track-record claim)
- https://www.toptradersunplugged.com/captivate-podcast/ttu145-all-in-on-trend-following-ft-jerry-parker-founder-of-chesapeake-capital/ (Parker; topics only)
- https://www.theinvestorspodcast.com/business/14-youre-going-to-make-a-lot-of-money-doing-this-with-jerry-parker-the-full-turtle-story-2of2 (Parker; topics only)
- https://www.forex.in.rs/ml-tail-hedging (Chan; third-party)

Not reached or blocked: chatwithtraders.com episode 239 (Bensdorp; blocked by the fetch tool, not retried); Linda Raschke interviews on traders.com and lindaraschke.net; Davey's book; Chan's and Clenow's books.
