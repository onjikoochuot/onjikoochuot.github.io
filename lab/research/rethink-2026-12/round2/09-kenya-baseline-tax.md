# Topic 09: Kenya "do nothing" baseline, tax on trading gains, and cheap US access

Research only. No repo files touched. Date of research: 14 December 2026.
Computations are in `/home/claude/research3/calc/baseline.py` and `/home/claude/research3/calc/costs.py` (run with `python3 -I`).

Status key: VERIFIED = read from the named source on the stated date. VERIFIED-SEC = read from a secondary source that reproduces an official figure. UNVERIFIED = not confirmed.

Blocked: the CBK auction PDFs (centralbank.go.ke) returned client errors on every attempt. The T-bill figures below come from a secondary reproduction of the CBK 3 December 2026 auction. Treat them as VERIFIED-SEC until the CBK PDF can be read.

---

## (a) Round-1 check

| Round-1 claim | Status | Correction |
|---|---|---|
| 91/182/364-day T-bills at 8.75 / 8.86 / 9.04% (15 Oct 2026, Rio Times) | Right at the time, now stale | Latest auction (3 Dec 2026): 8.749 / 8.809 / 8.984%. |
| MMF average 9.3% after fees (15 Oct 2026) | Right at the time, now stale | 9.17% on 14 Dec 2026 across 27 funds (Serrari index). This is stated before the 15% withholding tax, so it is a gross figure. |
| "Any strategy that does not beat the 91-day bill after costs and tax is worse than parking cash" | Right in direction, but the hurdle was not taxed | The after-tax 91-day hurdle is about 7.4%, not 8.75%. |
| Synthesis section 3.1: cash earns "~8.75-9.3%" | Wrong | Those are pre-withholding yields. After 15% withholding the range is about 7.4-7.8%. |
| Treasury bond minimum "KSh 100,000 per some sources" | Wrong | The August 2026 reopening: KSh 50,000 minimum for non-competitive bids; KSh 2 million per CSD account per tenor for competitive bids. |
| Kenyan index funds are thin; CGT on gains "not modelled" | Partly right, now resolved | Gains on NSE-listed shares are not subject to the 2023 capital gains tax (see section (c)). |
| Infrastructure bond tax status | Missed in round 1 | Tax-free, with conditions (section (b)). |
| Kenyan app fees | Still mostly unverified | IBKR fees verified from its pricing page. EasyEquities fees are from a page written for South Africa. Hisa, Chaka, Ndovu fees still open. |
| Hisa "fractional model approved" | Right, with a caveat | The CMA gave a no-objection to fractional US and Kenyan stock trading (2021 article). Its current US broker is named differently in two sources (see section (d)). |

Also missed in round 1: the Finance Act 2025 removed the carry-forward of capital losses; the digital asset tax was repealed; the Finance Act 2026 moved the individual filing deadline to four months after year-end from 1 January 2027; and the Kenyan inflation rate has risen to 7.6%, which changes every real-return comparison.

---

## (b) Verified figures

### b1. Cash and bond yields (as at 14 December 2026)

| Instrument | Gross yield | Tax | Net yield | Source and status |
|---|---|---|---|---|
| 91-day T-bill, 3 Dec 2026 auction | 8.7493% | 15% WHT (interest, see b4) | 7.44% | Businessradar reproduction of CBK results, retrieved 13 Dec 2026. VERIFIED-SEC. Accepted KSh 39,945m against KSh 8,000m offered. |
| 182-day T-bill, same auction | 8.8090% | 15% | 7.49% | VERIFIED-SEC (same source). |
| 364-day T-bill, same auction | 8.9841% | 15% | 7.64% | VERIFIED-SEC (same source). |
| MMF average index, 14 Dec 2026 (27 funds) | 9.17% | 15% (per the index page) | 7.79% | Serrari KES MMF Average Index, retrieved 14 Dec 2026. VERIFIED-SEC. The page says yields are "before Kenya's 15% withholding tax." |
| USD MMF average index, 14 Dec 2026 (13 funds) | 5.34% | not stated | n/a | Same Serrari page. VERIFIED-SEC. |
| Infrastructure bond IFB1/2019/016 (matures 8 Oct 2035) | 11.750% coupon | none (see b4) | 11.75% | Serrari page on the August 2026 reopening, retrieved 14 Dec 2026. VERIFIED-SEC. |
| Infrastructure bond IFB1/2021/018 (matures 21 Mar 2039) | 12.667% coupon | none | 12.67% | Same. VERIFIED-SEC. |
| Infrastructure bond IFB1/2021/021 (matures 18 Aug 2042) | 12.737% coupon | none | 12.74% | Same. VERIFIED-SEC. |

