# 03 - What large studies of real retail traders show, and what Viko should do about it

Researcher note: the web-search budget ran out after about 20 searches and 15 fetches. Some well-known papers I wanted to check directly (Odean 1998 disposition effect, Odean 1999 "Do investors trade too much", Dutch options study by Bauer/Cosemans/Eichholtz, eToro/social-trading studies) are NOT verified here, so I do not quote numbers from them. Everything below with a number was read on the page linked next to it.

---

## 1. Key findings (with numbers)

### 1.1 Trading more costs money, even before day trading enters

- Barber and Odean followed over 60,000 US households at a discount broker (1991-1996). The average household turned over more than 80% of its portfolio a year. Before costs it earned 17.7% a year against 17.1% for the market. After costs it earned 15.3%. The 20% most active households traded at least 9.6% of the portfolio per month and netted only 10.0% a year. Their summary: the gap comes from trading costs and bad timing, not from bad stock picking alone. Source: https://faculty.haas.berkeley.edu/odean/papers/returns/returns.html
- Taiwan, all individuals, 1995-1999 (Barber, Lee, Liu, Odean): individual investors lost about NT$935 billion (about US$32 billion). That is 2.2% of Taiwan's GDP, or 2.8% of personal income. Virtually all of the loss traces to "aggressive" orders, meaning orders priced to get filled immediately and pay for it. Institutions earned about 1.5 percentage points a year after costs. Source: https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/justhowmuchdoindividualinvestorslose_rfs_2009.pdf (the search listing pointed to a file with this name under "papers current versions" on the same Berkeley site; I read it through the fetch tool).

### 1.2 Day traders: almost everyone loses, and the few winners are very few

- Taiwan day traders 1992-2006 (Barber, Lee, Liu, Odean; 3.7 billion transactions). Total day trading lost about 7 bps a day before costs and about 23.9 bps a day after costs. Only about 5% of day traders with 10+ days of experience were profitable after costs, and unprofitable traders were over two-thirds of the group and about 72% of day-trading volume. Only about 3% of day traders were "predictably profitable", and they produced under 10% of day-trading volume. Source: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/day%20trading%20and%20learning%20110217.pdf
- Same data, skill paper: less than 1% of day traders (about 1,000 of about 360,000 in a typical year) beat costs year after year. The top 500 of one year earned about 28.1 bps a day net the next year, while the bottom group lost about 34.2 bps a day. Past profitability was by far the strongest predictor of future profit; order aggressiveness did not reliably help. The winners seemed to forecast short-term price moves, not provide liquidity and not use inside information. Source: https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf (the text itself gives 13% and 15% for "typical-year profitable", so treat that share as roughly 13-15%).
- Learning and quitting in the same data: survival was 44% after one year, 24% after two and 15% after three. Profitable traders improved with experience; unprofitable ones did not. An unprofitable trader with 50+ days of experience was 95.3% likely to keep day trading the next year, almost the same as a profitable one (96.4%). So most losers do not quit on evidence of losing; they quit slowly or not at all. Same source as the first bullet above.
- Brazil, equity-index futures, 19,646 people who started day trading in 2013-2015 (Chague, De-Losso, Giovannetti). Share profitable by how long they kept at it: 29.8% (1 day), 15.5% (2-50 days), 8.9% (51-100), 6.8% (101-200), 5.4% (201-300), 3.0% (over 300 days). Of those who persisted over 300 days, 97% lost money, only 1.1% earned more than the Brazilian minimum wage, and 0.5% earned more than a starting bank teller (US$54 a day). The authors find no evidence of learning. The top earner made about US$310 a day with a daily standard deviation of US$2,560. Sources: https://ideas.repec.org/p/fgv/eesptd/525.html and the summary at https://quantpedia.com/retail-day-trading-is-an-uphill-battle/

### 1.3 CFDs and forex: regulators' own numbers

