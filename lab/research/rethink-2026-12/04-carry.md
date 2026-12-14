# 04 - Carry and term-structure strategies (research for Viko)

Scope note: the web-search budget ran out mid-task, and two fetches were blocked (Quantpedia, AQR "Commodities for the Long Run"). Items marked UNVERIFIED come from general knowledge, not from a page I read. FX-carry post-2008 numbers and CFD swap rates are the main gaps.

## 1. Findings

### 1a. Carry is a real, broad premium (but gross of retail frictions)
- Koijen, Moskowitz, Pedersen, Vrugt ("Carry", JFE 2018) define carry as the return you earn if prices stay unchanged. They report that it predicts returns in equities, bonds, currencies, commodities, Treasuries, credit and index options. Carry strategies tend to do badly together in global recessions (NBER abstract).
- Long-short Sharpe ratios by asset class (Table 2, accepted manuscript): global equities 0.91, 10Y bonds 0.52, bond slope 1.03, US Treasuries 0.68, commodities 0.60, currencies 0.68, credit 0.47, put options 1.80. Diversified global carry: 1.20. The average of the single-class strategies is 0.78.
- The three worst global-carry drawdown episodes were 1972-75, 1980-82 and Aug 2008 - Feb 2009. The paper says net returns stay positive after its cost estimates for equities, bonds, Treasuries, commodities and currencies. A slower 1-12 month version halves turnover and still has Sharpe about 1.1.
- Commodity carry in that paper is essentially the futures basis (front vs next contract). Note: these are institutional, diversified, leveraged long-short portfolios with about 50+ instruments. A retail account cannot copy that.

### 1b. Commodity futures: basis works, long-only does not
- Gorton & Rouwenhorst (1959-2004): equal-weight commodity futures earned a 5.23% annual premium and Sharpe 0.43, vs stocks 5.65% / 0.38 and bonds 2.22% / 0.26.
- The more useful result is the sort on basis. High-basis (backwardated) minus low-basis (contango) commodities earned 10.04% a year at 13.16% volatility, t = 5.15, Sharpe 0.76. The high-basis side beat the index by 4.87% and the low-basis side lagged it by 5.17%. The sorted portfolio had positive months 60% of the time. (Duke copy of the paper.)
- Out-of-sample "ten years later" (NBER w21243): the conclusions largely hold up, and the basis-return relation holds up too. Bhardwaj-Gorton-Rouwenhorst, as quoted by Alpha Architect: equal-weight premium 3.7% a year in 2005-2014, vs 5.23% in-sample, mostly because collateral (interest) returns fell.
- Erb & Harvey (NBER w11222): long-only equal-weighted commodity futures earned roughly zero excess return over the prior 25 years. High historical averages depended on the weighting scheme. Tactical strategies using momentum and the term structure had higher average returns and lower risk than long-only.
- Alpha Architect summary of Erb-Harvey 2015: long-only BCOM and GSCI returned -4.6% a year over the recent decade, driven by weak "income" (roll plus collateral).
- Implication for Viko: the edge is the cross-section and the signal (backwardation vs contango), not "being long commodities". Viko's current slice is buy-only. Contango is a hidden holding cost on commodity ETFs and CFDs that are long.

### 1c. Value + momentum + carry
- Asness-Moskowitz-Pedersen (AQR abstract): value and momentum premia appear in 8 markets, are negatively correlated with each other, and a diversified global combination has a high Sharpe ratio. Koijen et al. say carry keeps positive alpha against value and momentum with small exposures. So carry is a third, partly independent leg.
- Quant caveat: these are monthly/quarterly rebalanced, cross-sectional, volatility-scaled books. They are not entry/stop trades.

### 1d. FX carry and crash risk
- Brunnermeier-Nagel-Pedersen (NBER w14473): moves between high- and low-rate currencies are negatively skewed. Sudden unwinds happen when risk appetite and funding liquidity fall. Funding liquidity predicts the moves, and carry losses reduce future crash risk but raise its price.
- Koijen et al.: currency carry Sharpe 0.68 gross. The worst episode (Aug 2008 - Feb 2009) shows the crash shape.
- UNVERIFIED: since 2008 the G10 carry Sharpe has been commonly cited as well under 0.5, and retail CFD swaps are set by the broker and include a markup that eats a large part of the rate differential. I did not verify numbers. The test below checks them on Viko's own broker.

