# Paper-testing math

Scope note: the owner dropped prop firms, challenges, payouts and real money. This file now covers only how long paper trading must run to judge a strategy, and how not to fool ourselves. (A first prop-firm grid was run before the change. It is saved in `py/grid.csv` and not used here.) No repo files were edited.

All numbers come from seeded Python (20,000 simulated paper runs per case, 400 trades each). Scripts are in `/home/claude/research5/py/`: `paper.py` (decision rules, sample sizes, multiple testing) and `propsim.py` (not used here). The kill-rule table was run from an inline snippet that imported `paper.py`; its output is pasted below.

## 1. Assumptions

- A trade's result is in R: a win pays W×R, a loss costs -1R, and the edge is the average R per trade after costs. Costs are assumed to be inside the edge.
- Two payoff shapes: W=1 (1:1, SD per trade about 1.0R) and W=2 (2:1, SD about 1.4R). Viko's backtest (43% wins, +0.23R) matches W of about 1.86, so **the W=2 tables are the relevant ones**.
- Trades are independent and the true edge is fixed. Both are optimistic, see section 8.
- Time conversion: the owner wants about 1 approval a day, so 5 trades/week is the best case. 2/week is a more realistic case when the filter is strict.

## 2. How many paper trades are needed

Two honest numbers. First, how wide the paper result will scatter around the truth (90% interval of the observed average R, W=2):

| True edge | n=50 | n=100 | n=200 |
|---|---|---|---|
| 0 | -0.33 to +0.33 | -0.23 to +0.23 | -0.16 to +0.16 |
| +0.10 | -0.24 to +0.44 | -0.14 to +0.34 | -0.07 to +0.27 |
| +0.23 (backtest) | -0.11 to +0.57 | -0.01 to +0.47 | +0.06 to +0.40 |

A strategy whose true edge is +0.23R will, 1 time in 20, show below -0.01R after 100 trades. A zero-edge strategy will show above +0.23R about 1 time in 20. A single 100-trade paper result cannot separate them.

Second, trades needed for 80% power to pass a t ≥ 2 gate (n = ((2+0.84)·σ/edge)²):

| True edge | W=1: trades | W=2: trades | weeks @5/wk (W=2) | weeks @2/wk (W=2) |
|---|---|---|---|---|
| +0.05 | 3,219 | 6,606 | 1,321 | 3,303 |
| +0.10 | 799 | 1,686 | 337 | 843 |
| +0.20 | 194 | 436 | 87 | 218 |
| +0.23 | 145 | 332 | 66 | 166 |

**Conclusion:** paper trading cannot prove an edge smaller than about +0.2R in under a year. If the live edge is half the backtest (+0.10R), proving it takes about 1,700 trades. Paper trading is a tool for killing bad strategies and checking that the app does what the backtest did. It is not a tool for proving profitability.

## 3. Decision rules compared (W=2, the Viko-relevant payoff)

Share of runs that end in "PASS" (the strategy is declared good), by true edge. The -0.1, 0 and 0.05 columns are false passes. The 0.1 and 0.2 columns are real passes, so 100% minus the value is the false-fail rate.

| Rule | -0.1 | 0 | +0.05 | +0.10 | +0.20 | Median trades used (edge 0 / +0.2) |
|---|---|---|---|---|---|---|
| Fixed n=100, t ≥ 2 | 0.2% | 1.8% | 3.9% | 7.6% | 23% | 100 / 100 |
| Fixed n=200, t ≥ 2 | 0.1% | 2.1% | 6.1% | 14.7% | 47% | 200 / 200 |
| Fixed n=400, t ≥ 2 | 0% | 2.3% | 9.7% | 27.6% | 78% | 400 / 400 |
| Sequential: pass at t ≥ 3, kill at t ≤ -0.5, from n=30, max 400 | 0.2% | 2.3% | 8.4% | 22.4% | 64% | 47 / 226 |
| SPRT: H0 edge 0 vs H1 edge +0.15, alpha 5%, beta 20%, truncated at 400 | 0% | 2.3% | 8.6% | 23.6% | 71% | 156 / 241 |
| Bayesian: prior N(0, 0.15²), pass at P(edge>0) ≥ 97.5%, kill at P(edge>0.10) ≤ 5% | 0.2% | 4.2% | 12.9% | 30.7% | 76% | 156 / 196 |
| Naive: check every trade, pass the first time t ≥ 2 | 2.5% | 13.8% | 27.7% | 49.4% | 88% | 400 / 130 |

