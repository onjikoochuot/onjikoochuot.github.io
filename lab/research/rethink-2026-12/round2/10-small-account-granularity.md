# 10 - Small-account granularity: can $500-$10k hold a vol-targeted multi-market portfolio?

Research only, 14 Dec 2026. Script: /home/claude/research3/py/gran.py (all numbers below come from it). Honest limit up front: nearly every broker spec page (HFM, Exness, Pepperstone) refused to load or returned empty tables, so most lot and contract sizes are UNVERIFIED from memory or third-party pages. Prices and volatilities are ASSUMED round figures for Dec 2026 (gold 4,200; S&P 6,800; NDX 24,000; oil 60; EURUSD 1.17), also UNVERIFIED. The conclusions are driven by orders of magnitude, so they survive moderate errors, but the app must read real specs from MT5 (SYMBOL_VOLUME_MIN, VOLUME_STEP, TRADE_CONTRACT_SIZE) before using any of it.

## (a) What round 1 missed

Round 1 recommended a diversified Carver-style portfolio (8, 07) and mentioned minimum lots as a side warning (00, 07). It never asked the arithmetic question: with equal weights across N markets and an account of A, the ideal risk per market is only A x sigma x IDM / N. At A = $5,000, sigma = 15%, N = 10, IDM about 1.56 (my assumption), that is about $117 of annual volatility per market, roughly $7 of 1-sigma daily move. One 0.01 lot of gold is already about $756 of annual volatility. So the minimum lot on a single market can exceed the whole risk budget of that market several times over, and the diversified portfolio silently becomes "a few big minimum-size positions". Rounding is not a footnote; it decides which markets can be in the portfolio at all.

Also missed: micro futures are not a small-account solution (see below), and the account-size / risk-target link: a 10% target with $1,000 has an ideal per-market risk of about $15 a year at N = 10.

Definitions used: min risk = min notional x annual vol. Ratio r = min risk / ideal risk per market. r <= 1 means the minimum lot fits inside the budget; r <= 0.5 means the ideal is at least 2 lots, giving a mean rounding error of about 13%.

## (b) Specs and computed tables

### Specs (VERIFIED = read from a fetched page this session)
| Item | Value | Status |
|---|---|---|
| Micro E-mini S&P 500 | $5 x index, tick 0.25 | VERIFIED (CME contract specs page) |
| Micro E-mini Nasdaq-100 | $2 x index | VERIFIED (CME) |
| Micro Gold | 1/10 of the 100 oz contract (so 10 oz); no margin figure shown | PARTLY VERIFIED (1/10 verified, 10 oz is arithmetic) |
| XAUUSD CFD | 1 lot = 100 oz; $1 move = $100/lot; margin = lots x 100 x price / leverage, but gold margin "is set per instrument" by the broker | VERIFIED (fxnx.com third-party page, not a broker) |
| BlackBull (proxy for CFD brokers) | minimum 0.01 lot all account types; leverage up to 1:500 | VERIFIED (blackbull.com) |
| HFM, Exness, Pepperstone per-symbol min lot, step, contract size | pages failed or empty | UNVERIFIED. Typical MT5 values from memory: FX 100,000 units/lot, min 0.01, step 0.01; XAUUSD 100 oz; XAGUSD 5,000 oz; oil 1,000 bbl; indices vary (1 or 10 units per lot, min 0.01 to 1.0); stock CFDs often 1 share per lot, min 1 or 0.01 |
| Micro crude (MCL) 100 bbl, M6E 12,500 EUR | memory | UNVERIFIED |
| Fractional-share brokers, Binance/Bybit min notional (about $5-10) | memory | UNVERIFIED; access from Kenya also unverified |
| Carver minimum capital | his blog posts I could reach did not state a figure; a "Diversification and small account size" post title exists on qoppac but its text was not readable | UNVERIFIED |

### Table 1: minimum position's annual risk as % of account (the "granularity")
Read: 100% means one minimum lot alone carries a full account's worth of annual 1-sigma risk. A portfolio target is 10-20%, split across N markets.

