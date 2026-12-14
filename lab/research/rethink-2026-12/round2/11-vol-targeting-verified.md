# 11 - Volatility targeting: what is verified, what fails, and exact formulas for Viko

Status: research only, no repo edits. Labels: VERIFIED = I read the number on the page this session. UNVERIFIED = recalled, secondary, or abstract-only. All simulation numbers are my own Python (/tmp/r11/sim.py, sim2.py); they are illustrations on synthetic data, not lab results.

## (a) Round 1: right, wrong, missed

Right:
- Harvey et al. numbers: equities Sharpe 0.40 to 0.48-0.51, vol-of-vol 4.6% to 1.8%, bonds/currencies/commodities negligible (all VERIFIED again below).
- Cederburg et al.: in-sample alpha does not carry out of sample (VERIFIED, see below).
- Drawdown de-risking is insurance, not edge (my sim, confirmed again below).

Wrong or loose:
- Round 1 said Carver's Kelly post was unreadable. It is now read (VERIFIED): Carver says full Kelly means a target vol equal to the expected Sharpe; he recommends HALF Kelly, and halving backtested Sharpe before using it. Round 1's "1/8 Kelly" was my own choice, not Carver's.
- Round 1 listed "Liu, Tang, Zhou" nowhere. That paper (JPM 2019, vol 46 issue 1, pp 38-51) is VERIFIED from the abstract: the popular volatility-timing result on the stock market contains look-ahead bias; after correcting it, max drawdowns are about 68% to 93% in nearly all cases and it beats the market only in the financial crisis. This is a strong warning about look-ahead (which the Viko rules already forbid), not about causal EWMA scaling.
- Round 1 wrote the 20-day half-life as if it were a span. It is not: half-life 20 days = lambda 0.966 = span about 58 (computed). Half-life 10 = span about 29; half-life 60 = span about 173.

Missed:
- Harvey's gains are strongest where there is a "leverage effect" (returns fall when vol rises): equities and credit only. Other assets show none. The authors warn it is "a mistake to extrapolate" the Sharpe gain. (VERIFIED.)
- Harvey: vol scaling cuts BOTH tails, not just the left one. (VERIFIED.) Round 1 implied a one-sided benefit.
- Cederburg: leverage caps (1.0, 1.5, none) did not change the verdict. (VERIFIED.)
- Downside-vol scaling (Wang and Yan, "Downside" paper, same Lehigh group) beats total-vol scaling out of sample, but the advantage vanishes at high costs. (VERIFIED, see b.)
- Daniel-Moskowitz, Barroso: the reliable win is scaling a crash-prone strategy by ITS OWN risk (momentum), which maps to Viko's own trade stream, not to market timing.
- Correlation: instrument-level scaling does nothing for a cluster of five correlated longs; a portfolio-level layer is needed (sim below).

## (b) Verified findings

### B1. What vol targeting reliably does
1. Stabilises realised risk. Harvey et al. (VERIFIED): equities vol-of-vol 4.6% (unscaled) vs 1.8% (scaled); 10-year Treasury futures 2.5% vs 1.2%; "improves materially for almost all" of 60+ assets. My sim (GJR-GARCH with fat tails, 20 years x 200 paths): rolling 63-day vol-of-vol 3.3 points unscaled vs 1.7 scaled at 20-day half-life (consistent).
2. Cuts extreme-return frequency and kurtosis. Harvey: scaling "consistently reduces the likelihood of extreme returns"; kurtosis much reduced; mean shortfall improves; max drawdown lower for equities, 60/40 and risk parity (VERIFIED, exact drawdown figures only in the online supplement, so UNVERIFIED). But it cuts the right tail too, and skew effect is ambiguous (VERIFIED).
3. Helps crash-prone strategies. Barroso and Santa-Clara (VERIFIED from abstract only): managing momentum's own time-varying risk "virtually eliminates crashes and nearly doubles the Sharpe ratio" (no exact figures read, UNVERIFIED). Daniel and Moskowitz (VERIFIED from abstract only): crashes come after market declines, in high-vol states, and are partly forecastable; a dynamic strategy forecasting momentum's mean and variance about doubles alpha and Sharpe. Cederburg et al. confirm momentum, ROE and betting-against-beta are the real-time exceptions where managing works (VERIFIED; momentum Sharpe 0.92 vs 0.49 from round 2 research file 16, as quoted there).
4. Cheap to run if slow. Harvey (VERIFIED): turnover about 5 round trips a year at the fastest estimate, under 1 at the slowest; gross vs net Sharpe 0.4831 vs 0.4766 at their costs (equities 1 bp). Note those costs are futures-like; a retail broker costs far more (below).
5. Carver, trend following: targeting did not hurt and the Sharpe 0.92 vs 0.57 figure from round 1 is carried (UNVERIFIED this round; secondary page not re-read).

