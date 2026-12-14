# 14. Monthly stock-selection sleeve (momentum / quality / low-vol) for a small Viko account

Date: 2026-12-14. Research only; no repo files touched. Tags: VERIFIED = read on a fetched page this session; UNVERIFIED = recalled or from a search snippet only; COMPUTED = my Python (/tmp/sim.py, assumptions stated, not Viko data).

## Bottom line

Do not build a stock-factor sleeve of 10-20 hand-picked names yet. Do a cheap, pre-registered lab test of ONE rule (12-1 momentum with the Clenow-style regime filter) on Viko's existing ~200-stock universe, and use factor ETFs (MTUM, QUAL, USMV) as the zero-code "shadow" alternative. Reasons: (1) of the factors, only momentum has a strong replication record and a cost-survivable form, and it is highly correlated with what Viko's trend sleeve already does; (2) a 10-20 stock portfolio has 7-10% a year of tracking error that swamps a 2-5% expected premium, so the record could never be judged for decades (COMPUTED); (3) the owner's real-money fixed fees make small positions expensive. The sleeve's best value is as a diversifier IF it is run on a different signal and exits than the trend sleeve; the lab, not this report, decides.

## (a) What round 1 missed

Round 1 (00-SYNTHESIS) covered time-series trend (each market vs its own history), mean reversion, allocation, and honesty. It did not cover cross-sectional selection: ranking stocks against each other and holding the top slice. Three consequences:
1. Viko already scans ~200 US stocks, so it has the universe for a ranking sleeve; the app only uses them one at a time for wave-3 setups.
2. Cross-sectional momentum and time-series trend overlap but are not the same bet: the first is relative (winners vs the rest, usually market-neutral in academic form), the second is absolute (above or below own average). A long-only top-slice momentum book with a market filter is mostly "trend plus stock picking", so expect high correlation with sleeve A.
3. Round 1 treated post-publication decay (McLean-Pontiff) only for allocation rules; it applies to every stock factor below.

## (b) Verified findings

**Replication and decay**
- McLean-Pontiff, 97 predictors: returns were 26 points lower out of sample before publication and 58 points lower after publication (so about 32 points is attributed to investors trading on the finding). VERIFIED (CFA Institute digest). Plan on keeping roughly 40% of any published backtest premium.
- Hou-Xue-Zhang "Replicating Anomalies": of 447 anomalies, using NYSE breakpoints and value-weighting, 286 (64%) are insignificant at 5%, including 95 of 102 liquidity variables; at t >= 3 it is 380 (85%). Even among significant ones many are much smaller than first reported. VERIFIED (NBER page). Microcap-driven anomalies are the ones that vanish; Viko's large-cap universe is on the surviving side of that filter but gets no free pass.
- Jensen-Kelly-Pedersen: a Bayesian test replicates 82.4% of 153 factors, stable across 93 countries (on the Alpha Architect summary); the main US-sample rate is 55.6%, versus 35% for Hou-Xue-Zhang. Profitability, investment and size are the weakest of 13 themes; 11 of 13 are above 50%. VERIFIED via secondary summary only (NBER page had no abstract); the 82% depends on their Bayesian shrinkage method, so quote it as "factors mostly replicate when methods are generous, about half to a third when strict".

**Costs**
- Novy-Marx & Velikov (RFS 2016): costs always reduce profit and significance. Low-turnover anomalies (one-sided monthly turnover under 50%) mostly survive net; few high-turnover ones do. The best mitigation is a buy/hold spread (buy at a stricter rank than you sell at), which cuts turnover about 41% and costs about 42% on average over 23 anomalies. VERIFIED (NBER + paper text).
- Their momentum numbers (Mom 12-2, decile sort, 1963 on, equal-weight style table; their cost model is for the whole market including small stocks): gross 1.33%/month (t=4.80), turnover 34.5%/month per side, costs 0.65%/month, net 0.68%/month (t=2.45). Buy/hold version: turnover 18.8%, costs 0.35, net 0.85 (t=3.35). VERIFIED from the paper table, but the fetch tool garbled some alpha cells, so recheck before quoting alphas. Net Sharpe of the momentum factor is 0.48 under 10/50 NYSE breaks, 0.31 under 30/50 cap breaks (VERIFIED, Table 7). Lesson: momentum survives costs only with turnover control.

