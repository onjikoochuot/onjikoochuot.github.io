# Advances in Financial Machine Learning (Lopez de Prado, 2018): notes for intraday gold, metals and energy

Purpose: knowledge base for a coding agent designing research for intraday trading (5-minute to 1-hour bars, flat by session end) in gold, with silver, copper, crude oil and natural gas. Content is paraphrased from the book with chapter references. Material that is my own judgment or not in the book is marked "(my addition)" or "(proposal)". Formulas are restated in standard notation; no code is reproduced.

---

## 1. The book in one paragraph

Off-the-shelf machine learning fails in finance for structural reasons: observations are not independent (labels overlap in time), signal-to-noise is tiny, markets adapt, and above all researchers run so many backtests on one history that the best-looking result is almost always a fluke. The cure is a pipeline: build activity-based bars and sample at meaningful events (Ch. 2); label with the path-aware triple-barrier method and use meta-labeling to separate side from bet/no-bet and size (Ch. 3); weight observations by uniqueness (Ch. 4); make features stationary while keeping memory via fractional differentiation (Ch. 5); validate with purged, embargoed and combinatorial cross-validation (Ch. 7, 12); judge features with importance analysis instead of repeated backtests (Ch. 8); size bets from predicted probabilities (Ch. 10); and report results deflated for the number of trials (Ch. 11, 14). The author's slogan: "Backtesting is not a research tool. Feature importance is." A backtest is for discarding bad models, never for tuning good ones.

---

## 2. Bar types (Ch. 2)

**Why not time bars.** Markets do not process information at a constant clock rate, so time bars oversample quiet periods and undersample busy ones; their returns show serial correlation, heteroscedasticity and non-normality. Sampling by activity (ticks, volume, dollars) gives returns closer to IID Gaussian (Mandelbrot-Taylor for ticks, Clark for volume).

**Standard bars** (each stores open, high, low, close, VWAP, volume, timestamp):
- Tick bars: close after a fixed number of trades. Weakness: order fragmentation (a 10-lot can print as 1 or 10 ticks) and auction prints that count as one tick.
- Volume bars: close after a fixed number of contracts. Immune to fragmentation.
- Dollar bars: close after a fixed traded notional. Preferred by the book: bar counts per day stay far more stable when price level changes a lot, and they are robust to share/contract changes. Bar size may itself be recalibrated over time.

**Information-driven bars** sample faster when one-sided flow arrives. Need a sign per trade by the tick rule: b_t = +1 if price rose, -1 if fell, previous sign if unchanged.
- Tick imbalance bars (TIB): theta_T = sum of b_t. Close at the first T with |theta_T| >= E0[T] * |2P[b=+1] - 1|, where E0[T] (expected bar length) and P[b=+1] are exponentially weighted averages over prior bars.
- Volume/dollar imbalance bars (VIB/DIB): theta_T = sum of b_t * v_t (v = contracts or dollars); threshold E0[T] * |2v+ - E0[v]|, with v+ the buy-side share of expected per-tick volume.
- Runs bars (tick/volume/dollar): track the larger of cumulated buy-side and sell-side totals (no netting); close when it exceeds E0[T] times the larger expected side contribution. They detect order splitting (sweeps, icebergs).

**Practical for gold (my addition).**
- True imbalance/runs bars need tick data with aggressor side. With only 1-minute OHLCV, build time bars, or approximate dollar/volume bars by accumulating minute bars until a threshold is crossed (boundaries quantized to a minute).
- Gold's price rose many-fold over decades, so fixed-contract volume bars give wildly different bar counts per year; use dollar bars or a threshold recalibrated on past data only to target a constant bars per day.
- Recipe: dollar volume per minute = price x volume x contract size (100 oz for COMEX GC); accumulate; when the threshold is hit emit first open, max high, min low, last close, summed volume; fix the overshoot rule.
- Compare candidates with the book's own diagnostics (Exercise 2.1): serial correlation of returns, variance of monthly return variances, Jarque-Bera statistic, stability of bar counts.

