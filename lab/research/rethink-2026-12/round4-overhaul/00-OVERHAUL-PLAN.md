# Viko overhaul plan: a strategy-testing workbench (paper only)
**Status: approved by the owner on 2026-12-14. All suggested decisions accepted (section 7).**

**Scope (owner's decision):** test strategies with backtests and paper trading only. No real money, no broker connections, no prop firms, no payouts. Real-money and broker features are frozen and hidden, not deleted.

Detailed specs behind this plan (research folder `research5/`):
- `3-strategy-shortlist.md`: what to test
- `2-prop-pass-math.md`: renamed "paper-testing math"
- `4-lab-spec.md`: the lab
- `5-app-architecture.md`: the app

They build on the three earlier research rounds.

---

## 1. What Viko becomes

**A workbench that finds out, honestly and quickly, whether a trading strategy really works.**

Every strategy goes through the same pipeline:
1. idea
2. written rules
3. backtest with fair costs and controls
4. paper trading on the same code
5. a verdict: **passed** or **killed**

The owner's own manual paper trades are scored the same way, as if "the owner" were a strategy.

---

## 2. What we will test (first batch)

| # | Strategy | Markets | Holds | Why it's on the list |
|---|---|---|---|---|
| S0 | **Control: the old wave-3 rule**, plus random entries with the same exits | Stocks, indices, commodities | Days–weeks | Proves the lab is honest: it should report "no edge" |
| S1 | **London 4pm fix reversal** | EURUSD, GBPUSD, USDJPY | Minutes–hours | Best evidence (Krohn, Mueller, Whelan, *J. Finance* 2024); small effect, weaker since 2014; month-end flows as a filter |
| S2 | **Index intraday momentum**: first 30 minutes predicts the last 30 | US500, NAS100, GER40 | ~30 min | Gao et al. (*JFE* 2018): about 6.3%/yr *before* costs; later studies weaker |
| S3 | **FX home-hours seasonality** (currencies drift during their home market's hours) | EURUSD, USDJPY | Hours | Trades often, so the fastest verdict; net-of-cost result unverified |
| S4 | **Index overnight drift with a trend filter** | US500, NAS100 | Overnight | Real in stocks, but spreads eat it, so it's benchmarked against simply holding |
| S5 | **Multi-day trend/reversal** | FX majors, gold, indices | 2–10 days | Slow trend has the best long-run evidence; gold included here |
| M | **The owner's manual paper trades** | Anything | Any | Answers "am I one of the few?" with numbers |

**Honest expectation:** most published edges were measured *before* costs. One replication of opening-range breakouts on 5 indices fell from about +0.05–0.13R per trade to about zero after costs. **Expect most of these to be killed.** Killing them quickly and cheaply is a success.

Not in the first batch: pre-FOMC drift (faded to about 0.09% after 2016), turn-of-month (faded), Tokyo fix (evidence unread), crypto funding effects (decayed). Later batches pick from the shortlist file.

---

## 3. The rules every strategy must pass

**Backtest gate (lab):**
- rules written down *before* the test (pre-registered); counted in a global trial ledger;
- fair costs per instrument: real bid/ask spread by hour, plus commission, swap and slippage; must also survive 2× costs;
- fills at the next bar, intrabar checked with 1-minute data, stops filled correctly through gaps;
- **must beat random entries with the same exits, and must beat doing nothing / buy-and-hold;**
- positive on the older 70% and the newer 30%;
- statistics that group trades that happen together, a block bootstrap, and a deflated Sharpe using the true number of trials.

**Paper gate (live paper, same code):**
- First, check that paper matches the backtest trade by trade (a 30-day parity test), then fills and costs, then trade frequency. Only then judge the edge.
- **Pass:** a sequential rule (SPRT, or a running t ≥ 3), which keeps false passes near 2%. Never "stop at the first t ≥ 2": checking after every trade raises false passes from 2% to 14%.
- **Kill:** running t ≤ −1.5 from trade 30, or t ≤ −1.0 at trade 100. This kills only 3–12% of good strategies. Drawdown is **not** used as a kill rule, because even a good strategy often has a 10R drawdown.
- **At most 3–5 strategies on paper at once.** With 10 zero-edge strategies at 100 trades each, there's a 15% chance one "passes" by luck. Any winner is re-checked on fresh trades.

**How long verdicts take:**
- Bad strategies usually die within **50–160 trades**.
- Proving a +0.23R edge needs about **330 trades** (about 66 weeks at 5 a week). A +0.10R edge needs about 1,700.
- "Not passed yet" means unproven, not bad.
- Expect live edges to be half to two-thirds of the backtest.
- Fast-trading strategies (S1, S3) give answers soonest.

---

## 4. The app (phone-first, five tabs)

| Tab | What it shows |
|---|---|
| **Today** | What each paper strategy is waiting for today, signals fired, trades opened and closed, and upcoming high-impact news times |
| **Lab** | Backtest results for every strategy and variant: after costs, vs random, vs holding, both halves, trial count. Plain verdict line |
| **Strategies** | Each strategy's card: rules, what the backtest expects (a range, not a single number), live paper record, status (testing / passed / killed) and why |
| **Paper** | Paper trades, both automatic (strategies) and manual (owner). Manual trades need a short pre-trade form: setup, reason, stop, target |
| **Review** | Weekly review: paper vs backtest, process grade vs outcome, the owner's record against random entries, journal |

Plus a **Chart** page for learning, with Elliott Wave and Wyckoff labels shown as *explanation only*.

**Removed:** confidence scores, "top picks / high performers" lists, push alerts and rewards for untested setups.

**Frozen and hidden:** real money, brokers, auto-trade, Binance, order tickets.

**Archived:** Daily Money, the old day-trading page, Try-a-trade, and the AI chat.

---

## 5. The lab (Edge Finder)

- **Data:** Dukascopy 1-minute bid/ask for FX, metals and index CFDs. Binance for crypto (spread modelled). Split-adjusted Yahoo for daily data. Automatic data-quality checks: splits, gaps, futures roll jumps.
- **Costs:** an ECN broker profile (e.g. EURUSD about 0.8–1.4 pips round trip, which corrects the old model that was about 4× too harsh), a "worst realistic" profile, swap per night, and a 2× stress run.
- **One engine for backtest and paper.** Each strategy is one small plug-in file, so adding a strategy is quick and can't change the others.
- **Bugs fixed from the audits:**
  - entries at the signal close;
  - no financing charged;
  - unadjusted prices;
  - the `permtest` p=0 bug;
  - unclustered statistics;
  - an incomplete trial log;
  - PBO counting only 60 trials.

---

## 6. Build order (each phase has a check before the next starts)

| Phase | Work | Done when |
|---|---|---|
| 0 | Freeze and hide real-money/broker features; list live cron jobs; keep the app working | App runs; no real-money paths reachable |
| 1 | Lab data layer (Dukascopy test download from GitHub, with a local-fetch fallback), cost layer, controls, stats fixes, trial ledger | A toy strategy's trades check out by hand; the random baseline earns about −costs |
| 2 | **Run S0 (control)**, then S1–S3 backtests | S0 shows "no edge beyond random/holding"; S1–S3 results published with verdicts |
| 3 | Paper engine on the same code; 30-day parity test | Paper and backtest trades match |
| 4 | New app tabs (Today, Lab, Strategies, Paper, Review) behind a feature flag | Browser check on phone width; old pages archived |
| 5 | Auto-paper the backtest survivors (max 3–5) | Strategies trade on paper and update their status automatically |
| 6 | Manual paper trading with the pre-trade form and honest scoring | The owner's record shows vs random and vs costs |
| 7 | Weekly review loop; next batch of strategies from the shortlist | First weekly review delivered |

Phases 1–2 decide everything else: **if nothing survives the backtest gate, there's nothing to paper-trade,** and the plan moves to the next batch of ideas.

---

## 7. Owner decisions (approved 2026-12-14)
1. **Market data lives in a private GitHub repo,** so the lab can read it automatically. Large files go in release assets, never in the public app repo.
2. **Cost profiles:** Pepperstone Razor (raw spread + commission) is the normal profile. A standard-spread account is the stress profile. Every result is shown under both, plus 2× costs.
3. **S0 control runs first:** the old wave-3 rule and random entries with the same exits. The lab must report "no edge beyond random/holding" for it before any other result is trusted.
4. **Untouched holdout: the most recent ~2 years** of data stay hidden until a strategy's rules are frozen. Each strategy is checked against them once.
5. **At most 3 strategies on paper at once.**

---

## 8. Instructions for Claude Code (local session)

Read `CLAUDE.md`, this plan, and the four specs in this folder. Then work phase by phase (section 6), reporting to the owner in 10 lines or fewer after each phase. Plain language, with numbers.

**Ground rules**
- **Paper only.** Freeze and hide real-money, broker and auto-trade features behind a feature flag. Don't delete them, and don't touch broker keys, real-money settings or limits.
- **Every strategy is pre-registered** in `lab/research/README.md` before it runs, and every run goes into the global trial ledger, kept or killed.
- **Compute, don't estimate. No look-ahead.** Next-bar fills. Fair costs under both profiles plus 2×.
- **Controls in every report:** random entries with the same exits, and doing nothing / buy-and-hold. Older 70% and newer 30%, plus the ~2-year holdout used once.
- Fix the audit findings before trusting any result. The list is in `../round2/05-lab-code-audit.md`, `../round2/04-honest-stats-recipe.md` and `../round2/13-data-sources.md`.

**Working method**
- Use subagents for bulk work (Haiku for data and searching, Sonnet for routine implementation and test runs). Decisions, verification and commits stay with the lead session. Never `git add -A`.
- Checks before every push: `npx tsc --noEmit -p tsconfig.app.json`, `npx vitest run`, and a browser check at phone width for UI changes.

**First job: Phases 0–2**
1. Freeze and hide the real-money parts.
2. Build the lab data and cost layers. Start by testing a Dukascopy download from a GitHub runner; if it's blocked, set up a local-fetch fallback.
3. Fix the stats and fill bugs.
4. Run S0, then S1–S3 backtests, and report the results table.

Stop there for the owner's review before Phase 3.