| Instrument (min unit) | $500 | $1k | $2.5k | $5k | $10k |
|---|---|---|---|---|---|
| Gold CFD 0.01 lot (1 oz) | 151% | 76% | 30% | 15% | 7.6% |
| Silver CFD 0.01 lot (50 oz) | 165% | 83% | 33% | 17% | 8.2% |
| US500 CFD, if 0.01 x 1 unit (UNVERIFIED) | 2.0% | 1.0% | 0.4% | 0.2% | 0.1% |
| US500 CFD, if 0.1 x 1 unit | 20% | 10% | 4.1% | 2.0% | 1.0% |
| NAS100 CFD 0.1 x 1 | 96% | 48% | 19% | 9.6% | 4.8% |
| US30 CFD 0.1 x 1 | 132% | 66% | 26% | 13% | 6.6% |
| Oil CFD 0.01 lot (10 bbl) | 42% | 21% | 8.4% | 4.2% | 2.1% |
| EURUSD 0.01 lot | 16% | 8.2% | 3.3% | 1.6% | 0.8% |
| USDJPY / GBPUSD / AUDUSD 0.01 | 13-21% | 6.6-11% | 2.6-4.3% | 1.3-2.1% | 0.7-1.1% |
| Single-stock CFD, 1 share (AAPL ~$250 / NVDA ~$180) | 14-16% | 7-8% | 2.8-3.2% | 1.4-1.6% | 0.7-0.8% |
| Fractional share/ETF, $1 min | ~0% | ~0% | ~0% | ~0% | ~0% |
| BTC spot, $5 min | 0.6% | 0.3% | 0.1% | 0.1% | 0.0% |
| Micro S&P future | 1,020% | 510% | 204% | 102% | 51% |
| Micro Nasdaq future | 1,920% | 960% | 384% | 192% | 96% |
| Micro gold future | 1,512% | 756% | 302% | 151% | 76% |
| Micro crude future | 420% | 210% | 84% | 42% | 21% |
| Micro EURUSD future | 205% | 102% | 41% | 21% | 10% |

Micro futures fail everywhere in the range. Even a $10k account cannot hold one micro S&P contract inside a 15% volatility target (51% of the account in annual 1-sigma risk), before margin. Do not route Viko's small-account portfolio through futures. (Margin figures for futures were not obtained.)

### Table 2: how many equal-weight markets can this instrument be one of, with r <= 1 (sigma = 15%, IDM(N) assumed 1 + 0.12 (N-1)^0.7, capped at 2)
| Instrument | $500 | $1k | $2.5k | $5k | $10k |
|---|---|---|---|---|---|
| Gold CFD 0.01 | 0 | 0 | 0 | 0 | 2 |
| Silver CFD | 0 | 0 | 0 | 0 | 2 |
| NAS100 / US30 (0.1 unit) | 0 | 0 | 0 | 1 | 2-3 |
| Oil CFD | 0 | 0 | 2 | 4 | 11 |
| US500 (0.1 unit) | 0 | 1 | 4 | 12 | 29 |
| EURUSD | 0 | 2 | 6 | 16 | 36 |
| USDJPY | 0 | 1 | 5 | 14 | 33 |
| GBPUSD | 0 | 1 | 4 | 11 | 27 |
| AUDUSD | 1 | 2 | 8 | 22 | 40+ |
| Stock CFD 1 share | 0-1 | 2 | 6-7 | 16-21 | 37-40+ |
| Fractional ETF/stock, BTC spot | 40+ | 40+ | 40+ | 40+ | 40+ |
| Micro futures (all) | 0 | 0 | 0 | 0 | 0-1 |

Reading: gold is the problem market. At 1 oz the minimum, gold fits into a 10-market 15% portfolio only above about $32,000, and 0.5-ratio rounding quality needs about $65,000. Equity indices at 0.1-unit lots need $4k-$28k depending on the index. FX majors and single-stock CFDs need about $2.8k-$4.6k for N = 10 at 15%. Reported by account: gold-style assets are effectively excluded under $10k.

### Table 3: minimum account for N = 10 and N = 20 equal-weight markets (r <= 1, worst member sets the bar)
| Basket | Worst member min risk | A_min N=10 at 10 / 15 / 20% | A_min N=20 at 10 / 15 / 20% |
|---|---|---|---|
| CFD basket including gold or NAS/US30 | about $756/yr | $48.5k / $32k / $24k | $78k / $52k / $39k |
| Futures basket (micro) | about $9,600/yr | $616k / $411k / $308k | $988k / $659k / $494k |
| Spot/fractional/crypto only | about $3/yr | $176 / $117 / $88 | $283 / $188 / $141 |
| CFD basket WITHOUT gold, silver, NAS100, US30 (FX majors, oil if $5k+, US500 at 0.1, single stocks) | EUR/GBP/JPY about $85-$110 | about $6.9k / $4.6k / $3.4k (GBPUSD binds) | about $11k / $7.4k / $5.5k |

(Table 3 last row computed from the per-instrument A_min list: GBPUSD $4,585 and USDJPY $3,849 at N = 10 and 15%; oil needs $9k, US500 at 0.1 needs $4.4k. Oil is therefore out below about $9k.)

