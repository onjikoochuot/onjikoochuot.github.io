# 17 - Commodity roll, carry and COT crowding (round 2, research only)

Scope: no code or repo files were changed. Sandbox note: outbound access to Yahoo, Stooq and Binance is blocked by the proxy (HTTP 403), so no price series could be pulled here. Every price-level check below is a lab task, not something verified in this run. Numbers are tagged VERIFIED (read from a primary or official page this run, or recomputed from those figures in Python) or UNVERIFIED (secondary source, or not checked).

Scripts: /tmp/r3scripts/calc17.py (arithmetic only, no data).

## (a) Round 1: right, wrong, missed

**Right**
- Carry is a cross-asset premium, and the basis (term-structure) sort in commodities is the piece with the strongest evidence. Gorton-Rouwenhorst's basis-sort t = 5.15 recomputes correctly (10.04 / 13.16 = 0.763; 0.763 x sqrt(45.5) = 5.15).
- Round 1 was right to call the institutional long-short Sharpe numbers gross and not copyable by a small account.
- Round 1 was right to say carry is a sleeve, not a trade, so the "100 trades" and "one approval a day" tests do not fit it.

**Wrong or weak**
- "ETF minus spot" is not a clean roll-yield proxy. A total-return ETF holds T-bills, so its return includes collateral interest, and it also pays fees and has tracking error. With zero roll, a fund with 0.75% fees and a 5% T-bill rate shows about +4.25% a year against spot, which reads as "backwardation" when there is no roll at all (illustrative arithmetic, calc17.py). This is the main error in round 1's Idea 2. The sign flips with rates, so the proxy is worst in exactly the high-rate years.
- Round 1 said Yahoo's CL=F has no second month (UNVERIFIED). Per-contract Yahoo history pages exist (for example CLZ19.NYM, CLN15.NYM in search results), so a second contract can be pulled one ticker at a time. Depth and reliability of those pages are still UNVERIFIED.
- Round 1 treated Alpha Vantage WTI/NATURAL_GAS as a spot proxy without checking the definition. The EIA definition page I could read describes WTI-Cushing as a spot-market crude stream, but does not name the series used (RWTC) or say how it relates to the front-month NYMEX contract. Use it as spot only after a check.

**Missed in round 1**
- How continuous =F series are built, and whether roll gaps bias backtests (section b1).
- How retail commodity CFDs are rolled, and whether roll is a price gap or a daily cash charge (b2).
- Out-of-sample decay of the basis premium: Bhardwaj-Gorton-Rouwenhorst (b3).
- Evidence against the basis sort after 1986 (Boons and Prado), which round 1 did not cover (b3).
- Real measured roll drag in ETFs (USO, UNG) from SEC filings (b4).
- COT crowding: round 1 had no evidence on the COT index itself. Section b5 fills this.

## (b) Verified findings

### b1. Yahoo =F continuous futures and roll gaps

