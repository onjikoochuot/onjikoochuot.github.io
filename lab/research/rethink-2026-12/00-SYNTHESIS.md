# Rethinking Viko: what 30 research reports say (2026-12-14)

Research only; nothing has been built. 30 independent researchers each covered one topic, reading papers, regulators, practitioners, platforms, Reddit and YouTube. 27 reports are saved as files next to this one (about 67,000 words). Topics 17 (sentiment), 21 (practitioners) and 23 (mean reversion) were returned as messages and are summarised in section 6.

**Honesty notes on the evidence.** Many researchers ran out of web-search budget, and some pages were blocked, so several figures are marked UNVERIFIED in the reports. Treat every number here as a lead to check in Viko's own lab before acting. That's the CLAUDE.md rule anyway.

---

## 1. The verdict in one paragraph

Viko loses money because it is built as a **signal app**. It shows many confident-looking setups on many timeframes, and the owner can act on any of them. Every large study of real traders says that design loses: 97% of persistent Brazilian day traders lost money, regulators find 74–89% of retail CFD accounts lose, and more trading means worse results in every sample. Costs and turnover cause most of the damage. Short-timeframe edges almost never survive costs. Viko's own lab (156 + 405 failed intraday rules) and a 2026 study of 5-minute futures (no rule survived costs) agree. What does survive is **slow, diversified, rules-based portfolio management**. Trend following is the best-evidenced, at a realistic net Sharpe of about 0.3–0.6 with long flat spells. It works only when spread across many markets, sized by volatility and correlation, and followed without overrides. Viko's one working rule (daily, buy-only, above EMA200, wide stops) is most likely **trend following in disguise**. The Elliott Wave and Wyckoff labels probably add little and should become an explanation layer, not the engine.

**Proposed new fabric:** turn Viko from "find me a trade" into **"run my small systematic portfolio honestly"**: a once-a-day, multi-sleeve, volatility-targeted portfolio engine with an honesty layer, benchmarked against Kenyan T-bills.

---

## 2. Five things to check first, before any redesign (cheap, and they may change everything)

1. **Is the +0.23R edge overstated by missing overnight fees?** (reports 04, 20, 21) Forum traders report financing eating 10–20% of returns. A 20-night CFD hold can cost about 0.33R in swap at plausible rates. Check whether `costs.ts` charges swap per night held, then recompute the 975 trades by asset class.
2. **Is the edge statistically real once same-day trades are grouped?** (06, 14, 30) The plain t-stat of about 4.2–4.8 may fall to about 2.2–3.5 when trades on the same day are counted as one cluster, and again after accounting for the ~560+ variants tried (deflated Sharpe, White/FDR reality check). Plan for a haircut to about +0.17R (worst case +0.10R).
3. **Does the wave count add anything?** Run an ablation ladder (30, 01) on the same exits and 70/30 split: EMA200 alone, then plus the ATR stop, then plus wave-3, then plus Wyckoff. If EMA200 + ATR stop does as well, the engine is really trend following.
4. **Do the wave labels repaint?** Run a prefix-invariance test (14): compute the engine on candles up to bar t, then on the full history, and compare its decision at bar t. If Elliott pivots move after the fact, backtests are optimistic.
5. **Where does the edge come from in the day?** (02, 23) Split the daily edge into overnight (close→open) and daytime (open→close) R. Academic work finds most momentum profit is overnight.

All five use data the lab already has. Run them before anything else.

---

## 3. The new fabric: "Viko 2.0", a portfolio app

