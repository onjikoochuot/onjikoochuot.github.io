# Researcher 25: Evidence-based crypto strategies for Viko

Scope: crypto momentum/trend, cross-sectional momentum, funding-rate carry, calendar effects, BTC dominance, on-chain signals, DCA vs timing, exchange and regulatory risk (Kenya). Research only; no code or repo files changed.

Caveat on method: about 30 searches and fetches were run. Several sources are paywalled, secondary (news articles reporting a tweet), or written by vendors who sell the product being described. Those are flagged below. Where a number could not be confirmed from the text I could read, it is marked as a gap.

---

## 1. Findings

### 1a. Time-series and cross-sectional momentum

- **Liu, Tsyvinski and Goldstein, "Risks and Returns of Cryptocurrency" (Review of Financial Studies, 2021).** The abstract reports a strong time-series momentum effect in crypto, that crypto returns do not track standard stock, macro, currency or commodity factors, and that investor-attention proxies forecast returns. The abstract gives no Sharpe ratios or cost-adjusted numbers, so the economic size is unknown from what I could read. https://www.nber.org/papers/w24877
- **Fieberg, Liedtke, Poddig, Walker and Zaremba, "A Trend Factor for the Cross Section of Cryptocurrency Returns" (Journal of Financial and Quantitative Analysis, Nov 2025).** Sample April 2015 to May 2022, 423 weekly observations, coins under USD 1m market cap excluded. A combined elastic-net signal built from 28 technical indicators (CTREND) gives a value-weighted quintile long-short spread of about 3.87% per week (t = 5.19), an annualised Sharpe of 1.94 before costs. Top-50% and top-100 coin subsets still return about 3.84% and 3.39% weekly. The baseline cost assumption is 30 bps on the long leg and 40 bps on the short leg. The text I could read cut off before the net-of-cost table, so net Sharpe is a gap. https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0022109024000747
- **Pang and Wang, "The Cryptocurrency Trend Factor Revisited" (arXiv 2611.01951).** This is a replication-and-correction study. It finds that CTREND's headline result depends heavily on implementation. After timing correction and a comprehensive correction, Sharpe ratios for the baseline specification fall from 2.08 to about 0.01; for the two alternative universes they fall to about 1.2 and 1.1. Net weekly means at the lowest fee tier (30/40 bps) are about 1.77%, versus 2.73% gross, and they become statistically marginal at higher fee levels. The baseline specification is negative net at every fee level. Sample 2013 to 2022. https://arxiv.org/pdf/2611.01951
- **Man Group, "In crypto, we trend."** A practitioner piece on trend-following across a concentrated set of coins. It finds risk-adjusted returns peak with roughly 10 to 15 coins for moving-average crossovers and about 10 for breakouts, with liquidity described as ample only for the top 15 coins. It gives no return or Sharpe figures in the text. https://www.man.com/insights/in-crypto-we-trend
- **Concretum, "Catching Crypto Trends" (with Barbon and Pagani).** A vendor-published Donchian-channel ensemble on the top 20 liquid coins, volatility-sized, since about 2015. The page reports a Sharpe above 1.5 and an annualised alpha of 10.8% against Bitcoin, net of fees. The full paper was not fetched, so these are unverified. https://concretumgroup.com/catching-crypto-trends-a-tactical-approach-for-bitcoin-and-altcoins/
- **Crypto as an investable asset class (arXiv 2510.14435, sample to Sep 2025).** Weekly data from Jan 2014. The coin market has a Sharpe of about 0.12 versus 0.07 for global stocks, with max drawdown of -89.8% versus -28.0%. Correlation with global equities rose from about 1% pre-2020 to about 39% after 2020. Two-week momentum spreads are about 0.026 weekly (t = 3.89) full-sample and 0.021 (t = 3.70) post-2020. The paper notes that longer-horizon momentum was not significant after 2020, and that gross long-short spreads are before costs. https://arxiv.org/pdf/2510.14435

### 1b. Funding-rate carry and basis trades