### B2. What fails out of sample (timing for extra return)
- Cederburg, O'Doherty, Wang, Yan (JFE 2020) (VERIFIED from the working paper): 103 strategies. Real-time combination has lower certainty-equivalent return than the original in 72 of 103; higher Sharpe in only 45 of 103 (8 significant); higher CER in 31 of 103 (7 significant). Market factor: combination Sharpe 0.42 vs 0.46 original. Full-sample direct comparison: 53 of 103 have higher Sharpe (8 significant), "no systematic advantage". The authors blame unstable spanning regressions. Caps of 1.0 and 1.5 or none do not change this (cap 1.0: CER better in 38, worse in 65).
- Liu, Tang, Zhou (JPM 2019) (VERIFIED, abstract): look-ahead removed, the timing strategy is impractical (max drawdown 68-93%) and beats the market only in the crisis; three alternatives also fail.
- Moreira and Muir (JF 2017) (VERIFIED, abstract only; no numbers on the page): large alphas and Sharpe gains, attributed to vol moves not offset by expected-return moves. The in-sample claim is what Cederburg tested and could not implement in real time. Treat as contested.
- Harvey: the paper itself does not sell a return gain; the gains are risk-adjusted, only for risk assets, and "it is a mistake to extrapolate" to others (VERIFIED). Sharpe did not improve in 1957-1987 for equities (VERIFIED).
- Downside-vol version (Lehigh "Downside" paper) (VERIFIED): real-time downside-managed beats unmanaged for 8 of 9 factors (4 significant) and 62 of 94 anomalies (p = 0.002); Sortino higher in all nine. But "most alphas turn negative at 50 bp" costs. Lesson for a retail account: the benefit is small relative to trading costs, so use a buffer.

### B3. My simulation: how much does each parameter matter?
Setup: daily GJR-GARCH(1,1), t(6) shocks, constant mean independent of vol (so NO timing alpha is built in), 20 years, 200 paths, target 10%, 5 bp per unit of turnover. Two worlds: with leverage effect (down moves raise vol) and without.

| Rule | Sharpe (lev. effect) | p95 max DD | 1% CVaR (daily, %) | vol-of-vol (pts) | turnover/yr |
|---|---|---|---|---|---|
| Unscaled, same ex-post vol | 1.03 | 40.1% | -2.26 | 3.3 | 0 |
| Half-life 5d, cap 2 | 1.08 | 32.1% | -2.27 | 1.1 | 19.6 |
| Half-life 20d, cap 2 | 1.11 | 31.1% | -2.15 | 1.7 | 5.3 |
| Half-life 60d, cap 2 | 1.08 | 31.3% | -2.15 | 2.4 | 1.7 |
| Half-life 20d, cap 1.5 | 1.11 | 31.1% | -2.12 | 1.7 | 4.4 |
| Half-life 20d, cap 2, 10% buffer | 1.12 | 30.6% | -2.15 | 1.8 | 2.3 |
| Half-life 20d, cap 2, 25% buffer | 1.10 | 32.3% | -2.23 | 2.2 | 1.3 |
| Half-life 20d, cap 1.0 | 1.09 | 28.8% | -1.85 | 1.9 | 1.2 |

Reading: (1) without any built-in timing alpha, targeting still lifts Sharpe by about 0.05-0.08 when the leverage effect exists and about 0.04-0.07 without it (sim only), and cuts p95 drawdown by about 9 points; (2) half-life 20 is the sweet spot (5 days churns 4x more, 60 days leaves more vol-of-vol); (3) a 10% buffer halves turnover and costs nothing in Sharpe; (4) the cap 1.0 row looks best on drawdown only because it runs less leverage, so its realised vol is lower: not like-for-like. These are synthetic, so only direction counts.

