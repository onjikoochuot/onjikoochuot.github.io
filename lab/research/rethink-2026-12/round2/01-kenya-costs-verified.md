# 01. Kenya retail trader costs: verified figures (round 2)

Run date 2026-12-14. Scope: CMA-licensed brokers, spreads, commission, swap, deposit fees, minimum lots, plus cost in R for a 1.5 x ATR(14) daily stop. Every figure is marked VERIFIED (read on an official page this run, with URL and date) or UNVERIFIED. Swap-in-R numbers are scenarios, computed in /home/claude/research3/swap_r.py.

## (a) Round 1 check

Right: the CMA register is the right place for licence checks. Pepperstone Markets Kenya is licence no. 128 (VERIFIED, Ts&Cs April 2026). Round 1 was right to treat Deriv synthetics as outside the lab, since their price paths come from a random process.

Wrong or weak: round 1 modelled spreads and ATR as assumptions (0.20 to 0.50 gold, ATR 40 for gold daily). Gold ATR is now measured (about 85 USD/oz daily, proxy below), so the 0.20R to 0.50R intraday warning is still valid but the daily spread numbers are now real. Round 1 noted a contradictory broker guide on whether Exness is licensed; the CMA register lists Exness KE Limited (No. 162), so the register is the better source. The HFM article it leaned on is sponsored and from 2023.

Missed: round 1 did not model the swap at all in a verified way, did not check the triple-swap day, and did not check whether a Kenyan retail client can buy US stocks or micro futures at all.

## (b) Verified figures table