### 1e. Crypto funding / basis carry
- BIS WP 1087 "Crypto carry" (Schmeling, Schrimpf, Todorov): BTC/ETH futures carry averages above 10% a year, with peaks near 60%. Cash-and-carry is risky because margins spike and positions get liquidated in drawdowns. High carry predicts crashes. (BIS abstract page.)
- A CMU working paper on Binance perpetuals, Aug 2020 - Jun 2022 (18 coins): BTC carry trade (long spot, short perp) mean return 21.84% with std 1.90%, in-sample Sharpe 11.5 (Tether-settled) and 6.4 (coin-settled). It ignores trading costs and margin. Base funding is 0.01% per 8 hours, about 11% a year, with a median of 0.010% and a maximum of 0.249%. Regime: an extreme bull market.
- "Fundamentals of Perpetual Futures" (arXiv 2212.06888v5): Sharpe about 1.8 for BTC perp arbitrage under high retail costs and up to 3.5 for market makers paying no such fees. That shows costs and size tier matter.
- Decay: BitMEX (2025 state-of-perps and a 2026 blog) says funding-rate arbitrage saturated and the "risk-free" yield collapsed, with a record ~$20bn liquidation cascade on 10-11 Oct 2025. The Block (Oct 2026): market-neutral crypto funds returned +20% cumulative from Jan 2025 to Aug 2026, but low funding meant basis trades stopped paying meaningfully. Some funds dropped hedged funding strategies after sudden severe losses. (Secondary sources; BitMEX is promoting its own products.)
- Net read: the 2020-22 Sharpe of 7-11 is a bull-market artefact. Current net yield is probably near or below T-bills with tail risk (ADL, liquidation, exchange risk). I have no clean post-2024 number.