**Individual factors**
- Momentum (Jegadeesh-Titman 1993): winners over 3-12 months keep beating losers over holding periods of 3-12 months. VERIFIED (abstract; no figures on the page).
- Momentum crashes (Daniel-Moskowitz): infrequent, persistent losing streaks in "panic" states, after market declines, in high volatility, coinciding with rebounds. A dynamic version that scales by forecast mean and variance roughly doubles alpha and Sharpe. VERIFIED (NBER). Their famous worst-month figures (about -90% for the long-short in 1932-33) were not on the page: UNVERIFIED. Long-only top-slice books take a milder version of the same hit (rebounds led by beaten-down stocks).
- Betting-Against-Beta (Frazzini-Pedersen): US BAB Sharpe 0.78, 1926 to March 2012; four-factor alpha 0.55%/month (t=5.59). The factor is long $1.40 of low-beta and short $0.70 of high-beta, financed with leverage. VERIFIED. Implication for Viko: a long-only low-vol book (USMV style) captures only the long leg, with no leverage, so most of the 0.78 does not transfer. Transaction costs were not in the text read: UNVERIFIED.
- Quality minus junk (Asness-Frazzini-Pedersen): long-short quality earns significant risk-adjusted returns in the US and 24 countries; price of quality was lowest in the dot-com bubble. VERIFIED (SSRN abstract); no Sharpe on the page, so none quoted.
- Clenow-style momentum (90-day exponential-regression slope x R-squared, trade weekly, hold the top 20% or 100, sell under the 100-day average, skip stocks with a gap over 15% in 90 days, buy only when S&P 500 is above its 200-day average, size by 20-day ATR): third-party results are weak to mixed. QuantConnect user backtest 2009-Jan 2024: CAGR 8.79%, max drawdown 24.1%, and "buy-and-hold returned more"; variants 11.1% return with 45.2% drawdown (Sharpe 0.44); an extended top-100 test since 1998: CAGR 14.81% vs 8.86% for the S&P 500, drawdown 27.3%, beta 0.52. A blog test of a simplified top-10 weekly version: Sharpe 0.68 vs 0.37 and drawdown -11.7% vs -27.3%. All are one person's backtests with no or unclear costs; not independent replications. VERIFIED as reported, evidence quality low.
- Index products: MTUM (iShares MSCI USA Momentum Factor) expense ratio 0.15%, inception 16 April 2013, 125 holdings; returns to 30 Sep 2026: 1y 24.39%, 3y 32.44%, 5y 13.83%, 10y 16.48%, since inception 15.78%. VERIFIED (iShares page). The page did not give an S&P 500 comparison, so I cannot say it beat the market net (UNVERIFIED; check in the lab with SPY data). QUAL and USMV pages not fetched: expense ratios and methodology UNVERIFIED.

**Concentrated portfolios (COMPUTED, single-factor model, assumes market vol 16%, each stock beta 1, idiosyncratic vol 30%/yr; real large caps vary)**
| Stocks held | Tracking error vs the universe average | Total vol |
|---|---|---|
| 5 | 13.4% | 20.9% |
| 10 | 9.5% | 18.6% |
| 15 | 7.7% | 17.8% |
| 20 | 6.7% | 17.3% |
| 50 | 4.2% | 16.6% |
A momentum top-N book adds factor-concentration risk on top (assume +4% to TE). With a plausible information ratio 0.2-0.4, expected excess is only 2-5%/yr against yearly noise of 11-13% (N=15). Years of live record needed for t=2: IR 0.5: 16; IR 0.4: 25; IR 0.3: 44; IR 0.2: 100. So a 10-20 stock book can never be validated by its own live results; it must be justified by lab evidence and judged only on process. Max drawdown for a 20%-vol equity-like book at 10% return is about -35% median and -59% at the 95th percentile over 10 years (COMPUTED, lognormal, no fat tails). That is not a Viko-safe drawdown for a sleeve; it needs the regime filter and a size cap.