Reading it:

- **Never check after every trade and stop at the first t ≥ 2.** The false-pass rate for a zero-edge strategy jumps from 2% to 14%. This is the most common way to fool ourselves.
- SPRT and the sequential rule keep the false-pass rate near 2% for zero-edge strategies, and they stop early on bad ones (about 50 to 160 trades) without hurting the good ones.
- The Bayesian rule has a higher false-pass rate (4.2% at zero edge) because it is looser, but passes more real edges. It is the best tool for ranking strategies, not for a final yes/no.
- **False-fail is large for everything.** A true +0.10R strategy is passed only 8% to 31% of the time within 400 trades. "Not passed" must be read as "unproven", never as "bad".
- For W=1 the same rules need roughly half the trades (for example, a fixed n=200 gate passes +0.10R 26% of the time and +0.20R 79%), because the per-trade SD is smaller.

## 4. Early-kill rules

Rule: kill if the running t-stat is at or below the threshold at any point from trade 30 to trade 150 (W=2). The table shows the share of strategies killed. Median kill point was trade 31 to 39.

| True edge | Kill at t ≤ -0.5 | Kill at t ≤ -1.0 | Kill at t ≤ -1.5 |
|---|---|---|---|
| -0.10 | 88% | 74% | 55% |
| 0 | 67% | 47% | 29% |
| +0.10 | 43% | 25% | 12% |
| +0.20 | 24% | 11% | 5% |
| +0.23 | 20% | 9% | 3% |

- A kill threshold of t ≤ -1.5 kills only 3% to 5% of strategies with real edge, but also kills only 29% of zero-edge ones within 150 trades. t ≤ -1.0 kills 47% of zero-edge and 9% to 11% of good ones.
- **Recommendation:** kill at t ≤ -1.5 anytime from trade 30, and at t ≤ -1.0 at trade 100. Treat a kill as "park it", since a 5% to 12% chance of losing a good idea is the price of speed.
- **Do not use drawdown as a kill rule.** A strategy with the backtest edge (+0.23R) has a 63% chance of a 10R drawdown within 150 trades and a 20% chance of a 15R drawdown. A zero-edge strategy has 95% and 72%. The gap is too small to separate them. Drawdown limits are for risk control, not for judging an edge.

## 5. Comparing paper results with the backtest

Backtest: 975 trades, +0.23R, SD about 1.4R, so the backtest's own error is about ±0.045R.

- Test the paper result against +0.23R with z = (paper mean - 0.23) / (SD·√(1/n_paper + 1/975)). Flag the paper result as "worse than the backtest" if z ≤ -1.645.
- If the live edge truly equals the backtest, the flag fires 5% of the time at any n (by design).
- If the live edge is +0.15R (a plausible shrinkage), it is flagged only 10%/13%/18%/24% of the time at n=50/100/200/400. If it is +0.10R, 15%/21%/31%/45%. If it is zero, 29%/45%/66%/85%.
- So a paper result that is "consistent with the backtest" says very little before 200 trades. Use these checks first, which need far fewer trades:
  1. **Process match:** replay the same days through the backtest engine and compare trade by trade. Entries, stops, and exits should match. This needs about 20 trades, not 300.
  2. **Fill and cost match:** average slippage and fees per trade in paper against `costs.ts`. Track them separately from the edge.
  3. **Frequency match:** trades per week against the backtest rate. A frequency far from the backtest means the engine sees different data.
  4. **Win rate:** backtest 43%. Over 100 trades the 90% range for a true 43% is about 34% to 52%.
- Expect shrinkage. Plan for the live edge at roughly half to two-thirds of the backtest (+0.10 to +0.15R) and size the test for that (section 2).

## 6. How many strategies can be paper-tested in parallel (multiple testing)

Setup: K strategies, all with zero true edge, each tested on 100 trades (W=2) with the t ≥ 2 gate.

