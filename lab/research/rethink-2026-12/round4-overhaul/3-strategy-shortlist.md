# Evidence-ranked strategy shortlist for Viko: backtest, then paper-trade

Run date 2026-12-14. Research only; no repo edits. SCOPE CHANGE received mid-run: prop-firm rules and real money are out; the target is only what to backtest and paper-trade. Prop-rule compatibility is no longer a criterion; scores below were re-weighted toward evidence, cost headroom at ECN, trades per week (faster paper verdict) and testability with available data. Tags: VERIFIED = read this run on the page named. UNVERIFIED = from memory, a trader blog, or an inference, so treat it as a lead. I did not run any backtests, so every "expected trades per week" figure is my own estimate from the rule's shape. Cost numbers are the research4 ECN figures (EURUSD about 0.8 to 1.4 pips round trip, about 1 bp). Index CFD costs are not verified here (UNVERIFIED gap).

## 0. The main finding first

Almost every well-documented short-term effect is **gross**, not net. The best honest evidence that the gap between gross and net can wipe out an edge is a public replication of the opening-range breakout on five indices (NQ, SPX, Dow, DAX, FTSE cash-session CFDs, 2015 to mid-2026). Gross edge was +0.05 to +0.13R per trade. After spread and slippage, NQ was +0.002R (t 0.0) and the other four were negative (VERIFIED, mql5.com/en/blogs/post/776235; it is a single-author blog, not peer reviewed). Peer-reviewed papers on stock and index intraday effects mostly report gross returns and say so.

So the shortlist is ranked by "survives costs and decay on paper", not by how famous the effect is. Three things decide whether a candidate gets tested:
1. Is the edge gross-large relative to ECN cost? (Rough hurdle: gross edge at least 3x round-trip cost.)
2. Has it decayed since publication?
3. Can it produce enough trades per week for a fast paper verdict, and can the lab test it with data we can get (FX and index minute data, daily data)?

Also keep in mind the owner's own finding that the wave-3 rule had zero alpha versus buy-and-hold. Any "drift" strategy on an equity index (overnight, turn-of-month) is mostly index beta. The lab must benchmark against the same index held for the same hours, not against zero.

## 1. Verified evidence base (what I actually read)