- **Song-Run He, Manela, Ross and von Wachter, perpetual futures pricing and threshold arbitrage (arXiv 2212.06888, v5 June 2024; title not confirmed in the text I read).** Binance hourly data, BTC and ETH from Jan 2020 to March 2024, and BNB, DOGE and ADA from 2020. The threshold arbitrage strategy has full-sample annualised Sharpe ratios for BTC of 3.53 with no fees, 2.20 at low fees, 2.16 at medium and 1.80 at high. ETH high-tier Sharpe is 2.55. The authors decompose BTC's return: most of the profit comes from price convergence (about 8.6 points), and only about 5.1 points from funding payments. Costs are modelled as direct fees only, and the paper says bid-ask and price impact are small (under 0.35 bps combined). Risks discussed: margin and liquidation during dislocations, and the FTX episode. https://arxiv.org/pdf/2212.06888v5
- **Arbitrage returns falling (2024 to 2026).** Glassnode data, as reported by FXStreet on 3 Aug 2026, says the annualised futures basis is about 3%, compared with an average of about 3.8% on two-year Treasuries, and has been below that Treasury yield for more than five months (157 days on the three-month basis). Glassnode's Week 30 2026 note describes the three-month basis as below the two-year Treasury every month since February 2026, and calls it only the second such stretch on record (the first ran Aug 2022 to Jan 2023). https://www.fxstreet.com/cryptocurrencies/news/the-bitcoin-futures-yield-collapse-once-over-20-now-less-than-treasury-notes-202608031149 and https://www.tftc.io/bitcoin-futures-basis-below-treasury-yields-2026
- **Cobo (Nov 2026, citing a Block Beats source).** Annualised basis and perpetual funding fell from roughly 20% to 40% in early 2024 to roughly 3% to 5% in 2026. The average annualised funding on the top 10 crypto perpetuals is about 3% in 2026. The piece gives no fee, margin or net numbers. https://www.cobo.com/agentic-wallet/news/crypto-basis-returns-fall-below-treasuries-as-arbitrage-capital-eyes-u-s
- **Sygnum outlook (Nov 2026, headline only).** A forecast that carry trades could beat Treasury bills again in 2027 if funding recovers. Not fetched; treat as opinion. https://theblock.co/news/markets/2026-11-19-sygnum-bitcoin-carry-trades-beating-treasury-bills-2027-443547
- **Amberdata/Kaiko on the basis-compression cascade.** A post on how basis compression preceded a deleveraging event. The URL redirects and the body was not retrieved, so no figures are reported. Gap.

### 1c. Calendar and time-of-day effects

- **Hansen and Kim (Nov 2021), "Periodicity in Cryptocurrency Volatility and Liquidity."** Coinbase Pro, Binance and Uniswap V2 data, Oct 2020 to mid-2021, with longer centralised-exchange series from 2019. Volatility and volume are lower on weekends, most clearly on Saturdays. Volatility peaks around 16 UTC and bottoms near 5 UTC. Volume and volatility spike at 0, 8 and 16 UTC, which the authors link to perpetual funding times. Volatility bursts occur in the first minute of each hour and at 15, 30 and 45 minutes, which the authors attribute to algorithmic trading. The paper does not test whether these patterns are profitable after costs. https://arxiv.org/pdf/2109.12142v2.pdf
- **Quantpedia summary of a calendar-effects study.** Lower volume at weekends and at night (UTC); a Monday return effect. The authors conclude there are time-varying effects but no consistent, persistent pattern that could be exploited, which fits weak-form efficiency. No return differences or significance levels given. https://quantpedia.com/are-there-any-simple-calendar-effects-in-bitcoin-market/?a=6080

### 1d. BTC dominance and altcoin rotation

