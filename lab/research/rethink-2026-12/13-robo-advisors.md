# Topic 13: Robo-advisors, automated investing and what a Kenyan small investor can access

Research only. No repo files were touched. Search budget ran out after about 20 searches and roughly 15 fetches, so the Betterment and Wealthfront pricing pages (blocked) and the Kenyan app fee schedules (Hisa, Chaka, Ndovu, EasyEquities) are NOT verified here. Items marked "unverified" need a follow-up search.

## 1. Findings and sources

### 1a. What robo-advisors do
Robo-advisors sell a rules-based, mostly index-fund portfolio chosen from a risk questionnaire, then rebalance it automatically. Their selling points are low cost, diversification, and protection from the investor's own behaviour. They do not promise higher returns.

### 1b. Fees (US, Morningstar, data as of 2023-2025)
- Median robo advisory fee: 0.25% of assets a year. Traditional advisers charge about 1%. Source: Morningstar, "Are Robo-Advisors Still Worth It?" https://www.morningstar.com/personal-finance/are-robo-advisors-still-worth-it (also cites 0.25% median in 2024).
- Morningstar's 2025 report lists fees per provider. Betterment 0.25% (or $4 a month under $20,000), with Premium at 0.65% and a $100,000 balance requirement. Wealthfront 0.25%. Vanguard Digital Advisor as low as 0.20% including fund fees. Vanguard Personal Advisor Services 0.30% excluding fund fees. Fidelity Go free up to $25,000, then 0.35%. Titan's all-in cost on a $15,000 account comes to 1.87%. Source: https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/blt436d717849ef7d27/680a4c1554e9cb2bcaac7287/Robo-Advisor_2025-final.pdf
- Minimums: Morningstar counts four of 16 platforms at $50 or less, and nearly all others at $5,000 or less. Source: the Morningstar "worth it" article above.
- Cash drag: the same Morningstar PDF reports that Schwab Intelligent Portfolios hold about 13% in cash on average, against about 7% for a typical moderate allocation fund and about 3% for most target-date funds. This is a real cost that robo products often hide.

### 1c. Evidence that robo-advice helps people (Vanguard data)
- Vanguard's Personal Advisor Service study (NBER conference paper "Who Benefits from Robo-advising?", data on about 82,500 previously self-directed investors who joined in 2015-2017): https://conference.nber.org/conf_papers/f145218.pdf
  - Before joining, the index-fund share of holdings was 47%; after, 83%. International share rose from 10% to 32%.
  - The average expense ratio fell from 19 to 9 basis points.
  - Risk-adjusted performance rose (abnormal Sharpe ratio about 0.115 after versus about -0.014 before, measured before a 30 basis point advisory fee). But raw returns barely changed. Volatility fell by roughly 7%. So the gain is mostly lower risk and lower cost, not higher return.
  - Trading spiked for one or two months during the switch to the new portfolio, then login activity fell.
  - The paper also shows the report is internally inconsistent on cash and bond shares (for example, cash falls from 22% to 1% in one section and to 2% in another). Treat exact allocation numbers with caution.
- Vanguard's "value of advice" survey: https://advisors.vanguard.com/advisors-alpha/advice-that-clients-value
  - Clients perceive a human adviser as adding about 16% progress toward goals, and a robo-adviser about 5%. These are perceptions from a survey of more than 1,500 investors, not measured outcomes. Do not read them as proof.
- Vanguard's performance page says that five-year returns from most automated managers ran about 2% to 5% a year, citing a 2023 Condor report. It gives no benchmark comparison. https://investor.vanguard.com/investor-resources-education/article/understanding-robo-advisor-performance

### 1d. The DIY trading baseline
- Barber and Odean, "Trading Is Hazardous to Your Wealth" (Journal of Finance, 2000). Account data for more than 60,000 households at a discount broker, February 1991 to December 1996. https://faculty.haas.berkeley.edu/odean/papers/returns/returns.html
  - Gross household return before costs 17.7% a year against 17.1% for the market index.
  - Net return after costs 15.3% a year, about 1.8 points below the index.
  - The most active 20% of households netted 10.0% a year.
  - The average household turned over about 80% of its portfolio a year.
  - This is the key evidence for the owner's problem: activity itself destroys return. It is old (1991-96) and US-only, but the mechanism is well established.

### 1e. Automated strategy builders (Composer and similar)
- Composer's backtests (help article: https://help.composer.trade/article/215-7-how-do-backtests-work-in-composer) include a platform subscription, regulatory fees and slippage, with slippage defaulting to 1 basis point (users can change it). The backtest is capped by the newest ticker in the strategy.
  - Survivorship bias is not mentioned.
  - Look-ahead handling is not explained.
  - The subscription price is quoted two ways on the same page ($384 a year and $40 a month). Verify before relying on it.
- Composer's own help page offers no live-versus-backtest study. I found no independent study of no-code strategy builders' live results. This is a gap.
- Compared with Viko, Composer's 1 bp slippage default is far lighter than Viko's realistic cost model. Its look-ahead and survivorship treatment is undocumented, which Viko's rules forbid.

