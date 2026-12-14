# 02 - Intraday evidence that survives costs (research for Viko)

## 0. How much of this is verified (read first)

Two of my fetches (the Gao et al. PDF and the end-of-day PDF on the Notre Dame site) were blocked by a permission prompt nobody answered. I was told not to retry. Search results gave only titles and links, with no text.

Only two sources were read in full:
- the arXiv MNQ paper
- the Alpha Architect summary of Lou-Polk-Skouras

Everything marked [UNVERIFIED] is from my memory of the literature. Numbers there must be re-checked before anyone relies on them. I have not invented sources, but exact figures may be off.

## 1. Key findings

### 1.1 Intraday momentum: what is claimed
- **Market intraday momentum (Gao, Han, Li, Zhou), Journal of Financial Economics 2018, vol 129(2), pp 394-414.** The return from the prior close to 10:00 (the first half-hour) predicts the last half-hour return. The second-to-last half-hour also predicts the last one. Source record: https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414 ; paper: https://www3.nd.edu/~zda/intramom.pdf
- [UNVERIFIED] Details as I recall them:
  - Data are SPY and other US equity ETFs, 1993-2013.
  - In-sample R-squared is about 1.6%.
  - The effect is stronger on high-volatility, high-volume, recession and macro-news days.
  - A timing strategy gained roughly 6-7% a year with a Sharpe near 1.
  - The authors explain it by infrequent portfolio rebalancing and late-informed trading.
- Practitioner summary: https://alphaarchitect.com/2014/08/attention-prop-traders-the-first-half-hour-of-trading-predicts-the-last-half-hour/ (I did not open it).
- **Hedging-demand explanation.** Baltussen, Da, Lammers and Martens, "Hedging demand and market intraday momentum", JFE 2021. [UNVERIFIED] They find the effect across many futures (equity, bond, commodity, FX) over a very long sample. It is stronger where dealers and option sellers are short gamma, and stronger near the close. Leveraged-ETF rebalancing is a second channel. Related: Da, "End-of-day" paper at https://www3.nd.edu/~zda/EOD.pdf (not read). Leveraged-ETF rebalancing theory: Cheng and Madhavan (2009), Tuzun (2013) [UNVERIFIED].
- **FX.** Elaut, Frömmel and Lampaert (2018), "Intraday momentum in FX markets: disappearing predictability and the role of liquidity provision" [UNVERIFIED title and finding]. As I recall, the effect faded over time. Treat FX intraday momentum as weak.
- There are follow-ups for commodity futures and crypto. I did not find numbers I can trust, so I make no claim for crypto.

### 1.2 Replication and out-of-sample failure
- **arXiv 2605.04004 (read).** The test used Micro E-mini Nasdaq-100 futures, 5-minute bars, 947 days (2021-2025), expanding walk-forward, 14 signal families. https://arxiv.org/abs/2605.04004
  - No family passed all five criteria. The criteria were net t >= 2, at least 30 trades per fold, positive net after friction, same sign in 2023, 2024 and 2025, and permutation p < 0.001.
  - Eleven families failed on friction alone. Their gross edge was 0.07-1.50 points against a 2.0-point friction floor.
  - Opening-range-breakout long got t = 0.88. Gap-continuation short got t = 1.46 and failed year stability.
  - Two "positive controls" showed OOS t = 3.11 (N = 196) and t = 4.30 (N = 247). That is a good sign for the method, but the abstract does not say why they were not accepted as tradable.
  - This matches Viko's own result: intraday signals made of price bars alone fail after costs.
- A Journal of Futures Markets paper (2022, vol 42, pp 2218-2234) appeared in results but I did not read it: https://econpapers.repec.org/RePEc:wly:jfutmk:v:42:y:2022:i:12:p:2218-2234

### 1.3 Overnight versus intraday (night effect)
- **Lou, Polk and Skouras, "A tug of war: overnight versus intraday expected returns" (read via summary).** https://alphaarchitect.com/overnight-momentum-vs-intraday-momentum/
  - Momentum 3-factor alpha is 0.95% overnight (significant) and 0.11% intraday (not significant).
  - Size and value premiums come mostly intraday.
  - When institutions need to rebalance, overnight returns are larger and intraday returns reverse. The overnight-minus-intraday spread moves about two percent a month.
  - The explanation is that individuals trade at the open, while institutions trade during the day and near the close.
  - Paper: https://personal.lse.ac.uk/loud/LouPolkSkouras.pdf
- **Cliff, Cooper and Gulen (2008)**, "Return differences between trading and non-trading hours" [UNVERIFIED numbers]. Nearly all the US equity premium comes overnight, and intraday returns are near zero or negative. Kelly and Clark (2011) found the same on SPY. Hendershott, Livdan and Rösch (2020, JFE) tie it to beta [UNVERIFIED].
- **Berkman, Koch, Tuttle and Zhang, JFQA** ("Paying attention: overnight returns and the hidden cost of buying at the open"): retail buying at the open is costly. https://resolve.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/paying-attention-overnight-returns-and-the-hidden-cost-of-buying-at-the-open/F9AAD159B512C651F09D5D52011D88E0
- Caveat for Viko: the overnight effect is a close-to-open holding. It needs no intraday trading. Costs matter a lot (see section 2).

### 1.4 Opening-range and similar practitioner papers [UNVERIFIED, from memory]
- Zarattini, Aziz and Barbon (2024) report a 5-minute opening-range breakout on "stocks in play" (large relative volume, news). They claim a high Sharpe over 2016-2023 with commission modelled at about $0.0035 per share.
- The same authors report a "noise area" intraday momentum strategy on SPY and a VWAP trend strategy on QQQ.
- These are SSRN working papers, not peer-reviewed. The sample is short and recent. Their stated edge depends on cheap US commissions, tight spreads and very liquid names. The arXiv paper above (0.88 t for ORB on MNQ) is a counterweight.

