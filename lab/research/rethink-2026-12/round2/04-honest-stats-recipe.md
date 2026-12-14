# 04 - Honest-statistics recipe for the Viko lab

Research only. No repo files changed. Simulations are in /tmp/sim/*.py (synthetic data, so they illustrate behaviour and do not measure Viko). Marks: VERIFIED = read on a primary or documentation page this session. UNVERIFIED = from memory or a secondary source; confirm before coding it into policy. COMPUTED = my Python on synthetic data.

Fetch outcomes: the Bailey & Lopez de Prado DSR PDF and the Bailey et al. PBO PDF loaded but with garbled equations. Harvey-Liu loaded. The Cameron-Gelbach-Miller PDF, White 2000, Hansen 2005, Romano-Wolf, Politis-Romano and the Wiecki PDF did not load (no primary text). arch library docs (SPA, optimal_block_length) loaded.

## (a) Round 1: right, wrong, missed

Right
- t >= 3 as a bar for a newly discovered factor (Harvey-Liu-Zhu). VERIFIED in Harvey-Liu: Bonferroni hurdles t about 2.8 for 10 tests and 3.66 for 200 tests.
- Naive t of 975 trades overstates evidence if same-day trades are correlated. Correct instinct; round 1 only assumed the design effect (1.9 to 3.7). My toy sim (COMPUTED) gives design effects of 1.2 at 5% within-week correlation and 1.6 at 15%. Real value must be measured from the trade list.
- Naive monitors false-alarm; calibrate to a false-alarm budget. Right, now reproduced on a Viko-shaped R distribution (section c4).
- Backtests predict live results poorly (Wiecki, R-squared < 0.025). Secondary summary only; UNVERIFIED at the paper level.

Wrong or shaky
- "Expected best null t of about 3.1 for 561 trials" ignores that trials are correlated and nested. The formula depends on how many independent trials exist and on how spread their Sharpe ratios are. DSR does not give a single answer: with 975 trades, N=561, the DSR for the baseline runs from 0.99 (trial-SR dispersion 0.02 per trade) to 0.63 (0.04) to 0.04 (0.06) (COMPUTED, table below). The round-1 verdict "survives but not by a wide margin" is not provable until the real dispersion is measured.
- Round 1's MinTRL table used normal-only arithmetic. With Viko-shaped skew (about 1.6) and kurtosis (about 5.9), the formula changes sizes (section c6).
- Round 1 cites Harvey-Liu's "91% haircut" as general. It is a worked example (SR 0.92, 200 tests, Bonferroni). VERIFIED as example only.

Missed
1. The baseline rule is itself the winner of the search. Viko's pbo.py treats the baseline as trial 0 and applies N=60, but the real selection (wave 3, EMA200, 1.5 ATR, no crypto, daily, buy only) happened across about 560+ variants on the same data. N must be the full ledger count.
2. Clustering by entry week. permtest.py, audit.py and pbo.py all treat trades as independent.
3. Beta: a random-entry baseline. Trend-filtered long entries earn drift. My toy test (COMPUTED, GBM, 80 markets x 14 years, same trailing-stop exit for all entries, costs 0.16% round trip): random entries above EMA200 earned +0.25R at 8% annual drift (and +0.25R below EMA200 too). That equals Viko's +0.23R headline. The toy is not Viko, but it shows the edge cannot be called real until measured against random entries with identical exits and costs on the real data.
4. Min p-value in permtest.py (see section d).
5. Monte Carlo shuffling of trade order destroys clustering (see section d).

## (b) Verified methods, formulas

Notation: R_i = net R of trade i, n trades, G clusters.

**B1. Clustered t-stat (mean-only model).** Cluster by entry week (also report by entry month; multi-day holds and shared macro days link weeks).
- e_i = R_i - Rbar. s_g = sum of e_i over trades in cluster g.
- Var(Rbar) = [G/(G-1)] * sum_g s_g^2 / n^2. t = Rbar / sqrt(Var).
- Compare to t distribution with G-1 df, not normal. The cluster-robust estimator and G-1 df rule are from Cameron-Gelbach-Miller 2011 (UNVERIFIED this session: PDF did not load). The mean-only form follows directly from the sandwich formula.
- COMPUTED (synthetic, 728 weeks, 975 trades, Gaussian R with common weekly shock): at 15% within-week correlation, the naive 5% one-sided test rejects a true zero 10.3% of the time, the clustered test 5.9%. With no clustering both test near 5 to 7% (my sim shows 6.7% for both at rho=0, Monte Carlo noise of about 0.5 points on 2,000 runs plus fat-tailed weekly counts; not a defect of the formula).
- Report also: two-way clustering (week and market) as a second check (UNVERIFIED but standard).

**B2. Stationary bootstrap by month (Politis-Romano 1994).**
- Build a monthly series: M_t = sum of R_i over trades entered in month t (zero if none). Resample months with random block lengths L_k ~ Geometric(p=1/L), wrap circularly (UNVERIFIED: the Politis-Romano page did not load; wiki confirms only that random block lengths define the stationary bootstrap).
- Block length: arch.bootstrap.optimal_block_length returns b_sb (stationary) and b_cb (circular), Politis-White 2004 with Patton-Politis-White 2009 correction. VERIFIED from arch docs. Use b_sb rounded up, minimum 2 months.
- Statistic: mean monthly M. CI = percentiles of bootstrap means. p-value: share of recentered bootstrap means (subtract observed mean) >= observed mean; use (hits+1)/(B+1), B >= 9,999.
- COMPUTED (synthetic AR(1)=0.3 monthly series): iid standard error 0.308 vs stationary-bootstrap (mean block 3) 0.361, a 17% increase.

**B3. Sharpe, PSR, MinTRL, DSR (Bailey and Lopez de Prado).** Use per-period non-annualized Sharpe. The paper's own thresholds are non-annualized (VERIFIED via the DSR page's code snippet note).
- SRhat = mean(x)/sd(x), g3 = skewness, g4 = raw (not excess) kurtosis of x, T = number of observations.
- PSR(SR*) = Phi[ (SRhat - SR*) * sqrt(T-1) / sqrt(1 - g3*SRhat + ((g4-1)/4)*SRhat^2) ]. UNVERIFIED as typeset (garbled), but identical to the implementation already in pbo.py `deflated()` and consistent with the Wikipedia description that PSR is DSR with threshold 0 (VERIFIED in words).
- MinTRL(SR*, alpha) = 1 + [1 - g3*SRhat + ((g4-1)/4)*SRhat^2] * [ Phi^-1(1-alpha) / (SRhat - SR*) ]^2. UNVERIFIED (equation missing from extracted text; matches the standard published form).
- Expected maximum (VERIFIED from the paper's Python snippet): SR0 = sqrt(V) * [ (1-gamma)*Phi^-1(1 - 1/N) + gamma*Phi^-1(1 - 1/(N*e)) ], gamma = 0.5772156649, V = variance of SR estimates across the N trials, N = number of INDEPENDENT trials.
- DSR = PSR(SR0). Effective N: the paper's appendix gives average-correlation and information-theory approaches (VERIFIED in words; formulas garbled). Warning from the paper: the estimate can itself be overfit when trials outnumber observations.

**B4. FWER and FDR over the full ledger (Harvey-Liu, VERIFIED).**
- Bonferroni: reject if p_i <= alpha/M.
- Holm: sort p ascending; reject rank k while p_(k) <= alpha/(M+1-k); stop at first failure.
- BHY (FDR, step-up, valid under dependence): hurdle for rank k = (k/M)*alpha/c(M), c(M) = sum_{j=1..M} 1/j. Start from the largest p; the first p below its hurdle is rejected together with all smaller p.
- Haircut: SR to t = SR*sqrt(years); p; adjusted p; back to t; adjusted SR = t/sqrt(years). Harvey-Liu example: 0.92 -> 0.08 for 200 Bonferroni tests.
- Caveat: these need one valid p-value per ledger entry. Use clustered-bootstrap p-values (B1/B2), not naive ones.

**B5. White Reality Check / Hansen SPA.**
- Setup (UNVERIFIED, from memory; arch docs confirm only the interface): d_k,t = benchmark loss - model k loss (or model k return minus benchmark return). Statistic Vbar = max_k sqrt(T)*dbar_k. Null distribution by stationary bootstrap of the d matrix, recentered at zero (White). Hansen: studentize dbar_k by its bootstrap standard deviation and recenter only models whose dbar_k exceeds -sqrt(2*loglog T * omega_k^2 / T) (arch: "consistent" p-value recenters only if closer than a log(log(T)) bound). Report SPA lower, consistent, upper p-values.
- Library: arch.bootstrap.SPA(benchmark, models, block_size, reps=1000, bootstrap='stationary', studentize=True). VERIFIED from arch docs. Inputs are LOSSES (negative returns). Default block_size is sqrt(T): set it explicitly from optimal_block_length. Use reps >= 5,000.
- Benchmark choice matters: the benchmark is the null rule (random-entry baseline from c3, mean R after costs), not zero.

**B6. Romano-Wolf stepdown (UNVERIFIED, memory).** Compute t_k for all ledger entries on the weekly/monthly P&L matrix; bootstrap the full matrix jointly (same resampled periods for all columns); step 1 critical value = (1-alpha) quantile of max_k |t*_k - t_k|; reject all k with t_k above it; drop them and repeat on the rest until none reject. Gives FWER control and more power than Holm because it uses the correlation between rules. Prefer this over Bonferroni since Viko's variants are nested and highly correlated.

## (c) Concrete ideas

### c1. Single "honest report" script (lab/honest.py)
- How, per candidate rule, output one block: (1) n, mean R, naive t; (2) weekly-clustered t and G-1 df p-value; (3) monthly stationary-bootstrap CI and p; (4) lift vs random-entry baseline with the same bootstrap; (5) DSR at N=ledger count with V measured from the ledger; (6) Holm/BHY/SPA verdicts against the ledger; (7) same for older 70% and newer 30%; (8) MinTRL.
- Benefit: one number set for every future rule, owner-readable; ends the situation where each script uses a different standard.
- Risk: more tests means more analyst freedom; fix the pipeline before running it on the live rule.
- Lab test: run it on today's baseline first. Ship criteria (proposal, not changed here): clustered t >= 3.0 for new rules, DSR >= 0.95 at honest N, BHY-significant at 5%, lift over random baseline > 0 on both halves with >= 100 trades each.

### c2. Trial ledger with aligned series
- How: lab/ledger.jsonl, one line per tested variant, appended by every lab script: id, date, description, rule predicate, n, mean R. Plus a parquet or npz matrix of weekly P&L (rows = weeks, columns = variants), with zeros for no-trade weeks. Count variants across all markets and timeframes. Include dropped tests and sprints.
- Benefit: the only way to get an honest N and honest V for DSR; also the input for SPA and Romano-Wolf.
- Risk: back-filling the 560+ past tests may be incomplete; assume the undercount and sensitivity-test N from 560 to 2,000.
- Lab test: rebuild what exists from sprint*.py and the README checklist; report how many cannot be reconstructed.

### c3. Random-entry baseline design (the missing control)
- How: for every real trade (market m, date d, signal bar), draw K=200 pseudo-trades with these constraints: same market class and universe of that date, same direction (long), close above EMA200, stop distance equal to the real trade's ATR multiple, same exit code path (T2/trailing, same SPLIT_AT_T1 setting), same costs from costs.ts, same gap-aware stop fills, and no overlap with an open position in that market. Entry dates are drawn from the same market's dates within +-60 trading days of the real date (keeps market regime similar) or, as a second variant, from all eligible days. Compute mean R for each of the K draws. Baseline distribution = K means. Real rule must beat baseline mean; p = (count baseline >= real + 1)/(K+1). Report excess R = real minus baseline mean, with the clustered/bootstrapped CI from B1/B2.
- Benefit: removes long-only/drift/EMA200 beta and any exit-rule gift. My toy GBM showed random entries above EMA200 earned +0.25R with the trailing exit at 8% drift: the same size as Viko's headline. If this holds on real data, the edge is the exit and the trend, not wave 3.
- Risk: matched-date draws are conservative; unmatched draws flatter the rule. Report both. Needs the engine to expose a function that simulates a trade from an arbitrary bar (look-ahead-free).
- Lab test: run on all 975 trades; also run on the "above EMA200, any wave" population.

### c4. CUSUM with calibrated false alarms, per rule
- How: z_i = (mu0 - R_i)/sd0 (sd0 and mu0 from backtest, mu0 = planning value, e.g. +0.17R). S_i = max(0, S_{i-1} + z_i - k), k = (mu0 - mu_alt)/(2*sd0). Alarm when S > h. Choose h by simulation so P(alarm within 250 trades | true mean = mu0) = 5%. Resample R with the stationary bootstrap on months so clusters are preserved (UNVERIFIED which of iid vs block inflates false alarms on Viko's data).
- COMPUTED (synthetic R: 43% wins, mean +0.23, SD 1.73, skew 1.6; iid draws; 20,000 runs per row):

  | planning mean vs alternative | h | false alarm in 250 | detect in 250 trades if truth = alternative | in 500 | median delay |
  |---|---|---|---|---|---|
  | +0.17R vs 0R | 24.7 | 5.0% | 46% | 83% | 232 |
  | +0.17R vs -0.15R | 19.1 | 5.1% | 86% | 99% | 132 |
  | +0.17R vs +0.05R | 27.7 | 4.8% | 27% | 66% | 280 |

- Meaning: with about 250 trades a year (the owner's one approval a day), a monitor with a 5% yearly false-alarm rate catches "edge fully gone" in the first year only about 46% of the time. Use CUSUM as a disaster stop (mean near -0.15R detected 86% within 250 trades), not a fine meter.
- SPRT: a Wald SPRT for H0: mean = mu0 vs H1: mean = mu1 with Gaussian R uses LLR increments (mu1-mu0)(R - (mu0+mu1)/2)/sd^2; boundaries A = ln((1-beta)/alpha), B = ln(beta/(1-alpha)) (UNVERIFIED, from memory of Wald). The MQL5 simulation (practitioner source, round 1) found a one-shot latching SPRT detected degradation only 3.3% of the time; do not use it as a monitor.
- Add a second CUSUM on slippage versus costs.ts (fills are cheaper to measure than P&L).
- Benefit: objective stop. Risk: autocorrelation raises false alarms, so recalibrate on block-resampled data; never auto-resume (Confirm.tsx).
- Lab test: reproduce the table on the real R series with block-bootstrap; ship only if false alarms stay <= 5% per year.

### c5. DSR with measured V and N, and sensitivity table
- How: compute V as the variance of per-period SR across the ledger columns (weekly series), set N via the information approach or by a sensitivity band (N = 100, 561, 2,000). Use T_eff = T / design effect from B1.
- COMPUTED table (baseline R shape above, per-trade SR 0.133, skew 1.57, kurt 5.86; DSR at N=561):

  | std dev of trial SRs (per trade) | SR0 | DSR, T=975 | DSR, T=975/1.6 | DSR, T=975/3 |
  |---|---|---|---|---|
  | 0.02 | 0.062 | 0.993 | 0.974 | 0.922 |
  | 0.04 | 0.124 | 0.626 | 0.601 | 0.574 |
  | 0.06 | 0.185 | 0.035 | 0.076 | 0.148 |

  With N=60 (pbo.py default) the 0.04 row gives 0.91, enough to pass at 0.9 and miss 0.95; N=561 drops it to 0.63.
- Meaning: the verdict hinges on V, which is a measured quantity, not a judgment. This is the single most valuable missing number.
- Risk: V from nested filters understates dispersion (filters of one edge set have similar SRs); V from the full ledger of different rules and markets is the right input.

### c6. Minimum track record length for live and paper
- COMPUTED (skew 1.57, kurtosis 5.86; MinTRL in trades, one-sided 5%, T counts independent observations):
  - Observed +0.23R vs null 0: 126 trades. Observed +0.17R: 242. Observed +0.10R: 743.
  - Observed +0.23R vs required floor +0.05R: 205; floor +0.10R: 392. Observed +0.17R vs floor +0.10R: 1,423.
- Meaning: at 250 trades a year, proving the planning edge (+0.17R) beats zero takes about 1 year; proving it beats a +0.10R cost floor takes about 5.7 years. Divide trades by the design effect (about 1.2 to 1.6 in my toy) for effective sample.
- Use: paper incubation is a bug and catastrophic-decay test, not proof. Gate one: fills and slippage within 1.5x model by 60 trades. Gate two: clustered t >= 2 at about 240 to 400 trades.

### c7. Reality-check the whole ledger (SPA or Romano-Wolf)
- How: weekly P&L matrix from c2; benchmark = random-entry mean series from c3; arch.SPA(benchmark_losses, model_losses, block_size=b_sb, reps=5000). Report SPA consistent p. Run Romano-Wolf to list which individual rules survive.
- Benefit: tests "is the best of 560 better than random" directly, with correlation between variants accounted for.
- Risk: arch is not installed here (pip needed); needs weekly alignment of all trials. Low power when trials are nested.

## (d) Gaps in Viko's existing scripts (read only)

permtest.py
- Min p: 5,000 permutations with `hits / n` gives p = 0 when no shuffle reaches the observed mean, so "p<0.0001" cannot come from this file. Valid reporting is (hits+1)/(n+1) >= 0.0002; to claim 0.0001 you need >= 10,000 shuffles.
- Sign-flip is per trade, so it ignores clustering. Flip signs per week-cluster (flip all R in a week together) to respect dependence.
- The null (symmetric distribution around zero) is not "random entry"; it keeps the winner/loser magnitudes and only removes the mean. It does not test beta.
- Uses pstdev (population SD) for t; use sample SD (n-1) or the clustered t from B1.

audit.py
- Monte Carlo shuffles trade order. This breaks the cluster structure, so 95th-percentile drawdown is understated when losses arrive together across markets. Replace with stationary bootstrap by month (B2) and keep concurrent positions together.
- Drawdown applies compounding sequentially; with up to MAX_OPEN = 5 concurrent positions and same-week clusters, risk is stacked. Simulate by calendar day with the open-position cap.
- "t" in S() is naive (pstdev).
- The 10%-of-winners drop is random. Add a worst-case: drop the top 10 winners (the audit already prints concentration; link them).
- Drawdown flag mean+2sd over a handful of episodes is weak statistics; treat as descriptive.

pbo.py
- N default 60 and the matrix population is nested filters of the already-selected edge, so PBO and DSR measure only the filter step. The selection of the edge itself (about 560+ variants) is not in the matrix. Provide the ledger (c2).
- var_sr is computed from per-trade SRs of filter subsets of different size, with high overlap; this underestimates V. Use weekly-series SR across the full ledger.
- DSR uses T = number of trades, treats trades as independent. Use T_eff.
- Mean of per-trade SR vs monthly CSCV mixes units (trades vs months); fine inside each test but do not compare the two.
- CSCV looks right against the paper's steps (VERIFIED: rank/(N+1), logit, PBO = share of logits <= 0, C(S,S/2) combos, S=16 recommended). `(soos <= oos_b).sum` ranks ties favourably; negligible.
- Nested trials give weak PBO power (all share the same trades). PBO of 0.2 here proves little.

purged_cv.py
- Purge and embargo are correct in design (label window t to t + bars*7/5 days). Folds are contiguous by trade index, not equal calendar time, so busy years get larger folds. Use equal-time folds.
- Trade windows are purged only for trades overlapping the test fold's whole span; cross-market same-day trades in training still share the same market shock. Add a calendar-day purge: remove training trades entered within +-5 days of any test-fold trade.
- Only the 38 filters in `trial_filters` are candidates; the CV answers the filter step, not the edge itself.

Missing entirely: clustered t, bootstrap CIs, random-entry baseline, SPA or FDR, MinTRL, CUSUM calibration, regime-conditional reporting with a pre-registered list.

## Open gaps
- No real SD of R, skewness, kurtosis or cluster structure from the 975 trades (I did not run on real data). Everything quantitative above uses a synthetic stand-in: SD 1.73, skew 1.57, kurtosis 5.86.
- White, Hansen, Romano-Wolf, Politis-Romano and CGM formulas are UNVERIFIED primary-source; arch docs and a library implementation can serve as ground truth in tests.
- Effective-N estimation for DSR on nested variants is unresolved; sensitivity bands are the fallback.
- Wiecki et al. 888-study: numbers from secondary summary only.
- Toy random-entry test used GBM with fixed drift; real baseline must run on real candles with the true engine exits.
- Unknown whether costs.ts charges overnight financing (relevant to min-edge floor in c6).

## Sources
- Harvey and Liu, Evaluating Trading Strategies (VERIFIED: Bonferroni, Holm, BHY, haircut steps): https://people.duke.edu/~charvey/Research/Published_Papers/P116_Evaluating_trading_strategies.pdf
- Bailey and Lopez de Prado, Deflated Sharpe Ratio (VERIFIED: expected-max recipe and effective-N discussion; equations garbled): https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf ; abstract https://papers.ssrn.com/abstract=2460551 ; description https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio
- Bailey, Borwein, Lopez de Prado, Zhu, Probability of Backtest Overfitting (VERIFIED CSCV steps): https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf
- arch SPA docs (VERIFIED interface): https://arch.readthedocs.io/en/latest/multiple-comparison/generated/arch.bootstrap.SPA.html
- arch optimal_block_length (VERIFIED, Politis-White 2004, Patton-Politis-White 2009): https://arch.readthedocs.io/en/latest/bootstrap/generated/arch.bootstrap.optimal_block_length.html
- Bootstrap overview (partial): https://en.wikipedia.org/wiki/Bootstrapping_(statistics)
- Not retrieved (UNVERIFIED): Cameron, Gelbach, Miller 2011 JBES; White 2000 Econometrica; Hansen 2005 JBES; Romano and Wolf 2005; Politis and Romano 1994 JASA; Harvey, Liu, Zhu RFS 2016 (https://www.nber.org/papers/w20592); Wiecki et al. 2016.
- Round-1 inputs: /home/claude/research2/06-validation-and-live-monitoring.md, /home/claude/research2/14-algo-platforms.md, MQL5 monitor simulation https://www.mql5.com/en/articles/24470
- Viko code read: /home/claude/onjikoochuot.github.io/lab/permtest.py, pbo.py, purged_cv.py, audit.py
