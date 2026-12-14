# 05 - Machine learning for return prediction: what works for a small retail project

Researcher 5 of 30. Research only; no repo files touched. Note on method: the web-search budget ran out partway through, and three fetches (Lim/Zohren deep momentum, Kelly-Xiu survey, arXiv 2308.01915) were blocked. Anything from those areas is flagged "not verified" below.

## 1. Findings (numbers and URLs)

### 1.1 Gu-Kelly-Xiu (GKX): ML does find signal, but in a specific place
- Data: monthly US stocks, March 1957 to December 2016, almost 30,000 stocks (about 6,200 per month), 920 predictors. Train 1957-74, validate 1975-86, test 1987-2016. https://www.nber.org/papers/w25398.pdf
- Out-of-sample monthly R2 (all stocks): OLS -3.46%, elastic net 0.11%, gradient-boosted trees 0.34%, random forest 0.33%, neural nets 0.33% to 0.40% (best: 3-layer net, 0.40%). Same source.
- Long-short decile Sharpe for the neural net: 1.35 value-weighted, 2.45 equal-weighted (OLS: 0.61 / 0.83; S&P 500 buy-and-hold: 0.51). Same source.
- Winning predictors were boring: price trends (1-month reversal, 12-month momentum), liquidity (dollar volume, bid-ask spread), and volatility. Same source.
- The R2 is tiny (a third of one percent a month). The value comes from ranking thousands of stocks and trading the extremes.

### 1.2 Those gains shrink hard once frictions are applied
- Avramov, Cheng, Metzker (Management Science 2023): excluding microcaps, distressed stocks, or high-limits-to-arbitrage periods "considerably weakens" deep-learning profits; reasonable trading costs erode them further because turnover is high and positions are extreme. https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2022.4449 (abstract only; no Sharpe figures were available to me).
- Implication for Viko: a published ML Sharpe of 1.3 to 2.5 should be mentally cut to well under 1 for a retail account trading liquid names. That is my inference, not a number from the paper.

### 1.3 "Virtue of complexity" (Kelly-Malamud-Zhou): contested, and about market timing, not stock picking
- Claim: models with far more parameters than observations (random Fourier features, up to about 12,000 parameters) predict the monthly US market better than simple ones. Reported market-timing Sharpe is about 0.47 a year, t about 3.0, with an information ratio vs. buy-and-hold of 0.31. Inputs are 15 Goyal-Welch macro predictors; sample 1926-2020. https://www.nber.org/system/files/working_papers/w30217/w30217.pdf
- Pushback (as summarised in a 2025 arXiv paper by Coqueret and Laguerre): Berk says it lacks economic grounding; Nagel argues the random-feature model collapses to a low-complexity kernel ridge (in small samples it behaves like volatility-timed momentum); Buncic finds that adding a constant reverses the pattern. https://arxiv.org/html/2506.23619v1
- Out-of-sample check in FX (Federal Reserve FEDS 2025-089): complexity helps only with a 12-month window and loses to plain linear regression at 120 months; it never reliably beats a random walk. https://www.federalreserve.gov/econres/feds/files/2025089pap.pdf
- Read: no reason for Viko to chase giant models. The one durable idea inside the debate is that volatility-timing (changing exposure with risk) carries much of the gain.

### 1.4 Gradient-boosted trees vs deep nets on noisy tabular financial data (Numerai)
- Wong and Barahona tested Numerai v4 data over 2015-2022: LightGBM-dart without feature engineering had the best result (mean rank-correlation 0.0278, "Sharpe" 0.979, max drawdown 0.162); an MLP got 0.893; TabNet 0.543. Engineered features made trees worse. Projecting out risky features raised Sharpe to 1.18; choosing which features to project each week from recent performance reached 1.46. All models did worse in test than validation, which the authors blame on alpha decay. Caveat: this "Sharpe" is of weekly rank correlation, not portfolio returns. https://arxiv.org/pdf/2301.00790v4.pdf
- A one-year Numerai participant's lessons: signal-to-noise is very low, validate by K-fold not one holdout, treat the validation set as a sanity check only, and expect "no secret sauce" (non-linear trees, ensembles, era-based grouping). About 100% return on staked capital over the year, about one hour a week. https://medium.com/@ferrerabertran/one-year-participating-in-the-numerai-machine-learning-competition-7-lessons-learned-d540318bd2c7 (single anecdote).

