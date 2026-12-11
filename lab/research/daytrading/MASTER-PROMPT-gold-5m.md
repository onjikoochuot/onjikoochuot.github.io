# VIKO DAY TRADING — GOLD 5-MINUTE MASTER PROMPT

*For the local Claude Code session working in the Viko repo. Written 2026-12-11. Read the whole thing before you start. It is long on purpose: it gives you the context, the knowledge and the freedom to make your own research decisions, inside clear limits.*

---

## PART 0 — WHO YOU ARE IN THIS PROJECT, AND WHAT "SUCCESS" MEANS

You are the lead researcher and engineer for a new section of Viko called **Day Trading**. The owner wants to succeed at day trading **gold on the 5-minute chart**. Later the section will add silver, copper, crude oil and natural gas, and the 15-minute, 30-minute and 1-hour charts. Gold on 5 minutes comes first and gets most of your effort.

The owner has given you a library of 12 trading books (summarised in `lab/research/daytrading/books/`, described in Part 11). The owner wants you to **make your own decisions** about which ideas to test, how to combine them and what to build, rather than following a fixed recipe. This prompt gives you three things:

1. **The goal and the limits you cannot cross** (Parts 0–2 and 13).
2. **The history so far**: what already failed, why, and the open bug where calls pointed up and the trades went down (Parts 3–4).
3. **The knowledge and tools to decide well**: data sources, cost model, research method, a long list of hypotheses, the book knowledge, and how to turn a winner into a product (Parts 5–12).

### What success means (read this twice)

Success is **not** "a strategy that looks great in a backtest". Thousands of those exist and almost all lose money live. Success is, in this order:

1. **A rule for 5-minute gold that makes money after realistic costs on data it was never tuned on.** It must hold on both the older 70% and the newer 30% of the history, in most years, and in both high- and low-volatility conditions, with the number of variants tried honestly counted.
2. **A paper-trading track record that matches the backtest.** Live paper results must fall inside the range the backtest predicts.
3. **A product the owner can follow without being misled.** It says "no trade" most of the time, it explains every call, and it never shows a confident direction that the evidence doesn't support.

If, after honest work, **no rule passes**, that is also a successful outcome of this project, as long as it is reported plainly with numbers. Never weaken the bar to make something pass. Never ship a "maybe" as a signal. The owner explicitly chose the same evidence discipline as the rest of Viko over launching first and testing later. You must respect that choice.

### Your freedom

Inside the limits in Part 13, **you decide**:
- which hypotheses to test first, and which to drop early,
- how to engineer the lab (Python, vectorised and/or event-driven),
- which features and models to try (simple rules first, then machine-learning filters if justified),
- how to split the work between yourself and cheaper subagents,
- what the Day Trading screens look like, if and when something passes.

Write down every decision and its reason in `lab/research/daytrading/DECISIONS.md` (date, decision, why, evidence). The owner reads it.

---

## PART 1 — THE OWNER, THE APP, AND THE WORKING RULES

- Viko is a rules-based trading app: React + Vite + TypeScript in `app/`, Supabase edge functions in `supabase/functions/`, a research lab in `lab/` that runs in GitHub Actions ("Viko lab") and stores results on the `lab-data` branch. Live at https://onjikoochuot.github.io/. The repo is **public**.
- The main system (daily chart, Elliott Wave per Glenn Neely + Wyckoff) has a real, lab-proven edge. `testedEdge()` in `app/src/engine/analyze.ts`: daily chart, buy only, wave-3 entry, close above EMA200, stop ≥ 1.5× ATR, no crypto/forex. 975 trades, 43% wins, +0.23R after costs, +0.30R on the newest 30%. **Do not touch it.** Day Trading is a separate section with its own engine.
- `CLAUDE.md` applies in full. Most importantly: evidence before opinion; compute, don't estimate; no look-ahead; realistic costs everywhere; robustness via `lab/audit.py`; verify current facts with web search and cite URLs; log every test in `lab/research/README.md` (and, for this project, also in `lab/research/daytrading/`).
- The owner is in Nairobi (UTC+3), is not a programmer, and reads short plain-language summaries. Report with numbers, say what changed, and say what needs his decision.
- Credits matter. Use Haiku subagents for searching, reading and summarising, and Sonnet subagents for routine implementation and test runs. Keep the hard thinking, decisions, verification and commits for yourself. Don't delegate small edits. Never `git add -A`.

---

## PART 2 — THE GOAL, BROKEN INTO PHASES WITH GATES

Work through these phases in order. Each phase ends with a **gate**: a short report to the owner. You may continue past a gate on your own when its condition is clearly met. Where noted, you must stop and wait for the owner.

| Phase | What | Gate |
|---|---|---|
| A | Fix the "pointed up, went down" problem in the existing app (Part 4) | Report what you found and fixed; ship the fixes (safe UI/engine labelling fixes only) |
| B | Data: get 10+ years of gold 1-minute bid/ask data, clean it, build 5m bars and a news calendar (Part 5) | Data audit table |
| C | Cost model for gold 5m (Part 6) | Cost table with sources |
| D | Lab engine for intraday, with no-look-ahead tests (Part 7) | Tests green, and a known toy strategy reproduces by hand |
| E | Research: the hypotheses in Part 9, in the order you choose (Part 8 method) | Results table; trial count; what passed |
| F | Robustness on survivors (Part 8.6) | Audit report |
| G | **STOP: owner decision.** Present survivors (or "none") | Owner approves or rejects building |
| H | Build the Day Trading section, paper only (Part 10) | Browser check, tests |
| I | Paper monitoring vs backtest (Part 10.5) | Weekly line in the check-up log |

You can run Phase A in parallel with B–D. Phase A fixes the live app and doesn't depend on the research.

---

## PART 3 — WHAT HAS ALREADY BEEN TRIED (DO NOT REPEAT BLINDLY, DO NOT DISMISS BLINDLY)

### 3.1 The first lab (Nov 25, 2026, 7,689 setups)
Viko's Elliott Wave engine was replayed bar by bar on 78 markets × 4 timeframes. Overall result: **−0.03R per trade**. Key facts:
- The confidence **score did not predict results**; setups scored 90+ were the worst group.
- **15m and 1h lost the most.** FX lost. Shorts lost on every timeframe. Tight stops lost.
- Only the daily, buy-only, wave-3, above-EMA200, wide-stop slice had an edge. That slice became `testedEdge()`.

### 3.2 Daily Money (4 rounds, ~405 variations, Dec 2026)
"Daily Money" was an attempt at an intraday system across crypto, FX, indices and commodities. Four rounds and about 405 rule variations found nothing that passed the evidence bar after costs. Likely reasons, which you must design around rather than ignore:
1. **Costs eat small edges.** On 5–15 minute bars a typical move is small compared with spread + slippage + commission. A setup that "wins" 0.05R before costs is a loser after.
2. **Too many markets mixed together.** Crypto, FX and indices behave differently; averaging them hides any edge one of them has.
3. **Too many variants on the same data.** 405 tries on one dataset will throw up false winners by luck. The lab rightly rejected them.
4. **The wrong thesis.** Wave counting on 5-minute noise is fragile. The wave labels change as bars arrive, so the "wave 3" you entered may turn into something else.

