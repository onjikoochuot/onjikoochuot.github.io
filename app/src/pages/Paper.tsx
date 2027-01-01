import { useEffect, useRef, useState, type FormEvent } from "react";
import ConfirmButton from "../components/Confirm";
import { useBackClose } from "../lib/hist";
import { getCandles } from "../lib/api";
import { call, money, parsePrice, px, type State, type Trade } from "../lib/wb";
import { MARKETS } from "../wb/strategies";
import { sideCost } from "../wb/engine";
import { R_MONEY } from "../wb/paper";
import { playOut, type Sim } from "../wb/sim";
import { Empty, Facts, Msg, TradeCard } from "./parts";

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const SETUPS = ["Breakout", "Pullback in a trend", "Reversal", "News reaction", "Elliott or Wyckoff reading", "Other"];
/** "What usually happens to a trade like this": 10,000 plays on the market's own recent moves. Runs on the phone; loads prices once. */
function PlayOut({ market, dir, stop, target, now }: { market: string; dir: 1 | -1; stop: string; target: string; now?: number }) {
  const k = [market, dir, stop, target].join(), cur = useRef(k); cur.current = k;
  const [r, setR] = useState<{ k: string; s?: Sim; at?: number; err?: string } | null>(null), [busy, setBusy] = useState(false), hit = r?.k === k ? r : null;
  const go = async () => {
    setBusy(true);
    try {
      const b = await getCandles(MARKETS[market]!.live, "1h"), at = now ?? b[b.length - 1]!.c, s = parsePrice(stop, at), t = target.trim() ? parsePrice(target, at) : null;
      if (cur.current !== k) return;
      if (!(s > 0) || dir * (at - s) <= 0) return setR({ k, err: `Enter a stop ${dir > 0 ? "below" : "above"} the price (${px(at)}) first.` });
      if (t !== null && !(dir * (t - at) > 0)) return setR({ k, err: `The target must be ${dir > 0 ? "above" : "below"} the price (${px(at)}), or empty.` });
      const x = playOut(b, market, { dir, entry: at, stop: s, target: t }); setR(x ? { k, s: x, at } : { k, err: "Not enough price history to play this out." });
    } catch { if (cur.current === k) setR({ k, err: "Couldn't load prices. Try again." }); } finally { setBusy(false); }
  };
  const s = hit?.s;
  return <div className="wb-sim"><button type="button" className="btn" disabled={busy} onClick={go}>{busy ? "Playing it out…" : "Play this trade 10,000 times"}</button>
    <div aria-live="polite">{hit?.err && <p className="fine bear">{hit.err}</p>}
      {s && <><p><b>It made money {Math.round(s.win * 100)} times in 100.</b> {s.mean > -0.02 ? "On average it came out about even after costs." : `On average it lost $${Math.abs(s.mean * R_MONEY).toFixed(2)} a trade after costs.`}</p>
        <Facts rows={[["Average win", money(s.avgWin * R_MONEY)], ["Average loss", money(s.avgLoss * R_MONEY)], ["Worst 1 in 100", `${money(s.bad * R_MONEY)} or worse`], ["Hit the stop", `${Math.round(s.stop * 100)}%`], ...(target.trim() ? [["Hit the target", `${Math.round(s.target * 100)}%`] as [string, string]] : []), ["Losses in a row", `expect ${s.streak} in 100 trades`]]} />
        <p className="fine">From {px(hit!.at)}{now ? "" : ", the last price because the market is closed"}, held up to 10 days, on shuffled moves of the last {s.days} trading days with the trend taken out and ups and downs made equal. It shows what your stop and target do. It can't tell you if your direction is right.</p></>}</div></div>;
}
function Ticket({ appKey, done, cancel }: { appKey: string; done: (m: string) => void; cancel: () => void }) {
  const [market, setMarket] = useState("eurusd"), [dir, setDir] = useState<1 | -1>(1), [stop, setStop] = useState(""), [target, setTarget] = useState(""), [setup, setSetup] = useState(""), [reason, setReason] = useState(""), [q, setQ] = useState<{ m: string; price?: number; err?: string } | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), id = useRef(newId()), box = useRef<HTMLHeadingElement>(null);
  useEffect(() => { box.current?.focus(); }, []);
  const dirty = !!(stop || target || reason.trim());
  useBackClose(true, cancel);
  useEffect(() => { let on = true; const go = () => call<{ price: number }>(appKey, "manual-quote", { market }).then((r) => on && setQ({ m: market, price: r.price })).catch((e) => on && setQ({ m: market, err: (e as Error).message })); setQ(null); void go(); const h = setInterval(go, 60_000); return () => { on = false; clearInterval(h); }; }, [market, appKey]);
  const now = q?.m === market ? q.price : undefined, s = parsePrice(stop, now), t = parsePrice(target, now), risk = now && s > 0 ? dir * (now - s) : 0, cost = now && risk > 0 ? (2 * sideCost(market, Date.now() / 1000, "normal", now) * now) / risk : 0;
  const send = async (e: FormEvent) => {
    e.preventDefault(); if (busy) return; setErr("");
    if (!(s > 0)) return setErr(stop.trim() ? "Check the stop price. Use digits and one decimal point." : "Enter a stop price. Every trade needs one."); if (target.trim() && !(t > 0)) return setErr("Check the target price, or leave it empty."); if (!setup) return setErr("Choose the setup."); if (reason.trim().length < 10) return setErr("Write your reason in at least 10 characters. You'll check it later.");
    setBusy(true);
    try { const r = await call<{ trade: Trade }>(appKey, "manual-open", { market, dir, stop: s, target: target.trim() ? t : null, setup, reason, client_id: id.current }); id.current = newId(); done(`${r.trade.dir > 0 ? "Buy" : "Sell"} ${MARKETS[r.trade.market]!.label} is placed. It opens at the next price, within 5 to 20 minutes.`); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (
    <form className="card wb-form" onSubmit={send} noValidate>
      <h3 ref={box} tabIndex={-1}>New paper trade</h3>
      <label>Market<select value={market} onChange={(e) => { setMarket(e.target.value); setStop(""); setTarget(""); }}>{Object.entries(MARKETS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}</select></label>
      <p className="wb-q" aria-live="polite">{!q ? "Getting the price…" : q.err ? <span className="bear">{q.err}</span> : <>Price now: <b className="mono">{px(q.price)}</b></>}</p>
      <div className="seg big-seg" role="group" aria-label="Direction"><button type="button" aria-pressed={dir > 0} className={dir > 0 ? "on buy" : ""} onClick={() => setDir(1)}>Buy</button><button type="button" aria-pressed={dir < 0} className={dir < 0 ? "on sell" : ""} onClick={() => setDir(-1)}>Sell</button></div>
      <div className="wb-two"><label>Stop price<input inputMode="decimal" autoComplete="off" value={stop} onChange={(e) => setStop(e.target.value)} /></label><label>Target price (optional)<input inputMode="decimal" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} /></label></div>
      {now && s > 0 && (risk > 0 ? <p className="fine">If the stop is hit you lose about ${(R_MONEY * (1 + cost)).toFixed(0)}, costs included.{t > 0 && dir * (t - now) > 0 ? ` If the target is hit you make about $${(R_MONEY * ((dir * (t - now)) / risk - cost)).toFixed(0)}.` : ""}</p> : <p className="fine bear">The stop must be {dir > 0 ? "below" : "above"} the price.</p>)}
      <PlayOut market={market} dir={dir} stop={stop} target={target} now={now} />
      <label>Setup<select value={setup} onChange={(e) => setSetup(e.target.value)}><option value="">Choose one</option>{SETUPS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Why this trade, and what would prove you wrong?<textarea rows={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="wb-actions">{dirty ? <ConfirmButton label="Cancel" question="Discard what you typed?" yes="Discard" onConfirm={cancel} /> : <button type="button" className="btn" onClick={cancel}>Cancel</button>}<button className="btn primary" disabled={busy || !now}>{busy ? "Opening…" : "Open paper trade"}</button></div>
    </form>
  );
}
export default function Paper({ d, appKey, reload }: { d: State; appKey: string; reload: () => Promise<void> }) {
  const [form, setForm] = useState(false), [tab, setTab] = useState<"open" | "closed">("open"), [who, setWho] = useState<"all" | "strategy" | "manual">("all"), [msg, setMsg] = useState<{ m: string; bad?: boolean } | null>(null), [busy, setBusy] = useState(""), [more, setMore] = useState(20);
  const all = (tab === "open" ? d.open : d.closed).filter((t) => who === "all" || t.ledger === who);
  const close = async (t: Trade) => { setBusy(t.id); try { const r = await call<{ trade: Trade }>(appKey, "manual-close", { id: t.id }), l = MARKETS[t.market]!.label; setMsg({ m: r.trade.status === "cancelled" ? `${l}: cancelled before it opened.` : r.trade.status === "closed" ? `${l} was already closed.` : `${l} closes at the next price, within 5 to 20 minutes.` }); } catch (e) { setMsg({ m: (e as Error).message, bad: true }); } finally { setBusy(""); void reload(); } };
  return (
    <section className="view">
      <div className="view-head"><div><h2>Paper trades</h2><p>Strategy trades run by themselves. Your own trades are kept in a separate record and compared with random entries.</p></div>{!form && <button type="button" className="btn primary" onClick={() => { setForm(true); setMsg(null); }}>New trade</button>}</div>
      {msg && <Msg {...msg} />}
      {form && <Ticket appKey={appKey} cancel={() => setForm(false)} done={(m) => { setForm(false); setMsg({ m }); setTab("open"); setWho("all"); void reload(); }} />}
      <div className="wb-filter"><div className="seg" role="group" aria-label="Show">{(["open", "closed"] as const).map((x) => <button type="button" key={x} aria-pressed={tab === x} className={tab === x ? "on" : ""} onClick={() => { setTab(x); setMore(20); }}>{x === "open" ? `Open (${d.open.length})` : `Closed (${d.closed.length})`}</button>)}</div>
        <div className="seg" role="group" aria-label="Whose trades">{([["all", "All"], ["strategy", "Strategies"], ["manual", "Yours"]] as const).map(([k, l]) => <button type="button" key={k} aria-pressed={who === k} className={who === k ? "on" : ""} onClick={() => setWho(k)}>{l}</button>)}</div></div>
      {all.length ? <ul className="wb-list">{all.slice(0, more).map((t) => <TradeCard key={t.id} t={t}>{t.ledger === "manual" && <><p className="wb-reason">“{t.reason}”</p>{t.close_asked_t && t.status === "open" ? <p className="fine">Closing at the next price…</p> : t.status !== "closed" && <ConfirmButton label={t.status === "pending" ? "Cancel trade" : "Close trade"} question={t.status === "pending" ? `Cancel ${MARKETS[t.market]!.label} before it opens?` : `Close ${MARKETS[t.market]!.label} at the next price?`} yes={t.status === "pending" ? "Cancel it" : "Close it"} busy={busy === t.id} onConfirm={() => close(t)} />}</>}</TradeCard>)}</ul>
        : <Empty title={tab === "open" ? "No open trades" : "No closed trades yet"}>{who === "manual" ? "Tap New trade to record one of your own." : "Strategy trades appear here by themselves."}</Empty>}
      {(d.cancelled ?? []).length > 0 && tab === "closed" && who !== "strategy" && <details className="card wb-text"><summary>Cancelled trades ({d.cancelled!.length})</summary><ul>{d.cancelled!.map((t) => <li key={t.id}>{MARKETS[t.market]?.label}: {t.how}.</li>)}</ul></details>}
      {all.length > more && <button type="button" className="btn" onClick={() => setMore(more + 40)}>Show more</button>}
    </section>
  );
}
