# 26 - Behavioural design of trading apps: what changes user outcomes

Scope: research only. No repo files were touched. Searches were run on 2026-12-14. Several planned sources (Reddit, YouTube, the SEC digital-engagement staff report itself, the full FCA research note PDF, the Robinhood-specific SEC order) could not be read in full or at all. These are listed as gaps in section 2.

## 1. Findings

### 1a. App attention and herding (strongest outside evidence)

- Barber, Huang, Odean and Schwarz (Journal of Finance, Dec 2022, vol. 77, issue 6, pp. 3141-3190) used Robintrack data from May 2018 to August 2020. The abstract reports average 20-day abnormal returns of -4.7% for the top stocks Robinhood users bought each day. URL: https://profiles.wustl.edu/en/publications/attention-induced-trading-and-returns-evidence-from-robinhood-use/ and the working paper at https://iimb.ac.in/sites/default/files/inline-files/attention-induced-trading.pdf
- Their display-effect result is the one that matters for Viko. Robinhood users bought top gainers and top losers on the app's "Top Mover" list about equally, while other retail investors chased gainers. The authors attribute this to the app's display. A regression discontinuity at a $300m market-cap cutoff shows a jump in buying, and a $250m placebo cutoff shows none.
- The herding effect gets worse with intensity. Requiring a bigger jump in user buying raises the later reversal. In their tables, a 10% jump gives about -1.8% and a 750% jump gives about -19.6% (only 45 events). This is the paper's own ranking of "most attention" = "worst return."
- Outage evidence points the same way. During the full-day 2 March 2020 outage, retail trading in the 50 highest-attention stocks fell by about 28% of its typical share. Source: the working paper above.
- Caveat: this is observational. Robintrack covers only app-level aggregates, and the "attention" channel is inferred, not observed per user.

### 1b. Regulators on app features

- SEC: the Tierney slides to the SEC Investor Advisory Committee (2023) list top-mover lists, leaderboards, commission-free trading, and gamification/"dark patterns" as harms to examine, and say herding after top-mover lists "leads to negative returns." They give no new engagement percentages. URL: https://www.sec.gov/files/spotlight/iac/tierney-presentation-iac062223pdf.pdf
- Robinhood removed its confetti animation in March 2021 after criticism; the company said it was a "distraction" from its mission. URL: https://www.cnbc.com/2021/03/31/robinhood-gets-rid-of-confetti-feature-amid-scrutiny-over-gamification.html
- Massachusetts Securities Division (consent order dated 18 January 2024): the Division cited confetti after a first trade, scratch-off "lottery" free-stock offers, home-screen lists chosen by popularity, emoji-laden push notifications, and a "waitlist" that let users tap a debit card up to 1,000 times a day. Robinhood agreed to a $7.5m fine and to "overhaul" its digital engagement practices. The article does not list the specific changes. URL: https://velaw.com/insights/game-over-robinhood-pays-7-5-million-to-resolve-gamification-securities-violations (and https://www.investmentnews.com/regulation-and-legislation/robinhood-to-pay-75m-to-settle-massachusetts-charges/248214)
- A separate SEC matter (January 2025, $45m) concerned suspicious-activity reporting and record-keeping, not gamified features. The fetched article did not describe the features at all, so do not cite the $45m as a gamification penalty. URL: https://www.bloomberg.com/news/articles/2025-01-13/robinhood-to-pay-45-million-to-settle-sec-claims
- FCA (Gaming trading, 2023-24 research articles): the FCA flagged celebratory messages and confetti, points, badges and leaderboards, frequent push notifications about news, flashing red/green live price lists and "biggest movers" lists, and high default investment sizes and leverage. It cited work linking push notifications to riskier trading among younger investors. URL: https://www.fca.org.uk/publications/research-articles/gaming-trading-how-trading-apps-could-be-engaging-consumers-worse
- FCA numbers from the same research: about 1.15 million new accounts were opened at four trading app firms in the first four months of 2021. A survey of over 3,000 app users found that 3.75% (1 in 27) showed problem-gambling behaviour, against 3.5% (1 in 29) of online gamblers. On two apps with crypto, almost half of customers invested beyond their risk appetite. The FCA says this shows association, not that the features cause the harm. Same URL as above.

### 1c. Randomised test of app features (the best causal evidence found)

