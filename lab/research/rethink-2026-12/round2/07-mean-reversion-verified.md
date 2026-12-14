# 07. Daily mean reversion on indices and large caps after 2010: verified findings (round 2)

Date: 2026-12-14. Scope: what daily mean reversion (RSI(2) and IBS pullbacks above the 200-day average) still earns after 2010 with costs, how it lines up with trend in 2008, 2020 and 2022, its crash risk, and pre-registrable lab specs. Research only. No repo files were changed.

**Data limit (important).** This sandbox cannot reach a market-data host (stooq returned HTTP 403 through the proxy) and holds no cached Viko bar history. So no backtest was run here. Every Viko-universe number below is a lab task, not a finding. The numbers I did compute are arithmetic on published figures, run in `/home/claude/research3/calc/07-mr-calc.py`.

## Bottom line

- Published post-2010 evidence for index RSI(2) pullbacks is thin, vendor-sourced and small. The best single example (73 trades in ten years on an S&P 500 CFD) has a gross expectancy near +0.12R and a rough t-statistic near 1.5, below Viko's t of 2 gate, before any real CFD costs.
- The 100-trades-per-half rule means a single index cannot pass. Any sleeve needs a pooled universe of many instruments or single stocks.
- Short-term reversal has weakened for one-month stock sorts, but a large-cap version still shows net positive results in one source. Index-level reversal is the least documented part.
- Reversal's payoff is largest in turmoil (liquidity-provision logic), so the catastrophe stop and gap risk are the core risk, not drawdown smoothing.
- The "above the 200-day average" filter makes this sleeve partly a trend-conditioned pullback buy. Its correlation with the trend sleeve is likely not low. That is the first thing the lab must measure.
- IBS is still unverified. The one IBS paper I could read (country ETFs, 2009–2019) is not evidence of a tradable edge.

## a. Round-1 check: right, wrong, missed

| Round-1 claim | Status now | Evidence |
|---|---|---|
| RSI(2) pullbacks above the 200-day average show small positive per-trade edges (S&P CFD 2016–2026: 73 trades, 71% wins, PF 1.43) | **Right, but thin.** Figures reproduce from one vendor page. Costs were a commission only. | Backtrex page, below. Computed t about 1.5 (see b.1). |
| Low exposure and low CAGR | **Right.** | Vendor page: CAGR +1.7% against +13.5% buy-and-hold over 2016–2026. |
| Classic short-term reversal premium has largely faded (Robeco 2023) | **Right.** The abstract says the effect weakened steadily and has largely vanished in most regions. | Blitz, van der Grient, Honarvar (SSRN 4575689). |
| 15-million-test brute-force RSI study found no edge | **Not checked. UNVERIFIED.** | Not reached in round 2. |
| IBS "unverified" (Pagonidis) | **Still unverified.** Pagonidis's "The IBS Effect" did not appear in any search. | Only the arXiv IBS paper (country ETFs) was found; see b.9. |
| Connors' no-stop version must not be used | **Right, and reinforced.** Connors himself argued stops hurt in his tests. Viko needs a stop on every order, so the no-stop version is out. | Round-1 secondary sources; StockCharts 2018 article reports the same trade-off (b.3). |
| Nasdaq-100 RSI(2) test: average loser larger than average winner | **Not re-checked this round.** | Round-1 source only. |
| **Missed in round 1:** overnight premium | Reversal profits accrue mainly overnight, which is exactly what CFD financing charges against. | Lou, Polk and Skouras (b.5). |
| **Missed:** reversal profits rise in turmoil | Turmoil is when reversal pays most and when gaps hurt most. | Nagel 2012 (b.6). |
| **Missed:** trade-count gate | One index gives about 7 signals a year. The 100-per-half gate needs pooling. | Computed (b.11). |

## b. Verified findings

**1. Index RSI(2) on an S&P 500 CFD, 2016–2026 (vendor, VERIFIED as published, not as fact).** The rule was: long when RSI(2) is below 5 and the close is above the 200-day average; exit on a close above the 5-day average or below the 200-day average; a wide stop, hit once in 73 trades. The published results are 73 trades, a 71.23% win rate, a 1.43 profit factor, CAGR +1.7%, max drawdown -21.5%, and a 3-trade longest losing streak. Costs were 0.02% per side commission; slippage and financing were not mentioned. The year table shows -9.8% in 2018, -1.3% in 2020 and +0.9% in 2022, with 2008 outside the test window. Source: https://backtrex.com/en/backtests/connors-rsi-2-sp-500 (vendor page; treat as marketing-grade).