### 3.1 Engine: sleeves, not signals (reports 01, 08, 10, 22)
- **Continuous forecasts instead of approve/reject** (Carver). Each market gets a daily forecast from −20 to +20. Position size follows forecast strength × volatility target. Carver's pooled tests show payoff rising with forecast strength. Check this by bucketing Viko's own trades.
- **3–4 sleeves, equal-risk weighted, no optimiser** (DeMiguel: 1/N is hard to beat):
  - **A. Trend sleeve:** volatility-scaled trend across stocks/indices/commodities/FX (12-month sign, EMA crossovers, breakouts), including tested shorts on indices/metals/FX. The benchmark to beat is Moskowitz-Ooi-Pedersen time-series momentum.
  - **B. Daily mean-reversion sleeve:** RSI(2) pullbacks above the 200-day average on indices and large caps, with a catastrophe stop (Connors' no-stop advice must not be used). Different behaviour from trend, so a possible diversifier, but decay since 2010 is a real risk (23).
  - **C. Slow allocation / cash sleeve:** monthly rules (GTAA 10-month SMA, canary momentum). These lost about half their return after publication, so they're for risk control, not profit (09). Cash earns Kenyan T-bill/MMF rates (~8.75–9.3%, 13).
  - **D. Current wave-3 rule:** kept until the ablation shows whether it is distinct from A.
- **Breadth is the main lever** (10). AQR's trend rule has Sharpe ~0.4 per market but ~0.76 across 67 markets. 300 correlated markets are only ~3 independent bets. Five long positions at correlation 0.6 behave like 1.5 bets.
- **Cost speed limit** (08): reject any rule × market pair whose costs exceed ~0.10–0.13 Sharpe a year, and trade only when the target position moves outside a ~10% buffer. This removes intraday trading automatically.

### 3.2 Risk and sizing (07, 08, 10, 11, 15, 16)
- Volatility targeting instead of a fixed 0.5% per trade, with a diversification multiplier from rolling correlations.
- **Cluster caps:** at most 1–1.5% risk per correlated group, 2.5% total open risk (below the 3% daily limit). Show "effective bets" on screen.
- **Worst-day clustering check** in `audit.py`: six same-day stop-outs at 0.5% break a 3% daily limit.
- **Risk ladder tied to live evidence:** 0.5% now (≈1/25 Kelly), 0.75% after ~150 live trades at t ≥ 2, 1% cap after ~300. At zero edge no size makes money, so the ladder only climbs on evidence.
- **Small-account checks before real money:** broker minimum-lot rounding can multiply intended risk (11). A fixed fee of 1 on a 5 risk is 0.2R, almost the whole edge (07). Verify that every stop sits at the broker, not only in app state (21).
- Regime gates (index EMA200 baseline, turbulence index, jump model, BTC>50-day for crypto) are optional overlays, chosen on the older 70% only. Most volatility-timing fails out of sample (16, Cederburg).

### 3.3 Honesty layer (12, 26, 27, 28)
- **Remove the 0–100 score.** Replace it with a "same-setup record" card: number of past cases, hit rate with a confidence interval, average R after costs, a middle-80% range, and older-70% vs newer-30% side by side.
- **"No measured edge" state** for everything untested, kept in a separate "Research only" tab. No push alerts, rewards or buttons for untested setups. The UK FCA trial (n=9,140) found push alerts and points raised trading ~11–12% with no gain in returns. Robinhood's most-bought stocks fell ~4.7% in 20 days.
- **Cost + expected-R line on every order ticket.** Costs were 66% of individual losses in Taiwan.
- **Append-only, hashed ledger** of every call, skipped setups included. Stops and targets are locked at alert time, and later edits are flagged. A late-entry flag goes on signals that come after a big move (signal services moved targets in 61% of alerts, and 68% of alerts came late).
- **Scoreboard:** Viko vs Kenyan T-bill, vs SPY, vs a plain trend benchmark. "Do nothing" is a valid output.
- **Journal analytics:** rule-approved vs manual expectancy, a revenge-trade and size-drift detector, an override log (followed vs overridden outcomes), MAE/MFE audit of stops and exits.

### 3.4 Process from paper to real money (03, 06, 15, 22)
- **Incubation:** a lab-passed rule runs frozen on paper for a fixed window, with kill bands set in advance. Paper needs ~170–220 trades (8–10 months) to reach t = 2. Paper checks fills and bugs; it can't prove skill quickly.
- **Earned access:** real money unlocks per rule only after its paper record holds up, and downgrades automatically if the rolling live record turns negative.
- **Calibrated CUSUM kill-switch** per rule, on R and on slippage, set for about a 5% yearly false-alarm rate.
- **Pre-written survival envelope:** expected Sharpe, losing streaks and time underwater, set before going live. At 43% wins a run of 8 losses in 300 trades has a 77% chance, so normal bad luck mustn't trigger panic.

### 3.5 Elliott Wave and Wyckoff (30)
Academic evidence on chart patterns and wave rules is weak once data-mining and costs are corrected for (Sullivan-Timmermann-White: the best moving-average rule fails out of sample; Bajgrowicz-Scaillet: costs wipe out in-sample profits). Keep them as the **explanation** the owner reads ("here's the structure"), with zero weight in decisions until the ablation proves they add value.

---

## 4. Gold specifically (19, 02, 20)
- Intraday gold: stop. 156 rules failed in Viko's lab, and external evidence agrees.
- Daily gold: report gold's own numbers inside the trend sleeve (70/30, 100 trades per half).
- The real-yield link to gold mostly broke after 2022 (correlation ~3–7%), so a real-yield gate is expected to fail on the newer half. Test once and drop if so.
- Spreads on daily stops cost gold < 0.01R. On 5-minute stops it's 0.13–0.50R, which is exactly why day trading fails.

---

## 5. Ideas researched and set aside (low priority or rejected)
| Idea | Why not now |
|---|---|
| Intraday/day trading (any market) | Costs exceed edge; Viko lab and external studies agree |
| Selling options / volatility premium | Real premium, but one bad day can wipe out an account (XIV lost 84–90% in a day); poor access from Kenya |
| Copy trading / signal services | Leaders don't persist; borrow only Darwinex-style risk normalisation and track-record honesty |
| Prop-firm challenges | Only ~7% get paid; the data fits near-zero edge after execution; re-check only once live Viko edge is proven |
| Crypto funding carry | Decayed (BitMEX, The Block); paper shadow-log only. Kenya exchange risk (Binance freezes Apr 2026) |
| LLM/news sentiment | Models memorise history; edge decays (Sharpe 6.54 → 1.22) and dies at 20 bp costs; forward shadow-log only |
| Calendar effects | Pre-FOMC drift, turn-of-month (S&P futures) and PEAD in large caps are mostly gone; maybe an options-expiry tag, low priority |
| Deep learning / big ML | Works on monthly cross-sections of thousands of stocks, not small retail universes; use only a small meta-label model on existing trades |
| Deriv synthetic indices | Random by construction; useful only as a "should show zero edge" test |

Medium-priority add-ons for later: commodity term-structure veto (ETF − spot as a contango proxy; Gorton-Rouwenhorst Sharpe 0.76), COT crowding veto (lagged to the Monday after release), small meta-label model on the 975 trades (skip the weakest third), Clenow momentum ranking of same-day candidates.

---

## 6. Summaries of the three reports not saved as files
- **17 Sentiment/alt data (partial):** retail forum sentiment mostly follows price rather than leading it (WallStreetBets study). Abnormal search volume gives a small, fading effect (Da-Engelberg-Gao: ~+19 bp week 1, gone by week 3, gross of costs). LLM headline tests are contaminated by look-ahead and memorisation (Glasserman & Lin), so only forward, timestamped logging is honest. Insider cluster-buys could be a ranking booster to test.
- **21 Practitioners (Reddit blocked; Elite Trader, ProRealCode, QuantConnect, HN read):** live results run 10–20% below backtests. Overnight financing is a big drag on swing trades. Survivors size for worst-case drawdowns of 25–50%. Overfitting by repeated pruning, and owner overrides after bad stretches, are the most-reported failures. Robot Wealth: a Sharpe-1 strategy has ~16% odds of a losing year.
- **23 Daily mean reversion:** RSI(2) pullbacks above the 200-day average show small positive per-trade edges (e.g. S&P CFD 2016–2026: 73 trades, 71% wins, profit factor 1.43) but low exposure and low CAGR. The classic short-term reversal premium has largely faded (Robeco 2023), and a 15-million-test brute-force RSI study found no edge. Worth one pre-registered lab test as a diversifier, not as a core.

---

## 7. Suggested order of work (for the owner to approve)
1. **Truth checks (section 2):** swap costs, clustered/deflated t-stat, ablation, repaint test, overnight split. About 1–2 lab runs.
2. **Honesty layer (3.3):** remove the score, add the record card, "Research only" tab, cost line on tickets, ledger, scoreboard vs T-bill. UI work, low risk, stops the bleeding from untested trades immediately.
3. **Trend benchmark + breadth/correlation measurement (3.1, 3.2):** decide whether Viko's core becomes a trend sleeve.
4. **Sleeve B (mean reversion) and C (allocation/cash):** one pre-registered test each.
5. **Portfolio engine** (forecasts, volatility targeting, cluster caps, buffer), paper only, incubation rules.
6. **Earned-access ladder** to real money, only after 5 has a live record.

Owner decisions needed: (a) accept the new direction (portfolio app, intraday off, wave/Wyckoff as explanation); (b) approve step 1 as the next Claude Code job.
