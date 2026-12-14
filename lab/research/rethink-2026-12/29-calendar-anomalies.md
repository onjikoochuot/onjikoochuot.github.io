# Topic 29: Calendar and event anomalies (Viko rethink)

Scope: turn-of-month, pre-holiday, pre-FOMC drift, options-expiration week, sell-in-May / Halloween, commodity seasonality, post-earnings-announcement drift (PEAD), day-of-week. Research only; nothing in the repo was touched.

Bottom line: most calendar effects are either (a) gone or weak in recent data, (b) gross of costs and tested in-sample, or (c) small enough that costs eat them on a per-trade basis. The one that looks most promising as a *timing overlay* is the options-expiration week and the seasonal risk throttle (sell-in-May), because they change how much risk Viko takes or when it enters, rather than requiring a new stream of trades. None of them should be shipped without the lab's 70/30 split, costs, and audit.

## 1. Findings with numbers

### Turn-of-the-month (TOM)
- McConnell and Xu (Financial Analysts Journal, 2008) report that, over 1926–2005 in US equities, investors earned almost nothing for bearing market risk except at turns of the month. The effect appears in 31 of 35 countries and is not limited to small caps. Their explanation (month-end buying pressure via volume or fund flows) does not account for it. Source: https://rpc.cfainstitute.org/research/financial-analysts-journal/2008/equity-returns-at-the-turn-of-the-month (full text paywalled; window definition and return table not retrieved).
- Maberly and Waggoner (Atlanta Fed WP 2000-11) show a large gap in S&P 500 data since 1970 without costs: days -4 to +3 around month-end average 0.09% per day versus 0.01% on other days. But their key finding is that the effect is absent in S&P 500 futures data after 1990, which they tie to small investors moving from direct stock holdings to mutual funds. They also warn that microstructure regularities can change. Source: https://www.atlantafed.org/research/publications/wp/2000/11.aspx
- Alpha Architect's TAA note reports the same 1970+ gap (0.09% vs 0.01%), but its 31-strategy test from 2000 onward shows the month-end advantage is much weaker (last trading day beat the average day in 27 of 31 strategies, but those margins were small and gross of costs; the Faber variant showed 8.6% at month-end vs 8.3% on an average day). Source: https://alphaarchitect.com/tactical-asset-allocation-day-month-matter/
- Quantpedia's current TOM page lists only a sector-ETF momentum variant (dated Aug 2026, 1998–2026, long-short 5.99% a year, Sharpe 0.55; market-neutral 3.77%, Sharpe 0.54). Post-publication results are not shown. Source: https://quantpedia.com/tag/turn-of-the-month-effect/

Assessment: the classic TOM effect has a credible 1926–2005 record and a documented post-1990 decay in the futures data most relevant to a CFD/ETF trader. Treat it as dead-or-fragile for SPY-type exposure until a current test says otherwise.

### Pre-FOMC announcement drift
- Lucca and Moench (2015) found about 49 bp of average pre-FOMC return over 1994–March 2011 (n=131 meetings) versus 0.9 bp on other days. Sources: https://libertystreeteconomics.newyorkfed.org/?p=1112 and the Kurov, Wolfe and Gilbert paper at https://www.skidmore.edu/economics/documents/KurovWolfeGilbert-TheDisappearingPre-FOMC-Announce-Drift-200914.pdf
- The Kurov, Wolfe and Gilbert follow-up (Skidmore) gives the sub-period figures: 44.5 bp for press-conference meetings in April 2011–December 2015, but only 9.2 bp (not significant) for January 2016–December 2019. Meetings without a press conference show no drift (-5.1 bp, n=30). The paper links the decline to lower uncertainty after the December 2015 liftoff.
- Liberty Street (2018) reported about 40 bp for April 2011–June 2018 press-conference meetings. That was before the 2016–2019 weakening appeared in the other data. Source: https://libertystreeteconomics.newyorkfed.org/2018/11/the-pre-fomc-announcement-drift-more-recent-evidence.html

Assessment: the effect was strong, then disappeared in the period most like today. Status post-2016: effectively gone. Not usable as an edge. A possible use is as an entry-blocking filter, but the evidence for that is weak.

### Options-expiration week
- Ni, Pearson and Poteshman (JFE, 2005) found that stock prices cluster at option strikes on expiration Fridays and the Thursday before. The effect was not present before expiration week. Source (abstract summary via the Pearson/Poteshman/White working paper): https://ou.edu/dam/price/Finance/CFS/paper/pdf/pearsonPoteshmanWhite.pdf and bibliographic record https://econpapers.repec.org/RePEc:eee:jfinec:v:78:y:2005:i:1:p:49-87
- Quantpedia's option-expiration-week page (source paper: 1988–2010, S&P 100 stocks) gives a Sharpe of 0.61, a calculated indicative return of 9.3% a year (their own arithmetic, not the paper's), volatility 8.7%, and a max drawdown of -15.14%. Subperiod spreads in the 28-stock high-O/S test were 67.9 bp and 70.7 bp across 1996–2008 halves. No post-publication results are reported. Source: https://quantpedia.com/strategies/option-expiration-week-effect
- Caveat: the 9.3% figure is not a paper result. It is gross, and it is built on a long-short stock sample from 20+ years ago.

