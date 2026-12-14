# 03 - Carver framework: verified spec for a small retail CFD account (round 2)

Compiled 14 Dec 2026. Research only, no repo files touched. Tags: VERIFIED = read this session at the named URL; COMPUTED = my Python (script /home/claude/research3/tmp/calc.py); UNVERIFIED = memory or unconfirmed. Source note: some pages were read through a fetch tool that summarises the page, so numbers are as that tool reported them; spot-check anything that will drive money.

## (a) Round-1 audit (file 08-carver-framework.md)

RIGHT (now confirmed):
- EWMAC pooled scalars 10.6 / 7.5 / 5.3 / 3.75 / 2.65 / 1.87 for 2-8 ... 64-256. VERIFIED (github.com/willsliou/pysystemtrade/blob/master/systems/provided/futures_chapter15/futuresconfig.yaml, a fork of Carver's repo). Round 1 had them only "from memory".
- Cap 20, average absolute forecast 10, buffer 10% of average position, FDM/IDM EWMA span 125, SR shrink 0.9 / corr shrink 0.5, "speed limit" 0.13 SR. All VERIFIED in defaults.yaml (raw.githubusercontent.com/robcarver17/pysystemtrade/master/sysdata/config/defaults.yaml).
- Slow EMA = 4x fast EMA (the six pairs all obey it). VERIFIED (same fork config).

WRONG or needed correcting:
- "Risk target 25%" was presented as the framework's number. It is not one number: pysystemtrade default is 16 (defaults.yaml), the book-chapter example config uses 20 (fork config), Carver's live account is about 24% realised, and for the retail Starter System in Leveraged Trading he recommends 12% (half-Kelly). VERIFIED (the7circles.uk/?p=27861 and ?p=27855, reader summaries of the book).
- Round 1 said the 25-30% target has "high chance of ruin" as a book quote. What the summary actually says: a maximum prudent target of about 21.3% (1.333 x 16%, from a 25% one-day crash and a one-third bearable loss) and Kelly-optimal 24% equal to SR 0.24. VERIFIED (the7circles.uk/?p=27855). Treat "ruin above 25-30%" as UNVERIFIED wording.
- Breakout scalars 0.714...0.841 (from a 2020 blog) are not what the code config ships. Config: breakout10 0.603, 20 0.674, 40 0.704, 80 0.726, 160 0.739, 320 0.737. VERIFIED (raw.githubusercontent.com/.../systems/provided/rob_system/config.yaml). Use the config as "current".
- "0.13 SR is a budget for a typical instrument": it is one third of an assumed SR of about 0.4. For a single instrument Carver's own blog uses SR 0.24, giving 0.08. Both are real; they are the same rule with different SR assumptions. VERIFIED (qoppac.blogspot.com/2020/04/how-fast-should-we-trade.html; the7circles.uk/?p=24243).

MISSED in round 1 (now covered below): the position formula, vol estimator details, IDM/FDM formula and cap, forecast scalar estimator, breakout/carry code, handcrafting concept, Starter System numbers and minimum-capital formula, Sharpe-by-instrument-count, Carver's live record.

## (b) Verified spec

### B1. Volatility estimate
- Daily price-change vol: EWMA with span 35 days, min 10 periods; floor at the 5% quantile of vol over 500 days (min 100 periods); a slow-vol blend is configured (10 years, proportion 0.3). VERIFIED (defaults.yaml; backtesting.md at raw.githubusercontent.com/robcarver17/pysystemtrade/master/docs/backtesting.md).
- Leveraged Trading uses a 25-day EMA of % returns and says periods over 100 days perform worse. VERIFIED (the7circles.uk/?p=24243).
- Annualise: sigma_annual = sigma_daily x 16 (sqrt of 256). VERIFIED (the7circles.uk/?p=24214).

### B2. Trend rule: EWMAC
raw = EMA(price, Lfast) - EMA(price, Lslow), with pandas span=L, min_periods=1.
forecast_uncapped = scalar x raw / sigma_price_daily (price units, not %).
VERIFIED (raw.githubusercontent.com/.../systems/provided/rules/ewmac.py).

| Rule | Lfast/Lslow | Scalar | COMPUTED scalar on iid random walk |
|---|---|---|---|
| ewmac2_8 | 2/8 | 10.6 | 12.8 |
| ewmac4_16 | 4/16 | 7.5 | 9.2 |
| ewmac8_32 | 8/32 | 5.3 | 6.5 |
| ewmac16_64 | 16/64 | 3.75 | 4.6 |
| ewmac32_128 | 32/128 | 2.65 | 3.25 |
| ewmac64_256 | 64/256 | 1.87 | 2.3 |

The real-data scalars are about 20% below the iid ones, meaning real series produce larger raw forecasts than a random walk (trend persistence, vol clustering). Lesson: do not copy 3.75; re-estimate on Viko's own pooled data (B4). Leveraged Trading expresses the same thing against annual % vol: 16/64 = 57.12, 32/128 = 38.24, 64/256 = 25.28 (UNVERIFIED beyond a reader summary, the7circles.uk/?p=27928); 3.75 x 16 = 60, so consistent within rounding.

### B3. Breakout and carry
- Breakout(L): roll_max, roll_min over L days (min periods ceil(L/2)); mid = (max+min)/2; output = 40 x (price - mid)/(max - min); then EWMA smooth with span L/4 (min 1; smooth < L). Uncapped, unscaled. VERIFIED (.../rules/breakout.py). Lookbacks 10,20,40,80,160,320. Scalars above. COMPUTED iid scalars are 0.79 (10) to 0.99 (320), higher than config, again because real data differs.
- Carry: forecast = EWMA(raw_carry, span smooth_days=90 default); raw_carry is the annualised carry expressed in Sharpe units (carry divided by vol). Scalar 30 in the book config, about 27.8-29.4 in the rob_system config. Relative carry subtracts the asset-class median. VERIFIED (.../rules/carry.py; both config files). For CFDs, the nearest analogue is the daily swap/financing rate (long swap vs short swap), UNVERIFIED as a signal but structurally the same quantity.
- Rob's own mix in the book: about 60% trend / 40% carry. VERIFIED (the7circles.uk/?p=27890; fork config gives 0.50 carry, 0.21/0.08/0.21 for 16/32/64 EWMAC).

### B4. Scaling, capping, combining
1. Standardise each rule to average |forecast| = 10. Estimator: pooled across instruments, cross-sectional median of |forecast|, rolling mean, window 250000, min_periods 500, backfill. Default scalar if none = 1.0. VERIFIED (defaults.yaml).
2. Cap each forecast at +/-20 (forecast_cap 20.0). VERIFIED. For Gaussian with mean |x| = 10 the cap clips about 11% of days (COMPUTED 0.1105).
3. Combine: F_combined = FDM x sum_i (w_i x F_i), then re-cap at 20. Weights default equal if not given. VERIFIED (backtesting.md).
4. Rule weights: defaults use "handcraft" with equalise_vols True, SR shrink 0.9, corr shrink 0.5, EWMA span 125; but use_forecast_weight_estimates is False, i.e. the shipped default is fixed weights. VERIFIED (defaults.yaml). Book example: 0.50 carry, 0.21 EWMAC 16/64, 0.08 EWMAC 32/128, 0.21 EWMAC 64/256, with FDM 1.31. VERIFIED (fork config).

### B5. Diversification multipliers
- Formula: DM = 1 / sqrt(w' H w), with w the weights summing to 1 and H the correlation matrix of forecasts (FDM) or of instrument subsystem returns (IDM), negatives floored at zero. Derivation standard; floor/EWMA/cap parts VERIFIED (defaults.yaml: span 125, dm_max 2.5, function diversification_multiplier_from_list). The formula itself is UNVERIFIED in a Carver page but my COMPUTED values reproduce the book-table numbers he states (2 / 3 / 4 instruments at rho 0.25 = 1.27 / 1.40 / 1.51 per qoppac 2016/03; mine 1.26 / 1.41 / 1.51).
- COMPUTED equal-weight IDM, by instruments n and average correlation rho:

| n | rho 0.25 | rho 0.50 | rho 0.70 |
|---|---|---|---|
| 2 | 1.26 | 1.15 | 1.08 |
| 4 | 1.51 | 1.26 | 1.14 |
| 8 | 1.71 | 1.33 | 1.16 |
| 15 | 1.83 | 1.37 | 1.18 |
| 30 | 1.91 | 1.39 | 1.19 |

- Cap 2.5 (config) and ceiling "around 2.75 empirically, prefer 2.5". VERIFIED (qoppac.blogspot.com/2016/03). In the book example IDM 1.89 and FDM 1.31 were used; the rob_system config uses IDM 2.75 for ~100+ instruments. VERIFIED.
- Honest note: Viko's markets (stocks, indices, gold, crypto) are mostly positively correlated with equities, so rho of 0.5-0.7 is plausible and IDM would be 1.1-1.4, not 1.9-2.7. Compute from data; do not borrow futures numbers.

### B6. Volatility target and position size
Cash vol target (annual) = tau x Capital. Daily cash vol target = that / 16. (the7circles.uk/?p=24214; defaults: tau 16%, capital 1,000,000; percentage_vol_target 16.0.)

Per instrument i, in units of the instrument:
```
N_i = ( F_i/10 ) x ( Capital x tau x IDM x w_i ) / ( Multiplier x Price x FX x sigma_pct_annual )
```
where sigma_pct_annual = 16 x daily % vol. For a CFD, Multiplier x Price is contract notional per lot, FX converts to account currency. Equivalent book form: exposure = target risk % x capital / instrument risk %. VERIFIED example: 12% x GBP10,000 / 16% = GBP7,500 (the7circles.uk/?p=27855). Positions are rounded to broker lot step only after buffering.

COMPUTED example, Viko-style: capital 1,000, tau 12%, 10 instruments at w = 0.1, IDM 1.75, F = 10, instrument vol 16%: exposure = 1000 x 0.12 x 0.1 x 1.75 / 0.16 = 131. A 131-unit exposure may be below the minimum lot for many CFDs; check per broker (UNVERIFIED, lab/spec task).

### B7. Buffering
Static band around the target in position terms: width = 10% (buffer_size 0.10) of the average absolute position, defined as the position at forecast = 10. Method "forecast": trade only when the current position falls outside [target - B, target + B], and then trade to the nearest edge of the band (buffer_trade_to_edge True). The older "position" method trades all the way to optimal (False). VERIFIED (defaults.yaml; backtesting.md). Effect measured by Carver: fast-rule turnover about -17%, slowest about -30% (S&P). From round 1, qoppac 2023/02.

### B8. Costs, turnover, speed limit
- Rule: spend no more than one third of expected pre-cost SR on costs. SR 0.4 -> 0.13 per year; single-instrument SR 0.24 -> 0.08. VERIFIED (2020/04 post; the7circles.uk/?p=24243). To enforce in code: set forecast_post_ceiling_cost_SR = 0.13 (default is 999 = off). VERIFIED (defaults.yaml).
- Cost per trade in SR units = round-trip cost / annualised instrument vol (in the same % terms). Example: 0.1% cost, 20% vol = 0.005 SR. VERIFIED (2020/04 post). Annual cost = holding cost + cost per trade x trades per year.
- Max trades per year = (SR/3 - holding cost) / cost per trade. Eurodollar example gave about 9.3. VERIFIED.
- Turnover (trades per year) by speed, from the 2020/04 post (X = fraction of vol): 0.1 -> 46.9, 0.2 -> 21.4, 0.3 -> 11.9, 0.4 -> 7.8, 0.5 -> 5.4, 1.0 -> 1.7. VERIFIED.
- Leveraged Trading reader notes: FTSE 100 spread bet 0.010 SR per round trip; ETFs 0.08; reject rules with turnover above about 13 for spread bets; holding periods 6.5 weeks (index spread bets), 3 months (stock bets). Reader-summary level (the7circles.uk/?p=24243).
- Overnight financing is a separate "holding cost" in his decomposition. For CFDs this is the swap rate per night, which round 1 and the synthesis flagged as possibly missing in costs.ts.

### B9. Handcrafting weights
- Concept: group similar assets by correlation, give each group equal volatility weight, scale by a group multiplier, normalise. Worked example group multiplier 1.155 giving 53.5% / 46.4%. VERIFIED (qoppac.blogspot.com/2018/12/portfolio-construction-through_7.html). Defaults use equalise_vols True and "must be True".
- The weight lookup table (high / medium / low correlation) was NOT in any page I could read. UNVERIFIED. Practical equivalent for Viko: equal weight within an asset-class group, equal weight across groups, then IDM from the correlation matrix.

### B10. Instrument count and Sharpe
Rule-of-thumb SR by number of instruments (futures, assumed equal weight, from 2016/03): 1 -> 0.35, 2 -> 0.45, 3 -> 0.50, 4 -> 0.54, 5 -> 0.57, 8 -> 0.61, 15 -> 0.65, 37 -> 0.70. VERIFIED (qoppac.blogspot.com/2016/03). Leveraged Trading (retail) gives lower numbers: single instrument 0.24, 5 instruments 0.35, 10 instruments 0.45. VERIFIED (the7circles.uk/?p=27890). The retail table is the safer planning basis.

### B11. Small-account guidance from Leveraged Trading (reader summaries)
- Starter System: one instrument, MAC 16/64 trend crossover, risk target 12%, stop loss at 0.5 x annual vol (about 7 x ATR as an approximation), no re-entry in the same direction after a stop until the rule flips. VERIFIED (the7circles.uk/?p=27861).
- Minimum capital = minimum exposure x instrument risk % / target risk %. Example S&P: 3,000 x 16% / 12% = 4,000 (COMPUTED, matches). He suggests starting with about twice the minimum. VERIFIED.
- Cheap futures need about 40K; daily-funded spread bets about 2.6K but with about 11% annual costs. VERIFIED (the7circles.uk/?p=27855).
- Risk target 12% for 1 rule, up to 16% with 10+ rules, cap 30%; lower when instruments share one asset class. VERIFIED (the7circles.uk/?p=27890).
- Choose instruments by cost, not by past return; risk-adjusted annual cost (RAC) at most 0.08 (one third of 0.24), he aims for 5%. VERIFIED (the7circles.uk/?p=27855).
- With extra capital, buy more instruments rather than holding a cash buffer. VERIFIED (the7circles.uk/?p=27928).
- Dynamic optimisation for small accounts (futures): at 100K and 45 instruments, average positions held 6 (max 18), SR 1.06 rounded vs 1.19 optimised; at 50K the tracking error vs unrounded rises (0.49% to 0.72%) and correlation to the ideal falls to 0.84-0.86. Author later said this version had cost errors and a revised method is the production one. VERIFIED (qoppac.blogspot.com/2021/10). Takeaway: below roughly 50K in futures the sizing granularity itself costs performance; CFDs with 0.01 lots are finer-grained than futures, so this problem is smaller for Viko.
- NOT verified: any published retail "number of instruments to start with" for under 5K. The summaries say start with one and add as capital grows.

### B12. Published performance
- Live futures account since 2014-15 (to Apr 2023): arithmetic mean 14.1%/yr, geometric 11.9%, Sharpe 0.58, annual-return st dev 24.3%, worst year -14.0%, costs about 90 bp/yr vs about 1% in backtest. VERIFIED (qoppac.blogspot.com/2023/05/trading-and-investing-performance-year.html).
- Update to Mar 2026: raw mean 13.8%, st dev 17.3%, Sharpe 0.80 (rf = 0; period not stated); 12 vol-adjusted years from +59.5% to -15.4%, vol-adjusted CAGR 13.0%; tax-year 2025/26 +23.7%, prior year -16.3%; correlation 0.68 with SG CTA index. Non-compounded own curves, unaudited. VERIFIED (qoppac.blogspot.com/2026/04/annual-performance-update-year-12.html).
- Backtests: portfolio of 100+ futures net Sharpe about 1.29 (from round 1, 2021/11). Live is much lower (0.58-0.80) than backtest. Plan on live at roughly half the backtest, minimum.
- Nothing from Carver on CFDs, crypto or Kenya-based accounts.

## (c) Concrete ideas for Viko

1. Standardised forecast per market, daily only.
 How: compute EWMAC 16/64, 32/128, 64/256 and breakout 80/160 on daily closes, each scaled by Viko's own pooled scalar (B4) and capped at +/-20; combine with equal weights and FDM from rolling correlation.
 Benefit: replaces binary approval with a graded number; direct test of whether magnitude carries edge.
 Risk: scalars from a short or trending-biased sample are unstable; buy-only constraint (the proven edge is long-only) clips half the forecast range.
 Lab test: pool existing 975-trade universe and all days; bucket by forecast on old 70%/new 30%; need 100+ trades per half, t >= 2, slope monotonic, per market type.

2. Use the existing rule as one forecast (filter becomes a weight).
 How: wave-3 + above-EMA200 + stop 1.5 ATR becomes a binary +10 forecast, blended with EWMAC at fixed weights (for example 0.5/0.5).
 Benefit: keeps what is proven, adds days with positive trend but no wave-3 trigger, more trades per day.
 Risk: dilutes the +0.23R edge; blended rules are correlated, so FDM near 1.0-1.1.
 Lab test: trade-level R after costs versus the 975-trade baseline, both halves.

3. Sizing: vol-target the whole book, with a low target.
 How: use B6 with tau = 12% (his retail starter value) and cap per-instrument weight; reserve the existing MAX_OPEN = 5 and 3% daily loss limit as hard guards.
 Benefit: automatic de-risking; one dial; compare to today's 0.5% per trade.
 Risk: at small capital the minimum lot makes exposure larger than the formula says; realised vol overshoots target.
 Lab test: replay with min-lot rounding on a 500-5,000 account; measure realised vol vs target, drawdown (lab/audit.py Monte Carlo, 95th percentile drawdown under 20%).

4. Cost gate (speed limit) in SR units.
 How: for every market and rule compute cost per round trip / annual vol and the rule's turnover; admit only if annual cost <= SR_expected/3 (use 0.08 not 0.13 as the conservative number); include swap as holding cost.
 Benefit: cheap, deletes losing market/rule pairs before capital is spent; formalises why intraday failed.
 Risk: spreads vary intraday; expected SR is itself unknown.
 Lab test: apply to the 975 trades by asset class; keep only if net R improves on both halves and trade count stays near one approval a day.

5. 10% buffer with trade-to-edge, and forecast-based exit.
 How: B7. Replace "all or nothing" rebalancing with the band; reduce position as forecast falls rather than only trailing stop.
 Benefit: fewer small orders, lower spread paid, which matters most on a small account.
 Risk: the target-2 exit is an owner decision (30 Nov); changing exit needs owner approval after lab proof.
 Lab test: A/B against SPLIT_AT_T1 behaviour with gap-aware fills.

6. Slow allocation sleeve using Carver's fixed-weight handcraft.
 How: equal weight by asset-class group, IDM from COMPUTED rho; start with 3-6 instruments of the cheapest cost class and add more as capital grows.
 Benefit: matches his advice "more instruments rather than cash buffer" and the retail SR ladder (0.24 -> 0.35 at 5 -> 0.45 at 10).
 Risk: high correlation across Viko's markets caps IDM near 1.2-1.4.
 Lab test: build 3, 5, 8, 12-instrument portfolios in time order; report SR and drawdown per half.

7. Carry as swap-rate signal (exploratory).
 How: forecast = smoothed (long swap - short swap) / vol, scalar to mean |10|, small weight.
 Benefit: the only non-price rule in his mix (40% of his own system).
 Risk: CFD swaps are broker-set, include markups, and change; may just reflect cost not edge.
 Lab test: needs historical swap data per broker, which Viko may not have; start by logging it.

8. Elliott/Wyckoff as annotations only; keep a weight at zero until marginal-contribution tests pass.

## (d) Open gaps
- Handcrafting weight table (book, chapter 12 / 15) not read.
- Exact text of Leveraged Trading, including the "0.01 SR per trade" cost filter I recalled in round 1: not confirmed (the 0.010 SR figure above is a FTSE example, not a filter).
- The full position-sizing code (positionsizing page) and block-value definitions for non-futures: my formula is the book version.
- The costs.md page: rate-limited at the fetch service, not read.
- Whether Carver's scalars hold for CFD stocks/crypto: unknown; estimate locally.
- Live-versus-backtest for long-only daily CFD baskets: no source.
- Minimum lot data per Viko broker (MT5, Deriv, Binance, Bybit): not researched this round.

## (e) Sources
- https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/sysdata/config/defaults.yaml
- https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/docs/backtesting.md
- https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/systems/provided/rob_system/config.yaml
- https://raw.githubusercontent.com/robcarver17/pysystemtrade/master/systems/provided/rules/ewmac.py , breakout.py , carry.py
- https://www.github.com/willsliou/pysystemtrade/blob/master/systems/provided/futures_chapter15/futuresconfig.yaml
- https://qoppac.blogspot.com/2020/04/how-fast-should-we-trade.html
- https://qoppac.blogspot.com/2016/03/ , /2018/12/portfolio-construction-through_7.html , /2021/10/
- https://qoppac.blogspot.com/2023/05/trading-and-investing-performance-year.html and /2026/04/annual-performance-update-year-12.html
- https://the7circles.uk/?p=27818 , 27855 , 27861 , 27890 , 27928 , 24214 , 24243 (reader summaries of Leveraged Trading and Systematic Trading)
- Round 1: qoppac 2020/07, 2016/01, 2023/02, 2021/11, 2020/05
