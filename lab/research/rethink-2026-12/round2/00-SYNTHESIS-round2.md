# Rethinking Viko, round 2: deeper, verified, and a correction (2026-12-14)

Research only; nothing has been built. 19 researchers re-checked round 1 against primary sources and covered what it missed: an audit of Viko's own lab code, a red team of the plan, Kenyan tax and cash returns, small-account sizing, data quality, execution reliability, and more. The reports are in this folder (`01`–`20`). Reports 12 (app design) and 18 (crypto) were returned as messages and are summarised below. A plain-search rerun of the practitioner topic (08) is in progress. Numbers marked VERIFIED in the reports were read in the primary source. Others need checking before use.

---

## 1. The big correction: Viko has no proven edge

Round 1 called the daily wave-3 rule "the one working rule". **That was wrong.** The lab's own result files (`lab/research/phase1-2026-12-04-alpha.txt` and `randbench-2026-12-05.txt`) already show it, and I re-read both:

| | Avg R per trade | Difference |
|---|---|---|
| The rule (975 trades) | +0.234R | — |
| Just holding the same market over the same days | +0.237R | **−0.003R** (t −0.27) |
| Random buy entries above EMA200, same stops/exits (108k entries) | +0.232R | **+0.002R** (t +0.03) |

The profit is simply **being long in markets that rose** over 2012–2026. The wave-3 counting adds nothing measurable. The code audit (05) also found things that flatter even that:
- entries fill at the signal day's close instead of the next open;
- no overnight financing is charged (about −0.11R on a 42-day hold at 5.5%/yr);
- the stock list is today's winners only;
- t-stats ignore that about 9 trades are open at once, so the newest-30% clustered t is only 2.3–2.5;
- the permutation test's null is "zero mean", which any long strategy passes in a bull market;
- the rule was tuned while looking at the newest 30%;
- the trial log holds 38 entries against hundreds actually tried.

On the positive side: **no look-ahead or repainting was found.** The engine only sees past candles.

The stats review (04) adds script bugs:
- `permtest.py` prints p=0 when no shuffle beats the result, so "p<0.0001" isn't supported.
- `permtest.py` flips signs per trade instead of per weekly cluster.
- `audit.py` ignores clusters and the 5-position cap.
- `pbo.py` counts 60 trials, not about 560.

The data review (13) adds that the lab reads **raw, unadjusted Yahoo prices**, so a stock split can look like a crash and fake a stop or a target.

**Meaning:** anything Viko does from now on must beat two simple controls: *random entries with the same exits*, and *just holding*. Making money isn't enough.

---

## 2. The hurdle in Kenya is high (09, 01, 10)

- **Cash:** 91-day T-bill 8.75% gross is about 7.4% after 15% withholding tax. 364-day about 7.6%. Money-market funds about 7.8% net. Inflation is 7.6%, so the real return on cash is about 0%. (Verified from a 3 Dec 2026 auction report; CBK PDFs were unreadable, so this is a secondary source.)
- **Tax-free infrastructure bonds:** 11.75–12.74% coupons (2035–2042), if they qualify. They carry price risk: the 2042 bond moves about 6–7% for each 1-point change in yields.
- **To beat the 2042 infrastructure bond, a USD strategy needs about 11.9% a year** before costs and tax, at the last 12 months' KES drift (+0.77%).
- **Tax:** gains on OTC derivatives (CFDs, forex) are taxable income under ITA s.3(2)(i). NSE shares are outside the 15% capital gains tax. The 3% crypto tax was repealed, but a 10% excise applies on platform fees, and exchanges now report to KRA (Finance Act 2026). CMA has named 15 unlicensed platforms (Sept 2026). Confirm with a Kenyan tax adviser.
- **Costs of CFDs held for weeks:** at 8%/yr financing, a 20-night long costs about **0.18R on gold and 0.23R on an S&P CFD**, which is the whole old "edge". SPY costs 0.005R over 40 nights. **Multi-week holds belong in real ETFs/stocks, not CFDs.** Kenyan brokers don't publish per-night rates (Pepperstone Kenya gives a formula only).
- **Small accounts can't diversify** (10): minimum lot sizes force oversized positions. Under about $2.5k you can run 1–3 markets, not a portfolio. A 10-market CFD basket needs about $4.6k and must exclude gold and the big US indices. Including gold at 1 oz needs about $24k or more. IBKR's $6 round trip is 1.2% of a $500 trade. (Lot specs are partly assumed; re-run `gran.py` with the real MT5 specs.)