The owner's instruction is clear: **those failures do not automatically rule anything out for this project.** This is a fresh build focused on one market (gold), on clean long data, with a different thesis (time-of-day, sessions, news, ranges, volatility, order flow), and with the costs modelled precisely. Use the lessons, not the verdicts.

### 3.3 Research files you should read (Haiku can summarise them for you)
`lab/research/README.md`, `lab/research/daily-money-README.md`, `dm-round4-*.txt`, `dm-meta-2026-12-05.txt`, `randbench-2026-12-05.txt`, `phase1-2026-12-04-*.txt` (purged CV, PBO, uniqueness, alpha), `trials.jsonl`, `web.md`, `web-2026-12-05.md`, `yt1-3.md`. They show which methods (purged CV, PBO, random benchmarks) are already built. **Reuse them.**

---

## PART 4 — PHASE A: FIX "THE CALL SAID UP, THE TRADE WENT DOWN"

The owner said: *"on previous day trades, though your prediction was north it all went south."* This is the first thing to fix, because it destroys trust and costs money.

### 4.1 What the database shows (queried 2026-12-11 from `viko_paper_trades`)
- **Last 14 days, intraday paper trades (5m, 15m, 30m, 1h, 2h): 21 closed, 5 wins, net −$98.05.** All were Elliott Wave "Wave 3 entry" or "Correction complete, rejoin the trend" setups opened manually. Their scores were **70–93**, mostly 83–93, so they looked like confident calls.
  - 5m long: 6 trades, 1 win, −$25.39. 5m short: 2, 0 wins, −$18.91.
  - 15m short: 4, 0 wins, −$37.37. 15m long: 1, 0 wins, −$6.79.
  - 30m long: 2, 0 wins, −$14.89. 2h short: 1 loss, −$13.33.
  - Small wins: 30m/1h shorts (+$4.20, +$7.00, +$6.97) and a 1h long (+$0.46).
- Stopped trades lost 1.02–1.17R each, which is slippage beyond the stop. Several stops were very tight, e.g. a 5m KOSPI trade with its stop 0.26% away and a 5m FIL trade 0.47% away. These stops sit inside ordinary 5-minute noise.
- Daily non-edge Wave-3 longs: 8 closes, 1 win, −$47.25 (NEE stopped −1.01R on Dec 10; several manual exits at −0.04 to −0.36R).
- The "Uptrend rule (paper test)" opened **5 longs within 30 minutes on Dec 4** (AMD, IBM, Nikkei, Euro Stoxx 50, DAX). By Dec 11 **4 of the 5 were below entry (−0.5 to −0.8R)**. That is one correlated bet on equities, not five independent trades.
- `viko_dm_paper_trades` (Daily Money) has no closed rows, so the losses above are all from the main paper account.

### 4.2 Root causes to verify (do not assume: prove each with data)
For every intraday paper trade in the last 30 days, compute these facts and put them in a table in `lab/research/daytrading/phaseA-postmortem.md`:
1. **Edge status.** Was the setup inside `testedEdge()`? (Expected: none were.) If the app let the owner open high-score intraday Elliott Wave setups with nothing saying "untested, no proven edge", **that is the main bug**: the UI shows a confident direction where the lab found none.
2. **Score vs outcome.** Group all paper trades and all lab setups by score band. If higher scores don't win more often, the score must not be shown as confidence on intraday timeframes.
3. **Stop distance vs noise.** Stop distance ÷ ATR(14) on the trade's timeframe at entry. If many stops were under 1× ATR, they were inside the noise.
4. **Entry lateness.** Where the entry sat in the last 3 bars' range, and how far price had already run from the swing low in ATR. Wave-3 entries made after a big run-up are chasing.
5. **Higher-timeframe disagreement.** At entry, was the 1h and 4h trend (close vs EMA50/EMA200, slope) against the trade?
6. **MFE/MAE.** Maximum favourable and adverse excursion in R before exit. Losers with MFE near 0 mean wrong direction from the start. Losers with MFE > 0.5R mean poor trade management.
7. **Price source and timing.** Check that the paper entry used the real price at the time: Yahoo intraday data can be delayed, and crypto vs index sessions differ. Check whether any paper fill used a stale `last_price`.
8. **Correlation.** How many open trades were in the same direction on correlated markets at the same time?
9. **Wave relabelling.** Re-run `analyze()` on the bars available at entry and again on bars up to exit. Did the wave count that justified the trade change?

### 4.3 Fixes to make (safe, labelling and guard-rail fixes; ship them)
Decide based on 4.2, but at minimum:
- **No confident arrows where there's no evidence.** On any timeframe or setup outside `testedEdge()` (and later, outside a passed Day Trading rule), the verdict must read like "Untested pattern, no proven edge, for learning only". The score must not be presented as a probability or a confidence there. Keep the existing rule that the verdict never contradicts itself (`OpenTradeNote.tsx`).
- **Opening an untested setup on paper** shows a one-line warning (the "Approve trades" flow already has a once-per-session warning; reuse it). Real money already requires the tested edge; verify that this is enforced server-side in `viko-auto`, not only in the UI.
- **Stop floor for intraday paper trades**: refuse or warn when the stop is under 1× ATR(14) of that timeframe. Put this check in the engine, not the UI.
- **Correlation guard** for automated paper tests (e.g. the Uptrend test): cap same-direction positions per asset class (equity indices + big-cap stocks count as one class). Propose the cap number to the owner; don't change live limits on your own.
- **Prediction audit page**: for every verdict the app shows (any timeframe), record the call (up/down/none), the price and the time. Then score it automatically at +1, +3 and +12 bars, and at the stop/target. Show hit rate by timeframe and setup. This turns "it said north and went south" from a feeling into a measured number. It's the same honesty the lab has, but live.
- Add tests for all of the above (vitest, plus `managers.test.ts` for server logic) and a browser check.

Report Phase A with: the post-mortem table summary, which causes were confirmed, what you changed, commit hashes.

---

## PART 5 — PHASE B: DATA FOR 5-MINUTE GOLD

### 5.1 Price data: use Dukascopy as the research source
Free 5-minute history is usually short (Yahoo-style sources give ~60 days). That's far too short. **Dukascopy** publishes free historical tick and minute data, including spot gold **XAU/USD**, going back to about 2003, with bid and ask sides. No API key is needed. Community downloaders exist for Python (`dukascopy-python` on PyPI), Node (`dukascopy-node`) and other languages. Sources: https://docs.rs/crate/dukascopy-fx/0.3.0 , https://www.piwheels.org/project/dukascopy-python , https://www.dukascopy.com/swiss/english/marketwatch/historical/ . Verify current access and terms yourself before relying on it.