| Claim | Number | Source | Status |
|---|---|---|---|
| Dollar rises before FX fixes and falls after ("W shape"); top nine currencies; 21 years; attributed to dealer inventory risk | reversals imply more than USD 1bn daily swings | Krohn, Mueller, Whelan, J. Finance 2024, econpapers.repec.org/RePEc:bla:jfinan:v:79:y:2024:i:1:p:541-578 | VERIFIED (abstract). The 2.5 bp gross and "weaker since 2014" figures are from research4 and not re-checked here |
| Month-end: equity appreciation over the month predicts dollar-pair moves into the 4pm London fix (hedge rebalancing) | size not on the abstract page | Melvin and Prins, J. Financial Markets 2015, ideas.repec.org/a/eee/finmar/v22y2015icp50-72.html | VERIFIED existence and direction; magnitude UNVERIFIED (paywalled) |
| CME: month-end flows often run up into the fix and partly reverse; pullbacks "often around half a percent to one percent"; larger at quarter-end | no aggregate flow figure | cmegroup.com/news/2026/month-end-fx-flows-how-to-prepare.html | VERIFIED as written, but it is an exchange marketing article and the percentage looks too large for majors. Treat as UNVERIFIED magnitude |
| Currencies tend to depreciate during their own local trading hours; 10 years of data; authors say EURUSD "can form a simple, profitable trading strategy" | net-of-cost result not stated | Breedon and Ranaldo, SNB WP 2011-04 (J. Money Credit Banking 2013), snb.ch/en/publications/research/working-papers/2011/working_paper_2011_04 | VERIFIED existence; profit after costs UNVERIFIED |
| First half-hour return (from prior close) predicts last half-hour return on the S&P 500 ETF; 1993 to 2013 (JFE 2018) | R-squared about 2% full sample, 4.3% in the crisis; stronger on high-volatility days, recession days, some news days; simple strategy 6.34% a year, gross | Gao, Han, Li, Zhou; econpapers.repec.org/RePEc:eee:jfinec:v:129:y:2018:i:2:p:394-414 and Alpha Architect summary (alphaarchitect.com/2014/08/...) | VERIFIED, gross only (the 1999 to 2012 SPY sample in the summary differs from the 1993 to 2013 in the journal version) |
| Pre-FOMC drift: about 49 bp in the 24h before announcements, 1994 to 2011; after 2015 about 0.09% (Jan 2016 to Dec 2019) in press-conference meetings; roughly -0.05% for no-press-conference meetings after 2011 | | Kurov, Wolfe, Gilbert, "The Disappearing Pre-FOMC Announcement Drift", skidmore.edu/economics/documents/KurovWolfeGilbert-TheDisappearing-Pre-FOMC-Announce-Drift-200914.pdf | VERIFIED. Effectively dead |
| Overnight vs intraday: for US stocks, momentum and short-term-reversal profits are earned almost entirely overnight; time-series momentum on 22 equity index futures earned 1.40% a month alpha overnight (t 3.24), nothing intraday (caption 1996 to 2016); authors say transaction costs would make it "much less attractive" | | Lou, Polk, Skouras, "A tug of war", personal.lse.ac.uk/polk/research/TugOfWar.pdf | VERIFIED. Note: this is a monthly-sorted momentum signal, not a plain "buy every close" rule |
| End-of-day reversal (stock level): prior close to 3pm return negatively predicts last half-hour; value-weighted long-short 3.55 bp a day (t 11), 1993 to 2024; no net figures; says may not survive costs | | Da et al., academicweb.nd.edu/~zda/EOD.pdf | VERIFIED. Single-stock cross-section; cannot be traded on index CFDs |
| Turn-of-month: classic window "has largely disappeared over the past decade"; wider window (-3 to +3) about 5 to 12 bp a day in most equity ETFs, declining; with 5 bp one-way costs, US ETF CAGR falls below buy-and-hold | | quantseeker.com/p/turn-of-the-month-strategies-do-they (Feb 2025, independent blog) | VERIFIED as blog; academic primary studies not re-read |
| Opening-range breakout on indices: gross +0.05 to +0.13R, net about zero or negative | see section 0 | mql5.com/en/blogs/post/776235 | VERIFIED as blog; not independently reproduced |
| BTC "overnight" rule (long Fri, Mon, Tue at the NYSE close when BTC at a 10-day high; exit next open), 2015 to 2024, out-of-sample from Oct 2021 | no costs mentioned; author notes the simpler version already weakened | quantpedia.com/how-to-profitably-trade-bitcoins-overnight-sessions/ | VERIFIED as written; very likely overfit (UNVERIFIED conclusion) |
| Currency cross-sectional momentum up to 10% a year, only partly explained by costs | | BIS WP 366 abstract, bis.org/publ/work366.pdf | VERIFIED abstract. It is a monthly cross-section, so too slow for a quick paper verdict |

Gaps I could not close: Tokyo 9:55 fix evidence (Ito and Yamada, Columbia WP 344, appeared in search but I did not read it); index CFD costs; funding-rate predictive power net of costs (search found only unreadable results); short-term reversal in index ETFs from a primary source.

## 2. Candidate table (ranked)

Score = 0 to 5 on expected value of testing (evidence x net-of-cost room x trade frequency x data availability). Prop fit removed; weekend and news holds are now just risk-control choices. Trades/week are my estimates.

