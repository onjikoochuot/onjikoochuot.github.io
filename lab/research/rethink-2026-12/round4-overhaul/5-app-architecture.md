# 5. Viko overhaul: a strategy-testing workbench (design only)

Date 2026-12-14. Design only; no repo file was edited. Revised for the owner's change of scope: the app is ONLY for backtests and PAPER trading. Real money, broker connections, prop simulator, payout tracker and the real-money risk ladder are out of scope. Anything that touches them is marked **freeze/hide**, not redesigned.

Inputs read: CLAUDE.md, `App.tsx`, all `components/` and `engine/` files, the nine edge-function headers, `supabase/migrations`, research4 synthesis, research2/26 (behavioural design), research3/16 (execution ops). I read headers and routing, not every line of the 1,380-line `viko-auto`. Unchecked items are marked UNVERIFIED.

## 0. Principles

1. **The app's job is to answer one question per strategy: does it work?** Verdicts come from numbers, with n, t-stat, costs and a stated reason, never from a score.
2. **Backtest and paper are held to the same rules.** Costs from `engine/costs.ts`, no look-ahead, time-ordered split (CLAUDE.md). A strategy's paper record is compared with its own backtest expectation.
3. **Only the lab changes a verdict's inputs; only a rule changes its status.** Status moves (testing, passed, killed) follow written criteria, shown on screen. The owner can override only to "killed" (stopping is always allowed).
4. **No engagement mechanics.** No scores, rankings, top lists, streaks, confetti, price flashing, or push about prices (FCA trial: push +11% trades with no better returns; Robinhood top-mover display -4.7% 20-day returns).
5. **Manual paper trades are scored honestly**, as an experiment, because manual untested trades lost the owner money. They are kept apart from strategy records so they cannot flatter or pollute them.
6. **Stay usable during the rebuild:** feature flags, additive migrations, old pages reachable until the new ones pass checks.

CLAUDE.md safety still applies: nothing real-money is enabled, changed or deleted by this work, and paper autopilot is not switched on by me; I propose.

## 1. Inventory and verdicts

Verdicts: **Keep**; **Repurpose**; **Archive** (read-only, off the nav, reachable from Settings > Archive, nothing writes); **Freeze/hide** (code and data untouched, unreachable from the UI, no cron or route calls it); **Delete** (only after the migration phase named).

### 1a. Pages (the 21 `VIEWS` in App.tsx)