### 1f. Kenya: what a small investor can use
- Money market funds (MMFs), from the Business Daily tally reported by Rio Times:
  - Average MMF return after fees 9.3% as of 15 October 2026, down from 9.9% a year earlier (26-fund tally).
  - Across 34 funds on 16 October 2026, yields ranged from 4.2% to 11.0%.
  - Source: https://www.riotimesonline.com/kenya-money-market-fund-yields-9-3-percent-2026/ (secondary source; the Business Daily original was not reached)
  - The 91-day Treasury bill cleared at 8.75% on 15 October 2026; the 182-day at 8.86%, the 364-day at 9.04%. Same source.
  - The Standard reports that money market funds are losing share to special schemes and fixed income funds, but gives no numbers. https://www.standardmedia.co.ke/business/article/2001554156/more-kenyans-ditch-money-market-funds-for-higher-yielding-special-schemes
- NSE retail activity (TechTrend, data to September 2026): https://techtrendske.co.ke/2026/10/27/nse-new-investors/
  - 333,043 new investors were added in the nine months to September 2026, against 98,063 in the same period of 2025. The base reached 2.36 million.
  - Equity turnover was KSh395 billion in nine months against KSh145 billion for all of 2025. A single Safaricom block trade (KSh204.3 billion) made up about half of it.
  - The article asks whether active trading will hold, which is the Barber-Odean question again.
- Fractional investing: a Business Daily piece says regulators approved a model for fractional ownership of stocks and bonds. The article body did not load, and I could not confirm CMA rules, minimums or which firms qualify. https://www.businessdailyafrica.com/bd/markets/capital-markets/regulators-open-the-door-for-fractional-investing--4029614 Hisa has an app on the Kenyan App Store (https://apps.apple.com/ke/app/hisa/id6760774430), but its fees and account minimums are unverified.
- Unverified: Chaka, Ndovu, EasyEquities Kenya and the minimums and fees for each. Also unverified: whether Kenyan MMFs offer automatic contributions, and how the Treasury bond minimum (KSh 100,000 per some sources) applies. Each needs a fetch.

## 2. Evidence quality

| Claim | Source type | Quality |
|---|---|---|
| Robo fees median 0.25% | Morningstar review of providers | Medium: secondary, fee data as of 2023-2025 |
| Vanguard PAS: lower volatility, no return gain | Academic paper, one provider, 2015-2017 | Medium-high for the provider; not generalisable and based on self-selected adopters |
| Vanguard "value of advice" percentages | Vanguard survey of clients | Low: perceptions, not outcomes |
| Barber-Odean: frequent trading underperforms | Peer-reviewed (Journal of Finance), 1991-96 | High for mechanism; old and US-only |
| Composer backtest assumptions | Vendor help page | Low: self-described, incomplete on survivorship and look-ahead |
| Kenyan MMF and T-bill yields | Press tally of published fund data | Medium: secondary, one date |
| NSE retail growth | Press summary of CMA data | Medium: secondary |

The strongest evidence in this topic is the Barber-Odean finding (activity costs return) and the Vanguard finding that automation mainly lowers cost and risk. The weakest is any marketing claim about returns. I found no independent live-versus-backtest study of automated strategy platforms, and no study shows that a robo-advised portfolio beats a plain index after costs.

What this means for Viko: the robo evidence says the benefit comes from cost, diversification, rebalancing and lower trading, not from better trade selection. Viko's edge claim (+0.23R per trade after costs, on one slice) is a different kind of claim, and it has to be judged against an index or cash benchmark, not against zero. In Kenya, the 91-day T-bill at 8.75% is a high hurdle. Any strategy that does not beat it after costs and tax is worse than parking cash. The lab should compute this comparison, not estimate it.

## 3. Concrete ideas for Viko

### Idea 1: "Cash-first" baseline and a T-bill hurdle
- What: Make a Kenyan T-bill or MMF the default parking place for any money not in an approved trade. Show every user the T-bill return on the same period as the Viko P&L.
- Benefit: Stops the app from calling a small return a success when cash would have done better. It is also the honest benchmark for the owner.
- Risks: Yields move with CBK rates; MMF yields are net of fees while T-bill yields are gross.
- How to test: In `lab/`, build a daily cash-yield series from CBK auction results and the MMF average. Re-score the existing 975-trade set against cash over the same dates, both halves (70/30), with costs. Report the excess return and whether it holds on both halves. Log in `lab/research/README.md`.

### Idea 2: Automated rebalancing of a core index sleeve, with bands instead of trading
- What: Add a core sleeve (for example, a broad index fund or NSE-listed index exposure, if a legal Kenyan route is confirmed) rebalanced by a fixed rule: calendar (quarterly) or drift band (for example, rebalance when a weight moves 5 points from target). Viko's signal trades sit on top as a capped satellite.
- Benefit: The Vanguard evidence shows automation cut volatility about 7% without raising returns. Band rebalancing also avoids the turnover that Barber-Odean punishes.
- Risks: Low expected return; Kenyan index funds and ETFs are thin; tax on gains is not modelled here.
- How to test: Simulate in the lab on the index data the app already fetches: monthly, quarterly and 5-point-band rebalancing, with realistic costs. Compare volatility, max drawdown, after-cost return, and turnover on the 70/30 split. Run `lab/audit.py` (Monte Carlo) before any use.