### 1f. Free data
- Binance USD-M public endpoints need no API key for funding history: /fapi/v1/fundingRate (limit up to 1000; 100 requests per 5 min per IP if limit > 200), plus /futures/data/basis, premiumIndexKlines, openInterestHist, long/short ratios (weight 0, up to 500 rows). Quarterly delivery contracts have a basis endpoint and settlement prices. (Binance developer docs.) Retention of the /futures/data/* endpoints is short (about 30 days, UNVERIFIED), so Viko must store snapshots itself.
- Binance Futures is not on the prohibited list for Africa per coinperps.com, but Kenya was not mentioned; the page says to check from a verified account. Needs confirming for the owner's account.
- Commodity curves: Alpha Vantage here gives spot series (WTI, BRENT, NATURAL_GAS, COPPER, WHEAT, CORN, COFFEE, SUGAR, COTTON, ALUMINUM, GOLD_SILVER_SPOT) but no futures curve. Free futures curve data is poor: Yahoo continuous contracts (CL=F) have no second month (UNVERIFIED), and CFTC and EIA publish only partial info. A proxy is the ETF-minus-spot approach in idea 2.

## 2. Evidence quality and caveats
- Strong: carry across assets (JFE, replicated in the 2015 out-of-sample Gorton work); basis sort in commodities t = 5.15 over 45 years, holds out-of-sample.
- Weak for Viko: every Sharpe above is gross or institution-cost, diversified, leveraged, and long-short. Short legs in commodities and equities are not available to a small CFD account without swap and borrow costs.
- Crypto carry papers cover a bull-market sample with costs ignored; the decay evidence comes from industry sources with incentives.
- Critical caveat for the 100-trade and 70/30 rule in CLAUDE.md: carry is not a "trade" strategy. It is a portfolio/ranking sleeve. Test it on monthly returns of the sleeve (e.g. 15 years x 12 months), not on trade count. The "about one approval a day" goal does not apply, so carry would need to be a separate sleeve or a filter.
- Small account reality: crypto cash-and-carry needs capital on spot and on margin on the same exchange; funding of 5-10% on, say, $1,000 is $50-100 a year, before fees and time cost. Micro futures (MCL, MGC) exist at CME but may not be reachable from Kenya via MT5/Deriv (UNVERIFIED).

## 3. Concrete ideas for Viko

### Idea 1: Funding-rate and basis as a crowding filter for crypto (cheap, testable first)
- How: a nightly job pulls /fapi/v1/fundingRate and premiumIndexKlines for the scanned coins and stores them. Compute the 7-day average funding and its percentile vs the coin's own history. Use it as a filter on existing Viko crypto signals: skip buys when funding is in the top decile (crowded longs), and note that BIS shows high carry predicts crashes.
- Benefit: no new trading, only a filter on existing signals; uses free data. Also gives a "market heat" chip on the chart page.
- Risks: history is only since 2019 (BTC), so few independent regimes; crypto signals are currently excluded from the approval rule anyway.
- Test: lab script joining funding history to daily crypto bars; forward 5/10/20-day returns by funding decile, time-ordered 70/30, per coin. Report t-stats and the number of independent 8h-to-daily samples. Drop if it fails on both halves.

### Idea 2: Commodity term-structure proxy filter on the existing daily slice
- How: for commodity symbols, approximate roll yield as (spot return minus ETF return) over 60 days, e.g. USO vs WTI, UNG vs NATURAL_GAS, CPER vs COPPER, using Alpha Vantage spot (one request at a time) plus ETF prices. Backwardation (ETF beats spot) = long allowed; deep contango = long vetoed or sized down.
- Benefit: addresses the real hidden cost of long commodity exposure and uses the basis sort that had t = 5.15.
- Risks: noisy proxy (ETF roll rules, fees); AV limit of ~25 requests/day means historical backfill must be spread over days; only about 6-8 markets, so possibly too few trades (<100 per half). Then record it as "not testable", not "failed".
- Test: ex-ante trades of the current rule, split by proxy sign; need t >= 2 on both halves or drop.

### Idea 3: Swap-aware cost model for multi-day holds (fix a possible hidden leak)
- How: the daily wave-3 slice holds for days to weeks. On MT5/Deriv CFDs, overnight swap is charged per day, and on forex and some indices/commodities it can reach several percent a year against the long side. Read each symbol's swap_long/swap_short from MT5 (UNVERIFIED field names) and add a per-day swap term to costs.ts for backtests, previews and paper trades; show "carry cost per week" on the trade card.
- Benefit: possibly the largest honest correction to the +0.23R figure for FX/commodity/index CFDs; costs are already supposed to be realistic. It might also reveal which symbols pay you to hold longs (positive swap).
- Risks: swap rates change (triple swap on Wednesday); brokers differ.
- Test: recompute the 975-trade result with swap at the actual average holding days; report R lost per trade by asset class. Pure computation, no rule change.

### Idea 4: Monthly carry-momentum ranking sleeve across liquid ETFs (paper only)
- How: universe of about 20-30 liquid ETFs (equity-country, bond-duration, commodity, gold, USD, high-yield). Each month, rank by (a) 12-1 momentum, (b) a carry proxy (dividend/SEC yield, bond yield minus cash rate, commodity roll proxy). Hold the top quintile long-only, inverse-volatility weighted, with the same EMA200 filter Viko already believes in. Rebalance monthly.
- Benefit: low turnover, so low costs; a different, uncorrelated return stream to the pattern slice; fits long-only retail rules (no shorts); mirrors the value-momentum-carry finding that the legs are weakly correlated.
- Risks: carry's long-short Sharpe (0.78 average, 1.2 diversified) shrinks a lot when long-only and with a small universe; likely Sharpe 0.3-0.6 (my estimate, not computed). Needs separate 15+ years of data, and the owner's "one approval a day" goal conflicts with monthly trades.
- Test: compute with lab code, 70/30 by time, costs from costs.ts, benchmark vs buy-and-hold of the same universe; judge on monthly returns and 95th percentile drawdown with audit.py.

### Idea 5: Risk-off switch from carry-crash indicators
- How: carry unwinds when funding liquidity dries up (BNP; and the 2008-09 carry drawdown). Build a simple switch from free data: US Treasury yield curve slope (AV TREASURY_YIELD), VIX-like realised vol of S&P, and credit proxy (HYG/LQD ratio). When two of three are in stress, the scanner shrinks position size or stops approving new buys.
- Benefit: addresses the biggest tail risk of the existing buy-only slice at near-zero cost.
- Risks: regime filters are easy to overfit; many past recessions are only 5-6 independent events.
- Test: apply to the 975 historical trades; show worst-month and worst-drawdown with and without the switch, and require improvement in both halves; do not tune thresholds beyond 2-3 values.

### Idea 6 (shadow-log only): Delta-neutral funding harvest simulator
- How: paper-only tracker: assume long spot + short perp on BTC/ETH with live funding; log P&L after fees (maker/taker), include forced-liquidation and ADL stress scenarios (gap +20% in one hour).
- Benefit: tells the owner whether the carry still beats the 3-month T-bill after costs, and teaches carry mechanics without risking money.
- Risks: capital efficiency on small accounts, exchange counterparty risk, Kenya availability, and an apparently decayed edge (BitMEX, The Block). My recommendation: do not build live; run the shadow log 3 months, then decide.
- Test: needs 3+ months of forward data; decision rule: net annualised yield greater than T-bill + 3% with max shadow drawdown below 2%.

### Idea 7 (lowest priority): FX carry via swap sign
- How: for MT5 forex pairs, only take trend/wave-3 buys on pairs where the long swap is positive; veto buys on pairs with large negative long swap.
- Risk: positive-swap currencies are exactly the crash-prone high-yielders (BNP). Weak evidence; the forex slice is already excluded. Test inside idea 3's output before building anything.

## 4. Suggested order
Idea 3 (pure computation, tells us if the current number is overstated) -> Idea 5 -> Idea 1 -> Idea 2 -> Idea 4 -> Idea 6/7.

## 5. Sources
- Koijen et al., Carry, NBER abstract: https://www.nber.org/papers/w19325 ; accepted manuscript with Table 2: https://research-api.cbs.dk/ws/files/57294842/lasse_heje_pedersen_et_al_carry_acceptedmanuscript.pdf
- Gorton & Rouwenhorst, Facts and Fantasies: https://people.duke.edu/~charvey/Teaching/BA453_2006/Gorton_rouwenhorst.pdf ; ten years later: https://www.nber.org/papers/w21243
- Erb & Harvey: https://www.nber.org/papers/w11222 ; Alpha Architect summary: https://alphaarchitect.com/2016/12/21/commodity-investing-is-complex-and-volatile-but-unique/
- Asness-Moskowitz-Pedersen: https://www.aqr.com/insights/research/journal-article/value-and-momentum-everywhere
- Brunnermeier-Nagel-Pedersen: https://www.nber.org/papers/w14473
- BIS WP 1087 Crypto carry: https://www.bis.org/publ/work1087.pdf
- CMU perpetual carry paper: https://www.andrew.cmu.edu/user/azj/files/CarryTrade.v1.0.pdf ; Fundamentals of Perpetual Futures: https://arxiv.org/html/2212.06888v5
- Binance funding rate docs: https://developers.binance.com/docs/derivatives/usds-margined-futures/market-data/rest-api/Get-Funding-Rate-History ; endpoint list: https://developers.binance.com/docs/derivatives/usds-margined-futures/market-data/rest-api
- BitMEX state of perps 2025: https://www.bitmex.com/blog/site-announcement/state-of-crypto-perps-2025 ; BitMEX carry-trade blog: https://www.bitmex.com/blog/crypto-carry-trade-death ; The Block: https://www.theblock.co/newsletters/the-funding/2026-10-06-crypto-hedge-funds-performance-417863
- Binance restricted countries (no Kenya mention): https://www.coinperps.com/learn/binance-futures-restricted-countries
- Not read (blocked): Quantpedia currency carry page; AQR Commodities for the Long Run; Value and Momentum Everywhere full PDF.
