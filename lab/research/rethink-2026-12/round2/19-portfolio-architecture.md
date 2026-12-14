# 19 - Portfolio architecture for Viko 2.0 (round 2)

Research only. No repo files touched. Numbers marked VERIFIED were read on the cited page in this session; UNVERIFIED are secondary, paywalled or from my memory; COMPUTED come from `/home/claude/scratch/arch.py` under stated assumptions (not evidence about Viko). Web budget was limited: AQR's 2022 "protection fast or slow" PDF and Allocate Smartly were not retrievable, and I did not get Bensdorp's book or the HRP paper itself.

## (a) What round 1 missed

1. **Sleeves are not independent just because they have different names.** Round 1's gain tables assumed a chosen rho. With Viko's own sleeves, D (wave-3: daily, long-only, above EMA200) is probably trend in disguise, so A and D likely correlate 0.5-0.8. Four sleeves then behave like about 2 bets (COMPUTED N_eff 2.05 on my assumed matrix). Round 1 said "3-4 sleeves"; the honest count is "2-3 genuinely different return sources".
2. **Sleeves that trade the same market.** Round 1 never said what happens when A, B and D all want SPY on the same day. If each sizes itself separately, the account silently holds 2-3x the intended risk on one index. COMPUTED: if each of 3 sleeves is long a given market with probability 0.5, then 50% of the time at least two sleeves stack on it.
3. **Capital reality for a small account.** At 0.5% risk and a 1,000-3,000 USD account, risk per trade is 5-15 USD, and split four ways about 1-4 USD per sleeve. Lot/share rounding and minimum sizes will dominate for the mean-reversion and ETF sleeves. Round 1 ignored this.
4. **Crisis behaviour differs by sleeve, and not in the direction people assume.** Trend sleeves are the crisis diversifier (with lag); dip-buying mean reversion is short the crisis (it buys the fall); slow allocation sleeves go to cash late. Round 1 wanted B as a diversifier to A but did not check that B's worst days coincide with D's worst days.
5. **Trend does not always protect fast.** See findings below: Q1 2020 trend barely lost (good) but the 2008 start and 2022 reversals show 10-20% trend drawdowns happen on their own schedule.
6. **Allocation across sleeves can be dynamic or static.** Round 1 said "equal-risk, no optimiser". That stays correct, but nobody checked what practitioners do about sleeve drawdown budgets and rebalance bands.

## (b) Verified findings