Coupon yields are the same as yield to maturity only if the bond is bought at par on the primary market. Secondary prices will differ (see b5).

### b2. Inflation and currency

- Kenyan headline inflation was 7.6% in November 2026, up from 7.3% in October. Food rose 10.8% and transport 16.9% over twelve months. Source: KNBS via Capital FM, dated 30 November 2026. VERIFIED.
- The CBK Monetary Policy Committee kept the Central Bank Rate at 8.75% on 9 December 2026. Core inflation was 4.6% and non-core 15.5% in November. The committee said inflation is expected to return to the target range "in the near term," without a numeric forecast. Source: CBK MPC press release, 9 Dec 2026. VERIFIED.
- Shilling: CBK closing rate 129.16 KES per USD on 11 December 2025 (weekly bulletin, Dec 2025) and 130.16 on 3 December 2026 (weekly bulletin, 4 Dec 2026). That is a depreciation of the shilling of 0.77% over twelve months. VERIFIED (both CBK bulletins). Note that the CBK bulletin of 20 November 2026 gave 129.99, so the level moved to about 130 in late November and has stayed there.
- The CBK governor attributed the move to the US dollar index rising by almost 7%, and said the shilling had lost less than other currencies. Source: Kenyans.co.ke, retrieved 14 Dec 2026. VERIFIED-SEC.
- Five-year and longer KES/USD history was not retrieved. The 0.77% figure is one year only.

### b3. Real after-tax returns (computed in baseline.py)

Deflator: 7.6% headline. Real net = (1 + net) / (1.076) - 1.

| Instrument | Net yield | Real net yield |
|---|---|---|
| 91-day T-bill | 7.44% | -0.15% |
| 182-day T-bill | 7.49% | -0.10% |
| 364-day T-bill | 7.64% | +0.03% |
| MMF average | 7.79% | +0.18% |
| Infrastructure bond 2035 | 11.75% | +3.86% |
| Infrastructure bond 2039 | 12.67% | +4.71% |
| Infrastructure bond 2042 | 12.74% | +4.77% |

Short-dated cash in Kenya is roughly flat in real terms after tax. Only the tax-free long bonds clear inflation by a wide margin.

### b4. Tax treatment of interest

- Resident withholding tax on qualifying interest is 15%, and it is a final tax. Source: EY summary of the Finance Act 2025, Kenya (taxnews.ey.com/news/2025-1498), retrieved 14 Dec 2026. VERIFIED-SEC. The same article says the rate did not change.
- KRA's withholding-tax FAQ lists 15% on bank interest, 10% on Housing Bonds, 15% on two-year government bearer bond interest, and 25% on other bearer bond interest. Source: KRA FAQ, retrieved 14 Dec 2026 (stored copy, date unknown). VERIFIED.
- Whether 364-day or 91-day T-bill interest paid to an individual is treated as "qualifying interest" was not confirmed from KRA text. Business Daily (5 December 2024) says "other papers attract withholding tax" while infrastructure bonds stay tax-free. The 15% assumption for T-bills is therefore reasonable but UNVERIFIED against the Income Tax Act text. The Income Tax Act 2026 PDF on KRA's site was read to section 14 only.
- Infrastructure bonds: Business Daily (5 Dec 2024) reports that Parliament dropped a proposed 5% withholding tax on them and that they stay tax-free. VERIFIED (secondary, by date). A Kenya Wall Street article (19 Dec 2025 statement) says qualifying green and infrastructure bonds are free of "the usual income or withholding taxes," but only if they are listed, meet minimum maturity thresholds and fund approved assets. Serrari's August 2026 page says "Withholding tax: Not applicable." Conclusion: tax-free at the coupon level for qualifying Treasury infrastructure bonds. The statute section was not reached.
- The Income Tax Act definition section defines "infrastructure bond" as a Government bond for a strategic public infrastructure facility, and it lists section 14 "Interest on Government loans, etc., exempt from tax." The statute text of section 14 was not reached. VERIFIED (definition); statute wording UNVERIFIED.