| # | Candidate | Hold | Trades/wk | Evidence | Decay | Cost sensitivity (ECN) | Score |
|---|---|---|---|---|---|---|---|
| 1 | London 4pm fix reversal, majors | 30 to 90 min | 3 to 5 per pair | Strong, peer reviewed, 21 yrs | Weaker after 2014 (research4) | High: gross about 2.5 bp vs about 1 bp cost leaves about 1.5 bp | 4.5 |
| 2 | Month-end and quarter-end FX hedge flow (trade into the fix, fade after) | Hours | 0.25 to 1 (about 1 per month per pair, 6 to 8 pairs) | Moderate, peer reviewed, magnitude unverified | Unknown | Medium | 2.5 |
| 3 | Index intraday momentum: first 30 min predicts last 30 min (US500, NAS100, GER40) | 30 min | 2 to 5 | Strong gross, peer reviewed, JFE 2018 | Likely decayed; 2018 paper ends 2013 (UNVERIFIED) | Medium to high: R-squared only 2%; 6.34% a year gross | 4 |
| 4 | Index overnight drift, conditioned on trend (long close to open, only above 200-day line or similar) | 1 night, no weekend | 3 to 5 | Moderate: overnight premium well documented for stocks/indices, but the verified paper tests momentum, not buy-every-night | Unknown | Medium: financing/swap on CFD longs (UNVERIFIED, perhaps 1 to 2 bp a night) | 3.5 |
| 5 | FX home-hours seasonality (EURUSD: short during Europe hours, long in the US session, or the reverse; JPY pairs by Tokyo hours) | 2 to 6 hours | 3 to 5 | Moderate: one peer-reviewed paper, 10 years, net unknown | Unknown, likely arbitraged for majors | Medium: needs only 3 to 5 pip moves to clear costs | 3.5 |
| 6 | Tokyo 9:55 fix drift, USDJPY (importers buy dollars into the fix) | 30 to 60 min | 3 to 5 | Weak to moderate: Ito and Yamada, not read | Likely decayed after fix reform (UNVERIFIED) | Medium | 3 |
| 7 | 4h/daily trend on FX and commodities with 2 to 5 day holds, volatility-scaled | 1 to 5 days | 1 to 3 | Moderate for multi-month trend; weak for week-long trend | Trend CTA returns weaker since 2010 (UNVERIFIED) | Low: costs small against 100+ pip moves | 3 |
| 8 | Short-term reversal in index ETFs/CFDs (2 to 3 day oversold, close above 200-day) | 1 to 4 days | 1 to 2 | Folk-evidence (Connors style); no primary source read this run | Likely weak since 2020 (UNVERIFIED) | Low: moves are large vs cost | 3 |
| 9 | Turn-of-month on indices (-1 to +3 days) | 4 days | 0.25 | Weak recently (verified blog) | Mostly vanished in US | Low | 1 |
| 10 | Pre-FOMC drift | 24h | 0.1 | Dead since 2016 (verified) | Yes | n/a | 0.5 |
| 11 | Opening-range breakout on indices (all days) | 1 to 6 hours | 4 to 5 | Net zero in the public replication (verified blog) | n/a | Very high | 1.5 |
| 12 | End-of-day reversal (Da et al.) | 30 min | daily | Strong, but single-stock | Unknown | Cannot be implemented on CFDs | 0.5 |
| 13 | Crypto: BTC overnight/weekend rule, funding-rate signals | overnight to days | 2 to 4 | Weak: one blog, no costs, in-sample choices | Author says already weakening | Crypto CFD costs unknown | 1 |

### Notes on each item

**1. London 4pm fix reversal.** Rule sketch: on EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD and similar, enter in the direction of the pre-fix dollar move about 15 to 20 minutes before 16:00 London and exit just after the fix, or fade the pre-fix run-up and enter after 16:00 London and exit 60 minutes later (the W shape implies the dollar rises into fixes and falls after). The exact window is a lab parameter to be fixed in advance, not tuned. Because the paper's gross edge is small (about 2.5 bp, from research4) and costs of 1 to 1.4 bp eat 40 to 55% of it, the test has to use realistic ECN fills at the fix, when spreads can be wider (UNVERIFIED). Requires both halves (older 70% and newer 30%) to hold at 100+ trades each; with 3 to 5 trades a week across pairs this is feasible (about 150 to 250 trades a year in total, over several years).

**2. Month-end and quarter-end flow.** Rule sketch: on the last business day of the month, compute the month's equity return (from MSCI World or S&P 500, data known by that date). If equities rose, expect hedgers to sell foreign currency (buy dollars) into the fix, so trade dollar up; if equities fell, the reverse. This is the Melvin and Prins signal. Because it fires once a month per pair, it is also the slowest to verify on paper; the lab needs about 8 years across 8 pairs to get 100 trades per half, so statistical power is thin. Treat it as an add-on filter to candidate 1 (stronger flow on month-end days) rather than a standalone setup. The CME's "half to one percent" pullback claim should not be believed for majors without computing it.

**3. Index intraday momentum.** Rule sketch: at the close of the first 30 minutes of the cash session, if the return from the prior close to that point is positive, go long at 15:30 local and exit at the close, and the mirror for short (use the 30 minutes before the final bell). Gao et al.'s result is strongest on high-volatility days, which also tend to carry macro news; the lab should report all days, high-volatility/news days only, and a calendar-filtered version separately (news-day performance is where the published effect lives, so do not drop it by default). The public ORB replication shows these index CFDs have costs near 6 to 12% of initial risk, so the stop and target design has to keep risk wide enough that costs stay under 10% of R.

**4. Overnight drift, trend-conditioned.** This is the only candidate that is nearly always on and has a plausible reason (documented overnight premium). The honest comparison is "long index only overnight" vs "long index always". If it only delivers beta, it fails the owner's own alpha test. The cost issue is that a position open at the daily rollover pays or earns financing, so the test must include a financing charge (rate UNVERIFIED, take it from the broker's swap table). The Lou et al. result is about a momentum signal, not a blanket overnight long.