I computed the implied payoff from these numbers (`07-mr-calc.py`): 52 wins and 21 losses give an average win of 0.58 times the average loss. At a 71% win rate the break-even payoff is 0.40, so the edge is about +0.12R gross per trade. The two-point approximation gives a t-statistic near 1.5 on 73 trades. That is below the gate of t of at least 2, before any realistic costs.

**2. Index RSI(5) with a trend filter, 2000–2016 (VERIFIED as published).** Tests on SPY, QQQ and IJR bought when RSI(5) crossed back above 30 and sold above 70, only when the 50-day average was above the 200-day average. Commissions were $10 a trade on a $100,000 account. Exposure was 20–35%. The average win rate across 12 combinations was 78%, but per-test trade counts are not in the text, and no stop was used. The filtered system returned about 7% a year with a 20% max drawdown, against 5.22% and a 55% max drawdown for SPY buy-and-hold. Source: https://c.stockcharts.com/articles/arthurhill/2016/12/systemtrader---testing-and-tweaking-an-rsi-mean-reversion-system-for-spy-qqq-and-ijr.html

**3. Drawdown trade-off in the same series (VERIFIED as published).** A 2018 follow-up reports the same family of system at a CAGR of 8.76% and a max drawdown of 9.33%, with drawdowns below -8% in 2008, 2012 and 2018. Adding an exit when the 5-day average crosses below the 200-day average cut CAGR to 7.29% and the max drawdown to -8.27%. The author says a risk-of-ruin stop does not improve performance but reduces the max drawdown. Source: https://articles.stockcharts.com/article/articles-arthurhill-2018-10-systemtrader---update-to-rsi-mean-reversion-strategy-and-dealing-with-the-dreaded-drawdown/ . The 2008 drawdown figure is the closest published index-level crisis number I found for this family, and it is still below -8%, not a full 2008 test.

**4. Short-term reversal has faded at the stock level (VERIFIED).** Blitz and colleagues (Robeco, 2023) say the classic effect has weakened steadily and has largely vanished in most regions. They say enhanced versions have stayed effective and earn more than double the risk-adjusted return of the classic version. They do not give a sample period or costs in the abstract. Sources: https://www.robeco.com/en-us/insights/2023/10/reversing-the-trend-of-short-term-reversal and https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4575689 . A Chicago Booth Review summary of a long-run study by Marrow and Nagel reports the one-month reversal effect grew less effective as investors caught on and weakened further after publication. https://www.chicagobooth.edu/review/2025/june/market-beating-stock-strategies-dont-last

**5. Counter-evidence for large caps (VERIFIED as an abstract-level claim, conflicting).** A Quantpedia summary describes a weekly long-short reversal on the 100 largest US stocks, net of Nomura cost estimates, and says net reversal profits were significant and positive over the most recent decade. The page does not give the Sharpe ratio, drawdown, sample dates or the date of the underlying paper. This is cross-sectional stock reversal, not index RSI(2), so it does not settle the Viko question. But it conflicts with the "largely vanished" reading and is the reason to test large caps rather than drop them. https://quantpedia.com/strategies/short-term-reversal-in-stocks

**6. Where the premium is earned: overnight (VERIFIED).** Lou, Polk and Skouras find that short-term reversal earns its premium overnight, not intraday. For the CRSP value-weighted index (1993–2013), they report an average overnight excess return of 0.55% a month and an intraday return of 0.38%. For the top 1% of NYSE stocks they say essentially all of the risk premium is earned overnight. For index futures, time-series momentum earns an overnight alpha of 1.40% and an intraday alpha not distinguishable from zero (1996–2016). Source: https://personal.lse.ac.uk/polk/research/TugOfWar.pdf . Implication for Viko: a buy-at-close, sell-later rule holds the overnight risk. CFD financing per night is charged against exactly the part of the return that pays. The lab must include financing per night, not only a round-trip fee.

