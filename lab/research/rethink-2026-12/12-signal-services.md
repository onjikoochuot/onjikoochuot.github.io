# 12. Trading signal services and apps: what the evidence says, and what Viko can use

Scope: Telegram and Discord signal groups, forex and gold signal sellers, MyFXBook-linked "verified" accounts, and AI-signal apps (Tickeron, Trade Ideas Holly, Danelfin). Research only. No code or repo files were touched.

Search note: the WebSearch budget ran out after about 30 searches, so the planned Barber et al. (Taiwan day traders) and ESMA "finfluencer" searches were not run. The Brazilian day-trader paper (Chague et al.) was fetched but blocked by a bot check, so no figures from it are used here.

## 1. Findings

### 1a. Pump-and-dump groups (the most-documented harm)
- Xu and Livshits traced more than 300 Telegram channels and 412 pump events between June 2018 and February 2019. About 100 organised channels ran roughly two pumps a day. Admins earned an average insider return of about 18% per event. Source: https://arxiv.org/pdf/1811.10109
- Abnormal price moves began before the public announcement, strongest about one hour ahead. Peaks came within minutes, sometimes within tens of seconds, and prices often fell back to or below the pre-pump level. Admins typically posted a review within half an hour that showed only the start and peak prices. Same source.
- The illiquid exchanges (Cryptopia, Yobit) showed much larger moves than Binance, where order-book walls damped them. Same source.
- Relevance to Viko: this is crypto-era and thin-exchange data, so it does not transfer directly to forex or gold. The mechanics (pre-announcement drift, instant peak, post-hoc review) are still the pattern to recognise in any "alert" product.

### 1b. Signal-group performance, as independently recorded
- DayTrading.com (a trading-education publisher) logged 112 alerts from seven Discord and Telegram communities over four weeks and executed each one exactly as posted. Reported figures: 68% of signals came after the first price expansion; 74% had no stop at entry; 61% had targets changed or removed later; 9% of losing trades were deleted; 100% of winners were highlighted. The full log gave a 46% raw win rate, against about 62% visible to members once losses were left out. Urgency-framed alerts averaged -0.42R, against +0.07R for calm alerts. Source (press release, January 20 2026): https://pressat.co.uk/releases/daytradingcom-investigation-identifies-systemic-risk-practices-in-trading-signals-groups-92cef664dd4b7fb9b68637d1c283d6cb/
- Caveat: 112 alerts is a small sample, and the publisher sells trading education, so it has its own interests. Treat the direction as credible and the exact numbers as indicative.

### 1c. Ways verified-looking track records are faked
- Babypips' guide lists the tricks: a demo account labelled as real, several demo accounts run in opposite directions, screenshots in place of the live page, a custom start date that hides earlier results, broker-deleted history, and access given through a shared investor password. Source: https://forums.babypips.com/t/a-guide-to-using-and-recognising-myfxbook-accounts/52656
- A separate article says MT4 and MT5 histories can be edited at the broker's database, through server plug-ins that show delayed fills at better prices, or through a fake server altogether. Source: https://forex.in.rs/trades-in-mt5-or-mt4-can-be-manipulated
- ForexPeaceArmy lists a split-trade trick: one trade is split into 100 micro-lot closes, so a single trade shows up as a 100% win rate with many pips. It also lists hidden balance, equity and lot sizes (which hides martingale sizing), and a mismatch between "Gain" and "Absolute Gain". Source: https://www.forexpeacearmy.com/forex-books/202/common-forex-signal-scams and https://www.forexpeacearmy.com/forex-books/205/fake-myfxbook-accounts-scam
- Practical lesson: a Myfxbook badge proves less than it looks like. What matters is whether the live account, the signal feed and the logged signals are the same thing.

