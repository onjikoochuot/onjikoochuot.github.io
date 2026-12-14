# 16 Execution operations: how automated retail trades lose money, and the safeguards Viko needs

Research only. No code or repo files were changed. Date: 2026-12-14.
Labels: VERIFIED (URL) = read on that page during this research. UNVERIFIED = self-reported, inferred, or the page lacked the number.

---

## (a) What round 1 missed

Round 1 (`/home/claude/research2/00-SYNTHESIS.md`) asked whether the edge is real. It did not ask whether the trade the rule wants reaches the broker with the right size, a live stop, and a record the app trusts. Gaps:

1. **Stops held in app state.** Section 3.2 says to check that stops sit at the broker, in one line, with no test or alert behind it.
2. **Duplicate orders.** Cron runs every 1 to 15 minutes. Overlapping runs, manual re-runs and retries can each send a second order. No idempotency design existed.
3. **Unknown execution status.** A timeout or 5xx does not say whether the order filled. Round 1 treated a failed call as a failed trade.
4. **Silent failures.** The kill switch in section 3.4 watches R and slippage, not whether the engine ran or whether alerts work.
5. **Success that is not success.** Some APIs return HTTP 200 with the error inside the body.
6. **Symbol and lot rules.** Minimum lot and step are broker-specific and change; they must be read live.
7. **Gaps and weekends.** The lab uses gap-aware stop fills; live stops give no price guarantee.
8. **Clock and time zone.** Signed exchange requests reject stale timestamps.
9. **Rate limits and bans.** A ban can outlast a trading day.
10. **Supabase execution limits.** CPU, wall-clock and shutdown behaviour decide whether an order send completes.

---

## (b) Verified findings

