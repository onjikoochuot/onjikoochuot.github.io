# 07 - Position sizing and portfolio risk as a source of edge (for Viko)

Scope note: I ran out of web-search budget part-way (about 12 searches and 10 page fetches, not 20-40). One Carver page (the 2014 "billionaires and bricklayers" Kelly post) was blocked by a permission prompt, so anything I say about Carver and Kelly is NOT verified here. All simulation numbers below come from my own Python (scripts in /tmp/r07, not in the repo). The simulations use a simplified trade model, so treat them as illustrations, not lab results.

## 1. Findings

### 1a. The Viko-like baseline, computed
Model: 43% wins, expectancy +0.23R after costs. That implies an average win of 1.86R against a loss of exactly -1R (0.43 x 1.86 - 0.57 = 0.23).

- Full Kelly for that bet is 12.4% of the account risked per trade. Viko's 0.5% is about 4% of full Kelly (1/25). That is extremely timid, which matters in two opposite ways (see 1f).
- Growth per 100 trades if the edge is real and trades are sequential: 0.5% risk gives +11.9%; 1% gives +24.6%; 2% gives +52%; 5% gives +146%; the growth-maximising 12% gives +297%; 20% (past Kelly, overbetting) falls back to +142%.
- Standard error of the mean on 975 trades is about 0.045R if R is two-valued. So the lab's +0.23R has a 95% interval of roughly +0.14R to +0.32R. This is optimistic: real R has fatter spread (trailing exits, gaps), and the 975 trades overlap in time and are correlated, so effective sample size is smaller.
- Kelly is hypersensitive to the edge estimate: at the low end (+0.14R) Kelly is 7.6%, at the high end (+0.32R) 17.1%. The Kelly literature says errors in expected-return estimates matter far more than errors in variance (about 20:2:1) and advises reducing bets (Good/Bad Kelly paper, source 9).

### 1b. How much sizing alone changes a weak edge (300 trades, about 3 years at 100 trades/yr)
Median final equity multiple / 95th-percentile max drawdown / probability of finishing below start:

| Risk per trade | True edge +0.23R | True edge +0.10R | True edge 0R |
|---|---|---|---|
| 0.5% | 1.40x / 10.5% / 0.3% | 1.16x / 15.7% / 11% | 1.00x / 23% / 54% |
| 1% | 1.93x / 20% / 0.3% | 1.30x / 29% / 12% | 0.98x / 42% / 53% |
| 2% | 3.52x / 37% / 0.4% | 1.59x / 52% / 14% | 0.90x / 67% / 58% |
| 4% | 9.77x / 62% / 0.8% | 2.02x / 79% / 20% | 0.66x / 90% / 67% |

Plain reading: sizing is a multiplier on whatever edge exists, in either direction. It cannot create edge. If the true edge is zero, every size loses (more at larger size, via volatility drag). If the edge is real, 0.5% leaves most of the growth unused. Viko's own audit rule (flag if p95 drawdown above 20%) lands almost exactly at 1% risk under the +0.23R assumption. If the true edge is only +0.10R, 0.5% is still inside the rule (15.7%), but 1% is outside it (29%).

### 1c. Why "losing money" is not proof the edge is gone
With 43% wins, losing streaks are normal. My calculation for 300 trades: probability of at least one run of 6 losses in a row is 99%; of 8 losses, 77%; of 10, 37%; of 12, 14%. With a true +0.10R edge, 11% of 300-trade runs finish below the start; with true zero edge it is 54%. Detecting a +0.10R edge at t = 2 needs about 800 trades; +0.23R needs about 150 (using sd of R = 1.42, optimistic). A live record of a few dozen trades says almost nothing in either direction.

Small-account leak (diagnostic, not research): at 0.5% risk on a small account, the risk per trade is tiny in money. For example, a 1,000 account risks 5 per trade, so a flat 1 round-trip fee is 0.2R, which is almost the entire +0.23R edge. Lot/share rounding can also push realised risk well off the intended 0.5%. costs.ts models costs, but whether it models fixed fees and minimum sizes at the owner's actual broker and account size should be checked.

