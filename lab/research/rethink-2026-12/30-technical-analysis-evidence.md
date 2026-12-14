# 30 - Scientific evidence on technical analysis, and what it means for Viko

Scope: Elliott Wave, Fibonacci, Wyckoff / volume-spread analysis, chart patterns, moving-average and trading-range rules, data-snooping corrections, and what still holds. Research only. No code or repo files were touched.

Search note: about 30 searches and fetches. Several pages were blocked by the fetch tool (Bulkowski's main page, the Lo-Mamaysky-Wang and Park-Irwin pages on an earlier URL, and the SSRN page for Faber 2007). Those gaps are marked below. Where I could only reach a secondary summary, I say so.

## 1. Findings, with sources

**Moving-average and trading-range rules (Brock, Lakonishok, LeBaron 1992).** The original paper tested two rules, a moving-average rule and a trading-range break rule, on the Dow Jones index from 1897 to 1986. Its abstract reports that the rules' returns are inconsistent with random walk, AR(1), GARCH-M and EGARCH null models. Buy signals beat sell signals, and returns after buy signals were less volatile. Returns after sell signals were negative. Source: https://econpapers.repec.org/RePEc:bla:jfinan:v:47:y:1992:i:5:p:1731-64

**Data snooping (Sullivan, Timmermann, White 1999).** This paper extended the BLL universe to 7,846 rules. The best in-sample rule, a five-day moving average, earned an annualised 17.2% over 1897 to 1996. Its White Reality Check p-value was effectively zero. Out of sample (1987 to 1996), the rule picked at end-1986 returned 2.8% with a nominal p-value of 0.322. The best rule within 1987 to 1996 had a bootstrap-adjusted p-value of 0.341. The authors conclude that the best rule is not statistically significant at standard levels. The S&P 500 futures test over 1984 to 1996 also found no evidence of outperformance. Source: https://www.fmg.ac.uk/sites/default/files/2020-11/dp303.pdf (the LSE and Econpapers pages for the same paper confirmed the publication, but gave no numbers).

**Repeat test with false discovery rate and costs (Bajgrowicz and Scaillet 2012).** The authors tested rules on Dow daily data from 1897 to 2011, using a false-discovery-rate correction instead of the older bootstrap. Their persistence tests show that an investor could not have picked, in advance, the rules that later did best. Once realistic transaction costs are included, the in-sample profit is fully offset. Their stated conclusion is that the economic value reported for early periods is seriously in doubt. Source: https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491 and the working paper summary at https://ideas.repec.org/p/chf/rpseri/rp0805.html (the working paper gives 1897 to 2008; the journal version 1897 to 2011).

**Chart patterns (Lo, Mamaysky, Wang 2000).** The authors used kernel regression to find pattern shapes in US stock prices from 1962 to 1996. They report that several technical indicators add information beyond the unconditional return distribution. The abstract names head-and-shoulders and double bottoms as tested patterns but gives no effect sizes. I could not reach the full paper, so I cannot give per-pattern numbers or cost-adjusted returns. Source: https://www.nber.org/papers/w7613 (abstract only).

**Review of the whole literature (Park and Irwin 2007).** The journal abstract, in its published form, counts 95 modern studies: 56 positive, 20 negative and 19 mixed. The farmdoc summary of the same review counts 92: 58 positive, 24 negative and 10 mixed. The two counts differ, so I cite both rather than choose one. Both say most studies have testing problems, including data snooping, ex post selection of rules, and poor estimates of risk and costs. Both also say the profitability question cannot be settled until these are fixed. Sources: https://econpapers.repec.org/RePEc:bla:jecsur:v:21:y:2007:i:4:p:786-826 and https://farmdoc.illinois.edu/publications/the-profitability-of-technical-analysis-a-review

**Fibonacci.** Evidence is thin. A 2022 study (Financial Innovation / PMC) tested Fibonacci retracement entries on ten US energy stocks and four energy cryptocurrencies from November 2017 to January 2020, about 543 days per stock. Its system beat buy-and-hold for stocks overall, but the best Sharpe ratio was only 0.139. Adding a 50-day moving-average crossover cut trades and did not help. Crypto results were unreliable because the rule made very few trades. One stock entry in the table (OXY, -770%) looks like a data error. Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC8752186 (single study, small sample). A secondary summary (evidencefinance.neocities.org) reports a Dow test by Batchelor and Ramyar (2006) that found no Fibonacci clustering beyond chance over 1914 to 2002. I did not verify the original paper.

**Support and resistance (Osler 2000, FRBNY).** Osler examined support and resistance levels supplied by six foreign-exchange firms and found they help predict intraday trend interruptions. The strength of the effect varies across exchange rates and firms. This is the most credible objective evidence I found for "levels" as a concept, but it concerns intraday FX, not daily equities, and it does not test Fibonacci levels specifically. Source: https://www.newyorkfed.org/research/epr/00v06n2/0007osle (abstract only).

**Elliott Wave.** I found no peer-reviewed test of Glenn Neely's method. The secondary summary at https://evidencefinance.neocities.org/elliotwave reports: blinded analysts looking at the same charts agreed on wave counts with a Cohen's kappa of 0.42, which is moderate; analyst confidence had about zero correlation with forecast accuracy; coded Elliott rules backtested out of sample with costs found no sustainable alpha (Aronson 2006); and an audited newsletter record (Prechter, Hulbert Financial Digest, April 2002 to 2012) returned an annual average of -18.1% against +12% for the S&P 500. I could not verify these primary sources. Even taken at face value, they cut against the wave count as an entry signal.

**Bulkowski's pattern statistics.** Bulkowski's site publishes rankings, not raw percentages. A "failure" is a move of less than 5% beyond the breakout price before reversal. Example rankings: rounding bottom ranks 1 (best) for fewest failures; rising wedge ranks 36 (worst) for failure and performance. The page was last updated 2020 and gives no cost adjustment, no out-of-sample test and no significance test. Source: https://www.thepatternsite.com/id84.html. The main site (thepatternsite.com) was blocked for my fetch.

**Wyckoff and volume-spread analysis.** I found no academic test with a sample, method and result. The secondary summary at https://evidencefinance.neocities.org/wyckoff says that Wyckoff-coded backtests in the literature generally fail to beat buy-and-hold, but it names no study and gives no figures. Treat this as a gap, not a finding.

**Trend and momentum (what does have support).** AQR's summary of Hurst, Ooi and Pedersen reports a time-series momentum rule that was profitable from about 1880 to 1990 across equity, bond, commodity and currency markets. The page gives no net-of-fee figures. Source: https://www.aqr.com/Insights/Research/Journal-Article/A-Century-of-Evidence-on-Trend-Following-Investing. Neely, Rapach, Tu and Zhou (Management Science 2014) report that technical indicators have significant predictive power for the equity risk premium both in and out of sample, and that they complement macro variables over the business cycle. Source: https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2013.1838 (abstract only; sample and benchmark not checked). Faber's 10-month moving-average study (2007) was blocked, so I cannot confirm its numbers.

## 2. Evidence quality

- **Strongest:** Brock et al. 1992 and the Sullivan et al. 1999 reality check. Same data, same universe, and the second one shows that the in-sample result did not survive. Bajgrowicz and Scaillet add false-discovery control and costs. Together they say: simple moving-average and range rules worked in the sample used to find them, and not clearly after that.
- **Medium:** Lo et al. 2000 (large sample, but abstract only, no effect sizes, and claims of "incremental information" are not the same as a tradable edge). Park and Irwin (a survey, with inconsistent counts). Neely et al. 2014 (abstract only).
- **Weak:** Bulkowski (rankings, no cost or significance). Fibonacci (one small study, plus a secondhand Dow test). Elliott (secondary summaries, one practitioner track record).
- **Absent:** Wyckoff / volume-spread analysis. No credible objective test found.

Two common problems apply to almost all of this literature: many rules were tried and only the best reported (data snooping), and transaction costs were often omitted or set too low. Viko's own lab numbers already address the second problem, which is one reason its results are more believable than most published studies.

## 3. What remains valid today

1. Trend-following on broad markets has the best long-run support. The effect is about persistence of price moves, not about any specific chart shape.
2. Simple moving-average rules on a single index no longer show a reliable edge after costs and correction for the number of rules tried.
3. Pattern labels (head-and-shoulders, wave counts, Fibonacci levels, Wyckoff phases) have little independent evidence. Several of their defining features depend on the analyst, and blinded agreement is only moderate.
4. The Viko result (+0.23R after costs on daily, buy-only, wave-3 above EMA200) is the sort of result a trend filter alone would produce. The wave-3 condition has not been shown to add anything. The obvious next step is to test the trend filter by itself.

## 4. Verdict

Do not keep Elliott Wave or Wyckoff as the core of the engine. Demote them to an explanation layer, which the owner can read on a chart, and remove them from the approval rule unless an ablation shows they add edge on both the 70% and 30% halves of the data, with at least 100 trades in each. Make a trend and regime filter the core. This follows the evidence and also the project's own rule that a trading rule changes only on out-of-sample evidence after costs.

## 5. New ideas for Viko (concrete)

**Idea 1: Ablation ladder for the approval rule.** Run the same exit (whole position at target 2 or trailing stop, per `SPLIT_AT_T1`) on four entry rules: (a) close above EMA200 only, daily, buy-only; (b) (a) plus ATR-based stop of at least 1.5x; (c) (b) plus wave-3; (d) (b) plus a Wyckoff-type volume condition. Report trades, win rate, R after costs, and t-stat for each, on the 70% and 30% splits, per market type.
- Benefit: tells the owner whether the wave layer earns its place. If (a) or (b) matches (c), the approval rule is simpler and gives roughly the trade frequency the owner wants (about one a day).
- Risk: the trend filter alone may give more trades in strong bull periods and worse results in choppy ones. The regime breakdown in `lab/audit.py` should show this.
- Test: add the four variants to `lab/research/README.md` before running. Keep costs from `costs.ts`.

**Idea 2: Multiple-testing ledger and reality check.** Count every rule, filter and threshold Viko's lab has tried (the README log makes this possible). Apply a bootstrap reality check (White) or a false-discovery-rate correction (Bajgrowicz and Scaillet) to the best result across that set, not only to the single rule being shipped.
- Benefit: a direct check on whether +0.23R survives the search that produced it. Ignoring the search count is the main reason published technical rules fail to replicate.
- Risk: the correction may remove the edge entirely. That is a useful answer, not a failure.
- Test: block bootstrap over trades, sorted by entry date, on the 30% newest data only. Report the adjusted p-value.

**Idea 3: Trend-following across the whole universe, not one signal per market.** Following Hurst, Ooi and Pedersen, build a portfolio that holds each market only when its own trend is up, sized by inverse volatility (so each market contributes similar risk), with a cap on total open positions (`MAX_OPEN` = 5).
- Benefit: spreads risk across roughly 300 markets and is closer to what the long-run literature supports. Could also produce a steadier equity curve for the small account than single-trade approvals.
- Risk: fewer, larger-looking decisions for the owner; may conflict with the wish for about one approval a day. Costs for the many small positions must be modelled carefully.
- Test: lab run with `costs.ts`, 70/30 split by time, Monte Carlo per `lab/audit.py` (flag if 95th-percentile drawdown above 20% at default risk).

**Idea 4: Replace pattern labels with a blinded reproducibility check.** Give two independent code paths (or two parameter sets) the same candles and measure how often they agree on wave-3 or pattern labels. Measure whether labels that agree have better outcomes than labels that do not.
- Benefit: a cheap, objective test of whether the wave count is a stable signal or analyst noise. The literature suggests agreement will be modest (kappa around 0.4 for human analysts).
- Risk: code agreement is not the same as predictive value. A label can be stable and still useless.
- Test: pure code, no hand labels. If agreement does not lift outcomes, drop the label from the rule.

**Idea 5: Use levels as exit or risk tools only, and test them.** Osler's result suggests support and resistance levels can predict intraday interruptions. Test previous highs and lows, and round numbers, as stop-placement or target levels in Viko's trade management. Do not use Fibonacci ratios as entries unless they beat a plain high/low level.
- Benefit: low cost to test; could reduce stop-outs at obvious levels. Keeps the chart explanation the owner likes.
- Risk: the evidence is for intraday FX, not daily equities. The effect may be too small to survive costs.
- Test: compare exit R with stops at ATR multiples only versus stops placed beyond a prior swing level, same entries, both splits.

**Idea 6: Macro or regime gate, tested for complementarity.** Neely et al. report that technical signals and macro variables complement each other over the cycle. Add a simple regime label (for example, index above its 200-day average and falling volatility) and test whether the wave-3 or trend entries do better in one regime.
- Benefit: could explain the owner's losing periods and reduce trades in bad regimes.
- Risk: regime labels are easy to overfit. Only use one or two, fixed in advance.
- Test: pre-register the regime definition in the README before running. Report the split on both halves.

**Idea 7: Cost-first sweep.** Bajgrowicz and Scaillet find that costs fully offset early in-sample profits. Run a sweep of round-trip cost assumptions (for example, 1x, 2x and 3x the `costs.ts` figure) on the current rule, and find the cost level where R after costs reaches zero.
- Benefit: shows how much slippage margin the edge has. Important for a small account trading on a phone, where spreads and gaps are larger.
- Risk: none beyond compute time. Uses the existing audit (double-cost test) and extends it.
- Test: report the break-even cost multiple per market type.

## 6. Gaps and what I could not verify

- Lo, Mamaysky and Wang: pattern-level numbers and costs. Full paper not reached.
- Bulkowski main site and his raw success rates: blocked. Only the ranking page was read.
- Faber 2007 (10-month moving average): SSRN page blocked. Not verified.
- Park and Irwin: the two count sets differ, and I could not confirm which edition is correct.
- Wyckoff: no academic test found.
- Elliott and Batchelor-Ramyar results: secondary summaries only.

## 7. Sources

- Brock, Lakonishok, LeBaron (1992): https://econpapers.repec.org/RePEc:bla:jfinan:v:47:y:1992:i:5:p:1731-64
- Sullivan, Timmermann, White (1999), reality check: https://www.fmg.ac.uk/sites/default/files/2020-11/dp303.pdf ; publication record https://econpapers.repec.org/RePEc:bla:jfinan:v:54:y:1999:i:5:p:1647-1691
- Bajgrowicz and Scaillet (2012): https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491 ; working paper https://ideas.repec.org/p/chf/rpseri/rp0805.html
- Lo, Mamaysky, Wang (2000): https://www.nber.org/papers/w7613 ; journal record https://econpapers.repec.org/RePEc:bla:jfinan:v:55:y:2000:i:4:p:1705-1765
- Park and Irwin (2007), journal record: https://econpapers.repec.org/RePEc:bla:jecsur:v:21:y:2007:i:4:p:786-826 ; farmdoc summary: https://farmdoc.illinois.edu/publications/the-profitability-of-technical-analysis-a-review
- Fibonacci energy-stock study (2022): https://pmc.ncbi.nlm.nih.gov/articles/PMC8752186
- Osler (2000), FRBNY: https://www.newyorkfed.org/research/epr/00v06n2/0007osle
- Bulkowski rankings: https://www.thepatternsite.com/id84.html
- Hurst, Ooi, Pedersen summary (AQR): https://www.aqr.com/Insights/Research/Journal-Article/A-Century-of-Evidence-on-Trend-Following-Investing
- Neely, Rapach, Tu, Zhou (2014): https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2013.1838
- Secondary summaries (unverified primaries): https://evidencefinance.neocities.org/elliotwave ; https://evidencefinance.neocities.org/wyckoff
