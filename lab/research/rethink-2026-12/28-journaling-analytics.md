# 28. Trade journaling and performance analytics: what the tools do, what the evidence says, and what Viko could use

Research date: 14 Dec 2026. Scope: journaling and analytics products (Edgewonk, TraderSync, TradesViz, TradeZella, Tradervue, Kinfo, Myfxbook) plus the academic and vendor evidence on whether journaling or behaviour analytics changes results. Budget used: about 22 searches and fetches. Gaps are marked.

## 1. Findings and URLs

### 1a. What the products offer

- **Edgewonk** lists about sixteen metrics: planned reward-to-risk, R-multiple, expectancy, profit factor, MAE/MFE, drawdown/updraw, a "Tiltmeter" for rule-following, a 500-trade Monte Carlo "simulator", a "potential performance" estimate, and custom tags. It has no time-of-day breakdown on the page reviewed. Its "Alternative Strategies" feature logs what a trade would have done under other exit rules next to the real one. Source: https://tradeciety.com/all-edgewonks-metrics-and-statistics-explained-for-successful-journaling (fetched 13 Dec 2026).
- **TradesViz** (US$ pricing, fetched from https://tradesviz.com/pricing/): a Basic free tier capped at 3,000 executions a month and one account, with stock-only import. Pro at US$19.99 a month (US$14.99 billed annually) adds all asset classes, unlimited imports, and an AI layer (a 16-check "AI Coach Review", AI Query, AI Chat, AI Daily Brief). Platinum at US$29.99 (US$22.49 annual) adds a full multi-chart replay simulator and 21 coach checks. Annual plans save 25%.
- **TradeZella** markets an "AI trading coach" (Zella AI) and a replay tool. I did not fetch the AI feature pages, so I cannot say what the AI checks actually compute. Gap: no independent test of TradeZella's AI output found.
- **TraderSync** and **Tradervue** were surfaced in search, but no feature page was fetched. Gap.
- **Kinfo** and **Myfxbook** were not researched. Gap.

The common feature set across these products is: import broker fills, tag each trade (setup, mistake, emotion), compute R-multiple and expectancy, slice results by tag, and show MAE/MFE. The valuable bit for a small-account trader is the slicing, not the charts.

### 1b. Does journaling improve results? Evidence on journaling itself

- **Vendor study, JournalPlus** (https://journalplus.co/blog/trading-journal-roi-study). About 10,000 users in 2025: 6,200 "consistent" journalers (logged at least four days a week) against 3,800 who stopped within two months. Reported gaps: mistake repetition down 41% against 9%; win rate up 8.3 points against 1.7; drawdown down about 14% against no significant change. The page itself says that more disciplined traders may both journal more and improve more, so journaling may not be the cause. Data came from self-reported broker imports. Users who left the platform were dropped. Treat as hypothesis-generating only.
- **Topstep blog** (https://www.topstep.com/blog/do-trading-journals-work). Cites no study. Its evidence is hypothetical anecdotes and one trader quote. It is marketing for Topstep's own journal.
- **Zacks / Meredith Margrave** (https://www.nasdaq.com/articles/most-traders-record-their-trades-best-predict-them). Argues that recording what you expect to happen next, before you know, helps spot emotional errors. No data. The author writes for a site that sells newsletters and reports.
- **Retail behaviour survey, Traders Union** (https://tradersunion.com/interesting-articles/trading-after-losses-tu-research/). 1,350 retail investors, online self-report, 95% confidence. 38% said at least one trade in the previous 90 days was mainly to recover a loss, even though it broke their normal entry rules; 21% did this at least twice. This is self-described behaviour, with publisher ties to brokers.

**Conclusion on journaling:** no independent, controlled evidence shows that keeping a journal improves trading results. The only quantified gains come from a vendor's observational data with an obvious selection problem.

### 1c. Evidence on the behaviours that analytics would expose

- **Overtrading.** Barber and Odean, 66,465 households at a large discount broker, 1991–1996 (https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/Individual_Investor_Performance_Final.pdf). Most active quintile: 11.4% a year net. Least active: 18.5%. Market benchmark: 17.9%. Gross returns were similar across groups, so the gap is cost. This is the strongest evidence in this set.
- **Day trading outcomes.** Chague, De-Losso and Giovannetti tracked 19,646 people who started day trading Brazilian mini-Ibovespa futures in 2013–2015 (SSRN working paper; summary at https://quantpedia.com/retail-day-trading-is-an-uphill-battle/). Of 1,551 traders who kept at it for more than 300 days, 97% lost money. The article gives two figures for those who beat a bank-teller salary (0.4% and 0.5%) and does not reconcile them. The article gives no methodological limitations. The paper is an official-data study, which is a strength, and it is likely the closest match to a retail day trader in this set.
- **Selling winners.** Smeets, Gödker and Odean (accepted, Journal of Finance; summary at https://www.uva.nl/en/news/2026/selling-winners-can-make-investors-overconfident). Field data from 1,479 clients of one Dutch institution, plus three US experiments. Investors who banked more profits than losses rated their own performance higher, and in experiments they took more risk afterwards. This matters for Viko because a journal that shows early profit-taking can feed overconfidence unless it also shows the outcome after exit.
- **Disposition effect.** A Berkeley summary (https://faculty.haas.berkeley.edu/odean/papers/disposition/disposition.html) reports that about 10,000 discount-brokerage accounts preferred selling winners to losers, and that the selling did not improve later returns. The page gives no study period.
- **Stops and exits from MAE/MFE.** A tool article (https://www.mql5.com/en/articles/23245) proposes setting the stop at the 90th percentile of winners' adverse excursion and the target at the median of winners' favourable excursion, and reading "efficiency" (share of the best move kept) as a sign of early exits. Its limitations section is candid: M1 candles approximate the real extremes, a few hundred trades are needed for stable percentiles, and past volatility regimes may not persist. It does not discuss overfitting or look-ahead. Treat it as a method, not as evidence that the method works.

**Evidence quality in one line each:** Barber-Odean, Chague et al. and Smeets et al. are the strongest (large samples, peer review or official data). The JournalPlus, Topstep, Zacks and Traders Union items are commercial and anecdotal. The MAE/MFE article is a method description with no outcome test.

### 1d. Business models

- Freemium with an execution cap (TradesViz Basic: 3,000 fills a month, stocks only).
- Monthly and annual subscriptions, with about 25% off for annual (TradesViz).
- AI add-ons sold as tiers (TradesViz Pro and Platinum; TradeZella's Zella AI).
- Journals sold alongside courses, newsletters or prop-firm funding (Topstep, Zacks). Their analytics are a marketing funnel, so their claims are not independent tests.

Gap: no information found on pricing for TraderSync, Tradervue, Edgewonk, Kinfo or Myfxbook in this session.

## 2. Evidence quality

- **Strong:** Barber-Odean (overtrading costs), Chague et al. (retail day traders lose). Both are large and use exchange or broker data. Both are about exposure, not journaling.
- **Moderate:** Smeets, Gödker and Odean (selling winners, overconfidence). Accepted in a top journal, but field data from one firm.
- **Weak / commercial:** JournalPlus (journaling gains, vendor-run, self-selected), Topstep and Zacks (anecdote), Traders Union (self-report, publisher with broker ad revenue).
- **Unverified:** TradeZella AI checks, TraderSync and Tradervue features, Kinfo, Myfxbook. I found no independent test of any product's analytics improving results.

The honest reading: the behaviour patterns that analytics try to catch (overtrading, early profit-taking, chasing losses) are well documented. Whether seeing them in a journal fixes them is not shown anywhere I could find.

## 3. Concrete ideas for Viko

### Idea 1: Manual-versus-rule expectancy split
- **What:** Tag every real and paper trade by origin: "approved by the rule" (the testedEdge() slice) or "manual / overridden". Show R-expectancy, win rate and cost-adjusted result for each, and for manual trades split again by the reason typed in (if any).
- **Benefit:** Directly answers the owner's question of which habit loses money, using the same R-multiple language the lab already uses. The owner's manual trades are the loss source, so this is the first cut.
- **Risks:** Small sample. The owner may trade manually only occasionally, so the bucket may stay under 100 trades for a long time. Tagging by hand may be skipped.
- **How to test:** Backfill the tag from existing journal records. Report the split with a bootstrap interval. Do not change any rule from it: it is an observation, not a filter, and the evidence rule still applies before any change.

### Idea 2: Revenge-trade and sizing-drift detector
- **What:** For each manual entry, record the outcome of the previous trade and minutes since it closed, then compute (a) the share of entries within a set window after a loss, (b) the risk percent used versus the 0.5% default. Show whether position size rises after losses.
- **Benefit:** Turns the Traders Union pattern (chasing losses) into a number the owner can see on the phone. Sizing drift is the mechanism that turns small losses into big ones.
- **Risks:** Correlation with bad markets. A losing streak may coincide with a worse regime, not a worse decision. The survey is self-report, so the real rate in the owner's data is unknown.
- **How to test:** Compute in paper and real logs only, never in the live engine. Compare expectancy of post-loss entries with others. Propose any cooling-off rule to the owner rather than enabling it; daily limits belong to the owner under the project's safety rules.

### Idea 3: MAE/MFE stop and exit audit, out-of-sample
- **What:** Run the MAE/MFE analysis on the lab's approved slice only: distribution of winners' adverse excursion (to check whether the ≥1.5× ATR stop sits outside normal noise), and efficiency of the exit (how much of the best move was kept under SPLIT_AT_T1 versus the target-2 rule).
- **Benefit:** The owner's exit decision was made by reasoning, not by measurement. This tests it with the lab's existing 70/30 time split. It can also show whether the stop sits in the noise zone, which the MQL5 article uses as its test.
- **Risks:** Post-hoc percentile fitting. The article's own warning about regime shifts applies. Any change would be a new rule, which needs the full evidence bar.
- **How to test:** Fit on the older 70%, report on the newer 30%, with costs and no look-ahead. Log the result in lab/research/README.md whether it is kept or dropped.

### Idea 4: Expectation log with later calibration
- **What:** Before each entry, the owner (or the engine) records a probability that the trade reaches target 1 and the expected R. After the trade closes, score the calibration (Brier score or a simple reliability table) and compare the owner's predictions against the engine's.
- **Benefit:** Tests whether the owner's judgement adds anything over the rule, which the Zacks-style "write what you expect" advice implies but never measures. It also surfaces overconfidence, which the Smeets et al. result warns about.
- **Risks:** Adds friction to each entry, and the owner may stop logging. Keep it to two fields.
- **How to test:** Run it on paper trades for about 50 entries. If the owner's predictions are no better calibrated than the engine's, that is a useful answer.

### Idea 5: Exit-quality ledger for manual closes
- **What:** Log every manual close before target or stop, and record what price did in the next N bars (N set in advance). Compare winners closed early with losers held past the stop.
- **Benefit:** Measures the disposition-style habit of cutting winners and holding losers directly from the owner's own tape. The Berkeley result says this pattern is common and does not pay.
- **Risks:** Looking forward after a close is easy to misread as "I should have held". The metric must use the same forward window for every trade and must not be used to override a live stop.
- **How to test:** Report the counts and average R of early-cut winners and held losers, with a sample minimum. Treat it as coaching data, not a rule.

### Idea 6 (process, not a feature): Make the journal the audit trail for the evidence rule
- **What:** Every trading-rule change is logged as a row in lab/research/README.md and tied to the trades it would have changed, which the journal can show as a before-and-after.
- **Benefit:** Gives the owner the discipline the vendors describe without relying on self-report. It also stops untested manual rules from creeping back in.
- **Risks:** Only helps if the owner uses it.
- **How to test:** Count how many live changes have a matching log row over one month.

## 4. Gaps and what I did not establish

- No independent test found that any journaling product improves results.
- TraderSync, Tradervue, Edgewonk pricing, Kinfo and Myfxbook were not researched in depth.
- TradeZella's AI coach and replay features were not checked against output.
- The Brazil study's two benchmark-beating figures (0.4% and 0.5%) are unreconciled in the secondary source; the primary SSRN paper would settle it.
- Nothing here is Kenya-specific: no data on local broker fees, FX conversion or the owner's session hours.

## 5. Sources

1. Tradeciety, Edgewonk metrics explained: https://tradeciety.com/all-edgewonks-metrics-and-statistics-explained-for-successful-journaling
2. TradesViz pricing: https://tradesviz.com/pricing/
3. TradeZella home (Zella AI, replay): https://tradezella.com/ and https://tradezella.com/zella-ai (not fetched)
4. JournalPlus, trading journal ROI study: https://journalplus.co/blog/trading-journal-roi-study
5. Topstep, Do trading journals work: https://www.topstep.com/blog/do-trading-journals-work
6. Nasdaq/Zacks, Most traders record their trades: https://www.nasdaq.com/articles/most-traders-record-their-trades-best-predict-them
7. Traders Union research on trading after losses: https://tradersunion.com/interesting-articles/trading-after-losses-tu-research/
8. Barber and Odean, Trading is hazardous to your wealth / individual investor performance: https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/Individual_Investor_Performance_Final.pdf
9. Chague, De-Losso, Giovannetti, Day trading for a living? (SSRN 3423101); summary: https://quantpedia.com/retail-day-trading-is-an-uphill-battle/
10. UvA news on Smeets, Gödker and Odean, Disposed to Be Overconfident: https://www.uva.nl/en/news/2026/selling-winners-can-make-investors-overconfident
11. Berkeley Odean page on the disposition effect: https://faculty.haas.berkeley.edu/odean/papers/disposition/disposition.html
12. MQL5 article on MAE/MFE stop and target analysis: https://www.mql5.com/en/articles/23245