Assessment: plausible mechanism (dealer gamma hedging), decent in-sample record, no current-period test retrieved. Best candidate for a timing overlay, not a standalone trade.

### Sell in May / Halloween
- The CFA Institute blog (2012) reports that November–April returns beat May–October by 4.52% on average across 108 markets, and by 6.25% over the prior 50 years. The effect appeared in 81 of 108 countries. Sector evidence: 48 of 49 US industries (1926–2006). Source: https://rpc.cfainstitute.org/blogs/enterprising-investor/2012/the-halloween-indicator-a-stock-market-anomaly-that-is-stronger-than-ever
- Caveats: the blog does not name the index for the 4.52% figure, gives no out-of-sample or post-publication returns, and is 2012 vintage. Gross of costs. The gap is a *difference*, not a tradable return; a Nov–Apr-only strategy would still carry full-market risk in the winter half and sit in cash in summer.

Assessment: the seasonal gap is large and widespread in the literature, but it is a strategy-level effect that changes exposure slowly. Good fit for risk sizing, not for new entries.

### Pre-holiday effect
- Quantpedia (source: Hansen/Lunde-type US study, 1896–2002) gives an indicative 6.39% a year, computed by Quantpedia itself from a 0.239% daily gain times about 10 holidays plus 4% cash. Max drawdown -13.62%. Robustness: significance is time-varying and fragile for DJIA and large caps, largely absent after the late 1980s or early 1990s, and stronger in small caps. Source: https://quantpedia.com/strategies/pre-holiday-effect
- Quantpedia's Thanksgiving and Christmas strategies (2004–2024): AMZN from D-5 to D+3 (5.18% a year, Sharpe 0.56, max DD 15.88%); GLD from Dec 23 to D+5 (2.48% a year, Sharpe 0.99, max DD 4.34%). No win rate, no trade count, no costs. Source: https://quantpedia.com/thanksgiving-and-christmas-trading-strategies/
- Couldn't retrieve the Ko and Lee (pre-holiday, recent decades) PDF; it was blocked by the permission system. Gap noted.

Assessment: holiday windows have very few trades per year (roughly 9–10), so the sample is too small for Viko's approval rule (at least 100 trades per half). Not a standalone idea.

### Post-earnings-announcement drift (PEAD)
- Subrahmanyam's 2025-era replication (US, Feb 2001–Dec 2024) finds a t-stat of 2.18 for all stocks, but only 1.43 once microcaps are excluded, which he says is not meaningfully significant. Martineau (2022) found drift gone from non-microcap stocks by 2001 and entirely by 2006. Source: https://anderson-review.ucla.edu/is-post-earnings-announcement-drift-a-thing-again
- Another study (Columbia Business School, "PEAD declined over time") uses 1974–2020 Compustat data and finds a long-short hedge return falling about 2 bp per quarter (t = -3.06). The five-year average is around 5% in the 1980s–90s, about 4% in the 2000s–early 2010s, and at or below 3% in the late 2010s. By the end of the sample the abnormal return is indistinguishable from zero. Source: https://business.columbia.edu/sites/default/files-efs/imce-uploads/CEASA/Events%20Page/PEAD_Declined_over_time.pdf
- Quantpedia's post-earnings page was not checked for numbers.

Assessment: the drift is at best weak in large caps today and would need an earnings-surprise data feed Viko does not have. Alpha Vantage's earnings calendar was empty on the owner's plan (per CLAUDE.md), so the data cost alone argues against it.

### Earnings-calendar seasonality (SPY)
- Quantpedia's SPY study (Feb 1993–Oct 2026, 405 monthly returns) finds the first month of each quarter earned +1.45% per month (t = 3.8), versus +0.47% in the third month. The best rule gives CAGR 3.50%, Sharpe 0.58, max DD -9.81%, but it is gross of costs, uses 0% cash, and was selected on the same full sample (no out-of-sample test). Source: https://quantpedia.com/earnings-calendar-seasonality-in-spy-which-month-of-the-quarter-to-own/
- Composite 1 (with T-bill cash): CAGR 7.60%, Sharpe 0.62, max DD -11.42%, invested only 43.5% of months.

Assessment: an interesting overlay (hold SPY only in the first month of each quarter) but selection bias is severe: 24 rules on one sample.