**Small-account friction (COMPUTED, illustrative)** A fixed $1 per side fee on a $100 position is a 2% round trip; at 20% monthly one-way turnover that is about 4.8% a year of drag; at $200 it is 2.4%; at $500, 1.0%; at $1,000, 0.5%. For a $3,000 sleeve split 15 ways ($200 each) fixed fees alone eat roughly half the expected premium. Fractional shares or a commission-free broker change this; the owner's broker terms are UNVERIFIED and decide the case.

**Correlation with the trend sleeve (COMPUTED from assumptions, not data)** If two sleeves each have Sharpe 0.4 and are mixed 50/50 at equal volatility, the combined Sharpe is about 0.50 at correlation 0.3, 0.45 at 0.6, and 0.37-0.40 at 0.8 (with the second sleeve weaker). So the benefit is real only if the correlation is clearly below 0.6; a long-only, market-filtered momentum book will likely be 0.7+ correlated with a long-only trend book in stocks, because both are long US equities in the same regimes. That must be MEASURED in the lab, not assumed.

## (c) Concrete ideas

**Idea 1. Lab test first: monthly 12-1 momentum, long-only, regime-filtered, buy/hold spread.** How: on the existing universe's daily data (~200 US stocks, survivorship-bias flag required), at month end rank by 12-month total return skipping the latest month; buy the top 15 by rank; keep a holding while its rank stays within the top 30; equal risk by ATR; all cash when SPY < 200-day average. Benefit: the factor with the best evidence, turnover controlled per Novy-Marx-Velikov. Risk: survivorship bias in a 200-stock list built from today's winners inflates momentum badly; crash risk; overlap with the trend sleeve. Lab test: below.

**Idea 2. Factor ETFs as the practical implementation.** How: hold MTUM (0.15%), QUAL and/or USMV in equal-risk proportions instead of stock picks; no fixed-fee problem on 15 tickets, tracking error against SPY is a few percent not 8-10%. Benefit: diversified, rebalanced and cost-handled by the provider; compare Viko's pick book against the ETF in the lab and against SPY. Risk: ETF factor premia after fees are small and have been inconsistent versus SPY (UNVERIFIED for QUAL/USMV; MTUM's 15.78% since inception needs SPY comparison); Kenya-resident access and withholding tax on US-listed ETFs are UNVERIFIED. Test: replay ETF total returns vs SPY and vs Viko's trend sleeve, per 70/30 split.

**Idea 3. Use momentum rank as a ranker inside the existing wave-3 rule, not a new sleeve.** The synthesis already lists "Clenow ranking of same-day candidates". With about one approval a day, a rank cut could choose between simultaneous candidates. Cheapest to build, no new capital.

**Idea 4. Quality and low-vol as filters, not sleeves.** Long-only QMJ needs fundamentals (profitability, growth, safety) that Viko doesn't have in the lab, and the free Alpha Vantage plan is ~25 calls/day (CLAUDE.md), so building point-in-time fundamentals is infeasible. Low-vol is computable from prices: 252-day realised vol rank. Lab test only as a filter on the wave-3 trades (does the lowest-vol third have higher R after costs?). Do not build a sleeve on it.

**Idea 5. Shadow log, no money.** Run Idea 1 forward on paper only for 12+ months, hashed ledger, per round-1 incubation rules.

## Pre-registerable rule spec (for Idea 1; nothing may change after the first run)