### B4. Kelly under parameter uncertainty
- VERIFIED (MacLean-Thorp-Ziemba page): errors in means matter far more than errors in variances/covariances (about 20:2:1 in certainty-equivalent loss); size should be reduced to be safe; practitioners protecting capital are advised to cut risk as drawdowns grow. Half Kelly: 0.89 vs 0.67 chance of doubling before halving, with 0.75 of the growth rate (blackjack example, 2% edge). Full Kelly reaching 100,000 from 1,000 about 16.6% of the time vs 0.1% for half Kelly in a 700-wager 14%-edge example, but half Kelly avoids the very bad outcomes.
- VERIFIED (Carver): half Kelly as the ceiling, halve the backtested Sharpe first.
- Applied to Viko (my arithmetic from round 1: full Kelly 12.4% per trade at +0.23R and 43% wins). Halve the edge as Carver says (+0.115R): Kelly about 6.2%, half of that about 3.1%. That is still 6x the current 0.5%. The binding constraint is not Kelly but the 20% p95 drawdown rule (about 1% flat risk, i.i.d.; worse with correlation, below).

### B5. Viko-like portfolio simulation: correlation and drawdown rules
Setup: 100 two-week batches (500 trades), 5 trades per batch, win rate 45.5% in calm periods and 20% in stress periods (10% of periods), giving 43% overall and mean R about +0.23. Wins drawn gamma (mean 1.86R). Wins and losses within a batch share a common factor (rho 0 or 0.5). 4000 paths.

| rho | Rule | Median equity | 5th pct equity | p95 max DD | p95 worst batch loss | Time halved |
|---|---|---|---|---|---|---|
| 0 | 0.5% flat | 1.74x | 1.29x | 13.4% | 2.5% | - |
| 0 | 1% flat | 2.92x | 1.61x | 25.5% | 5.0% | - |
| 0 | 1% + halve at 10% DD, restore at 5% | 2.58x | 1.37x | 18.9% | 5.0% | 23% |
| 0.5 | 0.5% flat | 1.72x | 1.13x | 22.2% | 2.5% | - |
| 0.5 | 1% flat | 2.78x | 1.19x | 40.4% | 5.0% | - |
| 0.5 | 1% + halve at 10% DD, restore at 5% | 2.15x | 1.06x | 27.4% | 5.0% | 47% |
| 0.5 | 1% + halve at 15% DD, restore at 7.5% | 2.32x | 1.06x | 29.4% | 5.0% | 33% |

Reading: correlation and clustered losses nearly double p95 drawdown at the same size (13.4% to 22.2% at 0.5%; 25.5% to 40.4% at 1%). The halving rule cut p95 DD by 13 points (40.4 to 27.4) for a 23% lower median, and it is on for about half the time at rho 0.5, so it is a de-facto lower risk level. It does NOT improve the 5th-percentile outcome (1.19x falls to 1.06x at rho 0.5), because halving also slows recovery after the stress periods; it trims the drawdown, not the bad-path ending. Net: drawdown halving is insurance against a long, deep path, not a return source, and at 0.5% risk it would rarely fire.
Also note: with 5 positions and a 2.5% cap, a batch loss can never exceed 2.5% at 0.5% per trade, consistent with the daily 3% limit.

## (c) Concrete ideas for Viko

### Formulas (recommended, all fixed in advance, none fitted)

Principle: Viko already does instrument-level vol scaling. Shares = (equity x risk%) / (entry - stop), and the stop is at least 1.5 x ATR. So a volatile stock automatically gets fewer shares. Do NOT add a second per-stock vol multiplier (double counting; Round 1/16 Idea A is redundant). Targeting is needed at two other levels: the market regime and the portfolio.