### Commodity seasonality
- Barchart's article on "most consistent seasonal trades" (15 years of data) returned no content when fetched. Other Barchart pieces discuss seasonal spreads (calendar spreads), not outright returns. No win rates or costs were verified for natural gas, grains or gasoline in this run. Gap noted.

### Day-of-week
- Only a general source (ASU, 2017) was found that debunks a "weekend effect" claim. Specific Monday/Friday numbers were not retrieved in this run. Gap noted.

## 2. Evidence quality

| Effect | Best evidence | Post-publication status | Grade |
|---|---|---|---|
| Turn-of-month | 1926–2005 (MC&X); 1970+ (Maberly) | Absent in S&P futures after 1990 (Maberly) | Weak for current use |
| Pre-FOMC drift | 1994–2011 (Lucca-Moench), 2011–2018 press-conference meetings | 9 bp, not significant, 2016–2019 | Dead |
| Options-expiration week | 1988–2010 S&P 100 (Quantpedia summary of paper) | No current test found | Moderate in-sample; untested now |
| Sell in May | 108 markets, gross, 2012 blog | Persistent claim, no OOS figures | Strong but slow; use for sizing |
| Pre-holiday | 1896–2002 (indices); 2004–2024 (single ETFs) | Fragile in large caps since late 1980s | Weak; too few trades |
| PEAD | 1974–2020 Compustat | Declined to zero in recent data | Dead for large caps |
| SPY quarter-month | 1993–2026, one sample, 24 rules | None; selection bias | Overfit risk |
| Commodity seasonality | Not verified | Not verified | Unknown |
| Day-of-week | Not verified | Not verified | Unknown |

Key cross-cutting issues: nearly every result here is gross of costs, many are in-sample on a single dataset, and the strongest ones (TOM, pre-FOMC) show clear decay. Viko's approval standard (both halves of the time-ordered split, at least 100 trades per half, t ≥ 2) would reject most of these as standalone rules.

## 3. Concrete ideas for Viko

### Idea A: Options-expiration week as a timing gate on existing wave-3 entries
- How it works: Do not change the entry rule. Tag each candidate entry by whether its trigger date falls in the third-Friday expiration week (Mon–Fri). Compare R outcomes for the same 975 approved trades, split in expiration week vs other weeks.
- Benefit: It changes timing, not frequency in the loose sense. If expiration-week entries underperform, the gate could lift the average R. If it helps, it costs little in trade count.
- Risk: Expiration weeks are about 1 in 4 weeks. Multiple-testing risk is high across markets. The pinning mechanism is about single stocks with listed options, so it may not apply to ETFs, indices, commodities or funds in Viko's universe.
- Test: lab script on the existing approved-trade log. Tag by option-expiration calendar for US stocks only. Require the lift on BOTH the 70% and 30% halves, at least 100 trades each, t ≥ 2, plus the audit's 95th-percentile drawdown check. Log in `lab/research/README.md`.

### Idea B: Seasonal risk throttle (Nov–Apr full risk, May–Oct reduced)
- How it works: Keep the approval rule. Scale the per-trade risk (currently 0.5%) by calendar half: e.g. 0.5% in Nov–Apr, 0.25% in May–Oct. Or run the same backtest with the summer half at half risk.
- Benefit: Tests whether the seasonal gap in Viko's own trades is worth sizing around. Because it only changes size, it does not reduce the approval frequency the owner wants (about one per day).
- Risk: The 4.52% gap is gross and cross-market; in Viko the wave-3 setup may not follow it. Risk of curve-fitting the summer haircut.
- Test: compare R-per-trade by calendar half on the 975 trades. Only adopt the throttle if the summer-half R is lower on both data halves. Run the audit's Monte Carlo at the default 0.5% risk.

### Idea C: Turn-of-month ETF sleeve (small test only)
- How it works: Hold a broad-market ETF (or index CFD) from the close 4 days before month-end to 3 days after. This is a separate stream from the wave-3 rule, so it doesn't reduce the approval flow.
- Benefit: Very cheap to trade. Positive in the 1970s–1980s literature, and the Quantpedia sector variant is still positive on 1998–2026 gross.
- Risk: Maberly's futures evidence says the effect is gone after 1990. Costs are the second problem: a 0.1% per trade fee and slippage (the Alpha Architect assumption) take a large bite out of a 0.08%/day edge over 8 days.
- Test: the 70/30 split on 1990 onward only. Use `costs.ts` for ETF or CFD costs. Kill if net is not positive on the newer 30%. Expect this to fail; the test is cheap, though.

