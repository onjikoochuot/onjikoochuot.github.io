# Can a discretionary FX/gold trader learn his way to profit? Evidence and a practice-mode design for Viko

Date: 2026-12-14. Research only; no repo files touched. Tags: VERIFIED = number read in a fetched abstract or paper text this session. UNVERIFIED = from memory or a search snippet only. Quotes are kept under 15 words.

## (a) Verified findings

### 1. Do traders learn, or do the bad ones just leave?

**Seru, Shumway, Stoffman, "Learning by Trading" (RFS 2010).** About nine years of investor records. They find two kinds of learning. Some investors really get better with experience. Others quit after discovering they are poor. The second kind accounts for a large share of the apparent learning. They conclude earlier work overstates how fast investors improve because it ignores attrition. (VERIFIED from the abstract, IDEAS page.) Also in the paper: the disposition effect shrinks with experience. I did not read the numbers (UNVERIFIED).

**Barber, Lee, Liu, Odean, "Learning, fast or slow" (Review of Asset Pricing Studies 2020).** Taiwan day traders. Unprofitable traders are more likely to quit. Day traders as a group lose money. Most volume comes from people with a record of losses. Nearly all are likely to lose in future. The authors say this fits overconfidence and biased learning better than rational learning. (VERIFIED, abstract.) From the working paper text (VERIFIED, fetched PDF summary):
- Over 75% of day traders quit within two years. Survival at 1, 2 and 3 years is 44%, 24% and 15%.
- Aggregate net loss is about 24 basis points per day, after costs. About 7 bps per day of loss is before costs.
- Only about 5% of day traders are consistently profitable. Unprofitable traders generate 72% of day-trading volume.
- Among traders with 50+ days, a loser has a 95.3% chance of trading again in the next 12 months, against 96.4% for a winner. Many losers carry on despite heavy losses.
- Improvement with experience shows up only among traders who were already profitable. The paper does not show the average trader improving.

**Barber, Lee, Liu, Odean, "Do day traders rationally learn about their ability?" / skill paper.** About 15% of day traders earn positive abnormal returns net of fees in a year. Fewer than 1% (about 1,000 of 360,000) reliably do so in the following year. Top-500 traders by prior-year result earned about 28 bps per day net the next year, bottom traders lost about 34 bps. Spread more than 60 bps per day. (VERIFIED from the Haas PDF.) This means skill exists and is persistent, but it is rare. It is also not clear whether it was learned or already present.

**Nicolosi, Peng, Zhu (J. Financial Markets 2009).** Investors with more stock-selection ability trade more. Experience (number of purchases, variety of stocks) improves performance. The amount of learning differs a lot between individuals. (VERIFIED, abstract.) Note it is a US brokerage sample of stock investors, not day traders in FX.

**Linnainmaa, "Why do (some) households trade so much?" (RFS 2011).** Finnish data. A structural model says investors may trade partly to learn about their own ability, even when pessimistic. Realised returns understate true ability, so learning from raw results is slow and noisy. (VERIFIED, abstract.) The practical point for Viko: one has to trade many times before the results say anything, and that is exactly why a capped account is the right size of experiment.

**Chague, De-Losso, Giovannetti, "Day trading for a living?" (Brazil, 2020).** Everyone who began day-trading Brazilian equity index futures in 2013-2015 and persisted at least 300 days. 97% lost money. Only 0.4% earned more than a bank teller (US$54 per day). The best earned US$310 per day, with a daily standard deviation of US$2,560. The authors found no evidence that these traders learned from trading. (VERIFIED, via the IDEAS abstract summary.) Caveat: these are survivors of 300 days, so the lack of learning is not caused by early quitting. This is harsher than Taiwan.

**Feng and Seasholes (2005).** Sophistication and experience remove the reluctance to realise losses, and cut the propensity to realise gains by 37%. Bias reduces, it does not vanish. (VERIFIED, abstract.) This is the best evidence that experience fixes at least one known bias.