**7. Reversal pays in turmoil, for a liquidity-provision reason (VERIFIED from abstract).** Nagel (2012, Review of Financial Studies) treats short-term reversal returns as a proxy for returns to liquidity provision. He finds those returns are highly predictable from the VIX and rise sharply in market turmoil, when liquidity supply is withdrawn. Source: https://econpapers.repec.org/RePEc:oup:rfinst:v:25:y:2012:i:7:p:2005-2039 (full text is paywalled; no sample period on the page). The practical meaning: the sleeve earns most when the market is most violently moving, so gap-through losses cluster in the same weeks.

**8. Trend's record in crises (VERIFIED as reported by the cited studies, hypothetical).** An AQR study of time-series momentum over 1880–2016 across 67 markets reports a net Sharpe ratio of 0.76 and says it performed well in eight of the ten largest drawdowns for a 60/40 portfolio. The same page reports losses of up to 25% over extended periods. A Hutchinson and O'Brien study finds trend returns weak for about four years after a global crisis. Sources: https://alphaarchitect.com/2018/02/time-series-momentum-aka-trend-following-the-historical-evidence/ . A Societe Generale CTA report (as reported by Hedgeweek) gives the SG Trend index +27.3% in 2022, while quoting the SG CTA index at +20.1% in the body and +20.2% in the summary. Source: https://hedgeweek.com/news/trend-followers-turn-leaders-ctas-deliver-record-returns-2022 . So trend's strongest years (2008 and 2022 in the published record) are not the years mean reversion is weakest. That is a reason to expect a diversifying pattern, not proof of one.

**9. IBS on country ETFs, 2009–2019 (VERIFIED as a weak source).** Pandey and Joshi test an IBS min-max rule on 16 country ETFs. The paper reports a Sharpe ratio of 2.91 for the min-max strategy at 100% time in market, and 3.90 for the best basket. Costs are a borrow rate of 0.01% a day; commissions are explicitly excluded and slippage is not modelled. There is no out-of-sample test, no trade count, no win rate and no annual return. The paper's own country label for one ticker is wrong. Treat it as no evidence of a tradable IBS edge. Sources: https://arxiv.org/pdf/2306.12434 and https://ideas.repec.org/p/arx/papers/2306.12434.html

**10. Academic-style validation claims in secondary sources (VERIFIED as claims, UNVERIFIED as results).** A CXO Advisory summary says Connors' tests used daily data from 1995 to 2007 and were hypothetical, with no transaction costs and no data-mining correction. It is paywalled and gives no numbers in the free text. Source: https://cxoadvisory.com/technical-trading/a-few-notes-on-short-term-trading-strategies-that-work . An Algo Trading Research post claims 394 trades (75.13% wins) for an ES and NQ dip-buy since 1997, with about 17 years after publication, but gives no costs, no CAGR and no out-of-sample split. Source: https://algotr.substack.com/p/this-2009-trading-strategy-still . Neither is usable as evidence.

**11. Trade-count arithmetic (COMPUTED).** At 73 trades in ten years, one index gives about 7.3 signals a year, or about 36 per five-year half. The 100-per-half gate therefore needs about three comparable series, which are correlated. A pass needs a pooled universe of indices and many large caps, with the correlation reported. An index-only sleeve will be **inconclusive** under the gate even if it works, which is an honest outcome to pre-register.

**12. Cost sensitivity of the vendor edge (COMPUTED, assumptions flagged).** Using the vendor's +0.124R gross and stop distances of 1.5% and 2.5% of price, a round-trip cost of 0.04% (the vendor's own commission basis) leaves +0.10R to +0.11R. A round-trip cost of 0.10% leaves +0.06R to +0.08R. A round-trip cost of 0.20% with a 1.5% stop erases the edge (-0.01R). Overnight financing at an assumed 8% to 12% a year costs about 0.03R to 0.10R per trade for 3 to 6 nights on a 2% stop. Both the cost and the rate are assumptions to check against Viko's `costs.ts`, which I did not read this round.

## c. Concrete ideas and pre-registrable specs

Each spec below is a candidate for `lab/research/README.md` before any code runs. All use daily bars, signals on the close, fills at the next bar's open, indicators computed only from bars up to the signal bar, and Viko's 70/30 time split per instrument.