### b5. Duration risk on the 2042 bond (computed)

- Settlement 14 Dec 2026, maturity 18 Aug 2042, 15.68 years, semi-annual coupons, priced at par.
- A 1 percentage point rise in yield cuts the price by about 6.4%. A 1 point fall lifts it by about 7.1%.
- A tax-free 12.7% coupon held to maturity is not a 12.7% return if the owner must sell early.

### b6. Hurdle a USD strategy must clear (computed)

Formula: a USD strategy must return r such that (1 + r)(1 + f) >= 1 + b, where b is the bond coupon and f is the percentage move in KES per USD (positive means the shilling weakens, which helps a USD holder).

| Hurdle (KES, tax-free) | f = -2% (shilling strengthens) | f = 0% | f = +0.77% (last 12 months) | f = +3% | f = +5% |
|---|---|---|---|---|---|
| Bond 2035, 11.75% | 14.03% | 11.75% | 10.89% | 8.50% | 6.43% |
| Bond 2042, 12.737% | 15.04% | 12.74% | 11.87% | 9.45% | 7.37% |
| 91-day T-bill, net 7.44% | 9.63% | 7.44% | 6.61% | 4.31% | 2.32% |

Tax on the trading gains raises the pre-tax hurdle further. Using a simple model where tax applies to the gain at rate t:

- At f = 0.77% and t = 0 the strategy must make 11.87% a year in USD before costs.
- At t = 15%, it must make 13.97%.
- At t = 30%, it must make 16.96%.

Costs come on top. The USD cash yield of 5.34% is 6.5 percentage points below the 11.87% hurdle at the current drift. In other words, the bond is a high bar. Any strategy must earn its excess after costs and tax, and it must do so in USD terms.

Caveat: this is a single-period comparison. A strategy's annual return is not known from the lab yet. The +0.23R per trade figure cannot be converted to an annual return without trade frequency and the risk per trade, and that conversion has not been done.

### b7. Broker costs for a small ETF trade (computed)

Inputs: IBKR Pro fixed pricing of USD 0.005 per share, minimum USD 1, maximum 1% of trade. FX conversion of 0.2 bp with a USD 2 minimum (BrokerChooser, 6 Dec 2026, secondary). Illustrative price USD 100 a share. One conversion each way, KES to USD and back.

| Trade size (USD) | Round trip (USD) | % of trade |
|---|---|---|
| 200 | 6.00 | 3.00% |
| 500 | 6.00 | 1.20% |
| 1,000 | 6.00 | 0.60% |
| 2,000 | 6.00 | 0.30% |
| 5,000 | 6.00 | 0.12% |

The USD 2 FX minimum and the USD 1 commission minimum dominate for accounts under about USD 2,000. Sizing trades above USD 1,000 cuts the cost drag by more than half.

---

## Tax and legal position for a Kenyan resident

### c1. Capital gains tax (CGT)

- The rate is 15% of the net gain, and it is a final tax. Covered assets: Kenyan immovable property acquired on or after 1 January 2015 and shares in entities that derive over 20% of their value from Kenyan property, effective 1 July 2023. Source: KRA capital gains tax FAQ (8 Nov 2023). VERIFIED.
- The 2023 CGT does not reach NSE-listed shares, derivatives, or ordinary foreign stocks or ETFs held by a resident. The KRA FAQ does not address listed securities directly. A 2015 news report says the Finance Bill 2015 abolished the 5% CGT on NSE securities (the East African, 26 Sept 2015). VERIFIED-SEC for the 2015 abolition. Current treatment of NSE shares rests on the absence of any listed-share provision in the 2023 CGT scope.
- The Finance Act 2025 repealed the carry-forward of capital losses (EY, 16 July 2025). VERIFIED-SEC. This matters for any CGT-taxable asset, not for NSE shares.
- The Finance Act 2026 measure on CGT covers non-resident share transfers. The page did not show a resident-individual change. VERIFIED-SEC (EY summary, retrieved 13 Dec 2026).

