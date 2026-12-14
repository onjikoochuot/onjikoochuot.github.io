# 16 - Market regimes and regime-switching for Viko

Scope: regime detection (HMMs, jump models, volatility regimes, turbulence), regime gates, and whether they help out of sample. Focus on what could sit on top of Viko's daily edge (daily, buy-only, wave-3 above EMA200, ATR stop, about 975 trades, +0.23R after costs).

Search note: the shared web-search budget for this run ran out after about 14 searches, so the sources below come from fetched pages (and some are abstract-only). Several planned sources could not be read: the SSRN Faber page, FRED series pages (T10Y2Y), and the Hamilton/Susmel and Kritzman-Page-Turkington papers. Those are marked as unverified.

## 1. Findings and URLs

**Volatility-managed portfolios (Moreira and Muir, and the critique).** The volatility-timing idea (scale exposure down when recent realised variance is high) looked strong in-sample. The out-of-sample test is much weaker. Cederburg, O'Doherty, Wang and Yan (Journal of Financial Economics, 2020) report that most volatility-managed strategies show significant out-of-sample degradation in real time, and that in-sample alphas do not carry over. Summary page: https://alphaarchitect.com/does-portfolio-timing-based-on-volatility-signals-outperform-buy-and-hold/ . Their working paper: https://www.lehigh.edu/~xuy219/research/COWY.pdf . In that paper, real-time combinations beat the original factor on Sharpe ratio in 45 of 103 strategies (8 significant), but seven CER differences are significantly negative, which offsets the seven significantly positive ones. Momentum (Sharpe 0.92 vs 0.49 real-time) and betting-against-beta (1.09 vs 0.79) are the best cases. The authors attribute the failure mainly to unstable regression coefficients used to set the scaling. Sample: monthly data ending December 2016. Transaction costs are not in the summary I read.

**Financial turbulence (Kritzman and Li, 2010).** The turbulence index is a Mahalanobis distance of today's returns from their historical covariance. It is high when returns are unusual given recent co-movement. Secondary summary (no formula or thresholds): https://alphaarchitect.com/2020/05/11/skulls-financial-turbulence-and-risk-management/ . The summary reports that U.S. and non-U.S. equity correlation was about -17% when both were more than one standard deviation above their means, and +76% when both were more than one standard deviation below (monthly data, 1970 to 2008). Turbulent periods are described as having much lower risk-asset returns, without numbers. Original (paywalled): https://rpc.cfainstitute.org/en/research/financial-analysts-journal/2010/skulls-financial-turbulence-and-risk-management . The formula, threshold and return figures could not be checked.

**Trend timing (Faber, 2007).** A 10-month simple moving average rule across five asset classes was reported at 10.5% vs 9.9% annualised against buy-and-hold, roughly 1973 to 2012, before costs and taxes, with no out-of-sample split. Summary: https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages . The SSRN original could not be fetched.

**Regime-switching allocation (Ang and Bekaert, 2002).** A two-state Markov model with regime-dependent means, volatilities and correlations reproduces the asymmetric correlations seen in data. U.S.-U.K. volatility is about 7.04 in the bad regime vs 3.77 in the good one; correlation about 0.61 vs 0.45. The value of using regimes in allocation is small: ignoring regimes costs 0.14 cents per dollar in the bad regime and 0.05 in the good one (all-equity, three countries). Paper: https://business.columbia.edu/sites/default/files-efs/imce-uploads/gbekaert/papers/international%20assel%20allocation.pdf . Interpretation: regimes change risk strongly, but the payoff from acting on them is modest once costs and estimation error are included.

**Jump models vs HMMs (arXiv 2402.05272).** A two-state statistical jump model (penalised state switches, features: EWM downside deviation and EWM Sortino ratios) was compared with a two-state Gaussian HMM. Test period 1990 to 2023, rolling 12-year training windows, parameters refit every six months (jump model) and tuned by time-series cross-validation, 10 bp per one-way trade, one-day signal delay. Full table 1990 to 2023:
- S&P 500: buy-and-hold Sharpe 0.48, max drawdown -55.2%; HMM 0.54, -28.9%; jump model 0.68, -26.6%. Jump-model turnover about 44%.
- DAX: 0.30 / 0.35 / 0.44; drawdown -72.7% / -40.5% / -39.4%. Turnover about 170%.
- Nikkei 225: 0.12 / 0.19 / 0.31; drawdown -79.1% / -48.6% / -45.3%. Turnover about 72%.
Source: https://arxiv.org/pdf/2402.05272 . This is the most concrete out-of-sample regime-timing evidence I found. It is one-asset timing (in or out of the index), not stock selection, and turnover is high for the DAX.