| Current view | Verdict | Why |
|---|---|---|
| analyse | **Repurpose** into "Chart" (learning). Remove verdict score, tip card and order ticket buttons | Chart is the explanation tool; wave labels have no proven edge. |
| picks (Today's picks) | **Archive**, delete in phase 7 | A ranked pick list is the display effect that herds users. |
| approve | **Repurpose**: its "one approval a day" logic becomes the Today card's "paper signal" | Real-money "onReal" paths removed from the UI. |
| plan (Plan my time) | **Repurpose** into Settings > My trading hours | Hours still filter manual paper trades and signal display. |
| top (High performers) | **Delete** (phase 7) | Top-lists and "high score" trades are the loss pattern. |
| auto (Auto-trade) | **Freeze/hide** | Real-money and broker execution. Paper automation moves to the Strategies screen. |
| trades (My trades) | **Repurpose** into Paper > Positions | Same data idea, paper only. |
| paper (Paper trading) | **Repurpose** as the Paper screen (positions, history, manual ticket) | Core of the new app. |
| brokers | **Freeze/hide** | Broker connections out of scope. |
| alerts | **Repurpose** to Settings > Alerts with a short allow-list (3.9) | |
| scan | **Archive** | Wide scanning invites discretionary entries; the lab scans. |
| markets | **Archive** (symbol data stays for charts) | Watchlist browsing. |
| backtest | **Repurpose** into Strategy detail > Backtest tab | Core. |
| record (Track record) | **Repurpose** into Strategy detail > Paper record and the Compare view | |
| journal | **Repurpose** into Review > Journal | |
| rules | **Repurpose** into Help: "How a strategy gets a verdict" | Rewrite; stop describing wave scores. |
| guide | **Delete** and replace with short help cards | Describes the old product. |
| dm (Daily Money) | **Archive** | Income targets drive over-trading; data kept. |
| try (Try a trade) | **Delete** (phase 7) | Replaced by the scored manual paper ticket. |
| check (Prediction check) | **Archive** | Evidence that the wave engine has no edge. |
| day (Day trading) | **Archive** | 561 failed rules; the result stays in the Lab's Killed list. |

### 1b. Components

| Component | Verdict | Note |
|---|---|---|
| Confirm.tsx | **Keep** | Mandatory for every close/cancel/reset/delete, plus "kill strategy", "reset paper account", "loosen a limit". |
| Chart.tsx | **Keep** | Learning chart; caption "explanation only". |
| Panels.tsx (VerdictPanel, ContextCards, Ledger) | **Repurpose** | Drop verdict wording; Ledger stays. |
| OpenTradeNote.tsx, OpenWarning.tsx | **Repurpose** | Fold into paper position card ("this trade follows its own plan"). |
| PaperTicket.tsx, Paper.tsx | **Repurpose** | Manual paper ticket gets a pre-trade form and auto sizing; Paper becomes the Paper screen. |
| OrderTicket.tsx, RealTrade.tsx, Binance.tsx (BinanceTicket), AutoTrade.tsx, Brokers.tsx | **Freeze/hide** | Real money / broker / auto-trade. Not imported by new screens; kept compiling so tests stay green. |
| Approve.tsx, WhenToOpen.tsx, PlanDay.tsx | **Repurpose** | See pages. |
| PickCard, Picks, Opps, HighPerformers, TipCard, TryTrades | **Delete** (phase 7); hidden from phase 4 | Score and rank UI. |
| DailyLimits.tsx | **Repurpose** | Paper discipline limits (3.8). |
| Alerts.tsx | **Repurpose** | Allow-list. |
| TrackRecord.tsx, HistoryTools.tsx | **Repurpose** | Strategy and manual records. |
| Views.tsx | **Split** | Backtest and Journal repurposed; PredictionCheck archived; Rulebook rewritten. |
| NewsPanel.tsx, FactsCard.tsx | **Repurpose** | News becomes the event calendar only; FactsCard becomes the record-card header. |
| CountCheck, UptrendTest, DayTrading, DailyMoney, Markets | **Archive** | Evidence pages. |
| Quartermaster.tsx (AI chat) | **Archive**, route disabled | Conversational advice invites untested trades and costs credits. |
| PhoneSetup, PullToRefresh, BulkBar, Financing | **Keep** | Financing remains a cost input; BulkBar only for journal export. |

### 1c. Engine

| File | Verdict |
|---|---|
| costs.ts, indicators.ts, trail.ts, types.ts, backtest.ts, groups.ts, financing.ts | **Keep** (shared by lab, paper and Compare) |
| analyze.ts (`testedEdge()`), waves.ts, wyckoff.ts, layman.ts | **Repurpose**: chart explanation, and the wave-3 rule becomes strategy #1 "under test" like any other, not a special gate |
| daytrade.ts, dm.ts, uptrend.ts, predcheck.ts, calibrate.worker.ts | **Archive** (move to `engine/archive/`, tests stay) |
| All `*.test.ts` | **Keep** |

### 1d. Server functions

| Function | Verdict | Note |
|---|---|---|
| viko-market | **Keep** | Candles, quotes, journal. Add `/calendar` for event blackout. |
| viko-picks | **Repurpose** into the strategy scanner: evaluates only strategies in `strategies` with status testing/passed, on their markets, at bar close. The public `GET /list` of every market's latest result is removed | |
| viko-paper | **Repurpose**: becomes the paper engine for strategy signals plus manual trades. Retire `pending-*` routes (they add discretionary timing) and the old uptrend paper | |
| viko-auto | **Freeze/hide** | Real-money and broker executor. Its crons (`/manage`, `/financing`) are disabled, not deleted. |
| viko-binance | **Freeze/hide** | |
| viko-notify | **Keep**; add the allow-list server-side | |
| viko-news | **Repurpose**: calendar only; drop word-list sentiment | |
| viko-qm | **Archive** (disable route) | |

### 1e. Tables seen in code

Keep: `viko_config`, `viko_settings`, `viko_locks`, `viko_usage`, `viko_usage_caps`, `viko_alerts`, `viko_paper_trades`, `viko_paper_account`, `viko_paper_events`, `viko_scan_queue`. Freeze: `viko_auto_positions`, `viko_auto_plans`, `viko_auto_events`, `viko_live_orders`. Archive: `viko_picks`, `viko_signals`, `viko_dm_paper_trades`, `viko_dm_paper_account`, `viko_qm_memory`, `viko_qm_chat`. Retire after pending routes go: `viko_pending`.

## 2. Information architecture (phone-first, 5 tabs)

1. **Today**: what needs attention (open paper trades, signals, limits, data health).
2. **Lab**: Edge Finder results: candidate setups, backtest record cards, failures.
3. **Strategies**: the list under paper test, each with its verdict status.
4. **Paper**: positions and history of both strategy trades and manual trades; the manual ticket.
5. **Review**: journal, weekly review, paper-vs-backtest comparison, manual-trade scorecard.

Top-right menu (not tabs): Chart, Settings (hours, limits, alerts, install, archive), Help. Hash routes `#today #lab #strategies #paper #review`; `BOTTOM_TABS` in `lib/nav.ts` becomes those five. Old hashes redirect to `#archive/<name>` (or to the nearest new screen for repurposed ones) so bookmarks and old alerts still work.

## 3. Screen-by-screen spec

### 3.1 Today

Purpose: in 5 seconds, "is anything waiting for me?" Top to bottom:
1. **Status strip**: paper account equity, open positions count, data freshness ("prices 2 min ago"), paper engine heartbeat age.
2. **Needs attention** list (empty most days): a strategy signal waiting for a manual accept (only for strategies set to "ask"), a position hit its stop or target, a strategy hit a kill/verdict threshold, a discipline limit hit, a stale heartbeat.
3. **Open paper trades**: market, strategy name or "Manual", entry, stop, target, R now; Close behind Confirm.
4. **Next scheduled checks**: "Daily strategies check at 00:05 UTC".

States: *empty* ("Nothing needs you. 3 strategies under test, next check 00:05."), *limit hit* (names the limit and when it resets; the manual ticket is hidden, not greyed), *stale data* (banner, and strategy signals are paused, not guessed), *engine down* (heartbeat older than two cycles: red block explaining what is not being tested).

### 3.2 Lab (Edge Finder)

- **Candidates**: setups from `lab/` runs with their latest result, a status chip (Candidate, Promoted to paper, Failed, Retired), sorted by date, never by return.
- **Record card** (same layout everywhere): rule in plain words; markets and timeframe; trades in the older 70% and newer 30% (need 100+ each); R after costs per half; t-stat per half; win rate; max drawdown; Monte Carlo 95th-percentile drawdown at default risk (flag over 20%); regime split; lab commit and date; "what this cannot tell you".
- **Promotion test shown verbatim** from CLAUDE.md: improves after costs on both halves, at least 100 trades each, t >= 2, holds across market types. A candidate that passes can be sent to Strategies as "testing" with one tap (Confirm). It never auto-promotes.
- **Failed list** (permanent): wave signals, day trading (561 rules), with the reason. Read-only.
- Empty state: "No candidate has passed the lab checks yet. Nothing is under paper test." Expected until the lab delivers.

### 3.3 Strategies (the paper-test list)

List rows (no ranking arrows or colours by return): name, status chip, days under test, live paper trades n, paper R vs backtest R (two numbers side by side), next check. Sorted by status, then start date.

**Strategy detail** with sub-tabs:
- **Rules**: frozen text and parameters, version id and lab commit. Editing rules creates a new version that restarts the test (the old record is kept).
- **Backtest**: its record card, expectation band for paper (3.6).
- **Paper record**: every paper trade the strategy took: signal time, entry fill, costs, exit, R. Equity curve in R. Fill quality: requested vs filled price in R.
- **Verdict**: status and why. States:
  - **Testing**: a minimum sample is required (default 100 paper trades, or a fixed calendar period, whichever the strategy needs; shown as "34 / 100 trades").
  - **Passed**: at the sample, paper R after costs is inside or above the backtest band, t >= 2 on the combined (backtest newer 30% + paper) record, no kill rule fired. "Passed" only means the paper test passed; the screen says so, and never recommends real money.
  - **Killed**: any kill rule fired (3.6) or the owner stopped it. Shows the rule, the numbers and date. Killing needs Confirm; a killed strategy can be cloned as a new version but not revived.
- **Settings**: auto-paper on/off (default **off**, owner turns it on with Confirm), "ask me first" vs fully automatic paper entry, risk per paper trade (default 0.5%, CLAUDE.md), markets.

Empty state: "No strategies under test. Promote a candidate from the Lab."

### 3.4 Paper

- **Positions** (open) and **History** (closed), tagged Strategy or Manual, filterable by tag; same card as Today.
- **Manual ticket** (the only way to open a manual trade): required pre-trade form (setup type, reason, stop, target; free text allowed), size computed from the paper account and risk %, read-only; the stop is mandatory; shown cost estimate. Submitting records a "plan" before the order. No market lists; the market is picked by typing a symbol.
- **Paper account**: balance, equity, reset (Confirm, with an archive snapshot, never a delete). Account is separate for Strategy trades and Manual trades so one cannot hide the other (two ledgers, one screen).
- States: no open trades; limit hit (ticket hidden); outside the owner's hours (ticket shows a warning but is allowed, flagged "out of plan" in grading).

### 3.5 Review

- **Journal**: entries linked to trades; post-trade note.
- **Manual-trade scorecard** (honest scoring): for each manual paper trade: outcome in R after costs, and a **process grade** (had a plan, stop set, size from calculator, inside owner's hours, inside limits, matched a written setup, stop not moved against the trade). The scorecard shows: n, mean R, t-stat, a random-entry baseline for the same markets and holding periods, and the plain sentence the numbers support (e.g. "After 40 trades, results cannot be told from random entries"). Loss-chasing and revenge patterns (a trade opened within 30 minutes of a loss, larger-than-plan size) are counted, not scolded.
- **Weekly review**: generated every week: strategies' status changes, trades taken, paper-vs-backtest drift, manual scorecard, one "evidence says" line.
- **Compare** (3.6) lives here and is linked from each strategy.
- Empty state: "Nothing to review yet."

### 3.6 Paper vs backtest comparison (the heart of the workbench)

For each strategy, from the same code and costs:
1. **Expectation band**: backtest mean R and its standard error, scaled to the paper sample size, plus the Monte Carlo drawdown band. Computed once by the lab and stored with the strategy version.
2. **Paper result vs band**: mean R, win rate, average cost, average slippage in R, trades per month, drawdown. A single "inside band / below band / above band" label with the exact distance in standard errors.
3. **Diagnostics**: signals the backtest would have taken that paper missed (and why: data gap, blackout, limit, duplicate), fills that differ from backtest fills, and trade frequency drift. This separates "the rule failed" from "the paper engine is wrong".
4. **Kill rules** (written once, visible): paper mean R below the band's lower bound by 2 standard errors after 50+ trades; paper drawdown above 1.5x the Monte Carlo 95th percentile; a CUSUM on R drifting down; or frequency below half of expected with no data fault. Each rule's current value is on screen.
5. **Pass rules**: at the minimum sample, inside or above the band and combined t >= 2. Before the sample, the card says "not enough trades to say", not a number.

Reference: a +0.1R edge needs about 600-900 trades to show t >= 2; a +0.2R edge about 180-270; after 100 trades a zero-edge strategy still looks "proven" about 2.5% of the time (research4/3). The screen must show these sample sizes so "Passed" is not over-read.

### 3.7 Chart (learning)

Kept: candles, EMA, Elliott monowave labels, Wyckoff phases. Caption: "Explanation only. These labels have no tested edge." Removed: verdict, score, tip buttons. Reached from a trade ("See chart", showing entry/stop/target and exits) or from the menu with a symbol typed in. A toggle overlays the Elliott/Wyckoff reading on a closed strategy trade for study; it never changes the grade.

### 3.8 Paper discipline limits (optional, paper-grade)

Real-money limits are frozen. For training habits, manual paper trading keeps simple limits: max manual trades per day (default 2), daily loss stop (default 2% of the manual ledger), weekly stop (4%), no entry in a 30-minute news window, flat before the weekend if the owner chooses. They apply only to the Manual ledger; strategy trades follow their own written rules. Loosening a limit takes 24 hours (pending row, cancellable, Confirm); tightening is immediate. If the owner prefers no limits on paper, the whole block is one switch.

### 3.9 Notification policy

Allowed (default on): a paper position closed (stop/target); a strategy changed status (passed or killed); the paper engine stopped (heartbeat missed); weekly review ready; a discipline limit hit. Allowed, off by default: "strategy signal waiting" (one a day maximum, in owner hours, no price or emoji). Never: price moves, top lists, streaks, "hot" labels, anything about a market outside a strategy. Hard cap 5 a day; quiet hours 22:00-07:00 Nairobi except engine-down. Enforced in `viko-notify`, not in the UI.

### 3.10 States common to all screens

Loading skeleton; stale data (timestamp and a pause of signals); offline (read-only); server error (reason and an id); key missing (link to Settings); Confirm on close/cancel/reset/delete/kill/loosen/enable auto-paper.

## 4. Data model changes (Supabase)

New tables (RLS on, no public policies, access via edge functions):

- `strategies` (id, name, version, parent_id, rule_json, markets, tf, lab_commit, status [candidate/testing/passed/killed], status_reason, started_at, ended_at, min_sample, auto_paper bool default false, entry_mode [auto/ask], risk_pct, expectation_json [mean_r, se, n_backtest, dd95, trades_per_month]).
- `lab_results` (strategy_id or candidate key, run id, script, data window, git commit, halves stats_json, mc_json, regime_json, created_at). Lab writes only; the lab-data branch is the source.
- `strategy_signals` (strategy_id, market, bar_time, dir, entry, stop, target, state [offered/taken/skipped/expired], skipped_reason). Unique on (strategy_id, market, bar_time) so a re-run cannot duplicate.
- `paper_orders` (intent log, id, client_id unique, strategy_id nullable, ledger [strategy/manual], symbol, dir, size, stop, target, status [PENDING/FILLED/REJECTED/CLOSED], requested_price, fill_price, bar_open, slippage_r, cost_r, created_at). Extends or supersedes `viko_paper_trades`; migration adds columns `strategy_id`, `ledger`, `signal_id`, `plan_json`, `process_grade`, `client_id` rather than a new trade table.
- `strategy_checks` (strategy_id, at, n_paper, mean_r_paper, band_low, band_high, t_stat, cusum, dd_ratio, verdict_suggested, rule_fired). One row per daily check.
- `manual_plans` (trade_id, setup_type, reason, stop, target, created_before_entry true) and `process_grades` (trade_id, items_json, grade).
- `reviews` (week, stats_json, baseline_json, text).
- `discipline_limits` and `limit_changes` (as in 3.8).
- `engine_state` (lease_owner, lease_until, last_heartbeat, last_cycle_id, enabled, disabled_reason) and `heartbeats`.
- `calendar_events` (event, impact, starts_at, ends_at).

Settings in existing `viko_settings`: `flags` (feature flags), `hours`, `account`.

Retire/freeze: see 1e. Old paper trades get `ledger = 'manual'` (they were manual or old-autopilot; mark old autopilot trades `legacy`) and no strategy_id, so they never enter a strategy's record.

## 5. Server jobs and paper-grade safeguards

Paper has no money at risk, but a wrong paper engine gives a wrong verdict, which later costs real money. Safeguards target correctness of the record.

### 5.1 Jobs

| Job | Schedule | What |
|---|---|---|
| `strategy-scan` | at each registered bar close (daily bars shortly after the daily close; hourly :02) | Evaluate only strategies in testing/passed, on their markets; write `strategy_signals`; auto-open paper orders where `auto_paper` is on. Replaces `scan_minute`'s broad fan-out; stays inside the 2 s CPU limit by batching a few pairs per call. |
| `paper-manage` | every 5 min while positions are open; otherwise hourly | Apply stops and targets with the gap-aware fill model; trailing stops move only in the trade's favour (`trail.ts`); heartbeat. |
| `strategy-check` | daily | Compute paper vs band, CUSUM, kill and pass rules; write `strategy_checks`; set status only by rule, notify on change. |
| `weekly-review` | Sunday 20:00 UTC | Generate `reviews`; manual scorecard and baseline. |
| `calendar-sync` | daily | Fill `calendar_events`. |
| `lab-sync` | after each "Viko lab" run | Pull results from the `lab-data` branch into `lab_results`; refresh expectation bands. |
| `watchdog` | every 15 min, outside Supabase (a GitHub Actions cron) | Alert if the heartbeat is old, or `cron.job_run_details` shows failures. Supabase cannot alert on its own cron stopping (inference). |
| `cleanup`, `financing-refresh` | existing | Keep. |

Disable (not delete) the real-money jobs: `viko-auto/manage` and, if no longer needed, `viko-auto/financing`; remove the `pending-check` cron in phase 5. I saw only the migrations, not the live `cron.job` table: list it in phase 0 (UNVERIFIED).

### 5.2 Safeguards (from research3/16, reduced to paper)

1. **Intent log and idempotency.** Every paper order gets a client_id and a `PENDING` row before any state change; unique constraint makes retries and overlapping cron runs harmless (Knight-Capital-style double runs and the "cron plus manual run" failure are the model).
2. **One writer.** An `engine_state` lease (can reuse `viko_locks`) shorter than the cycle; two simultaneous runs, only one acts.
3. **Record integrity check** (the paper form of reconciliation): each cycle verifies every open paper position has a stop, a size consistent with the plan, no duplicate (strategy, symbol, signal), and that closed trades' R equals recomputed R from fills and costs. A mismatch flags the strategy's record "unreliable" and suspends verdicts for it, rather than guessing.
4. **Fill model honesty.** Log requested price, fill price and bar open; fill stops gap-aware (as in the Nov 29 re-run); costs always from `costs.ts`; slippage in R is stored and compared with the backtest assumption.
5. **Data health gate.** If candles are stale, missing a bar, or a split/adjustment is detected, signals for that market pause and the strategy is flagged; no trades from bad data.
6. **Kill switch for paper automation.** `engine_state.enabled`: when off, no new strategy entries; open paper trades still manage stops. Triggers: record-integrity mismatch, 3 failed cycles, missing heartbeat. Resume needs Confirm.
7. **Alerts on a separate channel** from the engine; test at deploy. Failure to send is logged in the heartbeat.
8. **No look-ahead in live paper:** a signal uses only candles up to and including the closed bar; entry is at the next open or the stated rule, never the signal bar's own close unless the strategy defines it.

Frozen real-money safeguards (broker-side stops, reconciliation, symbol/lot normalisation, clock checks, rate-limit handling) are documented in research3/16 and are the work list if real money is ever reconsidered; none is built now.

## 6. Migration plan (app stays usable)

Flags in `viko_settings.flags`: `ui_v2`, `strategies_on`, `paper_engine_v2`, `hide_real_money`. Each has an off position that restores the old behaviour.

**Phase 0: Baseline, no change.** Export all `viko_*` tables; list live `cron.job`; confirm paper autopilot is off and no real-money plan is active. Acceptance: backup file; written cron list; flags row exists.

**Phase 1: Additive migrations.** Create `strategies`, `lab_results`, `strategy_signals`, `strategy_checks`, `engine_state`, `heartbeats`, `calendar_events`, `reviews`, `manual_plans`, `process_grades`, `discipline_limits`/`limit_changes`; add columns to `viko_paper_trades`. Apply to a Supabase branch first. Acceptance: `npx tsc --noEmit -p tsconfig.app.json`, `npx vitest run`, deno managers test green; old app unchanged.

**Phase 2: Paper engine hardening under the old UI.** Intent log, lease, integrity check, heartbeat, kill switch, watchdog. Acceptance: two simultaneous runs produce one order; an exception between order and DB write does not duplicate; a paused cron triggers the watchdog within 2 cycles; a recomputed R matches stored R on 100 old trades.

**Phase 3: Lab and Strategies back end.** `lab-sync`, `strategy-scan`, `strategy-check` with the kill and pass rules; register the existing wave-3 daily rule as the first strategy "testing" (it gets no special treatment). Acceptance: unit tests for kill/pass rules on synthetic traders (zero-edge strategy is killed or never passed more than about 2.5% of the time at 100 trades; a +0.2R strategy passes at the expected sample); band computed from the lab matches `lab/` numbers.

**Phase 4: New UI behind `ui_v2`.** Build Today, Lab, Strategies, Paper, Review with live data; keep the old nav as default. Acceptance: browser tests in `app/tests/*.mjs` for each state in section 3 (empty lab, no strategies, signal waiting, limit hit, stale data, engine down); 390 px phone viewport; Confirm on every destructive action; a check that new screens import none of the frozen components; a copy check that no screen shows a score, rank or top list.

**Phase 5: Cutover.** `ui_v2` default; `hide_real_money` on (removes frozen items from every menu and link); redirect old hashes; disable `viko-qm` and the pending routes and cron. Keep a "Use old app" link 14 days. Acceptance: owner signs off after one week; paper engine heartbeat uninterrupted; zero integrity flags.

**Phase 6: First verdicts.** Let strategies run; produce the first weekly reviews; confirm Compare shows drift diagnostics. Acceptance: at least one strategy reaches a written status by rule, or a clear "still testing, n of N".

**Phase 7: Deletion.** After 30 days with no archive visits, delete Picks, TryTrades, HighPerformers, tip UI and dead engine files; drop archived tables if unused. Frozen real-money code stays unless the owner says delete.

Work split (CLAUDE.md): phases 0, 2 and the verdict rules are mine (correctness and edge cases); Sonnet implements migrations, screens and tests from this spec; Haiku maps remaining usages. An engine change needs the two-commit process (build engine.js, then repin).

## 7. What to keep for learning

- The **Chart** page with Elliott monowave and Wyckoff phase labels, framed as explanation. The books remain the reference; `waves.ts`, `wyckoff.ts`, `layman.ts` and their tests stay.
- **Trade replay**: a closed paper trade on the chart with entry/stop/target, plus an optional Elliott/Wyckoff overlay for comparing the strategy's reason with the textbook reading.
- **Count check** (archived) reopened from Chart as an exercise: mark a count, then see the engine's, with no verdict.
- **Failed list in the Lab**: the permanent answer to "did Elliott or day trading work?".
- **Journal and weekly review** as the main learning loop: process vs outcome, baseline comparison (research2/28; discipline is trainable, short-term direction prediction is not).
- **New ideas** go to the lab and `lab/research/README.md` first, then appear as Candidates.

## 8. Risks and decisions for the owner

1. **Likely outcome: few or no passed strategies for a long time.** The app must show "still testing, 34 of 100 trades" and "no candidate yet" without implying failure or success.
2. **Sample size is the real constraint.** A strategy at about one trade a day needs months to reach a meaningful verdict; slow ones may need years. The screen shows trades per month and the expected time to verdict.
3. **The existing wave-3 rule** (+0.23R after costs, +0.30R newest 30%, per CLAUDE.md) goes into the same test as everything else; the research says wave signals lack an edge, so a "killed" verdict is a normal result.
4. **Manual trades get a separate ledger** so they cannot contaminate strategy records. Decide whether manual trading should be allowed at all before a first strategy passes. I recommend allowing it only with the pre-trade form.
5. **Auto-paper default is off.** Turning it on is the owner's action (CLAUDE.md: I do not enable the autopilot).
6. **Calendar source reliability** for the news window is UNVERIFIED; pick a source in phase 1.
7. **Cost:** the scanner shrinks (only registered strategies), the paper manager runs more often when positions are open; net Supabase/Actions use should fall. UNVERIFIED until phase 2 measures it.