### 1d. Volatility-managed portfolios (Moreira and Muir) and critiques
- Moreira and Muir (2017, Journal of Finance): scaling a factor's exposure inversely to its recent variance gives large alphas, higher Sharpe ratios and large utility gains for mean-variance investors, across market, value, momentum, profitability, ROE, investment and currency carry (source 1). Their argument: volatility moves without a proportional move in expected return.
- Cederburg, O'Doherty, Wang and Yan (JFE 2020) test 103 strategies. In-sample spanning regressions show positive alpha for 77 of 103 (23 significant at 5%), consistent with Moreira-Muir. But the rules implied by those regressions cannot be run in real time, and realistic out-of-sample versions "generally" earn lower certainty-equivalent returns and Sharpe ratios than the unmanaged portfolios, mainly because the regressions are unstable over time (sources 2, 3). Real-time exceptions named: momentum, ROE, betting-against-beta.
- Barroso and Santa-Clara (JFE 2015): for momentum specifically, managing its own time-varying risk "virtually eliminates" crashes and nearly doubles the Sharpe ratio (source 4). That is the best-supported use: scaling a crash-prone strategy by its own recent volatility.
- Harvey et al. (Man AHL / Oxford-Man, JPM 2018), 60+ assets, daily data back to 1926: scaling by a trailing volatility estimate (20-day half-life) lifts US equity Sharpe from 0.40 to 0.48-0.51, and reduces left-tail risk and max drawdown; vol-of-vol falls from 4.6% to 1.8%. For bonds, currencies and commodities the effect on Sharpe is negligible (and negative for US bonds since 1963). Net-of-cost Sharpe equals gross at their precision; turnover is roughly 5 round trips a year at the fastest setting (sources 5, 6). The mechanism is the equity "leverage effect" (returns fall when volatility rises), so it only works where that holds.
- Carver (2018 blog): for futures trend following, vol targeting costs nothing and helps. Monthly Sharpe 0.92 with targeting vs 0.569 without over the full sample; excluding pre-1981, 0.78 vs 0.52. Removing it increases positive skew only because of 1979-80 outliers (source 7). Lesson: uneven risk across time is not rewarded in trend following.

Takeaway for Viko: the strongest evidence is for (i) risk assets/equities, (ii) slow scaling, (iii) tail and drawdown reduction more than raw return. The critique is that fitted, optimised vol-timing does not hold up out of sample; simple, un-fitted inverse-vol scaling is more robust.

### 1e. Drawdown-based de-risking and equity-curve trading
- Equity-curve trading evidence is thin and mostly practitioner simulation. The best clean statement I found (an MQL5 Monte Carlo, 10,000 paths of 1,000 trades, 20-trade MA of the shadow curve; the page promotes its own products, so treat as illustrative): when an EA's losses are random, the filter cut median profit from +125R to +81R and trimmed p95 drawdown only 10%; when losses arrive in regimes it left profit unchanged and cut p95 drawdown from 67.5R to 32R (source 8). Rule of thumb from it: you need hundreds of trades, and the gap in average R between trades the filter would take and skip must be clearly positive in both halves of history.
- My own replication (shadow curve, 300 trades, 1% risk, i.i.d. trades so no regimes): always-on median 1.93x, p95 DD 20.5%. Skip trades when shadow curve is below its 20-trade MA: 1.61x, DD 18.7%. Halve size instead of skipping: 1.77x, DD 15.9%. With zero true edge, skipping cut p95 DD from 42% to 28% at no change in median. So on random trades it is a mild insurance premium of 8-17% of terminal wealth; it pays off only if losses cluster.
- Drawdown halving rule (halve risk when drawdown exceeds 10% of peak), 2% risk, i.i.d.: with a real +0.23R edge median falls 3.52x to 2.78x, p95 DD falls 37% to 26%; with zero edge p95 DD falls 67% to 46%. Again, insurance, not edge. A practitioner article reporting its own data (Varma, nearly three decades of dozens of ETFs) argues drawdown-triggered exits rarely improve results (source 10); that is a self-described paper summary and I could not see thresholds or costs.
- A trend-following overlay on a whole portfolio (hold stocks above 12-month MA, else cash) historically avoided slow bear markets but not flash crashes (source 11, hypothetical, gross of costs). Viko's EMA200 filter is already this idea at the trade level.

### 1f. Correlation and the 5-position cap
Five open positions at 0.5% each is 2.5% of account at stake if all stops hit together, which is below the 3% daily limit, so the daily limit never binds before the cap. With average pairwise correlation rho the number of effective independent bets is n/(1+(n-1)rho): 5.0 at rho 0, 2.3 at 0.3, 1.5 at 0.6, 1.2 at 0.8. A scan of daily-chart stocks above their EMA200 all in a bull market is likely at rho 0.5-0.7 (my assumption, to be measured). So "5 positions" may behave like 1.5 bets, and the cluster is exposed to a single market shock. Carver's instrument diversification multiplier is the standard tool for this (not verified in this session).

