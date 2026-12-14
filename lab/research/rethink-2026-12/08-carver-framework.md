# 08 - Robert Carver's systematic framework: what Viko can borrow

Research only. Compiled 14 Dec 2026. Caveat up front: the web-search budget ran out after 3 searches, and several fetches (GitHub raw docs, defaults.yaml, qoppac 2016/03, 2021/09, 2021/10) were refused by the permission layer. Everything marked VERIFIED was read from a fetched page this session. Everything marked FROM MEMORY comes from my background knowledge of the books and must be re-checked before it drives a decision. No podcast/Reddit transcripts were reached, so the "interviews" part of the brief is not covered.

## 1. Findings

### 1.1 Continuous forecasts instead of binary signals (VERIFIED)
- Carver's blog post "Do non-binary forecasts work" tests whether position size should scale with signal strength. Answer: yes. Pooled across instruments, EWMAC 16/64 shows significant slopes in every forecast bucket (bucket t-stats about 10.4, 13.5, 16.0; first-to-last about 35.7). Every other EWMAC speed tested passed. Carry passed with a first-to-last t of about 41. [qoppac 2020/07]
- Uncapped forecasts show reversion in the extreme tail (Eurodollar example). Capping at -20/+20 makes the response roughly linear. He floats cutting the cap to about 12 for slow rules but did not test it. [qoppac 2020/07/do-non-binary-forecasts-work]
- Forecasts are scaled so the average absolute value is 10; the cap of 20 is double that and clips roughly 10% of values if forecasts were Gaussian. Default scalar estimation: pool across instruments, take cross-sectional median of absolute forecast, average over time, expanding window, 2-year minimum, backfill. [qoppac 2016/01]
- Published pooled scalars for the breakout rule (to target |forecast| = 10): 0.714 (10-day), 0.791 (20), 0.817 (40), 0.837 (80), 0.841 (160), 0.834 (320). [qoppac 2020/05]. Scalar for ewmac2_8 was about 12-13 per instrument; carry scalars were noisy (10 to 58) on short history. [qoppac 2016/01]
- FROM MEMORY (unverified here): EWMAC pooled scalars are roughly 10.6 (2/8), 7.5 (4/16), 5.3 (8/32), 3.75 (16/64), 2.65 (32/128), 1.87 (64/256). Each EWMAC forecast = (fast EMA minus slow EMA) / daily price volatility, times the scalar. Slow EMA = 4x fast EMA.

### 1.2 Combining many weak rules (VERIFIED, process details)
- Forecast weights come from portfolio optimisation over rule returns: bootstrap or shrinkage, weekly returns, expanding window. Shrinkage defaults: SR shrunk 0.90, correlation shrunk 0.50 (he shrinks the mean far more than the correlation). Weights smoothed with a 125-step EWMA. Negative correlations floored at zero. [sekolahbelogger mirror of qoppac 2016/01 "correlations, weights, multipliers"]
- Forecast diversification multiplier (FDM): based on pooled weekly correlations between forecasts, negative correlations floored at zero "to avoid very large multipliers", smoothed with a 125-step EWMA, defaults to 1.0 with too little data. Target is the same average absolute forecast of 10. Higher correlation between rules gives a smaller multiplier. [same]
- Instrument weights optimised the same way; newly added instruments get half their average weight under cleaning; missing correlations are replaced by the average correlation. [same]
- A QuantConnect research note on a Carver-style 19-future system: 60% trend / 40% carry, FDM re-targeted to 10, cap +/-20, carry scalar 23; the combined trend+carry version reached Sharpe 0.749, and a volatility-regime multiplier (2.0 in very quiet markets down to 0.5 in very turbulent ones) lifted it to 0.944 over 2020-2023. Third-party, short, in-sample; treat as illustration only. [QuantConnect 15989]
- FROM MEMORY: "Systematic Trading" recommends starting with fixed weights (equal by group), handcrafted not optimised, because optimised weights overfit. I regard this as his strongest practical advice for a small, noisy dataset.