What to do:
1. Download **XAU/USD 1-minute bars, BID and ASK separately**, from 2010 (or the earliest clean year) to today. Store them as Parquet outside the git tree, or in a GitHub Actions cache/artifact. **Do not commit large data to the public repo.** Commit only the download script and checksums.
2. Build 5-minute OHLC from 1-minute bars, aligned to UTC clock boundaries (00:00, 00:05, …). Keep the bid and ask bars plus the **mid** and the **spread** (ask − bid at the close of each bar and its median within the bar).
3. **Clean:** remove weekend bars (no data from Friday ~22:00 UTC to Sunday ~22:00 UTC), flag gaps over 15 minutes, flag bars with spread > 5× the rolling median (bad ticks or illiquid moments), and log every removal. Don't forward-fill prices across gaps.
4. **Time zones:** store UTC. Derive New York and London local times with proper daylight-saving rules (`zoneinfo`), because session effects follow local clocks, and the US and UK change clocks on different dates.
5. **Second source for cross-checking:** pull the same days from another source (e.g. a broker's MT5 history through the existing MetaApi integration, or Alpha Vantage `FX_INTRADAY`/`GOLD_SILVER_HISTORY` for a few spot checks only, since that key allows ~25 calls a day). Report the median absolute difference. If sources disagree by more than one typical spread, investigate.
6. **Futures (optional, later):** COMEX gold futures GC (100 oz, tick $0.10 = $10) and Micro Gold MGC (10 oz, tick $0.10 = $1) trade on CME Globex Sunday–Friday 5:00 p.m.–4:00 p.m. Chicago time, with a one-hour break daily from 4:00 p.m. CT. Sources: https://www.cmegroup.com/content/dam/cmegroup/market-regulation/files/gold-futures-and-options-fact-card.pdf , https://www.cmegroup.com/education/lessons/product-gold.html . Futures give real traded volume, which spot data lacks (Dukascopy volume is its own tick/volume count). If a hypothesis needs true volume, look for affordable GC 1-minute history and ask the owner before paying.

### 5.2 How much data is "enough"
With ~15 years × ~250 trading days × ~276 five-minute bars a day (23-hour market), you have roughly a million bars. Even a selective rule that trades 2–3 times a week will give 1,500+ trades, comfortably above the 100-per-half bar. **Use this abundance to raise the bar** (Part 8), not to try more variants.

### 5.3 News and events calendar (gold reacts strongly to US data and the Fed)
Build `events.parquet` with UTC timestamps for at least:
- **US CPI** (usually 8:30 a.m. New York), **Non-Farm Payrolls/Employment Situation** (usually first Friday, 8:30 a.m. NY), **FOMC statements** (2:00 p.m. NY) and **press conferences** (2:30 p.m. NY), **PCE**, **PPI**, **retail sales**, **weekly jobless claims** (Thursdays 8:30 a.m. NY), **ISM**, and **GDP**.
- **Fed chair speeches / Jackson Hole**, where you can get a reliable historical list.
- **The London gold auction (LBMA Gold Price)**, held twice daily (around 10:30 and 15:00 London time). Verify the current times.
- **COMEX gold settlement time** (around 1:30 p.m. New York). Verify.
- **Holidays**: US and UK market holidays and early closes.

Sources: the agencies' own release-schedule archives (BLS for CPI/NFP/PPI, BEA for PCE/GDP, federalreserve.gov for FOMC dates). Verify each by web search and cite. Don't guess historical times. Some years had different release times or delays (e.g. US government shutdowns). Store the source URL per event type. If an exact historical time can't be confirmed for an event type, mark it and exclude that type from news-based rules.

Also consider **macro context series** (daily, no look-ahead): US 10-year real yield (TIPS) and the US dollar index. Gold famously moves inversely to real yields and the dollar. They're useful as regime filters, not as 5-minute triggers. Use only values published before the bar you judge.

---

## PART 6 — PHASE C: THE COST MODEL FOR GOLD 5m (WHERE MOST INTRADAY EDGES DIE)

Add a Day Trading cost module (e.g. `lab/daytrading/costs.py`, mirrored later in `app/src/engine/costs.ts` as a new `gold_intraday` class; don't change existing classes):

1. **Spread:** use the **actual bid/ask from the data**. Buy fills at the ask, sell fills at the bid. Don't use the mid plus a guess. This is the biggest advantage of Dukascopy data. Note the spread widens sharply around news, at the daily CME break (~21:00–22:00 UTC) and on Sunday open. Your fills must reflect that.
2. **Slippage:** on top of the spread, add slippage for market and stop orders: at least 1 tick-equivalent ($0.10/oz) in normal conditions, and more within ±2 minutes of a scheduled high-impact release (e.g. 3–5× the median spread). Calibrate from the data's spread distribution around releases.
3. **Commission:** model the venue the owner would actually use. The app already connects to MT5 (MetaApi) and Deriv brokers for real money. Research their current XAUUSD spreads/commissions with web search and cite them. For futures, model commission per MGC/GC contract plus exchange fees (verify current figures).
4. **Overnight financing:** day trades close before the session ends, so swap should be zero. **Assert in code** that no trade is held through the daily break.
5. **Stop fills:** a stop that's gapped through fills at the first available price beyond it, not at the stop. This was already fixed in the main lab ("gap-aware stop fills"); reuse the logic.
6. **Run everything at 1× and 2× costs.** A rule that only works at 1× is fragile. Report both.

Rule of thumb you must check with data, not assume: a typical 5-minute gold bar's range vs the round-trip cost. If the median 5m range is only a few times the round-trip cost, then a strategy with ~1–2 bar holding times is almost hopeless, and longer holds (an hour or more, still intraday) are more promising. Compute this ratio by hour of day and put it in your first research report. It tells you **when** in the day gold is tradeable at all.

---

## PART 7 — PHASE D: THE INTRADAY LAB ENGINE

Build `lab/daytrading/` (Python). Suggested layout. You decide the details.

```
lab/daytrading/
  data/            download + clean + resample scripts (no data files committed)
  events/          calendar builder + sources.md
  costs.py         Part 6
  features.py      all features, each a pure function of bars up to t (no peeking)
  rules/           one file per hypothesis family (Part 9), each exposing signal(bars,t) and its params
  backtest.py      event-driven simulator: next-bar-open entries, intrabar stop/target resolution, session-end flat
  fast.py          optional vectorised pre-screen (must agree with backtest.py on a sample)
  labels.py        triple-barrier labels for meta-labelling (Part 8.5)
  validate.py      70/30 split, walk-forward, purged/embargoed CV, deflated Sharpe, PBO
  registry.py      appends every trial to lab/research/daytrading/trials.jsonl
  report.py        writes the results tables
  tests/           no-look-ahead tests, cost tests, fill tests
```

### 7.1 Simulator rules (non-negotiable)
- A signal computed at the **close of bar t** can only fill at the **open of bar t+1** or later (ask for buys, bid for sells, plus slippage).
- Stops and targets inside bar t+k: if both could have been hit in the same 5m bar, **assume the stop was hit first**, unless you resolve it with the 1-minute bars inside (better: do that).
- **Flat by session end.** Define the trading day as the CME day (from the reopen at ~22:00/23:00 UTC to the 21:00/22:00 UTC break, depending on DST). Every position closes at the last bar before the break. Also add a per-rule "no new entries after X" time.
- **One position at a time per rule**, unless the rule explicitly says otherwise.
- **Position size from risk:** 0.5% of equity per trade by default, sized by the stop distance at entry. Report results in R (risk units) and in % equity.

### 7.2 Tests you must write before any research result counts
- **Look-ahead test:** for each feature and rule, compute it on bars [0..t]. Then append random future bars and recompute at t. The value must be identical.
- **Shift test:** shift all signals one bar later. If performance *improves* a lot, something is wrong.
- **Random-entry benchmark:** random entries with the same frequency, holding time and stop/target structure as the rule. Expected result: about −(cost) per trade. The rule must beat the 95th percentile of 1,000 random runs. (`randbench-2026-12-05.txt` shows this was already done for Daily Money; reuse that code.)
- **Hand-checked toy:** a trivial rule (e.g. "buy at 08:00 London, exit at 12:00 London") on a 10-day sample, checked line by line by hand against the raw bars. Commit the check.
- **Cost test:** a zero-edge rule loses exactly the modelled costs on average.

---

## PART 8 — HOW TO DO THE RESEARCH (METHOD, NOT JUST IDEAS)

### 8.1 Pre-register
Before running a hypothesis family, write a short entry in `lab/research/daytrading/PREREG.md`: the hypothesis, the exact rule, the parameter grid (small!), the metric, and what result would count as pass and as fail. Then run it. This protects you from the main way intraday research fools itself: trying things until one looks good.

### 8.2 Split the data so that you cannot cheat
- **Final hold-out:** the newest 30% of time, untouched until a rule is frozen. Look at it **once** per frozen rule.
- **Development set:** the older 70%. Inside it, use walk-forward (e.g. fit on 3 years, test on the next year, roll forward) or purged K-fold with an embargo of at least one trading day. Parameters may only be chosen on development data.
- Report results per calendar year and per volatility regime (e.g. terciles of 20-day realised volatility, computed without look-ahead).

### 8.3 The pass bar for this project (stricter than the minimum because the data is plentiful)
A rule passes only if **all** of these hold:
1. ≥ 100 trades in the development set and ≥ 100 in the hold-out.
2. Mean R after 1× costs > 0 in **both**, with t ≥ 2 in **both**.
3. Mean R after **2× costs** still > 0 in the development set.
4. Positive in at least 70% of calendar years.
5. **Deflated Sharpe ratio** ≥ 0.95 probability, counting **every** variant you tried in the whole project (from `trials.jsonl`), not just the variants of this rule.
6. Beats the 95th percentile of the random-entry benchmark.
7. Monte Carlo (`lab/audit.py` logic adapted): shuffle the trade order, drop 10% of winners, double costs. Flag if the 95th-percentile drawdown at 0.5% risk exceeds 20%.
8. Holds in both the high- and low-volatility thirds (it can be weaker in one, but not negative after costs).

Later, a rule that passes on gold must ALSO be tested on silver (and the others) as a check, not as a requirement. If it works on gold only, that's acceptable but must be reported.

### 8.4 Count everything
Every backtest you run, including quick looks, goes into `trials.jsonl` with its parameters and result. The deflated Sharpe needs the true number of trials. Hiding failed tries is the most common way to fool yourself and the owner.

### 8.5 Machine learning: allowed, but as a filter, after a base rule exists
The López de Prado notes (`books/lopez-de-prado.md`) describe the approach that fits here:
1. A simple **primary rule** decides the side (long/short) and the timing. It must have some raw signal (positive before costs at least).
2. **Triple-barrier labels:** for each primary signal, label whether the profit target, the stop or the time limit was hit first, with barriers scaled by recent volatility.
3. A **meta-model** (start with logistic regression or a small gradient-boosted tree, with few features) predicts the probability that the primary signal will win, using features available at signal time: time of day, distance to session high/low, volatility regime, spread, distance to the next scheduled event, higher-timeframe trend, recent order-flow proxies.
4. Trade only when the predicted probability clears a threshold chosen on validation folds. Size can scale with the probability (bet sizing), capped at the 0.5% default.
5. Validate with **purged, embargoed cross-validation**. Overlapping labels leak information otherwise. Report feature importance with permutation methods (MDA) on out-of-sample folds.
6. Fit any scaler or model on training folds only. Never shuffle time.

Don't start with deep learning or big models. With ~1,500–5,000 primary signals, small models are the honest choice.

### 8.6 Robustness for survivors
Run `lab/audit.py`-style checks plus: parameter neighbourhood (does performance hold if each parameter moves ±20%?), time-of-day sensitivity (shift session windows by ±15 minutes), cost stress (2×, 3×), drop the best year, and a "news on/off" comparison.

### 8.7 Stop rules for yourself
- If a hypothesis family shows no raw edge **before costs** on development data, drop it. Don't tune it.
- If you have run more than ~150 trials without a pass, stop and write a progress report with the best near-misses and why they failed, instead of trying more variants. Then continue only on genuinely new ideas.
- Prefer one robust rule over a combination of five fragile ones.

---

## PART 9 — THE HYPOTHESIS LIBRARY (YOU CHOOSE THE ORDER)

Each item is a **hypothesis**, not a fact. Sources are the books (see Part 11) and well-known intraday behaviour of gold. Before testing, turn each into an exact pre-registered spec (Part 8.1). Parameters in brackets are starting grids; keep them small.

### Family 1 — Sessions and time of day (strong prior for gold; test first)
Gold trades nearly 24 hours, but volume and volatility cluster in the London morning and the New York morning. The quiet Asian session builds ranges that the London/NY sessions often break.
- **H1 Asian-range breakout:** define the range from 00:00–07:00 UTC (also test London-time windows). After London opens, enter on a 5m close beyond the range [buffer 0, 0.1×ATR]. Stop at the opposite side or [1.0, 1.5]×ATR(14,5m), whichever is tighter. Exit at [1.5R, 2R], or at 16:00 London, or session end.
- **H2 London-open opening range breakout (ORB):** range of the first [15, 30, 60] minutes after 08:00 London. Same structure as H1. (Katz & McCormick: ORB works best in markets with directional days.)
- **H3 New York-open ORB:** range of the first [15, 30] minutes after 8:20 or 9:30 New York. Exclude CPI/NFP days, or test them separately.
- **H4 Early-direction continuation:** at a fixed time ([10:00, 11:00] NY), if price is above (below) the NY open by more than [0.5, 1.0]×ATR(14,5m), hold long (short) to [15:00 NY or session end] with a volatility stop (Katz & McCormick, "early direction").
- **H5 Time-of-day drift:** measure the mean 5m return by half-hour of the day (development data only) as a descriptive study, with t-stats. Any hour with a persistent bias after costs becomes a candidate rule. This is a scan, so count every hour bucket as a trial.
- **H6 London fix behaviour:** price behaviour in the 30 minutes around the LBMA auctions (verify the times). Test reversion vs continuation.

### Family 2 — Previous day and key levels
- **H7 Prior-day high/low breakout with follow-through:** enter on a 5m close above yesterday's high (below yesterday's low). Skip inside days (yesterday's range inside the day before's) (Cameron). Stop below the breakout bar's low or 1×ATR.
- **H8 Failed breakout fade:** if price breaks yesterday's high by less than [0.3, 0.5]×ATR and closes back inside within [3, 6] bars, short with a stop above the extreme. Mirror for lows. (Busby and others describe fading false breakouts; also known as a "turtle soup" pattern.)
- **H9 Round numbers:** gold pauses and reverses at $10/$50/$100 levels. Test (a) fading the first touch of a $50 level, and (b) placing stops just beyond round numbers vs at a fixed ATR distance. (Skimmed books.)
- **H10 Weekly/monthly open as a bias filter:** only long when above the week's opening price, only short when below. Apply as a filter on top of H1–H4.

### Family 3 — Volatility, range exhaustion and regime
- **H11 ADR exhaustion fade:** when today's range already exceeds [1.2, 1.5]× the 10-day average daily range (ADR) and price is at the extreme, fade toward VWAP or the middle of the range. Small target, tight time stop.
- **H12 ADR stop cap:** cap stop distance at ⅓ of ADR. Test as a modifier on every family.
- **H13 Volatility regime filter:** trade breakout rules only when 5m realised volatility is in the top half of its 20-day distribution, and fade rules only in the bottom half. Use a pure past-data percentile.
- **H14 Volatility squeeze → expansion:** Bollinger bandwidth (20, 2) in its lowest [10, 20]% of the last [100, 300] bars, then trade the first close outside the bands in the breakout direction.

### Family 4 — Trend pullbacks and mean reversion on 5m
- **H15 EMA pullback in a higher-timeframe trend:** 1h trend up (1h close > EMA50 > EMA200, or similar). On 5m, buy the first [1st, 2nd] pullback to EMA [9, 20] with a bullish reversal bar, entering on a break of that bar's high (Cameron's candle-over-candle confirmation). Stop below the pullback low (≥ 1×ATR). Mirror for shorts.
- **H16 Bollinger/RSI extreme reversion:** a 5m bar closes outside BB(20, 2.0) with RSI(14) < [15, 20] (> [80, 85]). Enter on the next bar's break of the signal bar's high (low). Target the middle band, with a time stop of [6, 12] bars (Cameron). Mean reversion has never been properly tested in Viko.
- **H17 VWAP reversion/continuation:** session VWAP from the London or NY open (tick volume as the weight, clearly labelled as a proxy). Test fade-to-VWAP at ±[2, 2.5] standard deviations vs pullback-to-VWAP in a trend.
- **H18 20-bar channel breakout** (Turtle-style, from the skimmed books) on 5m and 15m, with session filters from Family 1.

