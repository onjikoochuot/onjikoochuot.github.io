# Claude Code brief: Viko 2.0, step 1 "truth checks" (owner-approved 2026-12-14)

Read `CLAUDE.md`, then `lab/research/rethink-2026-12/00-SYNTHESIS.md` (sections 1–2). The owner approved the new direction: Viko becomes a portfolio app, intraday trading is switched off, and Elliott Wave/Wyckoff stay only as explanation. This brief covers **only the research checks**. Don't change any trading rule, the live app, real-money settings or limits.

The goal is to find out how real the current edge is (`testedEdge()`: 975 trades, +0.23R after costs) before we build anything on it. Use the existing lab data on the `lab-data` branch and existing tools (`lab/analyze.py`, `permtest.py`, `audit.py`, the purged-CV/PBO scripts). Delegate data crunching to Sonnet subagents. Keep conclusions for yourself.

## Check 1: overnight financing (swap) costs
- Check whether `app/src/engine/costs.ts` and the lab charge a per-night financing cost on positions held overnight. (They probably don't: today's model is fee + slippage per side.)
- Look up current swap rates for the brokers Viko uses (MT5 CFD brokers licensed in Kenya, Deriv) for stock CFDs, index CFDs, gold, oil and other commodities. Web search, and cite URLs with dates. If rates can't be confirmed, use a documented range: low, mid and high.
- Recompute all 975 trades with swap charged for every night held, at each rate level. Report average R and t per asset class and overall, on the older 70% and the newer 30%.
- Note whether futures, ETFs or real stocks (no swap) would avoid the cost.

## Check 2: honest statistics
- Recompute the t-stat with trades **clustered by entry week** (or day), so that trades opened together count as one. Also run a block bootstrap by month.
- Count every variant the lab has ever tried (`trials.jsonl`, the sprint files, the Daily Money and Day Trading round counts). Compute the **deflated Sharpe ratio** and a White reality-check or FDR p-value for the edge, given that many trials.
- **Random baseline:** random entries on the same markets and days with the same filters (above EMA200, daily, buy-only) and the same stop and exit rules, 1,000 runs. Where does +0.23R sit in that distribution?

## Check 3: ablation (does the wave count add anything?)
Use the same universe, the same exits (current trail and target-2 logic) and the same costs, on the 70/30 split. Add one ingredient at a time:
1. Close above EMA200, with a random-day or breakout entry (choose one and pre-register it in the README first)
2. Plus the stop ≥ 1.5× ATR
3. Plus the wave-3 entry (the current rule)
4. Plus the Wyckoff confirmation, if separable

Report trades, win %, mean R, t and maximum drawdown for each step. If step 2 ≈ step 3, the edge is trend, not wave counting.

## Check 4: repaint test
For a random sample of ≥ 300 historical bars per timeframe, run `analyze()` on candles [0..t], then on [0..t+N] for N = 5, 20 and 60. Record whether the wave label, verdict, entry, stop or target **at bar t** changed. Report the % of setups that change. If the lab replay already only ever sees [0..t], confirm that in code and say so. Repainting also matters for what the owner sees live.

## Check 5: overnight vs daytime
For the 975 trades, split each trade's R into close→open (overnight gaps) and open→close (daytime) parts. Do the same for the random baseline. Report the shares on both halves.

## Rules
- Pre-register each check's method in `lab/research/README.md` before running it, and log the results there, kept or not.
- Compute everything in code. Don't estimate.
- No changes to `testedEdge()`, live trading or limits. This is analysis only.

## Report to the owner (max 15 lines, plain language)
A table of the original edge vs: after swap (low/mid/high), clustered t, deflated Sharpe, random-baseline percentile, ablation steps, repaint %, and the overnight share. Then your verdict, one of:
- (a) the edge is solid, so build the portfolio engine on it;
- (b) it's real but smaller, so build it, but treat it as a trend sleeve among others;
- (c) it doesn't survive, so start the portfolio engine from the plain trend benchmark.

Then list what you need the owner to decide.