- FCA Research Note, "Digital engagement practices: a trading apps experiment": an online RCT on Prolific with 9,140 completed responses, run on a simulated trading app built in oTree. Five one-minute trading periods, a 10,000 experimental-pound endowment, a 2% fee on each trade after the initial allocation. Arms: control (1,768), flashing prices (1,831), push notifications (1,859), trader leaderboard (1,783), points and prize draw (1,899). URL: https://www.fca.org.uk/publication/research-notes/research-note-digital-engagement-practices-trading-apps-experiment.pdf
- Trading frequency (control averaged 13.6 trades): push notifications +1.5 trades (+11%) and points-and-prize-draw +1.6 (+12%), both significant. Flashing prices and the leaderboard were not significant.
- Amount left uninvested (control 26.2%): push notifications left 2.8 points more cash uninvested, which the paper reads as more engagement, not better investing.
- Returns: no arm significantly changed trading earnings. Each extra trade cut returns by about 0.1 percentage points. Flashing prices cut views of key information by about 10%.
- Subgroups: low-literacy participants traded more under flashing prices and the leaderboard. Ages 18-34 ended with riskier portfolios under every arm except flashing prices.
- Limits: a simulated five-minute game with a 2% fee, so it shows how features change behaviour, not how they change real-life returns.

### 1d. Observational app data (FCA Occasional Paper 66)

- Across consumer data from several platforms (linked to credit files), users of high "digital engagement practice" (DEP) apps had large losses 4.8 percentage points more often than low-DEP users, after controlling for demographics. Their returns were significantly worse, and they traded more often. URL: https://www.fca.org.uk/publications/occasional-papers/66-behavioural-data-analysis-digital-engagement-practices-investment-outcomes
- The FCA itself says this is an association and that several other channels could explain it.

### 1e. Friction, reminders and cost disclosure

- Reminder nudge (De Paola, Gioia and Piluso, IZA DP 10983, 2017): 193 students in an Italian trading course, randomised 96 treated vs 97 control. A compliance-check email reminding them that behavioural biases hurt returns raised portfolio returns by about 1.8 percentage points (significant at 5-10%). The effect was concentrated in risk-averse students. Trading frequency was not affected (+3.9 trades, SE 3.9). Effects were measured only right after the email. URL: https://docs.iza.org/dp10983.pdf
- Costs and trading volume (Chen and Lin, Taiwan, reported by Chicago Booth Review): in April 2017 Taiwan halved its day-trading tax from 0.3% to 0.15%. Day-trading volume in about 14,000 accounts rose about 30%. Smaller accounts raised trading about 45%. Average portfolio returns fell by about 0.8%, against an expected rise. Round-number orders also increased. URL: https://www.chicagobooth.edu/review/high-price-cheaper-stock-trades (working paper dated November 2025, title as given on that page: "The Economic Consequences of Lower Retail Trading Costs")
- Costs as the main drain (Barber, Lee, Liu and Odean, Review of Financial Studies 2009): Taiwan Stock Exchange data for 1995-1999, about 3.9m individual investors. Individuals underperformed by 3.8 percentage points a year; transaction costs (commissions plus taxes) account for 66% of individual losses. URL: https://faculty.haas.berkeley.edu/odean/papers current versions/justhowmuchdoindividualinvestorslose_rfs_2009.pdf
- Cost cuts and outages (Eaton et al., Journal of Financial Economics 146, 2022): outages at Robinhood cut retail buying in high-attention stocks and improved liquidity and volatility; the authors connect this to inexperienced herding. Sample details were not readable. URL: https://papers.ssrn.com/abstract=3776874 (fetch blocked; metadata only)
- Brazil day trading (Chague, De-Losso and Giovannetti, "Day Trading for a Living?" 2019): of traders who began day trading in Brazil's equity futures market in 2013-2015 and lasted at least 300 days, 97% lost money. Only 0.4% earned more than a bank teller (about US$54 a day). The authors found no evidence of learning. URL: https://econpapers.repec.org/RePEc:spa:wpaper:2019wpecon47

### 1f. Cross-cutting evidence on leverage and product design

- ESMA (press release 27 March 2018): national regulators found "74-89% of retail accounts typically lose money" on CFDs. ESMA cut leverage to 30:1 for major FX pairs, 5:1 for individual equities and 2:1 for crypto. URL: https://www.esma.europa.eu/node/84933
- Audit of 14 UK CFD apps (Andrade et al., Cambridge, Nov-Dec 2023 capture): stated loss rates in risk warnings ranged from 65.3% to 89.0%. Of 57 warnings, 18 (31.6%) did not meet FCA standards. Only 5 of 14 apps showed warnings in the main tabs. 8 of 14 sent push notifications; 96.1% of emails contained engagement marketing. Demo education described demo accounts as a way to build confidence before real money. URL (text readable only in part): https://www.cambridge.org/core/product/07BB4E4CC011413D8A41458F9ED32928/core-reader

## 2. Evidence quality

