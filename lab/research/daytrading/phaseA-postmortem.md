# Phase A post-mortem: "the call said up, the trade went down" (Dec 11-12 2026)

Source: `viko_paper_trades` queried Dec 11 2026, last 45 days. Most of the losing trades had been hidden from the Paper list (`hidden = true`), not deleted.

## The numbers
| Group | Closed | Wins | P&L |
|---|---|---|---|
| Intraday (5m-2h), hidden | 29 | 5 | -$291.10 |
| Intraday, visible | 1 | 1 | +$6.70 |
| Daily/weekly, hidden | 16 | 4 | -$81.09 |
| Daily, visible | 2 | 1 | +$91.26 |
The brief's figure (21 trades, -$98) understated it.

## Causes, checked against the data
1. **Outside the tested edge: confirmed, main cause.** 0 of the 29 intraday trades were inside `testedEdge()`, and 24 of the 29 were crypto, which the lab rejects outright. The 5 crypto longs of Nov 24 07:00 were opened as "Approved 80-87%". That was before the edge gate went live (de01810, Nov 25 17:48 UTC), when an 80+ rule score alone meant approval. All 5 were stopped out at about -1.02R with a best excursion (MFE) of 0.00-0.04R: wrong from the first bar. Since Nov 25 the engine caps every non-edge setup at WATCH, and the autopilot (`viko-auto`, `atBar = verdict === "APPROVED"`) only places approved trades. After that date the losses came from manual practice opens of WATCH setups.
2. **Score shown like a probability: confirmed.** Trades scored 100 (VOD.JO 15m, CL=F 1d) lost. Score-83-93 trades won about as often as score-63-70 ones. The Nov 25 lab had already shown that the score does not predict results.
3. **Correlated clusters: confirmed.** Nov 29 11:53: 7 crypto shorts were opened in the same minute, and all 7 were stopped. Nov 24 07:00: 5 crypto longs, all stopped. Dec 4: 5 equity/index longs from the Uptrend test inside 30 minutes. Each cluster was one bet, not several.
4. **Stops inside noise: partly confirmed.** The 5m index stops were 0.26-0.47% away (KS11, FCHI, FIL, SNX), and stops were filled 1.02-1.18R beyond the stop price. Some losers did move in their favour first (FIL MFE 1.71R, ZEC 0.87R, XLM 0.71R) and were then stopped, which points to stops too tight for the timeframe's noise. The ATR at entry was not stored, so the exact stop/ATR ratio cannot be computed for these trades.
5. **Not checked (no stored data):** entry lateness, higher-timeframe disagreement, wave relabelling and stale prices. These need the bars at entry, which the trade rows do not keep.

## Fixes shipped (Dec 12 2026)
- Paper ticket: an **"Untested pattern, no proven edge"** warning on any pick outside the tested edge, saying the score is a rule check, not a win chance.
- Paper ticket: a **stop-in-noise** warning when the stop is under 1x ATR of the trade's own timeframe (engine function `stopInNoise`, with tests).
- Paper ticket: a **one-big-bet** warning when open plus new positions in the same direction on one asset class would exceed **3** (`SAME_WAY_CAP`, proposed; owner to confirm; warning only, no limit changed).
- The journal shows "rules N/100" instead of a bare "N%".
- Already in place before this work: the engine caps non-edge setups at WATCH; the autopilot opens APPROVED only; and the open warning asks for "I understand".

## Proposed, not built
- A prediction-audit page: record every verdict the app shows, score it at +1, +3 and +12 bars, and show the hit rate by timeframe.
- Store the ATR and the higher-timeframe trend on each paper trade at open, so future post-mortems can check causes 4-5 exactly.
