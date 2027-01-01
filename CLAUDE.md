# Viko — working rules for Claude

Viko is a rules-based trading app (Elliott Wave per Glenn Neely + Wyckoff) with paper and real-money trading. The owner's goals, in order: keep it bug-free, keep it profitable, keep learning — and spend as few credits as possible.

## How decisions are made here
- **Evidence before opinion.** No trading rule, filter or setting changes because it sounds good (videos, articles, "best practices"). It changes only when the research lab shows it improves results after costs on BOTH the older 70% and the newer 30% of the data (time-ordered, per market), with at least 100 trades in each half, t ≥ 2, holding across market types. Log every test, kept or dropped, in `lab/research/README.md`.
- **Compute, don't estimate.** Every number about prices, indicators or results comes from code (lab scripts, Python, tests) — never mental arithmetic.
- **No look-ahead.** The engine sees only candles up to the bar being judged. Never shuffle time series; fit any scaler or model on training data only.
- **Realistic costs** (`app/src/engine/costs.ts`) in every backtest, preview and paper trade.
- **Robustness:** before shipping a rule, run `lab/audit.py`: Monte Carlo (shuffle, drop 10% of winners, double costs) — flag if the 95th-percentile drawdown at the default risk exceeds 20%; report card per timeframe; regime breakdown.
- **Keep trades findable.** The owner wants about one approval a day across the scanned markets. A filter that halves frequency must add clearly more edge.
- **Verify current facts** (APIs, broker docs, library syntax) with web search/fetch and cite URLs; don't guess endpoints.

## Current state (Dec 24 2026): a paper-only strategy workbench
- The app tests strategies on past prices, then on paper money. No real money, brokers or prop firms (owner decision Dec 2026).
- One engine for lab and paper: `app/src/wb/` (`engine.ts`, `strategies.ts`, `paper.ts`). Lab runner and pre-registration: `lab/wb/`. Results shown in the app: `app/src/wb/results.json`.
- The old wave-3 rule had no edge over random entries in the same uptrends. 16 new rules were tested on Dec 24 2026 and none passed. On Jan 1 2027 a 17th, S6a (Nasdaq momentum), passed both gates but weakly (holdout t 0.78). S3a, S1e and S6a run on automatic paper trading; S4b was stopped to make room (owner decision). S6a was agreed as the LAST day-trading test: if it is killed, day trading ends. At most 3 strategies on paper at once.
- Never edit a strategy's rule in place: add a new id, pre-register it, then run it. Prices from 2024-12-05 on are the holdout: only for a rule that has passed the development gate, once.
- Only the written rule in `paper.ts` (`verdict`) passes or kills a strategy.
- Elliott and Wyckoff are explanation only, on the Chart page. No scores, picks or alerts for untested setups.
- Frozen, not deleted: `app/src/OldApp.tsx` and its components, and the functions viko-auto, viko-binance, viko-paper, viko-picks. Their scheduled jobs are inactive.

## Safety (never break these)
- Never place real-money trades, change broker keys or real-money settings, delete user data, turn on the paper autopilot, or loosen daily limits on your own. Propose instead.
- Every button that closes, cancels, resets or deletes must ask for confirmation (`components/Confirm.tsx`).
- The verdict must never contradict itself: the chart page explains that the verdict is about a NEW entry; an open trade follows its own plan (`components/OpenTradeNote.tsx`).
- Live execution keeps: daily loss limits (default on for real money: stop for the day after losing 3% of the account, `lossPct` in the `limits` setting), max open positions (`MAX_OPEN` = 5 combined across all plans per account mode, in viko-auto), stop-loss on every order, trailing stops that only move in the trade's favour.

## Working efficiently: lead architect and orchestrator
The main (most capable) model plans, decides and verifies; cheaper models do the bulk work.
- **Protect the main context.** Don't read huge files, run verbose test suites or search broadly yourself when a subagent can do it and return a short summary.
- **Delegate:** Haiku for searching, mapping code, reading docs and summarising logs. Sonnet for routine implementation from a clear spec, refactors, test runs and bug hunts. Give each a precise brief: files it may touch, acceptance checks, and a required report of at most 10 lines. Tell parallel agents which files are theirs and never to commit with `git add -A`.
- **Keep for yourself:** architecture and trade-offs, root-cause debugging that a smaller model couldn't solve, trading-rule decisions, final review, integration, safety and edge cases, commits and deploys.
- **Don't delegate small tasks.** A subagent starts from zero, so a quick edit is cheaper done directly.
- **Loop:** plan (small tasks with acceptance criteria) → dispatch → verify (tsc, tests, browser check) → short summary for the owner.
- Cheap checks first; stop when there's nothing to fix. Plain language for the owner: say what changed, with numbers, and what needs their decision.

## Where things are
- App: `app/` (React + Vite + TypeScript). Checks: `npx tsc --noEmit -p tsconfig.app.json`, `npx vitest run`, browser tests `app/tests/*.mjs`.
- **Viko has its own Supabase project: `uqadknhcrctqgfljpuoq`** (since Dec 24 2026). `fkrgiaeglingmogcsyik` belongs to Reddit Monitor: never change its tables, functions or jobs for Viko work. Old Viko tables and functions there are frozen history with all jobs inactive.
- Workbench server: `supabase/functions/viko-workbench/` and `viko-market/` (tables `wb_*`, job `viko-workbench-tick`: every 30 minutes, every 5 while a manual trade is open or waiting). Both Supabase projects share one free quota (5 GB transfer, 1 GB logs a month): keep polling and requests low. Browser test: `npx vite build && node tests/wb.mjs` in `app/`.
- Old server (frozen): `supabase/functions/` (Supabase project fkrgiaeglingmogcsyik). Loaders pin a compiled `main.js` by commit; `scripts/build-functions.sh` builds everything; an engine change needs two commits (build engine.js, then repin). Server tests: from `supabase/functions`, `deno test --no-check --allow-env --import-map=tests/import_map.json tests/managers.test.ts`.
- Lab: GitHub Actions "Viko lab" → results on the `lab-data` branch; analysis `lab/analyze.py`, `lab/combos.py`, `lab/audit.py`, `lab/sprint*.py`. Notes and idea checklist: `lab/research/`.

## Data connectors
- Alpha Vantage connector (free key, connected Nov 26 2026): ~25 requests/day, max ~1/second — call it one request at a time. On this plan the per-symbol earnings calendar returned empty and NEWS_SENTIMENT is premium-only. Use it for occasional checks (quotes, fundamentals, economic data), not for scanning. Never write the key into the repo (it's public).