### Rounding error vs ideal size (uniform ideal sizes around k lots)
| Ideal size in min lots | 0.5 | 1 | 2 | 3 | 5 | 10 |
|---|---|---|---|---|---|---|
| Mean absolute error | skip or overshoot to 2x risk | 29% | 13% | 9% | 6% | 3% |

Rule of thumb for Viko: demand at least 2 lots of ideal size (r <= 0.5) before treating a market as tradeable; at r between 0.5 and 1 the position is noisy; above 1 it is a different strategy.

### Margin and leverage
At the ideal size, notional per position (N = 10, IDM 1.56) is small relative to the account: gold 0.09-0.17x of account, S&P 0.10-0.21x, EURUSD 0.22-0.45x, oil 0.04-0.09x, single stocks 0.06-0.11x, BTC 0.03-0.06x (sigma 10-20%). Ten positions sum to roughly 1-3x account in gross notional, which is trivial against 1:100-1:500 retail leverage and so margin is not the binding constraint; granularity is. Margin matters only when minimum lots force oversized positions (e.g. 1 oz gold = $4,200 notional on a $500 account is 8.4x, margin about $42 at 1:100, but a 1% gold move already costs 8% of the account). Leverage caps on Kenyan-regulated or offshore entities vary (UNVERIFIED); gold margin is broker-set per instrument (VERIFIED, fxnx). Cap Viko's gross notional at about 3-4x account regardless of the broker's 1:500, and force a "stop-out distance" check: stop-out level (commonly 20-50% margin level, UNVERIFIED) should be far from any stop.

## (c) Ideas

### Best instrument set per account size
- $500-$1k: fractional ETFs/stocks (if a Kenya-accessible broker exists; UNVERIFIED) or spot crypto (Binance/Bybit/Deriv), which are the only things that fit a 10%-target portfolio. Otherwise CFDs: AUDUSD, EURUSD, single-stock CFDs, US500 only if the broker offers 0.01-unit lots. Realistically N = 1-2 markets of the CFD kind. Do not run a portfolio; run one or two sleeves.
- $2.5k: 5-6 FX/stock CFDs plus US500; oil marginal (N <= 2); no gold, silver, NAS, US30.
- $5k: 10-14 markets from FX majors, US500, single stocks; oil up to 4 markets deep; gold and NAS/US30 still out at 15% (gold 0 markets, NAS 1).
- $10k: add oil (up to 11), gold and NAS/US30 only as one of 2-3 total markets or at a lower weight. A real 10-20 market portfolio including gold and indices needs about $24k-$78k of CFD capital.
- Micro futures: not for this range. CFDs plus fractional spot are the right tools.

### Idea 1: Per-market feasibility gate ("minimum account size per market" column)
- How: for each market compute r = (min lot x price x contract size x vol) / (A x sigma x IDM x weight). Tradeable if r <= 0.5, "marginal" if <= 1, "blocked" otherwise. Show it next to the market in the app (Carver advice noted in 08 section 3).
- Benefit: prevents silent 3-10x overrisk (the failure that 00 warned about). Costs no edge.
- Risk: shrinks the universe on small accounts; make it visible, not hidden.
- Lab test: replay the 975-trade daily history with min-lot rounding at each account size; report realised risk per trade (mean, p95, max) and the R-result with and without the gate. Compare gated vs ungated on both the 70% and 30% halves. Log in lab/research/README.md.

### Idea 2: Rounding policy: round-to-nearest above a floor, skip below it, never round up past 1.5x
- How: ideal lots L. If L >= 2 min lots: round to nearest (step). If 1 <= L < 2: round down to 1 lot if it is within 1.5x of ideal, else skip. If L < 1: skip (do not round up), and record "skipped for size". Never round up the risk by more than 50% and never exceed the per-trade loss cap.
- Benefit: bounds realised risk; the Viko lab rule is 0.5% risk, so rounding up 3x breaks the 20% p95 drawdown audit.
- Risk: skipped trades cut frequency (CLAUDE.md wants about 1 approval a day).
- Lab test: sweep thresholds (floor 0.5, 1, 1.5, 2 lots) and show trades kept, realised risk distribution, and expectancy in R per half.

### Idea 3: Pooling across sleeves (dynamic position selection) rather than per-market rounding
- How: compute ideal fractional positions across all N markets, then choose integer lot counts that minimise tracking error to the ideal portfolio (greedy: add the lot that reduces error most, subject to a budget on total risk). This is the idea Carver calls dynamic optimisation for small accounts (qoppac 2021/09-10 posts; I could not read them, so the description is from memory and UNVERIFIED). Cheap version: rank markets by signal strength divided by min-lot risk; fill the risk budget in that order.
- Benefit: with a $2.5k account, the budget goes to markets that can be sized well, and the volatile big-lot markets get zero rather than a distorting minimum.
- Risk: positions concentrate in a few markets; cluster risk caps become binding; behaviour differs from the lab model. Needs its own validation.
- Lab test: simulate $1k, $2.5k, $5k with the same signals using (i) naive rounding, (ii) greedy pooling, (iii) fractional ideal as benchmark; measure tracking error, Sharpe, p95 drawdown, per half.

