---
name: quant-robustness-auditor
description: Use before any rule or setting goes to paper autopilot or real money. Runs regime, Monte Carlo and live-safety checks on Viko strategies.
---
# Viko robustness audit
1. Regimes: run `lab/audit.py` — results by weekday, volatility regime, ADX, market type. Propose a filter only if the excluded slice is negative in BOTH train and test.
2. Monte Carlo (≥1,000 runs): shuffle order, drop 10% of winners, double costs. Flag if 95th-percentile drawdown > 20% at the chosen risk per trade.
3. Sizing: risk per trade stays ≤ the app default (0.5%) unless Monte Carlo supports more; never above quarter-Kelly.
4. Live safety (check code in `supabase/functions/viko-auto`, `viko-paper`): daily loss limit, max open trades, duplicate-order protection, real money only on APPROVED (tested-edge) setups, user confirmation for real money.
5. Live decay: compare the last 30 live/paper edge trades with the tested average (TrackRecord `EdgeHealth`). If below the lower bound, recommend paper-only.