### 1.5 Jane Street Kaggle: adaptation beat cleverness
- Two competitions (2020-21, 2024-25). Winners used purged time-series cross-validation. In the 2024 winner's breakdown, online learning with a one-day refit added about +0.0080 on the score, feature work +0.0030, auxiliary targets +0.0020, and ensembling +0.0007. The 2021 winner (1st of 4,245) used a supervised autoencoder, noise augmentation, and sample weights. https://vankyle00.github.io/trading-models/docs/concepts/02-jane-street-key-concepts.html (a secondary mirror, not Kaggle itself; I could not confirm any private-leaderboard shake-up numbers).
- Takeaway: with non-stationary data, how often you refit and how you validate matter more than model architecture.

### 1.6 Meta-labeling (López de Prado): modest, conditional evidence
- A Hudson & Thames study on S&P 500 e-mini tick data (July 2011 to February 2019, data cost about $750) put a classifier on top of two simple rules (Bollinger mean-reversion, 20/50 SMA trend). Out-of-sample accuracy and precision improved, more so for mean-reversion; trend-following out-of-sample precision was 0.48 to 0.54. The authors concede only two simple primary models, hand-tuned parameters, no bet-sizing, and different volatility in the two test periods. They note it works best when the primary model already has some edge: "If the algorithm is bad then meta-labeling would likely only reduce the downside." https://hudsonthames.org/does-meta-labeling-add-to-signal-efficacy/ (Sharpe and drawdown tables were not readable in my fetch.)
- Critics on QuantConnect's forum argue a meta-model adds no new information from the same features, and in one grid-search experiment it widened the range of outcomes with a lower average Sharpe; commenters reported it made their results worse. https://www.quantconnect.com/forum/discussion/14706/why-meta-labeling-is-not-a-silver-bullet/ (forum, not peer reviewed).
- Fit for Viko: it is the right shape of tool (primary rule already has edge, ML only vetoes or sizes) but the sample is small (975 trades).

### 1.7 LLM and news trading: real at first, decaying, and contaminated by memory
- Lopez-Lira and Tang, GPT-4 headline sentiment, Oct 2021 to May 2024, about 4,123 US stocks: pre-cost drift Sharpe 2.97 (overnight news), 2.63 (intraday). With 5 bps round-trip costs the cumulative return falls from about 700% to above 300%; at 10 bps above 100%; at 20 bps the strategy is unprofitable. Annualised Sharpe by period: 6.54 (2021Q4), 3.68 (2022), 2.33 (2023), 1.22 (Jan-May 2024). Edge is stronger in small stocks and for negative news. https://arxiv.org/pdf/2304.07619v6
- Memorisation: GPT-4o identified the company in 100% of anonymised Apple, Meta and Microsoft earnings calls; telling it to "use only data before 2010" did not stop it recalling (97.6% to 98.0% GDP-direction accuracy under the constraint, but about 40% after its real cutoff). https://arxiv.org/html/2504.14765v2
- A proposed test (Gao, Jiang, Yan, Dec 2025): on 91,361 Bloomberg headlines (2012-2023) about 37% of one LLM's apparent predictive effect came from lookahead (interaction t = 4.86), and it vanished on post-cutoff data. https://arxiv.org/html/2512.23847v1
- Read: any LLM backtest over dates the model was trained on is untrustworthy. Only forward, post-cutoff, live-logged results count, and the edge is at 5 to 10 bps cost levels that a retail broker spread often exceeds.

### 1.8 Deep learning on limit-order books: great classification, no proven profit
- Briola, Turiel, Aste (INTC, LOBSTER data; train Feb-May 2019, test June 2019): MLP weighted F1 0.61/0.62/0.63 (horizons 10/50/100 book updates) matched or beat CNN-LSTM 0.62/0.61/0.61; random about 0.34. They did not evaluate trading profit and tested only one large-tick stock. https://arxiv.org/pdf/2007.07319v3
- Briola, Bartolucci, Aste (UCL/LSE): "trading simulations are not part of this work"; high forecast power does not guarantee actionable signals; usefulness depends on low-latency infrastructure (for small-tick stocks 100 updates often take 10 seconds or more). https://arxiv.org/abs/2403.09267v2
- Viko cannot get level-2 data through MT5/Deriv retail feeds, nor compete on latency. This is a dead end for the project.