### Idea 4: Lower N, slower bars, higher per-market weight on small accounts
- How: choose N from feasibility: N_max(A) = largest N with all chosen markets at r <= 0.5. At $2.5k and 15%, that is probably 4-6 markets. Raise IDM only as the lab supports it (my IDM figure is an assumption).
- Benefit: avoids paying granularity costs for diversification you cannot capture.
- Risk: less diversification, higher single-market loss.
- Lab test: Sharpe and p95 drawdown vs N at each account size with real rounding.

### Idea 5: Treat fixed costs in R at the owner's account size (carried over from 07)
- How: add spread/commission per lot and swap in $ to the same feasibility table so r reflects cost too. Unchecked here.
- Benefit: at $1k a 0.5% risk is $5 per trade; a $1 fee is 0.2R.
- Lab test: costs.ts replay with a fixed fee at each account size.

### Recommended handling of rounding (answer to the brief)
Use a three-way rule, in this order: (1) a feasibility gate per market using r; (2) round-to-nearest only when the ideal is at least 2 min lots, otherwise skip, with a hard cap of 1.5x on realised vs ideal risk and always log the realised risk; (3) pooling/greedy selection only after (1) and (2) are validated, and only as a lab test first. Real money should not round up past the 3%-of-account daily loss limit (CLAUDE.md) under any rule.

### Minimum account size for a 3-sleeve, 10-20 market portfolio
- With gold and large indices included, CFD route: about $24k-$52k for 10 markets and $39k-$78k for 20 markets (sigma 10-20%). This is the honest figure for "all of stocks, indices, commodities, FX".
- Without gold/silver/NAS/US30, with oil only above $9k: about $3.4k-$6.9k for 10 markets (about $4.6k at 15%; 0.5-ratio quality doubles it to about $9k). 20 markets: about $5.5k-$11k at r <= 1 (about $7.4k at 15%).
- Spot/fractional only: $100-$300, but fractional equities from Kenya are unverified, and crypto is an asset class round 1 excluded as not edge-positive.
- Below $2.5k: do not claim a vol-targeted portfolio. Run 1-3 CFD markets and call it what it is.

## (d) Open gaps
- Real MT5 specs (min lot, step, contract size, margin, stop-out, leverage by symbol) for HFM, Exness, Pepperstone: not retrieved. Pull from the broker's MT5 symbol dialog or from the broker pages with a browser tool; then rerun gran.py with those values.
- Index CFD lot definitions are the biggest unknown (0.01 x 1 versus 0.1 x 1 changes US500's min account by 10x).
- Margin figures for micro futures, commission, overnight swaps (cost of holding positions for weeks) were not obtained.
- Fractional-share access from Kenya (and fees) not checked. Deriv multipliers and synthetic indices not analysed.
- The IDM growth curve, instrument vols and prices are assumptions. Actual vol of each market must come from the data.
- Carver's own minimum-capital guidance and the 2021 dynamic-optimisation posts: not read.
- Equal weights were assumed. Unequal weights (less to gold) change who can be included but not the order of magnitude.
- This analysis uses volatility, not the stop-based risk used by the current engine (stop at 1.5x ATR); at stop-based 0.5% risk sizing the same arithmetic applies with ATR in place of sigma: check lab per-trade risk numbers.

## (e) Sources
- CME Micro E-mini S&P 500 specs: https://www.cmegroup.com/markets/equities/sp/micro-e-mini-sandp-500.contractSpecs.html (VERIFIED $5 multiplier)
- CME Micro E-mini Nasdaq-100: https://www.cmegroup.com/markets/equities/nasdaq/micro-e-mini-nasdaq-100.contractSpecs.html (VERIFIED $2 multiplier)
- CME Micro Gold: https://www.cmegroup.com/markets/metals/precious/e-micro-gold.contractSpecs.html (1/10 size)
- XAUUSD specs (third party): https://fxnx.com/en/blog/xauusd-contract-specs-tick-value-lot-size-margin
- BlackBull contract specs: https://blackbull.com/cs/support/contract-specifications/ (0.01 min lot, 1:500)
- Failed or empty: pepperstone.com/en/trading-instruments, hfm.com specifications, exness.com trading-instruments and specifications, qoppac.blogspot.com/2021/09
- Earlier rounds: /home/claude/research2/00-SYNTHESIS.md, 07-sizing-and-risk.md, 08-carver-framework.md