### Spec MR-A1: index and sector ETF pullback, pooled

- **Universe:** US index CFDs or ETFs in Viko's data (S&P 500, Nasdaq-100, Russell 2000, Dow), plus broad sector and country ETFs for pooling. No single-name trades in this spec.
- **Eligibility:** close above the 200-bar simple average of closes.
- **Entry:** RSI(2) (Wilder) at or below 10 on the signal bar; fill at the next open. If the next open is already below the catastrophe stop, the fill is at that open.
- **Exit:** the first of (a) close above the 5-bar simple average of closes, (b) 10 bars held, (c) the catastrophe stop. Fills at the next open for (a) and (b).
- **Catastrophe stop:** entry fill minus 2.0 times ATR(14) computed on the signal bar. It must be at least 1.5 times ATR to meet Viko's rule. Stops execute intrabar; a gap through the stop fills at the open.
- **Position limits:** one position per instrument; no pyramiding; combined open-position cap per Viko's `MAX_OPEN` rule.
- **Costs:** Viko's `costs.ts` for CFD spread and commission, plus financing for every night held. Sensitivity at 2 times costs in the audit.
- **Gate:** 70/30 by time, per pooled instrument. Pass only if both halves show at least 100 trades, t of at least 2, and positive R after costs. If the pooled count is under 100 in either half, the result is "inconclusive", not a pass.
- **Outputs:** R per trade on each half, daily-return correlation with the wave-3 sleeve on the same days, worst single-trade R, and the share of trades that gapped through the stop.
- **Kill:** any half negative after costs, or a 2-times-cost result that is negative on the newer 30%.
- **Expectation:** based on the vendor's +0.12R gross and about 7 signals a year per index, do not expect large trade counts. Plan for an inconclusive or marginal result.

### Spec MR-B1: large-cap IBS plus RSI pullback

- **Universe:** US large caps, point-in-time top 100 by dollar volume each year. If historical constituents are not available, the test must say that results carry survivorship bias and cannot be adopted as they stand.
- **Eligibility:** close above the 200-bar simple average; minimum liquidity filter set in advance.
- **Three arms, all reported (no arm picked afterwards):** (i) RSI(2) at or below 10; (ii) IBS = (close minus low) over (high minus low) at or below 0.2; (iii) both. IBS on its own is included only so its edge can be tested, since the IBS literature is not verified.
- **Exit:** close above the 5-bar average, or 5 bars held, fill at the next open.
- **Catastrophe stop:** 2.0 times ATR(14), gap-aware, as in MR-A1.
- **Earnings:** skip any entry whose next 3 bars contain an earnings date, using a point-in-time calendar. Viko's Alpha Vantage calendar returned empty on the per-symbol call, so if no calendar is available, the test runs but results are labelled "earnings-exposed" and cannot pass.
- **Costs:** per-share or per-trade commission, half-spread, and nightly financing for longs; 2 times costs in the audit.
- **Gate:** as MR-A1. Report day-clustered t-statistics, because many large caps trigger on the same day in a sell-off, and the single-day count overstates independence.
- **Outputs:** the three arms side by side, the same-day cluster count, and the share of trades opened in the top decile of same-day signal count.

### Spec MR-C1: correlation and crash-window overlay on existing sleeves

This spec uses no new entries. It takes the daily R series from the wave-3 rule and from MR-A1 or MR-B1 on the same calendar days.

- **Metrics:** full-period correlation of daily R; correlation on days when the trend sleeve is in its own drawdown; combined 50/50 equal-risk Sharpe against each sleeve alone.
- **Pre-registered crash windows:** GFC, 2008-09-01 to 2009-03-09; COVID, 2020-02-19 to 2020-03-23; rate bear, 2022-01-03 to 2022-10-12. These dates are set here, not chosen after seeing results.
- **Pass:** the combined sleeve beats the trend sleeve alone on Sharpe on both halves; the window drawdown of the combined sleeve is not worse than trend alone by more than a limit set in advance; daily correlation below 0.3 on both halves.
- **Why it matters:** the 200-bar filter may make the sleeve trend-conditioned. This test shows whether that conditioning helps or just duplicates the wave-3 rule.

### Ideas set aside