- **Block Scholes and Bybit, "The altcoin rotation" (2025).** Defines altseason and describes a historical pattern (start near a dominance peak, end at an altcoin market-cap high). Argues that 2024 broke this pattern, with dominance near 60% after the halving, and the ETH/BTC ratio near 0.03 versus 0.08 after the 2021 breakout. The article contains no backtest, hit rate or drawdown figures. The sample has only two completed altseasons (2017 and 2021). The piece is co-branded with an exchange and sells data services. https://www.blockscholes.com/research/bybit-x-block-scholes-the-altcoin-rotation-why-and-when-altcoins-outperform-bitcoin

### 1e. On-chain indicators (MVRV, flows)

- **BGeometrics "BG Lab" (Oct 2026).** Tests about 6,800 threshold rules built from about 40 on-chain metrics, long BTC or flat, 0.1% fee per change. Selection on 2014 to March 2024; held-out March 2024 to Oct 2026. Held-out results: a Sortino/RSI rule gives x1.52 growth, Sharpe 0.98, max drawdown -14%, in market 18% of the time. A Thermocap rule gives x1.45, Sharpe 0.72. Plain "BTC above 50-day MA" gives x1.43, Sharpe 0.62, drawdown -26%. The two MVRV-based rules give Sharpe 0.52 to 0.61. Buy and hold gives x1.20, Sharpe 0.38, drawdown -53%. The highest "not luck" score is 20%, far below the 95% bar. The authors note that roughly half of rules passing all filters fail out of sample. Serious conflict of interest: the vendor built, sells and reports on its own product. https://bgeometrics.com/blog/2026-10-bg-lab-onchain-rules-tested-honestly

### 1f. DCA vs timing

- **Live Bitcoin News (18 Apr 2026), reporting a simulation by one analyst on X.** About 400,000 simulated buying scenarios on 13 years of daily prices. Lump sum won 58% to 72% of scenarios overall. DCA did better only when Bitcoin sat 20% to 70% below its all-time high. Not peer-reviewed; the article itself has internal inconsistencies (ticker and date). https://www.livebitcoinnews.com/bitcoin-data-shows-dca-beats-lump-sum-in-the-worst-drawdown-entry-zone/

### 1g. Exchange failure and custody

- **Liu et al., CHI 2026, "I just have faith in my wallet..."** Survey of 430 people and 22 interviews after the FTX collapse. Only 35.3% of respondents correctly understood that custodial wallets hold users' private keys. 70.7% did not move crypto after the collapse. The paper cites about USD 8.9bn stolen across Mt. Gox, FTX and Bybit incidents, but this is a secondary figure. Behaviour, not returns. https://gts3.org/assets/papers/2026/liu:ftx.pdf
- **Chen, Ma and Nie (arXiv 2402.03953), perpetual futures on CEX and DEX.** Mean daily liquidations on Binance around USD 17.1m (longs) and USD 11.9m (shorts). Average leverage on one DEX is about 72x to 75x. No profit-and-loss totals reported. https://arxiv.org/pdf/2402.03953v3

### 1h. Kenya regulatory status

- **CBK public notice (18 Nov 2025).** The Virtual Assets Service Providers Act, 2025 (Act No. 20 of 2025) took effect 4 Nov 2025. CBK and CMA will license VASPs only after the Cabinet Secretary for National Treasury issues implementing regulations. As of the notice, no VASP has been licensed to operate in or from Kenya. The notice says nothing about users. https://www.centralbank.go.ke/uploads/press_releases/665231223_Public%20Notice%20on%20the%20Virtual%20Assets%20Service%20Providers%20Act%202025.pdf
- **AllAfrica (Nov 2025).** Regulations still being drafted; no issue date. https://allafrica.com/stories/202511180117.html
- **The Star (3 Nov 2025).** Finance Act 2025 repealed the 3% digital asset tax on transaction value. It was replaced with an excise duty on platform fees and commissions. Individuals remain subject to income tax or capital gains tax depending on how they hold, trade or are paid in assets. https://www.the-star.co.ke/business/2025-11-03-kenyas-new-crypto-tax-rules-shift-focus-from-transactions-to-platform-fees
- **The Standard (14 May 2026, paywalled teaser).** Reports that more than six million Kenyans who use digital assets would face formal regulation for the first time, citing the Feb 2024 FATF grey-list placement. Does not say whether individual traders have direct obligations. https://www.standardmedia.co.ke/sports/amp/sci-tech/2001548018/crypto-users-face-tougher-rules-as-state-moves-to-tighten-oversight
- **Business Daily (22 Apr 2026).** The government ordered Binance to suspend an undisclosed number of Kenyan user accounts over fraud, money-laundering and terrorism-financing concerns. Directly relevant to exchange-access risk for Viko's Kenyan user. https://www.businessdailyafrica.com/bd/markets/currencies/kenya-freezes-binance-accounts-in-money-laundering-purge-5432978

