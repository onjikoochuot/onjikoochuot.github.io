# Viko research

- `yt1.md`, `yt2.md`, `yt3.md`: codeable rules extracted from 68 YouTube Elliott Wave videos (transcripts OCR'd from the user's PDFs, Nov 25 2026).
- `web.md` (if present): Google articles on Elliott Wave + evidence-backed methods from the web.
- `lab-run-*.txt`: lab reports. Run the lab: Actions → "Viko lab" (or `gh api -X POST repos/onjikoochuot/onjikoochuot.github.io/actions/workflows/lab.yml/dispatches -f ref=main`). Results land on the `lab-data` branch (`report.txt`, `setups.jsonl.gz`). Deeper cuts: `python3 lab/combos.py setups.jsonl`.

## Findings, Nov 25 2026 (7,689 setups, 43 markets, 15m/1h/4h/1d, after costs, managed like live trades)
- Overall −0.03R per trade. Old score did not predict results (90+ was worst). Forex lost on 15m/1h/4h; shorts lost on all timeframes; tight stops (< 2 ATR) lost.
- Tested edge (now the approval rule): daily, long, wave-3 entry, close > EMA200, stop ≥ 2 ATR, not forex: 419 trades, 45% wins, +0.285R; last 30% of time +0.263R; 23/30 markets positive; some losing years.
- Ideas from the videos to test next: wave-3 entry only after a higher low and a break of the last lower high; wave-2 depth 0.382–0.618 with a quick wave 2; wave-5 RSI divergence reversals; Fibonacci clusters; count-stability filter; skip entries in sideways wave 4.

## Web research (Nov 25 2026, `web.md`) — agrees with the lab, adds ideas to test
- Independent evidence matches the lab: trend filters on daily charts, stops of 2+ ATR, liquid markets only; short-horizon crypto (1–4h) tends to mean-revert; no peer-reviewed test shows Elliott Wave counts are profitable on their own.
- Queue (test one per check-up, keep only if train AND test improve):
  1. 63-day return > 0 as a second trend filter (alongside EMA200).
  2. Liquidity filter for crypto: top ~20 by 30-day dollar volume.
  3. Entry on a close above the wave-1 high / Donchian(20) breakout with volume above its 20-bar average.
  4. Wave-2 retracement 50–78.6% plus a trigger candle.
  5. ADX(14) ≥ 20 and an ATR-percentile gate.
  6. Volatility-scaled size (halve when 20-day vol > 1.5× its 120-day median); funding-rate caution for crypto longs.
  7. ATR trailing stop of 2.5× (vs the current staged trail).

## Sprint runs 1+2 (Nov 25 2026, `sprint-2026-11-25.txt`; 9,434 setups, 78 markets incl. 48 new daily markets)
- Edge confirmed out of sample: on the 48 never-seen markets +0.218R (test +0.228); all markets n=1,059 +0.229R, t=5.4.
- **Changed:** stop minimum 2.0 → 1.5 ATR (same edge, more trades): daily long wave-3 above EMA200 not FX stop ≥1.5 ATR → n=1,158, 42.9% wins, +0.238R, test +0.271R, 52/70 markets positive, 4 of 14 years negative. About 1.5 signals per market per year ≈ 35–40 a month across ~300 non-forex markets.
- Tested and DROPPED (did not improve both train and test): 63-day return > 0; above SMA100; ADX ≥ 20 / ≥ 25 (train up, test down); volume > 20-bar average (train up, test down); Donchian(20) breakout; wave-2 depth 0.5–0.786 and 0.382–0.618; close above wave-1 high (harmful); ATR percentile ≤ 0.8; calm volatility regime (small gain, excluded group too small); 2.5×ATR chandelier exit (worse: +0.11R vs +0.23R); Wave-5 and correction setups on the same filters (test negative / too few); 4h entries with a daily uptrend (negative).