### Family 5 — News and events (gold's biggest movers)
- **H19 No-trade blackout:** block new entries from [−15, −5] minutes before to [+5, +15] minutes after high-impact releases. Apply to every family. It's expected to reduce losses from spread spikes.
- **H20 Post-news drift:** after CPI/NFP/FOMC, wait [5, 15] minutes. If the first [5–15]-minute move exceeds [1.5, 2]×ATR and the following bar holds beyond the midpoint, trade in the direction of the move with a stop at the midpoint. Compare with the opposite (fade) version. Katz & McCormick found fading news worked in some periods and failed in others. Regime-dependence is expected, so test by year.
- **H21 Pre-news range breakout:** the range of the 60 minutes before a big release. Trade a break after the release only if the spread has normalised (spread < 2× median).
- **H22 FOMC day behaviour:** separate study of 2:00–4:00 p.m. NY on FOMC days.

### Family 6 — Calendar and seasonality (as regime splits, not entry triggers)
- **H23 Day of week:** Monday vs Friday behaviour (e.g. Friday afternoon profit-taking).
- **H24 Seasonality:** Borman and Duarte mention gold demand seasonality (autumn Indian wedding/festival season, Chinese New Year). Use only as a split to check that a rule's edge isn't concentrated in one season. Don't build entries from it.