---

## 3. What the verified evidence says, topic by topic

- **Trend following (02, 03, 11, 19):** real but modest. Slow signals (12-month, 250–500 day) have Sharpe of about 0.4–0.47; fast ones (20–125 day) about 0.2. Carver's live Sharpe is 0.58–0.80 against about 1.3 in backtests. His retail ladder is 0.24 for 1 instrument, 0.35 for 5 and 0.45 for 10. SG Trend fell 20.4% from May 2024 to May 2025, with 16 drawdowns over 10% since 2000. At Sharpe 0.5 there's about a 24% chance any 2-year span loses, and the typical longest losing stretch is about 6 years (simulation). Trend did protect in crises (+2.3% in Q1 2020, +27.4% in 2022), but only long/short multi-asset trend does that; Viko's long-only stock version doesn't.
- **Volatility targeting (11):** it steadies risk and cuts the worst losses, but adds no return. Use a market-level multiplier clamped at 0.5–1.0, applied to new entries only, with no leverage.
- **Mean reversion (07):** weak. The best post-2010 index example is about +0.12R with t ≈ 1.5. It earns overnight (so CFD financing hurts it) and peaks in crashes. Test once on a pooled universe, or drop it.
- **Gold (15):** every gold trend rule tested on 2012–2026 daily data passed the newer 30% and failed the older 70%. Gold alone gives too few trades. Gold went from a 5,518 peak (Jan 2026) to −36% by November. Gold fits as part of a commodity basket or as a held allocation, not as a stand-alone trading system.
- **Commodities (17):** round 1's "ETF minus spot" contango proxy is invalid (it picks up T-bill interest). Carry evidence is mixed after publication. COT positioning mostly *follows* price. Yahoo's continuous futures (=F) roll method is unknown, so the lab must check for roll jumps.
- **Overnight/intraday (06):** intraday momentum doesn't hold out of sample (Baltussen, Rosa). Overnight drift is real for stocks but loses money after spreads. No evidence was found for gold, FX or commodities. Measure Viko's own split.
- **Stock picking (14):** don't build it. 64% of 447 anomalies fail replication, and premia drop about 58% after publication. A $1 fee on $200 positions costs about 2.4% a year. Use cheap factor ETFs (MTUM, QUAL) if wanted.
- **Crypto (18, message):** the famous CTREND factor drops from Sharpe 1.94 to about 0.01 after corrections (Pang & Wang 2026). A long-only BTC/ETH trend rule (e.g. 28-day or 100-day) is the only candidate, capped at about 5% of capital. Kenya's VASP Regulations 2026 are in force, the unlicensed-operation window closed on 4 Nov 2026, and the April 2026 Binance account freezes were real. Get legal advice before real money.
- **Portfolio design (19):** if sleeves exist, they feed **one book**: sleeves report target risk, one layer nets, caps and trades the change. With realistic correlations, four sleeves are only about 2 independent bets.
- **Execution (16):** priority safeguards before any real money:
  - a stop placed at the broker with every entry;
  - an order-intent log written before each order is sent;
  - one writer per trading plan;
  - broker reconciliation every cycle;
  - parsing error bodies (MetaApi can return HTTP 200 with an error inside);
  - an "unknown status" path;
  - an outside watchdog;
  - a kill switch that keeps the stops in place.

  Nobody has yet checked which of Viko's current stops actually sit at the broker.