## 2. Evidence quality and caveats
- The strongest peer-reviewed result (Gao et al.) predicts only the last 30 minutes, using about 1.6% R-squared [UNVERIFIED]. Out-of-sample and post-2013 persistence is contested. The only OOS test I read found no tradable edge on futures.
- Costs: for US index ETFs and futures, spreads are about one tick, so a half-hour trade may be affordable. In Viko's world (a retail broker, CFDs on MT5 or Deriv, spreads and swaps) the same trade can cost much more. The edge per trade in the paper is a few basis points.
- The overnight premium is real in the data but is hard for a retail account to harvest. CFD overnight financing, spread widening at the close and open, and gap risk can eat it. The Berkman result says the open is where retail overpays.
- Signals concentrate on days with high volatility and news, so frequency is low, which fits the owner's "about one approval a day" rule only if pooled across many markets.
- Most papers use index ETFs or index futures, not single stocks, forex or crypto. Applying them to gold or 300 markets is an extrapolation.
- Crowding: published effects tend to shrink after publication. FX evidence already shows this.

## 3. Concrete ideas for Viko

1. **Overnight-versus-intraday split as a diagnostic, not a strategy.** How: in the lab, decompose Viko's existing daily wave-3 trades into close-to-open and open-to-close R. If most of the +0.23R comes from the gap, the edge is an overnight effect and execution should be at the close with the stop sized for gaps. Expected benefit: cheap (daily data only), tells us what the edge really is. Risks: none. Test: reuse `lab/analyze.py` on existing trade lists, report both halves old 70% / new 30%.

2. **Close-entry, next-open-exit on indices and large caps (night-effect harvest).** How: for the daily universe, hold from the close to the next open only when the market is above its EMA200 and the stock's own day return was negative. This links Lou-Polk-Skouras (institutions push intraday returns against momentum) to a daily rule. Expected benefit: small per trade, but can be done with one daily approval. Risks: gap risk, overnight financing on CFDs, spread at the close. Test: the Viko gate (>= 100 trades per half, t >= 2, after `costs.ts` including overnight financing). Drop it if costs exceed the gross.

3. **"Last half-hour continuation" test on index-like instruments only.** How: sign of the first-half-hour return, entered at 15:30 New York time, exited at the close, on SPY, QQQ, DIA and a few index CFDs. Run it only on days with high realised volatility or macro news, as the paper suggests. Expected benefit: a direct, narrow replication; if it fails it closes the topic cheaply. Risks: the OOS evidence is negative (MNQ, 2021-2025); needs intraday data for US hours only. Test: walk-forward, trade count >= 100 in each half, costs doubled; kill if t < 2 on the newer 30%.

4. **Gamma and leveraged-ETF "pressure day" flag as a filter, not a signal.** How: add a daily flag for large prior-day index moves (leveraged-ETF rebalancing is proportional to the squared move) and for the VIX level. Use it to enable or disable the existing daily approval rule. Expected benefit: a filter that does not cut frequency much. Risks: data snooping; the effect is a close-time effect, not a daily one, so the link is indirect. Test: add the flag to the combos script and keep it only if both halves improve with t >= 2.

5. **Event-day filter for opening-range ideas ("stocks in play").** How: only trade a breakout when relative volume is high and there is a gap or news, instead of at every open. Expected benefit: this is the one idea where practitioner papers claim an edge and the pure-price test (arXiv) found none, so the filter is the missing ingredient. Risks: needs relative-volume data and news flags; Alpha Vantage NEWS_SENTIMENT is premium-only; the evidence is not peer reviewed. Test: stocks only, US hours, cost per share set conservatively; require both halves positive.

6. **Stop intraday exploration on CFD forex, crypto and gold.** The evidence for FX (disappearing predictability) and the 156 failed gold rules agree. Expected benefit: saves credits and compute. Risk: missing a niche effect. Test: none needed; revisit only with order-flow data.

7. **Execution timing study for the existing daily rule.** How: compare entering at the close, the next open, or 30 minutes after the open, using Berkman's finding that the open is expensive. Expected benefit: could add a few hundredths of R with no new signals. Risks: needs intraday data to cover the daily universe. Test: sample 50 markets, compare fills after costs.

## 4. Sources
- https://econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414 (Gao et al. record)
- https://www3.nd.edu/~zda/intramom.pdf (not read, blocked)
- https://www3.nd.edu/~zda/EOD.pdf (not read, blocked)
- https://alphaarchitect.com/2014/08/attention-prop-traders-the-first-half-hour-of-trading-predicts-the-last-half-hour/ (not opened)
- https://alphaarchitect.com/overnight-momentum-vs-intraday-momentum/ (read)
- https://personal.lse.ac.uk/loud/LouPolkSkouras.pdf (not opened)
- https://arxiv.org/abs/2605.04004 (read)
- https://resolve.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/paying-attention-overnight-returns-and-the-hidden-cost-of-buying-at-the-open/F9AAD159B512C651F09D5D52011D88E0 (not opened)
- https://econpapers.repec.org/RePEc:wly:jfutmk:v:42:y:2022:i:12:p:2218-2234 (not opened)

## 5. What I could not do
I did not reach the 20-40 fetches asked for, because the permission prompt went unanswered. Reddit, YouTube and the Baltussen, Elaut, Zarattini and crypto papers were not fetched. A follow-up researcher should verify every [UNVERIFIED] number first.
