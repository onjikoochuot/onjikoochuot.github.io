# 10 - Portfolio of strategies: what combining edges would do for Viko

Researcher 10 of 30. Research only; no repo files touched. All numbers marked "computed" come from my Python script (`/home/claude/scratch/ens.py`), not from mental arithmetic. Assumptions behind them are stated.

## 1. Findings

### 1.1 The fundamental law, and why it matters more than win rate
- Grinold-Kahn: expected information ratio (IR) = IC x sqrt(breadth). IC is the correlation between forecasts and outcomes. Breadth is the number of INDEPENDENT decisions per year. Source: [CFI summary](https://corporatefinanceinstitute.com/resources/capital-markets/fundamental-law-of-active-management/).
- Two caveats from the same page: the law ignores transaction costs, and independence "cannot be precisely measured" without estimation error. For Viko both matter. 300 markets is not 300 bets, and costs eat the thin edge.
- Breadth is the cheap lever. Skill (IC) on a daily chart is tiny and hard to raise. Doubling independent bets raises IR by 1.41x with no extra skill.
- Computed: effective bets N_eff = N / (1 + (N-1) x rho). With 300 markets and average pairwise correlation 0.3, N_eff is about 3.3. At 0.1 it is about 9.7. Viko's approved trades are long-only, above the EMA200, mostly equities, so they share market beta. Its real breadth is probably 3 to 10 bets, not ~250 trades a year. The 975 trades therefore give less confidence than the t-statistic implies (computed naive t = 5.1 using per-trade sd of about 1.42R, derived from 43% wins at +0.23R and a fixed average win of 1.86R; real sd is likely higher because trailing exits vary).

### 1.2 What multi-strategy shops and CTAs actually do
- AQR (Hurst, Ooi, Pedersen), trend following 1880-2016 across 67 markets (29 commodities, 11 equity indices, 15 bonds, 12 currencies): per-market Sharpe averages about 0.4, yet the combined strategy reached net Sharpe 0.76 and 11.0% net return at 9.7% vol, positive in every decade, near-zero correlation to stocks and bonds, positive in 8 of the 10 worst 60/40 drawdowns. Sources: [paper](https://fairmodel.econ.yale.edu/ec439/hurst.pdf), [Swedroe summary](https://www.etf.com/sections/index-investor-corner/swedroe-why-financial-trends-persist).
  Read: 0.4 per market to 0.76 combined is the breadth effect in the wild. The weak per-market edge is the same size as Viko's.
- Moskowitz-Ooi-Pedersen time series momentum used 58 liquid futures; the diversified portfolio had little exposure to standard factors and did best in extreme markets ([SSRN](https://papers.ssrn.com/abstract=2089463)).
- Man Group's work says broader market sets raise diversification benefit (sum of vols over portfolio vol) and that alternative markets deliver higher Sharpe than traditional ones ([Man](https://www.man.com/insights/trend-following-optimal-market-mix)). The page text gave no numbers.
- Pod shops (Millennium, Citadel style): a pod's risk is cut at roughly 5% drawdown from its high-water mark, and the book is closed at about 7.5-10%. They reward Sharpe over raw return ([Substack summary](https://youngandcalculated.substack.com/p/what-senior-pms-at-multi-managers), paywalled, only these figures visible). The transferable idea is per-strategy drawdown budgets, not the leverage.
- Rob Carver (retail-friendly systematic author): an instrument diversification multiplier of about 2.2 for 8-14 instruments, up to 2.5 above 30; his example system Sharpe of 0.24 rises to more than double with 15+ instruments and above 0.6 at 30 ([summary](https://the7circles.uk/?p=27875)). He also uses a cost "speed limit" so that a rule is dropped if costs eat too much of its edge.

### 1.3 Allocation methods: keep it simple
- DeMiguel-Garlappi-Uppal: none of 14 optimised models consistently beat equal weight (1/N) out of sample on 7 datasets. Mean-variance would need roughly 3,000 months of data for 25 assets ([paper page](https://econpapers.repec.org/RePEc:oup:rfinst:v:22:y:2009:i:5:p:1915-1953)). Estimation error kills the optimiser.
- López de Prado's HRP beat CLA (a minimum-variance optimiser) out of sample in Monte Carlo and was less risky than classic risk parity ([SSRN](https://papers.ssrn.com/abstract=2708678)). Only the abstract was read; I could not verify its claims against inverse-variance in the independent literature.
- A managed-futures case (47 markets): optimisation raised the number of independent bets from 6.85 (inverse-vol) to 13.01, a Sharpe multiplier of about 1.38 in static data, and 1.51 on rolling data 1988-2018 ([Advisor Perspectives](https://www.advisorperspectives.com/articles/2018/11/12/portfolio-optimization-and-the-sharpe-multiplier-a-case-study-on-managed-futures)). This is in-sample-ish advocacy for optimisation, which DeMiguel contradicts out of sample.
- Practical ranking for a tiny retail account: equal risk per strategy or inverse-vol (both need only volatility, a very stable estimate) first; HRP only once there are 5+ streams with 3+ years of live history; never mean-variance.

### 1.4 Crisis correlations
- T. Rowe Price (2018): US vs non-US stock correlation was about +87% in the worst 1% of US selloffs but about -17% in the best 1% of rallies; a diversified portfolio's equity beta rose from 0.65 to 0.95 in 2008; hedge-fund correlation jumped about +33% in financial crises. Government bonds and momentum/trend strategies held up better; carry and small-cap tilts did not ([PDF](https://www.troweprice.com/content/dam/ide/articles/pdfs/2018/q4/when-diversification-fails.pdf)).
- Lesson: diversify by RETURN SOURCE (trend, carry, mean reversion, cash/bonds), not by ticker. Ten long equity names are one bet in a crash.
- Computed crude stress (20-day crisis, each stream down 0.3 daily-sigma per day, vol doubled): 5th percentile loss for the equal-weight basket, in units of one stream's annual vol, is -1.30 for 1 stream; with 5 streams -0.99 if crisis correlation is 0.3, but -1.27 if it is 0.9. So at crisis correlation 0.9 five streams give almost no tail relief. Diversification helps normal drawdowns, not the tail.

### 1.5 The trend filter as a free diversifier (Faber)
- Faber's 10-month moving average rule on the S&P 500, 2006-2016: vol 7.4% vs 14.7%, max drawdown 16.7% vs 51%, Sharpe 0.80 vs 0.45; on a five-asset-class basket Sharpe 0.59 vs 0.19 and drawdown 9.5% vs 46%. It also underperformed stocks six of the following eight years ([Swedroe](https://www.etf.com/sections/index-investor-corner/swedroe-why-financial-trends-persist)).
- Viko's "close above EMA200" is already this idea. The point: the same rule applied to forex, bonds, gold, crypto and commodities as separate slots is breadth Viko currently throws away (it excludes crypto and forex).

### 1.6 Computed combinations of Viko's edge with hypothetical edges
Assumptions: all streams have equal Sharpe; pairwise correlation rho is a guess I vary. The Viko stand-alone Sharpe is unknown because it has no daily equity series here. I use 0.5 and 0.8 as plausible bracket values (not measured).

Combined Sharpe (equal-risk weights), base SR 0.5:

| streams | rho 0 | 0.1 | 0.3 | 0.5 | 0.8 |
|---|---|---|---|---|---|
| 1 | 0.50 | 0.50 | 0.50 | 0.50 | 0.50 |
| 2 | 0.71 | 0.67 | 0.62 | 0.58 | 0.53 |
| 3 | 0.87 | 0.79 | 0.68 | 0.61 | 0.54 |
| 4 | 1.00 | 0.88 | 0.73 | 0.63 | 0.54 |
| 5 | 1.12 | 0.94 | 0.75 | 0.65 | 0.55 |

Base SR 0.8: 3 extra streams (4 total) at rho 0.1 give 1.40; at rho 0.3, 1.16; at rho 0.5, 1.01.

Monte Carlo, 5 years, 10% target vol, daily Gaussian returns (computed; ignores fat tails, so drawdowns are understated):

| setup | ann. return | 95th pct max drawdown | P(loss after 5y) |
|---|---|---|---|
| 1 stream SR 0.5 | 5.0% | 33.8% | 13.3% |
| 2 streams SR 0.5, rho 0.1 | 6.7% | 29.9% | 6.5% |
| 3 streams | 7.9% | 27.9% | 3.9% |
| 5 streams | 9.4% | 25.4% | 1.6% |
| 5 streams, rho 0.5 | 6.4% | 31.0% | 7.8% |
| 5 streams, rho 0.8 | 5.4% | 33.1% | 11.1% |
| 1 stream SR 0.3 | 3.0% | 39.2% | 25.0% |
| 4 streams SR 0.3, rho 0.2 | 4.8% | 34.7% | 14.4% |

Takeaways:
1. Going from one stream to three genuinely uncorrelated ones about doubles the chance of being profitable over 5 years in this model (13% loss odds to 4%) and trims the drawdown about a sixth.
2. Correlation is everything. Five streams at rho 0.8 are almost one stream.
3. Detection time: with SR 0.5 you need about 16 years for t = 2; SR 0.8 about 6 years; SR 1.0 about 4 years (computed 4 / SR^2). A single stream cannot be validated live in a human-relevant time. A blend at SR 1.0+ can be. This explains the owner's experience of "losing money" with no way to tell noise from failure.
4. Note the project rule for 95th-percentile drawdown above 20% as a flag. Even five good streams at a 10% vol target breach it in this Gaussian model; running at lower vol (about 5%) is the corresponding fix. Actual Viko risk is 0.5% per trade, so check what annualised vol the book really runs at.

## 2. Evidence quality
- Strong: trend following across many markets (AQR 136 years, 67 markets; peer-reviewed lineage). The breadth law as a mathematical identity. 1/N versus optimisers (peer reviewed, 7 datasets).
- Moderate: Faber timing (single author, mostly large US asset classes, mean-reverting recent years); correlation-in-crisis (T. Rowe is an asset manager's note citing academics).
- Weak: HRP superiority (author's own simulation); the 1.38-1.51 optimisation multiplier (promotional, in-sample); pod-shop drawdown numbers (paywalled blog); Carver numbers (secondary summary, I flagged one figure that looked inconsistent and did not use it).
- My own tables are model outputs with assumed Sharpe and rho, not evidence about Viko. They show direction and size of effect only.
- Not verified: how much of Viko's 975 trades overlap in time and sector (needs the lab data).

## 3. Concrete ideas for Viko

### Idea 1 - Measure Viko's real breadth first (cheap, do before anything)
- How: from lab trade logs build a daily R-per-day return series (add each open trade's mark-to-market). Compute (a) pairwise correlation of trades by market group, (b) the effective number of bets = (sum of variances / portfolio variance) or the first-principal-component share, (c) a market-beta regression against SPY (and against each market's own index), (d) the stand-alone annualised Sharpe at 0.5% risk.
- Benefit: tells us whether the edge is a true 1-bet stock-beta exposure. If beta explains most of the P&L, the "edge" is partly long-equity drift and a drawdown in a bear market will hit every open trade together.
- Risk: none. Test: a script in `lab/` with the owner's two-period rule (older 70%, newer 30%).

### Idea 2 - Strategy "sleeves" with a fixed risk budget each
- How it works: the app becomes 3-4 sleeves, each with its own rules, own markets, own drawdown budget and own paper track record. Starting point: Sleeve A = current daily wave-3 (equities/indices/commodities). Sleeve B = daily trend-filter long-or-flat on crypto and forex pairs using the same EMA200 and breakout logic (currently excluded; test separately, per Faber the idea works across asset classes). Sleeve C = slower trend following on 10-20 liquid ETFs/futures-proxies (weekly or monthly 10-month MA, Faber style). Sleeve D = a short or defensive sleeve (e.g. long gold/bond ETF when equities lose EMA200) so something pays when A is flat or losing.
- Benefit: a 3-4 stream blend at rho 0.1-0.3 lifts Sharpe about 1.4-1.6x per the table, and a blend validates in a few years instead of 16.
- Risk: sleeves B-D may have no edge after costs (the lab already killed intraday and crypto/forex in this slice). Only ship a sleeve that passes the existing evidence bar. Forex carry/trend after Kenyan broker spreads may fail.
- Test: run each as its own lab experiment, then compute the correlation of daily sleeve returns on the 70/30 split. Keep a sleeve only if its correlation to A is below about 0.4 on the new 30% and it adds Sharpe to the blend.

### Idea 3 - Equal-risk (or inverse-vol) sleeve weights; no optimiser
- How: weight each sleeve so its expected volatility contribution is equal, e.g. each sleeve gets 1/N of the total risk budget (replace "0.5% per trade everywhere" with "sleeve budget / expected simultaneous trades"). Re-estimate weights quarterly using trailing 12-month vol only, never returns.
- Benefit: robust (DeMiguel: 1/N is hard to beat); avoids overfitting; easy to explain on a phone screen.
- Risk: inverse-vol overweights sleeves in quiet markets right before a vol spike. Cap any sleeve at 40% of risk.
- Test: in the lab, compare equal-risk vs inverse-vol vs (once there is data) HRP on the 30% holdout. If HRP does not beat equal-risk by a clear margin, keep equal-risk.

### Idea 4 - Pod-style drawdown governors per sleeve, plus a correlation circuit-breaker
- How: each sleeve has its own "stop for the sleeve" rule: cut its risk 50% at -5% from its own equity high, and pause at -8 to -10% until the owner confirms (mirrors pod shops). Add a portfolio rule: if the 20-day average pairwise correlation of open positions exceeds a threshold (e.g. 0.6) or more than N positions are in the same cluster, new entries are throttled and the risk per trade shrinks. Fits the existing `MAX_OPEN` = 5 and the 3% daily loss limit, but adds a "cluster cap" (e.g. max 2 per sector/market type, since crises make equities one bet).
- Benefit: diversification works in normal times, the governor protects when it fails (T. Rowe: trend and defensive strategies hold, ticker diversification does not).
- Risk: cutting after a drawdown locks in losses if the edge recovers; costs approvals. Test by replaying the old trade logs with the governor and checking 95th-percentile drawdown and frequency against the "about one approval a day" goal.

### Idea 5 - Report the BLEND on one screen, and judge by blend Sharpe, not by single-trade outcomes
- How: the home screen shows combined equity, rolling 12-month Sharpe, and each sleeve's contribution, with a "live vs lab" warning band (live results outside the lab's 90% Monte Carlo band flag the sleeve). The owner's feeling of losing money comes from small samples: SR 0.5 means a 13% chance of being down after five years even when the edge is real.
- Benefit: stops premature rule changes; decision rule: act only when live results fall outside the Monte Carlo band.
- Risk: a band can hide a real failure; keep a hard stop in Idea 4.
- Test: simulate on lab trades how often a true-edge sleeve would have been flagged falsely.

### Idea 6 - Add the cash/bond sleeve as the "do nothing" asset
- How: when sleeves are flat, hold the unused risk budget in a short-term bond/T-bill ETF or money-market equivalent instead of idle cash. Treat this as the default exposure, with trades as overlays (the Faber structure).
- Benefit: removes the pressure to force one trade a day; it adds low-risk carry. 
- Risk: the real-money path from Kenya may be complex (broker access to US ETFs, FX costs, T-bill vs Kenyan treasury yield, KES risk). Check the broker before anything is built; simply a paper-only study at first.
- Test: add it to the blend table above as a zero-correlation, low-return stream and see how the 95th-percentile drawdown changes.

### Idea 7 (optional) - Use the same signal across more independent slots, not more indicators
- How: the owner's rule favours one signal type at a time. Rather than adding more signal types, add more independent markets for the same signal, but cluster them first (hierarchical clustering on return correlation as HRP does) and cap trades per cluster. This gives breadth without new research.
- Risk: only helps if the edge exists in those clusters; the lab already found it only works in stocks/funds/indices/commodities.

## 4. Sources
1. CFI, fundamental law: https://corporatefinanceinstitute.com/resources/capital-markets/fundamental-law-of-active-management/
2. Hurst-Ooi-Pedersen, A Century of Evidence on Trend-Following: https://fairmodel.econ.yale.edu/ec439/hurst.pdf (AQR page: https://www.aqr.com/insights/research/journal-article/a-century-of-evidence-on-trend-following-investing)
3. Swedroe/ETF.com on Faber and AQR figures: https://www.etf.com/sections/index-investor-corner/swedroe-why-financial-trends-persist
4. Moskowitz-Ooi-Pedersen, Time Series Momentum: https://papers.ssrn.com/abstract=2089463
5. Man Group, trend following market mix: https://www.man.com/insights/trend-following-optimal-market-mix
6. DeMiguel-Garlappi-Uppal: https://econpapers.repec.org/RePEc:oup:rfinst:v:22:y:2009:i:5:p:1915-1953
7. López de Prado, HRP: https://papers.ssrn.com/abstract=2708678
8. Advisor Perspectives, Sharpe multiplier: https://www.advisorperspectives.com/articles/2018/11/12/portfolio-optimization-and-the-sharpe-multiplier-a-case-study-on-managed-futures
9. Carver summary: https://the7circles.uk/?p=27875
10. T. Rowe Price, When Diversification Fails: https://www.troweprice.com/content/dam/ide/articles/pdfs/2018/q4/when-diversification-fails.pdf
11. Pod-shop risk summary: https://youngandcalculated.substack.com/p/what-senior-pms-at-multi-managers
12. Computation script: /home/claude/scratch/ens.py (assumed Sharpe and rho; Gaussian returns)