### 1.3 Costs: the "speed limit" and turnover (VERIFIED)
- Rule of thumb: never spend more than about a third of expected pre-cost Sharpe on costs; he quotes roughly 0.13 SR units per year as the maximum cost budget for a typical instrument (0.10 in another book). Realistic median single-instrument Sharpe is about 0.30-0.40, which is why. [qoppac 2023/02, 2020/05]
- Cost examples in SR units per round trip: crude oil about 0.21, Nasdaq about 0.057, Korean 3-year bond about 1.5. An unsmoothed 4-day breakout in crude trades about 193 times a year and would burn about 0.40 SR in costs. [qoppac 2020/05]
- Turnover by lookback (37 futures, average per year): 10 days 88.9, 20 days 41.3, 40 days 20.1, 80 days 9.8, 160 days 4.6, 320 days 2.1. Smoothing a 250-day breakout with a 63-day smooth cut turnover from 28.8 to 3.6. [qoppac 2020/05]
- S&P 500 single-instrument turnover, buffered: fast EWMAC4 about 50 per year, slow EWMAC64 about 7. Buffering cut fast-rule turnover about 17% and the slowest rule's about 30%. With 50 instruments, buffering plus cost-penalised optimisation cut turnover by half to two thirds. [qoppac 2023/02]
- Conclusion of the 2023 post: do not trade fast rules everywhere to "buy diversification"; trade fast rules only where instrument costs allow it. Letting expensive instruments trade faster rules makes the whole strategy faster and worse. [qoppac 2023/02]