**Retail leveraged products.** ESMA reports that 74-89% of retail CFD accounts lose money, and capped leverage at 30:1 for major FX pairs and 20:1 for gold. (VERIFIED, ESMA page summary; the loss range comes from national regulators' analyses.) Kenya is outside this regime, so a Kenyan broker may offer far higher leverage (UNVERIFIED).

**Simulator-to-live.** A 2024 study (Taylor & Francis, Behavioral Finance journal; IDEAS record, authors not captured) of trading-simulator users: users who trade more, take more risk, or have the best stock-level results are more likely to open real accounts. Once real, they trade more and significantly underperform. The authors warn that without education and accurate performance evaluation, simulator users may wrongly conclude they have skill. (VERIFIED, abstract.)

**Physiology.** Coates and Herbert (PNAS 2008, London trading floor): a trader's morning testosterone predicted that day's profit; cortisol rose with the variance of results and market volatility. (VERIFIED, abstract.) This is the evidence that real money changes the body, and thus that paper results do not transfer cleanly. Sample is male City traders (small); I did not check the n.

### 2. Practice and expertise

**Macnamara, Hambrick, Oswald (2014 meta-analysis).** Deliberate practice explained 26% of variance in games, 21% in music, 18% in sports, 4% in education and under 1% in professions. The authors call it "important, but not as important as has been argued." (VERIFIED, PubMed summary.)

**Ericsson and Harwell (2019) reply.** The 1993 definition is narrower than what Macnamara counted: individualised practice designed by a teacher, with a goal the trainee can represent, immediate feedback on each attempt, and repeated revised attempts. On the filtered studies practice explains about 29% of variance, about 61% after measurement-error correction. (VERIFIED from the Frontiers paper text.) The two camps disagree about the size, but both agree that unstructured experience does not equal deliberate practice. Both measured practice hours, not outcomes in noisy-reward markets. Neither covers trading.

**Kahneman and Klein (2009), "Conditions for intuitive expertise."** Whether an intuition is trustworthy depends on two things: how regular and predictable the environment is, and how much chance the person has had to learn those regularities with feedback. Feeling confident is not evidence of being right. (VERIFIED from the PubMed abstract summary.) The full text (not read) names stock-picking and long-term political forecasting as low-validity environments; I recall this strongly but it is UNVERIFIED here.

### 3. Tools with evidence

- **Checklists / pre-commitment.** Implementation intentions ("if X then I do Y") have a medium-to-large effect on goal attainment in Gollwitzer and Sheeran (2006), commonly cited as d of about 0.65 across 94 studies. UNVERIFIED: I could not open the abstract. Evidence is for behaviour change generally, not trading. The surgical-checklist trial (Haynes et al., NEJM 2009) is the usual citation for checklists; I could not open it (UNVERIFIED).
- **Journaling / post-trade review:** I found no controlled trading study. Treat as plausible, not proven. Its value is that it produces the data (see 4) that makes any learning measurable.
- **Bar replay / backtest practice:** no peer-reviewed trading-specific evidence found. Mechanically it gives fast, cheap feedback, which is what Kahneman and Klein say learning needs, but only if the price series is real and the answer cannot be peeked at.
- **Paper vs live:** see the simulator study and Coates and Herbert above. Behaviour and results change with real money.

## (b) Can trading skill be learned? Honest verdict

1. **Some people are profitable, and they persist.** Under 1% of Taiwanese day traders each year, about 3% when "predictably profitable" is defined more loosely, and 0.4% of Brazilian persistent futures day traders cleared a modest wage. These are small but real tails.
2. **Evidence that experience alone makes the average trader better is weak.** Chague finds none in 300+ day survivors. Barber et al. find improvement only in already-profitable traders. Seru et al. find real learning, but part of the headline is just the losers leaving. Nicolosi et al. find some learning, heterogeneous, among stock investors.
3. **What does improve is behaviour:** the disposition effect shrinks with experience (Feng and Seasholes, Seru et al.). This is a modest, specific gain, not a path to profit.
4. **Short-term FX and gold trading is a poor environment for intuition.** Outcomes are noisy, costs are a fixed drag, the sample needed to tell skill from luck is large (Linnainmaa: realised returns understate ability; Brazil: daily s.d. of US$2,560 against a best mean of US$310). Feedback is fast but low in validity: a good decision loses often, a bad decision wins often. By Kahneman and Klein's test, intuition is unlikely to be trainable here, apart from narrow things such as execution discipline and risk control. I treat this as inference, not a finding; no paper tests FX specifically.
5. **Where learning is plausible:** process skills (sizing, stop discipline, not trading when tired, not revenge-trading, cost awareness) have fast, valid feedback. Edge itself (predicting direction) does not. The honest prior for the owner is that the chance of being a net-profitable discretionary trader after costs is in the low single-digit percent, and that most of that selection is not trainable by hours alone. Viko's own rules-based result (+0.23R on daily stocks) is a better-evidenced path than discretionary short-term FX; the practice mode should say so.
6. **The danger is the mis-lesson.** Simulator users who get lucky move to real money and underperform. Small samples feel like skill. A good practice mode must stop that, not encourage activity.

## (b2) Owner focus: frequent withdrawals (hours, daily, weekly)

**Evidence (VERIFIED abstracts).** Thaler and Johnson (1990): after a gain people take more risk (house-money effect); after a loss they are drawn to options that offer a chance to break even. Camerer et al. (1997, NYC cabdrivers): drivers, mostly the inexperienced, appeared to set a loose daily income target and stop once they hit it, so they worked fewer hours on good days. Feng and Seasholes (above) show the disposition effect (selling winners early, holding losers) falls with experience. Barber et al. show losing traders trade the most (above).

**Inference (no trading paper tested withdrawals directly; UNVERIFIED as applied to FX):** a daily or weekly withdrawal goal turns a noisy edge into a deadline. Expected pattern: (1) cutting winners early to lock a green day, which shrinks average R while keeping stops, a payoff destroyer; (2) overtrading or upsizing on a red day to reach the target (break-even effect), and stopping or loosening discipline after a green day (house money, income target); (3) withdrawing profits shrinks the account, so the same dollar target needs more risk later; (4) a rules-based +0.2R edge pays in lumps. Daily payouts need a large positive-edge sample that the owner will not have, so the target gets met by variance or by risk.

**Practice-mode handling (proposals, to be lab-tested):**
- Never show a daily or weekly money target. Targets are set on process (adherence, rule breaks), not on P&L.
- Lock withdrawals to a schedule after a cooling period: monthly, only after a gate (stage 3 above) and only from realised profit above a high-water mark; hours/daily withdrawals are disabled by default and need the owner's explicit Confirm each time. The app proposes, never loosens limits itself.
- Track "pre-withdrawal behaviour": trade count, size and hold time in the 48 hours before a planned withdrawal compared with other days; flag shrinking average winner R (early exits) and increasing size after a red day.
- Daily loss limit stays; add a daily green lock-in rule only if the lab shows it does not hurt R (default: no).
- Show the arithmetic once, computed in code: what daily income the observed expectancy and trade count imply, with its confidence interval, so the target is compared with evidence.

## (c) Practice-mode design spec for Viko

Principle: practice mode exists to measure whether there is an edge and to train process, with an honest stop rule. It is not a game that rewards activity. Everything computed by code (per CLAUDE.md), net of costs from `costs.ts` (spread, slippage, swap).

### Before each trade (pre-commitment, 60 seconds)
- Mandatory form, cannot place the order without: setup name (from a fixed list), direction, entry, stop, target, risk in % of account (hard cap, default 0.5%), planned reason in one sentence, confidence 1-5 (for calibration), and a checklist (trend timeframe checked, news calendar checked, spread acceptable, risk within cap, not after 2 losses in a row today).
- Stop required. No order without one; stops only move in the trade's favour (matches live rules).
- Daily loss limit and max open trades enforced exactly as live (3% day, 5 open). Breaking a rule is logged as a "rule break" event, not blocked silently.
- Show the cost of the trade up front (spread plus swap in R).

### During
- Hide running P&L in R by default; show distance to stop and target. Optional toggle, and use of the toggle is logged.
- No editing of the plan after entry other than the trailing rule; any manual close needs the Confirm component and a one-line reason (fear, target, rule, news).

### After each trade (post-trade review, 2 minutes)
- Auto-filled: result in R, max favourable and adverse excursion, whether stop or target was hit first, whether plan was followed.
- Owner adds: outcome tag from a fixed list (followed plan win/loss, rule break win/loss), emotion tag, one-line lesson.
- Key rule: grade the process separately from the outcome. A plan-followed loss is a good trade; a rule-break win is a bad trade. Show a 2x2 grid.

### Review rhythm
- Daily: 3-line summary, only rule breaks and the checklist score. No P&L headline.
- Weekly (10 minutes, fixed day): per setup, count, win rate, average R, plan-followed %, cost per trade in R, calibration (confidence 5 vs actual win rate). Pick one process fix for next week, maximum one.
- Monthly: full report with confidence intervals and the stop-rule status below.
- Scheduled replay drills: bar-replay sessions on past FX/gold data with the future hidden, same entry form, scored in R. Cheap volume, but kept in a separate "drills" ledger and never mixed into the live-decision statistics. Replay is for process practice, and results from it must not be used as evidence of edge (Chague/Barber: edge claims need real out-of-sample trades).

### Metrics (all with sample size shown)
- Expectancy in R after costs, with 95% bootstrap confidence interval. Win rate and payoff ratio shown only beside it.
- Number of trades needed: show "trades so far / trades needed to detect an edge of +0.2R at your observed variance" (computed). With a typical s.d. near 1R, 100 trades gives a standard error near 0.1R; I computed nothing here, so the lab should compute this properly (flag: do the arithmetic in code).
- Plan-adherence %, rule-break count, average hold time, trades per day (overtrading flag, since Barber et al. show losers trade the most), cost drag in R, max drawdown, longest losing streak versus what random chance predicts (Monte Carlo as in `lab/audit.py`).
- Calibration curve of confidence vs outcome. Compare against a null: a random-entry baseline with the same stops and costs, and the owner's own trades on the same days. The owner beats nothing if he does not beat random-with-costs.
- Paper vs live gap, once there is live data: same metrics side by side, with plan adherence and trade frequency, since the evidence says behaviour changes.

### Stage gates
1. Drill stage: at least 200 replay trades with plan adherence over 90%. Goal is process, no money, no edge claim.
2. Paper stage: at least 100 forward paper trades, all with pre-commitment forms. Gate to live: lower bound of the 95% interval of expectancy above 0 after costs, plan adherence over 90%, and Monte Carlo 95th-percentile drawdown at default risk under 20% (CLAUDE.md rule).
3. Live capped stage: small fixed cap he can afford to lose entirely, no top-ups. Same metrics, 100 trades before any conclusion. Risk does not rise until the live interval clears zero. A paper winner who trades more and bigger on going live is the exact pattern in the simulator study, so the app should compare trade frequency and size against paper and warn on increases.

### When to tell the owner "evidence says stop"
Wording must be neutral and evidence-based, and it is advice, not an automatic block (the owner decides; the app never raises limits itself).
- After 100 or more live-or-paper decision trades: if the upper bound of the 95% interval of expectancy is below 0 after costs, say stop (the data show he is very likely to lose).
- After 200 or more trades: if the lower bound is below 0 and the point estimate is below +0.05R, say "no evidence of edge after 200 trades; the prior says this is the usual outcome".
- Process stop (any time): plan adherence under 70% over the last 30 trades, or 3 rule-break days in 10, or loss limit hit three times in a month. Pause and review, because the loss is behaviour, not skill.
- Drawdown stop: live drawdown reaching the pre-agreed cap (set before starting, e.g. 20% of the capped account) ends the live phase until the weekly review is done.
- Trading more after losses (revenge) detected: size or frequency up by a set factor after a loss streak, flag and require a 24-hour cooldown.
- The "continue" case must be honest too: show the interval, never just the point estimate.
- Offer the alternative: when stop triggers, show the same period's result for the rules-based Viko strategy and a buy-and-hold on the same instrument, so the owner can see the better path.
All thresholds above are my proposals, not research findings. They should be tested in the lab with simulated random traders (what fraction of zero-skill traders pass each gate?) before shipping, per the CLAUDE.md evidence rule.

## (d) Gaps

- No paper found on FX or gold retail discretionary traders learning specifically, aside from an FX-trader learning study at City, University of London that I could not open (blocked page, not worked around).
- Could not verify: Gollwitzer and Sheeran effect size, Haynes checklist numbers, Kahneman and Klein's list of low-validity domains, Seru et al. numeric results, ESMA's exact current loss share for gold.
- No controlled evidence on journaling, bar replay or trading-specific deliberate practice. The design leans on general learning science plus the Kahneman and Klein conditions.
- Survivorship: all the samples are of people who opened accounts and kept trading; the owner's circumstances (Kenya, broker terms, leverage, spreads) are not in any dataset.
- The stop thresholds and trade-count figures are untested proposals; compute power and false-pass rates in the lab.
- Date and fees: studies are from 1992-2015 stock and futures markets, before commission-free trading and with different cost structures from retail FX.

## (e) Sources

- Seru, Shumway, Stoffman 2010, Learning by Trading: https://ideas.repec.org/a/oup/rfinst/v23y2010i2p705-739.html
- Barber, Lee, Liu, Odean 2020, Learning, fast or slow: https://ideas.repec.org/a/oup/rasset/v10y2020i1p61-93..html
- Same group, working paper on day trading and learning: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/day%20trading%20and%20learning%20110217.pdf
- Same group, day trading skill: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf
- Nicolosi, Peng, Zhu 2009: https://ideas.repec.org/p/ysm/wpaper/ysm439.html
- Linnainmaa 2011: https://econpapers.repec.org/RePEc:oup:rfinst:v:24:y:2011:i:5:p:1630-1666
- Chague, De-Losso, Giovannetti, Day trading for a living?: https://ideas.repec.org/p/fgv/eesptd/525.html
- Feng and Seasholes 2005: https://ideas.repec.org/a/kap/eurfin/v9y2005i3p305-351.html
- Macnamara, Hambrick, Oswald 2014: https://pubmed.ncbi.nlm.nih.gov/24986855/
- Ericsson and Harwell 2019: https://pmc.ncbi.nlm.nih.gov/articles/PMC6824411
- Kahneman and Klein 2009: https://pubmed.ncbi.nlm.nih.gov/19739881/
- Coates and Herbert 2008: https://pubmed.ncbi.nlm.nih.gov/18413617/
- Simulator users moving to real money (2024): https://ideas.repec.org/a/taf/hbhfxx/v25y2024i4p436-448.html
- ESMA CFD measures: https://www.esma.europa.eu/node/84933
- Gollwitzer and Sheeran 2006 (citation page only, abstract not read): https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes
- Thaler and Johnson 1990, house money: https://ideas.repec.org/a/inm/ormnsc/v36y1990i6p643-660.html
- Camerer, Babcock, Loewenstein, Thaler 1997, cabdrivers: https://ideas.repec.org/a/oup/qjecon/v112y1997i2p407-441..html