**Model predictive control with a time-varying HMM (Nystrup and co-authors, Quantitative Finance, DOI 10.1080/14697688.2017.1342857).** The abstract claims higher return and lower risk than buy-and-hold in major indices after costs and a one-day delay. Only the abstract was readable: https://lup.lub.lu.se/record/aee3840b-06ee-4e2d-8b50-65f2c0d66b92 .

**Overfitting (Bailey, Borwein, Lopez de Prado and Zhu, Journal of Computational Finance).** The probability of backtest overfitting (PBO) is estimated with combinatorially symmetric cross-validation. In their overfit example (seasonal strategy on random-walk data, 8,800 parameter combinations, in-sample Sharpe 1.27), PBO is 55%: the in-sample best underperforms the median out of sample about 55% of the time. A planted real effect gives PBO 13%. The authors suggest rejecting models with PBO above 0.05. Paper: https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf . The paper's own numbers for the real-strategy example conflict (0.04% vs 4%), so cite with care.

**Macro regime inputs (FRED).** The yield-curve series (T10Y2Y) and high-yield spread series were planned sources. The FRED page could not be fetched in this run, so I cannot confirm start dates or whether ICE/BofA credit-spread series have limited history on FRED. Check the series before use.

## 2. Evidence quality

- Strong: the existence of regime structure in volatility and correlations (Ang and Bekaert; turbulence summaries). These are descriptive results, and they hold up across studies.
- Moderate: regime timing of a single index with penalised switching (arXiv 2402.05272). Out-of-sample on 33 years, costs included, but only three indices, one-asset exposure, and no check on the trade-count or Monte Carlo rules Viko uses.
- Weak or negative: volatility-managed stock factors (Cederburg et al. show out-of-sample failure for most of them); Faber's trend rule (pre-cost, no holdout, 1973 to 2012).
- Methodological warning: most regime papers choose the switch penalty or window length on the same data they report. PBO results show how easily that inflates results. Any regime parameter in Viko must be picked on the older 70% only, then judged on the newer 30%.
- Power problem for Viko: a macro quadrant or yield-curve regime flips only a handful of times in 14 years. A gate built on it cannot be tested on 100 trades per half on market-level data alone. It would have to be judged on Viko's own trades, which is where overfitting risk concentrates.

## 3. New ideas for Viko (each to be tested in the lab, not adopted)

**Idea A. Volatility-scaled position size, not a volatility filter.** Keep all current signals and trade count, but size each trade so that risk per trade scales with the inverse of the stock's recent realised volatility relative to its own 1-year history (on top of the existing ATR stop).
- Why: the owner's rule (filters must not halve the trade count) is preserved. Cederburg et al. show the timing gain often fails out of sample, so the lab must test it on the newer 30%.
- Benefit: smaller losses in high-volatility stretches and possibly lower Monte Carlo 95th-percentile drawdown.
- Risks: ATR-based stops already scale position size, so this may duplicate them. Expect little gain.
- Test: compare R-multiples and dollar P&L with and without scaling, same trades, both halves, with costs. Run lab/audit.py.

**Idea B. Cross-market turbulence gate on new entries.** Each day, compute a Mahalanobis turbulence score of the universe's daily returns against an expanding or trailing-one-year covariance. Block new buy entries only when the score is in the top decile of its own history. Open trades are untouched (consistent with OpenTradeNote).
- Why: Kritzman and Li report that correlations and risk move together in bad markets. Turbulence captures this without a return forecast.
- Benefit: the gate fires on market-wide stress rather than on one stock's chart, so the lost trades are the ones most correlated with a crash.
- Risks: the threshold is a free parameter (PBO risk). The gate could remove a large share of trades in a crash year, breaking the about-one-per-day target.
- Test: pick the decile on 70%, report blocked trades per year and the R on blocked vs kept trades, and require that it adds edge on both halves with at least 100 trades each. Use a fully causal computation (no look-ahead in the covariance).