| Item | Figure | Status | Source (date) |
|---|---|---|---|
| Gold XAUUSD spread, average | 0.22 price units; minimum 0.1 | VERIFIED (global Pepperstone entity, not Kenya entity) | Pepperstone Limited Cost and Charges PDF, "Date Updated June 2026", v7.0 |
| Gold commission, Razor | USD 3.50 per side (USD 7 round turn) per lot | VERIFIED same source | same |
| US30 spread | min 2, avg 2.5 points | VERIFIED same source | same |
| GER40 spread | min 0.9, avg 1.2 | VERIFIED same source | same |
| Crude oil spread | min 2.0, avg 2.4 (named "Spot Crude", 100 bbl; not WTI by name) | VERIFIED same source | same |
| EURUSD spread | Standard avg 1.1; Razor avg 0.1 plus USD 3.50 per side | VERIFIED same source | same |
| US stock CFD commission | USD 0.02 per side (US shares) | VERIFIED same source | same |
| Index and commodity CFD commission | 0 separate commission, cost is in spread | VERIFIED (Pepperstone spreads page, stored copy, prices from Dec 2025) | pepperstone.com/en-eu/trading/spreads-swaps-commissions |
| S&P 500, NAS100, UK100 spread | not published on any page read | UNVERIFIED gap | none |
| AAPL CFD spread | not published; share CFDs 0.07% to 0.20% per side | VERIFIED range, Apple figure absent | Pepperstone spreads page |
| Pepperstone swap, indices | ARR-based, 2.5% admin fee, divided by 360, on notional | VERIFIED formula, no per-night figures | Cost and Charges PDF June 2026 |
| Pepperstone swap, metals | 2.5% plus or minus ARR, divided by 3600 (page formula) | VERIFIED formula, internally inconsistent with the PDF (divisor 3600 on metals vs 360 on indices) | spreads page |
| Pepperstone triple-swap day | not stated | VERIFIED absent | PDF |
| Pepperstone deposit/withdrawal fees | none charged by Pepperstone (bank may charge) | VERIFIED | PDF |
| Pepperstone Kenya Ts&Cs | Pepperstone Markets Kenya Limited, CMA licence 128; swap is "benchmark plus or minus fixed overnight charge, published on the website"; no figures | VERIFIED, April 2026, v5 | PEP KENYA Ts&Cs PDF |
| Pepperstone Kenya minimum deposit | not stated | VERIFIED absent | Ts&Cs |
| Exness XAUUSD spread | empty table in cache; only claim: gold spread 42% below an industry average, week of 28 Jun to 3 Jul 2026 | VERIFIED as a self-reported claim, no absolute figure | exness.ke/commodities, © 2026 |
| Exness commission per lot | column present, values empty | VERIFIED absent | exness.ke/commodities |
| Exness triple-swap | "may apply once a week", day not named | VERIFIED vague | exness.ke/commodities |
| IBKR micro futures commission (MES, MNQ, MGC, MCL) | USD 0.25 per contract (up to 1,000 contracts/month); tiers fall to 0.10 above 20,000 | VERIFIED, official page, undated | investors.interactivebrokers.com/en/pricing/commissions-futures.php |
| IBKR exchange fee, MES and MNQ | USD 0.353 per contract (non-members) | VERIFIED, undated | investors.interactivebrokers.com/en/accounts/fees/CME.php |
| IBKR regulatory fee | USD 0.021 per contract, all products | VERIFIED, undated | same |
| IBKR exchange fee, MGC and MCL | not listed on the page read | UNVERIFIED gap | same |
| IBKR Kenya eligibility | Kenya listed as an accepted applicant country | VERIFIED, page stored 2026-10-27 | interactivebrokers.com/en/accounts/open-account-country-list.php |
| SPY gross expense ratio | 0.0945% per year | VERIFIED, "as of Dec 14 2026" | ssga.com SPY fund page |
| M-PESA send to M-PESA | 1-100 KES free; 101-500 KES 7; 501-1,000 KES 13 | VERIFIED, undated | safaricom.co.ke/personal/m-pesa/mpesa-charges |
| M-PESA agent withdrawal | below 50 KES not allowed; 50-100 KES 11; 101-500 KES 29; 501-1,000 KES 29 | VERIFIED, undated | same |
| M-PESA to bank | not listed | UNVERIFIED gap | same |
| Deriv swap calculator | triple swap on Wednesday; formula swap = lots x contract size x point size x swap rate x QTE/USD; no default rates | VERIFIED, undated | deriv.com/trading-calculators/swap-calculator |
| Exness, HFM, Scope, FXPesa M-PESA deposit fee and minimums | "zero" fee, minimums USD 5 to 100 | UNVERIFIED, sponsored article July 2023 (edited Sept 2025), internally inconsistent | kenyanwallstreet.com/forex-brokers-with-mpesa |
| HFM Kenya conditions | not readable (client_error) | UNVERIFIED gap | hfm.com/ke/trading-conditions |
| FXNX illustrative XAUUSD long swap | -32.50 points per 1 lot per night | UNVERIFIED hypothetical, not a broker quote | fxnx.com, 19 Aug 2026 |
| Gold ATR(14) daily (proxy) | GLD ATR 7.8790 on 2026-12-11 = 2.312% of 340.79; applied to XAU spot 3688.47 gives 85.28 USD/oz; stop 1.5x = 127.92 USD | VERIFIED inputs, proxy method (see below) | Alpha Vantage ATR and GLOBAL_QUOTE, 2026-12-11; GOLD_SILVER_SPOT 2026-12-14 10:16 |
| S&P 500 ATR(14) daily | SPY ATR 12.9580 on 2026-12-11, price 705.29; ATR 1.837%; stop 19.44 (SPY terms) | VERIFIED | Alpha Vantage ATR and GLOBAL_QUOTE, 2026-12-11 |
| AAPL ATR(14) daily | ATR 7.3465 on 2026-12-11, price 338.65; ATR 2.169%; stop 11.02 | VERIFIED | Alpha Vantage, 2026-12-11 |

Gold ATR caveat: Alpha Vantage gives no XAU OHLC here, so gold ATR is GLD's ATR% times XAU spot. GLD and spot are on different dates (11 Dec vs 14 Dec). Treat as approximate, about 2%.

