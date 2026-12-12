# Day Trading pre-registrations (gold 5m master prompt, Part 8.1)

Trial count so far: 228 (round 1: 132 in `../daytrading-prereg-2026-12-11.md`, round 2: 16, round 3: 8, round 4: 72). Passes: 0.

## Cost-to-range by hour (Part 6), gold XAU/USD, development data only (2013-01 to 2022-10)
Round-trip cost = the full measured Dukascopy spread for that hour + 1 tick ($0.10) of slippage per side.
| NY hour | median 5m range (bp) | median 1h move (bp) | cost (bp) | 5m range / cost | 1h move / cost |
|---|---|---|---|---|---|
| 00-01 | 3.2-4.2 | 6.1-8.2 | 2.8-3.0 | 1.1-1.5 | 2.0-2.9 |
| 02-06 | 4.8-6.2 | 6.9-9.5 | 2.6-2.7 | 1.8-2.3 | 2.6-3.6 |
| 07 | 5.8 | 12.7 | 2.7 | 2.2 | 4.8 |
| **08** | **9.4** | **15.2** | 2.7 | **3.5** | **5.6** |
| **09** | **10.1** | **15.5** | 2.7 | **3.7** | **5.7** |
| **10** | **9.5** | **11.7** | 2.7 | **3.5** | **4.3** |
| 11 | 7.3 | 8.9 | 2.7 | 2.7 | 3.3 |
| 12-15 | 4.5-5.7 | 5.5-8.4 | 2.7-2.8 | 1.6-2.1 | 1.9-3.1 |
Reading: even in the best hours, a single 5m bar is only ~3.5x the round-trip cost. That explains round 1: stops of 1-2 bars cost 0.2-0.7R. Rules need (a) entries in the 07:00-11:00 NY window, (b) stops of several bars' range, and (c) holds of an hour or more.

## Round 2 (Dec 12 2026), gold only, 5m bars. Written BEFORE any result. 16 variants, bringing the total to 148.
Ideas chosen because several books agree on them and they fit the cost study (books: Katz & McCormick, Krishtop, Borman, Duarte, DiPietro, Busby; master prompt H1, H2/H3, H8).
All times are exchange-local with DST (London = Europe/London, NY = America/New_York). One trade per day per variant. Fill at the next bar's open, gap-aware stops, stop assumed first when a bar touches both. Flat at the variant's time exit, or at the 16:55 NY session end at the latest. Costs and the evidence bar are as in round 1, plus Part 8.3: at least 100 trades in each half, avgR > 0 and t >= 2 in BOTH halves, avgR > 0 at 2x costs in the older half, positive in >= 70% of calendar years, and not negative after costs in either the high- or low-volatility third (20-day realised volatility of daily returns, past data only).
- **A. Asian-range breakout** (Krishtop; master H1). Range = high/low of 19:00-02:00 NY. Entry: first 5m close beyond the range between 03:00 and 08:00 NY. Stop = the range midpoint. Grid: exit {A1: target 1x range height, A2: time exit 11:00 NY} x skip days where range > {none, 1.0x the 20-day average Asian range} = 4.
- **B. New York opening-range breakout** (Katz & McCormick; Borman; Duarte; master H3). Range = the first {15, 30} minutes from 08:20 NY. Entry: first 5m close beyond the range, until 10:30 NY. Stop = the opposite side of the range. Exit {B-a: target 1x range height, B-b: time exit 11:30 NY} = 4.
- **C. London opening-range breakout** (master H2). Range = the first {30, 60} minutes from 08:00 London. Entry until 11:00 London. Stop = the opposite side. Exit {target 1x range, time exit 11:00 NY} = 4.
- **D. Failed prior-day-level fade** (DiPietro G1; master H8; "turtle soup"). Within 08:00-11:00 NY, price trades beyond the prior NY session's (08:20-13:30) high or low by at least {0.1, 0.25} x ATR14(5m), then a 5m bar closes back inside. Fade it: entry at the next open, stop = the extreme + 0.1 x ATR14, exit {target = the prior session midpoint, time exit 11:30 NY} = 4.
Silver is run as a check only (reported, not required).

Round 2 result: 0 of 16 passed (round2-results-2026-12-12.txt). Gross edges were small and costs turned them negative.

## Round 3 (Dec 12 2026): longer holds, gold only. Written BEFORE any result. 8 variants, bringing the total to 156.
The owner asked to test holding for hours, where costs are a smaller share of each trade. Still flat by the 16:55 NY session end (day trading). Wide stops, so cost per trade is a small fraction of R. Fills, costs, split and the evidence bar are exactly as in round 2. Daily ATR = the average high-low range of the previous 14 session days; the trend = the last prior session close versus the average of the previous 20 session closes (past data only).
- **H1** Asian-range break (as A), stop = the opposite side of the range, hold to 16:55 NY.
- **H2** London 60-minute opening-range break (as C60), stop = the opposite side, hold to 16:55 NY.
- **H3** New York 08:20 30-minute opening-range break (as B30), stop = the opposite side, hold to 16:55 NY.
- **H4** Morning momentum: at 10:00 NY, if price is more than 0.5x daily ATR away from the session open (19:00 NY), enter in that direction; stop 1x daily ATR; hold to 16:55 NY.
- **H5** H4, only when that direction agrees with the 20-day trend.
- **H6** London-session drift: at 08:20 NY, if price has moved more than 0.25x daily ATR since 03:00 NY, enter in that direction; stop 1x daily ATR; hold to 16:55 NY.
- **H4b / H6b** H4 and H6 with an earlier exit at 13:30 NY.

Round 3 result: 0 of 8 passed (round3-results-2026-12-12.txt).

## Round 4 (Dec 12 2026): the same 24 rules, unchanged, on copper, crude oil and natural gas. 72 trials.
Run because the owner asked for these markets. No rule was changed. Result: 0 of 72 passed (round4-other-markets-*.txt). The owner then asked for a Day Trading section anyway; the app shows the five least-bad rules with these results, for practice (paper) only.
