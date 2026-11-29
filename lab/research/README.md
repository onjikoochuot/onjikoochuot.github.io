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