---

## 2. Evidence quality

| Topic | Quality | Why |
|---|---|---|
| Crypto time-series momentum (Liu/Tsyvinski) | Medium | Peer-reviewed, but the abstract gives no net-of-cost numbers. |
| Cross-sectional trend (CTREND) | Medium-low | Strong gross result (Sharpe 1.94) but a 2026 replication shows it collapses under timing and universe corrections. Net-of-cost evidence is thin. |
| Donchian / concentrated trend (Concretum, Man) | Low | Vendor or practitioner sources; no full paper or cost table read. |
| Funding/basis carry | Medium for the 2020–2024 window; weak for now | Peer-reviewed-style analysis, but returns fell from 20–40% to about 3–5%, which is at or below Treasury yields since 2026. Kenya access is an open question. |
| Calendar / time-of-day | Medium for description, low for profit | Good descriptive data; authors do not show net profitability. Literature concludes no exploitable pattern. |
| BTC dominance rotation | Very low | No backtest; two cycles; exchange co-branded. |
| On-chain (MVRV, flows) | Low | Vendor-run, selected on its own data; held-out results are weak and do not beat a simple price-MA rule on Sharpe. |
| DCA vs lump sum | Low-medium | Simulation via one analyst's post; direction is plausible, but DCA is a risk tool, not an alpha source. |
| Exchange failure | High (qualitative) | Documented collapses; quantified losses are secondary. |

Overall: after fees, no crypto timing signal here is clearly robust for a small account. The most defensible items are (i) trend-style long-only exposure with BTC/ETH as the regime filter, and (ii) risk-control rules for custody and leverage. Carry is no longer a high-yield opportunity in 2026.

---

## 3. New ideas for Viko

All ideas must pass the lab gate in CLAUDE.md (70/30 time split, 100+ trades each half, t >= 2, costs, audit.py) before any change to the approval rule or settings. Ideas 1 to 3 are research candidates. Ideas 4 and 5 are risk controls that need the owner's approval, not lab tests.

### Idea 1: Crypto trend sleeve as a separate lab track (BTC, ETH and top liquid coins)
- **How:** Daily bars, long-only or long/cash, entry when close is above a 100- or 200-day moving average, sized by volatility, rebalanced weekly. Universe limited to the top 15 to 20 liquid coins by market cap, stablecoins excluded.
- **Benefit:** Crypto is excluded from the current rule because pattern trades lose. Trend is the one crypto idea with peer-reviewed support, and it is uncorrelated with the stock approval rule.
- **Risks:** CTREND's gross edge largely disappears under the 2026 corrections. Whipsaw in sideways markets. Few trades per year, so the 100-trades-per-half gate is hard to meet. It may need a per-coin universe.
- **Test:** Lab run with 30/40 bps costs per leg; report net Sharpe and drawdown for each half. Compare against buy-and-hold BTC and the plain MA(50) rule (which scored Sharpe 0.62 out of sample in the BGeometrics test). Run lab/audit.py Monte Carlo. Log in lab/research/README.md, kept or dropped.

