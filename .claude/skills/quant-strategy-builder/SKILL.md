---
name: quant-strategy-builder
description: Use when building, changing or testing any Viko trading rule, setup, filter or ML model. Enforces lab testing with costs, no look-ahead and a time-ordered split before anything reaches the app.
---
# Viko strategy workflow
1. State the hypothesis in one line and the market type/timeframe it should work on.
2. Verify outside facts (APIs, fees, sessions) with web search/fetch; cite URLs.
3. Implement as a variant in `lab/run.ts` (bar-by-bar replay, entry on the next bar, costs from `costs.ts`, Viko's real trade management). Never compute results by hand.
4. Features must be backward-looking and stationary (ATR-normalised distances, returns, RSI). ML labels = triple barrier (stop / target / time). Fit scalers on train only.
5. Evaluate per market with a 70/30 time split. Adopt only if both halves are positive, ≥100 trades each, t ≥ 2, and it holds across ≥2 market types. Under 100 trades = "not enough evidence".
6. Report: trades, win rate, avg R, t, profit factor, max drawdown, markets positive. Record the result in `lab/research/README.md` even when rejected.