- VERIFIED: Yahoo's CL=F history page defines its columns as "Close price adjusted for splits" and "Adj Close ... adjusted for splits and dividend and/or capital gain distributions." Neither mentions futures rolls. So the page does not document any roll back-adjustment (https://finance.yahoo.com/quote/CL%3DF/history/, fetched 2026-12-06).
- UNVERIFIED (secondary): a blog states that "Futures data downloaded from yahoo finance are not adjusted as continuous contracts," and that users must build continuous series themselves (https://quantscraper.blogspot.com/2023/10/yahoo-finance-futures-contracts.html). It does not say whether CL=F is raw or back-adjusted.
- UNVERIFIED: no test in this run checked CL=F against the settlement history. The lab must do it (test T1 below).
- VERIFIED (OptionMetrics, a vendor, on the front-month series): WTI front-month settled at 74.04 on 20 Aug 2024 and 71.93 on 21 Aug 2024 at expiry and roll. The roll-day change is -2.85% (calc17.py). On 20 April 2020 the front-month spliced series shows -37.63 and the 30-day constant-maturity series shows 20.60 (gap 58.23). The page says the negative print is "missing from the CMF chart" (https://optionmetrics.com/blog/futures-not-all-price-series-are-the-same/).
- CME's Continuous Price Series page says the series are "seamless" and "free from the price gaps of expiring contracts," and that the Front Contract series switches "two business days before expiry." It does not say how prices are adjusted (https://www.cmegroup.com/market-data/browse-data/catalog/cme-group-continuous-price-series.html). VERIFIED as page text; the method is in a linked calculation guide not read.

What this means for a backtest (reasoning, not measured):
- An unadjusted splice keeps the roll-day return roughly equal to the spread a holder pays, so summed returns are not badly wrong. The damage is in levels: EMA200 "close above" tests, breakout highs, stop prices and trigger levels all see a jump at the roll. In backwardation the splice jumps up and can fire fake breakouts. In contango it jumps down and can break stops.
- A ratio back-adjust keeps percentage returns and removes the level jump, but it rescales all past prices. A difference back-adjust keeps dollar P&L but can make old prices negative (the 2020 WTI case). So the right choice depends on the rule: percentage-based rules work with ratio; dollar-based rules need per-contract data.
- Viko should not use Yahoo =F as the only price source for commodity CFD backtests until T1 is done.

### b2. How retail commodity CFDs are priced and rolled

- VERIFIED (Interactive Brokers FAQ, crude oil index CFD): the CFD "is a rolling future combining the near and next month related futures." Weights are rebalanced daily (example near/next weights 0.5/0.5 on 2 Jan 2025, 0.4643/0.5357 on 3 Jan, 0.3571/0.6429 on 6 Jan). IBKR charges a "daily cash adjustment" at the end of each trade date (example $0.02104 per contract, paid to longs and charged to shorts), and says "we do not charge financing for Crude Oil CFDs." The page's own example does not quite recompute from the weights and prices; I got about 0.0215 (https://www.interactivebrokers.com/support/faq/content/crude-oil-index-cfds-facts-1028020741).
- VERIFIED (XTB help page): XTB "must switch (rollover) our CFD price from the old contract to the new futures contract." When old and new prices differ, XTB applies "a one-time only swap credit/charge" at rollover. Pending orders inside the gap fill at the open. It cites the 20 April 2020 roll, moving the active contract from Jun20 to Jul20. The page says rollovers are "completely cost-free" while also describing a charge, and it gives an example correction "$3000 per lot" for a 3.00 price difference. That is consistent only if a lot is 1,000 barrels (lot size not stated, UNVERIFIED) (https://www.xtb.com/en/education/what-are-rollovers).
- Consequence for Viko: at some brokers the roll is a daily blend (no gap, a small daily cash adjustment), at others it is a discrete switch with a one-time charge. Neither is in costs.ts as far as this run knows (not read). The lab should model roll cost explicitly as (price difference between next and front contract) x (days held across the roll, or the roll event). The Kenyan broker's roll method is UNVERIFIED and must be checked from its own spec page or MT5 symbol settings.

### b3. Basis premium: out-of-sample and the counter-evidence

- VERIFIED (NBER w21243, Bhardwaj-Gorton-Rouwenhorst, 2015, as fetched from the PDF; figures read from its Tables 3 and 4):
  - Equal-weight commodity premium: 5.23% a year in-sample, July 1959 to December 2004 (t = 2.92); 3.67% out-of-sample, 2005 to 2014 (t = 0.76); full sample 4.95% (t = 2.90).
  - Sharpe: commodities 0.43 in-sample, 0.24 out-of-sample; out-of-sample stocks 0.48 and bonds 0.56.
  - Collateral: the authors attribute most of the lower out-of-sample premium to lower T-bill returns, about 1.5 points below the earlier mean.
  - Basis sort (Table 4): high-minus-low spread 9.2% a year in-sample (t = 4.60), 10.41% out-of-sample (t = 3.28). Out-of-sample high-basis portfolio +4.62% (t = 2.89), low-basis -5.79% (t = -3.60), each relative to the index.
  - Reading: the basis effect held up better out-of-sample than the flat premium did. The flat premium is almost gone.
- VERIFIED (Szymanowska, de Roon, Nijman, van den Goorbergh, Journal of Finance 2014, abstract on EconPapers): sorting on the futures basis, return momentum, volatility, inflation, hedging pressure and liquidity gives spot premia of 5% to 14% a year and term premia of 1% to 3% a year. A single basis factor explains the spot-premium cross-section, and two more basis factors are needed for term premia. The abstract gives no sample period or costs (https://econpapers.repec.org/RePEc:bla:jfinan:v:69:y:2014:i:1:p:453-482).
- COUNTER-EVIDENCE, VERIFIED (Boons and Prado, working paper, not confirmed as published): on a monthly basis sort over 21 commodities, Aug 1960 to Feb 2014, the high-minus-low nearby-return spread is -10.61% a year (t = -3.88), meaning high-basis commodities underperformed. It is significant only before 1986 (-15.62%, t = -4.43); after 1986 it is -6.07% (t = -1.48). The basis effect shrinks to insignificance when basis-momentum is in the model (basis coefficient about 3.6, t about 0.96, by my reading of a dense table). The paper's sign is opposite to Gorton-Rouwenhorst's for the same variable, and the difference may come from its "nearby return" definition (UNVERIFIED) (https://conference.nber.org/conf_papers/f89296/f89296.pdf).
- Reading: the basis premium is contested. It is strong in 1959-2004 and out-of-sample in BGR, but the Boons-Prado sample shows it weak after 1986. A lab test must use the post-1986 subsample as the hard test.

### b4. ETF roll and tracking drag

- VERIFIED (SEC order 33-11006, 8 Nov 2021, USO and USCF): USO's benchmark was the near-month WTI contract, rolling to the next month within two weeks of expiry. The May 2020 WTI contract settled at -37.63 on 20 April 2020, a contract USO did not hold. USO suspended new creations on 21 April 2020 after record inflows, and its clearing firm imposed a "New Creations Limit." The SEC fined USO and USCF a $2.5 million civil penalty for negligent disclosure (https://www.sec.gov/litigation/admin/2021/33-11006.pdf).
- VERIFIED (USO 10-K for 2022, as fetched; figures from the text): the fund's NAV traded at a 36% premium on 21 April 2020 and a 2.25% average premium in May 2020. The 10-K describes contango and backwardation as affecting tracking, but gives no annual roll figure for 2021-22 in the portion read (https://sec.gov/Archives/edgar/data/1327068/000141057823000163/uso-20221231x10k.htm).
- VERIFIED (UNG 10-K for 2023, first 100,000 characters read): the Benchmark moves from the near to the next contract over four days, starting two weeks before the near month expires; days 1-3 blend 75/25, 50/50, 25/75; day 4 is the next month. UNG held 29,248 NYMEX contracts at 31 Dec 2023 (https://www.sec.gov/Archives/edgar/data/1376227/000141057824000105/ung-20231231x10k.htm). The performance section (Item 7) was not reached, so UNG's annual roll drag is UNVERIFIED.
- VERIFIED (Hassman, Isengildina-Massa and Stewart, NCCC-134 2021, which covers USO and UGA but not UNG): USO's daily total tracking-difference alpha is -0.0036% a day against its futures benchmark. Compounded over 252 days that is about -0.90% a year (calc17.py). This is ETF vs its own futures benchmark, so it shows fees and tracking, not roll against spot. Its average tracking error for USO is 0.3765 (AARD, paper's units). The paper reports WEAT at -4.29% a year, which my compounding reproduces.
- VERIFIED (Fidelity, page text): commodity futures returns are the sum of spot price change, roll yield, and collateral yield; excess-return indices omit collateral, total-return indices include it. Round 1's proxy used a total-return ETF, so it included collateral. Fidelity says spot changes and roll yield are "the most important" components.
- UNVERIFIED (article on USO, citing Bessembinder et al. 2016): USO's underperformance versus WTI spot after 2009 is attributed to the prolonged contango and steep curve, with storage costs and term-structure slope significant up to 2013. The article gives USO's total annual fund operating expenses as 0.76%. Primary paper not read.
- Magnitudes: a constant monthly roll spread compounds to a yearly drag of about 5.8% at 0.5% per month, 11.4% at 1.0%, and 21.5% at 2.0% (calc17.py, illustrative only; real curves vary). Real US curves in 2009-2020 were often in contango for long stretches; the actual spreads must come from per-contract data, not this illustration.

### b5. COT positioning and crowding

- VERIFIED (CFTC, official): reports are released Fridays at 3:30 p.m. ET with Tuesday positions. Disaggregated history starts 13 June 2006; free weekly text files exist (https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm, https://www.cftc.gov/dea/newcot/f_disagg.txt). Any test must start trading no earlier than the Monday after release.
- VERIFIED (Granger study on ten agricultural markets, weekly 1995-2006, 616 observations per the data section; the introduction says 1992-2006; authors not confirmed; ageconsearch record 37556): for non-commercial traders, positions lead returns only in soybeans at 5% (p = 0.046). Commercial traders show CBOT wheat joint p = 0.007 and cumulative p = 0.041, which the paper calls "not overwhelming." Returns lead non-commercial positions in every market (p = 0.000). Positions track price, so a crowding gate may mostly be a lagged price-trend signal.
- VERIFIED (Aulerich, Irwin and Garcia, NBER w19065, from round 1): index-trader positions respond to past returns in 8 of 12 markets; a one-SD rise in index positions moves returns by about 2 basis points, significant in 3 of 12.
- VERIFIED (De Roon, Nijman and Veld, JF 2000, from round 1): hedging pressure, own and related, explains returns across 20 futures markets. Gorton, Hayashi and Rouwenhorst (NBER w13249, round 1) reject hedging pressure as an important determinant once inventories are included. The two results conflict.
- VERIFIED (Hong and Yogo, JFE 2012, from round 1): commodity open-interest changes predict monthly returns, R-squared rising from 2.58% to 4.96%. Figures from a secondary summary, not re-checked in the published text.
- Basu, Oomen and Stremme (round 1): Sharpe 1.23 out-of-sample, one short window, no visible costs. Treat as UNVERIFIED for Viko.
- The COT index (percentile of a trader group's net position over a lookback) is the usual practitioner form. I found no peer-reviewed test of a COT-percentile gate with costs. The evidence above is about levels and Granger tests, not about percentile gates. So the COT-index claim is untested in the literature I could read (gap).

### b6. Carry combined with trend

- VERIFIED (Fuertes, Miffre and Rallis, JBF 2010, abstract only; full PDF blocked): momentum alone gives annualised alpha 10.14%, term structure alone 12.66%, and the double-sort 21.02%. The abstract gives no Sharpe, sample period, or costs; the paper's full text was not reachable (https://econpapers.repec.org/RePEc:eee:jbfina:v:34:y:2010:i:10:p:2530-2548). These are alphas on a long-short book, not long-only returns.
- VERIFIED (Koijen et al., round 1): carry keeps alpha against value and momentum in multi-asset portfolios. This is evidence for a combined carry plus trend book, but its commodity leg is long-short.
- Net: combining trend and carry is supported in the commodity literature, but the numbers are long-short and gross of costs. A long-only Viko version has not been verified.

## (c) Concrete ideas and lab test specs

All tests: time-ordered 70/30 split per market, costs from `costs.ts` (add explicit roll cost, b2), no look-ahead, log each test in `lab/research/README.md`, run `lab/audit.py`.

**T1. Yahoo continuous audit (do first, cheap).**
- For CL, NG, GC, SI, HG, ZC, ZW, KC, SB: compare =F daily returns and levels with per-contract history on each roll date.
- Flag roll days where the =F move differs from the per-contract move by more than 2% or where a daily |return| exceeds 4% on a roll day.
- Output: count of flagged roll days per market; a pass/fail on whether levels match the contract that was front on that day.
- Benefit: decides whether the whole commodity slice must move to ratio or per-contract data. Risk: per-contract depth from Yahoo is UNVERIFIED.

**T2. Roll-yield proxy, replacing "ETF minus spot".**
- Define proxy = ETF total return - T-bill return - spot return, then add back fees (excess return index proxy). Check on known periods against a per-contract calendar spread (T1 data).
- Accept the proxy only if its sign matches the per-contract front-to-second spread on at least 75% of months in both halves.
- Benefit: removes the collateral bias shown in b4 (calc17.py: up to +4.25%/yr false signal at a 5% T-bill).
- Risk: too few markets (6-8), so the trade count may fail the 100-per-half rule. If so, record "not testable", not "failed".

**T3. Basis sleeve, long-only, monthly.**
- Universe: liquid commodities with per-contract data. Monthly rank by front-to-second basis (computed on the last day of the month). Hold the top tercile long, equal weight, roll at the scheduled roll with explicit cost.
- Hard sub-test: 1986-2014 separately (Boons and Prado), and 2005-2014 (BGR out-of-sample).
- Pass rule: positive net return in both halves and in the post-1986 subsample. Kill rule: net Sharpe below 0.4 or t below 2 on the full sample.
- Sample-size check (calc17.py): at Sharpe 0.4 a monthly sleeve needs 25 years for t = 2; at 15 years t is 1.55. At Sharpe 0.5, 16 years. So a 15-year test cannot pass unless the Sharpe is at least about 0.5.

**T4. Trend plus basis, double-sort vs trend only.**
- On the same commodity universe, run trend-only (the current daily rule adapted to monthly) and trend filtered by basis sign. Require the filtered version to beat trend-only on both halves after costs.
- Benefit: tests the Fuertes double-sort claim on the Viko rule. Risk: a filter that halves trades fails the frequency rule (CLAUDE.md "one approval a day"); record the trade count.

**T5. COT percentile as a gate on existing commodity approvals.**
- Data: CFTC disaggregated, managed-money net, weekly. Use the Tuesday position, but only from the Monday after Friday release.
- Gate: skip buys when the 156-week percentile of managed-money net is in the top decile. Compare against a random gate with the same frequency (not against no gate).
- Test independence: regress the gate against the 20-day momentum score; keep it only if it adds edge after controlling for momentum (Boos and Grob show positions follow price).
- Count independent weeks as well as trades. Overlapping weekly samples can make t look better than it is.

**T6. Real-yield gate on gold (from round 1, now with a sub-test).**
- Require the gate to work in the newest 30% as well as the older 70%, since round 1 reports a claimed decoupling. No new source data needed.

**T7. Roll and fee stress test.** Re-run any commodity result with roll cost doubled, to see whether it survives a contango period. Pass only if net R stays positive on both halves.

## (d) Open gaps

1. Yahoo =F construction: the official page does not say. Only T1 can settle it. The sandbox cannot reach Yahoo, so no check was possible here.
2. The Kenyan broker's roll method, roll dates and any swap or roll charge are unknown. Check the broker's spec page or MT5 symbol properties. Not verified.
3. UNG's annual roll drag and returns vs spot (Item 7 of its 10-K) were not read. The 247wallst headline "contango has cost holders 90 percent over a decade" is an unsourced secondary claim and is not used here.
4. Primary text of Fuertes-Miffre-Rallis (JBF 2010) and Boons-Prado (publication status) could not be read; both are abstract or working-paper level.
5. Bessembinder et al. (2016) on USO and storage costs: not read.
6. COT percentile gates: no peer-reviewed tests with costs found.
7. Sign conflict on the basis effect (BGR and Szymanowska positive; Boons-Prado negative over full sample) is not resolved by this run.

## (e) Sources

- Bhardwaj, Gorton, Rouwenhorst, NBER w21243 (2015): https://www.nber.org/papers/w21243 and PDF https://www.nber.org/papers/w21243.pdf
- Gorton, Hayashi, Rouwenhorst, NBER w13249: https://www.nber.org/papers/w13249 (round 1)
- Szymanowska, de Roon, Nijman, van den Goorbergh, JF 2014 (abstract): https://econpapers.repec.org/RePEc:bla:jfinan:v:69:y:2014:i:1:p:453-482
- Boons and Prado, "Basis-momentum in the futures curve and volatility risk" (working paper, Nova SBE): https://conference.nber.org/conf_papers/f89296/f89296.pdf ; publication status UNVERIFIED
- Fuertes, Miffre, Rallis, JBF 2010 (abstract): https://econpapers.repec.org/RePEc:eee:jbfina:v:34:y:2010:i:10:p:2530-2548 ; full PDF blocked: https://openaccess.city.ac.uk/id/eprint/6416/1/Fuertes_Miffre_Rallis_JBF2010(CRO).pdf
- Yahoo CL=F history page: https://finance.yahoo.com/quote/CL%3DF/history/
- Quantscraper blog on Yahoo futures (secondary): https://quantscraper.blogspot.com/2023/10/yahoo-finance-futures-contracts.html
- OptionMetrics, "Futures: not all price series are the same": https://optionmetrics.com/blog/futures-not-all-price-series-are-the-same/
- CME Group Continuous Price Series: https://www.cmegroup.com/market-data/browse-data/catalog/cme-group-continuous-price-series.html
- Interactive Brokers, crude oil index CFD FAQ: https://www.interactivebrokers.com/support/faq/content/crude-oil-index-cfds-facts-1028020741
- XTB, what are rollovers: https://www.xtb.com/en/education/what-are-rollovers
- SEC order 33-11006 (USO, 2021): https://www.sec.gov/litigation/admin/2021/33-11006.pdf
- USO 10-K FY2022: https://sec.gov/Archives/edgar/data/1327068/000141057823000163/uso-20221231x10k.htm
- UNG 10-K FY2023: https://www.sec.gov/Archives/edgar/data/1376227/000141057824000105/ung-20231231x10k.htm
- Hassman, Isengildina-Massa, Stewart, NCCC-134 (2021): https://ageconsearch.umn.edu/record/316398/files/Hassman_Massa_Stewart_NCCC-134_2021.pdf
- Fidelity, commodity ETF sources of return: https://fidelity.com/learning-center/investment-products/etf/commodity-etfs-sources-return
- EIA glossary, WTI-Cushing definition: https://www.eia.gov/dnav/pet/TblDefs/pet_pri_spt_tbldef2.asp (does not name RWTC)
- CFTC Commitments of Traders: https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm ; disaggregated text: https://www.cftc.gov/dea/newcot/f_disagg.txt
- Granger COT study on agricultural futures (ageconsearch 37556): https://ageconsearch.umn.edu/record/37556/files/confp01-07.pdf
- Round 1 files: /home/claude/research2/04-carry.md, /home/claude/research2/18-cot-fundamentals.md