### 1d. Regulators
- The UK FCA's warning on "@Forex Signals" (a Telegram group, dated 16 December 2025) says the firm is not authorised and tells people to avoid dealing with it. Source: https://www.fca.org.uk/news/warnings/forex-signals . The FCA has issued a long run of similar warnings naming Telegram and WhatsApp signal groups (the index is at https://www.fca.org.uk/news/warnings/forexsignals208 ).
- Kenya: the Capital Markets Authority flagged 15 unlicensed entities on 11 September 2026. Source: https://www.standardmedia.co.ke/counties/article/2001557631/markets-regulator-flags-15-firms-in-kenya-investment-scam-crackdown . In October 2026 it listed red flags, including a promise of 30% a month with no risk, urgent "send money now" messages, payment in crypto, and celebrity or "secret method" promotion. Source: https://www.kenyans.co.ke/news/127625-cma-reveals-five-tricks-fake-investment-companies-use-scam-kenyans
- US SEC, 29 September 2026 (allegations only, unproven): a complaint against Cryptoaiml says a platform sold "AI-generated trading signals" with a claimed 98% accuracy rate. It alleges the dashboards showed invented profits, that about $12.5 million was taken from more than 300 US investors, that people were impersonated at real firms, and that withdrawals were blocked until victims paid "unlock" fees. Source: https://www.investmentnews.com/regulation-legal-compliance/fake-signals-frozen-accounts-sec-sues-crypto-ai-platform-over-125m/268436 . A second complaint (TSAI Pro) concerns rented AI bots that did not exist. Source: https://www.dlapiper.com/en/insights/publications/2026/10/three-new-sec-cases-show-continued-scrutiny-of-ai-washing-claims
- Kenya's own DCI has warned about forex and crypto schemes tied to lifestyle marketing. Source: https://allafrica.com/stories/202609280518.html

### 1e. Academic evidence on paid picks
- Metrick studied 153 investment newsletters. He found no significant evidence of superior stock-picking, and buying past winners earned no positive abnormal return. The paper is a 1999 Journal of Finance article. Source: https://ideas.repec.org/p/nbr/nberwo/6648.html

### 1f. AI-signal products
- Tickeron advertises backtested pattern accuracy of 85 to 92% and annualised returns for specific robots. A review notes these come from backtesting and simulation, not audited live accounts, and that the publisher's claim of "audited track records" names no auditor. Pricing runs from about $5 to $250 a month. Source: https://daytradingtoolkit.com/reviews/tickeron-review (this review earns commissions from a competitor, Trade Ideas).
- Trade Ideas' Holly backtests 60-plus strategies every night and tunes each one's parameters until the backtest looks best, then picks the ones with the "highest statistical chance" for the next day. That is in-sample optimisation with no stated out-of-sample test. The guide I read gave no win rate. Source: https://www.trade-ideas.com/hollyguide/print.html
- Danelfin reports its own 2017 to 2023 backtest: 191% against 118% for the S&P 500. It is self-reported. A money.com test of AI stock tools finds mixed results, and an expert quoted there says the tools will be judged in a bear market. Sources: https://danelfin.com/ai-stock-forecast-accuracy and https://money.com/ai-for-picking-stocks-beat-market

### 1g. Marketing data presented as signal performance
- Flexe.io reports win rates of 38% to 67% and 60% to 70%, but names no analyst, gives no sample sizes, does not say whether losses or deleted posts are counted, and sells traffic to signal groups. Source: https://flexe.io/blog/telegram-free-crypto-signals-performance-data/

## 2. Evidence quality

| Source | Type | Sample | Strength |
|---|---|---|---|
| Xu and Livshits (arXiv) | Academic, on-chain data | 412 events, 2018-19 | Strong for pump mechanics; weak for forex or gold |
| Metrick (1999) | Peer-reviewed, transaction data | 153 newsletters | Strong for "no evidence of skill"; old market |
| DayTrading.com | Publisher investigation | 112 alerts, 4 weeks | Moderate direction, weak precision, self-interested |
| FCA, CMA, SEC | Regulator warnings or complaints | Cases | Strong on red flags; SEC items are unproven allegations |
| Babypips, ForexPeaceArmy, forex.in.rs | Community guides | None | Useful checklists; no measured frequencies |
| Tickeron, Holly, Danelfin, Flexe | Vendor claims | Not disclosed | Essentially none; treat as marketing |

Gap: I could not find an independent, out-of-sample audit of any Telegram or forex signal group's full alert log. Any Viko decision should not lean on a "signal provider is good" claim.

## 3. Concrete ideas for Viko

Each idea that changes a trading rule must go through the lab first (both time halves, at least 100 trades each, t of at least 2, realistic costs). Ideas A, B and E change the app, not the rule.

### Idea A: Append-only signal ledger, published including skipped setups
- How it works: every setup the engine evaluates is written with a server timestamp, the entry, stop and target, and the decision (approved, skipped, and why). Nothing is ever edited or deleted. Each day's ledger is hashed and the hash is stored outside the app, so a later change is detectable.
- Benefit: it removes the failure modes in 1b (deleted losers, hidden skips, edited targets) and gives the owner a true picture. It also makes the "one approval a day" claim checkable.
- Risks: the raw record may look worse than the headline; that is the point, so show raw and approved figures side by side.
- How to test: reconcile the ledger against the lab's 975 trades. Any mismatch is a bug. Check that the count of skipped setups matches the rule logs.