### Idea 3: Turnover cap and "activity" meter
- What: Show each user a rolling count of trades and turnover per month, and cap new entries above a set turnover (for example, no more than a fixed fraction of the account traded per month). Alert, do not block by default.
- Benefit: Targets the most reliable loss source in the research (activity). Matches the owner's stated problem: losing money with a busy app.
- Risks: Fewer trades; the owner wants about one approval a day, so the cap must not halve frequency unless the edge rises clearly.
- How to test: On the existing lab trade log, simulate caps (for example, 1, 2, 3 new trades per account per week) and compare after-cost expectancy and frequency on both halves. Only keep a cap if it adds clear edge with a tolerable frequency loss.

### Idea 4: Risk-budgeted sizing (a "volatility budget", not a risk parity fund)
- What: Size each Viko trade so that each trade risks a fixed share of the account, with a cap on total open risk. Already partly true (0.5% per trade). Extend it: cap total open risk across all positions, and scale down when the portfolio's recent volatility rises.
- Benefit: Robo-advisers' main product is lower volatility. Risk budgeting can produce that without changing the entry rule.
- Risks: Fewer dollars at work; more code.
- How to test: Replay the 975 trades with (a) fixed 0.5% per trade, (b) an open-risk cap, (c) volatility-scaled sizing using only data available at each bar. Compare the 95th-percentile drawdown, the audit's 20% flag, and final equity on the 70/30 split.

### Idea 5: Plain-language "robo mode" for the owner: a goal, a glide path and a rule
- What: A simple questionnaire (horizon, goal amount, maximum drawdown the owner can tolerate) that sets a target mix (cash/T-bill, index, Viko satellite). Viko reports progress toward the goal, not only trade P&L.
- Benefit: Gives the owner a plan that works whether or not the satellite does, and cuts the urge to force trades.
- Risks: The questionnaire is a judgement, not evidence; keep the defaults conservative and say so.
- How to test: No backtest can validate a questionnaire. Test instead whether the owner's own paper-trading behaviour (trades per month, drawdown) changes after the goal screen is shown. Track it for 90 days with a before/after count.

### Idea 6: Transparent backtest disclosure (learn from Composer's gaps)
- What: Every Viko backtest page shows what it does not cover: survivorship (delisted names), slippage used, earliest start date set by the newest instrument, and whether signals use only past bars.
- Benefit: Makes the research honest to the owner and to any future user; Composer's page shows how thin such disclosure can be.
- Risks: None material; it adds text.
- How to test: Check each lab report template against the list. The constraint "no look-ahead" is already in CLAUDE.md, so this is documentation, not a new rule.

## 4. Sources (all URLs visited)
1. Morningstar, "Are Robo-Advisors Still Worth It?": https://www.morningstar.com/personal-finance/are-robo-advisors-still-worth-it
2. Morningstar, Robo-Advisor 2025 report (PDF): https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/blt436d717849ef7d27/680a4c1554e9cb2bcaac7287/Robo-Advisor_2025-final.pdf
3. NBER conference paper, "Who Benefits from Robo-advising?": https://conference.nber.org/conf_papers/f145218.pdf
4. Vanguard, "Valuing advice" (value of advice survey): https://advisors.vanguard.com/advisors-alpha/advice-that-clients-value
5. Vanguard, "Understanding robo advisor performance": https://investor.vanguard.com/investor-resources-education/article/understanding-robo-advisor-performance
6. Barber and Odean, "The Common Stock Investment Performance of Individual Investors": https://faculty.haas.berkeley.edu/odean/papers/returns/returns.html
7. Composer help, "How do Backtests Work": https://help.composer.trade/article/215-7-how-do-backtests-work-in-composer
8. Rio Times on Kenyan MMF yields (citing Business Daily): https://www.riotimesonline.com/kenya-money-market-fund-yields-9-3-percent-2026/
9. The Standard, on MMFs losing share: https://www.standardmedia.co.ke/business/article/2001554156/more-kenyans-ditch-money-market-funds-for-higher-yielding-special-schemes
10. TechTrend Kenya, NSE new investors: https://techtrendske.co.ke/2026/10/27/nse-new-investors/
11. Business Daily, fractional investing (body not loaded): https://www.businessdailyafrica.com/bd/markets/capital-markets/regulators-open-the-door-for-fractional-investing--4029614
12. Hisa app listing: https://apps.apple.com/ke/app/hisa/id6760774430

Blocked (not retrieved): Betterment pricing (https://www.betterment.com/pricing) and Wealthfront pricing (https://www.wealthfront.com/pricing). Figures for them come from the Morningstar 2025 report above.

Not covered (need a follow-up search): Wealthfront tax-loss harvesting studies; Betterment and Wealthfront performance; Kenyan app fees (Chaka, Ndovu, EasyEquities, Hisa); Kenyan Treasury bond minimums; CMA fractional rules; Composer live-versus-backtest data.