## 2. Evidence quality
- Strong: Harvey et al. (large sample, 1926+, peer reviewed, cost-checked) for equities; Barroso and Santa-Clara for momentum crash risk; Kelly mathematics (growth is concave; half Kelly keeps about 75% of growth at much lower risk, 0.89 vs 0.67 chance of doubling before halving in one table; double Kelly gives zero growth).
- Mixed: Moreira-Muir (in-sample strong, out-of-sample contested by Cederburg et al.). Both are about factor portfolios with monthly data, not trade-level sizing in a retail system.
- Weak: equity-curve trading (blog simulations, no peer-reviewed support I found), drawdown de-risking (mixed, mostly practitioner).
- My simulations: correct arithmetic, but assume independent trades, fixed 43% / +0.23R, two-valued R and no overlap, so they understate real drawdown. They show direction and size of effects only.
- Missing: nothing here tests sizing on Viko's own 975 trades. That is the next step.

## 3. Concrete ideas for Viko

### Idea 1. Earn the right to size up: risk ladder tied to live evidence, shrunk edge
- How: keep 0.5% until the live (paper plus real) record of the approved rule reaches 150 trades with t at least 2 and positive R after real fills; then 0.75%; at 300 trades and still positive in both halves, 1%. Never above 1% for this rule: p95 DD is 20% at 1% even if the edge is the full +0.23R, and 29% if it is only +0.10R. Size from the lower confidence bound (0.14R, Kelly 7.6%) and then use a small fraction of that (about 1/8 Kelly gives roughly 1%).
- Benefit: if the edge is real, 1% roughly doubles growth over 0.5% (+24.6% vs +11.9% per 100 trades).
- Risk: edge is overestimated; at true zero edge 1% loses more than 0.5%. Ladder only moves up on evidence and drops back on a failed check.
- Test: lab replay of the 975 trades in time order with the ladder rule; compare p95 drawdown with `lab/audit.py` Monte Carlo (shuffle, drop 10% winners, double costs).