1. Vol estimator. Zero-mean EWMA of daily close-to-close returns: sigma2_t = lambda x sigma2_(t-1) + (1 - lambda) x r_t^2, half-life 20 trading days (lambda = 0.5^(1/20) = 0.9659, pandas ewm(span=58)). Seed with a 1-year sample variance. Annualise with sqrt(252). Use data up to the prior close only (no look-ahead; Liu-Tang-Zhou warns exactly about this). For the market series use the scanned market's broad index (SPY-like for US equities); apply per market, not globally.
2. Market-level multiplier m_mkt = clamp(sigma_target / sigma_t, 0.5, 1.0), where sigma_target = the median of that index's EWMA vol over the older 70% of history (set once, then frozen and stored). Cap of 1.0 (never lever up the base risk); floor of 0.5. Reason: Harvey and sim show the main benefit is de-risking in high-vol states; upside leverage adds little (sim: cap 1.0 vs 2.0 cut DD) and Viko has a 0.5% base that Kelly says is already small, so raise the BASE explicitly through the evidence ladder, not through the vol multiplier. Equities/funds/indices only; commodities at 1.0 (Harvey: negligible effect).
3. Rebalance buffer. Recompute daily but only change the multiplier for NEW entries, and only when m_mkt has moved more than 10% relative to the value used at the last change. Open trades keep their sized risk (consistent with OpenTradeNote and a stop-at-entry plan); trailing stops continue to only move in favour. This gives about 2 changes per year per market (sim turnover 2.3 vs 5.3 per year at buffer 10%) and keeps retail costs negligible. A buffer of 25% lost Sharpe in the sim, so 10% is the pick.
4. Leverage cap. Total gross exposure 1.0x equity for the cash-account owner unless the broker plan says otherwise (the stop sets the risk anyway). Per-trade risk never above the plan level (m_mkt <= 1.0). Hard caps already in the app stay: MAX_OPEN = 5, 3% daily loss limit.
5. Portfolio-level target with correlation. Let r_i be the open stop-risk of trade i as a % of equity (shares x (price - current stop)/equity; if the trailing stop is above entry, use the larger of that and 0.25 x original risk). Let C be the 60-day correlation matrix of daily returns between open trades plus the candidate, shrunk: C = 0.5 x sample + 0.5 x 0.5 (constant correlation 0.5, because daily stock-to-stock correlation estimated on 60 days is noisy; the constant is an assumption to measure). Portfolio risk sigma_p = sqrt(r' C r). Rule: scale the candidate's risk down so sigma_p <= 2.0% of equity, and reject if it would fall below 0.25%. Computed: five 0.5% positions give sigma_p = 1.12% at rho 0, 1.66% at 0.3, 1.94% at 0.5, 2.18% at 0.7, 2.29% at 0.8, so at rho 0.5 the cap does not bind and at 0.7-0.8 it scales the fifth trade by about 0.92-0.87. The cap therefore only acts in correlated bull-market clusters, which is what you want, and preserves about one approval a day.
6. Combining. Final risk for a new trade = base_risk x m_mkt (from step 2), then reduced by the portfolio rule (step 5) if needed, then by the drawdown rule (below) if active. Order: market, portfolio, drawdown; each can only reduce risk, never raise it. Log all three multipliers on every trade for the audit.

### Idea 1. Market-vol multiplier m_mkt (formulas 1-3)
- Benefit: smaller risk when the index is in a high-vol state, consistent with Harvey's reduced extreme returns and vol-of-vol; no extra return is assumed.
- Risk: Cederburg shows return timing fails; here we only de-risk. Part of the effect is already in ATR stops, so the expected gain is small; it also reduces growth if low-vol states contain the best trades.
- Lab test: tag the 975 trades with the index vol percentile at entry; per tercile report mean R, count, and p95 drawdown in both the older 70% and newer 30% (at least 100 trades each). Keep it only as a risk reducer if drawdown falls and the mean R of the full-weight terciles is not lower. Compare against doing nothing and against the plain EMA200 filter.

### Idea 2. Portfolio sigma_p cap (formula 5)
- Benefit: sim shows correlation nearly doubles p95 DD (13.4% to 22.2% at 0.5%); the cap only bites in clusters.
- Risk: fewer or smaller approvals in strong bull runs; correlation estimates are noisy (hence shrinkage).
- Lab test: replay the 975 time-ordered trades with open-trade overlap; report trades scaled or rejected per year, worst week, p95 DD from lab/audit.py in both halves.

### Idea 3. Drawdown ladder for real money only (tighten-only)
- How: halve new-trade risk when equity is more than 10% below peak, restore when within 5% (hysteresis); at 15% pause new entries and ask the owner (Confirm). Measured against closed-trade equity.
- Benefit: p95 DD 40.4% to 27.4% in the sim at 1% risk; at 0.5% it would rarely fire.
- Risk: costs 23% of median wealth in the correlated sim; sometimes locks in losses at lows. It is insurance, so judge it as insurance (maximum drawdown and 5th-percentile outcome), not as profit.
- Lab test: audit.py Monte Carlo with trade shuffle AND block shuffle (to keep clustering), at 0.5%, 0.75%, 1%; report trigger frequency, median, p5, p95 DD.

### Idea 4. Vol-scale Viko's own trade stream (the Barroso analogue)
- How: compute a 6-month rolling realised volatility of daily R-equity changes of the strategy. If it exceeds 1.5x its median, multiply new-trade risk by median/current (floor 0.5). This is the closest analogue to the strongest published result (managing momentum's own risk).
- Benefit: addresses clustered loss streaks specifically.
- Risk: with 975 trades there are few independent clusters; overfitting danger.
- Lab test: compare Idea 3 and Idea 4 on the same trades; keep at most one.

### Idea 5. Evidence ladder for base risk (not vol-based)
- Keep Round 1's ladder (0.5 to 0.75 to 1%) but add the corrected ceilings: 1% max for flat risk in the correlated regime-mixed sim already exceeds the 20% p95 rule (25.5% at rho 0, 40.4% at 0.5), so the portfolio cap and drawdown ladder must be live before any move above 0.5%.

## (d) Open gaps
- Exact Sharpe, drawdown, skew figures in Barroso and Santa-Clara and Daniel and Moskowitz (only abstracts read). Moreira and Muir numbers not read (page had none). Harvey's drawdown table is in an online supplement, not read.
- Cederburg transaction-cost results and the leverage effect for single stocks not read (page truncated at 100,000 of 136,232 characters).
- Whether the leverage effect holds in Viko's markets (stocks, funds, indices in non-US markets, Kenya-accessible instruments): measure on the lab data.
- My sims use synthetic data and two-valued-ish R; the real test is the 975 trades with overlap and real costs.
- Retail costs: Harvey assumed 1 bp for futures; a small retail account pays far more, including fixed fees. Check costs.ts for fixed fees and rounding at the owner's account size.
- No peer-reviewed out-of-sample evidence found for equity-curve or drawdown de-risking beyond practitioner pieces.

## (e) Sources
1. Harvey, Hoyle, Korgaonkar, Rattray, Sargaison, Van Hemert, The Impact of Volatility Targeting (JPM 2018): https://people.duke.edu/~charvey/Research/Published_Papers/P135_The_impact_of.pdf (read)
2. Cederburg, O'Doherty, Wang, Yan, On the Performance of Volatility-Managed Portfolios (JFE 2020), working paper: https://www.lehigh.edu/~xuy219/research/COWY.pdf (read, first 100,000 chars)
3. Downside volatility-managed paper (Lehigh): https://www.lehigh.edu/~xuy219/research/Downside.pdf (read, first 100,000 chars; exact title not seen)
4. Moreira and Muir, Volatility Managed Portfolios: https://www.nber.org/papers/w22208 (abstract only)
5. Liu, Tang, Zhou, Volatility-managed portfolio: does it really work? (JPM 46(1), 2019): https://profiles.wustl.edu/en/publications/volatility-managed-portfolio-does-it-really-work/ (abstract only)
6. Barroso and Santa-Clara, Momentum Has Its Moments (JFE 2015): https://econpapers.repec.org/RePEc:eee:jfinec:v:116:y:2015:i:1:p:111-120 (abstract only)
7. Daniel and Moskowitz, Momentum Crashes (JFE 2016): https://www.nber.org/papers/w20439 (abstract only)
8. MacLean, Thorp, Ziemba, Good and Bad Properties of the Kelly Criterion: https://www.stat.berkeley.edu/~aldous/157/Papers/Good_Bad_Kelly.pdf (read)
9. Carver, Should billionaires and bricklayers use different risk targets? (2014): https://qoppac.blogspot.com/2014/12/should-billionaires-and-bricklayers.html (read)
10. Round-1 files: /home/claude/research2/07-sizing-and-risk.md, /home/claude/research2/16-regimes.md
11. Simulation code: /tmp/r11/sim.py, /tmp/r11/sim2.py