- **App design (12, message):** the evidence is verified this time.
  - **Engagement mechanics raise trading.** In the FCA trial (9,140 people), push alerts added about 11% more trades and points about 12%, with no gain in returns. In the Ontario regulator trial (2,430 people), points added about 40% more trades, and a "top traded" list made people 14% more likely to buy the listed stocks.
  - **Enforced limits work better than reminders.** In one trial, 30.5% of soft-limit users broke their own limit, against 0% with hard limits. The UK gambling rules (June 2026) add a 24-hour wait before a limit can be raised.
- **Red team (20):** the diagnosis is right, but the four-sleeve cure is over-built. A realistic edge over after-tax cash is 0–3% a year. A Sharpe-0.4 strategy trails cash in about 19% of 5-year spans and needs about 25 years to prove itself. Build one sleeve, test against simple baselines, give the owner a capped play budget, and pre-register kill criteria.

---

## 4. Revised plan (replaces round 1's four-sleeve plan)

**Principle:** Viko's main job becomes *protecting the owner's money and telling the truth*. Trading is a small, earned part of it.

**Step 0: stop the bleeding (app, low risk, do first)**
- Label the current rule truthfully: "no proven edge beyond holding the market".
- Default view shows no confident calls.
- Untested setups go in a "Research only" area with no score, no alerts, no top-movers lists, and no points or confetti.
- Day-trading and intraday signals switched off.
- Enforced limits: a weekly self-set cap on manual trades and losses, tightening at once, loosening only after 24 hours.
- A wait before untested manual trades.
- A cost line in KES on every ticket.
- A small capped "play budget" for discretionary trades, tracked separately.
- An override log.
- A scoreboard against T-bill (~7.4% net) and an index ETF.

**Step 1: make the lab honest (research, no live changes)**
- Adjusted prices and a split audit; next-open fills; nightly financing at low/mid/high rates; check the Yahoo =F roll method.
- Mandatory controls in every report: random-entry baseline and buy-and-hold.
- Clustered/block-bootstrap statistics, fixed `permtest`/`audit`/`pbo`, a real trial ledger and deflated Sharpe.
- Read-only check of which live stops are broker-side.

**Step 2: the money plan, outside the app (owner's decision)**
- The core is T-bills/MMF and possibly tax-free infrastructure bonds, plus possibly a broad index ETF.
- Viko tracks it and acts as the benchmark everything else must beat.

**Step 3: one trend sleeve, tested honestly**
- Slow (12-month plus a 1/3/12-month blend), volatility-sized, multi-asset, long/short where instruments allow.
- Real ETFs where holds are long; CFDs only where financing is covered.
- Gold sits inside the commodity group.
- Must beat random entries, buy-and-hold and "index + T-bills" by ≥2%/yr after tax and costs on both halves.

**Step 4: only if Step 3 passes**
- 6–12 months of paper incubation with frozen rules, then a small real allocation sized to the account.
- Minimum-lot gate: skip a market when the minimum position is more than 0.5× its ideal risk.
- Execution safeguards first.

**Optional, later:** one pooled mean-reversion test; a BTC/ETH trend rule at ≤5%.

**Kill criteria (pre-registered, from the red team):**
- the edge after Step 1 is below +0.10R or doesn't beat the random baseline;
- the trend sleeve adds less than ~2%/yr over "index + T-bills" after tax;
- a sleeve doesn't add value on both data halves;
- live results trail T-bills for 3 years.

If any of these holds, simplify to cash + index and use Viko as a tracker and learning tool.

---

## 5. Owner decisions needed
1. Accept the correction (no proven edge) and the simpler plan above, in place of round 1's four sleeves.
2. Approve Step 0 (app guard rails) and Step 1 (lab honesty fixes) as the next Claude Code jobs. These replace the earlier "truth checks" brief, two of whose checks are already answered.
3. Decide outside the app how much money goes to T-bills/bonds vs trading, ideally after speaking to a Kenyan tax adviser about CFD/forex gains.
