# 24. Volatility risk premium, option-selling income, and what it could mean for Viko

Research only. No code or repo files were changed. Figures are as reported by the sources named; where a number could not be checked in full text, this is said.

## 1. Findings

### 1a. Option sellers do earn a premium, but the premium is gross and comes with left-tail losses

- **Cboe put-writing (PUT) index, 2006 to 2018.** Oleg Bondarenko's Cboe white paper (summarised at [Cboe, "New Study ... PutWrite Indexes"](https://ir.cboe.com/news/news-details/2016/New-Study-On-Weekly-Monthly-SP-500-PutWrite-Indexes-Released-01-27-2016/default.aspx) and a summary of the 2019 risk conference paper at [Cboe white paper summary](https://www.cboe.com/insights/posts/white-paper-shows-volatility-risk-premium-facilitated-higher-risk-adjusted-returns-for-put-index)) reports that the monthly PUT index collected an average gross premium of 22.1% a year, and the weekly WPUT 37.1%. Annualised volatility was 10.69% for PUT and 9.48% for WPUT, against 14.32% for the S&P 500. Maximum drawdown was -32.7% for PUT and -24.2% for WPUT, against -50.9% for the S&P 500. The same summary says net returns can be negative even though gross premiums are always positive.
- **Long-run PUT index, 1986 to 2018.** The Cboe summary above also says the PUT index rose 1835% against 708% for the PPUT put-buying index. Its volatility was 9.95% against 14.93% for the S&P 500. The volatility risk premium (implied minus realised volatility, S&P 500, 1990 to 2018) averaged 4.2 points (VIX average 19.3 against realised 15.1). Monthly alpha was 0.2% and beta 0.56.
- **Buy-write (BXM) and related indices, 1986 onward.** The [Cboe benchmark-indices series](https://www.cboe.com/insights/posts/benchmark-indices-series-income-generation-and-smoother-returns-with-cboes-bxm-bxmd-put-and-cmbo-indices) says BXM averaged a 1.7% gross premium each month since May 2006, that the premium "can act as a cushion" in falling markets, and that the S&P 500 "has often outgained" the writing indices in bull markets. Cboe's own page therefore concedes lower total return than plain equity. The index owner publishes these numbers; they are not independent.
- **Covered calls (AQR / Israelov and Nielsen, Financial Analysts Journal 2014).** [AQR's summary](https://www.aqr.com/insights/research/journal-article/covered-call-strategies-one-fact-and-eight-myths) argues that overwriting is a version of selling volatility, worth doing when implied volatility is high relative to expected volatility, and that the popular claims about downside buffers are myths. The full numeric tables were not retrievable here. Note that AQR sells these products, so its interest is not neutral.

### 1b. Who buys the options matters: the buyer side loses

- **Bakshi and Kapadia (Review of Financial Studies, 2003).** Per the [IDEAS abstract page](https://ideas.repec.org/a/oup/rfinst/v16y2003i2p527-566.html), delta-hedged option positions on S&P 500 options underperform zero on average. The shortfall is smaller for options further out of the money and larger when volatility is high. The authors read this as a negative market volatility risk premium, meaning the buyer of options pays for insurance and the seller is paid. The page does not split calls and puts.
- **Retail short-dated options (Bryzgalova, Pavlova and Sikorskaya, Journal of Finance 2023).** The [CEPR working-paper summary](https://repec.cepr.org/repec/cpr/ceprdp/DP17688.pdf) covers US retail option trades from 4 November 2019 to 30 June 2021. Its key figures: 50.3% of the retail volume ("SLIM" measure) was in options expiring within a week; the average quoted bid-ask spread on those was 12.6%, with a 6.6% effective spread. Slightly out-of-the-money trades had a quoted spread of 28.7%, against 8.7% at the money. Retail buyers lost money even before costs. Assuming a 10-day hold, retail lost about $2.13 billion, while trading costs were about $6.5 billion. Sellers earned positive net performance, though mostly not statistically different from zero except intraday. The full Journal of Finance PDF could not be fetched (robots restriction); the figures come from the working-paper summary.

### 1c. Zero-day options (0DTE) and retail outcomes

- **Beckmeyer, Branger and Gayda (2023, SSRN 4404704).** Sample January 2021 to February 2023, daily SPX option trade data with trader-type codes, focused on the mid-May 2022 introduction of daily expirations. The paper's outcome section is behind a paywall in the summaries I could read, so the per-trade loss figures could not be checked. The SSRN abstract page was blocked for fetching.
- **Loss totals reported in the press.** Bloomberg reported that day traders lost about $358,000 a day on zero-day options, citing a University of Muenster study; the [Bloomberg article](https://www.bloomberg.com/news/articles/2023-04-21/day-traders-lose-358-000-per-day-gambling-on-zero-day-options) is subscriber-only, so only that headline figure was verified. A [Neudata literature note](https://neudata.co/literature-reviews/zero-day-to-expiry-options-a-losing-bet-for-retail-traders) gives an aggregate of $125m (about $350k a day) of retail losses on SPX 0DTE. Neudata gives no per-trade loss, no share of losing trades, and no cost figures. Aggregate dollar losses say nothing about the rate of return.
- **Cboe's own view (2 June 2025 post on [0DTE share](https://www.cboe.com/insights/posts/spx-0-dte-options-jump-to-61-share-on-retail-resurgence)).** 0DTE was over 61% of SPX volume in May 2025, and retail was 54% of 0DTE volume, up from a low of 47% in April. Another [Cboe post](https://www.cboe.com/insights/posts/0-dt-es-decoded-positioning-trends-and-market-impact) says over 95% of 0DTE trades are limited-risk structures and about 4% are naked shorts, and puts the average at almost 2 million contracts a day. This is the exchange that earns the fees; it is an interested source on risk.

Reading: the strongest evidence is that retail option buyers, especially in short-dated out-of-the-money contracts, lose money gross of costs and more net of spreads. Option sellers earn the premium but carry crash risk.

### 1d. Tail risk: short-volatility products can fail in a day

- **5 February 2018 (Volmageddon).** The [BIS quarterly review](https://www.bis.org/publ/qtrpdf/r_qt1803t.htm) reports that the VIX rose about 20 points that day, the largest daily rise since 1987, as the S&P 500 fell 4.2%. The inverse-VIX product XIV lost 84% of its value and was terminated. Rebalancing by volatility products just before the NAV cut-off appears to have amplified the move.
- **Augustin, Cheng and Van den Bergen (Financial Analysts Journal 2021).** Per the [CFA Institute summary](https://rpc.cfainstitute.org/research/financial-analysts-journal/2021/volmageddon-failure-short-volatility-products), short-volatility ETPs lost around 90% in one day. The figures differ slightly from the BIS (84% for XIV), so treat "84 to 90%" as the range.
- **March 2020.** The [Cboe-cited volatility risk premium paper](https://www.fernuni-hagen.de/bwlbuf/docs/how_to_harvest_variance_risk_premiums_for_the_long-term_investor_.pdf) (1996 to 2020, 299 months) finds that an unhedged S&P 500 strangle went bankrupt in March 2020 (-100% realised), while variance swaps and delta-hedged calls and puts survived with maximum drawdowns of -36.8%, -25.5% and -52.7%. Its annualised realised returns for maximum exposure were 5.95% (delta-hedged call), 8.22% (delta-hedged put), 7.66% (variance swap) and 10.71% (straddle); Sharpe ratios were 0.12 to 0.15. The paper assumes an effective spread of 25% of the quoted spread, with 0% and 50% sensitivities.

### 1e. The "wheel" (cash-secured puts then covered calls)

- The only public numbers I found are from [ApexVol](https://apexvol.com/strategies/wheel-strategy/backtest), which labels its data "Simulated data for display" and says it is "not a verified live backtest." Its SPY wheel (2020 to 2024) claims +41% net against +85% for buy-and-hold, with a -13% maximum drawdown against -22%. Commission and slippage treatment is not stated. Treat this as marketing, not evidence.
- The academic route is the Cboe PUT and WPUT data above. A wheel is roughly a put-writing index plus a covered call, so it inherits the same pattern: smoother returns than the market in calm years, and a lower total return in strong bull markets.

### 1f. Crypto options and Kenya access

- **Crypto covered-call yields.** A [Cointelegraph article (January 2026)](https://cointelegraph.com/news/bitcoin-options-under-fire-as-covered-calls-take-center-stage) quotes critics who say covered-call annualised yields were 12% to 18%, while cash-and-carry premiums had fallen below 5% by November 2025. The same article has a rebuttal. This is opinion-driven news, with no audited yield data.
- **Deribit access.** Deribit's [restricted-jurisdictions page](https://support.deribit.com/hc/articles/25944487427741) lists Central African Republic, Congo, Libya, Somalia, South Sudan and Sudan as restricted in Africa. Kenya is not on that list. The page does not say whether Kenya is a supported jurisdiction, so an account would still need to be verified.
- **Deriv.** A [Trader's Union page](https://tradersunion.com/brokers/forex/view/deriv/is-regulated-in-kenya/) says Deriv is available to Kenyan residents, but names only offshore regulators (BVI FSC, Mauritius FSC, Labuan FSA, SVG FSA, Vanuatu FSC), not a Kenyan licence. It also states a 30% tax on investment profits for Kenyan residents; this is a comparison site and has not been checked against Kenya Revenue Authority rules. The Deriv product page on Multipliers was blocked for fetching, so the terms of Deriv's options and multiplier products are unverified here.
- **Regulatory caution.** The Capital Markets Authority of Kenya warned in September 2026 against 15 platforms for operating without licences, including forex and crypto offers. The notice does not name them. The CMA runs an online licence check; that is the first step for any broker, including Deriv.
- **Other exchanges.** I could not verify Binance or Bybit options availability for Kenyan accounts; the search returned only general listicles.

## 2. Evidence quality

| Source type | Examples | Strength |
|---|---|---|
| Peer-reviewed, full text read | Bakshi and Kapadia (2003, abstract only), Bryzgalova et al. (2023, working paper summary) | Medium to high for direction; numbers gross or sample-specific |
| Peer-reviewed, summary only | Augustin et al. (FAJ 2021), Israelov and Nielsen (FAJ 2014) | Medium; numeric tables not checked |
| Index-provider white papers | Cboe PUT, WPUT, BXM, CMBO | Long history, but published by the seller of the products; premiums are gross; S&P 500 often beats them in total return |
| Exchange commentary | Cboe 0DTE posts | Useful volumes; interested party on risk |
| Press and blogs | Bloomberg, Cointelegraph, ApexVol, CXO summaries | Headlines only; ApexVol is simulated; one CXO summary (Bondarenko on 1987 to 2000 one-month S&P puts) quotes "39% monthly returns", which looks like a misreport and is not used |

Overall: the direction is well supported (option sellers earn a premium gross; buyers of short-dated options lose; crash losses are real). The size of the premium after realistic costs, and the Sharpe after tail events, is much less certain. Almost no source gives the net return for a retail account in Kenya.

## 3. Concrete ideas for Viko

### Idea 1. Never buy short-dated options; use spread and expiry gates (defensive, cheap to test)

- **How it works.** If Viko ever expresses a directional view with options, reject any contract with under 14 days to expiry, and any contract whose quoted spread is above 10% of mid. Keep the equity or CFD approval as is.
- **Benefit.** Bryzgalova et al. show that short-dated OTM buyers face 28.7% quoted spreads and lose before costs. The filter removes the worst slice without touching the 975-trade base.
- **Risk.** Viko's current rule is stock-based; the filter only matters if options are added. Little upside in return, mostly loss avoidance.
- **How to test.** In the lab, pull historical quotes for any listed option Viko would consider; compute round-trip cost with the 25% effective-spread convention; check the filter on both 70% and 30% splits, with 100+ trades per half.

### Idea 2. Volatility-regime gate on the existing approval (highest value, uses data Viko already has)

- **How it works.** Bucket the 975 current approved trades by implied-versus-realised volatility at entry (VIX, or a 20-day realised volatility of the same stock). When realised volatility already exceeds the implied level, the trade has less premium behind it; test whether skipping or halving size in that bucket lifts the average R.
- **Benefit.** The volatility risk premium literature (Cboe PUT: 4.2 points average gap) suggests that calm regimes carry the buyer's cost; the test shows whether Viko's trades behave the same way. It may cut frequency only slightly.
- **Risk.** Adds a parameter that can overfit. Must pass the 70/30 split and the audit's Monte Carlo test (95th-percentile drawdown below 20% at 0.5% risk).
- **How to test.** `lab/combos.py` style split, costs as in `app/src/engine/costs.ts`; report trades removed and the change in R on each half. Log in `lab/research/README.md`.

### Idea 3. Volatility kill-switch for any short-premium activity (safety, not alpha)

- **How it works.** If Viko ever runs short-volatility or covered-call logic, halt new positions when the VIX rises by more than a set number of points in one session, or when any held underlying gaps more than 3 ATR. This is a lesson from Volmageddon, where the inverse product lost 84 to 90% in a day.
- **Benefit.** Prevents the single-day wipeout that ended XIV and is the main failure mode for premium sellers.
- **Risk.** Triggers on normal noise; threshold must be tested. Adds no return.
- **How to test.** Replay 2018, March 2020 and April 2025 daily bars; count trades that would have been halted and the losses avoided.

### Idea 4. Index put-writing sleeve as a separate, research-only product (not for trading yet)

- **How it works.** A cash-secured short put on a broad index ETF (around 1-month, out of the money), sized to a fixed share of the account and held until expiry or stop.
- **Benefit.** Cboe reports 22.1% gross premium a year with 10.7% volatility and a -32.7% maximum drawdown over 2006 to 2018. It diversifies the wave-3 equity book, which is long-only.
- **Risk.** A -33% drawdown is far beyond the 3% daily loss limit that applies to real money, and a small Kenyan account likely cannot hold the margin (cash-secured puts need the full strike in cash, and CFD/MT5 brokers rarely list listed options). Net returns can be negative after costs.
- **How to test.** Only as paper or simulation first, using listed option quotes, a 25%-of-spread cost, and a stress window (Feb 2018, March 2020). Requires a written decision from the owner before any paper autopilot.

### Idea 5. Express the approved trade with stock, not options (keep the edge simple)

- **How it works.** Keep the current daily buy-only wave-3 approval, and do not add an option leg. Bakshi and Kapadia and Bryzgalova both show buyers pay a premium; a long stock position avoids that drag.
- **Benefit.** Avoids the buyer-side loss documented in the literature and keeps costs as already modelled in `costs.ts`.
- **Risk.** Gives up convexity on large moves. This is a decision the owner should make, not a change to make by default.
- **How to test.** Nothing to build; it is a rule to keep. Document in the lab README as a rejected expansion with the reason.

### Idea 6. Kenya-access check before any options work (cheap, do first)

- **How it works.** Before any options idea leaves the lab, check the broker list (Deribit, Deriv, Binance, Bybit, any MT5 provider) against the terms of service for Kenyan residents, the CMA licence portal, and the tax treatment.
- **Benefit.** Stops the project spending time on a product the owner cannot legally or practically open.
- **Risk.** None; takes an hour.
- **How to test.** Written checklist in the lab README, with a dated source URL for each broker.

## 4. Sources

- Cboe PutWrite study (2016 release): https://ir.cboe.com/news/news-details/2016/New-Study-On-Weekly-Monthly-SP-500-PutWrite-Indexes-Released-01-27-2016/default.aspx
- Cboe, PUT white paper summary (volatility risk premium): https://www.cboe.com/insights/posts/white-paper-shows-volatility-risk-premium-facilitated-higher-risk-adjusted-returns-for-put-index
- Cboe, key benchmark indexes: https://www.cboe.com/insights/posts/key-cboe-benchmark-indexes-using-spx-options-offer-strong-risk-adjusted-returns/
- Cboe, benchmark indices series (BXM, BXMD, PUT, CMBO): https://www.cboe.com/insights/posts/benchmark-indices-series-income-generation-and-smoother-returns-with-cboes-bxm-bxmd-put-and-cmbo-indices
- Cboe, new research on options-based strategies: https://www.cboe.com/insights/posts/new-research-shows-options-based-strategies-can-generate-higher-gross-premiums-with-less-volatility-over-traditional-asset-classes
- AQR, covered call strategies: https://www.aqr.com/insights/research/journal-article/covered-call-strategies-one-fact-and-eight-myths
- Bakshi and Kapadia (2003), RFS: https://ideas.repec.org/a/oup/rfinst/v16y2003i2p527-566.html
- Bryzgalova, Pavlova, Sikorskaya (CEPR DP17688): https://repec.cepr.org/repec/cpr/ceprdp/DP17688.pdf
- Bryzgalova et al., Journal of Finance 2023 (PDF blocked for fetching): https://lbsresearch.london.edu/id/eprint/2827/1/The Journal of Finance - 2023 - BRYZGALOVA - Retail Trading in Options and the Rise of the Big Three Wholesalers.pdf
- Beckmeyer, Branger, Gayda, SSRN 4404704 (abstract page blocked for fetching): https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4404704
- Bloomberg, zero-day options losses (subscriber-only): https://www.bloomberg.com/news/articles/2023-04-21/day-traders-lose-358-000-per-day-gambling-on-zero-day-options
- Neudata literature note on 0DTE: https://neudata.co/literature-reviews/zero-day-to-expiry-options-a-losing-bet-for-retail-traders
- Cboe, 0DTE share May 2025: https://www.cboe.com/insights/posts/spx-0-dte-options-jump-to-61-share-on-retail-resurgence
- Cboe, 0DTE decoded: https://www.cboe.com/insights/posts/0-dt-es-decoded-positioning-trends-and-market-impact
- BIS, equity market turbulence of 5 February 2018: https://www.bis.org/publ/qtrpdf/r_qt1803t.htm
- Augustin, Cheng, Van den Bergen (FAJ 2021), CFA summary: https://rpc.cfainstitute.org/research/financial-analysts-journal/2021/volmageddon-failure-short-volatility-products
- Variance risk premium harvesting, 1996 to 2020: https://www.fernuni-hagen.de/bwlbuf/docs/how_to_harvest_variance_risk_premiums_for_the_long-term_investor_.pdf
- ApexVol wheel backtest (simulated, not evidence): https://apexvol.com/strategies/wheel-strategy/backtest
- Cointelegraph, bitcoin covered calls (Jan 2026): https://cointelegraph.com/news/bitcoin-options-under-fire-as-covered-calls-take-center-stage
- Deribit restricted jurisdictions: https://support.deribit.com/hc/articles/25944487427741
- Trader's Union, Deriv in Kenya: https://tradersunion.com/brokers/forex/view/deriv/is-regulated-in-kenya/
- Kenya CMA warning on 15 platforms (via Kenyans.co.ke): https://www.kenyans.co.ke/news/126996-cma-warns-kenyans-against-15-investment-platforms-over-unlawful-operations

Not retrieved: Deriv Multipliers product page (fetch blocked); Bakshi and Kapadia full text; Beckmeyer et al. full text; Israelov and Nielsen numeric tables; Binance and Bybit options eligibility for Kenya.