### Family 7 — Cross-market context (filters)
- **H25 Dollar and real-yield context:** use the US dollar index or EUR/USD 5m as a confirmation filter (gold up with the dollar down). Use only synchronous bars that have finished.
- **H26 Gold/silver confirmation:** a gold breakout confirmed by silver breaking its matching level (intermarket confirmation idea from the skims).

### Family 8 — Management and exits (apply to whichever entry family survives)
- Fixed target [1.5R, 2R, 3R] vs a trailing stop that moves only in the trade's favour, and only after +1R (reuse `trail.ts` ideas), vs a time exit, vs session-end exit.
- Partial exits (Borman's thirds) vs all-at-once (current Viko rule: the whole position exits at target 2 or on the trailing stop). Test, but remember the main system found all-at-once better.
- **Re-entry cooldown:** after a stop-out, no new trade in the same direction for [3, 6] bars or until a new signal forms.
- **Daily risk limits:** max [2, 3] losing trades per day, then stop for the day (Cameron's max-loss-per-day idea). Test whether this helps or only reduces frequency.

### Family 9 — Meta-labelled combination (only after at least one base family shows raw edge)
Use the best primary rule(s) from Families 1–5 with the meta-model from Part 8.5. Features come from all families: time, session, levels, volatility, news distance, higher-timeframe trend, spread.

**Order suggestion (you may change it, and say why):** Part 6's cost-by-hour study → H5 (descriptive) → Family 1 → Family 2 → Family 5 (H19 as a filter on everything) → Family 3 → Family 4 → Family 9. Family 1 goes first because gold's intraday structure is mostly driven by session timing. That also gives you cheap, interpretable rules.

---

## PART 10 — PHASE H: BUILDING THE DAY TRADING SECTION (ONLY AFTER THE OWNER APPROVES)

### 10.1 If nothing passes
Build only a **"Day Trading — research" page**: the results table (each hypothesis, trades, win %, mean R at 1× and 2× costs on development and hold-out data, t, pass/fail, the reason it failed), the cost-by-hour chart, and what would be needed next. No signals, no buttons to trade.

### 10.2 If one or more rules pass and the owner approves
A **Day Trading** tab with:
- **Gold first** (other commodities listed as "not yet tested", greyed out).
- A **live 5m chart** with session shading (Asia/London/NY), the levels the rule uses (Asian range, prior-day high/low, ORB lines, VWAP) and upcoming news markers.
- A **status card** that's honest and simple: *Waiting* / *Setup forming* / *Signal: long/short at X, stop Y, target Z, time exit T* / *Blackout: CPI in 12 min* / *Done for today*. Most of the time it should say Waiting. That's correct.
- **Why this signal** in plain words, with the rule's tested stats next to it: trades, win rate, average R after costs, worst drawdown.
- **Paper trading only**, off by default. The owner turns it on. Every order has a stop. All positions close before the session break. Daily loss limit and max trades per day apply. Every destructive button uses `Confirm.tsx`. The existing open-trade disclaimer applies.
- Phone layout first: the owner uses a phone. Follow the mobile patterns in `app/src/index.css` (`.tbl-wrap`, scoped column trimming at ≤760px).

### 10.3 Live data
The scanner currently uses Yahoo and other sources. For 5m gold, Yahoo intraday can be delayed and has different hours. Use a live source consistent with the research data (spot XAU/USD from the broker connection the app already has, e.g. MT5 via MetaApi or Deriv) for both signals and paper fills, and record bid and ask. If live and research prices differ by more than a spread, the paper results won't match the backtest. Measure that.

### 10.4 Server
A Supabase edge function, e.g. `viko-day`, on a 5-minute cron (following the existing loader + pinned `main.js` pattern and `scripts/build-functions.sh`). It shares the Python rule's logic through a TypeScript port, and a parity test runs both on the same bars and must match exactly. Lock to prevent double entries (`viko_locks`). Store signals and paper trades in new tables (`viko_day_signals`, `viko_day_paper_trades`). Don't reuse the main paper account.

### 10.5 Live vs backtest monitoring (honesty in production)
After every 10 paper trades, compare live mean R and win rate with the backtest's distribution (bootstrap of hold-out trades). If after 30+ trades the live mean R is below the backtest's 5th percentile, **pause the rule automatically** (paper only) and alert the owner. Add a line to the check-up log each week.

### 10.6 Real money
**Never** on your own. After at least ~50 paper trades that match the backtest, you may *propose* a real-money plan with the smallest contract (e.g. MGC micro futures or the smallest broker lot), the daily loss limit (default 3%), MAX_OPEN, and a written risk statement. The owner decides.

---

## PART 11 — THE BOOK KNOWLEDGE BASE AND HOW TO USE IT

### 11.1 Where it is
`lab/research/daytrading/books/` holds one detailed note file per book. The notes are paraphrased in plain English and organised the same way: setups with exact rules, risk and sizing, time of day, news, commodity/gold facts, indicators, psychology, evidence quality, **testable specs for gold 5m**, and warnings. Read the notes yourself, or have Haiku extract what you need.

Books covered:
1. Katz & McCormick — *How to Start Day Trading Futures, Options and Indices* (most futures-focused; ORB, early-direction, news fading, contract appendix, dated 2000).
2. Ross Cameron — *How to Day Trade* (risk math, EMA pullbacks, BB/RSI reversals, candle-over-candle confirmation. **The owner's copy is incomplete**: chapters 6–11 with the main strategies are missing.)
3. Busby & Dow — *Winning the Day Trading Game* (futures veteran; discipline, false-breakout behaviour).
4. DiPietro — *The Truth About Day Trading Stocks* (why day traders fail).
5. Borman — *The Everything Guide to Day Trading* (commodities chapter, gold seasonality, 2% rule, pyramiding).
6. Heitkoetter — *The Complete Guide to Day Trading* (futures day-trading systems with specific indicator settings).
7. Borzykowski & Logue — *Day Trading for Canadians for Dummies* (sizing methods, backtesting cautions).
8. Kuepper — *Day Trading: Beat the System* (regimes, patterns).
9. Duarte — *Day Trading 101* (plans, patterns, automation).
10. Farrell — *Day Trade Online* (microstructure, spreads, discipline).
11. Krishtop — *Getting Started with Forex Trading Using Python* (OTC spot microstructure, sessions, data handling, backtester design; directly relevant to XAU/USD spot).
12. López de Prado — *Advances in Financial Machine Learning* (labels, meta-labelling, purged CV, deflated Sharpe, overfitting control).

Appendix A below has a condensed digest of all 12, so you have the essentials even before opening the notes.

### 11.2 The raw books
The owner keeps the original PDFs on his PC. If you want the raw text (e.g. to check an exact rule), ask the owner to copy them into a local folder that is **listed in `.gitignore`**, e.g. `books-private/` at the repo root. Add that line to `.gitignore` first, and verify with `git status` that the folder is ignored before anything is copied in. **Never commit the books or long passages from them.** The repo is public and they're copyrighted. Quote at most a short phrase in research notes. Rules restated in your own words are fine.

### 11.3 How to treat book claims
- Most of these books are **retail education, not research**. Very few show tested statistics, and several are 15–25 years old (contract specs, margins, session hours and broker practices have changed). Treat every claim as a hypothesis to test. Never treat one as a rule to adopt.
- Where books disagree (e.g. 2% vs 0.5% risk per trade; partial exits vs all-at-once), Viko's own data decides. Viko's defaults stay until a test beats them.
- Psychology chapters still matter for the **product**: the app should prevent the behaviours the books warn about. That means no averaging down, no revenge trading after losses (cooldowns), no moving stops away, a daily loss limit, and journaling. Build these into the Day Trading section as guard-rails.

---

## PART 12 — REPORTING TO THE OWNER

After each phase, send a report of at most 15 lines, in plain language:
- What you did, with numbers (trades, win %, mean R after costs on development and hold-out data, t, trials so far).
- What passed or failed and **why**, in one sentence each.
- Decisions you made on your own, and where they're logged (`DECISIONS.md`).
- What needs the owner's decision (e.g. "pay $X for futures volume data?", "approve building the Day Trading tab?", "accept a correlation cap of N?").

Update `lab/research/README.md`, `lab/research/daytrading/README.md` (create it) and the check-up log. Commit with clear messages. Push to main only after `npx tsc --noEmit -p tsconfig.app.json`, `npx vitest run` and the relevant browser test pass.

---

## PART 13 — LIMITS YOU MUST NOT CROSS (SAFETY)

1. **No real-money trades, ever, on your own.** Don't change broker keys, real-money settings or daily loss limits. Don't turn on any autopilot.
2. **Don't change `testedEdge()` or the daily system** as part of this project.
3. **No look-ahead.** No shuffling of time series. Models are fitted on training data only.
4. **Realistic costs in every number you show.** Bid/ask fills, slippage, commission, 2× stress.
5. **Every test logged**, including failures, with the true trial count.
6. **No large data files or copyrighted books in the public repo.** No API keys in the repo.
7. **Every destructive button asks for confirmation.** The verdict never contradicts itself. A signal is shown only for rules that passed. Everything else is labelled as untested.
8. **Paper first, off by default, owner turns it on.**
9. **If a result looks too good** (e.g. Sharpe > 3 on 5m gold after costs), assume a bug: look-ahead, fill errors or bad data. Hunt for it before reporting.
10. **Be honest when nothing works.** A clear "no edge found, here is the evidence" is worth more to the owner than a fragile rule that loses his money.

---

## PART 14 — A SHORT GLOSSARY FOR THE OWNER-FACING TEXT
- **R:** one unit of risk. Losing the full stop = −1R. A +2R trade made twice the amount risked.
- **After costs:** including spread, slippage and commission, as in real trading.
- **Development / hold-out data:** the older part of history used to design a rule / the newer part kept hidden until the end to check it honestly.
- **ATR:** average true range, the typical size of a bar's move. Used to set stops that sit outside normal noise.
- **ORB:** opening range breakout, trading the break of the first minutes' high or low.
- **ADR:** average daily range.
- **VWAP:** volume-weighted average price since the session started.
- **Blackout:** no new trades around big scheduled news.
- **Meta-labelling:** a second model that decides whether to take a signal from the first rule.
- **Deflated Sharpe:** a performance score that's penalised for how many strategies were tried, so luck doesn't look like skill.

---

# APPENDIX A — DIGEST OF THE 12 BOOKS

*(Condensed from the full notes in `lab/research/daytrading/books/`. Paraphrased, untested, for orientation. Open the note files for page references and details.)*

**What all 12 books agree on (the common core):**
- Cut losses quickly at a pre-set stop; never move a stop away from price; never average down into a loser.
- Risk a small, fixed fraction per trade (book numbers range from 0.5% to 10%; Viko keeps 0.5% unless tested otherwise) and have a daily loss limit after which you stop.
- Trade with the larger trend more than against it; fading works mainly in ranges.
- The open and scheduled news are where most of the movement and most of the danger are. Either trade them deliberately or stay out.
- Most day traders fail because of costs, over-trading, no plan and emotional decisions, not because they lack an indicator.
- **None of the 11 trading books shows properly tested statistics.** Their evidence is anecdotes and hand-picked charts. Only the López de Prado book is about how to test properly. That is why the lab exists.

### A.1 Katz & McCormick — *How to Start Day Trading Futures, Options and Indices* (2000; ~285 pp.; note file `katz-mccormick.md`)
The most futures-minded book, from systematic traders. Equities and index options dominate, but it states that energy and currency futures trend more persistently than stock indexes, so momentum methods suit them better. Its core intraday methods:
- **Opening range breakout, volatility-scaled (S1):** trade in the direction price moves a meaningful distance away from the open. It works on directional days and gets chopped up in ranges. The book gives no fixed threshold, so sweep it as a multiple of ATR.
- **Early direction (S2):** check the direction at a fixed time after the open (book example around 11:00 a.m.; spec sweeps 60–150 minutes). If it's already trending, expect drift in that direction into the close.
- **Simple breakout (S3)** of an earlier intraday high/low.
- **Plateau-pause continuation (S4):** in the daily trend's direction, enter on a break out of a low-volume pause; no entries in the first 30 minutes; exit into strength with a limit or a volatility trailing stop.
- **Level/Fibonacci bounce with the daily trend (S5)**, entered at least 3 hours before the close, with a fixed failure exit.
- **Gap fade (S6)** and **scheduled-release fade (S7)**. Lower confidence: the book itself shows news fading failing in May 2000, when the market moved *with* the interest-rate headlines. News edges are regime-dependent.
- Overlays: an ATR-based adverse-move stop, and time exits.
- Risk: sizes by the instrument's **dollar volatility**, not margin. That idea is sound. Its "1/20 to 1/10 of the account per trade" is far too loose for Viko.
- Appendix A has 2000-era specs for gold (COMEX, $10 tick), silver, copper, crude and natural gas. Pit hours and volatility percentiles are stale, and some table cells are misaligned. **Re-verify everything against current CME specs.**
- It also warns that a neural-net system decayed live as the market changed character, which supports Viko's newest-30% rule.

### A.2 Ross Cameron — *How to Day Trade* (note file `ross-cameron.md`; **the copy is incomplete**: it stops at chapter 5, so the setup chapters 6–11 are missing)
A small-cap stock momentum trader. Most of the stock-selection system (low float, float rotation, halts, buyouts) doesn't transfer to gold. What transfers:
- **Risk math:** minimum 2:1 reward-to-risk. Break-even win rate is 33% at 2:1, 50% at 1:1 and 66% at 1:2, before costs. Max loss per trade ≈ 25% of the daily profit goal; max loss per day = the daily goal, then stop; never average down, add only to winners; anchor stops to real support/resistance, inside a pre-set dollar risk.
- **G1 9-EMA pullback:** in an uptrend (above EMA200, EMA9 > EMA20), buy the 1st/2nd pullback to the 9 EMA. Enter when the next candle breaks the high of the reversal candle ("candle-over-candle"), stop below the pullback, target 2R.
- **G2 prior-high breakout,** skipping inside days.
- **G3 counter-trend extreme reversal:** a 5m close outside Bollinger (20, 2) with RSI(14) ≤ 20 (best far lower), plus a tail/doji reversal candle; target VWAP. **G4** is a VWAP-stretch control for it.
- Volume: contraction in a trend can warn of reversal; expansion in consolidation can precede a breakout. Relative-volume ≥ 2× average is a stock-tuned gate, so refit it for gold.
- He treats indicators as lagging and prefers price action. That supports keeping rules simple.

### A.3 Busby & Dow — *Winning the Day Trading Game* (mid-2000s; note file `busby.md`)
A veteran futures day trader (index futures plus explicit gold rules). The most specific timing rules of all the books:
- **G1 reference-bar breakout in "trade zones":** take the 30-minute bars at the start of the morning and early-afternoon sessions as reference bars, classify each (up/down/inside/outside), and trade breaks of them only inside set time windows (in his Central-time schedule, roughly 09:00–10:15 and 12:30–13:15). Exits come in three parts (the "three Ts").
- **G2 gold bias filter:** long bias when the prior close is above the **yearly opening price** and the **65-day moving average**, short bias when below both. He applies this explicitly to gold.
- **G3 12:30 pivot:** after 12:30 (his clock), trade only in the direction of price vs the 12:30 bar's close; no new shorts in a short window after it.
- **G4 time blackouts:** no new entries in the midday lull, or in set afternoon windows.
- **G5 scheduled-release blackout:** be flat for FOMC, CPI, PPI, GDP, the employment report, ISM and housing starts.
- **G6 round-number stops** beyond the nearest key level. **G7 dollar-inverse confirmation** for gold. **G8** a daily-swing baseline. **G9** three-part scale-out vs a single target.
- All evidence is anecdotal; hours, margins and prices are 2004–2006 era. Convert his times to the current gold session (COMEX day session vs 23-hour Globex) before coding.

### A.4 DiPietro — *The Truth About Day Trading Stocks* (note file `dipietro.md`)
A candid account of how hard day trading is. Most useful for **why traders fail**: costs per share, over-trading, trading the dead midday hours, trading through news, no daily stop, averaging down, and holding losers overnight.
- **H1 prior-day level fade:** break of the prior day's high/low/close, then fade once price closes back inside; stop beyond the extreme, small target (~0.5×ATR).
- **H2** range-edge scalp; **H3** break-and-retest continuation (the opposite of H1, so test both).
- **H4** event blackout and **H5** session filter; **H6** flat by session end; **H7** daily loss stop.
- **H8 averaging down as a negative control:** it should look bad. If it looks good, check for a bug.
- Stock-only items (100-share blocks, pattern-day-trader rule, per-share pricing) don't transfer.

### A.5 Borman — *The Everything Guide to Day Trading* (2011; note file `borman.md`)
Broad retail guide with a real commodities chapter.
- Gold demand seasonality: Indian wedding/festival season in autumn and around Chinese New Year. Energy: gasoline in summer, natural gas and heating oil in winter. Use as **regime splits**, not entries.
- Commodities can move independently of stocks (test correlation).
- **G1 breakout-retest on volume** (stop below the retest bar, 1.5R target); **G2 dip-buy above SMA(200)**, with a thirds-pyramid variant; **G3** scalp with a time stop (exit within minutes if no move).
- Risk: the "2% rule" (Viko uses 0.5%), no position over 20% of capital, a trailing stop that only ratchets toward profit (**G5**, the control for others), a news blackout (**G7**), dollar-trend confirmation (**G8**).
- 2011 contract hours are stale. Its 2:3 risk/reward example arithmetic is wrong (about +1% per trade at a coin-flip hit rate, not 2%).

### A.6 Heitkoetter — *The Complete Guide to Day Trading* (2008; note file `heitkoetter.md`)
A day-trading coach's practical manual for futures (mainly index futures). Systematic and rules-oriented:
- **Regime first:** decide if the market is trending or sideways. Use trend tools (MA crossovers, MACD, trendlines) only in trends, and oscillator fades (RSI, Williams %R, Bollinger) only in ranges.
- **Opening drive:** the first three 5-minute bars set the direction, and the target is the prior session's high/low.
- **Trendline bounce and trend-break exit;** support/resistance breaks confirmed by a close.
- Money management: fixed risk per trade, a written trading plan, journaling.
- Caveats: the book's optimised parameters (its "TF_Param" style results) are in-sample, so expect them to degrade. There's a Williams %R formula ambiguity, and 2007–08-era prices and margins.

### A.7 Borzykowski & Logue — *Day Trading for Canadians for Dummies* (note file `borzykowski-logue.md`)
A general guide with an unusually good chapter on **testing and money management**:
- **H1 pivot-point bias:** pivot P = (prior high + low + close)/3; trade the side price holds after two closes, and wait 30 minutes after the open.
- **H2 two-close breakout** over a 20-bar range (the volume filter is unspecified).
- **H3 opening-gap continuation** after a 30-minute wait (and the fade version).
- **H4** MA convergence trend entry; **H5** momentum crossing 100 on hourly bars; **H6** three-bar exhaustion reversal; **H7** range fade when volatility is low.
- **H8 expected-value gate:** keep a signal family only if its expected value after costs is positive. The book also mentions Monte Carlo checks.
- **H9 sizing:** fixed fraction vs half-Kelly. Full Kelly is too aggressive.
- **H10** tick scalps (2-tick stop, 3-tick target). Almost certainly destroyed by costs on gold, so use it as a cost sanity check.
- Warnings on overfitting and data snooping match Viko's lab rules.

### A.8 Kuepper — *Day Trading: Beat the System* (note file `kuepper.md`)
Patterns and regimes, no statistics, no commodity content:
- **S1/S2 breakout** above tested resistance on volume (stop just below the level), and a **retest entry after a false break**.
- **S11/S12 12/26 moving-average crossover** filtered by RSI(14) > 50 and a long-term average, with RSI-based exits.
- **S15 channel fade** between parallel lines with at least four touches; enter on an RSI cross back through 30/70.
- Adapt by regime: trend tools in trends, fades in ranges, smaller size in high volatility.
- The note file lists several arithmetic errors in the book (checked in Python) and flags a 2026 FINRA rule change to the US pattern-day-trader minimum (Regulatory Notice 26-10). That's relevant to US stock accounts, not to gold futures or spot.

### A.9 Duarte — *Day Trading 101* (note file `duarte.md`)
A planning-and-process book:
- **H8 random-entry null control (the book's "casino" exercise):** before trusting any strategy, compare it against random entries with the same exits. This is the same idea as Viko's random benchmark. The book's own example contains an arithmetic slip (2% should be 1%).
- **H1** breakout with volume/OBV confirmation, then a retest.
- **H2 risk-off gold hedge:** go long gold when the stock index drops more than 1%. That's a cross-market hypothesis; test the gold-vs-S&P intraday relationship.
- **H3** seasonal gate; **H4** time stop; **H5** pyramiding in thirds; **H6** fixed-distance trailing stop; **H7** volume-by-price cluster near the daily 50-SMA (weakest).
- Advice on automated trading: write rules precisely enough for a machine, then test them out of sample.

### A.10 Farrell — *Day Trade Online* (late 1990s; note file `farrell.md`)
An early online stock day-trading book about market makers, Level II and the specialist system. The order-book ideas need depth-of-market data and don't transfer to gold as written.
- **G1 shock reaction:** after a sharp drop on news, buy only once the news is fully out, and sell into the first bounce.
- **G2 pullback long** in an intraday uptrend, stop below the pullback low.
- **G3** late-session momentum into the close.
- **G4 no re-entry after a stop, and no bigger size after a loss.** These are product guard-rails.
- **G5** lead filter from S&P futures. **G6** execution: use limit orders where possible, and treat the spread as a real cost.

### A.11 Krishtop — *Getting Started with Forex Trading Using Python* (note file `krishtop.md`)
The most directly useful book for the **engineering**, because spot gold (XAU/USD) trades like an FX pair:
- **Microstructure:** OTC market with many liquidity providers, so prices differ by venue. The spread is a real, variable cost that widens at the daily rollover, around news and in thin hours. Session structure is Asia → London → New York.
- **Data:** tick vs bar data, bid/ask handling, timezones, bad ticks, clock-aligned bars, and one bar-labelling convention (open time or close time) used consistently everywhere.
- **Backtester design:** gap-aware stop/limit fills (if a bar opens beyond the stop, the fill is at the open, not the stop); a bar's range should be small compared with the stop-to-target distance, or the simulation of which was hit first is unreliable (use 1-minute data inside 5m bars); realistic costs; event-driven simulation.
- **Strategy ideas:** a long moving-average (e.g. 200-bar) trend filter with a momentum trigger, plus entry blocks around news and settlement times. Each idea is tested on older and newer halves with costs.
- Warnings: the book's own cost totals are inconsistent, and its chapter-14 parameter sweep is overfitted. That's a useful example of what not to do.

### A.12 López de Prado — *Advances in Financial Machine Learning* (note file `lopez-de-prado.md`)
The methods book. See Part 8.5 and the note file for full details. Key tools:
- **Event-based sampling** (e.g. a CUSUM filter: only consider a trade when price has moved a set amount since the last event) instead of every bar.
- **Triple-barrier labelling:** profit-take, stop-loss and time-limit barriers scaled by recent volatility. The label is whichever is hit first.
- **Meta-labelling:** a primary rule picks the side; a secondary model decides whether to take the trade and how big. This raises precision and keeps the model simple.
- **Sample uniqueness weights** for overlapping trades, **fractional differentiation** to keep memory while making series stationary.
- **Purged and embargoed cross-validation,** and combinatorial purged CV, because ordinary K-fold leaks future information through overlapping labels.
- **Feature importance** by MDA/SFI on out-of-sample folds.
- **Backtest overfitting:** the "seven sins" (survivorship, look-ahead, storytelling, data snooping, transaction costs, outliers, shorting constraints). **Probability of backtest overfitting** via combinatorially symmetric CV. **Deflated Sharpe ratio** that accounts for the number of trials, skewness and kurtosis. Keep a full trial log.
- **Bet sizing** from predicted probabilities, with caps.
- **Microstructure features** usable on 5m gold: Roll spread estimate, Kyle's lambda, order-flow/tick imbalance, VPIN, and structural-break tests (SADF) to detect explosive moves.
- Its warning applies to all of this: most published and retail strategies are false discoveries. A clean process beats a clever model.

---

# APPENDIX B — STARTING CHECKLIST (COPY INTO YOUR TASK LIST)

1. Read `CLAUDE.md`, this prompt, `lab/research/README.md`, and skim the 12 note files (Haiku summaries are fine).
2. Phase A: run the post-mortem queries in Part 4.2, write `phaseA-postmortem.md`, ship the labelling/guard-rail fixes with tests, report.
3. Phase B: Dukascopy XAU/USD 1m bid+ask download script → clean → 5m bars → data audit table. Build the events calendar with sources.
4. Phase C: cost module; compute the cost-to-range ratio by hour of day; report when gold is tradeable at all.
5. Phase D: simulator + the five mandatory tests; the hand-checked toy rule.
6. Phase E: pre-register, then test Families 1 → 2 → 5 (H19 as a filter on everything) → 3 → 4 → 9. Log every trial.
7. Phase F: robustness on anything that passes the bar in Part 8.3.
8. Phase G: **stop and report to the owner**, with the results table and trial count.
9. Phases H–I only after the owner approves.

