# 06 - Overnight vs intraday and intraday momentum: verified pass (round 2, 2026-12-14)

Research only. No repo files touched. Status labels: VERIFIED (read in text I fetched, URL given), SECONDARY (blog/summary of a paper), UNVERIFIED (not read).

## (a) Round 1: what was right, wrong, missed

Right:
- Gao et al. sample (SPY and ten ETFs, 1993-2013), in-sample R2 about 1.6%, stronger on volatile, recession and news days. Now VERIFIED (see b1).
- Lou-Polk-Skouras: momentum alpha overnight about 0.95%/month, intraday 0.11% (not significant). VERIFIED against the NBER copy.
- The overnight premium exists but is hard to harvest after costs. Confirmed, and stronger than round 1 said (b3).
- Intraday momentum likely does not survive out of sample / costs. Confirmed by Rosa 2022 and the Baltussen out-of-sample R2 (b1).

Wrong or loose:
- "Effect found across many futures": true for the in-sample slope, but the out-of-sample R2 is negative for equity futures (-1.71%), bonds and commodities, and only +0.28% for currencies. Round 1 did not say this.
- Gao timing-strategy numbers were not "6-7% with Sharpe near 1" net. 6.67%/yr, Sharpe 1.08 is gross; after costs it falls (b1).
- Round 1 said FX intraday momentum "faded" (Elaut et al.). Not re-checked. Gao itself found no effect in currency pairs or commodity futures, so "weak in FX" is supported, but by Gao, not Elaut.
- Round 1 listed Hendershott-Livdan-Rosch as "tie to beta" (UNVERIFIED); now VERIFIED: beta is priced positively overnight and negatively in trading hours (abstract, URL below).
- The LSE file named LouPolkSkouras.pdf is NOT the Tug of War paper. It is a different, later paper (1997-2023 quarterly S&P 500 data, predicting overnight vs intraday premia with an EWMA of past overnight returns). The real Tug of War is at the NBER URL below. I could not identify the title of the LSE file; do not cite it as Tug of War.
- Round 1 and the synthesis blur two different overnight papers (Bondarenko-Muravyev vs Boyarchenko-Larsen-Whelan). Separated below.

Missed:
- The costs verdict on the "overnight drift" (negative after spreads in the original sample).
- Overnight reversal vs overnight momentum distinction: the futures overnight drift is a reversal-type effect, and Lou-Polk-Skouras momentum is a cross-sectional stock effect. Neither is evidence about time-series trend in futures.
- Rosa (2022): the Gao-style predictability fails out of sample.
- A 2026 sector-ETF paper: overnight/daytime strategies mostly vanish at 1-2 bp costs.

## (b) Verified findings

### b1. Intraday momentum (Gao-Han-Li-Zhou; Baltussen-Da-Lammers-Martens)

Gao et al., JFE 2018, via a copy of the paper hosted at mql5.com (text of the working paper; SECONDARY host but full paper text):
- SPY, 1 Feb 1993 to 31 Dec 2013. First half-hour return alone: in-sample R2 1.6%, slope 6.94 (x100), robust t 4.08. Out-of-sample R2 1.2% (1.8% with the last-but-one half-hour return). VERIFIED (URL 1).
- Timing strategy on the first half-hour: 6.67%/yr, sd 6.19%, Sharpe 1.08, versus buy-and-hold 6.04%, Sharpe 0.29.
- Costs: after decimalization (July 2001 on) the strategy return falls to 4.46%/yr; post-2005 it is 6.52% net vs 7.96% gross. Proportional spread about 1.2 bp after 2005. By my division, net/gross about 0.82 post-2005. Note this covers spread only, for a very liquid ETF, at institutional-style costs.
- Regimes: R2 rises from 0.6% (low volatility) to 3.3% (high); 6.6% in recessions vs 1.0% in expansions; 11.0% on FOMC-minutes days vs 2.5% otherwise.
- Other ETFs: in-sample R2 from 1.16% (DIA) to 8.54% (EEM). Also seen in FTSE 100 and EuroStoxx 50 futures, but NOT in currency pairs or commodity futures.
- Alternate abstract: SSRN abstract page (URL 2) confirms 1993-2013, 10 other ETFs, and the day-trader/informed-trader explanation; it gives no numbers.