- ESMA's mandatory risk warning says between 74% and 89% of retail CFD accounts lose money. Source: https://www.esma.europa.eu/sites/default/files/library/esma35-43-1135_notice_of_pi_decisions_on_cfds_and_binary_options.pdf
- The UK FCA estimated 78% of active retail CFD accounts were loss-making (weighted from seven firms covering about 65% of the market). Total retail CFD losses were GBP 268.4m over Aug-Oct 2017, projected at about GBP 1.07bn a year. About 279,000 retail accounts traded CFDs each month in 2017. Source: https://www.fca.org.uk/publication/consultation/cp18-38.pdf (para 2.9 and 2.4).
- Leverage limits: ESMA/FCA capped leverage at 30:1 on major FX, 20:1 on major indices and gold, 10:1 on other commodities and indices, 5:1 on shares, 2:1 on crypto. The FCA expected the rules to save consumers GBP 267m-451m a year. Source: https://www.fca.org.uk/publication/policy/ps19-18.pdf. Lowering leverage left net loss as a share of exposure nearly unchanged but cut trading volume by 28%, and US traders under 50:1 limits had about 40% lower trading losses than unrestricted Europeans (CP18/38, paras 3.30-3.31).
- A natural experiment on retail forex (Heimer, Cleveland Fed): when the US capped leverage at 50:1/20:1 in October 2010, US traders (489) versus Europeans (582) on the same brokers, 266,248 trades. US per-trade return improved by roughly 0.10-0.15 percentage points relative to Europeans, leverage fell by about 6 units (about 14.5:1 to 11.3:1), and trading fell by about 1.35 trades a day (about 13%). The paper says overconfident traders (poor results plus high trading frequency) benefit most. Median holding period was only about 56-74 minutes. Source: https://files.fisher.osu.edu/department-finance/public/leverage_constraints_profitability_and_risk-shifting_evidence_from_the_introduction_of_dodd-frank.pdf
- Retail FX traders do not get better with experience; they learn about their own ability. After a losing day they are more likely to stop, trade smaller and trade less often, and "even very experienced traders consistently lose money". Source: https://ideas.repec.org/a/eee/jimfin/v64y2016icp16-38.html (abstract only; no numbers on that page).

### 1.4 Robinhood, options, crypto

