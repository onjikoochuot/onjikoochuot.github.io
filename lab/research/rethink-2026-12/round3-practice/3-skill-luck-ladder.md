# Skill vs luck, prop-firm scaling, and a step-up ladder for Viko's practice account

Research only. Nothing in the repo was edited. Scripts and raw outputs: `/home/claude/research4/py/` (`skill_luck_part1.py`, `ladder_sim.py`, `withdraw_sim.py`, `part1_out.txt`, `ladders_p45.txt`, `ladders_p50.txt`, `withdraw_A.txt`). All numbers below come from those scripts unless marked.

Model used throughout (an assumption, not a fact about the owner): a trade loses 1R with probability 1-p and wins a fixed size chosen so mean R equals the edge. p = 0.45 unless stated (R std about 1.2-1.3). 5 trades per week, 1 per trading day. Risk 1% of the capital limit per trade. "Edge" is net of real costs.

## (a) Verified findings

### 1. How long to tell skill from luck (computed, per trader)
A single trader cannot be judged quickly at realistic edges. At p=0.45:

| True edge | Trades for t>=2 to be reached on average | Trades for 80% power at 5% one-sided | Weeks at 5 trades/wk (80% power) |
|---|---|---|---|
| +0.05R | 2,156 | 3,334 | about 667 |
| +0.10R | 592 | 915 | about 183 |
| +0.20R | 176 | 272 | about 54 |

Other win rates move this only by tens of percent. At p=0.50 and +0.1R it is 748 trades for 80% power; at p=0.60 it is 499.

Luck check (simulated, 20,000 paths each): P(t>=2 after n trades), p=0.45.

| True edge | n=30 | n=50 | n=100 | n=200 | n=400 |
|---|---|---|---|---|---|
| -0.1R | 0.5% | 0.5% | 0.2% | 0% | 0% |
| 0 | 3.5% | 2.4% | 2.6% | 1.9% | 2.0% |
| +0.1R | 7% | 8% | 13% | 21% | 36% |
| +0.2R | 13% | 20% | 31% | 52% | 85% |

Meaning: a +0.1R trader still fails a t>=2 test after 100 trades 87% of the time. A 0R trader passes it about 2.5% of the time at a single look, and more if you look repeatedly.

**Bailey and Lopez de Prado minimum track record length.** The formula is VERIFIED from the arXiv paper 2101.07217 (text garbled by PDF extraction; I used the standard form): PSR = Z[(SR_c - SR*) sqrt(n-1) / sqrt(1 - g3 SR_c + ((g4-1)/4) SR_c^2)] and n* = 1 + (1 - g3 SR_c + ((g4-1)/4) SR_c^2)(Z_alpha/(SR_c - SR*))^2, with SR* = 0 here. Computed per-trade minimum record length at 95% confidence, p=0.45: +0.05R needs 1,447 trades; +0.10R needs 395; +0.20R needs 116. At 97.5% confidence: 2,054 / 560 / 165. Even the +0.2R trader needs 23-33 weeks of 5 trades per week, and +0.1R needs 79-112 weeks. The probabilistic Sharpe ratio at the expected observed Sharpe after 100 trades is only 0.80 for +0.1R and 0.94 for +0.2R.

**Sequential test (SPRT), H0 = 0R, alpha=5%, beta=20%.** With H1=+0.1R, a true +0.1R trader is accepted only 80% of the time and takes a median of 472 trades (94 weeks). A true 0R trader takes a median of 308 trades to be rejected and is wrongly accepted 3% of the time. With H1=+0.2R, it is quicker (median 100 trades to reject a 0R trader) but a true +0.1R trader is accepted only 36% of the time. A -0.1R trader is rejected in a median of 60-137 trades. So SPRT is fast at catching losers and slow at confirming small winners.

**Bayesian.** A normal prior on edge (sd 0.1R-0.2R) reaches P(edge>0)>=95% only after 389-461 trades if the observed mean is 0.10R, and 116-163 trades if it is 0.20R. (Header label in `part1_out.txt` section E says tau=0.15 in the title; the loop actually uses 0.1 and 0.2.) A small observed edge with a skeptical prior takes about as long as the frequentist tests.