### Idea 2. Slow market-volatility scaling of risk (Harvey-style), equities only
- How: risk per trade = base x clamp(target vol / trailing market vol, 0.5, 1.5), where trailing vol is an EWMA (20-day half-life) of a broad index (SPY or the scanned market's own index) and the target is its long-run median. Update daily, not intraday. Apply to stocks/funds/indices; leave commodities at base (evidence says no benefit).
- Benefit: Harvey et al. found Sharpe up 0.40 to 0.48-0.51, smaller left tail, minimal turnover. Cuts risk automatically ahead of crashes and in volatile bear phases that survive the EMA200 filter.
- Risk: stops are already sized in ATR, so part of the effect is double counted; critics (Cederburg) show fitted versions fail out of sample, so use fixed, un-fitted parameters.
- Test: group the 975 trades by market-vol tercile at entry; check mean R and drawdown in older 70% and newer 30%; accept only if risk-adjusted result improves in both halves with at least 100 trades each. If R is flat across terciles, the scaling is just a smoother, and the test is only on drawdown.

### Idea 3. Cluster-aware risk cap (correlation budget)
- How: when approving a trade, compute 60-day correlation of daily returns between the candidate and each open position (or sector/group). Cap total stop-risk of a correlated cluster (rho above 0.6) at 1.0-1.5% of account and cap total open risk at 2.5% (below the 3% daily limit). Show the owner "effective bets" on the dashboard.
- Benefit: replaces "5 positions" with a true risk measure; with rho 0.6, five positions at 0.5% behave like 1.5 independent bets and one market gap can cost nearly 2.5%.
- Risk: fewer approvals; the owner wants about one a day. Reject a trade only when the cap binds, and make rejected-by-cap trades visible.
- Test: replay lab trades with the cap; report change in trade count, mean R, p95 DD, worst day, in both halves. Keep only if the worst-day and drawdown drop is larger than the frequency loss.

### Idea 4. Half-size throttle on a shadow equity curve (not skip, not stop)
- How: run a hypothetical curve of the approved rule at its full planned size (so it keeps updating even when the real size is reduced). If that curve is below its 20-trade moving average, new entries are taken at half risk. Never zero.
- Benefit: in my i.i.d. simulation it cut p95 DD from 20.5% to 15.9% for an 8% cut in median final wealth; if losses cluster in regimes (as a bear market would make them), the benefit grows (MQL5 simulation: p95 DD cut by more than half with no profit loss).
- Risk: costs growth if losses are random; adds a parameter to overfit (fix MA length in advance, do not tune).
- Test: before building, check whether Viko's trades cluster. Replay the 975 lab trades: does average R of trades that would have been taken at full size beat those that would be halved by at least 0.15R, in both halves? If the gap is near zero, drop the idea. Needs several hundred trades per half.

### Idea 5. Drawdown circuit breaker as protection for real money (not as an edge)
- How: real-money account only. At 10% drawdown from peak, halve risk; at 15%, pause new entries and require owner review; resume at the next peak or on an explicit confirmation (use `components/Confirm.tsx`). This sits beside the daily 3% loss limit.
- Benefit: bounds the cost of being wrong about the edge. In my simulation (2% risk, no true edge) it cut p95 drawdown from 67% to 46%; with a real edge it costs about 20% of terminal wealth at the 2% level (smaller at 0.5-1% where it triggers rarely).
- Risk: evidence says it is insurance and sometimes locks in losses at lows (Varma). Must never loosen limits automatically; only tighten.
- Test: lab replay and `audit.py` MC at 0.5%, 1%, 2%: count how often it triggers, median wealth change, p95 DD.

### Idea 6. Sizing diagnostics: realised vs intended risk (find the real leak)
- How: for every paper and real trade, log intended risk (0.5%), realised risk after share/lot rounding, realised slippage and fixed fees in R. Report a weekly "cost in R" per trade. Reject any setup where fixed cost plus rounding exceeds, say, 0.1R at the owner's account size.
- Benefit: with a small account, fixed costs can erase +0.23R at 0.5% risk (a 1 fee on a 5 risk is 0.2R). This may explain "losing money" even while the lab edge is real. Zero evidence cost.
- Risk: none beyond engineering time.
- Test: compute realised R vs lab R on the same signals (paper vs lab) for the last N trades; a gap larger than 0.1R points to execution and sizing, not signal.

## 4. Sources
1. Moreira and Muir, Volatility Managed Portfolios (NBER 22208): https://www.nber.org/papers/w22208
2. Cederburg, O'Doherty, Wang, Yan, On the Performance of Volatility-Managed Portfolios (JFE 2020): https://econpapers.repec.org/RePEc:eee:jfinec:v:138:y:2020:i:1:p:95-117
3. Alpha Architect summary of the same paper (103 strategies, 77 positive alphas): https://alphaarchitect.com/does-portfolio-timing-based-on-volatility-signals-outperform-buy-and-hold/
4. Barroso and Santa-Clara, Momentum Has Its Moments (JFE 2015): https://econpapers.repec.org/RePEc:eee:jfinec:v:116:y:2015:i:1:p:111-120
5. Harvey et al., The Impact of Volatility Targeting (JPM 2018): https://people.duke.edu/~charvey/Research/Published_Papers/P135_The_impact_of.pdf
6. Man Group summary of the same: https://www.man.com/insights/the-impact-of-volatility-targeting
7. Carver, Vol targeting and trend following (2018): https://qoppac.blogspot.com/2018/07/vol-targeting-and-trend-following.html
8. MQL5 blog, equity-curve switching Monte Carlo (illustrative, vendor page): https://www.mql5.com/en/blogs/post/782705
9. Good and Bad Properties of the Kelly Criterion (MacLean, Thorp, Ziemba): https://www.stat.berkeley.edu/~aldous/157/Papers/Good_Bad_Kelly.pdf
10. Varma, drawdown rules (practitioner summary of a JPM paper): https://samirvarma.substack.com/p/the-stop-loss-that-stops-gains
11. Alpha Architect, Avoiding the big drawdown with trend following: https://alphaarchitect.com/avoiding-the-big-drawdown-with-trend-following-investment-strategies/
12. Hakobyan and Lototsky, Optimal Betting: Beyond the Long-Term Growth (arXiv 2025; plug-in Kelly biased upward, fractional Kelly raises Sharpe): https://www.arxiv.org/pdf/2503.17927
13. AQR, A Century of Evidence on Trend-Following Investing (abstract only read): https://www.aqr.com/insights/research/journal-article/a-century-of-evidence-on-trend-following-investing

Not retrieved: Carver Kelly post (blocked): https://qoppac.blogspot.com/2014/12/should-billionaires-and-bricklayers.html