| Claim | Source type | Strength | Note |
|---|---|---|---|
| Attention lists drive herding and later losses | Robintrack observational, RD design | Moderate-strong | Large sample, but app-level, no per-user identification |
| Push notifications and points raise trade count | Simulated RCT, n=9,140 | Moderate | Short horizon, fake money, 2% fee |
| App DEP users lose more | Large observational, FCA | Moderate | Association only, FCA says so |
| Reminders of bias raise returns | Field RCT, n=193 students | Weak | Trading frequency not moved; not robust across samples |
| Costs drive losses; cost cuts raise volume | Full-population Taiwan data; Taiwan tax RCT-like event | Strong on costs | Event study, not randomised |
| Brazil day traders lose | Full population of persistent traders | Strong | Different market (futures) |
| Cooling-off periods reduce overtrading | Not found in usable form | None | Searches returned no field evidence |
| Default friction (defaults, delays) reduces trading | Not verified | None | Madrian and Shea 401(k) work was not fetched; do not cite numbers |

Overall: the best evidence says that attention cues (top lists, scores, notifications, rewards) raise trading, and that trading raises losses through costs and herding. It does not yet say that any specific cooling-off or confirmation step improves outcomes for retail traders.

## 3. Concrete ideas for Viko

Each idea needs the lab test before shipping (per CLAUDE.md, a change must hold on both halves of the data and across costs). Where the change only affects presentation, the test is a trade-count and outcome comparison on the replay, not a rule change.

### Idea 1: Score-free default view (remove the attention list)
- What: on the trade-idea list, show only the approved slice (testedEdge()) by default. Untested high-score setups move to a "Research only" tab with a grey "not tested" label and no sorting by score.
- Why: Barber et al. link attention lists to buying and reversals. Viko's score ranking is the same kind of cue, and the owner's losses came from high-score untested setups.
- Risk: fewer ideas shown; the owner may feel blind. Must not break the verdict-consistency rule.
- Test: replay the last 2 years. Count manual entries the owner would have made under each view, and their R, split by the two halves of the data.