### c2. Tax on trading gains from forex, CFDs and derivatives

- The Income Tax Act (as at 1 July 2026, KRA PDF) charges gains from financial derivatives, excluding derivatives traded on the NSE. Source: KRA Income Tax Act 2026 PDF, section 3(2)(i). VERIFIED. This is the provision that appears to reach OTC forex and CFD gains. Whether it applies to a resident individual's gains on an offshore broker has not been confirmed in the statute text.
- The Income Tax (Financial Derivatives) Regulations 2023 were quashed by the High Court on 11 October 2024. The court held they were ultra vires because they imposed withholding on residents based on losses. Source: EY, 25 Oct 2024. VERIFIED-SEC. The ruling is a withholding point, not a rule that derivative gains are untaxed. It removes the specific mechanism; the general charge in section 3(2)(i) stays.
- Trading income is taxable and must be reported. Source: The Star explainer, 10 Feb 2026. VERIFIED-SEC (general, no rate). The article gives no rate and no reference to forex specifically.
- Individual income tax bands (Finance Act 2023, effective 1 July 2023), per KRA's PAYE brochure: 10% on the first KES 24,000 a month; 25% on the next KES 8,333; 30% on the next KES 467,667; 32.5% on the next KES 300,000; 35% above KES 800,000. VERIFIED (KRA PAYE brochure 2026/27, retrieved 13 Dec 2026). A trader whose gains are assessed as ordinary income would pay the marginal band on them.
- Whether trading gains are assessed as business income or as ordinary income, and whether losses offset other income, is UNVERIFIED.

### c3. Licensing and legal access for forex and CFDs

- CMA licensed nine non-dealing online forex brokers and two money managers, named in a September 2023 notice. The list may be stale. Source: Sharp Daily and CMA press release on the 2023 guidelines. VERIFIED-SEC (date 21 Sept 2023).
- CMA guidelines of 2023 target contracts for difference and aim at clearer disclosure of CFD and leverage risk. No leverage cap in the source. VERIFIED-SEC.
- CMA notice dated 11 September 2026 names 15 unlicensed platforms. JustMarkets, a forex and CFD broker licensed abroad, is among them, according to Tech-ish (17 Sept 2026). VERIFIED-SEC. The notice itself was not read.
- A CMA warning in 2020 told unlicensed online forex operators to stop onboarding Kenyan clients. VERIFIED-SEC (9 Apr 2020).
- Whether a Kenyan resident may open an account with a foreign licensed forex broker (not licensed in Kenya) is UNVERIFIED. The CMA's stance on residents using offshore brokers was not found in primary text.

### c4. Crypto

- The Virtual Asset Service Providers Act 2025 commenced on 21 October 2025. Existing providers had one year to get licensed, so the deadline passed in October 2026. Source: EY, 18 Nov 2025. VERIFIED-SEC.
- The 3% digital asset tax on transfer value was repealed by the Finance Act 2025. It was replaced by a 10% excise duty on fees and commissions charged by licensed platforms. Sources: EY, 16 July 2025, and The Star, 3 Nov 2025. VERIFIED-SEC. The effective date of the repeal was not confirmed.
- Income tax or CGT still applies to individual crypto gains depending on whether the asset is held, traded or received for services. No rate given. UNVERIFIED.
- Crypto exchanges sold to Kenyans via M-Pesa (for example, Bitget) were named in a Citizen article (25 Sept 2025) with a Ksh 500 minimum. Regulation not confirmed. Treat as a risk, not a route.

### c5. US stocks and ETFs through foreign brokers

- US dividends paid to a non-US investor carry 30% withholding unless a treaty reduces it, and a W-8BEN form is needed. Source: Techweez (26 Nov 2026). VERIFIED-SEC for the general rule. Whether a US-Kenya treaty applies was not confirmed (UNVERIFIED; treaty status not searched).
- Kenya taxes residents on income from its sources, and the article defers to KRA on foreign income. UNVERIFIED.

### c6. Other CMA-licensed routes