**Idea C. Two-state jump-model regime gate on a market index.** Fit a 2-state jump model on an index that Viko scans (for example, a broad equity index), using downside deviation and Sortino features with rolling 12-year training, refit every six months, and choose the penalty on an 8-year validation window only. Allow new Viko buys only in the "up" state.
- Why: this is the best out-of-sample regime result found (arXiv 2402.05272): drawdowns roughly halved on the S&P 500 (-55.2% to -26.6%) and Sharpe rose 0.48 to 0.68 before the Viko filter.
- Benefit: exposure to the 2008 and 2020 type drawdowns could fall sharply.
- Risks: the 0/1 gate may just make the book sit out many periods, and with Viko's 1-per-day target it may cut frequency a lot. The DAX result came with 170% turnover, showing regime switching can churn. The paper's index-only result may not transfer to a stock-selection rule.
- Test: causal walk-forward model; report trades blocked per year. Compare against a simple index-above-200-day-EMA gate, which is the obvious baseline. If the jump model does not beat that baseline on both halves, it is not worth the complexity.

**Idea D. Market breadth as a regime gate (untested proposal).** Use the share of the scanned universe above its own 200-day EMA (a market-wide version of the per-stock trend test) as a regime input, and allow new buys only when breadth is above a level set on the older 70%.
- Why: Viko's edge is a trend-following edge. Breadth measures whether trends are broad or narrow. I found no citation that tests this exact measure; it is my proposal, not a finding.
- Benefit: uses data Viko already has, costs nothing, and may be more stable than macro series.
- Risks: largely redundant with the per-stock EMA200 condition. It must be shown to add edge beyond that condition.
- Test: add breadth as a conditioning variable in the lab, report the R on each breadth bucket, and check both halves.

**Idea E. Faber-style index trend gate, as the cheapest baseline.** Test a 10-month SMA on a broad index as an entry gate on Viko's buys, and use it as the benchmark that any fancier regime model must beat.
- Why: Faber reports a small improvement before costs, with no holdout. The rule barely changes trade count, so it is cheap to test.
- Benefit: low complexity, easy to explain to the owner.
- Risks: pre-cost, possibly redundant with EMA200. Expect little gain.
- Test: lab run on both halves with costs; record trades blocked per year.

**Idea F. Credit spread or yield-curve gate, only after data check.** Once FRED access is confirmed, test a high-yield spread or 10y-2y term-spread regime (low/high) as an entry gate. Because these change rarely, judge it on Viko's own trades, not on market-level statistics.
- Risks: very few regime changes in 14 years; the gate may be judged on a handful of episodes. Strong overfitting risk.
- Test: only as a secondary check after Ideas B or C.

## 4. Sources

Fetched and read (partially):
- https://alphaarchitect.com/does-portfolio-timing-based-on-volatility-signals-outperform-buy-and-hold/ (Cederburg et al. summary)
- https://www.lehigh.edu/~xuy219/research/COWY.pdf (Cederburg, O'Doherty, Wang, Yan working paper)
- https://alphaarchitect.com/2020/05/11/skulls-financial-turbulence-and-risk-management/ (turbulence summary)
- https://rpc.cfainstitute.org/en/research/financial-analysts-journal/2010/skulls-financial-turbulence-and-risk-management (abstract only, paywalled)
- https://www.cxoadvisory.com/technical-trading/long-term-outperformance-from-trends-defined-by-moving-averages (Faber SMA10 summary)
- https://business.columbia.edu/sites/default/files-efs/imce-uploads/gbekaert/papers/international%20assel%20allocation.pdf (Ang and Bekaert regime allocation)
- https://arxiv.org/pdf/2402.05272 (jump model vs HMM, 1990 to 2023 out of sample)
- https://lup.lub.lu.se/record/aee3840b-06ee-4e2d-8b50-65f2c0d66b92 (model predictive control HMM, abstract only)
- https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf (Bailey et al. PBO)

Could not be read in this run (blocked or budget exhausted):
- SSRN Faber 2007 paper (https://papers.ssrn.com/sol3/papers.cfm?abstract_id=962461)
- FRED T10Y2Y series page (https://fred.stlouisfed.org/series/T10Y2Y)
- NBER working paper 10080 (returned an outage notice)
- Hamilton and Susmel (1994) ARCH switching; Kritzman, Page and Turkington (2012) regime shifts. Not verified.

Not verified, from background knowledge only: the exact turbulence formula and threshold used by Kritzman and Li; the Deflated Sharpe Ratio correction (Bailey and Lopez de Prado), which should also be applied when many regime parameters are tried.