### Idea 2: Use a simple BTC moving-average regime filter for the existing stock rule
- **How:** Add a single gate: stock approval only when the broad crypto market (BTC above its 50-day MA) is in an uptrend. This is a regime filter, not a crypto trade.
- **Benefit:** In the out-of-sample BGeometrics test the plain rule cut max drawdown from -53% to -26% versus buy and hold. A filter like this may reduce whole-market drawdowns for equities too.
- **Risks:** Cuts trade frequency, which the owner's "one approval a day" goal dislikes. Crypto regime may not map to stock returns. The 2024–2026 held-out window is short.
- **Test:** Compute the effect on the 975-trade daily-chart sample across both halves. Require frequency loss to be small and edge gain clearly larger, per CLAUDE.md. Do not ship without audit.py.

### Idea 3: Carry as a monitor, not a strategy
- **How:** Track annualised futures basis (Glassnode or Coinglass feed) against the local T-bill or US two-year yield. Show a warning on the dashboard when the basis is below the risk-free rate, which has been true since February 2026.
- **Benefit:** Gives the owner a cheap, factual reason to keep carry out of the app. Carry returns have compressed to roughly 3% to 5% annualised; after fees, margin and Kenya access, the net is probably near zero.
- **Risks:** Data-feed dependence. Basis can recover quickly (Sygnum outlook, unverified).
- **Test:** Backtest the monitor's signal on 2020–2026 Binance basis data and check whether it would have flagged the decline. Do not build an execution path without a separate real-money decision.

### Idea 4: Time-of-day and leverage block on crypto intraday trades (risk control, owner decision)
- **How:** Since paper losses came mainly from intraday crypto, block new crypto intraday entries in the first minutes of each hour and in a window around 0, 8 and 16 UTC (funding times), and cap crypto leverage at 1x (spot) for paper and real accounts.
- **Benefit:** The Hansen and Kim paper documents exactly these spikes in volatility and liquidation risk. Retail leverage in the perpetuals data reached 70x or more on some venues.
- **Risks:** Blocking entries reduces activity; the existing paper losses may be due to strategy, not timing.
- **Test:** Tag every past crypto paper trade by entry hour (UTC) and leverage. Check whether the losses concentrate in these windows, using the lab rather than mental arithmetic. Propose the block to the owner; do not change the setting.

### Idea 5: Exchange and custody concentration limits for Kenyan users
- **How:** Cap any single exchange at a fixed share of crypto capital (for example 50%), withdraw excess to a self-custody or bank rail on a fixed schedule, and warn when an exchange has a regulatory action (such as the April 2026 Binance account freezes in Kenya).
- **Benefit:** Directly addresses the exchange-freeze and FTX-type loss scenario that the CHI 2026 survey shows users underestimate.
- **Risks:** Adds friction and fees; self-custody has its own failure modes.
- **Test:** Not a return test. Check the withdrawal timing against fees with the lab's cost file, and propose the limit to the owner.

### Idea 6: Dollar-cost accumulation as a separate ledger feature, not a signal
- **How:** Offer an optional scheduled buy plan for crypto with a drawdown-aware schedule: buy evenly over 12 to 18 months while BTC is 20% to 70% below its high, and lump-sum above that band, as the simulation suggests.
- **Benefit:** Keeps a long-run accumulation goal separate from the trading engine, and avoids a timing claim the evidence does not support.
- **Risks:** The evidence is one analyst's simulation; the direction is plausible but not peer-reviewed. Simulation assumptions (5% cash yield) affect results.
- **Test:** Reproduce the drawdown-zone result on the owner's own price history in the lab, with costs, before presenting it as a feature.

---

## 4. Sources