### 1.4 Buffering and sizing (VERIFIED)
- Static buffer: 10% of the average position (the position you would hold at a constant forecast of +10). Only trade when the optimal position leaves that band, and then only to the edge of the band. Example: unrounded +2.3 with a two-contract-wide buffer gives a range of +1 to +3. Buffering cuts turnover without hurting performance unless the buffer is too wide. [qoppac 2021/11]
- Risk target: 25% annualised in his futures backtests; realised averaged 23.7%. [qoppac 2020/05 - the page labelled 2016/05 in my fetch]
- Risk overlay (cut leverage when portfolio risk is abnormal): caps of 2.0x target at normal risk, 4.0x on correlation risk, 6.0x on the 99th-percentile vol measure. It costs about 3% a year of return and the same of risk, slightly reduces skew and drawdown. [qoppac 2016/05 page]
- Portfolio of 100+ futures: Sharpe about 1.29 net (dynamic optimisation) versus 1.28 (static 34-instrument benchmark); costs about 1.4-1.7% a year; his own system backtests about 20% a year before costs at about 25% volatility. [qoppac 2021/11, 2020/05]
- Important honesty point: those Sharpes rest on 100+ instruments over decades with carry on every one. A 20-30 instrument retail universe should expect much lower (Carver's own median single-instrument figure of 0.3-0.4, scaled up by diversification, is the sane reference).

### 1.5 Small accounts / Leveraged Trading (partly verified)
- VERIFIED (7circles summary of chapter 1): the book's starter system needs around GBP 1.1K, which the reviewer thinks is too little to open an account with; the earlier book needed about GBP 100K. Futures are cheaper than spread bets but spread bets win on UK tax. Leverage factor = exposure / deposit; margin % is its reciprocal. Carver's own data costs are about 0.003% of his account. [the7circles.uk]
- FROM MEMORY: the book advises choosing instruments whose risk-adjusted cost per trade is low (about 0.01 SR or less per trade), sizing the position so that the minimum tradable unit is not a large fraction of the intended risk, and trading few instruments (often 1-5) with a handful of rules (a few EWMAC speeds plus carry where it exists). Its risk target for retail is lower than the futures book (around 20-25%, cap on leverage), and it explicitly warns that a risk target above about 25-30% has a high chance of ruin for non-professionals. Also: prefer slower trend speeds and "stop worrying about stops" - exits come from forecast shrinking.
- NOT VERIFIED: any figure for retail-account minimum size beyond the above; the CMC Markets page I fetched had no such numbers.

## 2. Evidence quality
- Strong: the mechanics (vol-normalised signals, cap, scaling, buffer, speed limit) are well documented, internally consistent, and published openly with code. The non-binary test uses large pooled samples (t-stats 10-40). Cost arithmetic is simple and checkable.
- Moderate: portfolio Sharpes of about 1.3 come from the author's own backtests on his own universe, with hindsight in rule selection, mostly futures. Not independently audited here. Out of sample, trend following was weaker after 2009 for most CTAs.
- Weak/absent: nothing in Carver's work tests Elliott Wave/Wyckoff, crypto, forex CFDs with retail spreads, or a phone-driven workflow. All crypto/CFD application is extrapolation. The QuantConnect numbers are three years, 19 futures, tuned.
- Key caution: Carver's edge is mostly diversification across many uncorrelated instruments, cheap costs, and slow turnover, not a clever entry. Viko's lab already found a daily trend/above-200-EMA slice works (+0.23R) and intraday does not; that is consistent with Carver's cost/speed-limit logic and gives it independent support.

## 3. Concrete ideas for Viko

### Idea 1 - Replace binary approval with a signed, capped forecast per market per day
How: for each daily-chart market compute forecast = scalar x (EMA_fast - EMA_slow) / (ATR-style daily price vol), for 3 speeds (for example 16/64, 32/128, 64/256), cap each at +/-20, calibrate the scalar from Viko's own pooled data so mean |forecast| = 10. Keep Viko's existing filter (above EMA200, wave-3, stocks/indices/commodities) as one extra forecast (or as a gate) instead of the sole trigger. A market then shows a number from -20 to +20, not an approve/reject.
Benefit: more candidates per day (owner wants about one approval per day); position size shrinks as conviction falls, so the many marginal days lose less and the strong days earn more. Binary rules throw this information away; Carver's pooled test shows a monotonic payoff by forecast bucket.
Risks: scalar estimation wobbles on short history; crypto/forex behaviour differs; continuous sizing needs more capital to be granular on a small account.
Test: per the project rules, bucket Viko's existing historical signals by forecast size on the older 70% and newer 30%, per market; require t >= 2 in each half and 100+ trades. Replicate Carver's 4-bucket slope test. Compare R per trade and Sharpe versus the current binary rule after costs.

### Idea 2 - Combine a few weak rules with fixed (handcrafted) weights plus an FDM
How: build 3 families only: trend (EWMAC 3 speeds), a breakout (for example 80/160-day, scalars 0.837/0.841 from Carver), and a carry-like or momentum-of-relative-strength proxy where data exists (crypto funding rate, FX swap, index vs cash). Weight equally by family (handcrafted), compute the FDM from rolling correlations (floor negatives at zero, cap multiplier, smooth), then rescale combined forecast to mean |10| and cap at 20. Wave-3 detection becomes one input among others, not the only gate.
Benefit: independent weak edges average out; Carver's FDM raises combined forecast size only as much as diversification actually exists. Reduces the all-or-nothing nature that has been hurting.
Risks: overfitting if weights are optimised; rules correlate more in crises; carry data for Viko's brokers is hard to source.
Test: add each rule one at a time, keep only if the combined version improves both halves of the data; log every dropped test in lab/research/README.md; run lab/audit.py Monte Carlo (95th-percentile drawdown must stay under 20% at default risk).

### Idea 3 - Volatility-targeted portfolio sizing instead of fixed-percent stops
How: size every position as: (capital x risk target x instrument weight x IDM x forecast/10) / (price vol in account currency). Choose a modest portfolio risk target (try 10-15% a year, far below Carver's 25% futures figure because the account is small and the owner is stressed by losses), and let the engine hold 5-15 simultaneous positions across uncorrelated markets rather than 1-2 concentrated ones. Compute the instrument diversification multiplier from rolling correlations (floor negatives, smooth, cap about 2).
Benefit: automatic de-risking in volatile periods, one dial (risk target) instead of per-trade risk, drawdown becomes predictable. Equalises contribution across stocks, gold, indices.
Risks: leverage creep when correlations spike (use Carver's risk overlay: cut size if estimated portfolio vol exceeds a multiple of target); minimum lot sizes on small accounts distort sizing; stop distances should still exist as a safety net.
Test: replay history with the portfolio engine versus today's fixed 0.5%-risk-per-trade; compare CAGR, max drawdown, 95th-percentile Monte Carlo drawdown, and the MAX_OPEN=5 constraint's cost. Run realised-vol versus target to check it hits within a few points.

### Idea 4 - Position buffering and a cost "speed limit" gate on every instrument
How: before any market is allowed to trade a rule, compute its round-trip cost in Sharpe units (spread plus commission, divided by daily vol, times expected turnover per year). Reject rule/instrument pairs whose annual cost exceeds about 0.10-0.13 SR (Carver's limit; one third of expected pre-cost SR). Then trade only when current position is outside a 10%-of-average-position band around the target, moving only to the band edge. Trailing exits become "forecast has fallen" rather than hard trailing stop alone.
Benefit: this is where small accounts lose money. Viko's intraday failures, and likely any 5-minute gold idea, die at this gate on paper before any capital is spent. Buffering cuts turnover 17-30% in single markets and up to half or more in portfolios.
Risks: buffers delay exits; poor on gap events; thresholds are calibrated on futures, so Viko's own cost table (app/src/engine/costs.ts) must be used.
Test: per market, run the engine with and without the gate/buffer using the same costs; accept only if net R/Sharpe improves on both halves.

### Idea 5 - Small-account design: fewer, cheaper, slower; use fractional/CFD sizing sensibly
How: from Leveraged Trading: rank every scanned market by risk-adjusted cost per trade and by minimum position as a share of intended risk; enable only markets where the minimum lot risks no more than the intended risk (on a small account most single stocks and some indices fail). Use daily bars only (turnover under about 10/year per rule); drop crypto/forex unless the lab shows an edge after costs on both halves. Show the owner a clear "minimum account size per market" column in the app.
Benefit: stops the app suggesting trades the account cannot size properly, which silently turns a 0.5% risk into 2%+. Aligns with the existing finding that only the daily slice works.
Risks: universe shrinks; fewer markets means less diversification (Carver's diversification benefit relies on many); limited by broker contract specs.
Test: compute achieved versus intended risk across the last year's actual approvals; quantify how many would have been oversized.

### Idea 6 - Add a forecast-based exit and a risk overlay
How: close or reduce a position when its forecast falls below a threshold (for example under +3 after being above +10), rather than only trailing stop/target 2. Add a portfolio-level overlay: if estimated portfolio risk (30-day vol, 120-day correlations, per Carver's windows) exceeds 2x target, scale all new sizing down.
Benefit: gradual de-risking replaces cliff exits; overlay protects against correlated crashes.
Risks: target-2 exit rule was an owner decision (30 Nov); changing it needs the lab. Overlay cost in Carver's test was about 3% a year of return.
Test: A/B against the current SPLIT_AT_T1 exit rule using the lab's gap-aware fills.

### Idea 7 - Treat Elliott/Wyckoff as a research-gated forecast, not a gate
How: encode wave-3 state and Wyckoff phase as numeric inputs (for example +1/0/-1 scaled by scalar to mean |10|), add to the forecast mix with zero weight until the lab proves positive marginal contribution on both data halves.
Benefit: keeps the owner's methodology without letting it dictate all trades; the data decides its weight.
Risks: wave counting is subjective and may add noise; any weight above zero needs t >= 2 evidence.
Test: marginal-contribution test (add to the Idea 2 combo; keep only if it improves out-of-sample Sharpe).

## 4. Suggested order and the single biggest change
1. Idea 4 first (cost gate) - cheapest to test, rules out money-losers.
2. Idea 1 (continuous forecasts) - re-use existing trade logs.
3. Idea 3 (portfolio vol sizing) - largest structural change.
Honest expectation: with a small, correlated retail universe, a Carver-style engine will not reach Sharpe 1.3. A realistic target after costs is 0.4-0.7 portfolio Sharpe on daily bars; the main gain is smoother drawdowns and more trades found per day, not a bigger edge.

## 5. Sources
VERIFIED (fetched):
- https://qoppac.blogspot.com/2020/07/do-non-binary-forecasts-work.html (and https://qoppac.blogspot.com/2020/07)
- https://qoppac.blogspot.com/2016/01/pysystemtrader-estimated-forecast.html
- https://sekolahbelogger.blogspot.com/2016/01/correlations-weights-multipliers.html (mirror of Carver's Jan 2016 post)
- https://qoppac.blogspot.com/2023/02/fast-but-not-furious-do-fast-trading.html
- https://qoppac.blogspot.com/2021/11
- https://qoppac.blogspot.com/2020/05
- https://qoppac.blogspot.com/2016/05
- https://www.quantconnect.com/research/15989/futures-trend-following-and-carry-in-different-risk-regimes/
- https://the7circles.uk/?p=27818
- https://cmcmarkets.com/en-gb/opto/trader-tales-robert-carvers-leveraged-trading (low value; no numbers on risk or minimum size)
BLOCKED / NOT READ (retry later): https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/docs/backtesting.md, https://github.com/robcarver17/pysystemtrade/blob/master/docs/backtesting.md, https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/sysdata/config/defaults.yaml, https://qoppac.blogspot.com/2016/03/, https://qoppac.blogspot.com/2021/09, https://qoppac.blogspot.com/2021/10 (dynamic optimisation for small accounts - most relevant to Viko).
GAPS: no Top Traders Unplugged/YouTube/Reddit material; no Carver crypto work; no retail-CFD cost stats. Follow-up searches are needed if the owner wants these.
