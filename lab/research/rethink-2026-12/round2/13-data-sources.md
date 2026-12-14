# 13. Data sources for the Viko lab (round 2, research only)

Date of research: 2026-12-14. No code or repo files were edited. Evidence tags: VERIFIED (a fetched page or repo file, with URL and date), UNVERIFIED (from memory, a search snippet, or a page that failed to load).

## Summary

- The lab's price history comes from Yahoo's unofficial chart endpoint, raw OHLC, with no survivorship control. Round 1 never checked this. It matters for stop/target fills and for the universe.
- Yahoo has been rate-limiting since about April 2025, and its own library says the API is for personal use. Fine for a personal lab; not a foundation for anything shared or sold.
- Stooq now requires an API key (since about March 2026), so it is no longer a free backup.
- Survivorship-free stock data (Norgate, Sharadar) is the only real fix for the stock universe. Prices were not readable, so cost is open.
- Recommended: keep Yahoo as the free primary for breadth, but use adjusted series and run a corporate-action audit. Add Tiingo Power ($30/month, or $300/year) as the paid cross-check and backup for US stocks and ETFs. Buy one survivorship-free stock dataset only after the lab shows the stock universe matters (test in section (c)).

## (a) What round 1 missed

1. **The lab reads raw Yahoo OHLC.** The lab fetches `query1.finance.yahoo.com/v8/finance/chart` and builds candles from `indicators.quote` (`/home/claude/onjikoochuot.github.io/lab/run.ts` lines 55-61; `/home/claude/onjikoochuot.github.io/lab/lib.ts` lines 15-20). It never reads the `adjclose` array. The yfinance adjusted-price docs say raw OHLC shows actual traded price levels, and that the REST response includes an adjclose array only when available (VERIFIED: https://yfin-docs.pages.dev/concepts/adjusted-prices, no date shown). The yfinance repair page says some pre-split prices arrive unadjusted, and that the library can repair them (VERIFIED: https://ranaroussi.github.io/yfinance/advanced/price_repair.html, copyright 2017–2025, examples to 2026-05). Result: on a stock split, the raw series may show a fake crash. For example, a 10:1 split looks like a -90% day. That can trigger a fake stop-out, a fake target hit, or a huge fake R on a trade open across the split. The stock names in the lab include several with past splits (from memory, UNVERIFIED: NVDA 10:1 in 2024, AMZN 20:1 and GOOGL 20:1 in 2022, TSLA 3:1 in 2022, AAPL 4:1 in 2020). I could not test this live: the sandbox proxy refused query1.finance.yahoo.com (HTTP 403). The lab must run the check itself (section c, idea 1).

2. **Survivorship.** The stock lists in `lab/run.ts` (lines 19-21) are today's large names (for example AAPL, NVDA, META, and a list of 2026 large caps). A 14-year backtest on them only sees companies that survived to today. Survivorship inflates stock returns, so the stock results are biased upward. Yahoo has no delisted tickers in a useful form (UNVERIFIED for coverage). The plan-level question is answered in (b).

3. **Unofficial access and personal-use limits.** The yfinance README says Yahoo's API "is intended for personal use only" and that the project is not affiliated with Yahoo (VERIFIED: https://github.com/ranaroussi/yfinance, stored copy 2026-10-21). Users reported `YFRateLimitError` from late April 2025 into January 2026, some blocks lasting more than 24 hours. The maintainer said the fix is slower, smarter fetching (VERIFIED: https://github.com/ranaroussi/yfinance/discussions/2431, read 2026-11-23). The lab calls the endpoint directly, so it has the same risk, plus no maintainer's fixes.

4. **The app's daily scanner uses the same feed.** Several Supabase functions (`viko-market`, `viko-paper`, `viko-picks`, `viko-auto`) use Yahoo in their market code (repo grep, 2026-12-14). A feed problem affects live approvals as well as the lab. I did not check each function for adjusted prices.

5. **Continuous futures.** The lab's commodity series are Yahoo `=F` tickers (`lab/run.ts` lines 17 and 24). Yahoo does not document how these roll or whether they are back-adjusted (UNVERIFIED). A roll can create a fake gap that the EMA200, ATR and stop logic read as a move.

6. **Stooq is no longer free.** Stooq returns an API-key page instead of CSV (VERIFIED: https://github.com/pydata/pandas-datareader/issues/1012, opened 2026-04-13, still open at the stored copy of 2026-11-15). Stooq's robots file blocks fetching its pages, so I could not check its terms directly.

## (b) Verified findings table

| Source | Type | Cost (monthly/yearly) | What it covers (as stated) | Adjusted / delisted / continuity | Limits and terms | Status |
|---|---|---|---|---|---|---|
| Yahoo (yfinance / v8 chart) | Unofficial API | Free | Stocks, indices, FX, futures (=F), crypto | Raw OHLC plus adjclose array; split repair is partial; no delisted names | Rate-limited since 2025; personal use only | VERIFIED (URLs above) |
| Stooq | Web download | Free before 2026; now API key | Daily history, many markets | Unknown | API key required since about March 2026 | VERIFIED via pandas-datareader issue; key terms UNVERIFIED |
| Tiingo | API | Starter $0; Power $30/mo or $300/yr; business internal $50/mo or $499/yr | End-of-day, 30+ years of prices | Splits and dividends not stated on the page | Starter: 500 unique symbols/month, 1,000 requests/day; Power: 110,842 symbols/month, 100,000 requests/day; internal use only | VERIFIED (https://www.tiingo.com/about/pricing, footer 2026). Adjusted and delisted fields UNVERIFIED |
| EODHD | API | UNVERIFIED | UNVERIFIED | UNVERIFIED | UNVERIFIED | Page failed to load |
| Massive (formerly Polygon, name link UNVERIFIED) | API | Stocks Advanced $199/mo (individual); Business plans $999–$2,499/mo | Stock aggregates, 20+ years intraday (vendor claim) | UNVERIFIED | Free-tier limits not shown on the pricing page | VERIFIED prices (https://massive.com/pricing, fetched 2026-12-13); claims from vendor page (https://massive.com/compare/massive-vs-yfinance, marked Dec 2026) |
| Alpha Vantage | API | Free 25 requests/day; Premium $49.99/mo for 75 requests/min (two tier sets, the second far higher, unexplained) | Quotes, time series, fundamentals, economic data | UNVERIFIED | Premium has no daily limit; free 25/day | VERIFIED (https://www.alphavantage.co/premium/, 2026-12-14). Matches CLAUDE.md |
| Nasdaq Data Link (Sharadar US equities) | Dataset | UNVERIFIED | Over 20,000 US companies, including delisted | Adjustment flags UNVERIFIED | UNVERIFIED | Nasdaq page would not load. Delisted coverage VERIFIED via a reseller (https://quantrocket.com/pricing/data/sharadar, 2026-12-13) |
| Norgate Data | Desktop data, subscription | UNVERIFIED (prices page failed) | Survivorship-free US, Australian, Canadian stocks; selected world futures and FX | Futures: difference (arithmetic) back-adjustment, roll before first notice or last trade day (VERIFIED, https://norgatedata.com/futurespackage.php) | 6- or 12-month subscriptions, no auto-renew, 3-week trial; Windows only | VERIFIED main page (https://www.norgatedata.com/, 2026-12-14) |
| CSI Data | Vendor | UNVERIFIED | UNVERIFIED | UNVERIFIED | UNVERIFIED | Not checked; search returned no usable page |
| Databento | API / files | UNVERIFIED (page needs JavaScript) | Futures and other exchange data | Continuous series are unadjusted; no back-adjustment; roll by calendar (c), open interest (n) or volume (v) | UNVERIFIED pricing | VERIFIED (https://databento.com/docs/standards-and-conventions/symbology, 2026-12-14) |
| FRED (St Louis Fed) | API | Free | US economic series | Not applicable | Free API key needed; some series copyrighted; attribution required; no commercial redistribution | VERIFIED (https://fred.stlouisfed.org/docs/api/terms_of_use.html, undated) |
| CFTC Commitments of Traders | Public reports, API | Free | Disaggregated reports from 2006-06-13; TFF from 2006-06-13 | Not applicable | Released Friday 3:30pm ET, data as of Tuesday (about 3 days lag); API works without a token if not overused | VERIFIED (https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm, 2026-12-14) |
| Dukascopy | Tick and bar data (via open-source client) | Free (client is MIT; Dukascopy's own terms UNVERIFIED) | Ticks (bid, ask, volumes) and OHLCV candles, forex, commodities, indices | Package does not state whether metals are covered; volume may be tick count (UNVERIFIED) | Dukascopy's data terms not checked | VERIFIED client, v7.0.0 released 2026-11-17 (https://pypi.org/project/dukascopy-python/); Dukascopy's homepage does not describe the data product (https://www.dukascopy.com/swiss/english/marketwatch/historical/) |

**Survivorship and continuous futures, verified points.**
- Norgate says it specialises in survivorship-bias-free data for US, Australian and Canadian stocks (VERIFIED, https://www.norgatedata.com/, 2026-12-14).
- Norgate's futures are difference-adjusted (not ratio-adjusted). The roll is on the business day before first notice day (deliverable contracts) or last trading day (cash-settled contracts) (VERIFIED, https://norgatedata.com/futurespackage.php). Ratio adjustment is not described on that page (UNVERIFIED as a Norgate option).
- Databento's continuous prices are unadjusted; it does not back-adjust or remove roll jumps (VERIFIED, https://databento.com/docs/standards-and-conventions/symbology).

**Cost picture.** Free: Yahoo (rate-limited, personal), Alpha Vantage (25 requests/day), FRED, CFTC, Dukascopy client. About $30/month: Tiingo Power. About $200/month and up: Massive. Survivorship-free stock data (Norgate, Sharadar): prices not verified; Norgate's subscriptions are 6 or 12 months, so budget for a full year.

## (c) Concrete ideas

1. **Corporate-action audit (do first).** For every stock and ETF, flag any daily close-to-close move beyond ±35% and any gap where the ratio of raw to adjusted close changes. Check the flagged days against known splits (use the `events` option of the same endpoint, which the lab does not request). Benefit: removes fake stop-outs and fake R. Risk: a real crash is flagged; the list needs manual review. Test: rerun the 70/30 stock results on adjusted OHLC (scale each bar by adjclose / close). Keep the change only if the stock result moves by a material amount and both halves still show at least 100 trades per half. Log in `lab/research/README.md`.

2. **Survivorship size test.** Pick a survivorship-free stock list (Norgate or Sharadar trial, or the prior list of delisted names from the SEC) and compare the trend rule's stock results to today's-constituents results on the same dates. Benefit: sizes the upward bias and tells the owner whether stock results can be trusted. Risk: a trial is short and a full subscription may be needed. Test: same rule, same 70/30 split, same costs. Expected sign: survivorship-free results lower (literature, UNVERIFIED here).

3. **Futures roll test.** Compare Yahoo `=F` closes with a difference-adjusted series (Norgate, or a free settlement source such as CME settlement pages, UNVERIFIED) over the same roll dates. Count signals that change when the roll gap is removed. Benefit: tests whether commodity results come from roll artefacts. Risk: a second series costs money or time. Test: rerun the commodity sleeve on the adjusted series; accept only if the result holds on both halves.

4. **Cross-vendor reconciliation for FX and metals.** Compare daily closes from Yahoo and Dukascopy (candles built to daily in UTC) for EUR/USD, GBP/USD, gold and silver over the overlap. Report the median and 99th percentile absolute difference in basis points. Benefit: finds bad bars and timezone shifts (a daily close can differ by hours). Risk: "close" definitions differ by vendor. Test: a fixed threshold, pre-registered (e.g. flag any day differing by more than 0.5%).

5. **Daily feed health check.** Before the lab or the app uses a day's data, check: last date matches the expected trading day, row count within 1 of the previous day, no zero-volume stock days, no price moved more than the flag threshold without an audit note, and the request count stays under the Yahoo budget. If the check fails, skip the day and alert the owner, instead of trading on stale data. Benefit: stops silent data errors from reaching approvals. Risk: false alarms on holidays (use the exchange calendar). Cost: no money.

6. **Backup feed.** Tiingo Starter (free) gives 500 symbols/month and 1,000 requests/day, enough to cross-check a rotating sample of about 50 stocks and ETFs daily. Power ($30/month) covers the full stock list. Test: run the audit (idea 1) on Tiingo as well as Yahoo. Disagreement above a threshold is flagged.

## Recommendation

**Primary (lab and daily use):** Yahoo, but with a fixed rule set: use adjusted OHLC for stocks and ETFs (adjclose ratio), keep raw for indices, FX and futures only after the roll test, and run the health check every day. This costs nothing and fits the lab's breadth (about 80–90 markets), but it is personal-use only and it is rate-limited.

**Backup and cross-check:** Tiingo. Start on the free tier to test; move to Power ($30/month) if the cross-check and the stock universe are used daily. Tiingo's terms are internal use only, which fits a personal app (VERIFIED, https://www.tiingo.com/about/pricing). Do not share or sell its data.

**Survivorship fix (buy only after idea 2 shows it matters):** Norgate for US stocks and futures if the owner is on Windows and accepts the subscription. Otherwise Sharadar via Nasdaq Data Link, after a price check.

**Do not use for the core:** Stooq (key needed, robots block), Massive at $199/month (too expensive for breadth and no survivorship claim verified), and a paid futures feed until the roll test shows the Yahoo `=F` series is the problem.

**Data-quality checklist for the lab:**
1. Corporate-action flags (|move| > 35%) reviewed against split and dividend events.
2. Adjusted vs raw choice recorded per series; no mixing in one return calculation.
3. Survivorship: state the universe date and whether it is current constituents; label stock results "survivorship-biased" until idea 2 is run.
4. Futures: record the roll method and whether the series is adjusted; flag roll-day gaps.
5. Timezone: daily bars anchored to the exchange close, not UTC midnight, for FX and metals.
6. Duplicate, zero-volume, stale and holiday rows checked; counts logged per market.
7. Cross-vendor difference threshold agreed before the test.
8. Request budget per day logged (Alpha Vantage 25/day; Yahoo unknown).
9. Every data change logged in `lab/research/README.md` with date and the test that justified it.

## (d) Open gaps

- Whether Yahoo's raw OHLC in the lab really includes unadjusted split days (the network was blocked, so this must be checked in the lab; idea 1).
- EODHD pricing and coverage: page failed to load.
- Norgate prices and whether it covers the lab's world indices and FX: prices page failed to load.
- Sharadar price, history start date, and whether prices are adjusted: Nasdaq page would not load.
- Databento pricing for daily continuous futures: page needs JavaScript.
- CSI Data: not checked.
- Massive free tier, and whether "Polygon" is the same company under the new name (the compare page does not mention Polygon).
- Tiingo: whether adjusted prices and delisted tickers are included (not on the pricing page).
- Dukascopy's own terms and whether it covers spot metals with daily volume.
- Stooq's new key terms and cost.
- Yahoo's exact rate limit numbers (not published).

## (e) Sources

- https://github.com/ranaroussi/yfinance (stored copy 2026-10-21)
- https://github.com/ranaroussi/yfinance/discussions/2431 (read 2026-11-23)
- https://ranaroussi.github.io/yfinance/advanced/price_repair.html (undated; 2017–2025 copyright)
- https://yfin-docs.pages.dev/concepts/adjusted-prices (undated)
- https://github.com/pydata/pandas-datareader/issues/1012 (read 2026-11-15)
- https://www.tiingo.com/about/pricing (2026 footer, fetched 2026-12-14)
- https://www.alphavantage.co/premium/ (fetched 2026-12-14)
- https://massive.com/pricing (fetched 2026-12-13)
- https://massive.com/compare/massive-vs-yfinance (marked Updated December 2026; vendor claims)
- https://quantrocket.com/pricing/data/sharadar (fetched 2026-12-13; reseller)
- https://www.norgatedata.com/ (fetched 2026-12-14)
- https://norgatedata.com/futurespackage.php (fetched 2026-12-14)
- https://databento.com/docs/standards-and-conventions/symbology (fetched 2026-12-14)
- https://fred.stlouisfed.org/docs/api/terms_of_use.html (undated)
- https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm (fetched 2026-12-14)
- https://pypi.org/project/dukascopy-python/ (version 7.0.0, Nov 17 2026)
- https://www.dukascopy.com/swiss/english/marketwatch/historical/ (fetched 2026-12-13; homepage only)
- Repo files (read-only): `/home/claude/onjikoochuot.github.io/lab/run.ts`, `/home/claude/onjikoochuot.github.io/lab/lib.ts`, `/home/claude/onjikoochuot.github.io/lab/alpha.py`
- Failed to load: https://eodhd.com/financial-apis/pricing; https://www.norgatedata.com/pricing.php; https://data.nasdaq.com/databases/SFA (JavaScript only); https://stooq.com (robots disallow); https://query1.finance.yahoo.com (sandbox proxy refused, HTTP 403).