Bottom line: any ladder that promotes on a track record of under about 100 trades is mostly rewarding luck; the honest evidence for a +0.1R trader takes about 1.5-2 years.

### 2. How prop firms do it
- **FTMO scaling plan (VERIFIED, ftmo.com/en/scaling-plan):** needs 4 months of trading since the start or last scale-up, at least 10% net profit in those 4 months, at least 2 processed rewards, a positive balance at scale-up time. The account grows 25% every 4 months, up to a $2,000,000 cap across all FTMO accounts. The page says the 90% profit share is for 2-Step only. The page did not state drawdown rules.
- **Topstep (VERIFIED, help.topstep.com maximum loss limit page):** a Maximum Loss Limit is the lowest balance allowed. Hitting it, including unrealised loss, liquidates the account. It trails the end-of-day balance upward and locks at the starting balance. Starting MLL is $2,000 below a $50K account, $3,000 below $100K, $4,500 below $150K. Its Express Funded Account starts at balance $0 with the MLL at -$2,000 on the 50K size. The page did not give profit targets or the scaling plan.
- **The5ers Hyper Growth (VERIFIED from the page, with internal inconsistencies):** steps $5,000, $7,500, $10,000, $12,500, $15,000, $20,000 and onward to $500,000; each step requires a 10% target on the current balance (the page's meta text says 5%, so check). Stop-out 6%, daily loss 3% (the page also says "no daily stop-loss", conflict). Profit share 75% to 80% to "80%-100%" at the top.
- **Pass and payout data:**
  - 14% of traders pass; about 45% of those funded get a payout, so about 7% of all traders. Average payout about 4% of account size. Source: FPFX Tech data, 300,000+ accounts, 100,000 traders, 10 firms, via Finance Magnates, 18 Sep 2024. VERIFIED that the article says this; the data is from a vendor, so treat it as UNVERIFIED independently.
  - Fortunly roundup (published Sep 2026): one-step pass rate 20.3%, two-step 11.8% (Swiset, 10,000+ traders, Apr 2024-Apr 2025); Topstep 16.8% of Combines completed in 2025 and 51.8% of individual traders funded at least once, with 33% of funded traders paid; The Funded Trader about 20% of funded accounts reached payout. These are secondary quotes (UNVERIFIED at the original source).
- **Design lessons I take from them:** (1) money steps are modest, 25% to 50% per step; (2) a hard drawdown stop that is stricter than the profit target (Topstep trailing MLL; The5ers 6% stop-out vs 10% target); (3) time floors (4 months) as well as profit targets; (4) most evaluation passes do not become paid, which is consistent with the math in section 1: pass/fail on a short record is noisy.

## (b) Simulation results

Common setup: 104 weeks, 5 trades per week, capital limits $100, $150, $225, $340, $500 (steps of x1.5), risk 1% of the limit per trade (so 1R is $1.00 at the first level, $5.00 at the top). Demotion drops one level and adds a 10-trade unscored cooling-off. A demotion at the floor ($100) suspends real money for 13 weeks (65 trades); a second floor demotion makes the trader paper-only. 4,000 paths per cell at p=0.45.

Candidate ladders (all demote at a drawdown of 15R from the level's equity peak):
- **A, t-stat gate:** score only the trades at the current level, check every 20 trades. Promote when trades >= 100 (150 at the top two steps), net R >= +8, t >= 2.0 / 2.25 / 2.5 / 2.75 for the four steps, drawdown < 15R. Demote at net R <= -10R after 30 trades at the level.
- **B, Bayesian career:** posterior with prior N(0, 0.15^2) on the whole career record; promote when P(edge > 0.05R) >= 85 / 90 / 95 / 97.5%, at least 50 trades at the level, drawdown < 12R. Demote on the last 60 trades when P(edge < 0) >= 85% or drawdown >= 15R.
- **C, SPRT per level:** H0 = 0R vs H1 = +0.15R, beta 20%, alpha 5 / 3 / 2 / 1% by step; at least 40 trades; demote when the SPRT hits the lower line.

Results at p=0.45 (P = probability within two years):

| True edge | Ladder | P(promoted <=1y) | P(promoted <=2y) | P(reaches level 2+) | P(level 3+) | Median wk to 1st promotion | P(ever demoted) | P(paper-only) | Mean net $ | Mean max drawdown $ |
|---|---|---|---|---|---|---|---|---|---|---|
| -0.1R | A | 0.4% | 0.5% | 0.0% | 0% | 26 | 99.9% | 98.1% | -18.4 | 23.3 |
| -0.1R | B | 0.8% | 0.9% | 0.1% | 0% | 26 | 99.9% | 96.7% | -21.4 | 26.5 |
| -0.1R | C | 0.0% | 0.0% | 0% | 0% | n/a | 100% | 99.5% | -17.0 | 22.1 |
| 0 | A | 7.9% | 14.2% | 0.4% | 0% | 48 | 95.0% | 67.0% | +0.5 | 21.8 |
| 0 | B | 9.3% | 15.3% | 5.2% | 1.5% | 45 | 94.2% | 59.9% | +0.6 | 24.2 |
| 0 | C | 2.0% | 4.7% | 0% | 0% | 58 | 97.2% | 77.9% | +0.3 | 20.4 |
| +0.1R | A | 38.1% | 62.6% | 14.6% | 0.9% | 44 | 74.0% | 21.4% | +51.6 | 22.1 |
| +0.1R | B | 40.6% | 64.7% | 44.0% | 25.3% | 40 | 70.1% | 16.7% | +66.4 | 30.6 |
| +0.1R | C | 25.8% | 51.7% | 7.2% | 0.2% | 52 | 76.8% | 26.2% | +48.1 | 20.6 |
| +0.2R | A | 74.0% | 93.3% | 63.6% | 19.0% | 28 | 49.2% | 4.6% | +145.5 | 25.0 |
| +0.2R | B | 75.5% | 93.9% | 86.8% | 74.9% | 32 | 44.2% | 3.3% | +227.1 | 44.2 |
| +0.2R | C | 71.0% | 92.4% | 59.6% | 17.6% | 33 | 49.5% | 4.7% | +143.8 | 24.9 |

Reading the table:
- "Wrongly promoting a losing trader" (-0.1R) is below 1% for all three ladders. For a 0R trader the first step is wrong 5-15% of the time, but reaching level 2 or higher is 0.4% (A), 5.2% (B), 0% (C). B's 1.5% of zero-edge traders reaching level 3 is its weakness, and it also has the largest drawdowns ($82 at the 95th percentile at +0.2R).
- Expected loss before the first demotion for a -0.1R trader is about $8.6-$10.9 on a $100 account (A $9.4); for a 0R trader about $5-6.
- A -0.1R trader loses about $17-21 over two years across the ladders, mostly in the first 15-18 weeks (median first demotion week 15-18), then goes paper-only.
- Even for a true +0.1R trader, 74% (A) get demoted at least once and 21% end paper-only. This is the price of noise: a +0.1R trader has long losing runs. It is unavoidable with fast demotion rules.
- At p=0.50 (file `ladders_p50.txt`) the pattern is the same; +0.1R promotion by two years is 70.7% (A), and zero-edge wrongly-promoted is 15.1% to level 1 and 0.4% to level 2+ (A).
- Dollar amounts are tiny by design: mean net $ is the average profit across all simulated traders, not a typical person's outcome.

### Withdrawal policy (owner request): sweep equity above the capital limit
Policy: at the end of each period, equity above the limit is withdrawn; equity can never fall below the limit by anything except losses. Ladder A, 3,000 paths per cell, p=0.45. Promotion criteria are in R units, so withdrawals do not change who gets promoted or how fast; the only mechanical effect is that a swept account has no profit cushion, so the 15R drawdown stop can trigger sooner.

| True edge | Sweep | P(promoted <=2y) | Median wk promoted | P(ever demoted) | Mean demotions | P(paper-only) | Mean withdrawn $ (gross) | Mean net P&L $ | Share of periods with a sweep |
|---|---|---|---|---|---|---|---|---|---|
| -0.1R | none | 0.5% | 27.8 | 99.9% | 1.98 | 98.0% | 0 | -18.7 | 29% (weekly check) |
| -0.1R | daily | 0.5% | 27.8 | 99.9% | 1.98 | 98.0% | 8.1 | -18.7 | 4% of days |
| -0.1R | weekly | 0.5% | 27.8 | 99.9% | 1.98 | 97.8% | 6.8 | -18.8 | 10% of weeks |
| -0.1R | monthly | 0.5% | 27.8 | 99.9% | 1.98 | 97.5% | 5.0 | -18.9 | 15% of months |
| 0 | none | 12.9% | 51.8 | 94.9% | 1.69 | 67.0% | 0 | +0.3 | 64% (weekly check) |
| 0 | daily | 12.9% | 51.8 | 94.9% | 1.69 | 67.0% | 26.8 | +0.3 | 10% of days |
| 0 | weekly | 12.9% | 51.8 | 94.4% | 1.66 | 65.5% | 25.0 | +0.3 | 17% of weeks |
| 0 | monthly | 13.1% | 51.8 | 93.8% | 1.64 | 64.0% | 22.0 | +0.3 | 28% of months |
| +0.1R | none | 61.6% | 43.8 | 76.1% | 1.12 | 22.8% | 0 | +50.5 | 82% (weekly check) |
| +0.1R | daily | 61.6% | 43.8 | 76.1% | 1.12 | 22.8% | 74.5 | +50.5 | 14% of days |
| +0.1R | weekly | 61.8% | 43.8 | 74.9% | 1.09 | 21.9% | 71.6 | +50.8 | 23% of weeks |
| +0.1R | monthly | 62.4% | 43.8 | 71.5% | 1.02 | 19.7% | 67.1 | +51.6 | 49% of months |
| +0.2R | none | 93.4% | 31.8 | 50.3% | 0.65 | 4.6% | 0 | +143.3 | 90% (weekly check) |
| +0.2R | daily | 93.4% | 31.8 | 50.3% | 0.65 | 4.6% | 165.5 | +143.3 | 19% of days |
| +0.2R | weekly | 94.1% | 31.8 | 45.9% | 0.57 | 3.6% | 161.7 | +145.3 | 49% of weeks |
| +0.2R | monthly | 94.3% | 31.8 | 45.1% | 0.56 | 3.5% | 154.5 | +145.3 | 66% of months |

Findings on withdrawals:
1. **Promotion speed is unchanged** (same R record). Daily versus monthly sweeping makes no meaningful difference to survival either, within noise; the monthly column looks slightly better (fewer demotions), but only because sweeping less often leaves a cushion.
2. **"Gross withdrawn" is not profit.** In this model the owner tops up the account from core money after each demotion or promotion reset, so gross withdrawals (+0.1R: $74.5 daily) exceed net P&L ($50.5). Withdrawing daily means banking every winning day while core funds absorb the losing runs. Net money to the owner equals net P&L; it is only paid out earlier. For a 0R trader that is $26.8 withdrawn gross against $0.3 net, an illusion of income.
3. **How often there is something to withdraw (the owner's question):** with daily sweeps and one trade per day, a real +0.1R trader has a withdrawable profit on 14% of days, a +0.2R trader on 19%, a 0R trader on 10% and a -0.1R trader on 4%. Weekly: 23% and 49% (for +0.1R and +0.2R), 17% for 0R, 10% for -0.1R. Monthly: 49% and 66% for +0.1R and +0.2R. So "withdraw within hours or daily" will usually show nothing to withdraw, even for a winner. Frequent withdrawal is only realistic for weekly/monthly cadence at the higher edge.
4. Note the assumption: 1 trade per trading day, no intraday sweep. "Within hours" is not simulated (gap).

## (c) Recommended ladder spec: Ladder A (t-stat gate) with monthly sweeping

Why A: it keeps the false-promotion rate to level 2+ for a 0R trader at 0.4%, against 5.2% for B, with the second-lowest dollar drawdown and simple rules the owner can read. C is safest but too slow for real winners (+0.1R: 52% promoted in 2 years against 63%). B promotes real winners fastest and furthest but wrongly lifts 1.5% of zero-edge traders to level 3 and has the biggest drawdowns, and a Bayesian posterior is hard to explain.

Spec (all numbers are proposals from simulation, to be confirmed by the owner):
- **Unit of score:** R-multiples, net of the real costs in `app/src/engine/costs.ts` (spread, commission, swap), only from trades logged with an entry plan and stop before entry (so it is not backfilled).
- **Levels:** $100, $150, $225, $340, $500 capital limit (x1.5 each step). Risk per trade 1% of the limit. Never above the limit.
- **Promotion (all must hold):** at least 100 scored trades at the current level (150 at the last two steps); net R >= +8; t-stat >= 2.0 / 2.25 / 2.5 / 2.75 for steps 1-4; drawdown at the level below 15R; evaluated every 20 trades. A time floor of about 4 weeks per step, as FTMO uses 4 months.
- **Demotion:** one level down if the level's net R <= -10R after at least 30 trades, or drawdown from the level's equity peak reaches 15R. After a demotion, 10 unscored practice trades (cooling-off). A demotion at the $100 floor suspends real money for 13 weeks; a second floor demotion makes the trader paper-only until a human review.
- **Withdrawals:** weekly or monthly sweep of equity above the limit. The owner should know a day with something to withdraw happens on about 1 day in 7 for a +0.1R trader; do not promise daily or hourly income. Daily sweeps do not change the safety results here but remove the cushion and encourage treating gross wins as income. Core funds refill demotion losses, so the effective net is trading P&L.
- **Honest framing for the owner:** expected value of the account is tiny (mean +$51 over two years for a +0.1R trader). Its purpose is a scored learning record, not income. The core stays in T-bills/MMF.

## (d) Gaps and caveats
- Edge and win rate are assumed; the owner's real distribution of R (fat tails, skew from letting winners run) will change the sample sizes. Autocorrelation and regime shifts (a trader who is good in gold trends and bad in ranges) are not modelled; real edges drift, which makes demotion noisier than shown.
- Forex and gold minimum lot sizes were not checked: 1% of $100 is $1 of risk and may be below the smallest tradable risk for some stops, forcing larger real risk. UNVERIFIED; check broker minimum lot and Kenyan access (e.g. micro or cent accounts) before using $100.
- Costs (spread, swaps on gold, slippage) were folded into "net edge", not modelled separately. Withdrawal fees (M-Pesa or bank) and any tax were not modelled; small frequent withdrawals may cost a large share of $1-$5 amounts.
- "Within hours" withdrawal not simulated; one trade a day assumed. Higher trade frequency raises the pace of evidence (more trades per week) but also costs and overtrading risk.
- Prop-firm pass rates come from a vendor (FPFX Tech) and secondary roundups; FTMO/Topstep/The5ers pages were fetched through a summarising tool and the The5ers page was internally inconsistent. FTMO drawdown limits and Topstep scaling/profit targets were not on the pages fetched.
- Search results returned only titles, not snippets; I did not read the Bailey and Lopez de Prado Journal of Risk article itself, only the arXiv paper that restates the formulas (garbled extraction).
- The 15R drawdown stop, the 20-trade check interval and the step size were chosen by me and not optimised; a different choice would shift the numbers. The simulations use the same R unit for all levels (costs per R can rise at smaller capital).
- Multiple-comparison inflation from checking every 20 trades is included in the simulation; selection of the ladder among three candidates on the same data is a mild optimism.

## (e) Sources
- FTMO scaling plan: https://ftmo.com/en/scaling-plan/
- Topstep maximum loss limit: https://help.topstep.com/en/articles/8284204-what-is-the-maximum-loss-limit
- The5ers Hyper Growth: https://the5ers.com/hyper-growth/
- Bailey and Lopez de Prado (formula as restated): https://arxiv.org/pdf/2101.07217 ; original: https://www.risk.net/journal-risk/2223785/sharpe-ratio-efficient-frontier (not read)
- Finance Magnates, 7 of 300,000 accounts / FPFX data: https://financemagnates.com/forex/analysis/exclusive-only-7-of-300000-prop-trading-accounts-achieved-payouts
- Fortunly prop-firm pass rate roundup (secondary): https://fortunly.com/statistics/prop-firm-challenge-pass-rate-statistics/
- Scripts: `/home/claude/research4/py/skill_luck_part1.py`, `ladder_sim.py`, `withdraw_sim.py`