**5. FX home-hours seasonality.** Rule sketch: EURUSD, short during London session hours (07:00 to 12:00 UTC) and long during the US session (13:00 to 17:00 UTC), per the "currency falls in its own hours" pattern (the direction needs checking in the lab, not assumed). I have no net-of-cost number. It overlaps candidate 1 in time, so the lab should run it only after removing the fix window.

## 3. What does not belong on the list

- **Pre-FOMC drift**: verified dead (about 0.09% since 2016) and news-restricted.
- **Gold and silver short-term setups**: the owner's lab already found gold's gross edge at only +0.02 to +0.10R. I found no new published, out-of-sample, cost-surviving gold or silver intraday effect this run (UNVERIFIED gap; the London gold fix literature was not examined).
- **Oil**: nothing found with documented short-horizon edge; oil also has a fixed weekly inventory release (EIA, Wednesdays) that could be tested as an event study. Not examined in depth.
- **Crypto funding-rate arbitrage**: needs two venues and spot custody; not a single-account paper-trading strategy.

## 4. Testability and paper-verdict speed (replaces the prop-fit section)

- Data: FX majors and gold minute data are already in the lab; index minute data (US500, NAS100, GER40) and index CFD costs need checking (UNVERIFIED; Dukascopy-style index CFD feeds are a likely source, not confirmed). Overnight, turn-of-month and trend tests need only daily data.
- Time to a verdict: a +0.1R edge needs about 600 to 900 trades for t at least 2 (research4). At 3 to 5 trades a week per instrument, one instrument takes 3+ years live; running a basket of 6 to 8 pairs and 3 indices in parallel gets there in about a year. Candidates 1, 3, 5, 6 are best for this; candidate 2 and 9 are far too rare to confirm on paper.
- Backtest first: with years of minute history the lab can reach 100+ trades per half in hours, so paper-trading is only a forward check of a rule that has already passed both halves.
- Without prop limits, news days and weekend holds can be tested as ordinary variants (news-day-only for candidate 3, where the effect is stronger; weekend-inclusive for 7 and 8). Pre-FOMC drift stays dead on evidence, not on rules.

## 5. Recommended first five for Viko's lab (in order; re-ranked after the scope change, scores in the table were re-weighted for trade frequency and data availability)

1. **London 4pm fix reversal on EURUSD, GBPUSD, USDJPY (candidate 1).** Best evidence, easiest to define precisely, in-day. Pre-register the window (for example entry at 15:40 London in the dollar-trend direction, exit 16:05; and the reversal leg entry 16:05, exit 17:00) before looking at results. Run on ECN-realistic costs (1 to 1.4 pips on EURUSD) and on doubled costs. Pass bar: positive in both the older 70% and newer 30%, 100+ trades each, t at least 2. Also split pre-2014 and post-2014 to measure decay. Also test month-end days separately (feeds candidate 2).
2. **Index intraday momentum (candidate 3) on US500, NAS100, GER40.** Needs cash-session minute data and index CFD cost assumptions that I could not verify; use the ORB blog's per-trade costs (NQ 2.5, SPX 0.8, DAX 2.5 points) as a pessimistic bound. Test with and without a high-impact news filter. Benchmark: random direction on the same entry and exit times.
3. **FX home-hours seasonality on EURUSD and USDJPY (candidate 5)**, after removing the fix window. Many trades a week, so it gives the fastest paper verdict.
4. **Overnight index drift with a trend filter (candidate 4)**, benchmarked against buy-and-hold over the same period; check CFD financing cost before testing. This one tests the beta objection directly and is cheap (daily data).
5. **Multi-day trend/reversal on FX, gold and indices (candidates 7 and 8) with weekend holds allowed**, now that prop limits are gone. Cheap to test on daily and 4h data, and costs are small against multi-day moves. The Tokyo fix variant (candidate 6) and the month-end flow filter (candidate 2, folded into test 1 because of power) come after.

Fallback if all five fail: the honest result is "no net edge found at short holding times", which is consistent with the owner's earlier 561-rule failure and with the ORB replication. The cheapest route in that case is to stop building new rules and keep the slow, rarely-traded trend system as the paper-trading baseline.

## 6. Cautions

- All peer-reviewed intraday effects above are in-sample results measured before costs. The largest published effects (Gao et al. 6.34% a year gross; Da et al. 8.9% a year gross) are small, and gross, so a paper verdict must use the lab's costed numbers, not the papers'.
- Running 13 candidates with several parameters each inflates false positives; apply the lab's rule (both halves, t at least 2, 100+ trades) and count every variant tried.
- Krohn et al. is "Krohn, Mueller, Whelan" in the journal listing, not a longer author list; update citations in the lab notes.