### B1. Combining many modest systems can look spectacular in a backtest, which is a warning too
- Equal-weight "Meta Strategy" of all seven Bensdorp systems (long trend x2, long mean-reversion x2, short x2, catastrophe hedge), 1995-2018 backtest in WealthLab: 16.70% APR vs 8.04% benchmark, Sharpe 2.12 vs 0.47, max drawdown -8.22% vs -56.47%, 25,993 positions, 64% winners. The author gives one correlation (-0.74, catastrophe hedge vs long trend high momentum), says the rest are "low" with no numbers, and says 2022+ "held up" with no figures. VERIFIED that these are what the page says ([backtest.substack.com](https://backtest.substack.com/p/building-a-better-system-from-a-bunch)); NOT verified as achievable: a retrospective backtest on survivor-biased US stocks with shorts and no live record is the weakest evidence tier. Lesson: Bensdorp's own pitch is "several uncorrelated systems, equal weight, each with a different market-condition niche", which is exactly the Viko design; but expect a fraction of the headline, and note it needs shorts and a hedge sleeve that is a drag for years.
- A simple trend + mean-reversion combo on one page: CAGR 14.8% vs 7.7% buy and hold, max drawdown 28%; the page reports no correlation or Sharpe ([quantifiedstrategies](https://quantifiedstrategies.substack.com/p/trend-following-and-mean-reversion)). VERIFIED as stated, low weight.

### B2. Mean reversion decay is real in one recent test
- RSI(2) on the S&P 500, Oct 2016 - Oct 2026, daily, 0.02% per side commission, 100% equity per trade: CAGR +1.7% vs +13.5% buy and hold, max drawdown -21.5% vs -35%, 73 trades, 71% win rate, profit factor 1.43 ([backtrex](https://backtrex.com/en/backtests/connors-rsi-2-sp-500)). VERIFIED as stated; single third-party site with no pre/post-2010 split. It shows the pattern: high win rate, low return, low time in market. That is a diversifier by timing, not a profit engine, and index-only RSI(2) is too thin for a sleeve by itself (73 trades in 10 years).
- Carver describes his mean-reversion rule as "strongly negatively correlated" with his trend rules, no figure ([qoppac](https://qoppac.blogspot.com/2017/06/some-more-trading-rules.html)). VERIFIED text; the sign is the point: that is why combining pays, if B has any positive expectancy at all.

### B3. Trend in crises (2008, 2020, 2022)
- Q1 2020: SG CTA Index -0.5%, SG Trend +2.3%, while the S&P 500 fell 33% (21 Feb - 24 Mar) and bonds fell with equities at times. CFM says trend "does protect against equity sell-offs, but... perhaps not as much as you would like"; long-term CTA beta about 0 ([CFM May 2020](https://www.cfm.com/wp-content/uploads/2022/12/187-Lucking-Up.pdf)). VERIFIED.
- 2022: SG Trend +27.4% for the year while MSCI ACWI -18.4%; the SG Trend Index fell 20.4% from May 2024 to May 2025 (its second-largest since 2000), with 16 drawdowns over 10% since 2000, about one every 18-24 months ([Cambridge Associates](https://publishedresearch.cambridgeassociates.com/?p=19140)). VERIFIED. Read: crisis alpha is real but you also sit through 20% drawdowns of the diversifier itself.
- GFC: trend had a drawdown of nearly 17% early (Oct 2007 start of the window) before gains in the deep bear; dot-com: about -10% then another -20% before +40% ([Man](https://www.man.com/insights/why-patience-matters-during-market-stress)). VERIFIED. Lesson: the diversifier pays at the turn, not at the start.
- Man (May 2022): SG Trend +26% through May 2022 vs global bond index -7.7%; bond exposure helped in earlier crises through longs but in 2022 through shorts ([Man](https://www.man.com/insights/gaining-momentum-trend)). VERIFIED. Implication for Viko: a buy-only sleeve cannot short bonds in 2022; the long-only Viko "trend" sleeve goes to cash instead, so it avoids losses but does not earn the 2022 crisis alpha.
- Crisis correlation (carried from round 1, T. Rowe Price 2018): US/non-US stocks correlation about 0.87 in the worst 1% of US selloffs; equity beta of a diversified portfolio rose 0.65 to 0.95 in 2008. Not re-read by me; UNVERIFIED here.

### B4. Allocation method: simple and static beats clever
- 1/N vs 14 optimisers (DeMiguel-Garlappi-Uppal 2009): none consistently better out of sample; estimation error dominates (round 1, abstract-level VERIFIED).
- Leverage aversion and risk parity (Asness-Frazzini-Pedersen 2012): the market portfolio is not well diversified in risk terms because stock risk dominates, and leverage-averse investors overpay for high-beta assets; the paper says its US 1926+ evidence alone is not fully conclusive ([AQR](https://www.aqr.com/insights/research/journal-article/leverage-aversion-and-risk-parity)). VERIFIED abstract-level only. Relevance: equalise RISK between sleeves, not capital; do not lever a small retail account to chase it.
- Newfound, "Ensembles and Rebalancing" (Feb 2020): blending a fast and a slow trend signal gives a concave payoff from rebalancing; with 0.13 correlation the mix optimum was about 45/55, and with no view the method says 50/50; results are gross of costs ([Newfound](https://blog.thinknewfound.com/tag/rebalance-premium/)). VERIFIED. Supports equal weights and periodic, not continuous, rebalancing.
- Practitioner example (Sortino-weighted strategy allocation, cap 30-40% per strategy, treat correlation > 0.8 as one group, keep 3-5 strategies, rebalance weekly or monthly only when changes are meaningful, de-risk at 30-35% drawdown) ([whatworksintrading](https://whatworksintrading.substack.com/p/my-thoughts-on-how-to-run-multiple)). VERIFIED as description; a blog, no evidence that the Sortino weighting adds value. I would use only its structure rules (caps, correlation grouping, thresholded rebalancing), not the performance weighting.
- Tactical allocation strategies diversify each other (Gupta/Skallsjo, 2000-2012, equal weight illustrative); numbers paywalled ([CXO](https://www.cxoadvisory.com/strategic-allocation/diversifying-across-tactical-asset-allocation-strategies/)). UNVERIFIED beyond the claim.
- Carver on rule combination: adding a weak related rule moved Sharpe 0.508 to 0.524, and the short-vol rule only +0.03, "not significant" ([qoppac](https://qoppac.blogspot.com/2017/06/some-more-trading-rules.html)). VERIFIED. Lesson: the gain from the n-th related component is tiny; the gain only comes from a truly different source.

### B5. COMPUTED illustrations (assumptions: stand-alone Sharpes A 0.5, B 0.4, C 0.4, D 0.4; my guessed correlation matrix A-B -0.1, A-C 0.5, A-D 0.6, B-C 0.2, B-D 0.2, C-D 0.5)
| setup | combined Sharpe | note |
|---|---|---|
| 4 sleeves, equal risk, all rho 0 | 0.85 | upper bound |
| 4 sleeves, structured matrix | 0.61 | N_eff about 2.05 |
| 4 sleeves, all rho 0.6 | 0.51 | almost no gain |
| 3 sleeves (A,B,C), same matrix | 0.63 | dropping D loses nothing |
| 4 sleeves, all rho 0.8 | 0.46 | below the best sleeve alone (0.5) |

Fat-tailed Monte Carlo (t with 4 df, 5 years, 8% vol target; ignores costs and regimes):
| setup | 95th pct max drawdown | P(loss after 5y) | mean annual return |
|---|---|---|---|
| D alone | 26.5% | 21.8% | 3.4% |
| A + D (rho 0.6) | 24.0% | 14.3% | 4.5% |
| A,B,C,D structured | 22.9% | 10.8% | 5.6% |
| A,B,C | 22.2% | 10.2% | 5.7% |
| 4 sleeves all 0.8 | 24.9% | 16.4% | 4.1% |

Reading: diversification roughly halves the chance of a losing 5 years, but the 95th-percentile drawdown barely moves (26.5% to 22.9%), because it is a tail where correlation goes up. To pass the CLAUDE.md audit flag (95th pct DD at default risk <= 20%) the book needs a lower vol target (about 6% or below), not more sleeves. Crisis stress: equal-risk book volatility rises 0.70 to 0.84 (in units of one sleeve's vol) when correlations jump to my crisis matrix. Detection time to t = 2: 16 years at SR 0.5, 8 years at 0.7, 5 years at 0.9, 3.3 years at 1.1 (4/SR^2). So any sleeve can only be judged on live data by drawdown budgets and process checks, not by its own t-stat.

Rebalance band simulation (4 sleeves, 3% monthly vol each, no correlation): a 5-point drift band is breached on average after about 30 months (median 25). So calendar rebalancing more often than quarterly is mostly trading for nothing.

## (c) Concrete architecture

### Overview: one book, one risk budget, sleeves as "forecast sources", one netting layer
Do not run four separate bots that each place orders. Each sleeve outputs a **target risk per market** (a signed number, in risk units, after its own sizing). A single **portfolio layer** adds them per market, applies caps, compares with the live position, and trades only the difference. This is the Carver structure and the only way to control stacking.

**1. Sleeves (3 live, 1 shadow at first)**
- **A: Trend (multi-asset, buy and sell only where the instrument permits, otherwise long/flat).** Daily, slow signals (e.g. 6-12 month and EMA crossovers), vol-scaled, wide markets: indices, gold, broad commodities, bond ETFs, a few FX. How: forecast per market, position = forecast x vol target. Benefit: the one long-evidenced source; the crisis diversifier. Risk: 10-20% own drawdowns lasting 1-2 years (B3); long-only variants miss 2022-type crisis alpha. Lab test: A alone on the 70/30 split per market group; breadth curve (Sharpe vs number of markets).
- **B: Daily mean reversion (indices/large caps/liquid ETFs), above-200-day, with a catastrophe stop and a max hold.** Benefit: negative-to-low correlation to A; only a few days in market. Risk: weak recent decay (B2), and it buys falls so it loses in a crash. Lab test: must clear the 100 trades per half rule and be positive after costs on both halves; if not, B stays shadow and its weight goes to cash. Cap B's risk at the lowest weight of all sleeves until it clears.
- **C: Slow allocation/cash.** Monthly 10-month SMA on 5-6 ETFs, cash earning the local T-bill/MMF rate. Treat as the *risk-control floor*, not a profit engine (post-publication GTAA lost about half its CAGR, round 1 report 09). Benefit: low turnover, near zero cost. Risk: late exits. Lab test: C vs SPY and vs T-bills on drawdown and recovery time.
- **D: Wave-3 rule: keep as shadow sleeve, not as a fourth pillar.** The ablation ladder from the round 1 synthesis decides: if EMA200 + ATR stop equals D, D folds into A. If D adds after costs on both halves, give it a small equal-risk slot but treat A and D as ONE correlation group for caps (B4: correlation above 0.8 means one group; my assumed A-D 0.6).

**2. Weights**
- Equal RISK per sleeve (vol-scaled), with a fixed cap of 35% of the risk budget per sleeve and a floor of 10% for any live sleeve. No Sharpe weighting, no optimiser (DeMiguel, B4). Start at A 35%, C 30%, B 20%, D 15% (a prior to be tested, not evidence); move toward equal only after the lab shows each beats cash on both halves.
- Vol target for the whole book: 6% annualised to start (fixes the 95th pct DD flag, COMPUTED), raise only along the existing risk ladder (0.5% to 0.75% after about 150 live trades at t >= 2). Show effective bets on screen.
- Group caps: sleeves A+D together are one group with at most 50% of the risk budget; no one market above 1.5% risk across all sleeves.

**3. Netting layer (same market in several sleeves)**
- Rule 1: sleeves report target risk per market; the portfolio layer SUMS them. Long A 0.4% + long B 0.2% on SPY = net long 0.6%; cap the per-market total (1.5%) and cluster total (2.5% from the synthesis).
- Rule 2: opposite signals genuinely net (A long 0.4%, B short -0.2% gives +0.2%); this saves spread and swap, and is why one book beats four bots. The account trades only the delta.
- Rule 3: a position that must be exited because one sleeve's stop was hit is sized by that sleeve's share of the position (keep a per-sleeve ledger even though the broker sees one net position). Without the ledger, you cannot attribute P&L, run per-sleeve drawdown budgets, or tell which rule to blame.
- Rule 4: no-trade buffer: only trade if net target moves more than 10% of the position (Carver speed limit in the synthesis). This also reduces odd-lot churn on a 1-3k USD account.
- Benefit: avoids hidden 2-3x risk stacking (COMPUTED 50% overlap chance). Risk: accounting complexity; broker products differ (CFD netting vs ETF lots). Lab test: replay the sleeves with and without netting, count days where per-market risk exceeded the cap, measure cost savings.

**4. Rebalancing**
- Between sleeves: monthly check, rebalance only when any sleeve's risk share drifts more than 5 points (band; COMPUTED mean first breach about 30 months, so it will rarely trigger) or on a quarterly calendar, whichever first. The Newfound result supports periodic blends over continuous.
- Within sleeves: daily signals for A/B (once-a-day compute, matching the "once a day" fabric), monthly for C.
- Per-sleeve drawdown budget (the transferable pod-shop idea): halve a sleeve's risk at 5-7 points of sleeve drawdown (in account terms), turn it off at 10, restore on a rules-based re-entry; the whole book follows the existing 3% daily loss limit. UNVERIFIED that the pod-shop numbers are as stated (round 1 report 10 paywalled); the rule must be tested in the lab before being believed to help, since cutting after losses can lock in whipsaw.

**5. Cash handling**
- Cash is a sleeve outcome, not leftover. Unallocated risk (a sleeve with no signal) stays in T-bills/MMF at the Kenyan rate, so cash earns about the T-bill benchmark. Benchmarks on screen: Kenyan T-bills (round 1 about 8.75-9.3%, UNVERIFIED here), SPY buy and hold, and a 60/40.
- Margin and CFD financing: cash earns the interest only if held outside the broker; money at a CFD broker earns nothing and positions pay swap. Model both in `costs.ts`. Keep a cash buffer (suggest 20-30% of equity uncommitted) so a gap does not force liquidation.
- Currency: if the account is KES but instruments are USD, FX is an extra unhedged risk; show it separately.

**6. Staged rollout**
- Stage 0 (lab only, no new code in the app): ablation (EMA200 vs wave-3), measure true breadth and overlaps from the 975 trades, test B and A as standalone sleeves with the 100-trades-per-half rule.
- Stage 1 (shadow): all sleeves run in a "paper book" with the netting layer and ledgers for 6-12 months; nothing moves real money. Compare with SPY, 60/40 and T-bills monthly. No auto-trading changes.
- Stage 2 (paper autopilot, owner's manual decision): A and C only; B and D when they clear the lab gates.
- Stage 3 (small real money after the owner decides): 25-50% of intended risk, one sleeve at a time, with the sleeve drawdown budgets live. Step up only per the risk ladder.
- Honesty layer at every stage: per-sleeve equity curves, effective bets, "what the book did in the last crisis in the lab", detection-time note ("this sleeve cannot be judged for N years").

## What NOT to do (common combination mistakes)
1. Counting sleeves, not independent bets (A and D at 0.6+ are one bet).
2. Weighting by recent performance (chasing last year's best sleeve; performance-weighted rules are untested here, and Newfound shows optimal weights are fragile).
3. Optimising weights with MVO on short histories (DeMiguel).
4. Letting each sleeve size and trade on its own (hidden stacking, double costs, impossible attribution).
5. Rebalancing daily or weekly "to keep weights exact" (cost drag; band simulation shows drift is slow).
6. Judging a sleeve by its win rate: B can win 70% and still have CAGR far below the benchmark (B2).
7. Believing combined backtests with Sharpe above 2 (B1); they are survivors with shorts, leverage and no live record.
8. Assuming crisis diversification: trend helped in Q1 2020 and 2022, but with 10-20% own drawdowns and a lag; B's dip-buying loses in a crash.
9. Adding a sleeve with the same engine and a new label (Carver: +0.03 Sharpe, not significant).
10. Turning off a sleeve after a loss without a pre-set rule and then re-adding it after a win (manual override).

## (d) Open gaps
- No lab series for Viko's real daily returns, so A-D, A-B correlations are guesses; first deliverable of Stage 0.
- I could not retrieve Allocate Smartly, Portfolio Visualizer, Faber's Ivy updates, Clenow, or the primary Bensdorp book; no post-2020 combination studies with correlations.
- HRP paper not read; kept out of the architecture on purpose (needs 5+ streams with 3+ years live).
- Netting and per-sleeve attribution: found no primary source on how retail multi-strategy platforms do this; the design above is my synthesis of Carver-style position aggregation, not a verified standard.
- Kenya specifics (which broker allows ETFs vs CFDs, swap rates, KES/USD) belong to report 20 and were not re-checked.
- Trend sleeve long-only vs long/short: the 2022 evidence (B3) says shorts matter; whether Viko's broker lets a small account short indices cheaply needs checking.

## (e) Sources
- [Bensdorp meta strategy backtest (backtest.substack.com)](https://backtest.substack.com/p/building-a-better-system-from-a-bunch)
- [Trend + mean reversion CAGR/DD (quantifiedstrategies)](https://quantifiedstrategies.substack.com/p/trend-following-and-mean-reversion)
- [RSI(2) S&P 500 2016-2026 (backtrex)](https://backtrex.com/en/backtests/connors-rsi-2-sp-500)
- [Carver rules and correlations (qoppac)](https://qoppac.blogspot.com/2017/06/some-more-trading-rules.html)
- [CFM, trend in Q1 2020](https://www.cfm.com/wp-content/uploads/2022/12/187-Lucking-Up.pdf)
- [Man, gaining momentum](https://www.man.com/insights/gaining-momentum-trend)
- [Man, why patience matters](https://www.man.com/insights/why-patience-matters-during-market-stress)
- [Cambridge Associates, trend structural break?](https://publishedresearch.cambridgeassociates.com/?p=19140)
- [AQR, Leverage Aversion and Risk Parity](https://www.aqr.com/insights/research/journal-article/leverage-aversion-and-risk-parity)
- [Newfound, Ensembles and Rebalancing](https://blog.thinknewfound.com/tag/rebalance-premium/)
- [whatworksintrading, running multiple strategies](https://whatworksintrading.substack.com/p/my-thoughts-on-how-to-run-multiple)
- [CXO, diversifying across TAA strategies](https://www.cxoadvisory.com/strategic-allocation/diversifying-across-tactical-asset-allocation-strategies/)
- Round 1 files: `/home/claude/research2/00-SYNTHESIS.md`, `10-ensembles.md`, `09-tactical-allocation.md` (DeMiguel, AQR 67-market, Faber, HRP abstract, Gupta/Skallsjo).
- Code: `/home/claude/scratch/arch.py`