- CMA licensed two intermediary service platform providers on 26 May 2026: Moneto Ventures (Chumz) and Pesa Bridge. Their role is access to collective investment schemes. Source: CMA press release, 26 May 2026. VERIFIED.
- Ndovu's Kibaba Multi-Asset Special Fund: minimum KES 250,000 or USD 2,500. Assets include global equities, ETFs, fixed income and commodities. Ndovu is described as a CMA-licensed fund manager. Fees not disclosed. Source: TechCabal, 17 Mar 2026. VERIFIED-SEC for the minimum and the licence; fees UNVERIFIED.

---

## (c) Concrete ideas

**Idea 1. Net-of-tax cash hurdle in every scoreboard.**
- What: use the 91-day net yield (7.44%) and MMF net (7.79%) as the cash benchmark, not the gross 8.75-9.3%.
- Benefit: removes an overstatement of about 1.3 to 1.5 points a year from the hurdle.
- Risk: the 15% withholding assumption on T-bills is not confirmed from the statute.
- Test: confirm withholding with KRA's statute text or a T-bill statement from a bank; then update the benchmark. No lab backtest needed for the definition.

**Idea 2. The infrastructure bond as the high bar, not the floor.**
- What: show the owner the 11.75-12.74% tax-free coupon as the bar a strategy must clear in KES, with the USD hurdle table from b6.
- Benefit: the honest comparison. Most strategies, and the wave rule, will not clear it.
- Risk: the bond has 15-16 years to maturity, so price moves about 6-7% on a 1 point yield move (b5). It is not a cash equivalent.
- Test: in the lab, compute the KES return of a simulated USD sleeve from CBK rates over the 70/30 split and compare with the bond coupon held to maturity and marked to market.

**Idea 3. Tiered order sizing to cut fixed broker costs.**
- What: set a minimum trade size (for example USD 1,000) for US ETF orders from Kenya, so that the round-trip cost stays under about 0.6%.
- Benefit: at USD 200 the fixed costs are 3% a round trip, which would swamp a 0.23R edge. At USD 1,000 they are 0.6%.
- Risk: fewer trades; bigger single positions.
- Test: rerun the 975-trade set with a fixed USD cost per trade, adding IBKR-style minimums, on both halves. Keep the size rule only if the net edge holds.

**Idea 4. Separate tax ledger per trade type.**
- What: record gains by instrument (NSE, US ETF, forex/CFD, crypto) and by holding period, so the owner can see the after-tax figure at the marginal band.
- Benefit: the 2025 and 2026 changes (loss carry-forward removed, filing deadline moved, DAT replaced) make a clean ledger more valuable.
- Risk: a KRA assessment may treat trading gains differently from the simple model.
- Test: no backtest. Confirm with a Kenyan tax adviser how section 3(2)(i) applies to a resident's offshore CFD gains before any real trading.

**Idea 5. Route selection by regulator, not by app.**
- What: rank routes by CMA status first: CMA-licensed fund platforms (Chumz, Pesa Bridge, Ndovu) for funds; IBKR for US ETFs if Kenya is confirmed on IBKR's country list; avoid unlicensed forex and crypto platforms named by the CMA.
- Benefit: avoids the CMA's named scam list (September 2026) and gives the owner a legal route that protects client money.
- Risk: fee data incomplete for Hisa, Ndovu, Chaka and EasyEquities Kenya.
- Test: obtain each platform's fee schedule in writing before the first deposit. Record it in the scoreboard as a cost line.

---

## (d) Open gaps