## Idea checklist
- [x] 63-day return filter — dropped
- [x] SMA100 trend filter — dropped
- [x] ADX filter — dropped
- [x] Volume confirmation — dropped
- [x] Donchian breakout — dropped
- [x] Wave-2 depth bands — dropped
- [x] Break of wave-1 high entry — dropped
- [x] ATR percentile / volatility regime gates — dropped
- [x] ATR chandelier trail — dropped
- [x] Wider universe check — passed (edge holds on 48 new markets)
- [x] Crypto liquidity / small caps — crypto DROPPED from the edge entirely (Nov 25 evening run, 93 markets): small caps −0.23R; other crypto +0.14R but test −0.14R; dollar volume didn't rescue it. Non-crypto: n=997, +0.257R, test +0.330R, 37/47 markets positive.
- [x] Volatility-scaled position size — dropped (per-risk result +0.238 → +0.246 at best, drawdowns no better; risk-based sizing already used)
- [x] Wave-3 entry after higher low + break of last lower high — dropped (Nov 26; tested as a filter: close above wave 2's last minor lower high. Only 134 edge trades have one; win rate 55% vs 42% but +0.241R vs +0.258R without; train +0.18R, test +0.34R n=50. Higher hit rate, no extra R, too few trades)
- [x] Skip entries in a sideways wave 4 after a sharp wave 2 (alternation) — dropped (Nov 26; only 38 wave-5 setups match, −0.12R; skipping them leaves wave-5 entries at −0.01R, still no edge. Wave-3 analog, skip when wave 2 took ≥1.618× wave 1's time: train unchanged +0.225R, test +0.330→+0.367R; fails train)
- [x] Wave-5 RSI divergence reversal (buy) — too rare to judge: 15 cases in 15 years across 93 markets (7 in stocks/funds/commodities: 71% won, +1.56R). Kept in the lab to keep collecting; not in the app.
- [x] Fibonacci cluster (2+ projections within 0.5 ATR) as target/entry filter — dropped (Nov 26; wave-1 projections vs wave-2 external retracements: cluster n=221 +0.217R, train +0.14R; no cluster +0.267R. Clusters near target 1 the same. No gain)
- [x] Count stability — dropped (count unchanged on the previous bar: +0.22R, test +0.14R; brand-new count: +0.23R, test +0.31R; no gain)
- [x] Weekly timeframe — dropped (only 62 setups in 30 markets with enough weekly history; the edge rule averaged −0.11R, recent −0.31R; no edge, too few trades)
- [x] Funding-rate caution for crypto longs — closed without testing (Nov 26): crypto is no longer approved at all, so the filter can't change any approval; reopen only if crypto returns to the edge
- [x] **DROPPED Dec 17** (10 bars -0.170R, 20 bars -0.101R, 30 bars -0.041R per trade vs the live exit) (added Dec 4) Time stop: close an edge trade that has not reached halfway to target 1 after N daily bars (try N = 10, 20, 30); exit variant, paired test on the same entries like `lab/exit-paired.mjs`
- [x] **DROPPED Dec 21** (spring trades +0.200R vs +0.262R without one; newest 30% +0.168R, t 1.55) (added Dec 4) Wyckoff spring at the wave-2 low: wave 2's low dipped below the prior swing low / range support and the bar closed back above it (filter on edge setups)
- [x] (added Dec 4; DROPPED Dec 14) Re-check "reward to target 2 ≥ 4R": Dec 14 full lab (`lab-run-2026-12-14.txt`, run 49197062717): older n=304 +0.301R, newest n=130 +0.627R, but improvement t fell to 1.22 (was 1.72) and it keeps only 29% of trades, so it fails the bar and frequency. Original note: (Sprint 6 improvement t 1.72, Dec 1 slice +0.391R n=425) on the next full lab run; adopt as a rule only if the improvement t reaches 2 and frequency stays findable

_Note: the lab-data branch holds only the latest run (the Nov 25 evening run was weekly-only). Re-run the full lab before comparing._

## Nov 26 sprint run 3: full lab (93 markets, 9652 setups). Edge unchanged: n=997, +0.256R, train +0.225R, test +0.330R. Fibonacci cluster, wave-2 lower-high break, and 2/4 alternation all dropped (details in the checklist and sprint-2026-11-26.txt). Only the wave-5 divergence idea remains.

## Nov 25 evening: approval excludes crypto; scanner gained 60 liquid US stocks and 30 funds (sector, country, bond, commodity) to keep about one approval a day.

## Nov 26 audit (`lab/audit.py`, from the quant checklist the user shared)
- Monte Carlo (2,000 runs: shuffled, 10% of winners dropped, double costs): profitable in 100% of runs; 95th-pct max drawdown 14% at 0.5% risk, 27% at 1%, 47% at 2% -> default risk per trade set to 0.5% (app setting and paper account).
- Timeframe report card (same rule): 15m −0.17R, 1h +0.03R (recent −0.11R), 4h −0.07R (recent −0.59R), 1d +0.26R (recent +0.33R), 1w −0.11R (62 trades), 1M untestable. Only daily is approved.
- Weekday and volatility/ADX regimes: every bucket positive; no regime filter needed (calm markets weakest at +0.18R).
- Meta-labeling (logistic regression and gradient boosting, trained on the first 70% of time): did NOT beat the rule on the last 30%; the model's preferred half of rule trades did worse (+0.23–0.29R vs +0.41–0.46R). Not adopted; re-test in future check-ups as data grows.
- App: count check (re-counts the last ~3 months as-of each candle), open-trade note above the verdict, edge-health monitor (last 30 daily trades vs the tested lower bound), timeframe report card, confirmations on every close/delete.

## Nov 26 wave-counter research (`lab/sprint4.py`; 11,970 records)
The counter (Neely monowaves at 2.2/3.6/5.8×ATR, last swings checked against the hard rules) was tested against alternatives. None beat it:
- Sub-waves (Minute degree, 1.5×ATR) traded on their own: edge rule +0.196R, but 40% duplicate existing trades; the genuinely new ones made +0.055R on the older data (t 0.6). Not adopted.
- Wave 1 starting at the 3-month low (count anchored in the bigger picture): wins 47% vs 36% in both halves, but average R not better on the newest data (+0.30 vs +0.39). Shown in the app's count check as information, not a filter.
- Next-larger degree trending up: worse in both halves. All degrees agreeing: worse. Not adopted.
- Idea checklist complete (20/20). Future check-ups: one idea per run, plus keep collecting wave-5 divergence cases.

## 2026-11-29 — RSI-2 short-hold pullback (for 24h–7d plans): REJECTED
Daily, long, close > SMA200, RSI(2) < 10, enter next open, exit close > SMA5 or 7 bars, stop 2.5 ATR, costs in.
4,885 trades / 47 markets: win 65.5%, avg +0.016R (t 2.0), PF 1.08. Train t 1.47, test t 1.52 (both < 2); commodities negative on test.
Monte Carlo (drop 10% winners, double costs): 5th pct total −200R. Not adopted. Intraday (15m/1h/4h) and forex also remain without an edge.
- 2026-11-29 safety cap (not a lab adoption): tested edge now also requires stop ≤ 7× ATR. Only 20 past edge trades had wider stops (avg +0.33R, t 1.5, too few to trust) and a single loss there is very large in dollars. Crude oil paper trade with a 40% stop prompted it.

## 2026-11-29 — Gap-aware stop fills (measurement fix, not a rule change): ADOPTED in the lab and the app's backtest
Method: `lab/gapstudy.ts` replays the daily engine on the 47 edge markets exactly like `run.ts` (15y Yahoo daily, one trade at a time, Viko's management, costs in) and manages every setup twice: stop filled at the stop price (old lab) vs the worse of the stop and the bar's open (a gap through the stop fills at the open), slippage on top.
Reproduction check: old fill gives n=995, win 43.5%, +0.258R (published: 997, 43.48%, +0.257R) — the replay matches.
| Today's rule (APPROVED, incl. 7× ATR cap) | stop-price fill | gap-aware fill |
|---|---|---|
| all | n=975, 43.2%, +0.256R, t 5.61 | n=975, 43.2%, **+0.234R**, t 5.06 |
| older 70% | n=662, +0.222R, t 4.15 | n=662, +0.201R, t 3.71 |
| newest 30% | n=313, +0.328R, t 3.81 | n=313, +0.304R, t 3.50 |
| stocks/indices | n=821, +0.231R | n=821, +0.212R, t 4.32 |
| commodities | n=154, +0.389R | n=154, +0.353R, t 2.68 |
104 of 975 stops gapped, costing −0.21R each on average. Win rate unchanged. Markets positive: 37 of 47. The edge still passes the bar in both halves and both market types. `EDGE` in analyze.ts, the track record's health monitor (0.234 / sd 1.44) and the app texts now use the gap-aware figures; `lab/run.ts` uses the shared gap-aware `manage()` in `lab/lib.ts` from now on.

## 2026-11-29 — Wait for the daily candle to close vs act on the still-forming candle: NOT CHANGED (fails the bar)
Question: the live app and the autopilot analyse the unfinished daily candle; the lab always used finished candles. Is acting early worse?
Method: `lab/formstudy.ts`, 47 edge markets, every day with Yahoo hourly data (2023-12-21 to 2026-11-20). Two independent streams on the same days, APPROVED setups only, gap-aware fills, one trade at a time each:
closed = engine sees the finished day, entry at its close; forming = engine sees the day only up to mid-session (built from hourly bars), entry at that price, and the rest of that day is its own bar so a later stop hit still counts.
| | wait for close | forming (current live behaviour) | close − forming |
|---|---|---|---|
| all | n=266, 44.0%, +0.232R, t 2.71 | n=264, 46.2%, +0.312R, t 3.42 | −0.080R, t −0.64 |
| older 70% | n=163, +0.413R, t 3.56 | n=162, +0.489R, t 4.10 | −0.076R, t −0.46 |
| newest 30% | n=103, −0.054R, t −0.45 | n=102, +0.031R, t 0.23 | −0.085R, t −0.47 |
| stocks/indices | n=215, +0.139R | n=214, +0.182R | −0.043R |
| commodities | n=51, +0.626R | n=50, +0.868R | −0.243R |
Result: waiting is NOT better (slightly worse, not significant). Fails the bar (needs better in both halves with t ≥ 2). Current behaviour kept.
Warning sign, not a decision: in this 3-year window the newest 30% of edge trades (about Dec 2025–Nov 2026, n≈103) is flat to slightly negative in both streams. Watch the edge-health monitor.

## 2026-11-29 — Sprint 5: profitability variations, one variable at a time (`lab/sprint5.ts`, `lab/sprint5-report.mjs`, full output `sprint5-2026-11-29.txt`)
Method: 47 edge markets, 15y daily, every APPROVED setup on every bar recorded (8,380 records) with its features and its outcome under 16 exit variants (gap-aware stop fills, costs in, engine sees only bars up to the one judged). Each variation is simulated offline exactly like the live app: one trade at a time per market, the first approved setup after the previous exit. Halves: a fixed calendar cut per market at the 70% point of that market's baseline trades, the same cut for every variant. Thresholds for filters (volatility, liquidity) are taken from the older half only.
Bar (as in the entries above): >=100 trades in each half, the variant's own t >= 2 in each half, better than the baseline in both halves and in both market types (stocks/indices, commodities). "Improvement t" (Welch, variant minus baseline) is shown as information.
Baseline note: this live-like replay (only approvals block a market) gives 1,229 trades, +0.171R older / +0.225R newest; run.ts and the published edge also block a market during non-approved setups' hypothetical trades (975 trades, +0.234R). Both pass; the live-like figure is the more realistic one for the app (owner decision on which to display).

| Group | Variation | Result | Older 70% (n, avgR, t) | Newest 30% (n, avgR, t) | Stocks/idx avgR | Commod avgR | Trades vs base | Improvement t (old/new) |
|---|---|---|---|---|---|---|---|---|
| baseline | today's rule (all degrees, Viko exits) | REFERENCE | 843, +0.171, 3.60 | 386, +0.225, 2.93 | +0.176 | +0.240 | 100% | 0.00 / 0.00 |
| entry: degrees | only Minor | FAIL: not better than baseline in both halves; not better in stock/index | 561, +0.128, 2.05 | 255, +0.259, 2.56 | +0.128 | +0.341 | 66% | -0.54 / 0.27 |
| entry: degrees | only Intermediate | FAIL: not better in commod | 420, +0.284, 4.34 | 175, +0.251, 2.31 | +0.296 | +0.174 | 48% | 1.40 / 0.20 |
| entry: degrees | only Primary | FAIL: <100 trades in a half (162/85); t<2 in a half (2.43/1.60); not better than baseline in both halves; not better in commod | 162, +0.187, 2.43 | 85, +0.182, 1.60 | +0.230 | +0.008 | 20% | 0.18 / -0.31 |
| entry: degrees | only Minor + Intermediate | PASS | 779, +0.180, 3.51 | 350, +0.263, 3.12 | +0.185 | +0.300 | 92% | 0.13 / 0.34 |
| entry: degrees | only Intermediate + Primary | FAIL: not better than baseline in both halves; not better in commod | 515, +0.259, 4.63 | 231, +0.213, 2.43 | +0.274 | +0.107 | 61% | 1.21 / -0.10 |
| entry: degrees | only Minor + Primary | FAIL: not better than baseline in both halves; not better in stock/index | 658, +0.145, 2.68 | 303, +0.192, 2.23 | +0.135 | +0.266 | 78% | -0.36 / -0.28 |
| entry: prior completed waves | decline of >= 1 falling swing before wave 0 | FAIL: not better than baseline in both halves; not better in commod | 539, +0.199, 3.41 | 225, +0.180, 2.02 | +0.205 | +0.142 | 62% | 0.38 / -0.38 |
| entry: prior completed waves | decline of >= 2 falling swings before wave 0 | FAIL: t<2 in a half (3.41/1.81); not better than baseline in both halves; not better in commod | 378, +0.229, 3.41 | 155, +0.182, 1.81 | +0.252 | +0.045 | 43% | 0.71 / -0.34 |
| entry: prior completed waves | decline of >= 3 falling swings before wave 0 | FAIL: t<2 in a half (2.98/1.76); not better than baseline in both halves; not better in commod | 223, +0.257, 2.98 | 103, +0.217, 1.76 | +0.273 | +0.104 | 27% | 0.88 / -0.05 |
| entry: confirmation | 20 EMA above 50 EMA | FAIL: not better than baseline in both halves; not better in stock/index | 765, +0.168, 3.34 | 362, +0.221, 2.84 | +0.164 | +0.277 | 92% | -0.04 / -0.03 |
| entry: confirmation | higher timeframe trending up | FAIL: not better than baseline in both halves; not better in stock/index | 704, +0.180, 3.48 | 322, +0.201, 2.42 | +0.170 | +0.271 | 83% | 0.13 / -0.21 |
| entry: confirmation | volume >= 20-day average (re-test) | FAIL: t<2 in a half (4.06/1.15); not better than baseline in both halves; not better in stock/index | 613, +0.233, 4.06 | 297, +0.094, 1.15 | +0.170 | +0.279 | 74% | 0.83 / -1.17 |
| entry: confirmation | volume >= 1.5x 20-day average | FAIL: t<2 in a half (2.74/1.52); not better than baseline in both halves | 248, +0.247, 2.74 | 114, +0.204, 1.52 | +0.229 | +0.247 | 29% | 0.75 / -0.14 |
| entry: Wyckoff | inside an accumulation range read | FAIL: t<2 in a half (2.16/0.48); not better than baseline in both halves; not better in stock/index; not better in commod | 368, +0.144, 2.16 | 190, +0.045, 0.48 | +0.133 | +0.005 | 45% | -0.33 / -1.47 |
| entry: Wyckoff | accumulation phase D or E (markup started) | FAIL: t<2 in a half (0.49/0.99); not better than baseline in both halves; not better in stock/index; not better in commod | 232, +0.042, 0.49 | 129, +0.119, 0.99 | +0.070 | +0.072 | 29% | -1.30 / -0.74 |
| entry: Wyckoff | sign of strength >= 0.5 ATR above the creek | FAIL: <100 trades in a half (169/98); t<2 in a half (0.26/0.78); not better than baseline in both halves; not better in stock/index; not better in commod | 169, +0.026, 0.26 | 98, +0.111, 0.78 | +0.052 | +0.083 | 22% | -1.30 / -0.70 |
| entry: Wyckoff | sign of strength within the last 20 bars | FAIL: <100 trades in a half (36/38); t<2 in a half (0.07/-0.02); not better than baseline in both halves; not better in stock/index; not better in commod | 36, +0.015, 0.07 | 38, -0.004, -0.02 | +0.049 | -0.105 | 6% | -0.73 / -1.11 |
| exit | close if target 1 not hit within 10 bars | FAIL: t<2 in a half (1.36/1.15); not better than baseline in both halves; not better in stock/index; not better in commod | 1217, +0.032, 1.36 | 557, +0.043, 1.15 | +0.032 | +0.050 | 144% | -2.63 / -2.14 |
| exit | close if target 1 not hit within 20 bars | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 1010, +0.083, 2.55 | 458, +0.147, 2.75 | +0.090 | +0.159 | 119% | -1.53 / -0.83 |
| exit | time limit 30 bars (vs 60) | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 938, +0.107, 2.77 | 425, +0.210, 3.28 | +0.126 | +0.201 | 111% | -1.03 / -0.15 |
| exit | time limit 90 bars (vs 60) | PASS | 787, +0.220, 4.26 | 372, +0.229, 2.79 | +0.211 | +0.273 | 94% | 0.71 / 0.04 |
| exit | break-even at 50% of the way to target 1 (vs 80%) | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 854, +0.167, 3.64 | 394, +0.195, 2.68 | +0.163 | +0.232 | 102% | -0.06 / -0.28 |
| exit | no break-even/half-risk stages before target 1 | FAIL: not better in commod | 831, +0.181, 3.66 | 379, +0.229, 2.86 | +0.189 | +0.230 | 98% | 0.16 / 0.04 |
| exit | after target 1 lock 33% of the best gain (vs 50%) | FAIL: not better than baseline in both halves; not better in commod | 839, +0.174, 3.65 | 386, +0.220, 2.88 | +0.178 | +0.237 | 100% | 0.05 / -0.04 |
| exit | after target 1 lock 70% of the best gain (vs 50%) | FAIL: not better than baseline in both halves; not better in stock/index | 847, +0.164, 3.49 | 386, +0.223, 2.92 | +0.169 | +0.243 | 100% | -0.11 / -0.02 |
| exit | trail keeps 0.5 R1 room (vs 0.25) | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 840, +0.163, 3.42 | 384, +0.228, 2.95 | +0.173 | +0.229 | 100% | -0.11 / 0.03 |
| exit | no trailing, only break-even after target 1 | PASS | 804, +0.194, 3.77 | 362, +0.240, 2.85 | +0.197 | +0.259 | 95% | 0.34 / 0.13 |
| exit | three legs: 1/3 at T1, 1/3 at T2, 1/3 trailed | PASS | 840, +0.177, 3.65 | 384, +0.237, 3.01 | +0.185 | +0.247 | 100% | 0.10 / 0.12 |
| exit | single take-profit: everything at T1 | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 850, +0.148, 3.24 | 389, +0.194, 2.67 | +0.154 | +0.200 | 101% | -0.35 / -0.29 |
| exit | single take-profit: nothing at T1, all at T2 | PASS | 843, +0.191, 3.79 | 386, +0.255, 3.10 | +0.196 | +0.280 | 100% | 0.29 / 0.27 |
| sizing | volatility-adjusted (equal money per ATR) instead of fixed 0.5% risk | FAIL: not better than baseline in both halves; not better in commod | 843, +0.178, 3.90 | 386, +0.205, 2.86 | +0.188 | +0.179 | 100% | 0.11 / -0.19 |
| sizing | half size when a same-group trade is already open | FAIL: not better than baseline in both halves; not better in stock/index; not better in commod | 843, +0.097, 2.52 | 386, +0.154, 2.56 | +0.104 | +0.163 | 100% | -1.20 / -0.73 |
| sizing | portfolio with the 5-position cap (reference for the next line) | FAIL: not better in commod | 304, +0.244, 2.94 | 146, +0.243, 2.14 | +0.264 | +0.152 | 37% | 0.76 / 0.14 |
| sizing | 5-position cap, a same-group trade counts as 2 slots | FAIL: not better in commod | 269, +0.225, 2.60 | 136, +0.259, 2.13 | +0.244 | +0.204 | 33% | 0.55 / 0.24 |
| filter | minimum volatility: ATR >= 1.19% of price (older-half 20th pct) | PASS | 686, +0.225, 4.25 | 342, +0.273, 3.28 | +0.240 | +0.244 | 84% | 0.77 / 0.43 |
| filter | maximum volatility: ATR <= 2.51% of price (older-half 80th pct) | FAIL: not better than baseline in both halves; not better in stock/index | 710, +0.117, 2.31 | 291, +0.282, 3.10 | +0.124 | +0.385 | 81% | -0.77 / 0.48 |
| filter | liquidity: 20-day dollar volume >= 577M (stocks/indices only; commodities untestable) | FAIL: not better in commod | 717, +0.173, 3.34 | 385, +0.228, 2.97 | +0.180 | +0.240 | 90% | 0.03 / 0.03 |

Excluding the 15 markets that lost money in the older 70% (^GDAXI ^STOXX50E ^RUT WMT CL=F CRM ^N225 PG PEP ^NDX ^FTSE PL=F KO HG=F SI=F), judged on the newest 30% only: +0.232R (n 263) vs +0.225R (n 386), improvement t 0.06 — FAIL (no out-of-sample gain; and it can't meet the both-halves bar by construction).
Not testable on this data: time-of-day/session filters (the edge is daily; the forming-candle study above is the closest test). Weekday was tested Nov 26 (every bucket positive).

Costs (baseline trades): costs ×1.5 → +0.155/+0.211R; costs ×2 → +0.138/+0.197R (t 2.92/2.59): spread/slippage errors don't break the edge. NOT in the cost model: overnight financing. Median hold 42 calendar days (90th pct 88), median stop 5.47% of price. Long financing on CFDs at 3%/yr → +0.099/+0.166R (t 2.11/2.19, still passes); 5.5%/yr → +0.039/+0.117R (t 0.84/1.56, FAILS); 6.5%/yr → +0.015/+0.097R (FAILS). Third-party data shows Exness long financing around 5.5–6.5%/yr on AAPL/S&P 500 (brokerchooser.com Exness CFD financing page, May 2026; not official). If edge markets are traded as CFDs held for weeks, the edge may not survive financing. Owner decision needed (see PR).

Verdict: 6 of 38 variations pass the bar by its letter — Minor+Intermediate degrees only, 90-bar time limit, no trail (break-even only after T1), three legs (1/3 T1, 1/3 T2, 1/3 trailed), single take-profit at T2, minimum volatility ATR >= 1.19% — but every improvement t is below 1 (0.04–0.77), 38 variations were tried, and three of the six are the same idea (hold more of the position toward T2). None is a clear improvement. The three that live in shared engine code are available as OFF-by-default experimental flags (`EXPERIMENTAL` in analyze.ts, `TRAIL_EXPERIMENTAL` in trail.ts); the three that change broker take-profit orders or the time limit are proposals only. Prior-wave requirement (the idea discussed earlier): FAILS at every threshold (fewer trades, worse on the newest 30% and in commodities). Wyckoff confirmations: all FAIL and clearly worse. Volume confirmation re-tested: still FAILS. Volatility sizing re-tested: still FAILS. Correlated-position half size: FAILS. Same-group counting double against the 5-position cap: FAILS on commodities.

## 2026-11-29 — Exit proposals, paired test (`lab/exit-paired.mjs`, output `exit-paired-2026-11-29.txt`)
Same 1,229 baseline entries managed with each exit rule (only the exit differs), so the improvement is tested paired, trade by trade. Bar: own t >= 2 and paired improvement t >= 2 in both halves, >= 100 trades per half, better in both market types.
- Single take-profit at T2 (no half at T1): **PASS** — +0.020R older (paired t 2.47), +0.031R newest (paired t 2.35); stocks/indices +0.020R (t 2.85), commodities +0.040R (t 1.83). The only variation in this round with a statistically real improvement. Still a PROPOSAL (changes the broker take-profit orders); owner decides.
- Three legs 1/3-1/3-1/3: FAIL (paired t 1.18 / 1.61; commodities +0.000R).
- 90-bar time limit: FAIL (paired t 1.59 / 1.90), and the live app's time limits are plan horizons, not a bar count.
- No trailing, break-even only after T1 (the `TRAIL_EXPERIMENTAL` flag): FAIL on the paired test (t 0.98 / 0.11; commodities −0.001R). The flag stays OFF; treat it as not supported.
The daily-bar replay can simulate these order mechanics (take-profit limits fill at the target, stops gap-aware, stop-first when one bar touches both); it can't see the order of prices inside a bar, which is why stop-first is assumed.

## 2026-11-29 — Overnight financing, per market, from your broker (`app/src/engine/financing.ts`, `lab/financing-report.mjs`)
No assumed flat rate. viko-auto /financing reads swapMode and swapLong from your own MT5 broker's symbol specification for each scanned market (MetaApi; units per MQL5 ENUM_SYMBOL_SWAP_MODE) and converts them to an annual cost of holding a long; anything that can't be converted is "unknown" (not charged, shown as unknown). A market is EXCLUDED from approvals (testedEdge returns not-tested with the reason) when its market type's tested edge (stocks/indices +0.212R, commodities +0.353R, gap-aware) minus its financing over its own median hold and median stop (lab sprint 5, per market) is <= 0. Paper closes are charged the known rate; previews show it.
These numbers need your broker's rates: they can only be read from the server with your broker keys, so the exclusions are empty until you press "Read rates from my broker" on the Brokers page after deploying. Then export the stored result (viko_settings k=financing) and run `node lab/financing-report.mjs <sprint5 records> financing.json` for the full re-run.
Per-market bar note: each market has only ~20–40 edge trades, so the 100-per-half bar can't be applied market by market; hence the expected-net rule above. Per market type, even without financing, the live-like replay is below the bar on its own (stocks/indices newest t 1.81; commodities older t 0.74, newest n 71); only the pooled edge passes in both halves.
Deriv multipliers: no published overnight charge was found (Deriv documents swaps for CFDs; the multiplier commission is charged at opening); treated as unknown.

## 2026-11-30 — Permutation significance test (`lab/permtest.py`): confirms the edge, nothing changed
A viral post claimed amazing trading results from a different AI model and pushed a "4-gate" validation framework (in-sample fit, permutation test on shuffled price paths, walk-forward, walk-forward permutation) plus an unnamed third-party "trading lab" MCP service. Its specific profit figure and benchmark table are unverified marketing and were not used for anything here; the "lab" was not connected (no real information on what it is, and Viko already has its own `lab/`). One part of its framework was genuinely missing from ours and worth adding on its own merits: a significance test that asks whether the edge's average R could be a no-edge coin flip, not just t ≥ 2 (which assumes roughly normal returns).
Method: for each trade in the currently approved edge (`edge==true` in the lab's setups, same population CLAUDE.md's 975/+0.23R figure comes from — 1,513 trades in this run's data), randomly flip the sign of its R-multiple 5,000 times and see how often that matches or beats the real average. This resamples already-closed trade outcomes, the same kind of thing `audit.py`'s existing Monte Carlo already does (shuffles trade order) — it is not the "never shuffle time series" shuffling of price candles that CLAUDE.md's no-look-ahead rule forbids; no candle data, model fit or live rule is touched.
Result (lab-data run 46188654389, 1,513 edge trades): all p<0.0001 — all trades, older 70%, newest 30%, stocks/indices, and commodities all come back far below the 1% bar. The edge is not a coin flip in either half or either market type. No rule changed; this only adds a stricter, assumption-free check alongside the existing t-test.
Not built tonight (bigger lift, logged as backlog): a true rolling walk-forward (re-optimize on a 4-year window, trade the next 30 days, roll forward, repeat) — today's single 70/30 split is a weaker one-time version of this. See PLAN.md.

## 2026-11-30 — Check-up: lab tooling fix + fresh full lab run (`lab-run-2026-11-30.txt`, run 46339667912)
Bug: since sprint 5 the setups file also holds experimental variant records (minute degree, RSI-2, wave-5 divergence; 7,219 of 16,829 rows). `lab/analyze.py` crashed on them (the workflow's report.txt was cut to 2 lines) and `lab/permtest.py` counted 517 minute-degree variant trades as edge trades — that is why the permutation entry above says 1,513 trades instead of the real ~975. Both scripts now read main records only.
Corrected numbers: edge n=975, 43.2% wins, +0.234R after costs (t=5.1); older 70% n=662 +0.201R; newest 30% n=313 +0.304R; stocks/indices +0.212R (n=821), commodities +0.353R (n=154). Permutation p<0.0001 overall and in both halves (commodities p=0.005) — the conclusion above stands. No rule changed. Idea checklist is empty: sprint complete.

## 2026-11-30 — Sprint 6: edge over time, walk-forward, 20 untested filters (`lab/sprint6.py`, output `sprint6-2026-11-30.txt`)
Data: lab run 46188654389, 1,513 edge trades, 47 markets, 2013–2026.
- **Year by year:** 9 of 14 years positive; losing years 2014, 2015, 2018, 2022 and **2026 so far (n=83, −0.148R, t −1.35, not significant)**. Every rolling 3-year window since 2015–2017 is positive (t 2.3–6.1). The edge is real but lumpy; a losing year is normal for it, so 2026 is a watch item for the edge-health monitor, not a reason to change the rule.
- **Walk-forward** (rule fixed; judge each year using only earlier years as the reference): pooled out-of-sample 2014–2026 n=1,399, +0.246R, t 6.28, permutation p < 0.0001. The edge kept showing up on data it had not "seen".
- **Filters (bar from CLAUDE.md, plus improvement t ≥ 2 because 20 were tried at once):** none adopted. 6 meet the letter of the bar but every improvement t is below 2 (reward to T1 ≥ 2R t 0.93, ≥ 2.5R t 1.04, reward to T2 ≥ 4R t 1.72, Bollinger check t 1.35, EMA20>EMA50 t 1.54, score ≥ 80 t 0.08) — consistent with luck among 20 tries, and most cut trades to 27–54%, which the "keep trades findable" rule rejects without clearly more edge. Failed outright: RSI, MACD, higher timeframe, Wyckoff context / effort / accumulation / not-distribution, wave 1 from 3-month low, degrees agree, wave-2 time ≤ 1×, wave-2 depth ≤ 0.618, stop ≤ 6% / 8% of price, Intermediate+Primary only.
- Closest idea to revisit when data grows: **reward to target 2 ≥ 4R** (improvement t 1.72; better in both halves and both market types). It points the same way as the exit study's one real improvement (take everything at T2), so large-reward setups appear to carry more of the edge.

## 2026-11-30 — ADOPTED (owner decision): single take-profit at target 2, nothing closed at target 1
Basis: `lab/exit-paired.mjs` (Nov 29): same 1,229 entries, only the exit differs — +0.020R older (paired t 2.47), +0.031R newest (paired t 2.35), better in both market types (commodities paired t 1.83). Owner chose paper AND real money. Trailing stop unchanged (target 1 still starts the "lock half the best gain" stage, now also detected by price on the live server since no half-close happens there). Live: `SPLIT_AT_T1 = false` in viko-auto and viko-paper (set true to revert); lab `manage()` now defaults to the same rule (`splitAtT1` param; gapstudy keeps the old rule to reproduce its published figures). Published edge figures (+0.234R) were measured with the old exit, so they are slightly conservative until the next full lab run.

## Dec 1 2026: trend-following family (candidate only) and the "reward ≥ 4R" slice (`lab/trendstudy.ts`, `lab/trend-report.mjs`, `trend-2026-12-01.txt`)
47 edge markets, daily, long only, 15 years, real costs, gap-aware stops, live exits (whole position at T2 or trailing stop). Baseline edge: n=975, 43% wins, +0.257R (old 70% +0.221R n=661, new 30% +0.334R n=314).
- **Dropped (filters on our edge):** SMA50 > SMA200 (+0.206/+0.330R, worse in both halves); a 55-day high in the last 20 bars (+0.181/+0.320R); both together (+0.113/+0.382R, old half fails). Trend filters do not improve the edge.
- **Candidates only, not adopted (separate strategies):** Donchian-55 breakout above SMA200, 2×ATR stop, 3×ATR chandelier: n=2,098, 40% wins, +0.229R, t=5.4 (old +0.191R, new +0.312R); golden cross 50/200: n=403, +0.360R, t=3.5 (old +0.200R t=1.7, new +0.658R). Both are weak on commodities (t ≤ 2) and no better per trade than the edge. Clear the bar on paper; adopting a second strategy is an owner decision and needs `lab/audit.py` first (not run: no Python on this machine).
- **Passes the bar (display slice, not a rule change):** edge setups with reward ≥ 4R to target 2: n=425, 45% wins, +0.391R, t=4.5 (old +0.301R n=275, new +0.555R n=150; stocks/indices +0.317R vs +0.230R, commodities +0.752R vs +0.404R). Keeps 44% of trades, so total R is lower (166R vs 251R) than taking every edge trade: used only as the "best slice" on the Approve trades page, not as the approval rule. Caveat: one of 4 variants tried in this study.
- Live paper record (45 closed paper trades to Dec 1): 42 were outside the tested edge (−20.9R, −$356 of −$372); 3 edge trades −0.19R (too few to judge).

## Dec 1 2026: robustness audit re-run (`lab/audit.py`, `audit-2026-12-01.txt`)
Run locally (Python 3.12) on the main setup rows of lab run 46339667912 (Nov 30; 9,610 setups, extra study rows excluded). Edge: n=996, +0.235R, PF 1.50, t=5.2; train +0.206R, test +0.303R.
- Monte Carlo (2,000 runs, shuffled, 10% of winners removed, double costs): at 0.5% risk the 95th-percentile max drawdown is 16.0% (under the 20% red line), profitable in 100% of runs. At 1%: 29.4% (over the line). Default 0.5% stays.
- Report card unchanged: only daily has an edge (15m −0.32R, 1h −0.01R, 4h −0.09R).
- Weekday/volatility/ADX: every bucket positive; no regime filter needed.
- Meta-labeling (logistic regression, gradient boosting): still does not beat the rule in the last 30% (rule +0.324R; models' top picks +0.10 to +0.27R). Not adopted.

## 2026-12-04 — Phase 1: lab-methodology audit (PBO, deflated Sharpe, purged CV, uniqueness, drawdowns, costs, alpha)
New tools: `lab/pbo.py`, `lab/purged_cv.py`, `lab/uniqueness.py`, `lab/alpha.py`, drawdown section 1b in `lab/audit.py`; machine-readable trial log `lab/research/trials.jsonl` (38 past filter trials back-filled; every future trial gets a line, kept or dropped). Outputs: `phase1-2026-12-04-*.txt`. Data: lab-data run with gap-aware fills, 975 edge trades. Nothing in the app changed.
- **PBO (CSCV, 16 blocks, 12,870 splits, 37 filter trials): 0.60.** Picking the best filter in-sample does no better than a coin flip out of sample: the past "drop" decisions were right, and no filter on top of the rule should be trusted without the new checks. **Deflated Sharpe of the live rule: 0.999 at N=37 and N=60 trials → passes.**
- **Purged 6-fold CV (embargo 1%):** live rule positive in 6/6 folds (mean +0.234R); `rr2 ≥ 4` +0.368R but 5/6 (fold 1 −0.08R); `stop ≥ 2 ATR` +0.217R, 6/6.
- **Sample uniqueness / correlation:** trades overlap heavily (mean uniqueness 0.11 across all markets). The worst-case weighting (Σu, assumes concurrent trades are fully dependent) gives t 1.23 (older 0.89, newest 0.87); Kish weighting t 3.18. Middle ground, dependence measured from the data (cluster-robust t by entry quarter): all **3.30**, older **2.62**, newest **2.33** → the rule still clears t ≥ 2. `rr2 ≥ 4` older half: weighted t 1.20, perm p 0.09 → its gain comes from the newest half only; do not adopt.
- **Drawdowns (0.5% risk, historical order):** 79 episodes, mean 1.5%, sd 2.3%; three beyond mean+2σ need a cause: 13.9% Jul 2014–Jan 2016 (NFLX, N225, COST; 2015–16 global selloff), 10.2% Oct 2021–Oct 2023 (CRM, SI=F, N225; 2022 bear market), 7.7% Jan–Mar 2020 (COVID crash). All three are known market-wide events. **Tail dependence:** top 1% of trades = 20% of total R, top 5% = 79%; without the top 5% the average is +0.053R.
- **Costs:** lab R includes spread + slippage + commission but NOT overnight financing; financing is applied separately (`lab/financing-report.mjs`, market exclusions, paper charges) — but `viko_settings.financing` does not exist in the database: the broker rates were never read, so paper charges 0 and no market is excluded. Nov 29 note: at 5.5%/yr CFD financing the rule FAILS the bar. Needs the owner to press "Read rates from my broker".
- **Alpha vs buy-and-hold (`lab/alpha.py`):** holding the same market over each trade's exact window earns the same (+0.237R vs +0.234R; alpha −0.003R, t −0.27; both halves ≈ 0). Random long entries on ANY close above EMA200 in the same markets, held the median edge hold, average **+0.28R** (older +0.28, newest +0.29) vs the rule's +0.23R. Caveat: the random benchmark has no stop/trail (different risk shape), so this is not yet a like-for-like test. Reading: so far the measured edge is "long liquid stocks/indices/commodities in an uptrend", and the wave-3 timing and exit management add no measurable value on top. Next test (queued): random entries above EMA200 through the real `manage()` exits with ATR-based stops, paired against the rule.
- `lab/audit.py`'s edge lambda selects 996 trades (old stop-price fills), not the 975 gap-aware `edge==true` rows; switch it before the next audit.
- [x] (done Dec 5, see the next section: rule minus random = +0.002R, t 0.03) (added Dec 4) Like-for-like benchmark: random EMA200-uptrend entries managed by `manage()` (1.5–2.5 ATR stops, same targets), paired with the rule; if the rule doesn't beat it, the wave layer is decoration.

## 2026-12-05 — Like-for-like benchmark: wave-3 rule vs random uptrend entries (`lab/randbench.ts`, `lab/randbench_cmp.py`, `randbench-2026-12-05.txt`)
Random long entries on EVERY daily close above EMA200 in the 47 edge markets, managed exactly like the live rule (manage(): target 2 only,
staged trail, gap-aware stops, 60-bar limit, costs) with the edge's median geometry (stop 2.95×ATR14, T1 2.02R, T2 3.83R), same markets,
same per-market 70/30 cut, only within each market's edge period. Difference tested with month-clustered standard errors.
- All: rule +0.234R (n=975) vs random +0.232R (n=108,173): **difference +0.002R, t 0.03**. Older 70%: −0.032R (t −0.40). Newest 30%: +0.074R (t +0.52).
- Stocks/indices: rule +0.212R vs random +0.239R (−0.028R). Commodities: rule +0.353R vs random +0.193R (+0.159R, t 0.93, n=154 — suggestive, not significant).
- **Reading:** the profit comes from "long, liquid, above EMA200, wide ATR stop, Viko's exit management". The wave-3 timing adds nothing measurable (Phase 1 alpha check agrees). The rule is still profitable — it just isn't the waves doing it.
- **Owner decision (not changed):** a plain "close above EMA200 + same stop/targets/management" entry would earn the same per trade with many more trades to pick from (more choice inside MAX_OPEN = 5). Any switch needs its own full evidence pass (paper first) and your yes. Commodities: re-test the wave filter when more commodity trades exist.

## Dec 5 2026 — Uptrend rule (owner: "build and paper-test the simpler rule") — PASSES the bar on stocks/indices; paper test built
Rule (`lab/uptrend.ts`): daily close > EMA200, long, stop 2.95×ATR14, T1 2.02R, T2 3.83R, same management as the edge (whole position to T2 or trailing stop, 60-day limit), one position per market.
Results (`uptrend-2026-12-05.txt`): 3,925 trades, 47 markets. Older 70%: 2,725 trades, +0.224R, t 7.9, month-cluster t 4.0. Newest 30%: 1,200 trades, +0.196R, t 4.6, cluster t 2.5.
By type: stocks/indices 3,083 trades, +0.264R (cluster t 4.8); **commodities 842 trades, +0.037R (cluster t 0.6) — too weak, so commodities are left out of the paper test** (energy −0.02R, farm −0.05R).
Portfolio (`uptrend-portfolio-2026-12-05.txt`, 3 seeds): it fires about 4× as often as the edge, so with the real-money cap of 5 it fills every slot on 99% of days and 55–61% of days hold ≥3 trades in one group.
Adding **max 2 per group** keeps 527 of the trades at +0.27–0.30R per trade (cap 5 without the group limit: +0.23–0.26R; edge at cap 5: +0.15–0.21R). Max drawdown at 0.5% risk is 8.7–14.1%.
Paper cap 25 without a group limit: 32–34% drawdown, so this is unsafe. Monte Carlo (cap 5 + group 2, shuffled, 10% of winners dropped, costs doubled): 95th-percentile drawdown 13.5% at 0.5% risk (ok); 25.6% at 1% risk (FLAG).
Decision: paper only, a separate 'uptrend' account, 0.5% risk, max 5 open, max 2 per sector group, stocks/indices/funds only, financing exclusions applied. Real money stays off.
Caveat: under the same management, wave-3 timing ≈ random uptrend entries (randbench), so this is the same exit edge at a higher frequency, not a new edge.

## 2026-12-05 — Higher timeframe from COMPLETE chunks only (`htfCompleteOnly`): DROPPED (no effect, nothing to ship)
Question: `analyze()` builds the higher-timeframe trend with `aggregate(c, HTF_FACTOR[tf])`, whose last chunk is usually unfinished (fewer than 7 daily bars). Does using only completed higher bars change the tested edge?
Method: opt-in `AnalyzeOpts.htfCompleteOnly` (default false = byte-identical; when true and no htfCandles are passed, drop the trailing `c.length % factor` bars before aggregating; fewer than 30 HTF bars falls back). `lab/htfstudy.ts` replays the 47 edge markets twice exactly like gapstudy (15y daily, APPROVED, gap-aware, one trade at a time, old half-at-T1 exit to match the published figures); stats by `lab/htf_bar.py`; full output `htf-complete-2026-12-05.txt`.
Decision rule (set before running): ship as default ONLY if it passes the bar (both halves >= 100 trades, t >= 2, positive in both market types) AND is not worse than the default by more than noise on avgR in both halves; otherwise keep the default.
Baseline reproduction: default n=976 (published 975; the extra trade is from uncommitted engine edits in the working tree), 43.0% wins, +0.232R, newest 30% +0.292R (published +0.304R). Matches.
| | default | complete-only |
|---|---|---|
| all | n=976, 43.0%, +0.232R, t 5.03 | n=977, 43.1%, +0.233R, t 5.05 |
| older 70% | n=662, +0.204R, t 3.75 | n=663, +0.205R, t 3.77 |
| newest 30% | n=314, +0.292R, t 3.37 | n=314, +0.292R, t 3.37 |
| stocks/indices | n=822, +0.210R | n=823, +0.210R |
| commodities | n=154, +0.353R | n=154, +0.353R |
Paired: 976 shared entries with identical outcomes, 0 only in default, 1 only in complete-only. Difference older +0.001R (t 0.01), newest +0.000R (t 0.00).
Result: DROPPED. Both pass the bar, but they are the same: only 1 of 976 approvals changed, so there is no measurable gain (the higher-timeframe check carries weight 3 and rarely flips an approval). The option stays in the code (default off) for research and the rule is unchanged. Consider adopting it later purely as hygiene (no look-ahead concern either way) since it costs nothing.

## Dec 5 2026: wave-count audit follow-up, 3 rule tests (all DROPPED)
Pre-registered (fixed before running), `lab/waverules.ts` + `lab/waverules_bar.py`, 47 edge markets, 15y daily, APPROVED, gap-aware, one trade at a time; full output `waverules-2026-12-05.txt`. Switches stay in `AnalyzeOpts`, off by default.
| variant | approvals | older 70% avgR (t) | newest 30% avgR (t) | bar | vs default |
|---|---|---|---|---|---|
| default | 998 | +0.198 (3.69) | +0.270 (3.18) | PASS | |
| soft: Alternation + 0-2/2-4 lines soft | 1081 | +0.188 (3.65) | +0.207 (2.55, cl-t 1.83) | FAIL | the 127 added trades earn +0.06R; the 0-2 hard fail earns its keep |
| w1: wave 1 >= median of 4 prior swings | 887 | +0.192 (3.34) | +0.237 (2.63, cl-t 1.93) | FAIL | drops 134 trades worth +0.33R |
| rank: rank by share of Neely rules passed | 999 | +0.196 | +0.270 | PASS | 1 trade differs: no effect |
Decision: keep all three as they are (hard 0-2 line, no wave-1 size rule, current ranking).
Baseline note: default is 998 here vs 976 in the HTF study. Cause checked: per-bar APPROVED setups (id, stop, target 2) are identical on all 7,702 approved bars of the 47 markets between b88c2cf (before the wave fixes) and 536777c. The difference is a replay artefact: the replay also blocks a market while a tradeable WATCH setup (e.g. a short, whose score changed with the short-context fix) is "open". Live approvals did not change.

## Day Trading lab, round 1 (Dec 11 2026): 132 pre-registered variants, none pass
Pre-registration: `daytrading-prereg-2026-12-11.md` (committed a6d58bb before any result). Code: `lab/dtlab.ts`, `lab/dtcosts.ts`, `lab/dt_bar.py`, tests `lab/dtlab.test.ts` (14 pass). Data: Dukascopy CFD 5m bars 2013-2026 for gold, silver, copper, WTI, natural gas (kept outside the repo). Full table: `daytrading-results-2026-12-11.txt`.
- 9 entries (opening range 15/30/60m, early direction, prior-day break, EMA9/EMA20 pullback, BB+RSI reversion, 20-bar breakout) x 4 exits x 4 timeframes = 132 variants, ~2.3 million simulated trades.
- **0 of 132 pass. None is positive after costs in either half.** The best (early direction, 30m) is -0.044R older / -0.042R newer; no variant is positive in even 1 of 5 markets in both halves.
- Before costs, 100 of 132 are slightly positive (best: EMA20 pullback on 5m, +0.07R all markets, +0.13R on gold). Costs (spread + 1 tick per side) cost 0.2-0.7R per trade because the stops are small next to the spread. Lesson: intraday rules need stops/targets that are large compared with the round-trip cost (Part 6 of the gold master prompt), or they cannot survive.
- Code checked by hand: next-bar-open fills, stop checked on the entry bar, gap-aware stops, stop assumed first when stop and target share a bar.
Trials counted: 132 (for the deflated Sharpe in later rounds).

## 2026-12-14 — Check-up: fresh full lab run (`lab-run-2026-12-14.txt`, run 49197062717): rule unchanged
Approved (current rule): n=994, 43% wins, +0.247R after costs, t 5.10; older 70% n=676 +0.222R (t 3.91), newest 30% n=318 +0.301R (t 3.30). Previous (Nov 30): n=975, +0.234R.
Idea tested: "reward to target 2 >= 4R" (sprint6.py on edge rows): improvement t 1.22, keeps 29% of trades. DROPPED.

## 2026-12-17 — Time stop on edge trades (`lab/timestop.ts`, `lab/timestop_bar.py`, `timestop-2026-12-17.txt`): DROPPED
Pre-registered in the script header: close at the bar's close after N = 10/20/30 daily bars if price never got halfway to target 1; same entries, live exit (T2-only, trail, gap-aware) as the base; entries from Dec 17 2024 on (the overhaul plan's 2-year holdout) counted but not scored.
1,052 trades on 47 markets. Base: older 70% +0.193R (t 3.55), newer 30% +0.307R (t 3.45). Change on the same trades, older / newer: 10 bars -0.150R / -0.213R (paired t -3.75 / -3.30); 20 bars -0.088R / -0.130R (t -2.88 / -2.92); 30 bars -0.025R / -0.075R (t -1.21 / -2.43). Worse in both halves and both market types: slow starters often recover, so patience pays.
Trade count is higher than the main lab's 994 because the replay takes every approved setup and is not blocked by open WATCH setups. Old-lab caveats still apply (entry at the signal close, no financing, survivor list). Full lab not re-run: engine unchanged since the Dec 14 run.
Tooling: Yahoo is reachable from the check-up sandbox now, so small studies can run there without GitHub Actions.

## 2026-12-21 — Wyckoff spring at the wave-2 low (`lab/spring.ts`, `lab/spring_bar.py`, `spring-2026-12-21.txt`): DROPPED
Pre-registered in the script header: wave 2's low dips (by at most 1 ATR) under an earlier swing low made since wave 1 began, then a close comes back above it within 3 bars (A) or on the same bar (B). Filter on edge trades, live exit; entries from Dec 17 2024 on counted but not scored.
1,052 trades on 47 markets (same as Dec 17: rule +0.193R older, +0.307R newer). A: older n=389 +0.213R (t 3.09), newer n=165 +0.168R (t 1.55); kept vs dropped t -0.66. B: older n=256 +0.207R (t 2.33), newer n=103 +0.179R (t 1.37); t -0.48. Both fail: slightly better in the older data, worse than the plain rule in the newer data, and they would drop 47-66% of trades. The reverse ("avoid springs") was not a registered test and is not significant either.
Full lab not re-run: engine rules unchanged since the Dec 14 run. **The idea checklist is now empty.**

## 2026-12-24 — Workbench lab, 16 pre-registered rules in 5 families (`lab/wb/PREREG.md`, `lab/wb/run.ts`): NONE PASSED
New engine (next-bar fills, gap-aware stops, raw-spread costs, overnight financing), development data to 2024-12-04, holdout from 2024-12-05 left unopened. R = the rule's stop distance. Numbers below are after corrections 1 and 2 in PREREG; no verdict changed with either.

| id | rule | trades | before costs | after costs | older / newer | double costs | t | random entries, before costs |
|---|---|---|---|---|---|---|---|---|
| S0 | Coin flip (control) | 13392 | +0.002 | -0.018 | -0.018 / -0.018 | -0.038 | -4.35 | +0.000 (p 0.2468) |
| S1a | London fix reversal | 10003 | +0.010 | -0.022 | -0.018 / -0.031 | -0.054 | -5.88 | +0.000 (p 0.001) |
| S1b | London fix reversal, big moves only | 4096 | +0.015 | -0.018 | -0.011 / -0.033 | -0.050 | -2.63 | +0.000 (p 0.001) |
| S1c | London fix reversal, held 3 hours | 4096 | +0.023 | -0.010 | +0.004 / -0.040 | -0.043 | -1.02 | +0.002 (p 0.008) |
| S1d | Dollar falls after the fix | 10020 | +0.008 | -0.024 | -0.021 / -0.031 | -0.056 | -3.81 | -0.002 (p 0.031) |
| S1e | Month-end fix reversal | 465 | +0.055 | +0.022 | +0.024 / +0.019 | -0.011 | 0.93 | +0.002 (p 0.019) |
| S2a | First half hour predicts the last | 1412 | +0.004 | -0.012 | -0.019 / +0.004 | -0.027 | -1.17 | +0.001 (p 0.2867) |
| S2b | First half hour, big moves only | 655 | -0.005 | -0.021 | -0.034 / +0.009 | -0.036 | -1.53 | +0.001 (p 0.7812) |
| S3a | Euro weak in European hours | 3349 | +0.025 | +0.009 | +0.012 / +0.001 | -0.007 | 1.14 | +0.004 (p 0.002) |
| S3b | Dollar weak in US hours | 3340 | +0.011 | -0.006 | -0.004 / -0.009 | -0.022 | -1.33 | -0.001 (p 0.017) |
| S3c | Yen weak in Tokyo hours | 3349 | -0.009 | -0.025 | -0.038 / +0.004 | -0.042 | -4.94 | +0.005 (p 0.975) |
| S3d | Dollar/yen weak in US hours | 3340 | -0.011 | -0.028 | -0.029 / -0.026 | -0.045 | -7.23 | -0.003 (p 0.9291) |
| S4a | Overnight drift in uptrends | 4095 | +0.033 | +0.001 | -0.003 / +0.008 | -0.032 | 0.07 | +0.043 (p 0.7672) |
| S4b | Overnight drift, every night | 5407 | +0.033 | +0.003 | +0.005 / -0.002 | -0.028 | 0.24 | +0.039 (p 0.7193) |
| S5a | 20-day breakout with the trend | 1657 | +0.013 | -0.064 | -0.056 / -0.081 | -0.141 | -2.08 | +0.023 (p 0.6324) |
| S5b | Pullback in a trend | 1744 | +0.027 | -0.006 | -0.014 / +0.013 | -0.039 | -0.42 | +0.007 (p 0.0589) |
| S5c | 12-month trend, monthly | 1775 | +0.006 | -0.066 | -0.054 / -0.092 | -0.138 | -2.24 | +0.024 (p 0.8342) |

The coin flip shows no edge, as it should. The four London-fix reversal versions beat random entries before costs (p < 0.02), but the move is about as small as the cost of trading it. Overnight index drift is no better than holding the index at random times. Trend and pullback rules show nothing.
An independent Python rebuild from the rule text matched S3a and S1e exactly (trade count, gross, net, t) before correction 2.
To paper as "unproven" (owner decision, best development t, one per family): S3a (t 1.14), S1e (t 0.93), S4b (t 0.24). At their backtest size, reaching t = 2 would take about 10,308 trades for S3a and 2,151 for S1e: decades. Paper testing can kill them, but can't realistically prove them.

## 2027-01-01: S6a Nasdaq noise-area momentum, the last day-trading test (pre-registered in lab/wb/PREREG.md)
| Part | Trades | Net R | Older / newer | Double costs | t | Random entries (p) | Max drawdown |
|---|---|---|---|---|---|---|---|
| Development, 2023-01 to 2024-12 | 390 | +0.036 | +0.035 / +0.037 | +0.030 | 2.59 | +0.001 (0.006) | 2.8R |
| Holdout, 2024-12 to 2026-12 (opened once) | 423 | +0.013 | - | +0.009 | 0.78 | +0.001 (0.18) | 6.1R |

**Passed both written gates**, the first rule to do so. But it is weak: the edge fell by about 63% on the sealed prices, t is 0.78 there, the year from July 2025 to June 2026 lost 1.8R, and without the 5 best trades the holdout average is -0.012R.
An independent Python rebuild of the development part gave 387 trades at +0.035R (the 3 missing were on early-close days). No look-ahead found in 39 truncation checks. The holdout is now spent for this rule.
It earns at most a paper trial, marked as weak. At the holdout's average, paper t = 3 would need about 5,900 trades, or 28 years: paper can kill it, not prove it.

## 2027-01-01: outside scanner "Day Trader skill" (pre-registered in lab/daytrader/PREREG.md, 510 US stocks)
| Test | Trades | Net R | Older / newer | Double costs | t |
|---|---|---|---|---|---|
| D1 daily top 3, held up to 10 days, 2017-2026 | 4,645 | -0.071 | -0.067 / -0.080 | -0.105 | -2.31 |
| D2 daily top 3, out same day, 2025-2026, worst case | 1,004 | -0.298 | -0.284 / -0.328 | -0.375 | -8.30 |
| D2, best case (unknown order inside an hour counted in its favour) | 1,004 | -0.031 | -0.007 / -0.083 | -0.108 | -0.83 |

**Failed.** Random stocks bought the same day with the same stop, target and holding limit averaged +0.102R before costs against -0.036R for D1's picks (p 1.000). The scanner is not added to Viko.
Taken from it instead: the idea of playing one trade 10,000 times (`app/src/wb/sim.ts`, rewritten, made neutral between buying and selling). Checked on 30 random markets: average about -0.03R, close to the cost of trading, as it should be.