### Idea D: Pre-FOMC and holiday entry blocks (negative filter, not a trade)
- How it works: Block new entries (not exits) on the day before scheduled FOMC decisions and the last trading day before US long weekends. Existing trades keep their plan.
- Benefit: Blocks are almost free in frequency (a few days a year), and they reduce gap risk around binary macro events.
- Risk: Pre-FOMC drift is dead in the recent window, so any benefit would come from event-risk avoidance, not from drift. The evidence for it is therefore weak. Blocking a few days a year may remove good trades. It also needs an FOMC calendar feed (verify with the Fed's published schedule before coding).
- Test: count blocked trades and their R. Only keep if the blocked entries underperform on both halves.

### Idea E: Quarter-month overlay on index exposure only
- How it works: For index ETFs in Viko's universe, add a rule that enters only in the first month of each quarter, with the wave-3 signal as the trigger. Otherwise no index trades.
- Benefit: Cuts exposure in the historically weak third month (Quantpedia SPY data: +0.47%/month vs +1.45% for first month).
- Risk: Severe selection bias (24 rules on one sample, gross, 0% cash). Reduces trade count sharply on index instruments.
- Test: out-of-sample only. Pick the rule before looking at 2016–2026 data and test on the newer 30% alone first; reject if it does not hold up.

### Idea F (lower priority): Earnings-window filter for stock entries
- How it works: Block new long entries for stocks with an earnings release in the next 3 trading days (avoid gap risk around announcements).
- Benefit: Gap risk is real for stop-based trading, and the lab's gap-aware stop fills show this exposure exists.
- Risk: PEAD itself is dead for large caps, so the benefit would be risk reduction, not drift capture. Viko has no reliable earnings calendar (Alpha Vantage's per-symbol calendar was empty on the owner's plan), so the filter cannot be built without another data source.
- Test: first confirm a usable earnings-date source. Only then test on the 975 trades.

## 4. Gaps and what was not verified
- Commodity seasonality (natural gas, grains, gasoline): no numbers retrieved. The Barchart article returned empty.
- Day-of-week: no specific numbers retrieved.
- Ni, Pearson and Poteshman's exact pinning magnitudes were not retrieved (the working paper said the effect exists; full text was not read).
- McConnell and Xu window definition and return table: paywalled. Only the abstract was read.
- Ko and Lee pre-holiday recent-decade PDF was blocked by a permission prompt. Not retried.
- Lakonishok and Smidt (1988) turn-of-month: not fetched.
- No current (2024–2026) out-of-sample tests were found for any calendar effect other than Quantpedia's own pages.

## 5. Sources
- McConnell and Xu, FAJ 2008 (CFA): https://rpc.cfainstitute.org/research/financial-analysts-journal/2008/equity-returns-at-the-turn-of-the-month
- Maberly and Waggoner, Atlanta Fed WP 2000-11: https://www.atlantafed.org/research/publications/wp/2000/11.aspx
- Alpha Architect, TAA and day of month: https://alphaarchitect.com/tactical-asset-allocation-day-month-matter/
- Quantpedia, TOM tag: https://quantpedia.com/tag/turn-of-the-month-effect/
- Lucca and Moench, Liberty Street: https://libertystreeteconomics.newyorkfed.org/?p=1112
- Liberty Street 2018 update: https://libertystreeteconomics.newyorkfed.org/2018/11/the-pre-fomc-announcement-drift-more-recent-evidence.html
- Kurov, Wolfe, Gilbert, "The Disappearing Pre-FOMC Announcement Drift": https://www.skidmore.edu/economics/documents/KurovWolfeGilbert-TheDisappearingPre-FOMC-Announce-Drift-200914.pdf
- Ni, Pearson, Poteshman (JFE 2005): https://econpapers.repec.org/RePEc:eee:jfinec:v:78:y:2005:i:1:p:49-87
- Pearson, Poteshman, White working paper: https://ou.edu/dam/price/Finance/CFS/paper/pdf/pearsonPoteshmanWhite.pdf
- Quantpedia, option expiration week: https://quantpedia.com/strategies/option-expiration-week-effect
- CFA Institute, Halloween indicator (2012): https://rpc.cfainstitute.org/blogs/enterprising-investor/2012/the-halloween-indicator-a-stock-market-anomaly-that-is-stronger-than-ever
- Quantpedia, pre-holiday effect: https://quantpedia.com/strategies/pre-holiday-effect
- Quantpedia, Thanksgiving and Christmas: https://quantpedia.com/thanksgiving-and-christmas-trading-strategies/
- UCLA Anderson Review, PEAD: https://anderson-review.ucla.edu/is-post-earnings-announcement-drift-a-thing-again
- Columbia, "PEAD declined over time": https://business.columbia.edu/sites/default/files-efs/imce-uploads/CEASA/Events%20Page/PEAD_Declined_over_time.pdf
- Quantpedia, SPY earnings-calendar seasonality: https://quantpedia.com/earnings-calendar-seasonality-in-spy-which-month-of-the-quarter-to-own/
- Quantpedia, sector TOM momentum: https://quantpedia.com/sectoral-intramonth-momentum-cycle/