### Idea B: Lock the plan at alert time
- How it works: when an approval is sent, stop and target are hashed with the timestamp. Any later change to them (on the app, in paper or in a broker order) is flagged in the trade history.
- Benefit: directly targets the "targets moved after the alert" failure (61% in 1b).
- Risks: the owner may want to adjust a live plan. Route any change through the existing confirmation dialog and log it as a change, not a silent edit.
- How to test: in paper mode, count plan changes per trade and compare outcomes for changed vs unchanged plans. Changed plans should be rare, and the app should show each one.

### Idea C: Late-entry (chase) check on alerts
- How it works: record the price move from the signal bar's close to the moment the alert is sent. If it is more than a set multiple of ATR, the alert is marked "late" and is either hidden or shown with a warning. This is in the spirit of the "after first expansion" finding in 1b (68%) and the instant peaks in 1a.
- Benefit: avoids buying into a move that has already happened, which is where signal products lose most.
- Risks: it can cut frequency. The owner's rule is that a filter halving trade count must add clearly more edge.
- How to test: lab only. Replay with entry delays of 0, 1 and 2 bars and compare net R on both time halves. Keep it only if it helps after costs on both halves.

### Idea D: Pump-risk exclusion or warning
- How it works: flag any instrument whose volume has spiked far above its norm while price has moved sharply, a pattern that the pump literature (1a) associates with coordinated buying. Show a warning, or exclude it from approvals.
- Benefit: keeps the engine away from the thin, pump-prone names that cause the worst fills.
- Risks: it may catch real breakouts. Viko's daily wave-3 rule would be the thing being filtered, so the test is whether it adds edge.
- How to test: lab. Count the trades removed and report net R before and after. Run the Monte Carlo audit in `lab/audit.py`.

### Idea E: Every claim shown with its sample size and cost
- How it works: each performance figure in the app (win rate, R, drawdown) carries its trade count, date range, the cost model used, and the newest-30% figure next to the full-period figure. No "accuracy" number is shown without a sample size.
- Benefit: avoids the Tickeron/Holly/Flexe pattern of big headline numbers with no sample or out-of-sample test.
- Risks: a detailed page is harder for a phone user. Show one line on the approval and link to the detail.
- How to test: confirm each figure against lab output. Check that the page never shows a win rate without N.

Trap list for Viko (do not copy):
- Urgency copy ("act now", countdowns, "last chance"). The urgency finding in 1b is the clearest warning sign.
- Screenshot-only proof of results. Keep the ledger as the source.
- Selling signals to others. The evidence in 1e and the regulator notes in 1d suggest that a signal feed is hard to justify and carries licensing risk. If Viko ever sends signals to other people, check with a Kenyan lawyer and the CMA first.
- Promising returns. The CMA's "30% a month with no risk" example is the kind of claim Viko must never make in its own marketing.

## 4. Sources
- https://arxiv.org/pdf/1811.10109 (Xu and Livshits, Telegram pump-and-dump study)
- https://pressat.co.uk/releases/daytradingcom-investigation-identifies-systemic-risk-practices-in-trading-signals-groups-92cef664dd4b7fb9b68637d1c283d6cb/ (DayTrading.com investigation)
- https://forums.babypips.com/t/a-guide-to-using-and-recognising-myfxbook-accounts/52656
- https://www.forexpeacearmy.com/forex-books/202/common-forex-signal-scams
- https://www.forexpeacearmy.com/forex-books/205/fake-myfxbook-accounts-scam
- https://forex.in.rs/trades-in-mt5-or-mt4-can-be-manipulated
- https://www.fca.org.uk/news/warnings/forex-signals
- https://www.standardmedia.co.ke/counties/article/2001557631/markets-regulator-flags-15-firms-in-kenya-investment-scam-crackdown
- https://www.kenyans.co.ke/news/127625-cma-reveals-five-tricks-fake-investment-companies-use-scam-kenyans
- https://www.investmentnews.com/regulation-legal-compliance/fake-signals-frozen-accounts-sec-sues-crypto-ai-platform-over-125m/268436
- https://www.dlapiper.com/en/insights/publications/2026/10/three-new-sec-cases-show-continued-scrutiny-of-ai-washing-claims
- https://allafrica.com/stories/202609280518.html
- https://ideas.repec.org/p/nbr/nberwo/6648.html (Metrick)
- https://daytradingtoolkit.com/reviews/tickeron-review
- https://www.trade-ideas.com/hollyguide/print.html
- https://danelfin.com/ai-stock-forecast-accuracy
- https://money.com/ai-for-picking-stocks-beat-market
- https://flexe.io/blog/telegram-free-crypto-signals-performance-data/