1. The CBK T-bill and bond result PDFs could not be read. Confirm the 3 Dec 2026 figures and the 7 Dec 2026 auction directly.
2. T-bill interest for individuals: confirm the 15% final-tax treatment in the Income Tax Act or a KRA ruling.
3. MMF withholding: the Serrari "before 15%" note is secondary. Confirm the MMF distribution treatment with a fund prospectus.
4. Infrastructure bond statute: read section 14 and the Finance Act wording for the exemption and its conditions.
5. Trading gains: how a resident individual's forex and CFD gains are assessed (business or ordinary income), and whether losses offset income. The Income Tax Act 2026 text beyond section 3(2)(i) was not reached.
6. Whether section 3(2)(i) reaches offshore broker gains of a resident.
7. CMA's stance on residents using foreign-licensed forex brokers. The 2023 list may be stale.
8. Fees: EasyEquities Kenya (the fee page is for South African accounts), Hisa (fees page not found), Ndovu, Chaka. IBKR Kenya eligibility is claimed by Techweez (26 Nov 2026) and not checked against IBKR's official country list.
9. Hisa's US clearing broker is named as DriveWealth in a 2021 article and as Alpaca Securities in a 26 Nov 2026 article. Confirm which is current.
10. The 2025/2026 KES/USD trend beyond twelve months. Only 11 Dec 2025 to 3 Dec 2026 was read.
11. US inflation and US T-bill yields, needed for a like-for-like USD benchmark.
12. US-Kenya income tax treaty status: not searched.
13. Secondary-market prices of the Treasury infrastructure bonds (the coupon-to-yield gap).
14. The EasyEquities fee table contradicts itself on FX conversion (0.5% + 2% in the table, 2% above mid in the text). Not reconciled.

---

## (e) Sources

Primary (Kenyan government and regulators)
1. KRA, Income Tax Act (Cap. 470), legislation as at 1 July 2026: https://www.kra.go.ke/images/publications/Income-Tax-Act-2026.pdf (read to s.2, s.3, partly s.14; retrieved 14 Dec 2026)
2. KRA, PAYE brochure 2026/27: https://www.kra.go.ke/images/publications/PAYE-Brochure-2026.pdf (retrieved 13 Dec 2026)
3. KRA, Capital Gains Tax FAQs, 8 Nov 2023: https://kra.go.ke/images/publications/Capital-Gains-Tax-FAQs_8112023.pdf
4. KRA, withholding tax FAQ: https://www.kra.go.ke/helping-tax-payers/faqs/more-about-withholding-tax (stored copy, date unknown)
5. CBK, Monetary Policy Committee press release, 9 Dec 2026: https://centralbank.go.ke/wp-content/uploads/comm_12749/MPC-Press-Release-Meeting-of-December-9-2026-1.pdf (retrieved 14 Dec 2026)
6. CBK, Weekly Bulletin, 20 Nov 2026: https://www.centralbank.go.ke/uploads/weekly_bulletin/72081958_Weekly%20CBK%20Bulletin%20November%2020%202026.pdf
7. CBK, Weekly Bulletin, 11 Dec 2025: https://www.centralbank.go.ke/uploads/weekly_bulletin/409916035_Weekly%20CBK%20Bulletin%20Dec%2011%202025.pdf
8. CBK, Weekly Bulletin, 4 Dec 2026: https://centralbank.go.ke/wp-content/uploads/documents/Weekly-CBK-Bulletin-4-December-2026-3.pdf
9. CBK, 91-day T-bill results, 7 Dec 2026 (listed; PDF not readable): https://www.centralbank.go.ke/uploads/91_day_historical_treasury_bill_results/949987500_RESULTS%202711-091%202685-182%202641-364%20DATED%2007-12-2026.pdf
10. CMA, licence of two intermediary service platform providers, 26 May 2026: https://www.cma.or.ke/?p=6075
11. The Star, CMA directs forex brokers to increase disclosures (21 Sept 2023; listed in search results, not fetched): https://www.the-star.co.ke/business/2023-09-21-cma-directs-forex-brokers-to-increase-disclosures