### Idea 2: Cost and expected-R line on the order ticket
- What: before any order, show round-trip costs in KES and as a share of the expected gain, plus the R at stop. Show "expected after costs" as a range from the lab, not a point guess.
- Why: Taiwan data show costs took 66% of individual losses; a cut in cost raised volume and lowered net returns. Making cost visible is the cheapest friction available.
- Risk: may reduce good trades too; numbers must come from costs.ts, never estimated.
- Test: paper mode A/B for 4 weeks (owner's choice of arms); track orders cancelled after the line appears and net R per order.

### Idea 3: Manual-trade cooling-off on untested setups
- What: any manual entry outside testedEdge() waits 12 hours (or until next daily close) and needs a typed reason. Approved-slice trades are unaffected.
- Why: consistent with the impulse-control logic in the FCA and SEC work. Evidence for cooling-off specifically is thin (section 2), so treat it as a hypothesis.
- Risk: the owner may route around it. Could stall real opportunities. Must not loosen daily limits; this is a proposal only.
- Test: paper-mode experiment with a holdout (owner-approved), measuring number of untested entries and their net R.

### Idea 4: No celebration, no streaks, no leaderboard, no push for untested setups
- What: an explicit product rule: no confetti, badges, streaks, leaderboards or "trade count" achievements; push only for approved-slice ideas and for stops hit; a daily digest replaces intraday alerts.
- Why: the FCA experiment found push notifications and points each raised trade count by about 11-12% with no return gain. The Massachusetts order cited confetti and emoji pushes.
- Risk: lower engagement; the owner may miss time-sensitive moves. Keep stop-hit alerts.
- Test: count notifications sent versus manual entries before and after; confirm there are no reward mechanics in the codebase (audit once, then ratchet).

### Idea 5: Weekly "rules vs. my trades" card
- What: each Sunday, show the owner's manual trades split into "in approved slice" and "outside", with net R for each, using the same costs. No judgement words; just the two numbers and counts.
- Why: the De Paola study found a reminder about biases raised returns by about 1.8 points, concentrated among risk-averse people. It did not change trade count. Showing the owner's own split is a personal, data-based reminder rather than a generic one.
- Risk: small sample; the owner may read a short run as proof. Show n with every figure.
- Test: compare owner's outside-slice trade count in the 4 weeks before and after. Treat as descriptive, not causal.

### Idea 6: Paper mode that looks like a broker, not a game
- What: paper mode uses the same costs, the same stops and the same daily limits as real money, and carries no wins/losses celebration or streak counter. Every paper trade shows the same R and cost lines as live.
- Why: the owner's paper account lost money through manual over-trading. A paper account that feels like a game invites the same behaviour the FCA and Cambridge audit describe (demo accounts used as confidence-building, losses blamed on discipline).
- Risk: less fun; that is the point.
- Test: lab check that paper and backtest use identical costs.

### Idea 7: One-approval-a-day budget shown on screen
- What: show "Approvals used today: 1 of 1" (or the owner's chosen number) on the scanner. When the budget is spent, untested ideas are hidden, not just discouraged.
- Why: links to the owner's goal of about one approval a day; a visible budget is a commitment device the lab can test (does reaching the budget reduce outside-slice entries?).
- Risk: a hard cap can block a good trade. Keep it advisory for the owner's own paper account and propose any real-money cap to the owner rather than setting it.
- Test: count of outside-slice entries on days where the budget ran out vs not.

## 4. Sources

1. Barber, Huang, Odean, Schwarz, "Attention-Induced Trading and Returns: Evidence from Robinhood Users," Journal of Finance 77(6), 2022. https://profiles.wustl.edu/en/publications/attention-induced-trading-and-returns-evidence-from-robinhood-use/ ; working paper https://iimb.ac.in/sites/default/files/inline-files/attention-induced-trading.pdf
2. Eaton, Green, Roseman, Wu, "Retail Trader Sophistication and Stock Market Quality: Evidence from Brokerage Outages," JFE 146(2), 2022. https://papers.ssrn.com/abstract=3776874 (metadata only; fetch blocked)
3. SEC, Tierney remarks to IAC, June 2023 (file dated 062223). https://www.sec.gov/files/spotlight/iac/tierney-presentation-iac062223pdf.pdf
4. CNBC, Robinhood removes confetti, 31 March 2021. https://www.cnbc.com/2021/03/31/robinhood-gets-rid-of-confetti-feature-amid-scrutiny-over-gamification.html
5. Massachusetts consent order coverage (Venable, "Game Over"). https://velaw.com/insights/game-over-robinhood-pays-7-5-million-to-resolve-gamification-securities-violations
6. Bloomberg Law / Bloomberg, Robinhood $45m SEC settlement, 13 January 2025. https://www.bloomberg.com/news/articles/2025-01-13/robinhood-to-pay-45-million-to-settle-sec-claims
7. FCA, "Gaming trading: how trading apps could be engaging consumers for the worse." https://www.fca.org.uk/publications/research-articles/gaming-trading-how-trading-apps-could-be-engaging-consumers-worse
8. FCA Research Note, "Digital engagement practices: a trading apps experiment." https://www.fca.org.uk/publication/research-notes/research-note-digital-engagement-practices-trading-apps-experiment.pdf
9. FCA Occasional Paper 66, "Behavioural data analysis of digital engagement practices and investment outcomes." https://www.fca.org.uk/publications/occasional-papers/66-behavioural-data-analysis-digital-engagement-practices-investment-outcomes
10. De Paola, Gioia, Piluso, "Does reminding of behavioural biases increase returns?" IZA DP 10983, 2017. https://docs.iza.org/dp10983.pdf
11. Chicago Booth Review, "The High Price of Cheaper Stock Trades" (Chen and Lin, Taiwan tax cut). https://www.chicagobooth.edu/review/high-price-cheaper-stock-trades
12. Barber, Lee, Liu, Odean, "Just How Much Do Individual Investors Lose by Trading?" RFS 22(2), 2009. https://faculty.haas.berkeley.edu/odean/papers current versions/justhowmuchdoindividualinvestorslose_rfs_2009.pdf
13. Chague, De-Losso, Giovannetti, "Day Trading for a Living?" 2019 (SSRN 3423101). https://econpapers.repec.org/RePEc:spa:wpaper:2019wpecon47
14. ESMA press release on CFD and binary option measures, 27 March 2018. https://www.esma.europa.eu/node/84933
15. Andrade et al., "Trading is a losing game: an audit of deceptive choice architecture in demo mode CFD trading apps," Cambridge, 2024. https://www.cambridge.org/core/product/07BB4E4CC011413D8A41458F9ED32928/core-reader

## 5. Gaps

- Reddit (old.reddit.com) and YouTube were not searched; no user-side evidence on how traders describe the app features.
- The SEC digital engagement practices staff report (2023) was not located in full; only the IAC slides were read.
- The full FCA research note PDF and FCA Occasional Paper 66 PDF were read only through the summary page, so sample sizes and robustness checks are not verified.
- Madrian and Shea (401(k) defaults) and Choi et al. (default effects) pages were not readable; default-effect numbers are not cited here.
- No Kenya-specific evidence (regulator, CBK/CMA rules, local app data) was found in this pass.
- The Eaton et al. and Barber et al. full texts were not readable for sample periods; the Chen and Lin working paper was reached only through the Chicago Booth summary.
