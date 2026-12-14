# Can the owner trade forex/gold and withdraw profit daily or weekly? (research round 3, 2026-12-14)

Seven researchers covered: the profitable minority (1), YouTube traders with verified records (2), skill vs luck and a step-up ladder (3), whether traders learn (4), short-term FX/gold at the cheapest costs (5), money management (6), and the practical setup in Kenya (7, returned as a message and summarised below). Simulation numbers depend on assumed edges and are marked as such in the files. Research only; nothing has been built.

## 1. The honest answer on frequent withdrawals
- **No verified group of retail traders profits every day or week.**
  - Even Taiwan's top 500 day traders, the best group studied, had about 58% positive days and 68% positive weeks (in-sample model estimate, report 1).
  - Finfluencers' average skill is about zero, and "verified" Myfxbook badges confirm the data source, not profitability (2).
  - About 7% of prop-challenge traders ever receive a payout (1, 3).
- **Profit *above the account's previous high*, which is what you can actually withdraw, is rarer still.** For a trader with a genuine small edge (+0.1R per trade):
  - withdrawable profit on about **14% of days, 23% of weeks and 49% of months** (3);
  - at +0.2R, about 49% of weeks.

  Daily or hourly withdrawal will usually find nothing to take.
- **Withdrawing every profitable day kills small accounts.** In simulation, $100–500 accounts with an edge of +0.1R or less survived only 0–10% of the time. Weekly or monthly sweeps above the previous high kept about 100% alive and paid out most of the profit (6).
- **Realistic size, if the owner has a real +0.1R edge:** a $500 account at 0.5% risk and 2 trades a day pays out about **$2.70 a week**; $200 at 1% about $2.10 a week (6). With no edge (the most likely case per the base rates), about zero, with a slow drift down.
- **Speed of money in Kenya (7):**
  - Pepperstone Markets Kenya (CMA 128) withdraws to M-Pesa for free in up to 1 business day.
  - Exness claims "minutes", but only on an older blog page.
  - Money-market funds pay out in 1–2 working days. None verified same-day.
  - M-Pesa limits (KSh 250k per transaction, 500k per day) don't bind at this account size.

## 2. Can the owner become one of the few?
- **Base rates:**
  - 29% of Australian CFD clients profited in FY24, 68% lost, and 67% of new clients quit within a year.
  - In Brazil, the share profitable fell from 15.5% (2–50 days traded) to 3% (300+ days).
  - Past FX returns don't predict future returns (1).
- **Learning (4):** traders mostly don't improve; the losers quit. Discipline skills (sizing, stops, following a plan) are trainable. Short-term directional skill in FX/gold probably isn't, because feedback is too noisy. Simulator users who move to real accounts trade more and do worse.
- **Telling skill from luck (3):**
  - a +0.1R trader needs about 600–900 trades (2–3 years at 5 a week) to show t ≥ 2;
  - a +0.2R trader needs about 180–270;
  - after 100 trades, a zero-edge trader still looks "proven" about 2.5% of the time.

## 3. Costs: a correction and a non-correction (5)
- **Forex:** Viko's cost model was about 4× too harsh. It charges about 4.4 pips per EURUSD round trip against 0.8–1.4 pips at raw-spread accounts (Pepperstone Razor, IC Raw: $7 per lot round trip plus about 0.1 pip). FX short-term ideas deserve a retest at fair costs. It's unclear which cost model the old FX day-trading rules used.
- **Gold:** the day-trading lab's costs were about right (it used measured spreads). Cutting them 35–50% lifts the best variants to only +0.03–0.05R (t < 2). The gold verdict stands.
- **The only strongly evidenced short-term FX effect** is reversal around the London 4pm fix (Krohn et al., J. Finance 2024): about 2.5 bp gross against about 1 bp ECN cost, weaker since 2014.
- **Practice setups with exact rules** are in report 5: EURUSD London-fix reversion; gold London/NY-overlap breakout; EURUSD local-hours drift.

## 4. The design (combining reports 3, 4, 6, 7)

**Practice account ("Trading account" in Viko)**
- Demo first, then live at Pepperstone Kenya (Razor or Standard, $10 minimum). Get negative balance protection confirmed in writing first.
- Core money in a licensed money-market fund (~7.8% net). Check each firm at licensees.cma.or.ke. In Sept 2026 the CMA named 15 unlicensed firms, and fake look-alike apps are common.

**Instruments and size (6)**
- Start with **EURUSD on 1-hour charts**. A 0.01-lot trade risks about $1.09 with a 1×ATR stop, so it fits $110–220 at 0.5–1% risk.
- **Gold only once the balance supports it:** the minimum 1 oz trade on a 1-hour stop needs about $1,400 for 1% risk.
- Skip any trade where the minimum lot exceeds the risk budget. Cap effective leverage at 10×.

**Rules, enforced by the app, not just reminded**
- Risk 0.25% per trade for the first 100 trades, then 0.5%.
- At most 2 trades a day, and 1 open trade below $1,000.
- Daily stop at −2% (soft stop after 2 losses); weekly stop at −4%.
- Pause at −10% from the account's high; stop at −20%.
- 30-minute news blackout; flat before the weekend.
- Loosening any limit takes 24 hours; tightening is instant.
- No daily money targets (4: income targeting drives over-trading).

**Withdrawals**
- Sweep weekly, only the realised profit above the previous high, and with the owner's confirmation. Never sweep daily.
- The app shows "withdrawable this week: $X" (often $0) and keeps a ledger of each withdrawal's fee and arrival time.

**Step-up ladder ("ladder A", 3)**
- Five levels, $100 → $500.
- Promotion needs 100+ trades at the level, net ≥ +8R, drawdown under 15R, and a t-stat gate rising from 2.0 to 2.75.
- Demotion at −10R or a 15R drawdown. Paper-only after two demotions at the $100 floor.
- In simulation it wrongly promotes a losing trader less than 1% of the time; a real +0.1R trader reaches level 1 within 2 years 63% of the time (median about 44 weeks).

**Learning support (4)**
- A short pre-trade form (setup, reason, stop, target).
- Process-vs-outcome grading.
- Weekly review comparing against a random-entry baseline.
- Plain "evidence says stop" messages when the record says so.

## 5. Bottom line
Daily or hourly withdrawals from trading aren't realistic for anyone the research could verify. If the owner turns out to have a real small edge, a weekly sweep would usually pay something like **$2–3 a week on $200–500**, and nothing in about half the weeks. The ladder makes sure only proven profit grows the account. The core money-market fund is the only part that pays reliably: about 0.15% of the balance a week, withdrawable in 1–2 days.