### Supabase (scheduler and runtime)
- **Limits.** Wall clock 150 s on the free plan, 400 s on Pro and above. CPU 2 s per worker (CPU only, not I/O). Memory 256 MB. No response within 150 s returns 504. VERIFIED (https://supabase.com/docs/guides/functions/limits). A scan over many markets can exhaust CPU mid-run, leaving a half-sent order.
- **Early retirement.** A worker can be shut down after the response returns unless `waitUntil` promises are pending, and sockets can drop at about half the wall-clock limit. VERIFIED (https://supabase.com/docs/guides/troubleshooting/edge-functions-worker-timeouts-and-websocket-drops). Await every order send before returning.
- **Cron.** Jobs can run every second on Postgres 15.1.1.61 or later. The example calls a function via `net.http_post` with a 5-second timeout. History is in `cron.job_run_details`. VERIFIED (https://supabase.com/docs/guides/cron/quickstart).
- **pg_net.** Asynchronous; default timeout 2000 ms; responses kept 6 hours in `net._http_response`. Retry behaviour is not stated. VERIFIED (https://supabase.com/docs/guides/database/extensions/pg_net). So a cron tick that calls over HTTP reports "queued", not "ran". Whether a timed-out request keeps running inside the function is UNVERIFIED; assume it can.

### MetaApi (MT5 cloud)
- **HTTP 200 can hide a failure.** Success and MetaTrader errors both return 200 with the error in the body. VERIFIED (https://metaapi.cloud/docs/client/restApi/api/trade/).
- **Rate limits.** Trade call = 10 credits. Per account 5,000 credits per 10 s (about 500 trades). Per application 1,000 per second, multiplied by accounts. Over limit: HTTP 429 `TooManyRequestsError` with `recommendedRetryTime`. VERIFIED (https://metaapi.cloud/docs/client/rateLimiting/). Viko's volume is far below this; the risk is retry storms.
- **clientId.** Comment plus clientId capped at 30 characters (31 without comment). Duplicate rejection is not documented. VERIFIED for the cap (https://metaapi.cloud/docs/client/clientIdUsage/); duplicate behaviour UNVERIFIED. Do not rely on the broker for idempotency.
- **Stops.** Position modify changes stop and take profit on an open position. Whether `stopLoss` is accepted at creation is UNVERIFIED (the trade page shows it only on modify). Test on demo.

### MT5 terminal
- **Return codes.** 10004 requote; 10020 prices changed; 10021 no quotes; 10016 invalid stops; 10014 invalid volume; 10019 no money; 10012 timeout. VERIFIED (https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes). The page does not say whether 10012 or 10004 may still have executed; treat both as UNKNOWN.
- **Symbol properties.** Minimum, step and maximum volume; minimum stop distance in points (`SYMBOL_TRADE_STOPS_LEVEL`); freeze level; tick size. VERIFIED (https://www.mql5.com/en/docs/constants/environment_state/marketinfoconstants). A stop inside the stops level fails with 10016; a volume off-step fails with 10014 or must be rounded by the caller.
- **SLTP.** The SLTP action changes sl and tp on an open position by ticket. This is how a broker-side trailing stop moves. VERIFIED (https://www.mql5.com/en/docs/constants/tradingconstants/enum_trade_request_actions). Deviation units UNVERIFIED.

### Binance spot
- **Client IDs.** `newClientOrderId` must be unique among open orders; reuse is accepted only if the earlier order has filled. VERIFIED (https://developers.binance.com/docs/binance-spot-api-docs/rest-api/trading-endpoints). A partial guard only.
- **Stop orders need a trigger.** STOP_LOSS, STOP_LOSS_LIMIT, TAKE_PROFIT and TAKE_PROFIT_LIMIT need `stopPrice` or `trailingDelta`. OCO needs above-stop or above-trailing parameters and returns an `orderListId`. VERIFIED (same page).
- **Unknown status.** A -1007 timeout (after 10 s) does not always mean failure; a 5xx leaves the status UNKNOWN. Query, do not resubmit. VERIFIED (https://developers.binance.com/docs/binance-spot-api-docs/rest-api/general-info).
- **Timestamps.** Default receive window 5000 ms, max 60000 ms. The server rejects a timestamp more than 1 s ahead of server time, or older than the window. VERIFIED (same). Clock drift can silently reject every order.
- **Penalties.** Limits are per IP. 429 means back off (Retry-After). 418 is an IP ban from 2 minutes to 3 days for repeat offenders. VERIFIED (https://developers.binance.com/docs/binance-spot-api-docs/rest-api/limits). Per-10-second and per-day order numbers are not on the fetched page: UNVERIFIED.

### Bybit (V5)
- **Async create.** `retCode` 0 only acknowledges; confirm status on the WebSocket or by query. VERIFIED (https://bybit-exchange.github.io/docs/v5/order/create-order).
- **orderLinkId.** Up to 36 characters, unique. Duplicate error code not stated: UNVERIFIED. Treat a duplicate as possibly filled.
- **Attached TP/SL.** Set at creation or later. `tpslMode` Partial sizes TP/SL to the filled quantity and allows limit TP/SL; a stop may not cover later fills unless reconciled. VERIFIED (same page).
- **Daily order count.** Monitored per UTC day across sub-accounts; exceeding it brings warnings or restrictions. VERIFIED (same page).

### Deriv
- The docs index lists proposal, buy, contract update, cancel, a ping section and limits pages. VERIFIED (https://developers.deriv.com/docs/, index only). Stop-loss fields on buy, request-ID rules and connection timeouts: UNVERIFIED (subpages not read).

### Incidents and post-mortems
- **Knight Capital (2012).** Old code left in a router, new code deployed to the same router incorrectly. In 45 minutes it sent more than 4 million orders to fill 212 customer orders, losing over $460 million. Automated emails had flagged the fault before the open and were ignored. Penalty $12 million. VERIFIED (https://www.sec.gov/news/press-release/2013-222). Institutional, but the clearest case for a kill switch and alerting.
- **Stop-state drift (self-reported).** A failed close was saved as closed anyway; later runs re-closed and re-saved the state 499 times. A nested error inside an "ok" response was missed. The alert binary was missing from cron's PATH, so alerts failed silently for weeks. VERIFIED the post exists (https://dev.to/jmolinasoler/when-closed-doesnt-mean-closed-a-hyperliquid-stop-loss-post-mortem-bjl); loss figures UNVERIFIED.
- **Overlapping runs (self-reported).** A cron job and a manual run of one executor overlapped, doubling a position. Proposed fix: a file lock and a position check before each order. VERIFIED the post exists (https://dev.to/xqliu/two-losses-two-systemic-bugs-automated-trading-post-mortem-from-okx-and-hyperliquid-427l); the loss figure is UNVERIFIED.
- **Stop reported placed but not live (self-reported).** Placement returned success; the order later showed failed; a fallback market close filled above the stop. Same source; UNVERIFIED. Proposed fix: confirm the stop is live about 2 s after placement.
- **Binance, October 2025.** Binance cited heavy market moves and user load, and opened a review for losses caused by platform problems. VERIFIED (https://finance.yahoo.com/news/binance-compensate-users-technical-snag-161522868.html). A report of reduce-only orders failing for about 100 minutes rests mainly on user reports: UNVERIFIED (https://coinedition.com/binance-system-failure-reduceonly-order-outage/).

### Broker stop mechanics
- A basic stop becomes a market order once touched, so it can fill worse than its level. IG's example: a basic stop at 10,840 filled at 10,790. A guaranteed stop closes at the set level; IG charges only when triggered, and the page notes many providers charge up front. VERIFIED (https://www.ig.com/uk/glossary-trading-terms/guaranteed-stop-definition). Backtest gap-aware fills are the right model for basic stops.

---

## (c) Safeguards for Viko

Priority: P0 = before any real money; P1 = before the ladder moves past paper; P2 = later.

**P0-1. Stop sent with the entry and confirmed live.** Attach the stop in the same call where the API allows (MT5 `sl`, Bybit `stopLoss`). Where it does not, place the entry, then the stop; treat the position as unprotected until the broker confirms the stop about 2 s later (OKX lesson). Close at market if not confirmed within a timeout. *Benefit:* no naked positions. *Risk:* a short unprotected window. *Test:* demo; force an invalid stop; expect no open unprotected position after one cycle.

**P0-2. Two-phase intent log.** Write an intent row (plan, symbol, side, volume, stop, client id, status PENDING) before sending. Update to SENT, FILLED, REJECTED, UNKNOWN or CONFIRMED. Never send from a PENDING or UNKNOWN row without reconciling. *Benefit:* no double orders from retries or re-runs. *Risk:* leftover UNKNOWN rows need reconciling. *Test:* throw between send and DB update; the next run must find the order and must not resend.

**P0-3. One writer per account and plan.** A lease row with an expiry shorter than the cron interval, taken atomically; plus a unique partial index so one plan and symbol cannot hold two open positions. *Benefit:* kills the overlapping-run failure. *Risk:* a stuck lease, handled by expiry. *Test:* two simultaneous runs; exactly one sends.

**P0-4. Broker reconciliation each cycle.** Pull broker positions and orders; flag any position with no DB row, any DB-open plan with no broker position, any stop that differs from plan, any volume mismatch. Flag only; closing needs owner approval (CLAUDE.md). A failed reconciliation counts as failure. *Benefit:* catches app-state stops and partial fills. *Risk:* more API calls. *Test:* open a demo position by hand; expect a flag in one cycle.

**P0-5. Check the broker's own answer.** Parse the error field in every response: MetaApi numeric/string codes; MT5 return code (done code only); Binance order status; Bybit status via query, since `retCode` 0 is only an ack. Unknown codes default to "reconcile first". *Benefit:* stops the HTTP-200 trap. *Test:* mock success-shaped bodies that contain errors.

**P0-6. Unknown-status path.** Timeouts, 5xx, MT5 10004 and 10012, Binance -1007: set UNKNOWN, query by client id, comment or order-list id, then set the real state; if nothing is found after a window, mark not-sent and alert. *Benefit:* no double send after a timeout. *Test:* inject -1007 and 10012 while the broker actually filled; expect one order.

**P0-7. Heartbeat and an outside watchdog.** Each cycle writes a heartbeat (time, cycle id, counts, errors). An external check, outside Supabase, alerts if the heartbeat is older than two cycles; it also checks `cron.job_run_details` and `net._http_response` (which expires after 6 hours). Supabase cannot alert on its own cron stopping; that is an inference. *Test:* pause the cron; alert arrives within two cycles.

**P0-8. Kill switch that keeps broker stops.** One `trading_enabled` flag checked before every send and by reconciliation. When off: no new entries, existing stops left in place. Turning back on needs a confirmation (`components/Confirm.tsx`). Automatic triggers: reconciliation mismatch, three UNKNOWN in a row, missing heartbeat, daily loss limit. *Benefit:* a bad loop stops without removing protection. *Test:* trip each trigger on demo.

**P0-9. Alerts on a separate, tested channel.** Send a test alert at each deploy and cold start over a channel the engine does not share. Log send failures in the heartbeat. *Benefit:* avoids the silent-alert failure. *Test:* break the alert endpoint on purpose; the watchdog must still alert.

**P1-10. Symbol and lot normalisation.** Cache specs daily (min, step, max volume, stops level, tick size, contract size). Round down to step; reject below minimum or a stop inside the stops level; recompute risk after rounding and skip if it moves more than about 10%, logged as "skipped: size". *Benefit:* stops minimum-lot rounding from multiplying risk. *Test:* table-driven tests with real specs for index, gold and FX.

**P1-11. Clock and time zone.** UTC everywhere. Binance: refuse to send if local drift approaches the receive window. MT5: record broker server time and offset; check the daily-bar boundary. *Test:* skewed clock; expect refusal and an alert, not an order.

**P1-12. Gap and weekend fill log.** Log requested price, filled price and bar open for every stop; compute gap slippage in R; alert past a set threshold; feed fills into the gap-aware model. Any weekend or event rule must be tested in the lab first. *Test:* replay a known gap against logged fills.

**P1-13. Rate-limit and ban handling.** Honour Retry-After and MetaApi `recommendedRetryTime`; cap retries with jitter. On Binance 418, stop all calls from that IP until the ban ends and rely on broker-side stops. Keep a separate request budget for stop management so entries cannot starve it. *Test:* simulate 429 and 418; expect backoff.

**P1-14. Partial-fill size check.** Confirm filled volume before sizing the stop; for Bybit Partial mode, confirm the stop tracks filled quantity. *Test:* demo partial fills.

**P1-15. Trailing stops move only in the trade's favour, at the broker.** Each move is a broker modify (MT5 SLTP, MetaApi modify, Bybit position stop, Binance order-list replacement). Refuse any move that loosens the stop; log old and new values. *Test:* attempt a looser move; expect refusal; force a failed modify; the old stop must remain and an alert fires.

**P1-16. Slippage into the kill switch.** Record requested price, fill price and deviation for every fill; feed slippage in R into the calibrated CUSUM in section 3.4 of the round 1 synthesis. *Test:* replay a slippage shock.

**P2-17. Daily order counts** per UTC day, matching Bybit's count, with a warning before any broker threshold.

---

## Prioritised checklist

Before any real money (P0):
1. Stop with entry, confirmed live (P0-1).
2. Intent log with client ids (P0-2).
3. One writer per account and plan (P0-3).
4. Broker reconciliation each cycle (P0-4).
5. Parse broker error bodies (P0-5).
6. UNKNOWN-status path, no blind resend (P0-6).
7. Heartbeat plus outside watchdog (P0-7).
8. Kill switch that keeps stops (P0-8).
9. Alert path tested on a separate channel (P0-9).

Before the ladder moves past paper (P1):
10. Symbol and lot normalisation (P1-10).
11. Clock checks (P1-11).
12. Gap and weekend fill log (P1-12).
13. Rate-limit and ban handling (P1-13).
14. Partial-fill check (P1-14).
15. Monotonic broker-side trailing stops (P1-15).
16. Slippage into the CUSUM (P1-16).

Later: P2-17.

Lab notes: the gap-fill model and slippage CUSUM are audit and monitoring items. Neither changes a trading rule, but any rule change still goes through `lab/research/README.md`.

---

## (d) Open gaps

1. **Most important:** which of Viko's current stops are broker-side and which are app-side, per broker. This needs a read of the order path, which was out of scope. It decides how much of P0 is already done.
2. MetaApi duplicate clientId behaviour and `stopLoss` at creation (demo test).
3. Deriv stop-loss fields on buy and the request-ID and keepalive rules (read the Proposal and Buy pages).
4. Bybit duplicate orderLinkId error code.
5. Binance per-10-second and per-day order limits, and whether rejected orders count.
6. MT5 deviation units; whether 10004 and 10012 executed.
7. Supabase pg_net retries, and whether a timed-out request keeps running.
8. Live gap-fill data: none exists yet for Viko.
9. Post-mortem evidence quality: most are self-reported; use them for failure patterns, not loss sizes.
10. Whether Supabase offers native alerting on cron failure (not checked).

---

## (e) Sources

Verified pages:
- Supabase Edge Functions limits: https://supabase.com/docs/guides/functions/limits
- Supabase worker timeouts and drops: https://supabase.com/docs/guides/troubleshooting/edge-functions-worker-timeouts-and-websocket-drops
- Supabase cron quickstart: https://supabase.com/docs/guides/cron/quickstart
- Supabase pg_net: https://supabase.com/docs/guides/database/extensions/pg_net
- MetaApi REST trade API: https://metaapi.cloud/docs/client/restApi/api/trade/
- MetaApi clientId usage: https://metaapi.cloud/docs/client/clientIdUsage/
- MetaApi rate limiting: https://metaapi.cloud/docs/client/rateLimiting/
- MQL5 trade return codes: https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes
- MQL5 market information constants: https://www.mql5.com/en/docs/constants/environment_state/marketinfoconstants
- MQL5 trade request actions: https://www.mql5.com/en/docs/constants/tradingconstants/enum_trade_request_actions
- Binance spot trading endpoints: https://developers.binance.com/docs/binance-spot-api-docs/rest-api/trading-endpoints
- Binance spot general info: https://developers.binance.com/docs/binance-spot-api-docs/rest-api/general-info
- Binance spot rate limits: https://developers.binance.com/docs/binance-spot-api-docs/rest-api/limits
- Bybit V5 create order: https://bybit-exchange.github.io/docs/v5/order/create-order
- Deriv developer docs index: https://developers.deriv.com/docs/
- SEC press release 2013-222 (Knight Capital): https://www.sec.gov/news/press-release/2013-222
- IG guaranteed stop definition: https://www.ig.com/uk/glossary-trading-terms/guaranteed-stop-definition
- Binance October 2025 statement (news report): https://finance.yahoo.com/news/binance-compensate-users-technical-snag-161522868.html

Self-reported post-mortems:
- https://dev.to/jmolinasoler/when-closed-doesnt-mean-closed-a-hyperliquid-stop-loss-post-mortem-bjl
- https://dev.to/xqliu/two-losses-two-systemic-bugs-automated-trading-post-mortem-from-okx-and-hyperliquid-427l
- https://coinedition.com/binance-system-failure-reduceonly-order-outage/

Repo context taken from `/home/claude/research2/00-SYNTHESIS.md` (sections 2, 3.2, 3.4) and the CLAUDE.md safety rules; not re-verified.
