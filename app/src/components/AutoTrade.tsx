import { PctBadge } from "./PickCard";
import { useEffect, useMemo, useState } from "react";
import ConfirmButton from "./Confirm";
import { fmt } from "../engine/analyze";
import { HistoryBar, useSelection } from "./HistoryTools";
import { BrokerSelect, brokerLabel, curFor } from "../lib/brokers";
import DailyLimits from "./DailyLimits";
import { auto, save, store, type AutoCfg, type AutoEvent, type AutoHistory, type AutoPlan, type AutoPosition, type AutoPreview, type AutoPreviewTrade } from "../lib/api";
import { every } from "../lib/poll";

type Tab = "start" | "running" | "results" | "connect";
const HORIZONS: [AutoCfg["horizon"], string][] = [["2m", "Up to 2 months (recommended)"], ["1m", "1 month"], ["1w", "1 week"], ["72h", "72 hours"], ["48h", "48 hours"], ["24h", "24 hours"]];
const RISKS: [AutoCfg["risk"], string, string][] = [["careful", "Careful", "about 10% of that trade's money"], ["balanced", "Balanced", "about 20% of that trade's money"], ["bold", "Bold", "about 35% of that trade's money"], ["max", "Max profit", "about 50% of that trade's money (Binance leverage up to 20x, still never past the liquidation point)"]];
const DEFAULT: AutoCfg = { broker: "both", mode: "demo", amount: 100, count: 3, horizon: "2m", strict: 65, risk: "balanced", alloc: "equal", custom: null, fallback: false };
const cur = (broker: string) => curFor(broker);
const money = (x: number | null | undefined, c = "") => (x == null ? "–" : `${x >= 0 ? "" : "−"}${Math.abs(x).toFixed(2)}${c ? ` ${c}` : ""}`);
const signed = (x: number | null | undefined, c = "") => (x == null ? "–" : `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(2)}${c ? ` ${c}` : ""}`);
const left = (iso: string, now: number) => { const ms = Date.parse(iso) - now; if (ms <= 0) return "now"; const h = ms / 3600000; return h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min` : `${Math.round(h / 24)} days`; };
const hrs = (h: number) => (h < 1 ? `${Math.max(5, Math.round(h * 60))} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`);

export default function AutoTrade({ appKey, onNeedKey, onOpen }: { appKey: string; onNeedKey: () => void; onOpen: (id: string, tf: string) => void }) {
  const [tab, setTab] = useState<Tab>(() => store("autoTab", "start"));
  useEffect(() => save("autoTab", tab), [tab]);
  return (
    <section className="view auto">
      <header className="view-head">
        <div><h2>Auto-trade</h2><p>Choose your money, how long, and how strict. Viko picks the trades, places them on your broker (Binance, Bybit, any MT5 broker or Deriv), moves the stop-loss as they go, takes profit, and closes everything when your time is up.</p></div>
      </header>
      <div className="seg picks-tabs" role="tablist">
        {([["start", "Start"], ["running", "Running"], ["results", "Results"], ["connect", "Connect"]] as [Tab, string][]).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {!appKey && <p className="err">Add your app key in Settings first. <button className="link" onClick={onNeedKey}>Open Settings</button></p>}
      {appKey && tab === "start" && <Start appKey={appKey} onStarted={() => setTab("running")} />}
      {appKey && tab === "running" && <Running appKey={appKey} onOpen={onOpen} />}
      {appKey && tab === "results" && <Results appKey={appKey} />}
      {appKey && tab === "connect" && <Connect appKey={appKey} />}
    </section>
  );
}

function Choice<T extends string | number>({ label, value, options, onChange, help }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; help?: string }) {
  return (
    <div className="auto-field">
      <span className="auto-label">{label}</span>
      <div className="seg" role="radiogroup" aria-label={label}>{options.map(([v, l]) => <button type="button" key={String(v)} role="radio" aria-checked={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>{l}</button>)}</div>
      {help && <small className="sub">{help}</small>}
    </div>
  );
}

const COUNTS = [1, 2, 3, 5, 10];
const ALLOCS: [AutoCfg["alloc"], string, string][] = [
  ["equal", "Split it equally", "Your amount is shared equally between the trades."],
  ["each", "Same amount on each", "Every trade gets the full amount, so the total is amount × trades."],
  ["score", "More on the strongest", "Viko gives more to trades with higher scores and more timeframes agreeing."],
  ["custom", "I'll choose each", "Set the amount for every trade below the preview."],
];
const curOf = curFor;

function Start({ appKey, onStarted }: { appKey: string; onStarted: () => void }) {
  const [cfg, setCfg] = useState<AutoCfg>(() => ({ ...DEFAULT, ...store<Partial<AutoCfg>>("autoCfg3", {}) }));
  const set = (p: Partial<AutoCfg>) => setCfg((c) => { const n = { ...c, ...p }; save("autoCfg2", n); return n; });
  const [pv, setPv] = useState<AutoPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [custom, setCustom] = useState<Record<string, number>>({});
  const [customCount, setCustomCount] = useState(!COUNTS.includes(cfg.count));
  const c = curOf(cfg.broker);
  const cfgKey = JSON.stringify({ ...cfg, custom: undefined });

  useEffect(() => {
    if (!(cfg.amount > 0)) return;
    let stop = false;
    setLoading(true); setErr("");
    const t = setTimeout(() => auto.preview(appKey, { ...cfg, custom: null }).then((p) => { if (!stop) { setPv(p); setCustom(Object.fromEntries(p.trades.map((x) => [x.symbol, x.money]))); } }).catch((e) => { if (!stop) setErr((e as Error).message); }).finally(() => { if (!stop) setLoading(false); }), 600);
    return () => { stop = true; clearTimeout(t); };
  }, [appKey, cfgKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const live = cfg.mode === "live";
  const trades = pv?.trades ?? [];
  const moneyOf = (t: AutoPreviewTrade) => (cfg.alloc === "custom" ? custom[t.symbol] ?? t.money : t.money);
  const scale = (t: AutoPreviewTrade) => moneyOf(t) / (t.money || 1);
  const totals = trades.reduce((a, t) => ({ money: a.money + moneyOf(t), loss: a.loss + t.loss * scale(t), p1: a.p1 + t.profit1 * scale(t), p2: a.p2 + t.profit2 * scale(t) }), { money: 0, loss: 0, p1: 0, p2: 0 });
  const planned = cfg.alloc === "each" ? cfg.amount * cfg.count : cfg.alloc === "custom" ? Math.max(cfg.amount, totals.money) : cfg.amount;
  const notConnected = pv?.connected && (cfg.broker === "both" ? !Object.values(pv.connected).some(Boolean) : !pv.connected[cfg.broker]);

  const go = async () => {
    setBusy(true); setErr(""); setDone("");
    try {
      const r = await auto.start(appKey, { ...cfg, custom: cfg.alloc === "custom" ? Object.fromEntries(Object.entries(custom).filter(([, v]) => Number.isFinite(v) && v > 0)) : null });
      setDone(r.placed ? `Started. ${r.placed} trade${r.placed > 1 ? "s" : ""} placed${r.placed < cfg.count ? "; Viko adds the rest as they qualify" : ""}.` : "Started. Nothing qualifies yet, so Viko is watching and will enter as soon as something does.");
      setTimeout(onStarted, 1400);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  return (
    <>
      <div className="card auto-form">
        <BrokerSelect label="Where" value={cfg.broker} onChange={(broker) => set({ broker })} />
        <Choice label="Account" value={cfg.mode} options={[["demo", "Demo (practice money)"], ["live", "Live (real money)"]]} onChange={(mode) => { set({ mode }); setAgree(false); }} />
        <div className="auto-field">
          <span className="auto-label">{cfg.alloc === "each" ? "Money per trade" : "Money to invest"}</span>
          <span className="money-in"><input className="cur" value={c} readOnly aria-label="Currency" /><input type="number" min={1} step="any" inputMode="decimal" value={cfg.amount} onChange={(e) => set({ amount: Math.max(0, Number(e.target.value)) })} aria-label="Amount" /></span>
          <small className="sub">Total planned: {money(planned, c)}</small>
        </div>
        <div className="auto-field">
          <span className="auto-label">Number of trades</span>
          <div className="seg" role="radiogroup" aria-label="Number of trades">
            {COUNTS.map((n) => <button type="button" key={n} role="radio" aria-checked={!customCount && cfg.count === n} className={!customCount && cfg.count === n ? "on" : ""} onClick={() => { setCustomCount(false); set({ count: n }); }}>{n}</button>)}
            <button type="button" className={customCount ? "on" : ""} onClick={() => setCustomCount(true)}>Other</button>
          </div>
          {customCount && <input className="auto-num" type="number" min={1} max={20} value={cfg.count} onChange={(e) => set({ count: Math.min(20, Math.max(1, Math.round(Number(e.target.value) || 1))) })} aria-label="How many trades" />}
        </div>
        <Choice label="How to share the money" value={cfg.alloc} options={ALLOCS.map(([v, l]) => [v, l] as [AutoCfg["alloc"], string])} onChange={(alloc) => set({ alloc })} help={ALLOCS.find((a) => a[0] === cfg.alloc)![2]} />
        <Choice label="Come back in" value={cfg.horizon} options={HORIZONS} onChange={(horizon) => set({ horizon })} />
        <p className="ctx-note">Auto-trade takes only Viko-approved trades: its tested edge (daily-chart wave-3 buys in an uptrend, in stocks, funds, indices or commodities). These usually take weeks, so "Up to 2 months" fits them; shorter windows find few or none. Crypto-only brokers (Binance, Bybit) can't trade these markets: use MT5 or Deriv.</p>
        <Choice label="Risk" value={cfg.risk} options={RISKS.map(([v, l]) => [v, l] as [AutoCfg["risk"], string])} onChange={(risk) => set({ risk })} help={`Sets the leverage so a trade that hits its stop-loss loses ${RISKS.find((r) => r[0] === cfg.risk)![2]}.`} />
        <label className="check auto-fallback"><input type="checkbox" checked={cfg.fallback} onChange={(e) => set({ fallback: e.target.checked })} /> If too few trades meet my bar, fill the empty slots with the next best setups (each still passes every must-pass rule and is marked "below your bar").</label>
      </div>

      <DailyLimits appKey={appKey} mode={cfg.mode} />
      <h3 className="pick-sec">What Viko would do now</h3>
      {notConnected && <p className="ctx-note warn">{brokerLabel(cfg.broker)} isn't connected for {cfg.mode} yet, so this is a preview. Connect it under Brokers to place these trades.</p>}
      {loading && <p className="muted">Checking the latest scan, live broker prices and news…</p>}
      {err && <p className="err">{err}</p>}
      {pv && !loading && (
        trades.length === 0 ? (
          <div className="empty-pick">
            <h3>Nothing fits right now</h3>
            {pv.diag && <Why d={pv.diag} cfg={cfg} horizon={pv.horizon} onFix={set} />}
            <p>You can still start. Viko checks every 5 minutes for the first half of your window and enters as soon as something fits. If nothing does, your money is never used.</p>
            {pv.skipped.length > 0 && <p className="sub">{pv.skipped.join(" ")}</p>}
          </div>
        ) : (
          <>
            <p className="picks-note">Confluence is a rule-check score, not a win chance. The preview does not carry the tested Approval badge, so no row here counts as an approved setup.</p>
            <div className="pick-grid">
              {trades.map((t) => (
                <article key={t.symbol} className={`card pick ${t.below ? "dim" : ""}`}>
                  <div className="pick-head">
                    <div><h3>{t.label} <span className="sub">{t.tf} chart</span></h3><p className="sub">{t.setup}</p></div>
                    <div className="pick-badges"><span className={`tag ${t.dir === "long" ? "ok" : "sell"}`}>{t.dir === "long" ? "Buy" : "Sell"}</span><PctBadge approved={false} score={t.score} /></div>
                  </div>
                  <p className="auto-venue"><span className="tag no">{t.broker === "binance" ? "Binance" : "Deriv"} · {t.brokerSymbol}</span>{t.below && <span className="tag watch">Below your bar</span>}</p>
                  <dl className="pick-levels mono">
                    <div><dt>Money</dt><dd>{cfg.alloc === "custom" ? <input className="auto-num sm" type="number" min={1} step="any" value={custom[t.symbol] ?? t.money} onChange={(e) => setCustom((m) => ({ ...m, [t.symbol]: Math.max(0, Number(e.target.value)) }))} aria-label={`Money for ${t.label}`} /> : money(t.money, curOf(t.broker))}</dd></div>
                    <div><dt>{t.broker === "binance" ? "Leverage" : "Multiplier"}</dt><dd>{t.leverage}x</dd></div>
                    <div><dt>If stopped</dt><dd className="neg">{signed(-t.loss * scale(t))}</dd></div>
                    <div><dt>Min profit / full</dt><dd className="pos-c">{signed(t.profit1 * scale(t))} / {signed(t.profit2 * scale(t))}</dd></div>
                  </dl>
                  <p className="sub">{t.agree ? `${t.agree} other timeframe${t.agree > 1 ? "s" : ""} agree${t.agree > 1 ? "" : "s"}${t.against ? `, ${t.against} disagree` : ""}. ` : ""}Expected in roughly {hrs(t.hours[0])} to {hrs(t.hours[1])}.</p>
                  {t.financingNote && <p className="sub">Overnight financing: {t.financing == null ? t.financingNote : `about ${signed(-t.financing)} over the expected hold (${t.financingNote})`}</p>}
                  {t.opinion && <p className="auto-opinion"><b>News view ({t.stance}):</b> {t.opinion}</p>}
                </article>
              ))}
            </div>
            <div className="day-sum card">
              <div><span className="sub">Money going in</span><b className="mono">{money(totals.money, c)}</b></div>
              <div><span className="sub">Anticipated minimum profit (every trade reaches target 1)</span><b className="pos-c mono">{signed(totals.p1, c)}</b></div>
              <div><span className="sub">If they run to target 2</span><b className="pos-c mono">{signed(totals.p2, c)}</b></div>
              <div><span className="sub">If every stop-loss is hit</span><b className="neg mono">{signed(-totals.loss, c)}</b></div>
            </div>
            {pv.portfolio && (
              <div>
                <p className="sub">If every stop-loss is hit: about −{(pv.portfolio.openRisk + pv.portfolio.newRisk).toFixed(2)} in total{pv.portfolio.pct != null ? ` (${pv.portfolio.pct}% of your account)` : ""}{pv.portfolio.openRisk > 0 ? `; includes −${pv.portfolio.openRisk.toFixed(2)} on trades already open` : ""}.</p>
                {pv.portfolio.warnings.length > 0 && <ul>{pv.portfolio.warnings.map((w, i) => <li key={i} className="warn">{w}</li>)}</ul>}
              </div>
            )}
            {pv.maxOpen != null && <p className="sub">Open trades: {pv.openNow ?? 0} of {pv.maxOpen} allowed at once.</p>}
            <p className="sub">These are targets, not promises: a trade that hits its stop-loss loses the amount shown in red instead.</p>
            {trades.length < cfg.count && <p className="muted">{trades.length} of {cfg.count} trades can be placed now. Viko fills the rest during the first half of your window if more appear.</p>}
            {pv.skipped.length > 0 && <p className="sub">Skipped: {pv.skipped.join(" ")}</p>}
          </>
        )
      )}

      <div className={`card auto-go ${live ? "live" : ""}`}>
        <ul className="auto-rules">
          <li>Every trade gets its stop-loss on the broker the moment it opens.</li>
          <li>The stop-loss trails the price every 5 minutes and only ever moves in your favour: risk halved when the trade is halfway to target 1, at your entry price (no loss possible) at 80% of the way, then locking in half of the best gain after target 1 and at least target 1 later on.</li>
          <li>Nothing is sold at target 1. The whole position takes profit at target 2, or exits on the trailing stop.</li>
          <li>Trades are skipped when big news is due within 3 hours or the news opinion is against them.</li>
          <li>Everything still open is closed when your {HORIZONS.find((h) => h[0] === cfg.horizon)![1]} are up. You can collect early any time.</li>
        </ul>
        {live && <label className="check bn-agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I understand this trades my real money and that I can lose it.</label>}
        {done && <p className="ok-msg">{done}</p>}
        <button className={`btn primary auto-btn ${live ? "sell-btn" : ""}`} disabled={busy || !(cfg.amount > 0) || (cfg.alloc === "custom" && !!pv?.trades.some((t) => !(moneyOf(t) > 0))) || (live && !agree)} onClick={go}>
          {busy ? "Starting…" : live ? `Trade ${money(planned, c)} of real money` : `Start auto-trading ${money(planned, c)} (demo)`}
        </button>
      </div>
    </>
  );
}

function Why({ d, cfg, horizon, onFix }: { d: NonNullable<AutoPreview["diag"]>; cfg: AutoCfg; horizon: string; onFix: (p: Partial<AutoCfg>) => void }) {
  const where = cfg.broker === "both" ? "your brokers" : brokerLabel(cfg.broker);
  const steps: [number, string][] = [
    [d.quality, `market${d.quality === 1 ? "" : "s"} approved by Viko right now${d.examples.length ? ` (${d.examples.join(", ")})` : ""}`],
    [d.time, `of them can reach target 1 within ${horizon}`],
    [d.broker, `of those can be traded on ${where}`],
    [d.news, "have no big news in the next 3 hours"],
  ];
  const stop = steps.findIndex(([n]) => n === 0);
  const fixes: [string, Partial<AutoCfg>][] = [];
  if (!cfg.fallback) fixes.push(["Allow next-best setups", { fallback: true }]);

  if (cfg.broker !== "both") fixes.push(["Use every broker", { broker: "both" }]);
  if (cfg.horizon !== "2m") fixes.push(["Try up to 2 months", { horizon: "2m" }]);
  return (
    <div className="auto-why">
      <p className="sub">Why: Viko narrowed today's picks step by step.</p>
      <ol>{steps.map(([n, t], i) => <li key={i} className={i === stop ? "stop" : i > stop && stop >= 0 ? "dim" : ""}><b className="mono">{n}</b> {t}</li>)}</ol>
      {d.opinionDropped > 0 && <p className="sub">{d.opinionDropped} more were dropped because the news opinion goes against them.</p>}
      {fixes.length > 0 && <div className="auto-fixes">{fixes.slice(0, 3).map(([l, p]) => <button key={l} className="btn" onClick={() => onFix(p)}>{l}</button>)}</div>}
    </div>
  );
}

export function Running({ appKey, onOpen }: { appKey: string; onOpen: (id: string, tf: string) => void }) {
  const [st, setSt] = useState<{ plans: AutoPlan[]; positions: AutoPosition[]; events: AutoEvent[]; now: number } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const load = async (refresh: boolean) => { try { setSt(await auto.state(appKey, refresh)); setErr(""); } catch (e) { setErr((e as Error).message); } };
  useEffect(() => { load(true); return every(() => load(true), 60000); }, [appKey]);
  // Second question when the close would also close a manual trade of yours in the same market (Binance/Bybit net them into one position).
  const [second, setSecond] = useState<{ b: { plan_id?: string; position_id?: string }; msg: string } | null>(null);
  const doClose = async (b: { plan_id?: string; position_id?: string }) => {
    setBusy(b.plan_id ?? b.position_id ?? "");
    try { await auto.close(appKey, b); await load(false); } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  const collect = async (b: { plan_id?: string; position_id?: string }, _what: string) => {
    setBusy(b.plan_id ?? b.position_id ?? ""); setErr("");
    let shared: { label: string; market: string; broker: string; unknown?: boolean }[];
    try { shared = (await auto.closeCheck(appKey, b)).shared; } catch { shared = [{ label: _what, market: _what, broker: "your broker", unknown: true }]; }
    setBusy("");
    if (!shared.length) return doClose(b);
    const known = shared.filter((s) => !s.unknown), unknown = shared.filter((s) => s.unknown);
    setSecond({ b, msg: [
      known.length ? `This also closes your own trade in ${known.map((s) => `${s.market} on ${s.broker}`).join(", ")}: the broker holds more there than Viko opened, and closing closes the whole position in that market.` : "",
      unknown.length ? `Viko couldn't check ${unknown.map((s) => `${s.market} on ${s.broker}`).join(", ")} for a manual trade of yours; if you hold one there, it will be closed too.` : "",
    ].filter(Boolean).join(" ") + " Close anyway?" });
  };
  if (!st) return <p className="muted">{err || "Loading your plans…"}</p>;
  const active = st.plans.filter((p) => p.status === "active");
  const recent = st.plans.filter((p) => p.status !== "active").slice(0, 5);
  const planCard = (p: AutoPlan) => {
    const pos = st.positions.filter((x) => x.plan_id === p.id);
    const c = cur(p.broker);
    const openPnl = pos.filter((x) => x.status === "open").reduce((a, x) => a + (x.last_pnl ?? 0), 0);
    const closedPnl = pos.filter((x) => x.status === "closed").reduce((a, x) => a + (x.pnl ?? 0), 0);
    const total = openPnl + closedPnl;
    return (
      <article key={p.id} className="card auto-plan">
        <div className="pick-head">
          <div>
            <h3>{money(p.amount, c)} on {p.broker === "binance" ? "Binance" : "Deriv"} <span className={`bn-mode ${p.mode === "live" ? "live" : ""}`}>{p.mode === "live" ? "LIVE" : "Demo"}</span></h3>
            <p className="sub">{p.count} trade{p.count > 1 ? "s" : ""}, Viko-approved only, {p.risk} risk. {p.status === "active" ? `Ends in ${left(p.ends_at, st.now)}.` : `Finished ${new Date(p.closed_at ?? p.ends_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}.`}</p>
          </div>
          <div className="auto-total"><span className="sub">{p.status === "active" ? "So far" : "Result"}</span><b className={`mono ${total >= 0 ? "pos-c" : "neg"}`}>{signed(total, c)}</b></div>
        </div>
        {pos.length === 0 && p.status === "active" && <p className="muted">Watching for a Viko-approved setup. New entries until {new Date(p.enter_until).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" })}.</p>}
        {pos.map((x) => (
          <div key={x.id} className={`auto-pos ${x.status}`}>
            <div className="auto-pos-head">
              <button className="link" onClick={() => onOpen(x.symbol, x.tf)}><b>{x.label}</b></button>
              <span className={`tag ${x.dir === "long" ? "ok" : "sell"}`}>{x.dir === "long" ? "Buy" : "Sell"} {x.leverage}x</span>
              {x.t1_hit && <span className="tag ok">Target 1 hit</span>}
              <b className={`mono ${((x.status === "open" ? x.last_pnl : x.pnl) ?? 0) >= 0 ? "pos-c" : "neg"}`}>{signed(x.status === "open" ? x.last_pnl : x.pnl, c)}</b>
            </div>
            <div className="auto-pos-levels mono">
              <span>Entry {fmt(x.entry)}</span><span>Now {fmt(x.last_price ?? x.entry)}</span>
              <span className={x.stop !== x.initial_stop ? "moved" : ""}>Stop {fmt(x.stop)}{x.stop !== x.initial_stop ? " (moved)" : ""}</span>
              <span>Targets {fmt(x.target1)} / {fmt(x.target2)}</span>
            </div>
            {x.status === "open"
              ? <ConfirmButton className="btn" busy={busy === x.id} label={busy === x.id ? "Closing…" : "Collect now"} question={`Close ${x.label} now at the current price and keep the result?`} yes="Yes, close it" onConfirm={() => collect({ position_id: x.id }, `${x.label}`)} />
              : <span className="sub">Closed: {x.close_reason}</span>}
          </div>
        ))}
        {p.status === "active" && <div className="row"><span /><ConfirmButton className="btn" busy={busy === p.id} label={busy === p.id ? "Closing…" : "Collect everything now"} question="Close every trade in this plan now at the current price?" yes="Yes, close them all" onConfirm={() => collect({ plan_id: p.id }, "every trade in this plan")} /></div>}
      </article>
    );
  };
  return (
    <>
      {err && <p className="err">{err}</p>}
      {second && (
        <p className="confirm-box" role="alertdialog" aria-label="Also closes your own trade">
          <span className="confirm-q"><b>Second check:</b> {second.msg}</span>
          <button type="button" className="btn small" onClick={() => setSecond(null)} autoFocus>No, keep everything open</button>
          <button type="button" className="btn small primary danger" onClick={() => { const b = second.b; setSecond(null); void doClose(b); }}>Yes, close anyway</button>
        </p>
      )}
      {active.length === 0 ? <div className="empty-pick"><h3>No plan is running</h3><p>Start one from the Start tab.</p></div> : active.map(planCard)}
      {recent.length > 0 && <><h3 className="pick-sec">Recently finished</h3>{recent.map(planCard)}</>}
      {st.events.length > 0 && (
        <>
          <h3 className="pick-sec">What Viko did</h3>
          <ul className="feed">{st.events.slice(0, 25).map((e) => <li key={e.id}><time>{new Date(e.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</time> {e.message}</li>)}</ul>
        </>
      )}
      <p className="sub">Prices and results refresh every minute while this screen is open. Viko also checks every 5 minutes when it's closed.</p>
    </>
  );
}

type Period = "day" | "week" | "month" | "year";
function periodKey(iso: string, p: Period) {
  const d = new Date(iso);
  if (p === "day") return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  if (p === "month") return d.toLocaleDateString(undefined, { year: "numeric", month: "long" });
  if (p === "year") return String(d.getFullYear());
  const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `Week of ${m.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

export function Results({ appKey }: { appKey: string }) {
  const [rows, setRows] = useState<AutoHistory[] | null>(null);
  const hs = useSelection();
  const [err, setErr] = useState("");
  const [broker, setBroker] = useState<string>("all");
  const [mode, setMode] = useState<string>("all");
  const [period, setPeriod] = useState<Period>("week");
  const reload = () => auto.history(appKey).then((j) => setRows(j.rows)).catch((e) => setErr((e as Error).message));
  useEffect(() => { reload(); }, [appKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const del = async (b: { ids?: string[]; all?: boolean }) => { await auto.deleteHistory(appKey, b); hs.clear(); await reload(); };
  const list = useMemo(() => (rows ?? []).filter((r) => (broker === "all" || r.broker === broker) && (mode === "all" || r.mode === mode)), [rows, broker, mode]);
  const groups = useMemo(() => {
    const m = new Map<string, AutoHistory[]>();
    for (const r of list) { const k = periodKey(r.closed_at, period); m.set(k, [...(m.get(k) ?? []), r]); }
    return [...m.entries()].map(([k, rs]) => ({ k, n: rs.length, invested: rs.reduce((a, r) => a + r.stake, 0), pnl: rs.reduce((a, r) => a + (r.pnl ?? 0), 0), wins: rs.filter((r) => (r.pnl ?? 0) > 0).length }));
  }, [list, period]);
  if (err && !rows) return <p className="err">{err}</p>;
  if (!rows) return <p className="muted">Loading results…</p>;
  const invested = list.reduce((a, r) => a + r.stake, 0), pnl = list.reduce((a, r) => a + (r.pnl ?? 0), 0), wins = list.filter((r) => (r.pnl ?? 0) > 0).length;
  const best = list.reduce<AutoHistory | null>((a, r) => (!a || r.pnl > a.pnl ? r : a), null), worst = list.reduce<AutoHistory | null>((a, r) => (!a || r.pnl < a.pnl ? r : a), null);
  const maxAbs = Math.max(1, ...groups.map((g) => Math.abs(g.pnl)));
  return (
    <>
      {err && <p className="err">{err}</p>}
      <div className="auto-filters">
        <Choice label="Broker" value={broker} options={[["all", "All"], ["binance", "Binance"], ["bybit", "Bybit"], ["mt5", "MT5"], ["deriv", "Deriv"]]} onChange={setBroker} />
        <Choice label="Account" value={mode} options={[["all", "All"], ["demo", "Demo"], ["live", "Live"]]} onChange={setMode} />
        <Choice label="Group by" value={period} options={[["day", "Day"], ["week", "Week"], ["month", "Month"], ["year", "Year"]]} onChange={setPeriod} />
      </div>
      {list.length === 0 ? <div className="empty-pick"><h3>No finished trades yet</h3><p>Results appear here as soon as the first auto-trade closes.</p></div> : (
        <>
          <div className="auto-kpis">
            <div className="card"><span className="sub">Money put in</span><b className="mono">{invested.toFixed(2)}</b></div>
            <div className="card"><span className="sub">Profit / loss</span><b className={`mono ${pnl >= 0 ? "pos-c" : "neg"}`}>{signed(pnl)}</b></div>
            <div className="card"><span className="sub">Return</span><b className={`mono ${pnl >= 0 ? "pos-c" : "neg"}`}>{invested ? `${pnl >= 0 ? "+" : "−"}${Math.abs(pnl / invested * 100).toFixed(1)}%` : "–"}</b></div>
            <div className="card"><span className="sub">Trades won</span><b className="mono">{wins} of {list.length} ({Math.round(wins / list.length * 100)}%)</b></div>
            <div className="card"><span className="sub">Best trade</span><b className="mono pos-c">{best ? `${best.label} ${signed(best.pnl)}` : "–"}</b></div>
            <div className="card"><span className="sub">Worst trade</span><b className="mono neg">{worst ? `${worst.label} ${signed(worst.pnl)}` : "–"}</b></div>
          </div>
          <p className="sub">Amounts are in each broker's currency (USDT on Binance, USD on Deriv), which are about equal.</p>
          <table className="tbl auto-periods">
            <thead><tr><th>{period[0].toUpperCase() + period.slice(1)}</th><th className="r">Trades</th><th className="r">Put in</th><th className="r">Won</th><th>Profit / loss</th></tr></thead>
            <tbody>{groups.map((g) => (
              <tr key={g.k} style={{ cursor: "default" }}>
                <td>{g.k}</td><td className="r mono">{g.n}</td><td className="r mono">{g.invested.toFixed(2)}</td><td className="r mono">{Math.round(g.wins / g.n * 100)}%</td>
                <td><span className="pl-bar"><i className={g.pnl >= 0 ? "up" : "down"} style={{ width: `${Math.abs(g.pnl) / maxAbs * 100}%` }} /></span><b className={`mono ${g.pnl >= 0 ? "pos-c" : "neg"}`}>{signed(g.pnl)}</b></td>
              </tr>
            ))}</tbody>
          </table>
          <h3 className="pick-sec">Every finished trade</h3>
          <HistoryBar count={list.length} selected={[...hs.sel]} allSelected={hs.sel.size === list.length && list.length > 0} onSelectAll={(on) => hs.setAll(list.map((r) => r.id), on)} onDelete={(b) => del(b.all ? { ids: list.map((r) => r.id) } : b)} />
          <table className="tbl compact hist-tbl">
            <thead><tr><th aria-label="Select" /><th>Closed</th><th>Market</th><th>Side</th><th className="r">Put in</th><th>How it ended</th><th className="r">Result</th><th aria-label="Delete" /></tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.id} style={{ cursor: "default" }} className={hs.has(r.id) ? "picked" : ""}>
                <td><input type="checkbox" checked={hs.has(r.id)} onChange={() => hs.toggle(r.id)} aria-label={`Select ${r.label}`} /></td>
                <td>{new Date(r.closed_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}<span className="sub">{r.broker} {r.mode}</span></td>
                <td>{r.label}<span className="sub">{r.tf}</span></td><td>{r.dir === "long" ? "Buy" : "Sell"} {r.leverage}x</td>
                <td className="r mono">{r.stake.toFixed(2)}</td><td>{r.close_reason}</td><td className={`r mono ${r.pnl >= 0 ? "pos-c" : "neg"}`}>{signed(r.pnl)}</td>
                <td><ConfirmButton className="link" label="Delete" question="Delete this result from the history?" yes="Yes, delete" onConfirm={() => { setErr(""); del({ ids: [r.id] }).catch((e) => setErr((e as Error).message)); }} /></td>
              </tr>
            ))}</tbody>
          </table>
        </>
      )}
    </>
  );
}

function Connect({ appKey }: { appKey: string }) {
  const [res, setRes] = useState<Record<string, string>>({});
  const test = async (broker: string, mode: string) => {
    const k = `${broker}-${mode}`;
    setRes((r) => ({ ...r, [k]: "Checking…" }));
    try { const j = await auto.connect(appKey, broker, mode); setRes((r) => ({ ...r, [k]: `Connected. Balance ${j.balance.toFixed(2)} ${j.currency}${j.account ? ` (account ${j.account})` : ""}.` })); }
    catch (e) { setRes((r) => ({ ...r, [k]: (e as Error).message })); }
  };
  const row = (broker: string, mode: string, label: string) => {
    const k = `${broker}-${mode}`, v = res[k];
    return <li key={k}><button className="btn" onClick={() => test(broker, mode)}>Test {label}</button> <span className={v?.startsWith("Connected") ? "pos-c" : v && v !== "Checking…" ? "neg" : "sub"}>{v ?? ""}</span></li>;
  };
  return (
    <>
      <div className="card">
        <h3>Check your connections</h3>
        <ul className="auto-tests">{row("binance", "demo", "Binance demo")}{row("binance", "live", "Binance live")}{row("bybit", "demo", "Bybit demo")}{row("bybit", "live", "Bybit live")}{row("mt5", "demo", "MT5 demo")}{row("mt5", "live", "MT5 real")}{row("deriv", "demo", "Deriv demo")}{row("deriv", "live", "Deriv real")}</ul>
        <p className="sub">Step-by-step setup for every broker is on the Brokers page. Set up alerts for trade opens and closes on the Alerts page.</p>
      </div>
      <div className="card bn-steps">
        <h3>Binance</h3>
        <ol className="install-steps">
          <li><b>Demo:</b> sign in at <a href="https://demo.binance.com" target="_blank" rel="noreferrer">demo.binance.com</a> → profile icon → <b>Demo Trading API</b> → <b>Create API</b>. Tick <b>Enable Futures</b>. Copy both keys.</li>
          <li><b>Live:</b> on binance.com → profile → <b>API Management</b> → <b>Create API</b>. Tick <b>Enable Futures</b>, leave <b>Enable Withdrawals off</b>. Move USDT into your <b>USDⓈ-M Futures</b> wallet.</li>
          <li>Open your <a href="https://supabase.com/dashboard/project/fkrgiaeglingmogcsyik/functions/secrets" target="_blank" rel="noreferrer">Supabase secrets page</a> and add <code>BINANCE_DEMO_KEY</code>, <code>BINANCE_DEMO_SECRET</code> (and later <code>BINANCE_LIVE_KEY</code>, <code>BINANCE_LIVE_SECRET</code>).</li>
        </ol>
      </div>
      <div className="card bn-steps">
        <h3>Deriv</h3>
        <ol className="install-steps">
          <li>Sign in at <a href="https://developers.deriv.com" target="_blank" rel="noreferrer">developers.deriv.com</a> with your Deriv login. Open the <b>Dashboard</b> and register a new application of type <b>PAT</b> (personal access token). Copy its <b>App ID</b>.</li>
          <li>Still in the dashboard, generate a <b>token</b> for that app with the <b>trade</b> scope. Copy it.</li>
          <li>Add two secrets on the <a href="https://supabase.com/dashboard/project/fkrgiaeglingmogcsyik/functions/secrets" target="_blank" rel="noreferrer">Supabase secrets page</a>: <code>DERIV_APP_ID</code> and <code>DERIV_TOKEN</code>. One token covers both your demo and your real account.</li>
          <li>For real money, you need a real Deriv <b>Options</b> account with funds (deposit with M-Pesa in Deriv's cashier). Your demo account comes with practice money already.</li>
        </ol>
      </div>
      <p className="ctx-note">Keys and tokens go only into Supabase secrets. Never paste them into chat, email, or this app.</p>
    </>
  );
}