Baltussen, Da, Lammers, Martens, JFE 2021, full text via the Da author page (the file named intramom.pdf on the nd.edu host now serves this paper) (URL 3):
- Dec 1974 to May 2020; 17 equity index, 16 government bond, 21 commodity and 8 currency futures. The predictor is the return from the prior close to 30 minutes before the close (their rONFH is the first half-hour plus overnight).
- Pooled in-sample adjusted R2: equity 1.49%, bonds 0.20%, commodities 0.09%, currencies 0.15%. t-stats of slopes 3.0 to 6.5.
- Out-of-sample R2: equity -1.71%, bonds -0.05%, commodities -0.01%, currencies +0.28%. In plain words, out of sample the pooled forecast does not beat a plain average except in currencies, and there only slightly.
- Timing strategy (gross): equity 4.21%/yr, Sharpe 1.07; bonds 1.08%, 0.81; commodities 2.48%, 0.82; currencies 0.93%, 0.96. Costs: the authors say the S&P 500 futures result stays positive if costs are one tick; no cost model for the others.
- 2000-2020 subsample (horse-race table): equity R2 2.44% with both first- and last-half-hour terms; currencies insignificant. So the effect did not die in 2000-2020 in futures in-sample.
- Mechanism (Alpha Architect summary, SECONDARY, URL 4): much stronger on negative-gamma days, absent on positive-gamma days; gross of costs.

Post-2015 status:
- Rosa (2022, J. Futures Markets 42(12)): the overnight-return-predicts-last-half-hour strategy does not hold out of sample; predictability depends on signal strength and regime; a thresholded version does better than always-on. VERIFIED from the abstract on IDEAS (URL 5).
- Zarattini-Aziz-Barbon (SPY intraday trend, 2007-2024): reports 19.6%/yr, Sharpe 1.33, net of their assumed costs, no formal out-of-sample test; cites Rosa for declining predictability after 2013 (URL 6). Practitioner working paper, not peer reviewed.
- Round 1's arXiv 2605.04004 test (MNQ, 5m, 2021-2025) found no surviving rule. Still the best direct counterweight.
Bottom line: the effect is real in-sample, small (R2 about 1-2%), concentrated in the last 30 minutes, fragile out of sample, and relevant only to index-like instruments. It cannot be traded on Viko's daily bars, and Viko's owner has intraday off. Drop it as an engine idea.

### b2. Overnight vs daytime decomposition

Equity indices and stocks:
- Kelly and Clark (2011), via the Lafayette repository abstract (URL 7): QQQQ 1999-2006 geometric close-to-open risk premium +23.7%/yr vs open-to-close -23.3%. VERIFIED (abstract). This is a very short, special sample (the dot-com bust).
- Cliff, Cooper, Gulen (2008), via CXO Advisory summary only (SECONDARY, URL 8): S&P 500 stocks 1993-2006; overnight 0.028% to 0.048% average vs daytime -0.028% to 0.002%; the first trading hour is consistently negative. The paper itself not read.
- Boyarchenko, Larsen, Whelan, "The Overnight Drift" (CEPR DP14462 / NY Fed SR 917) (URL 9, 10): ES futures 1998-2018/2020. Close-to-close about 4.5-5.9%/yr; overnight (to the 9:30 open) 3.6%/yr in the NY Fed version, i.e. about 61% of close-to-close by my division; the 2:00-3:00 ET hour alone about 3.6-3.7%/yr; US opening window about -3.9%/yr. Before costs the one-hour strategy has Sharpe about 1.0-1.1; after bid-ask spreads it is about -0.5 (NY Fed) or even worse (CEPR draft: -3.3%/yr); a buy-the-dip variant stays about 1.1 Sharpe net. The authors say the drift is about break-even since 2004 and slightly positive since 2016. Positive in 20 of 23 years.
- Bondarenko and Muravyev, JFQA 2023 (URL 11, 12): ES futures. The four hours around the European open give essentially all of the average market return (about 7.6%/yr, Sharpe about 1.6-1.7 in the Alpha Architect summary for 2004-2018); the other 20 hours are about zero. Claimed Sharpe about 1.2 after "conservative" costs, capacity about $50M/yr. The two papers disagree on net-of-cost profitability; neither says anything about an overnight HOLD from US close to US open for retail. Note: this is a result about when in the 24 hours, not about a "gap".
- Hendershott, Livdan, Rosch, JFE 2020 (URL 13): beta earns a positive premium overnight and a negative one in trading hours, in the US and internationally; Treasury futures show a night-day difference too. VERIFIED (abstract).
- Lou, Polk, Skouras, "A Tug of War", JFE 2019, NBER version March 2015 (URL 14): 1993-2013, microcaps and stocks under $5 excluded. Momentum (cross-sectional, stocks) 3-factor alpha 1.05%/month close-to-close; 0.95% overnight (t 3.65); 0.11% intraday (t 0.27). The March 2009 momentum crash (-9.4%) was entirely overnight. Size, value and most other anomalies are intraday. One-month reversal sorted on overnight returns has overnight alpha +3.47% and intraday -3.02% per month. Cross-sectional stock results; costs (this is a long-short with high turnover) are not the focus.
- Newer papers in the LSE file mentioned above (1997-2023, quarterly): overnight 1.83% per quarter vs intraday 0.25% on S&P 500 ETF/market data. Title not identified; treat as SECONDARY.
- Sector ETFs 1999-2025 (Risks 2026, 14(4), 84) (URL 15): negative lag-1 autocorrelation both overnight and daytime; overnight volatility lower than daytime (about 8-15% vs 13-22%); of 240 strategy/ETF combinations, 42 profitable at zero cost, 13 at 1 bp, 7 at 2 bp; at 2 bp buy-and-hold beats every active variant. VERIFIED abstract-level.