1. Liu, Tsyvinski, Goldstein, "Risks and Returns of Cryptocurrency" (NBER w24877 / RFS 2021): https://www.nber.org/papers/w24877
2. Fieberg, Liedtke, Poddig, Walker, Zaremba, "A Trend Factor for the Cross Section of Cryptocurrency Returns" (JFQA 2025): https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0022109024000747
3. Pang and Wang, "The Cryptocurrency Trend Factor Revisited" (arXiv 2611.01951): https://arxiv.org/pdf/2611.01951
4. Man Group, "In crypto, we trend": https://www.man.com/insights/in-crypto-we-trend
5. Concretum, "Catching Crypto Trends": https://concretumgroup.com/catching-crypto-trends-a-tactical-approach-for-bitcoin-and-altcoins/
6. "Cryptocurrency as an Investable Asset Class: Coming of Age" (arXiv 2510.14435): https://arxiv.org/pdf/2510.14435
7. He, Manela, Ross, von Wachter, perpetual futures (arXiv 2212.06888v5): https://arxiv.org/pdf/2212.06888v5
8. FXStreet on Glassnode basis data (3 Aug 2026): https://www.fxstreet.com/cryptocurrencies/news/the-bitcoin-futures-yield-collapse-once-over-20-now-less-than-treasury-notes-202608031149
9. TFTC on Glassnode Week 30 2026: https://www.tftc.io/bitcoin-futures-basis-below-treasury-yields-2026
10. Cobo on basis returns (Nov 2026): https://www.cobo.com/agentic-wallet/news/crypto-basis-returns-fall-below-treasuries-as-arbitrage-capital-eyes-u-s
11. Sygnum outlook headline (Nov 2026, not verified): https://theblock.co/news/markets/2026-11-19-sygnum-bitcoin-carry-trades-beating-treasury-bills-2027-443547
12. Hansen and Kim, "Periodicity in Cryptocurrency Volatility and Liquidity" (arXiv 2109.12142v2): https://arxiv.org/pdf/2109.12142v2.pdf
13. Quantpedia, calendar effects in Bitcoin: https://quantpedia.com/are-there-any-simple-calendar-effects-in-bitcoin-market/?a=6080
14. Block Scholes and Bybit, altcoin rotation: https://www.blockscholes.com/research/bybit-x-block-scholes-the-altcoin-rotation-why-and-when-altcoins-outperform-bitcoin
15. BGeometrics BG Lab on-chain rules (Oct 2026): https://bgeometrics.com/blog/2026-10-bg-lab-onchain-rules-tested-honestly
16. Live Bitcoin News, DCA vs lump sum (18 Apr 2026): https://www.livebitcoinnews.com/bitcoin-data-shows-dca-beats-lump-sum-in-the-worst-drawdown-entry-zone/
17. Liu et al., CHI 2026, FTX security perceptions: https://gts3.org/assets/papers/2026/liu:ftx.pdf
18. Chen, Ma, Nie, perpetual futures on CEX and DEX (arXiv 2402.03953): https://arxiv.org/pdf/2402.03953v3
19. Central Bank of Kenya public notice on VASP Act 2025 (18 Nov 2025): https://www.centralbank.go.ke/uploads/press_releases/665231223_Public%20Notice%20on%20the%20Virtual%20Assets%20Service%20Providers%20Act%202025.pdf
20. AllAfrica, CBK licensing after regulations (Nov 2025): https://allafrica.com/stories/202511180117.html
21. The Star, Kenya crypto tax rules (3 Nov 2025): https://www.the-star.co.ke/business/2025-11-03-kenyas-new-crypto-tax-rules-shift-focus-from-transactions-to-platform-fees
22. The Standard, crypto users face tougher rules (14 May 2026, paywalled): https://www.standardmedia.co.ke/sports/amp/sci-tech/2001548018/crypto-users-face-tougher-rules-as-state-moves-to-tighten-oversight
23. Business Daily, Kenya freezes Binance accounts (22 Apr 2026): https://www.businessdailyafrica.com/bd/markets/currencies/kenya-freezes-binance-accounts-in-money-laundering-purge-5432978

## 5. Gaps

- Net-of-cost Sharpe for CTREND (Fieberg et al.) was not readable; the fetched text cut off at the cost table.
- Amberdata/Kaiko basis-cascade post redirected and was not read.
- No verified Kenyan retail access status for Binance futures or Bybit perpetuals beyond the April 2026 freeze report.
- Reddit and YouTube were searched only lightly; no usable practitioner data on small-account carry results was found.
- Whether Kenyan users can legally fund perpetual accounts under current rules is unresolved; the VASP licensing regulations were still pending in the sources read.
