# 15. Proprietary trading firms and funded-trader challenges

Research only. No repo files were touched. Simulation scripts sit in /tmp/prop_sim (scratch, not part of the repo).

Search note: the turn's web-search budget (200 shared across agents) ran out after 9 searches. One Topstep help page was refused by the permission layer, so Topstep figures below come from a third-party page. The 5ers and Apex rules were not checked.

## 1. Findings

### Firm rules (checked against the firm's own page where possible)

- **FTMO, 1-Step.** Profit target 10% of initial capital; maximum daily loss 3%, reset daily at 00:00 CE(S)T; maximum loss 10%, end-of-day trailing. For accounts ordered on or after 12 Oct 2026, the best day can be at most 50% of total profit. Source: [FTMO trading objectives](https://ftmo.com/en/trading-objectives).
- **FTMO, 2-Step.** Target 10% in the Challenge phase and 5% in Verification; daily loss 5%; maximum loss 10%, static on initial capital; at least 4 trading days across both phases. Same source.
- **FTMO, Instant.** Daily loss 3%; maximum loss 10%, trailing on intraday balance; best day at most 30% of total profit for a reward. Same source.
- **FTMO money terms (independent blog, not FTMO).** Profit split 80%, rising to 90% under a scaling plan. The fee is refunded with the first payout after both phases pass; it is not refunded after a breach. The one fee example is $540 for a $100K account, and small accounts start "in the low hundreds." Source: [Fortraders FTMO review 2026](https://fortraders.com/blog/ftmo-review-2026). The page itself says to check figures on FTMO's terms page. I could not fetch FTMO's own payout page.
- **Topstep Trading Combine (third-party summary, Oct 2026).** Profit target $3,000 / $6,000 / $9,000 for 50K / 100K / 150K accounts; maximum loss limit $2,000 / $3,000 / $4,500, trailing from end-of-day balance and locking at the starting balance; consistency target that the best day stays at or below 55% of the profit target. The optional daily loss limit is $1,000 / $2,000 / $3,000. Positions must be flat by 3:10 PM CT, with no overnight or weekend holds. Only futures contracts are offered. The author says the figures were checked against Topstep's help centre but did not verify them. Source: [FuturesHive Topstep rules](https://www.futureshive.com/blog/topstep-rules-explained).
- **News bans.** The Topstep summary cites a prohibited-strategies list that bans taking maximum size into a major scheduled news event. I found no FTMO news rule in the page I fetched, so I cannot say it is absent.

### Published pass and payout statistics

Treat every number here as firm-reported or vendor-reported unless marked otherwise. Definitions differ (per attempt vs per trader).

- **FPFX Tech (SaaS vendor to prop firms), 2024 article.** Over 300,000 accounts belonging to 100,000 traders from 10 firms; 14% of traders passed and got funded; about 45% of funded traders got a payout, which is about 7% of all traders. Average challenge spend $800 across about three challenges per trader; traders used 2.2 firms on average. Source: [Finance Magnates on FPFX data](https://financemagnates.com/forex/analysis/exclusive-only-7-of-300000-prop-trading-accounts-achieved-payouts). The article gives no period, and its headline says 7% of accounts while the body applies it to traders.
- **Fortunly roundup (Oct 2026), mixing sources.** FPFX: 14% reached funded status and 7% received a payout. Swiset (independent analysis, 10,000+ traders, Apr 2024 to Apr 2025): 20.3% of one-step and 11.8% of two-step participants became funded; an average of 1.6 challenges per trader. Topstep (own data, 2025): 51.8% of individuals reached funded status at least once, and 33% of funded traders got a payout. Earn2Trade (own, 2025): 8.89% passed. Take Profit Trader (own, 2024): 16.86%. The Funded Trader (own, 2025): about 5% passed the challenge and about 1% of all participants reached a payout. Fintokei (own, 2024): about 40% of funded traders got payouts. Failure causes (OneFunded, own): 78.7% of failed evaluations breached the daily loss limit; 15% failed on maximum drawdown. Source: [Fortunly pass-rate statistics](https://fortunly.com/statistics/prop-firm-challenge-pass-rate-statistics/).

Two takeaways. First, most failures are daily-loss breaches, not total drawdown. Second, the numbers range from about 2% to 28% pass rates depending on the firm and definition. The roundup's own benchmark is roughly 10% to 20% of traders passing.

### Regulatory and legal context

- **CFTC v. My Forex Funds (Traders Global Group).** A US federal judge in New Jersey dismissed the CFTC's complaint with prejudice on 13 May 2025, and the CFTC was ordered to pay fees over a sanctions motion. The special master had found the agency misled the court and made errors in a sworn declaration. Source: [Finance Magnates, May 2025](https://www.financemagnates.com/forex/my-forex-funds-parent-defeats-cftc-in-court-as-judge-imposes-sanctions/). Be careful reading this as a clean win for prop trading: the dismissal was procedural, and Finance Magnates later headlined the case as "not yet a win for prop trading." Source: [Finance Magnates on MFF misconduct](https://financemagnates.com/forex/mff-case-misconduct-embarrassment-for-the-cftc-but-not-yet-a-win-for-prop-trading).
- **CFTC press release 9313-26 (dated 21 Oct 2026).** A default judgment against a Louisiana man and two companies for a retail forex fraud that took more than $3 million, paid out in a Ponzi-like way. A civil penalty of $9,211,492 and a nine-year prison sentence followed, plus $6,748,412 in restitution. This is fraud by an unregistered scheme, not an evaluation-model firm, but it shows the enforcement line. Source: [CFTC release 9313-26](https://www.cftc.gov/PressRoom/PressReleases/9313-26).

### Kenya access

- A propfirmmatch list of forex firms that restrict Kenyan residents names AquaFunded, FundedElite, FXIFY and Fintokei. It gives no reasons or dates. Source: [PropFirmMatch restricted countries, Kenya](https://propfirmmatch.com/prop-firm-lists/restricted-countries/kenya). Whether FTMO, Topstep or others accept Kenyan residents, and which payout methods they support (M-Pesa, card, crypto), is unverified. Some payout-method pages exist, but I did not confirm them.

## 2. Evidence quality

- **Firm-published pass rates** are self-reported, use different definitions, and have no audit. Treat them as marketing-grade. Sample sizes and years are often missing.
- **Vendor data (FPFX)** is the largest sample (100,000 traders) but not disclosed by firm, period is missing, and the headline mixes accounts with traders.
- **Independent analysts** (Swiset, TradersSecondBrain) are better but small or not peer-reviewed.
- **Rule pages.** FTMO's page is primary. Topstep's numbers are secondhand. Rules change often (FTMO changed its consistency rule for orders from 12 Oct 2026), so any design built on today's rules needs a re-check.

The strongest signal in the data is not about strategies. Firms make money from fees, most challengers fail, and the failures are mostly daily-loss breaches. That is what a model should be calibrated against.

## 3. Pass-probability simulation (Viko-like stats)

### Model

- Two-point R outcomes: win probability 0.43, loss -1R, win size 1.860R, so mean = 0.23R after costs (this is what the lab numbers imply). Per-trade SD 1.416R. The lab's 975 trades give a standard error of 0.045R, so the 95% range of the mean is about +0.14R to +0.32R.
- Risk 0.5% of equity per trade. About 20 trades per month (~1 per trading day, the owner's stated approval rate). 6-month cap per attempt. Trades are independent.
- Trading days are Poisson with mean 20/21 trades per day, so most days have one trade and the daily limit almost never binds.

### Results (per attempt, 20,000 paths, 0.5% risk, 20 trades/month)

| Rule set | Lab +0.23R | CI low +0.14R | Half-decay +0.12R | Zero | -0.05R |
|---|---|---|---|---|---|
| FTMO 1-Step (10% target, 3% daily, 10% trailing) | 77.7% pass / 21.9% timeout | 54.7% | 48.5% | 17.6% | 9.8% |
| FTMO 2-Step Phase 1 (10% target, 5% daily, 10% static, 4 days) | ~same as 1-Step | | | | |
| FTMO 2-Step Phase 2 (5% target) | 93.5% | 81.1% | 76.9% | 46.1% | 32.8% |

Other settings, lab edge: 10 trades/month cuts 1-Step pass to 38.1%. Risk 1% per trade gives 1-Step pass 85.7% but a 5.9% daily-breach rate and 6.0% max-loss breach rate.

Funded stage, 12 months, monthly 80% withdrawals of gains, trailing 10% maximum drawdown:

- Lab +0.23R: 96.1% survive, mean payout 27.8% of account.
- CI low +0.14R: 86.0% survive, mean payout 17.7%.
- Zero edge: 44.4% survive, mean payout 6.1%.

### Calibration against public data

Probability of at least one payout per attempt, under the same model: lab edge 77%; half-decay 47%; zero edge 13.6%; -0.05R 6.3%. The public FPFX figure is about 7% of traders paid. So the published data fits a model where prop traders have roughly zero to slightly negative edge after execution, not the lab's +0.23R. Either the lab number is optimistic, or real execution is worse. This is the most important finding for Viko.

### Why the model overstates

- Independence. Wave-3 entries cluster on market-wide moves. Many stop-outs on one sell-off day would breach a 3% daily limit at 0.5% risk (6 losses) far more often than iid predicts. The simulated daily-breach rate of ~0% is an artefact.
- The win size is fixed at 1.86R. Real wins vary.
- Payout rules (minimum days, consistency caps, 14-day cycles) are not modelled. Funded EV above is an upper bound.
- Fees are not in the pass probability; they enter only in the break-even below.

### Fee and break-even

- Using the $540 FTMO 100K example (0.54% of account) as the one data point, a funded account at the lab edge would pay back the fee in well under one month. That is an upper bound. Weighted by the 78% pass and 96% survival, the expected value per attempt is clearly positive under the lab edge, and still positive under a zero edge in this model, which is itself a warning sign (it pays out luck).
- For a Kenyan owner, the practical issue is not EV but whether a prop account can be opened, funded and paid out, and whether the firm allows the instruments and holding periods Viko uses. Topstep's futures-only, no-overnight rule rules it out for a daily swing system.

## 4. New ideas for Viko (3 to 7)

1. **Prop-rule replay on real lab trade sequences.** Replay the 975 lab trades in their actual time order, with FTMO's daily, trailing and minimum-day rules, instead of iid draws. Use monthly block bootstrap to keep clustering. Benefit: a realistic pass rate per firm at zero cost. Risk: small sample, same overfitting risk as the lab. Test: split 70/30 in time order; the pass rate must hold on both halves, and the lab script must log it in lab/research/README.md.
2. **Worst-day clustering check.** Group lab trades by entry date and measure the worst single day in R, the number of signals open at once, and how often 3% (6 losing stops at 0.5% risk) is reached. Benefit: directly tests the 3% daily-loss failure mode that causes most real challenge failures. Test: add it to lab/audit.py as a flag, and require the 95th percentile worst day to stay under the daily limit before any prop-style use.
3. **Calibration test with the owner's own paper trades.** Compare paper-trade R per trade, with slippage and fill timing, to the lab's +0.23R. If paper R falls toward zero, the public prop data suggests the lab number is too high. Benefit: cheap evidence on whether the edge exists after real execution, which matters more than any prop route. Risk: paper trades are too few to be conclusive for a long time. Test: set a pre-registered threshold (e.g. paper R above 0.10R over at least 100 trades) before reading the result.
4. **Prop-eligibility filter as a separate test.** Check each firm's instrument list, holding rules and news rules against Viko's approval set (daily swing, stocks/indices/commodities). Benefit: avoids building on a route that cannot take the trades. Risk: rules change; the source here is partly third-party. Test: a table of firm rules with the URL and date, re-checked before any spend.
5. **Fee break-even as a standing decision rule.** For any paid challenge, require expected payouts after a pass to exceed fee divided by pass probability, using the replay results from idea 1 (not the iid model). Benefit: stops paying for challenges that do not clear fees. Risk: depends on idea 1 being honest. Test: write the formula into the lab report template and apply it to each firm quote.
6. **Survival-rate target for the owner's own account.** Use the funded-stage numbers (96% survival at lab edge, 44% at zero edge over 12 months) as a sanity check: the own-account trailing drawdown should behave like the funded rule. Benefit: a concrete, cheap risk limit. Risk: none beyond the model's assumptions. Test: compare the live drawdown distribution to the simulated one over 6 months.
7. **Refuse-to-trade rule on news for the owner's account.** Adopt the common firm rule (no maximum size around major scheduled news) as a Viko setting, but only after the lab tests whether it changes results after costs on both halves of the data. Benefit: removes a known failure mode. Risk: cuts trade frequency, which the owner dislikes. Test: the normal evidence rule in CLAUDE.md applies.

## 5. Sources

- FTMO trading objectives: https://ftmo.com/en/trading-objectives
- FTMO review by Fortraders (independent): https://fortraders.com/blog/ftmo-review-2026
- Topstep rules via FuturesHive (third party): https://www.futureshive.com/blog/topstep-rules-explained
- Fortunly pass-rate statistics: https://fortunly.com/statistics/prop-firm-challenge-pass-rate-statistics/
- Finance Magnates on FPFX 300,000 accounts: https://financemagnates.com/forex/analysis/exclusive-only-7-of-300000-prop-trading-accounts-achieved-payouts
- Finance Magnates, MFF dismissal: https://www.financemagnates.com/forex/my-forex-funds-parent-defeats-cftc-in-court-as-judge-imposes-sanctions/
- Finance Magnates, MFF misconduct: https://financemagnates.com/forex/mff-case-misconduct-embarrassment-for-the-cftc-but-not-yet-a-win-for-prop-trading
- CFTC release 9313-26: https://www.cftc.gov/PressRoom/PressReleases/9313-26
- PropFirmMatch, Kenya restricted firms: https://propfirmmatch.com/prop-firm-lists/restricted-countries/kenya

Not verified (permission blocked or search budget used): Topstep's official help page (help.topstep.com, article 8284197); The5ers and Apex rules; FTMO's payout policy page; Kenyan payout methods.