Gold, FX, crypto, commodities (thin evidence, mostly practitioner):
- GLD: overnight strategy about 11.4%/yr vs buy-and-hold about 11.8%; the author calls the raw edge "small and noisy" and probably not tradable after costs (Quantified Strategies, SECONDARY, URL 16). No date range given. GDX overnight about 0.11% per trade.
- Bitcoin/Ether: a blog analysis (SECONDARY, URL 17) says nearly all return came outside US equity hours, about +48 bp overnight vs -2 bp "day" in their window; no test statistic and 2017 dominates. Low confidence.
- FX: Krohn, Mueller, Whelan "FX premia around the clock" (abstract only, URL 18): 75% of carry profits arise in US hours; 100% of dollar carry in European hours. Says nothing on momentum, and FX is a 24-hour market with no "overnight" in the equity sense. A "daily open" for FX CFDs is an arbitrary clock choice.
- Commodity futures/gold: I found no peer-reviewed overnight-vs-intraday decomposition. Gap in evidence.
- China A shares (Guo et al. 2024, working paper, URL 19): overnight trend predicts returns; 12-month overnight trend long-short 0.52%/month (t 3.33); intraday trend has no power. China-specific institutional structure (pre-open auction).

### b3. Do trend/momentum profits concentrate overnight in futures?
I did NOT find primary evidence that time-series trend or momentum profits in futures concentrate overnight. What exists:
- Cross-sectional stock momentum: overnight (Lou et al., 1993-2013; China 1996-2018).
- Equity index market return itself: mostly outside US hours (Boyarchenko; Bondarenko-Muravyev).
- Treasury futures show a night-day difference (Hendershott et al., abstract).
- Baltussen et al. is about the final 30 minutes, not the overnight gap, in 60+ futures.
So for futures trend, the answer is UNVERIFIED/unknown. Do not assume the stock result carries over. This is exactly why Viko should measure it on its own trades.

### b4. Implications of the costs and mechanism evidence
- The effects the literature documents are small per day (basis points). A retail CFD account pays spread plus a nightly swap (financing). Using the figure from the synthesis (about 0.33R for 20 nights; I did not re-verify it), that is about 0.0165R per night by my division, which is 7% of the +0.23R average edge per night held. Whether `costs.ts` includes it must be checked in code (not done here).
- Evidence on which side of the day the edge lies matters for instrument choice and for entry timing, but it is a diagnostic, not a new rule.

## (c) Concrete ideas

1. Overnight/daytime R split of the 975 trades (diagnostic).
- How: for each trade, split R into gap legs (close-to-open on every night held) and intraday legs (open-to-close on every day held). Entry is at the signal day's close (or next open per engine rule, record which). R = sum of leg P&L / initial risk; legs must sum to total R exactly (assert).
- Benefit: tells whether the edge is a night effect. Cost: zero new data.
- Risk: daily bars for stocks may carry split/dividend gaps (use adjusted opens, flag ex-div gaps); for 24-hour instruments (FX, gold CFDs, crypto) "open" is arbitrary - report those separately or skip.
- Lab test: report by asset class and by old 70% / new 30%; bootstrap by trade-date clusters. Interpretation table below.

Interpretation (needs the t-stat per leg, clustered by date; 100 trades/half and t>=2 apply only if you want to ACT):
- Overnight leg >=80% of the total, daytime leg about 0 or negative: the edge is a night effect. Consequence: swap matters; prefer instruments where nights carry no financing (cash stock/ETF delivery, futures with no swap, or spread-bet products with lower financing); consider entry at the close rather than at the open to avoid paying the intraday leg; test whether the exit could be at the next open (a one-day or few-day hold) before changing anything.
- Roughly 50/50: no timing change; keep as is.
- Daytime leg carries most of the edge: the edge is not the documented night effect; check that entries are not benefiting from gap-filling at the open (look-ahead check on the fill price).
- Both legs positive but one far smaller and insignificant: do not drop the smaller leg; you cannot unbundle a daily trade into an overnight-only holding without a separate test.
- Different answer per asset class: act per class only if both halves agree.