## (c) Swap in R: CFD vs ETF vs micro futures

Method: per-night financing = price x annual rate / 360 (Pepperstone's indices convention). Charged nights: Mon-Fri nights are 1 each; Friday nights are 3 (weekend), giving 7 charged nights per 5 trading nights. Scenario rates of 5%, 8% and 12% a year are assumptions, not broker figures. Costs are per 1 unit of notional (one share or one oz).

| Instrument | Stop | Rate (scenario) | 5 nights | 20 nights | 40 nights |
|---|---|---|---|---|---|
| Gold CFD (stop 127.92 USD) | 127.92 | 5% | 0.028R | 0.112R | 0.224R |
| Gold CFD | 127.92 | 8% | 0.045R | 0.179R | 0.359R |
| Gold CFD | 127.92 | 12% | 0.067R | 0.269R | 0.538R |
| S&P 500 CFD (stop 19.44) | 19.44 | 5% | 0.035R | 0.141R | 0.282R |
| S&P 500 CFD | 19.44 | 8% | 0.056R | 0.226R | 0.452R |
| S&P 500 CFD | 19.44 | 12% | 0.085R | 0.339R | 0.677R |
| AAPL CFD (stop 11.02) | 11.02 | 5% | 0.030R | 0.120R | 0.239R |
| AAPL CFD | 11.02 | 8% | 0.048R | 0.191R | 0.382R |
| AAPL CFD | 11.02 | 12% | 0.072R | 0.287R | 0.574R |
| S&P 500 ETF (SPY, 0.0945% fee) | 19.44 | fee only | 0.0007R | 0.0027R | 0.0054R |

Reading: at 8% a year a 20-night gold hold costs about 0.18R, which is most of the +0.23R round 1 edge. Financing is the dominant cost for holds beyond about two weeks, not the spread. The gold round-trip cost is 0.22 spread plus 0.07 commission per oz (USD 7 per 100-oz lot), which is 0.29 USD per oz. Divided by the 127.92 USD stop, that is 0.0023R (computed). Commission and spread are negligible on a daily stop; the swap is not.

Micro futures roll cost: not computed. The IBKR fee table is verified, but no front-month and next-month price data was available in this run, so the roll basis cannot be measured. Micro futures carry the financing in the futures price, so the cost is in the basis, not a nightly charge. Stated as a gap.

Caveat on the rate scenarios: the Pepperstone PDF shows that indices financing is on notional and includes a 2.5% admin fee, so a real broker's rate could be above the 8% midpoint. The true Kenyan broker rates are UNVERIFIED.

## (d) Ideas for Viko

1. Swap-in-R gate on approvals. Before an approval, compute the projected financing over the planned hold in R using the broker's actual nightly rate, and flag setups above 0.10R for 20 nights. Benefit: removes the largest hidden cost on long holds. Risk: needs broker rates, which are not in this run. Lab test: add per-symbol overnight rates to the cost model, rerun the daily rule with and without the gate on the 70/30 split, 100+ trades per half, t >= 2, log in lab/research/README.md.

2. Cost model by broker, not by constant. Model the same approvals on IBKR micro futures (0.25 + 0.353 + 0.021 per contract), Pepperstone CFDs (spread plus USD 3.50 per side on Razor) and SPY (0.0945%). Benefit: tests whether a cheaper venue flips the net R sign. Lab test: costs-only rerun, same signals, per venue, time-split.

3. Hold-length cap as a cost control, not a rule change. Cap holds at a number of nights only if the lab shows net R falls with age. Benefit: bounds swap cost. Risk: changes the exit model, which the owner has just set (whole position out at T2 or trailing stop). Not recommended without a lab run.

4. Deposit batching. M-PESA send fees are small (7 to 13 KES per deposit transfer on the official band). Batch deposits to reduce the number of transfers. Benefit: small. Risk: none noted. Lab test: unnecessary; this is an operations note.

5. Use SPY or the broker ETF for the trend sleeve, CFD only where the broker has no ETF access. Benefit: removes financing for holds beyond a few nights; SPY fee drag is 0.0054R over 40 nights. Risk: Kenyan access to US-listed ETFs needs checking (IBKR lists Kenya as an accepted country, but account type and US-stock market data fees are unverified).

6. Null test on spreads and swaps. Re-run the approval rule with a flat 8% financing charge and a 0.25 spread to see the break-even edge. Benefit: a single number for how much edge is left after costs. Lab test: in the audit's double-cost run, which the owner already requires.

## (e) Open gaps

- Real broker overnight rates for gold, indices and AAPL at the Kenyan entities (Pepperstone Kenya, Exness KE, HFM Kenya, Scope, FXPesa). Pages were blocked or empty. Needs live MT5 specification data or a broker terms PDF.
- Triple-swap day for each broker other than Deriv (Wednesday) and Pepperstone (not stated).
- S&P 500, NAS100, UK100 and GER40 spreads on Pepperstone Kenya, plus Exness and HFM spreads for indices and oil.
- HFM Kenya trading conditions (blocked).
- FXPesa, Exness and HFM M-PESA fees and limits from a primary source (only the 2023 sponsored article).
- MGC and MCL exchange fee on IBKR, and MES/MNQ fee effective dates.
- Micro futures roll cost from front and next-month prices.
- Whether a Kenyan retail client can open an IBKR account for US stock or micro futures trading, and the account and data fees. The country list shows Kenya as accepted, but no fee schedule was read.
- Whether Pepperstone's global PDF applies to the Kenya entity. The Kenya Ts&Cs point to a published benchmark rate, not a fixed figure.

## (f) Sources

- Pepperstone Limited Cost and Charges, June 2026: https://eu-assets.contentstack.com/v3/assets/bltaec35894448c7261/bltb3f65365f20ef593/6a1ebf2ab3c954c1e626efea/Pepperstone_Limited_Cost_and_Charges_-_June_2026.pdf
- Pepperstone spreads, swaps and commissions (en-eu): https://pepperstone.com/en-eu/trading/spreads-swaps-commissions/
- Pepperstone Markets Kenya Ts&Cs, April 2026: https://eu-assets.contentstack.com/v3/assets/bltaec35894448c7261/blt93b51003a35b4a3a/PEP_KENYA_Ts&Cs.pdf
- Exness Kenya commodities: https://www.exness.ke/commodities
- Interactive Brokers futures commissions: https://investors.interactivebrokers.com/en/pricing/commissions-futures.php
- Interactive Brokers CME exchange fees: https://investors.interactivebrokers.com/en/accounts/fees/CME.php
- Interactive Brokers accepted countries: https://www.interactivebrokers.com/en/accounts/open-account-country-list.php
- SSGA SPY fund page (as of Dec 14 2026): https://www.ssga.com/us/en/intermediary/etfs/state-street-spdr-sp-500-etf-trust-spy
- Safaricom M-PESA charges: https://www.safaricom.co.ke/personal/m-pesa/mpesa-charges
- Deriv swap calculator: https://deriv.com/trading-calculators/swap-calculator
- Kenyan Wall Street M-PESA broker table (sponsored, 2023): https://kenyanwallstreet.com/forex-brokers-with-mpesa
- FXNX XAUUSD swap guide (19 Aug 2026): https://fxnx.com/en/blog/xauusd-swap-rates-table-nightly-long-short-cost-per-lot
- Alpha Vantage ATR, GLOBAL_QUOTE, GOLD_SILVER_SPOT (2026-12-11 to 2026-12-14), via the connector.

Blocked this run (client_error): exness.com/swap-free, exness.com/trading-conditions, pepperstone.com/en-ke/pricing, hfm.com/ke/trading-conditions, tradingbeasts.com/hfm-m-pesa.