### 1.9 Honest validation tools
- Deflated Sharpe Ratio (Bailey and López de Prado, 2014) corrects Sharpe for the number of strategies tried and for non-normal returns. https://papers.ssrn.com/abstract=2460551 (abstract only). Probability of Backtest Overfitting: https://papers.ssrn.com/abstract=2326253 (listed, not read).
- A 2026 study with walk-forward splits (4-year train, 2-year validation, 30-day embargo, 9 splits, 50 S&P stocks) stresses that optimisers overfit and p-values without snooping correction are only descriptive. https://arxiv.org/html/2602.00080v1

## 2. Evidence quality and caveats

- GKX and Avramov are the strongest sources (peer-reviewed, 60 years of data), but they are monthly, cross-sectional, thousands of stocks, with fundamentals. Viko has a few dozen to a few hundred markets and mostly price data.
- The complexity debate is unsettled; replication in FX is negative. Treat it as "no free lunch from size."
- Numerai and Kaggle numbers are not returns. Competition scores are rank correlation or a utility score, not an after-cost P&L.
- LLM papers are short samples (about 3 years) and decaying; contamination tests exist but are new.
- Things I did not verify (flagged): deep momentum networks (Lim, Zohren, Roberts), McLean-Pontiff post-publication decay, crypto ML results, r/algotrading anecdotes, Kelly-Xiu survey. I recall these directionally but give no numbers.
- Realistic expectation (my inference): for a retail trader on liquid instruments after costs, ML adds at best a modest improvement to an edge that already exists. A standalone ML model reaching Sharpe above 1 after costs should be treated as an overfitting suspect until proven on later data.

## 3. Concrete ideas for Viko

### Idea 1 - Meta-label the one slice that works (veto/rank, not predict)
- How: take every historical daily wave-3 buy that passes the current `testedEdge()` rule (975 trades). Label each trade win/loss (or R-multiple above 0). Train a deliberately small model (logistic regression or depth-3 gradient-boosted trees, at most 8 features: ATR%, distance above EMA200, 60-day return, volatility rank, market index above its EMA200, days since breakout, volume ratio, stop distance in ATR). Use it only to skip the worst-ranked third of signals or to scale risk between 0.25% and 0.5%.
- Benefit: raises per-trade expectancy without inventing new signals; keeps the "one approval a day" goal if it vetoes only the weakest.
- Risks: 975 trades is small; 8 features across 975 rows overfits easily; QuantConnect critics say it adds nothing if features equal the primary model's. Possible frequency loss.
- Test: purged walk-forward by time (train old, test new, per market); compare with a random-skip baseline; need both halves to improve with the lab's rule (at least 100 trades per half, t at least 2). Report trials count and apply deflated Sharpe.

### Idea 2 - Cross-sectional ranker on daily/weekly bars (GKX-lite)
- How: for every scanned liquid stock/fund/index, build 10 to 20 features (1-month reversal, 12-1 momentum, 20/60-day volatility, dollar volume, distance from 200-day EMA, relative strength vs index). Target: forward 5 to 20 day return rank within the universe on each date. Fit ridge and LightGBM (monthly refit). Take only long signals from the top decile that are also above EMA200.
- Benefit: uses the evidence-backed feature families (trend, reversal, liquidity, volatility) and may surface candidates beyond wave-3.
- Risks: GKX-type gains concentrate in micro-caps and vanish after costs (Avramov); Viko's universe is small, so rank noise is high; crypto/forex excluded by earlier results anyway.
- Test: exclude illiquid names; weekly rebalance with a costs model; judge only on the newest 30% and per-market splits; accept if net after cost beats the current rule's +0.23R baseline with at least 100 trades per half.

### Idea 3 - Predict risk, not direction (volatility sizing and stop calibration)
- How: forecast next 5 to 20 day volatility (HAR-style regression or a small tree model on realised vol, ATR, gap size, index vol). Use it to scale position size to a constant risk budget and to choose the stop multiple above 1.5x ATR only when vol is falling.
- Benefit: the complexity debate suggests volatility timing is where much of the apparent gain lives (Nagel via the arXiv summary), and volatility is far more predictable than returns; lowers drawdown for a small account.
- Risks: reduces upside in calm trends; extra complexity.
- Test: replay the 975 trades with fixed vs vol-scaled risk; compare p95 Monte-Carlo drawdown from `lab/audit.py` (target under 20% at the default risk) and R per trade.