2. Swap-aware cost check (do first, cheap).
- How: confirm `costs.ts` charges nightly financing on holds >0 nights; rerun the 975 trades with per-night swap values (long-side, current broker tables for each instrument class) plus one scenario with doubled swap.
- Benefit: tells whether +0.23R survives for CFD instruments vs cash stocks. Risk: broker swap tables change; dividend adjustments on CFDs. Test: report R after swap by class and by half; keep only classes with t>=2 on both halves.

3. Instrument-type comparison, if idea 1 shows a night effect.
- How: rerun the same rule on the same signals with cost models for (a) cash equity/ETF (no financing for a fully paid long; spread plus commission), (b) CFD with swap. Benefit: pure cost question. Risk: broker-specific. Test: net R and Sharpe for the same trades under the two cost models.

4. Do not build a "close-to-open only" trade from the literature.
- Reason: the famous equity-index effects are before costs and, for the ES overnight drift, negative after bid-ask spreads in the full sample; sector ETFs vanish at 2 bp. Test only if idea 1 shows concentration, and then as a separate rule needing the full gate (100 trades per half, t>=2, costs, both halves).

5. Drop intraday-momentum replication for Viko.
- Reason: out-of-sample R2 negative in Baltussen futures, no OOS persistence in Rosa, and owner has intraday off.

6. Optional diagnostic: gap-direction check on entry day.
- How: split trades by whether the entry day's open gapped with or against the signal. Benefit: shows whether the edge relies on the open fill assumption. Test: R by gap bucket; no new rule unless both halves agree.

## (d) Open gaps
- Cliff-Cooper-Gulen original paper not read (only CXO summary).
- No peer-reviewed gold/FX/commodity/crypto overnight-vs-intraday study found; evidence is blogs. The Reading and MPRA papers that might cover momentum were blocked.
- No evidence found on futures trend profits by session.
- Baltussen et al.: sections on gamma-exposure magnitude and cost discussion were not visible (truncated PDF).
- I did not check `costs.ts` or the lab data (research-only, repo not read).
- I could not find a 2020-2026 post-publication study of Gao on SPY other than Rosa and the arXiv MNQ paper.- The assumed sd of 1.5R in any power calculation is my assumption, not from Viko data. With sd 1.5R, t=2 for +0.23R needs about 171 trades; for +0.10R about 900. Use the lab's real sd.

## (e) Sources
1. https://c.mql5.com/forextsd/forum/173/intraday_momentum_-_the_first_half-hour_return_predicts_the_last_half-hour_return.pdf (Gao et al. full text, mirror)
2. https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2552752 (SSRN abstract, Gao et al.)
3. https://academicweb.nd.edu/~zda/intramom.pdf (Baltussen et al. full text)
4. https://alphaarchitect.com/hot-topic-does-gamma-hedging-actually-affect-stock-prices/
5. https://ideas.repec.org/a/wly/jfutmk/v42y2022i12p2218-2234.html (Rosa 2022)
6. https://alexandria.unisg.ch/server/api/core/bitstreams/a99aba00-f967-49b3-aceb-f544dc386e0b/content (Zarattini-Aziz-Barbon)
7. https://dspace.lafayette.edu/handle/10385/1012 (Kelly-Clark abstract)
8. https://www.cxoadvisory.com/calendar-effects/buy-at-the-close-and-sell-at-the-open (Cliff-Cooper-Gulen summary)
9. https://repec.cepr.org/repec/cpr/ceprdp/DP14462.pdf (Boyarchenko et al.)
10. https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr917.pdf
11. https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis/article/abs/market-return-around-the-clock-a-puzzle/089E33AC0B4D3B9A02CBA31EDF6505B3
12. https://alphaarchitect.com/market-return-around-the-clock/
13. https://ideas.repec.org/a/eee/jfinec/v138y2020i3p635-662.html (Hendershott et al.)
14. https://conference.nber.org/conf_papers/f78239/f78239.pdf (Tug of War)
15. https://www.mdpi.com/2227-9091/14/4/84/htm (sector ETFs, Risks 2026)
16. https://quantifiedstrategies.substack.com/p/a-quantitative-look-at-the-gold-overnight
17. https://efalken.substack.com/p/overnight-crypto-returns
18. https://research.cbs.dk/en/publications/fx-premia-around-the-clock-2/
19. https://hull-repository.worktribe.com/OutputFile/4922844 (China overnight trend)
20. https://personal.lse.ac.uk/loud/LouPolkSkouras.pdf (NOT Tug of War; later 1997-2023 paper, title unidentified)