Secondary (reproducing official or market data)
12. Businessradar, T-bill results, 3 Dec 2026 auction: https://businessradar.co.ke/t-bill-results-december-3-2026/
13. Serrari, KES MMF Average Index (14 Dec 2026) and USD MMF Average Index: https://serrarigroup.com/ke/indexes/mmf-average
14. Serrari, CBK infrastructure bond reopening, Aug 2026: https://serrarigroup.com/cbk-opens-ksh150bn-tax-free-infrastructure-bond-sale/
15. Capital FM, KNBS inflation for November 2026 (30 Nov 2026): https://capitalfm.africa/higher-food-electricity-and-transport-prices-push-inflation-to-7-6pc-in-november/
16. Kenyans.co.ke, governor on the shilling (Dec 2026): https://kenyans.co.ke/news/130182-cbk-governor-explains-why-kenyan-shilling-has-weakened-against-us-dollar
17. EY, Kenya enacts Finance Act 2025 (16 July 2025): https://taxnews.ey.com/news/2025-1498-kenya-enacts-finance-act-2025
18. EY, Kenya enacts Finance Act 2026: https://www.ey.com/en_gl/technical/tax-alerts/kenya-enacts-finance-act-2026
19. EY, High Court quashes Income Tax (Financial Derivatives) Regulations 2023 (25 Oct 2024): https://www.ey.com/en_gl/technical/tax-alerts/kenya-high-court-declares-income-tax-financial-derivatives-regulations-2023-unconstitutional
20. EY, Kenya enacts Virtual Asset Service Providers Act 2025 (18 Nov 2025): https://taxnews.ey.com/news/2025-2314-kenya-enacts-virtual-asset-service-providers-act-2025-a-new-regulatory-era
21. The Star, crypto tax rules shift to platform fees (3 Nov 2025): https://www.the-star.co.ke/business/2025-11-03-kenyas-new-crypto-tax-rules-shift-focus-from-transactions-to-platform-fees
22. The Star, Finance Act 2025 explainer (10 Feb 2026): https://www.the-star.co.ke/news/2026-02-10-explainer-why-finance-act-2025-tax-rules-are-a-wake-up-call
23. Business Daily, MPs reject bid to tax infrastructure bonds (5 Dec 2024): https://www.businessdailyafrica.com/bd/markets/capital-markets/mps-reject-bid-to-tax-infrastructure-bonds-4847526
24. Business Daily, Talanta stadium bond (updated 4 June 2026): https://www.businessdailyafrica.com/bd/markets/capital-markets/talanta-stadium-bond-investors-earn-interest-tax-free-5120288
25. Kenyan Wall Street, green and infrastructure bonds tax treatment (19 Dec 2025 statement): https://kenyanwallstreet.com/why-green-investments-in-kenya-are-largely-tax-free-what-safaricoms-new-bond-illustrates
26. The East African, CGT abolished on NSE securities (Finance Bill 2015): https://www.theeastafrican.co.ke/tea/business/kenya-does-about-turn-abolishes-capital-gains-tax--1340854
27. Tech-ish, CMA names 15 unlicensed platforms (17 Sept 2026): https://tech-ish.com/2026/09/17/cma-names-15-investment-platforms-operating-in-kenya-without-a-licence/
28. Sharp Daily, CMA guidelines on online forex (21 Sept 2023 date on page): https://thesharpdaily.com/cma-new-guidelines-online-forex-trading-kenya/
29. Financemagnates, CMA warns against unlicensed FX brokers (9 Apr 2020 article): https://www.financemagnates.com/forex/brokers/kenyas-cma-warns-against-using-unlicensed-fx-brokers/
30. Techweez, legal routes to US stocks (26 Nov 2026): https://techweez.com/2026/11/26/how-kenyans-can-legally-invest-in-nasdaq-and-buy-shares-in-americas-biggest-companies/
31. TechCabal, Ndovu Kibaba fund (17 Mar 2026): https://techcabal.com/2026/03/17/ndovu-targets-dollar-investors-with-new-fund/
32. Kenyan Wall Street, Hisa US stocks (launch article dated 6 Dec 2021): https://kenyanwallstreet.com/hisa-unveils-us-stock-market-investing-for-kenyans/
33. Citizen Digital, Bitget access (25 Sept 2025): https://citizen.digital/article/access-to-wall-street-in-nairobi-how-kenyans-are-now-trading-us-stocks-and-etfs-n370323
34. IBKR, commissions for US stocks (fixed pricing): https://www.interactivebrokers.com/en/pricing/commissions-stocks.php (retrieved 26 Oct 2026)
35. IBKR, individual accounts: https://www.interactivebrokers.com/en/accounts/individual.php (no Kenya statement found)
36. BrokerChooser, best ETF brokers in Kenya (updated 6 Dec 2026): https://brokerchooser.com/best-brokers/best-etf-brokers-in-kenya
37. BrokerChooser, EasyEquities fees (updated 1 Dec 2026; South Africa-oriented): https://brokerchooser.com/broker-reviews/easyequities-review/easyequities-fees