| K strategies | P(at least one false pass) | Same with Bonferroni threshold | Average best observed R of the K | P(false pass in two stages: first 100 trades pass, then a fresh 100 also pass) |
|---|---|---|---|---|
| 1 | 1.5% | 1.5% | -0.00 | 0.0% |
| 3 | 4.7% | 1.5% | +0.12 | 0.05% |
| 5 | 8.0% | 1.6% | +0.17 | 0.2% |
| 10 | 14.8% | 1.6% | +0.22 | 0.45% |
| 20 | 29% | 1.7% | +0.27 | 0.4% |
| 50 | 58% | 2.3% | +0.32 | 0.8% |

- With 10 strategies in parallel the best one looks like +0.22R, with no edge anywhere. That is exactly the size of our backtest edge.
- With K strategies, the pass threshold must be raised (Bonferroni: use a one-sided p of 0.023/K, for example t ≥ 2.8 for 10, t ≥ 3.3 for 50), **or** the winner must be re-tested on fresh trades. The two-stage rule keeps false passes under 1% even at K=50, but it doubles the time.
- Even a clean pass is weaker than it looks. Suppose 10% of tested ideas truly have +0.10R, and the rest zero. Passing at n=200, t ≥ 2 means the strategy is truly good only 42% of the time. If 30% of ideas are truly good, 74%. For true +0.20R ideas (10% of the pool) it is 73%. Adding strategies lowers the share of true good ones, which lowers these numbers.
- Backtest data-mining counts too. Every variant tried in the lab before paper trading is part of K. The lab rules (old 70% / new 30% split, at least 100 trades per half, t ≥ 2) already help, but the number of variants tried must be logged and the threshold adjusted for it.
- **Practical cap:** run at most 3 to 5 strategies in parallel, each pre-registered (rule, markets, start date, kill and pass thresholds written down before the first trade). Beyond 5, use Bonferroni thresholds or the two-stage rule.

## 7. Recommended protocol

1. Before day 1, write down per strategy: rule, markets, expected edge (backtest value halved), kill rule, final gate, max trades. Log it in `lab/research/README.md`.
2. **Week 1 to 2 (about 10 to 20 trades):** process, fill and cost match only. No edge judgement.
3. **From trade 30:** kill at running t ≤ -1.5 (and t ≤ -1.0 at trade 100). No other early action.
4. **Do not stop on a good-looking streak.** Only the SPRT or the sequential rule (pass t ≥ 3) may stop early with a pass. The "first time t ≥ 2" rule is banned.
5. **Final gate:** SPRT (H0 edge 0, H1 edge +0.15R, alpha 5%, beta 20%) with a hard cap of 400 trades. At the cap, undecided means "not proven", not "bad".
6. A strategy that passes is promoted only if (a) it is still consistent with the backtest (section 5), and (b) when K > 1, it also passes a fresh-trade confirmation or a Bonferroni threshold.
7. Report results as the observed edge with its 90% interval, never as a single number. At n=100 the interval is about ±0.23R.

## 8. Gaps and caveats

- Trades are assumed independent. Viko approves across several markets, and same-day trades are correlated (the market moves together). With correlation 0.2 between 5 same-day trades the design effect is 1.8, so the effective n is about half, and every trade count above should be nearly doubled. Not simulated, only the formula 1 + (m-1)·ρ is given.
- The true edge is assumed constant. Real edges change with market regime, so paper results over one regime may not predict the next.
- Fills in paper are idealised. Real slippage is usually worse, so paper results can be optimistic. Costs should be compared separately (section 5).
- Per-trade SD is taken from the 2:1 or 1:1 payoff shape. The real trailing-stop/target-2 exit gives a wider distribution of R, which would increase the trades needed. The actual SD should be measured from the 975 backtest trades (`lab`) and plugged into the formula in section 2.
- The Bayesian prior (mean 0, SD 0.15) is a choice, not a fact. A different prior changes the Bayesian row.
- Backtest trade frequency per week was not checked here. Weeks in section 2 depend on it.
- The first scope's prop-firm facts (FTMO, FundedNext, Topstep rules) were fetched but are no longer part of this work.

## 9. Sources

Nothing in this report depends on web sources, since all numbers come from the simulations. The earlier prop-firm pages that were read (not used now): https://ftmo.com/en/trading-objectives/, https://fundednext.com/cfds/stellar-1-step, https://help.topstep.com/en/articles/8284197.
Method references (standard statistics, not fetched here): Wald's sequential probability ratio test; the Bonferroni correction.