- Universe: the stored ~200 US stocks, liquid only (20-day average dollar volume above a fixed threshold set before the run). Stocks must have 273+ trading days of history at the rank date. Report the survivorship caveat in the results.
- Rank date: last trading day of each month, using candles up to that close only. Execute at next open. Signal: total return from t-252 to t-21 trading days.
- Entry: buy the top 15 ranked, only if own close > own EMA200 (consistent with Viko's trend rule) and SPY close > SPY 200-day average on the rank date.
- Hold: keep while rank <= 30 and own close > own EMA200. Exit at the next month-end otherwise, or immediately on SPY < 200-day average (all cash for the sleeve).
- Size: equal risk per name (0.5% of sleeve equity / (2 x ATR14 percent)), cap each name at 10% of sleeve, sleeve gross cap 100%, no leverage, long only.
- Stops: a catastrophe stop at 3 x ATR14 below entry, checked daily, gap-aware fills (as in the existing engine).
- Costs: costs.ts spreads, plus the owner's real fixed fee per order and a minimum position of $X so the fee is under 0.5% round trip (X set from the broker fee schedule before the run).
- Benchmarks reported side by side: SPY buy-and-hold, equal-weight of the 200 stocks, the existing trend sleeve, T-bills at 8.75-9.3% (per round 1; UNVERIFIED here).
- Decision rule (from CLAUDE.md): adopt only if net CAGR/Sharpe beats the equal-weight benchmark on BOTH the older 70% and newer 30%, with at least 100 position-months in each half (so a 15-name monthly book gives ~7 months per half minimum; use position-months, not trades), t >= 2 on monthly excess return versus equal-weight, holds in at least 2 of 3 regimes (bull, bear, high-volatility), and the 95th percentile Monte-Carlo drawdown at default risk is at most 20% (audit.py rule). Additionally require correlation of monthly returns with the trend sleeve below 0.6 for the sleeve to count as a diversifier; otherwise merge it into Idea 3.
- Data-snooping control: exactly one lookback (252-21), one N (15), one buy/hold band (30), one filter pair. Alternatives (N=10/20, 6-month, 3-month) logged as sensitivity only, not selected from. Count them in the multiple-testing deflation round 1 proposes.
- Kill bands for paper: stop if rolling 12-month excess vs equal-weight is below -15% or drawdown exceeds the audit's 95th percentile.

## (d) Open gaps

1. No Viko stock price data was read in this session; every Viko-specific number is a pre-registration, not a result. Survivorship bias in the 200-stock list is the biggest threat to Idea 1; need delisted names or accept that the lab only shows an upper bound.
2. JKP paper itself not read (NBER abstract blank); QMJ Sharpe, Daniel-Moskowitz crash magnitudes, Hou-Xue-Zhang momentum row, and Novy-Marx alphas in the buy/hold row were not confirmed. USMV, QUAL expense ratios and MTUM's long-run net advantage over SPY were not fetched.
3. The Clenow evidence is amateur backtests; the book's own results and an independent academic test were not found.
4. Low-vol and quality long-only (no BAB leverage, no short leg) have much lower expected benefit than the factor papers; their post-2010 results were not verified.
5. Broker fee structure, fractional shares, and Kenyan tax/withholding on US stocks and ETFs, which decide the small-account economics, are unknown.
6. The COMPUTED tables use assumed volatilities; replace with the lab's real 200-stock covariance before using.

## (e) Sources

- McLean & Pontiff digest: https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary
- Hou, Xue, Zhang "Replicating Anomalies": https://www.nber.org/papers/23394
- Novy-Marx & Velikov: https://www.nber.org/papers/w20721 ; full paper https://mysimon.rochester.edu/novy-marx/research/ToAatTC.pdf
- Jensen, Kelly, Pedersen: https://www.nber.org/papers/w28432 ; summary https://alphaarchitect.com/2024/11/factors-are-global-respectable-and-repeatable/
- Frazzini & Pedersen BAB (hosted copy): https://static1.squarespace.com/static/5e6033a4ea02d801f37e15bb/t/5f5a8f8657f86f3c596958d8/1599770505417/BettingAgainstBeta.pdf
- Asness, Frazzini, Pedersen QMJ: https://papers.ssrn.com/abstract=2312432
- Jegadeesh & Titman 1993: https://ideas.repec.org/a/bla/jfinan/v48y1993i1p65-91.html
- Daniel & Moskowitz, Momentum Crashes: https://www.nber.org/papers/w20439
- iShares MTUM: https://www.ishares.com/us/products/251614/ishares-msci-usa-momentum-factor-etf
- Clenow-style backtests: https://www.quantconnect.com/forum/discussion/16578/quot-stocks-on-the-move-quot-momentum-strategy-by-cabedovestment/ ; https://chrischow.github.io/dataandstuff/2018-11-10-how-not-to-invest-clenow-momentum
- Computation: /tmp/sim.py (assumptions printed in the tables above)