**Futures rolls (Ch. 2.4).**
- The "ETF trick" converts a futures position, spread or basket into the value of one dollar invested (rolls handled at the roll bar, carry and costs included, tradable volume set by the least liquid leg). Spreads with changing weights show fake convergence, so never feed raw spreads.
- Single contract shortcut: cumulate roll gaps (new contract open minus old contract last close), subtract from prices; roll backward so the end matches live prices.
- Rolled prices can go negative (book cites natural gas, cotton). To keep a positive series: return = rolled price change / previous raw price; compound returns into an index. Keep raw prices for position sizing and margin.

**Event sampling and the CUSUM filter (Ch. 2.5).** Models learn better from relevant moments. Symmetric CUSUM on y_t (e.g. log-price changes), with E_{t-1}[y_t] the prior-value expectation: S+_t = max(0, S+_{t-1} + y_t - E_{t-1}[y_t]); S-_t = min(0, S-_{t-1} + y_t - E_{t-1}[y_t]). Fire an event when S+_t > h or S-_t < -h, then reset that sum to 0. Unlike Bollinger-band crossings, a price hovering at a threshold does not fire repeatedly; a full run of size h is required. Threshold h is free (book's exercise: std of daily returns); use a multiple of local volatility (my addition) and count it as a trial. The filter can run on any statistic (structural-break, entropy, microstructure).

---

## 3. Labeling (Ch. 3)

**Fixed-horizon method and flaws.** Label +1/0/-1 by the return over h bars versus +/- tau. Flaws: bad time-bar statistics; a constant tau ignores volatility (mostly zeros in quiet periods, mostly +/-1 in wild ones); ignores the path, rewarding trades a stop would have closed. Better: volatility-scaled tau (EWM std of returns; book example uses span of 100), but the path issue remains.

**Triple-barrier procedure.** For each event i at t_{i,0}:
1. Target width trgt_i = local volatility (return units).
2. Upper barrier +pt*trgt_i, lower barrier -sl*trgt_i (multipliers need not be equal; 0 disables; with a known side, returns are multiplied by the side).
3. Vertical barrier at t_{i,0} + h bars (or clock time), or none.
4. Walk forward; t_{i,1} = first touch of any barrier.
5. Label +1 if upper hit first, -1 if lower, and if vertical first: sign of the return (author's preference) or 0 (test it).
6. Store the return, t_{i,0}, t_{i,1} (needed for weights and purging).

Configurations [pt, sl, vertical]: [1,1,1] standard; [0,1,1] exit by time unless stopped; [1,1,0] no time limit (unrealistic for flat-by-close); [0,0,1] equals fixed-horizon.
- With no primary model (learning side and size), barriers must be symmetric because the profit and stop barriers cannot be told apart without a side.
- A minimum target (minRet) skips events too small to trade; set it from real round-trip costs (my addition).
- For flat-by-close, cap the vertical barrier at the session's flat-by time and label net of costs (my addition).

**Meta-labeling procedure.** Use when a rule or model already gives the side.
1. Primary model gives side s_i in {-1,+1}; tune for high recall (many false positives accepted).
2. Run triple-barrier with the side (asymmetric barriers allowed, profit-take on the side's favorable direction).
3. Meta-label y_i = 1 if the side-adjusted return is positive, else 0.
4. Train a binary secondary model on features X (including primary output, volatility, break and microstructure features, time of day), only on events the primary model fired.
5. If it predicts 1, take the primary side and size by the predicted probability (Section 8); else pass.

Benefits per the book: raises F1 by filtering false positives; limits overfitting (ML never picks direction); makes a transparent rule an ML system; allows separate long and short models; sizing gets its own dedicated model (accurate on small bets and inaccurate on large ones ruins you). Score with F1 or log-loss, not accuracy (an always-0 classifier scores high accuracy with zero recall). The book also advises dropping rare labels (under ~5%) when classes are too imbalanced, and generally dropping the neutral class.

---

## 4. Sample weights and uniqueness (Ch. 4)

**Problem.** Labels span [t_{i,0}, t_{i,1}]; overlapping spans share returns, so labels are not IID. Forcing non-overlap destroys information; instead correct weights and resampling.

**Definitions.**
- Concurrency c_t: number of labels whose span covers the return from t-1 to t.
- Uniqueness of label i at t: u_{t,i} = 1/c_t when active, else 0.
- Average uniqueness: mean of u_{t,i} over the label's life (reciprocal of the harmonic mean of c_t over that span). Computed with future-known t1 but used only as a training weight, so no leakage.

**Bagging consequences.** A bootstrap with I draws leaves about 63% unique items when independent; with only K << I non-overlapping outcomes it is fewer. Redundant draws make trees near-identical (average correlation near 1), so bagging stops reducing variance and out-of-bag accuracy is inflated. Fixes: (a) drop overlaps (loses too much); (b) bagging max_samples = mean average uniqueness; (c) sequential bootstrap: draw uniformly, then for each next draw weight each candidate by the average uniqueness it would have if added to the draws so far, normalize, draw. Monte Carlo in the book: median uniqueness ~0.7 sequential versus ~0.6 standard.

**Return-attribution weights.** w~_i = | sum over the label's span of r_{t-1,t} / c_t | (log returns), rescaled so weights sum to the observation count. Needs no neutral class.

**Time decay.** Weight decays piecewise-linearly in cumulative uniqueness (not clock time): newest weight 1; parameter c sets the oldest: c=1 none; 0<c<1 decay to a positive floor; c=0 decay to zero; c<0 erases the oldest fraction. Final weight = attribution weight x decay.

**Class weights.** Default "balanced" (or "balanced_subsample" within bagging). Check that libraries apply weights in both fitting and scoring (the book lists scikit-learn bugs).

**Gold note (my addition).** CUSUM events on 5-minute gold with holds of tens of bars overlap heavily within a session; effective sample size is a fraction of event count; report it.

---

## 5. Stationarity and fractional differentiation (Ch. 5)

**Dilemma.** Models need stationary inputs, but returns (integer differencing) erase memory, where predictive structure lives (e.g. distance from a long-run level). Prices keep memory but are non-stationary. Find the smallest differencing order d that achieves stationarity.

**Definition.** (1 - B)^d with real d, expanded binomially: weights w_0 = 1, w_k = -w_{k-1} (d - k + 1)/k. d=0 leaves the series; d=1 gives weights 1, -1, 0, ... (returns); 0<d<1 gives slowly decaying negative weights (long memory).

**Implementation.** Expanding window: early values lack history and a drift appears. Fixed-width window (FFD, preferred): drop weights with |w_k| below a threshold tau (book uses 1e-5 or 1e-2), same weights everywhere, no drift; result is stationary but not Gaussian.

**Recommended procedure.** Take log prices (or a cumulative sum) so some differencing is needed; compute FFD(d) for d in [0,1]; pick the smallest d where the ADF test rejects a unit root at 5%; use that series as the feature. Report correlation with the original series (book: ~0.995 at d=0.35 on E-mini S&P, ~0.03 for ordinary returns; ADF 5% critical value about -2.86).

**Table 5.1 facts (daily log prices of front futures; all 87 contracts stationary below d=0.6).**
- Gold GC1: ADF about -2.22 at d=0, -2.75 at d=0.2 (just short), -3.41 at d=0.3 (passes), -4.49 at d=0.4. Minimum d roughly 0.2 to 0.3.
- Copper HG1: -2.83 at 0.2 (borderline), -3.91 at 0.3. Crude CL1: -2.20 at 0.3, -3.26 at 0.4. Heating oil HO1: -2.66 at 0.2, -3.71 at 0.3.
- These are daily results; re-estimate d at 5-minute frequency on training data only, and refit periodically (my addition).

**Where to apply (my addition).** Log price, distance from rolling VWAP, cumulative signed volume, cumulative tick-rule signs, volatility series.

---

## 6. Validation (Ch. 7, 9, 12)

**Why k-fold leaks.** Serially correlated features and overlapping labels make a training point just before a test fold a near-duplicate of a test point. Leakage needs both X and Y to be similar; it manufactures false discoveries when features are irrelevant. Shuffling and out-of-bag scores make it worse. A second failure (Ch. 11-14) is reusing the test set while developing, which is selection bias.

**Purging.** For each test fold, remove from training every observation whose label span overlaps any test label span (starts inside a test span, ends inside it, or envelops it).

**Embargo.** Also drop training observations that begin within a window h after the test fold ends, to cover serial correlation; book finds h ~1% of the sample often sufficient. Not needed before the test fold. Check by confirming scores stop improving as fold count rises toward T.

**Purged k-fold.** Contiguous, unshuffled test folds with purging and embargo; use for development, tuning, feature importance, scoring.

**Hyperparameter search (Ch. 9).** Use the purged CV object. Randomized search with sampled distributions (log-uniform for scale parameters) controls compute budget; score meta-labeling with F1, others with negative log-loss (accuracy ignores probability quality); bag the final model.

**Walk-forward versus CV.** Walk-forward is historically interpretable, needs no embargo, but tests one path that can be overfit by repeated tries, depends on event order, and decides early with little data. CV gives equal-size training sets and out-of-sample forecasts for all data, still one path, no historical meaning, needs purging.

**Combinatorial purged CV (CPCV).**
1. Split T observations in time order into N contiguous groups.
2. Choose k test groups per split; there are C(N,k) splits, each trained on the other N-k groups after purging and embargo.
3. Paths: phi[N,k] = (k/N) C(N,k) = C(N-1,k-1). Each path is assembled so every group appears once.
4. Compute a Sharpe (and other statistics) per path, giving a distribution.

Examples: N=6,k=2 gives 15 splits, 5 paths; N=10,k=2 gives 45 splits, 9 paths; with k=2, N = target paths + 1 and each fit uses a fraction 1 - 2/N of the data. Why it reduces false discoveries: variance of the mean across phi paths is sigma^2/phi * (1 + (phi-1) rho_bar); lower path correlation gives lower variance, and the researcher cannot pre-target unknown paths.

**Intraday design (proposal).** If labels end before the close, spans never cross days, but features with multi-day memory (EWM volatility, FFD, rolling stats) still leak across days; embargo at least one session plus the longest feature lookback. Form CPCV groups from calendar blocks (weeks or months). Keep one untouched recent holdout, used once; every look is a trial.

---

## 7. Feature importance and avoiding false discoveries (Ch. 8)

Principle: before any backtest, fit with purged CV and ask which features drive performance. Repeating tweak-and-backtest finds a spurious "significant" strategy in about 20 tries at 5%.

**Substitution effects** (multicollinearity) dilute importance. Mitigate by PCA-orthogonalizing standardized features (keep components covering ~95% of variance). Since PCA ranks features without labels, agreement between the supervised ranking and PCA ranking (weighted Kendall's tau, emphasizing top ranks) is evidence the finding is not pure overfit.

**Methods.**
- MDI (mean decrease impurity): in-sample, trees only, average impurity reduction per feature, sums to 1. Use max_features=1 to avoid masking; treat zeros from unselected features as missing; baseline for a useless feature is 1/(number of features). Biased toward high-cardinality features; twins split credit.
- MDA (permutation importance): out-of-sample; per purged fold, shuffle one test column and measure the drop in score (log-loss, accuracy or F1). Works for any model; can conclude nothing matters; identical twins each look useless.
- SFI (single feature importance): out-of-sample score of one-feature models. No substitution but misses joint effects.

Use all three; in the book's 40-feature synthetic test (10 informative, 10 redundant, 20 noise), MDI and MDA put noise last while SFI ranked some informative features below noise because of joint effects.

**Parallelized versus stacked.** Parallelized: per-instrument importances aggregated. Stacked: standardize features per instrument (trailing window), pool all instruments into one dataset. The author prefers stacking (more data, less dilution, features that matter across instruments are likelier real). Here: pool gold, silver, copper, crude, natural gas (my addition).

**Sanity checks (my addition).** Run the pipeline on synthetic data with known informative/redundant/noise features, and on pure noise (shuffled labels), to confirm no edge appears.

---

## 8. Bet sizing from predicted probabilities (Ch. 10)

**Formula.** Binary case with predicted probability p: z = (p - 1/2)/sqrt(p(1-p)); size m = 2 Phi(z) - 1 in [0,1], times the side. Multi-class (one versus rest): z = (p~ - 1/K)/sqrt(p~(1-p~)) with p~ the top class probability. Computed examples: p=0.52 gives m about 0.03; 0.55 about 0.08; 0.60 about 0.16; 0.70 about 0.34; 0.80 about 0.55. Meta-labeling: p = P[bet profitable]; if the model says take it, position = m x primary side. Check probability calibration out of sample first (my addition).

**Averaging active bets.** Use the mean size over all bets still alive (until their t1) rather than overriding with the newest; reduces turnover.

**Discretization.** m* = round(m/d) d with step d in (0,1] to suppress tiny trades.

**Dynamic size and limit price.** Sigmoid of divergence x = forecast - price: m = x/sqrt(w + x^2), with width calibrated by w = x^2 (m*^-2 - 1) for a chosen size m* at divergence x (book: m*=0.95 at x=10 gives w about 10.8). Target position = int(m Q); shrinks to zero as price reaches the forecast; breakeven limit price is the average of the inverse function f - m sqrt(w/(1-m^2)) over intermediate sizes, so rebalancing never realizes a loss. A power function sign(x)|x|^w is an alternative.

**Other approaches.** Mixture-of-two-Gaussians CDF of net concurrent long minus short bets; budgeting by dividing concurrent bet count by its historical maximum; meta-labeling probabilities (preferred, Section 3).

**Strategy risk (Ch. 15).** For n bets per year with symmetric payouts, annualized Sharpe = (2p-1)/(2 sqrt(p(1-p))) sqrt(n) (book: p=0.55 needs ~396 bets for Sharpe 2). With payoffs pi+ (probability p) and pi-: Sharpe = ((pi+ - pi-)p + pi-)/((pi+ - pi-) sqrt(p(1-p))) sqrt(n); book example n=260, pi-=-0.01, pi+=0.005, p=0.7 gives 1.17, p=0.72 gives 2, breakeven p=2/3. Estimate the probability that true precision falls below the breakeven by bootstrapping bet outcomes. Breakeven precision before costs is |pi-|/(pi+ + |pi-|) (my addition).

---

## 9. Backtest overfitting (Ch. 11-14)

**The seven sins (Deutsche Bank list reproduced in Ch. 11).**
1. Survivorship bias (current universe only).
2. Look-ahead bias (information not yet public; check timestamps, releases, revisions; for gold also bar-time labeling and trading on the same close that generated the signal).
3. Storytelling (ex-post narrative for noise).
4. Data mining/snooping (training on test data).
5. Transaction costs (hard to know without trading).
6. Outliers (strategy depends on few extreme events).
7. Shorting (borrow cost/availability; mostly irrelevant for futures).

Also: nonstandard performance maths, hidden risk, unrepresentative periods, ignoring stop-outs/margin calls and funding costs.

**Laws.** Use feature importance, not backtests, for research; do not let backtest results steer research; report every result with all the trials behind it. Even a flawless backtest is probably a fluke if it is not your first. Recommendations: model whole universes, bag, record all backtests, simulate scenarios (CPCV, synthetic) not one history, restart after failure.

**Probability of backtest overfitting (PBO, combinatorially symmetric CV).**
1. Collect P&L series of all N trials into a T x N matrix M.
2. Split rows into S (even) time-ordered blocks.
3. For each choice of S/2 blocks as in-sample (IS), with the complement out-of-sample (OOS): find the best IS trial n*; compute its relative rank omega in (0,1) among trials OOS.
4. Logit lambda = ln(omega/(1-omega)); negative means the IS winner is below the OOS median.
5. PBO = fraction of combinations with lambda < 0. S=16 gives 12,870 combinations. Also report IS-vs-OOS degradation and probability of OOS loss (book example: PBO ~0.74).

**Probabilistic Sharpe ratio (PSR).** With per-period (non-annualized) SR_hat, T returns, skewness g3, kurtosis g4 (3 if Gaussian):
PSR[SR*] = Phi( (SR_hat - SR*) sqrt(T-1) / sqrt(1 - g3 SR_hat + ((g4-1)/4) SR_hat^2) ). It rises with SR_hat, T and positive skew; falls with fat tails. Should exceed 0.95.

**Deflated Sharpe ratio (DSR).** PSR with benchmark replaced by the expected maximum Sharpe from N independent zero-skill trials:
SR* = sqrt(V[{SR_n}]) ( (1 - gamma) Z^{-1}[1 - 1/N] + gamma Z^{-1}[1 - 1/(N e)] ),
with V = variance of trial Sharpes (same per-period units), Z^{-1} the inverse normal CDF, gamma about 0.5772. DSR = PSR[SR*], require above 0.95.
- Inputs to log: selected strategy's return series (T, skew, kurtosis, SR_hat); Sharpe of every trial; number of effectively independent trials N (correlated variants count as fewer; the book stresses counting, and clustering of trials is later literature, outside this book).
- Scale (computed, unit trial variance): expected max about 1.6 (N=10), 2.5 (N=100), 3.3 (N=1,000), 3.9 (N=10,000); bounded by sqrt(2 ln N). Thousands of grid/feature trials demand a high Sharpe on a long sample.

**Minimum backtest length (not derived in this book).** The book cites Bailey, Borwein, Lopez de Prado and Zhu (2014). From that paper (verify before use): years needed grows roughly with 2 ln N / SR_target^2 (annualized Sharpe, IID returns). Count independent regimes, not bars (my addition).

**Synthetic data for exit rules (Ch. 13).** Fit a discrete Ornstein-Uhlenbeck process to observed prices (OLS on lagged deviation gives phi, sigma; half-life = -ln 2/ln phi), simulate ~100,000 paths, apply a mesh of stop/target pairs with a maximum holding period, pick the Sharpe-maximizing pair. The book conjectures (unproven) a unique optimum. Rationale: rule derives from the process, not a single historical path. Caveat: assumes mean reversion; trending behavior needs another generator (my addition). Use to sanity-check triple-barrier widths, not instead of CPCV.

---

## 10. Backtest statistics to report (Ch. 14)

- **General:** time range (spans several regimes); average capital; capacity; leverage; maximum position size; ratio of longs; bets per year (a bet is a run of positions on one side until flat or flip, fewer than trades); average holding period; annualized turnover; correlation to the underlying.
- **Performance:** total P&L, P&L from longs, time-weighted annualized return, hit ratio, average return of hits, average return of misses.
- **Runs and risk:** concentration (HHI-style, 0 even to 1 one dominant) of positive returns, of negative returns, and of bets over months; drawdown (between high-water marks); time under water; 95th percentile of each.
- **Implementation shortfall:** broker fees per turnover; slippage per turnover; dollar performance per turnover (how much costlier execution can get before breakeven); return on execution costs (should be a large multiple).
- **Efficiency:** annualized Sharpe (assumes IID), information ratio, PSR, DSR.
- **Classification scores for the meta-model:** accuracy (TP+TN)/all; precision TP/(TP+FP); recall TP/(TP+FN); F1 = 2PR/(P+R); negative log-loss (rewards calibrated confidence). Degenerate cases (no predicted or no actual positives) leave precision or recall undefined.
- **Attribution:** split P&L by risk class and report Sharpe per category (here: session/time of day, volatility regime, side, instrument; my addition).
- Add (my addition): trial count and DSR, PBO, CPCV path distribution (mean, std, worst), effective sample size, doubled-cost result.

---

## 11. Structural-break and microstructure features (Ch. 17-19)

**CUSUM filter** (event trigger): Section 2.

**CUSUM tests.**
- Brown-Durbin-Evans: standardized one-step recursive residuals from expanding least squares, cumulated; under stable coefficients this behaves like a zero-mean random walk. Caveat: arbitrary start.
- Chu-Stinchcombe-White on levels: S_{n,t} = (y_t - y_n)/(sigma_hat_t sqrt(t-n)), sigma_hat_t^2 = average squared one-step change, null of no drift; critical value sqrt(b + ln(t-n)), b about 4.6 at 5%. Take the supremum over start n in a backward window. Cheap for 5-minute data (my addition).

**SADF (explosiveness).** Detects bubbles and collapses that ordinary unit-root tests miss. On log prices, regress change in y_t on constant, y_{t-1} and L lagged changes; the ADF statistic is beta_hat/se(beta_hat) with H0: beta <= 0. SADF_t = the supremum of that statistic over start points t0 in [1, t - tau] with end point t fixed (tau = minimum window); computed at every t. Spikes during explosive stretches, falls after. Beta<0 means mean-reverting, 0 unit root, >0 explosive. Quadratic in sample size (book: petaflops for hundreds of thousands of bars), so cap the start-point range, subsample or compute at event times only (my addition). Robust variants: quantile ADF (a high quantile of the ADF values over start points, with an interquantile dispersion) and conditional ADF (mean and dispersion above a quantile). Sub/super-martingale tests fit polynomial, exponential or power trends and take the supremum of the absolute t-value of the growth coefficient, divided by (window length)^phi, phi in [0,1], to offset the bias to long windows; feed several phi to the model.

**Entropy (Ch. 18).** Shannon entropy H = -sum p log2 p; redundancy = 1 - H/log2(alphabet). Low entropy means compressible patterns (book links compressed markets to inefficiency and bubbles). Estimators: plug-in (word frequencies), Lempel-Ziv, Kontoyiannis (longest match of upcoming string in the preceding window; short matches mean high entropy). With about 100 symbols, a roughly 10-letter alphabet is needed for accurate entropy; a 2-letter encoding underestimates badly. Encodings: sign; quantile (bins fitted on training data); sigma (equal-width bins). Use non-time bars or FFD series if possible. Candidate use: entropy of rolling return signs or order-flow imbalance as a regime filter between momentum and mean reversion (book motivation, untested for gold).

**Microstructure features (Ch. 19).**
- Tick rule sign b_t as in Section 2; derived features: expected next sign (Kalman filter), breaks in it, entropy of the sign sequence, runs-test t-value, FFD of cumulative signs, serial correlation of signed volume (persistence suggests order splitting or informed trading).
- Roll measure: price = mid + b_t c with c the half spread, signs independent and equiprobable. Then cov(dp_t, dp_{t-1}) = -c^2 and var(dp) = 2c^2 + sigma_u^2. So c = sqrt(max(0, -cov(dp_t, dp_{t-1}))); noise variance = var(dp) + 2 cov. Noisy on 5-minute bars; prefer quotes if available (my addition).
- Parkinson high-low volatility: E[(ln(H/L))^2] = 4 ln 2 * sigma^2 and E[ln(H/L)] = sqrt(8/pi) sigma.
- Corwin-Schultz spread: beta_t = expected sum of squared ln(H/L) over two bars; gamma_t = (ln of the two-bar high over two-bar low)^2; alpha_t = (sqrt(2 beta_t) - sqrt(beta_t))/(3 - 2 sqrt 2) - sqrt(gamma_t/(3 - 2 sqrt 2)); S_t = 2(e^alpha - 1)/(1 + e^alpha), negative alpha set to 0. Works from OHLC bars.
- Kyle's lambda: price impact; regress dp_t on b_t V_t (signed volume) over a rolling window; higher means less liquid. The author finds the regression t-value often more informative than the estimate. With OHLCV only, signing bars needs an approximation not in the book (e.g. by close-to-close direction); label it approximate.
- Amihud's lambda: |d ln p| over a bar regressed on the bar's dollar volume; no trade signs needed; correlates with intraday effective spread (Hasbrouck).
- Hasbrouck's lambda: d ln p over a bar regressed on the sum of b_t sqrt(p_t V_t); Bayesian estimation in the original; book prefers activity-based bars to 5-minute bars.
- PIN = alpha mu/(alpha mu + 2 epsilon) (alpha: probability of an information event; mu, epsilon: informed and uninformed arrival rates). VPIN under a volume clock (volume V per bar): VPIN = sum of |V_buy - V_sell| over the last n bars / (n V), i.e. average absolute order-flow imbalance OI = 2 x buy share - 1. Evidence on predictive power is mixed (some studies found none for volatility); treat as a candidate. Needs signed volume; with OHLCV only, approximate (probabilistic "bulk" classification is literature outside this text).
- Other (need tick/book data): round-lot trade frequency (human GUI traders), quote cancellation rates and market-versus-limit order ratios, TWAP signatures (imbalance at the start of each minute), option-implied information, serial correlation of signed order flow.

**Realistic on 1-5 minute OHLCV gold (my addition).** Directly: CUSUM, SADF/CSW, Parkinson volatility, Corwin-Schultz, Amihud, sign entropy, return autocorrelation, FFD. Approximate with a signing rule: Kyle, Hasbrouck, order-flow imbalance, VPIN. Need tick/book data: true Roll at tick scale, cancellation rates, round-lot stats.

---

## 12. Proposed research recipe for gold 5m (PROPOSAL, built from the book)

Everything here is a proposal to be audited. Count each choice as a trial and log it.

1. **Data and bars.** Front and next gold futures (COMEX GC) at 1-minute or tick with volume, plus silver, copper, crude, natural gas. Build roll-adjusted, non-negative series (Section 2); keep raw prices for sizing. Build 5-minute time bars and dollar bars, compare diagnostics, freeze one. Fix the session window before looking at results.
2. **Event sampling.** Symmetric CUSUM on log returns with h = multiple of EWM volatility; require expected move to exceed a multiple of round-trip cost; track events per day.
3. **Primary rule (side).** A few pre-declared simple hypotheses with an economic rationale (momentum after a CUSUM trigger, fade of an over-extended move, rule conditioned on SADF explosiveness). High recall.
4. **Triple-barrier meta-labels.** trgt = volatility at event; pt, sl from a short pre-declared list (cross-check with the O-U simulation); vertical = min(N bars, flat-by time). Meta-label 1 if net-of-cost side-adjusted return > 0. Store t0, t1.
5. **Features (stationary, no look-ahead).** FFD price-distance, EWM and Parkinson volatility ratios across horizons, SADF/CSW on limited windows, sign entropy, return autocorrelation, Amihud (and approximate Kyle) lambda, Corwin-Schultz spread, time of day, distance from session VWAP, scheduled-release flags, cross-market features from silver/copper/crude. Standardize with trailing windows only.
6. **Weights.** Concurrency, average uniqueness, return attribution, optional decay, balanced class weights; report effective sample size.
7. **Model and validation.** Bagged shallow trees or random forest with small max_features, large minimum leaf weight, max_samples about average uniqueness (or sequential bootstrap); the book leans to bagging over boosting because overfitting is the larger risk. Purged k-fold with embargo; importance analysis (MDI, MDA, SFI on orthogonalized, stacked features); drop inconsistent features before any backtest; randomized hyperparameter search inside purged CV.
8. **CPCV backtest.** E.g. N=10, k=2 (9 paths) with purging and embargo; probabilities to sizes (Section 8), averaged and discretized, within risk caps; realistic time-of-day costs; double-cost stress. One plain walk-forward on the recent holdout, once.
9. **Statistics and deflation.** Path-distribution statistics (Section 10); PSR on daily-aggregated P&L (my addition, to limit intraday autocorrelation); DSR with logged trial count and trial Sharpe variance; PBO from the trial P&L matrix. Pass thresholds: DSR above 0.95 (book); PBO well below 0.5 (my judgment). Replicate on silver and copper without refitting.
10. **Decision.** On failure, discard and start with a new pre-declared hypothesis; do not tweak against the same backtest.

---

## 13. Warnings and limits for a small retail project

**Data.** The book assumes tick data with aggressor sides, full order-book messages and long histories. Retail 1-minute OHLCV cannot support true imbalance bars, VPIN, cancellation rates or tick Roll; you get approximations. Futures data issues (rolls, session boundaries, daylight saving, early closes, bad prints) create artifacts a flexible model will exploit; audit first. Years of 5-minute bars hold only a few independent macro regimes; bar count is not sample size.

**Costs.** At 5-minute holds the edge per trade is small and slippage around data releases can erase it; model costs by time of day and stress at 2x.

**Statistics.** Trial counting is the main practical danger: bar type, h, barriers, horizon, features, model and hyperparameters multiply into thousands of trials. Log everything from day one; DSR is meaningless without it. Every holdout look is a trial. Annualized Sharpe assumes IID, which intraday P&L violates. Edge may be a precision only slightly above breakeven times many trades, fragile to small degradation. Meta-labeling cannot create an edge the primary rule lacks. VPIN, entropy and SADF are literature candidates; the book's evidence uses E-mini S&P, not gold. Markets adapt: use decay or periodic refits and monitor live results against the CPCV path distribution.

**Compute.** The book assumes HPC. For a small project: vectorize (numpy/numba), cap SADF windows or compute only at events, parallelize across folds, cache labels and features, use 8 to 12 CPCV groups, use max_samples = average uniqueness instead of the sequential bootstrap, randomized search rather than grid. Verify library defaults with tests (e.g. shuffled labels must score at chance under purged CV).

**Scope.** The book has no gold strategy and no intraday session analysis; examples are mainly E-mini S&P futures. The only gold-specific facts taken from the book are the Table 5.1 stationarity values; everything else about gold is my application.