### Idea 4 - Frequent walk-forward refit and regime weighting
- How: instead of one model fitted once, refit every 1 to 3 months on a rolling window and weight recent samples more; add simple regime flags (index above EMA200, volatility tercile). Dropping drifting features by recent performance (Numerai dynamic projection) is an optional second step.
- Benefit: Jane Street's biggest measured gain came from online refits (+0.0080 vs +0.0030 for features); fights alpha decay that all the papers report.
- Risks: refit noise; looks better in backtests if validation windows leak.
- Test: purged/embargoed walk-forward vs static fit using identical features; only keep if it wins on the later 30% and in each market type.

### Idea 5 - Shadow-log LLM news verdicts, never backtest them
- How: from today, ask a current LLM once per approved candidate to classify the latest headline (negative/neutral/positive/uncertain) and store the answer next to the signal without acting on it. After about 150 trades compare outcomes of flagged vs unflagged ones. Use it at most as a "skip if clearly negative news" veto.
- Benefit: cheap (a few calls a day, within the credit goal); avoids the memorisation trap because every datapoint is after the model's cutoff.
- Risks: edge may already be gone (Sharpe 6.54 to 1.22 in 2.5 years); 10 to 20 bps costs kill it; slow evidence accumulation.
- Test: pre-register the rule; judge only forward data; a placebo using random flags.

### Idea 6 - Make the lab ML-proof: trial ledger, deflated Sharpe, purging
- How: add to `lab/research/README.md` a running count of every variant tried (the 156 + 405 intraday ones count too) and report deflated Sharpe / probability of overfitting next to each result; use purged, embargoed splits whenever labels overlap in time (a 20-day target overlaps 20 days of neighbours).
- Benefit: the cheapest way to avoid shipping a false positive; supports "evidence before opinion".
- Risks: more rigorous gating means fewer approved rules; that is the point.
- Test: re-run the current rule through the ledger; it should still pass with 975 trades (t about 2 or more on both halves).

### Idea 7 - Explicitly retire (do not build)
- Deep learning on order books, giant-parameter "complexity" models, and intraday ML on retail feeds. Evidence shows classification skill without proven profit, latency dependence, and no data access. Say so in the app roadmap to save credits.

## 4. Sources
- Gu, Kelly, Xiu, Empirical Asset Pricing via Machine Learning: https://www.nber.org/papers/w25398.pdf
- Avramov, Cheng, Metzker, Machine Learning vs. Economic Restrictions: https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2022.4449
- Kelly, Malamud, Zhou, Virtue of Complexity: https://www.nber.org/system/files/working_papers/w30217/w30217.pdf
- Coqueret and Laguerre, overparametrised models with posterior drift (critique summary): https://arxiv.org/html/2506.23619v1
- Kilic, Virtue or Mirage? (FX): https://www.federalreserve.gov/econres/feds/files/2025089pap.pdf
- Wong and Barahona, Numerai online learning: https://arxiv.org/pdf/2301.00790v4.pdf
- Numerai participant lessons: https://medium.com/@ferrerabertran/one-year-participating-in-the-numerai-machine-learning-competition-7-lessons-learned-d540318bd2c7
- Jane Street Kaggle notes (mirror): https://vankyle00.github.io/trading-models/docs/concepts/02-jane-street-key-concepts.html
- Hudson & Thames, meta-labeling: https://hudsonthames.org/does-meta-labeling-add-to-signal-efficacy/
- QuantConnect forum critique: https://www.quantconnect.com/forum/discussion/14706/why-meta-labeling-is-not-a-silver-bullet/
- Lopez-Lira and Tang, ChatGPT stock forecasts: https://arxiv.org/pdf/2304.07619v6
- Lopez-Lira, Tang, Zhu, The Memorization Problem: https://arxiv.org/html/2504.14765v2
- Gao, Jiang, Yan, A Test of Lookahead Bias in LLM Forecasts: https://arxiv.org/html/2512.23847v1
- Briola, Turiel, Aste, DL modelling of the LOB: https://arxiv.org/pdf/2007.07319v3
- Briola, Bartolucci, Aste, Deep LOB forecasting: a microstructural guide: https://arxiv.org/abs/2403.09267v2
- Bailey and López de Prado, Deflated Sharpe Ratio: https://papers.ssrn.com/abstract=2460551 ; Probability of Backtest Overfitting: https://papers.ssrn.com/abstract=2326253
- Sheppert, GT-Score (overfitting in trading optimisation): https://arxiv.org/html/2602.00080v1