- **Connors no-stop version:** rejected, because Viko needs a stop on every order.
- **IBS on country ETFs as published:** rejected for now. The only paper I read has no costs beyond borrow and no out-of-sample test.
- **RSI(5) with a golden-cross filter:** similar to the trend sleeve by construction. Only retest as part of MR-C1.

## d. Open gaps

1. **No price data here.** Every Viko-universe result needs the lab. Nothing above is a Viko finding.
2. **Pagonidis "The IBS Effect" not found.** Alvarez Quant Trading posts were not reached (no results returned). The Quantified Strategies IBS post is paywalled or behind a bot check, so its numbers are missing.
3. **2008, 2020 and 2022 RSI(2) trade-level results:** none found. The only crisis figures are the vendor year table (2020 -1.3%, 2022 +0.9%) and a drawdown above -8% in 2008 for the 2018-series system. These are not a trade-level test.
4. **Correlation of mean reversion with trend:** not measured in any source. This is the core open question and must come from the lab (MR-C1).
5. **Costs and financing:** I did not read Viko's `costs.ts`. The cost and financing figures in b.12 are assumptions and must be replaced with the repo's values.
6. **Survivorship bias:** a stock test on today's constituents overstates results. Point-in-time membership is needed.
7. **Earnings calendar:** the Alpha Vantage per-symbol calendar was empty on this plan, so MR-B1 needs another point-in-time source.
8. **Full texts not read:** Nagel 2012 (paywalled), the Robeco PDF, the Quantpedia source paper, and the Nasdaq-100 RSI(2) replication from round 1 (not re-checked).
9. **15-million-test RSI study:** from round 1, still unverified.

## e. Sources

- Backtrex, Connors RSI(2) S&P 500 (vendor backtest): https://backtrex.com/en/backtests/connors-rsi-2-sp-500
- StockCharts SystemTrader, RSI mean reversion on SPY, QQQ, IJR (2016): https://c.stockcharts.com/articles/arthurhill/2016/12/systemtrader---testing-and-tweaking-an-rsi-mean-reversion-system-for-spy-qqq-and-ijr.html
- StockCharts SystemTrader, update and drawdown (2018): https://articles.stockcharts.com/article/articles-arthurhill-2018-10-systemtrader---update-to-rsi-mean-reversion-strategy-and-dealing-with-the-dreaded-drawdown/
- Blitz, van der Grient, Honarvar, "Reversing the Trend of Short-Term Reversal" (Robeco, SSRN 4575689): https://www.robeco.com/en-us/insights/2023/10/reversing-the-trend-of-short-term-reversal and https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4575689
- Chicago Booth Review, on market-beating strategies and decay: https://www.chicagobooth.edu/review/2025/june/market-beating-stock-strategies-dont-last
- Quantpedia, short-term reversal in stocks: https://quantpedia.com/strategies/short-term-reversal-in-stocks
- Lou, Polk, Skouras, "A Tug of War: Overnight Versus Intraday Expected Returns": https://personal.lse.ac.uk/polk/research/TugOfWar.pdf
- Nagel, "Evaporating Liquidity" (RFS 2012), abstract page: https://econpapers.repec.org/RePEc:oup:rfinst:v:25:y:2012:i:7:p:2005-2039
- AQR time-series momentum summary, via Alpha Architect: https://alphaarchitect.com/2018/02/time-series-momentum-aka-trend-following-the-historical-evidence/
- Hedgeweek, SG CTA 2022 report: https://hedgeweek.com/news/trend-followers-turn-leaders-ctas-deliver-record-returns-2022
- Pandey and Joshi, "Using Internal Bar Strength as a Key Indicator for Trading Country ETFs" (arXiv 2306.12434): https://arxiv.org/pdf/2306.12434 and https://ideas.repec.org/p/arx/papers/2306.12434.html
- CXO Advisory, Connors short-term trading summary (paywalled): https://cxoadvisory.com/technical-trading/a-few-notes-on-short-term-trading-strategies-that-work
- Algo Trading Research, ES/NQ dip-buy post: https://algotr.substack.com/p/this-2009-trading-strategy-still
- Computation: `/home/claude/research3/calc/07-mr-calc.py` (arithmetic on the published figures above; no price data).