- Robinhood (Barber, Huang, Odean, Schwarz, Journal of Finance 2022): the stocks most intensely bought by Robinhood users on a day had an average abnormal return of about -4.7% over the next 20 days. Herding into attention-grabbing stocks costs money. Source: https://ideas.repec.org/a/bla/jfinan/v77y2022i6p3141-3190.html
- Retail options (Bryzgalova, Pavlova, Sikorskaya, Journal of Finance 2023): around earnings announcements (32,791 events, 2010-2021) retail losses average 5%-9% of the investment, and 10%-14% when expected volatility is high. The bid-ask spread alone amounts to about 9%-10% of the investment right before earnings. Source: https://mitsloan.mit.edu/ideas-made-to-matter/retail-investors-lose-big-options-markets-research-shows
- Crypto (BIS Working Paper 1049): back-of-envelope estimate that 73%-81% of retail users of crypto-exchange apps (95 countries, 2015-2022) likely lost money on their initial investment because of price falls. After the Terra/Luna and FTX collapses, large investors sold while small ones bought (BIS Bulletin 69). Sources: https://www.bis.org/publ/work1049.htm and https://www.bis.org/publ/bisbull69.htm
- Disposition effect is common in retail leveraged products: about 4,600 Italian retail accounts, 9 million transactions (2010-2018), average disposition measure 0.20 (similar to Odean's 0.21); median investor about 8 trades a month, average holding about 35 days. This is a behaviour measure, not profit. Source: https://arxiv.org/html/2605.00016 (preprint, April 2026, so not peer reviewed).
- Kenya context: Kenya's Capital Markets Authority has repeatedly warned about unlicensed online forex brokers (examples at https://www.standardmedia.co.ke/article/2001299953/cma-warns-kenyans-against-online-foreign-exchange-trading and https://www.the-star.co.ke/business/2026-04-21-kenyans-urged-to-vet-brokers-to-prevent-rise-in-scams). I did not read these in detail; treat as a pointer to check broker licensing.

### 1.5 Behaviours that separate winners from losers (best reading of the evidence)

1. Persistence of past results is the only strong predictor. Past net profit predicted future net profit; style variables (aggressiveness) did not.
2. Lower turnover beats higher turnover. In every sample, the more active group does worse after costs.
3. Costs are the swing factor. The Taiwan day traders lost money net but nearly broke even gross; options traders paid 9-10% to the spread; CFD losses were nearly proportional to exposure.
4. Aggressive fills (crossing the spread at once) account for virtually all of the Taiwan retail loss. Patient, limit-priced entries do not bleed the same way.
5. Leverage and size hurt the overconfident most. Caps helped them most.
6. Attention buying hurts: buying what everyone is looking at lost about 4.7% in 20 days.
7. Winners trade short-term price forecasts with skill that persists; they are a tiny group (under 1% of day traders in Taiwan, about 1% earning more than minimum wage in Brazil). It is not a group a phone app can turn a typical user into.
8. Losing does not make most people quit quickly, so an app that only shows "you are down" does not change behaviour.

---

## 2. Evidence quality and caveats

- Strong: Taiwan data covers essentially the whole exchange for 15 years, so it is close to a census. Brazil data is a full census of one futures contract's new day traders. FCA/ESMA numbers come from firms' own client data and regulatory reviews (weighted, not audited by me).
- Weak spots: Taiwan (1992-2006) has a transaction tax and a retail-heavy market; Brazil is one product (mini index futures); both are day trading, not daily-chart swing trading. They say little about the slice that Viko's lab found profitable (daily chart, buy-only, above the 200-day EMA, wide stops, about 1 trade a day across 300 markets).
- ESMA/FCA "74-89% lose" counts accounts over a period, which includes small, short-lived accounts and does not say how much each lost. It does not prove skill cannot exist; it shows the base rate.
- BIS crypto 73-81% is explicitly a back-of-envelope estimate based on price falls, not trade records.
- Winners' persistence in Brazil is small (17 people), and their daily volatility is huge, so some are surely lucky.
- Most studies cover people choosing their own trades. A rules-based, cost-aware, daily system is a different situation. The most transferable lessons are about what the app lets users do around the system (frequency, size, leverage, override, chasing), not about the signal itself.
- The Heimer result rests on 1,071 traders over three months of 2010; effect sizes are small per trade.
- No direct data found for Kenyan retail traders, or for Deriv synthetic indices, which are not covered by any of these studies.

---

## 3. Concrete ideas for Viko

Viko already has: costs in every test, 0.5% risk per trade, daily loss limit, max 5 open positions, stops on every order, confirmation dialogs, and a lab-first rule. The ideas below are about what it does not yet do.

### Idea 1 - "Earned access" ladder for real money, gated by the user's own evidence
- How: real-money mode stays locked until the user's paper record passes a published bar, for example at least 60 closed trades on the approved rule, net R per trade above zero after costs, and the t-statistic of mean R shown on screen (and a confidence band, not a single number). Below the bar, the screen says "not proven yet: needs N more trades". After unlocking, an automatic downgrade if the live record falls below a stated floor (e.g. 30-trade rolling net R below zero). Needed: a rolling-record screen and a per-user expectancy calculator.
- Why: persistence of past profit was the only strong predictor in Taiwan, and the Brazil and Taiwan data show most people do not learn from losses. Making the evidence visible is more honest than letting feelings decide.
- Expected benefit: stops real money from going to a system that has not shown a net edge for this user and broker costs; avoids the 95% "keep trading regardless" pattern.
- Risks: small samples are noisy (60 trades at 43% win rate can look good or bad by luck); owner may feel blocked. Mitigate with a wide band display and no hard block for tiny sizes (e.g., "learning size" of 0.1% risk).
- Test: replay the lab's trade list per market for random 60-trade windows and measure how often a window that passes the bar goes on to a positive next 60 trades (bootstrapped by calendar order, no shuffling of time).

### Idea 2 - Turnover and attention budget (lock intraday and chasing out of real-money mode)
- How: real-money mode only allows the approved daily rule, at most N new entries per week (for instance 5), and a "no chase" check: reject a signal if the market is currently among the day's top gainers or top volume leaders, or if the entry gap exceeds a set number of ATR. Paper mode can still explore, but labelled "experiment: not counted in your record".
- Why: Barber-Odean show the most active quintile earned 10.0% against 15.3% for average; Heimer shows capping frequency (-13%) helped overconfident traders; Robinhood's most-bought stocks had about -4.7% abnormal return in 20 days; the lab already found 561 intraday variants fail after costs.
- Expected benefit: removes the user's most expensive mistakes without touching the tested edge. It is a blocker, not a prediction.
- Risks: it can remove good trades; the "top gainer" filter is untested for Viko's rule.
- Test: add a column to existing trade lists (relative volume, gap size in ATR, prior 5-day return rank) and compare R for the top attention decile against the rest, old 70% vs new 30%, 100+ trades each, t >= 2, per the project rule. Keep as a filter only if it clears the bar; the turnover cap needs no test because it only prevents behaviour outside the tested rule.

### Idea 3 - Hard leverage and size governor that the user cannot raise on impulse
- How: effective leverage cap (position value over account equity) per market class, set in the spirit of ESMA bands but tighter for a small account (for instance stocks/indices at or below 2x, forex at or below 5x, no leveraged crypto), applied on top of the 0.5% risk rule. Raising a cap takes a 24-hour delay plus the confirmation dialog, while lowering it is instant.
- Why: leverage caps cut volume 28% (FCA) and helped overconfident traders most (Heimer); loss rate did not change as a share of exposure, so the benefit comes from smaller exposure.
- Expected benefit: smaller worst-case drawdowns for small accounts, where stop gaps on forex/CFDs can exceed 0.5% risk.
- Risks: wide stops (1.5x ATR or more) on cheap, volatile markets may need leverage to meet the position-size rule; could shrink the set of tradable markets.
- Test: in the lab, apply the cap to existing trades and report how many are blocked or shrunk, the change in 95th percentile drawdown (audit.py), and the lost R. Accept if drawdown improves without removing more than about a quarter of trades.

### Idea 4 - Loss-streak cool-down and a "skill check" dashboard (use the one good lesson from FX learners)
- How: after 3 consecutive losing trades or a -3% drawdown from the last equity high, the app pauses new real-money entries for a set number of days and shows a one-page review: planned R versus realised R, whether stops were respected, and costs paid. Also show a plain "luck vs skill" bar: how likely a coin-flip system would have done this well.
- Why: FX traders who adjust after losing days (stop, smaller, less often) learn about their own ability, while Taiwanese losers mostly carry on. But a rules-based system can lose three in a row at 43% win rate about 18% of the time, so a streak alone should only pause, not cancel the system.
- Expected benefit: lowers the chance of revenge trading and over-sizing during normal losing runs; cheap to build.
- Risks: pausing after normal variance can skip a good trade right after a run (mean reversion in luck). Check cost: skipped trades.
- Test: simulate the pause on the lab's chronological trade list per account and compare equity, drawdown and trade count with and without it (time-ordered, old/new halves).

### Idea 5 - Break-even and cost line on every ticket, plus a cumulative "cost drag" tracker
- How: before each approval, show in R the expected cost (spread + commission + slippage from `costs.ts`), the win rate needed to break even after costs, and after trades the running total of costs paid in dollars and as a percentage of account. Flag any market whose cost per trade exceeds 15% of the stop distance (e.g., small account with wide spreads).
- Why: options spread at 9-10%, Taiwan day-trading net minus gross gap (23.9 vs 7 bps a day), CFD spreads; costs were the swing factor in every sample. Retail users rarely see them.
- Expected benefit: nudges users toward liquid, cheap markets and away from small-cap or exotic instruments, and builds the habit of thinking in net terms.
- Risks: low (display only). Possible information overload on a phone; keep it to one line.
- Test: lab already computes costs; check whether the net R of low-cost vs high-cost markets in existing data differs on both halves. A simple cost-to-stop filter can be tried as an exclusion rule under the usual 70/30 gate.

### Idea 6 - Prove the signal beats "just hold the index above the 200-day EMA" before real money
- How: add a standing benchmark in the lab and in the app: the same capital held in a broad index (or a regime-switched index position: long when above its EMA200, cash otherwise). Show the approved rule's equity curve next to it, after costs and at equal volatility. If the rule cannot beat the benchmark on a risk-adjusted basis in both the old 70% and the new 30%, the app suggests the benchmark as the default and demotes the signals to a small satellite.
- Why: all the evidence points to low turnover and low cost being the best retail outcome (Barber-Odean). A +0.23R-per-trade edge is only valuable if it beats what a user gets for no effort.
- Expected benefit: protects the owner from a system that is profitable but worse than passive; supplies the "core + satellite" shape that the evidence favours. Also removes trade-by-trade stress for the part of the account that matters.
- Risks: benchmark choice affects the verdict; an index available to a Kenyan trader may need an ETF or index CFD (spread costs).
- Test: lab script computing Sharpe, max drawdown and CAGR of rule vs benchmark per market group, old vs new data; report in `lab/research/README.md`.

### Idea 7 - Broker and instrument safety screen for Kenya (licence, spread, and product type)
- How: before connecting a broker, show whether it is licensed by Kenya's CMA or a recognised regulator, and block unlicensed brokers by default. In the app, tag each instrument by type (spot stock/ETF, index CFD, forex, crypto, synthetic index) and show the regulator-style loss rate for that product class where one exists (e.g. "74-89% of retail CFD accounts lose money").
- Why: CMA has repeatedly warned about unlicensed online forex brokers; ESMA/FCA numbers are the clearest base rate available.
- Expected benefit: avoids the worst loss (broker fraud or withdrawal failure), which no strategy fix can recover.
- Risks: needs checking against CMA's current licence register (not verified here); Deriv and MT5 brokers used by Kenyans may sit offshore, so the screen could block what the owner already uses.
- Test: not a trading test; verify with a one-time manual check of the CMA register and each broker's regulator page, and run it as a checklist item in the broker-connect flow.

---

## 4. Sources

- Barber and Odean, "Trading Is Hazardous to Your Wealth" (J. Finance 2000): https://faculty.haas.berkeley.edu/odean/papers/returns/returns.html
- Barber, Lee, Liu, Odean, "Just How Much Do Individual Investors Lose by Trading?" (RFS 2009): https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/justhowmuchdoindividualinvestorslose_rfs_2009.pdf
- Barber, Lee, Liu, Odean, "Do Day Traders Rationally Learn About Their Ability?": https://faculty.haas.berkeley.edu/odean/papers/day%20traders/day%20trading%20and%20learning%20110217.pdf
- Barber, Lee, Liu, Odean, "Day Trading Skill" (persistent profitability): https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf
- Chague, De-Losso, Giovannetti, "Day Trading for a Living?": https://ideas.repec.org/p/fgv/eesptd/525.html ; summary https://quantpedia.com/retail-day-trading-is-an-uphill-battle/
- ESMA notice on CFD product intervention: https://www.esma.europa.eu/sites/default/files/library/esma35-43-1135_notice_of_pi_decisions_on_cfds_and_binary_options.pdf
- FCA CP18/38: https://www.fca.org.uk/publication/consultation/cp18-38.pdf ; FCA PS19/18: https://www.fca.org.uk/publication/policy/ps19-18.pdf
- Heimer, leverage limits and retail forex (Cleveland Fed): https://files.fisher.osu.edu/department-finance/public/leverage_constraints_profitability_and_risk-shifting_evidence_from_the_introduction_of_dodd-frank.pdf
- Hayley and Marsh, "What do retail FX traders learn?": https://ideas.repec.org/a/eee/jimfin/v64y2016icp16-38.html
- Barber, Huang, Odean, Schwarz, Robinhood attention study (J. Finance 2022): https://ideas.repec.org/a/bla/jfinan/v77y2022i6p3141-3190.html
- Bryzgalova, Pavlova, Sikorskaya, retail options (MIT Sloan summary): https://mitsloan.mit.edu/ideas-made-to-matter/retail-investors-lose-big-options-markets-research-shows
- BIS Working Paper 1049 and Bulletin 69 (crypto retail losses): https://www.bis.org/publ/work1049.htm ; https://www.bis.org/publ/bisbull69.htm
- Mazzucchelli et al., disposition effect in leveraged ETFs (preprint): https://arxiv.org/html/2605.00016
- Kenya CMA warnings: https://www.standardmedia.co.ke/article/2001299953/cma-warns-kenyans-against-online-foreign-exchange-trading ; https://www.the-star.co.ke/business/2026-04-21-kenyans-urged-to-vet-brokers-to-prevent-rise-in-scams
