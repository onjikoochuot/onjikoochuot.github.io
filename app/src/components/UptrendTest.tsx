import { useCallback, useEffect, useState } from "react";
import { fmt } from "../engine/analyze";
import { paper, type PaperTrade, type UptrendState } from "../lib/api";
import { every } from "../lib/poll";

const CENTS = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (x: number) => `${x < -0.004 ? "−" : ""}${CENTS.format(Math.abs(x))}`;
/** Result of a finished trade in R: money made divided by the money risked at the start (entry to first stop, times size). */
const rOf = (t: PaperTrade) => { const risk = t.qty * Math.abs(t.entry - t.initial_stop); return risk > 0 ? Number(t.realized) / risk : null; };

/** The Uptrend rule paper test: its own account, separate from the main paper account above (nothing here touches it). */
export default function UptrendTest({ appKey, onOpenMarket }: { appKey: string; onOpenMarket: (id: string) => void }) {
  const [st, setSt] = useState<UptrendState | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => { try { setSt(await paper.uptrendState(appKey)); setErr(""); } catch (e) { setErr((e as Error).message); } }, [appKey]);
  useEffect(() => { load(); return every(load, 120_000); }, [load]);

  if (!st) return <div className="card"><h3>Uptrend rule: paper test</h3><p className="ctx-note">{err || "Loading…"}</p></div>;
  const acc = st.account;
  if (!acc) return <div className="card"><h3>Uptrend rule: paper test</h3><p className="ctx-note">The test account has not been set up yet.</p></div>;
  const rs = st.closed.map(rOf).filter((x): x is number => x !== null);
  const avgR = rs.length ? rs.reduce((s, v) => s + v, 0) / rs.length : null;
  const wins = st.closed.filter((t) => Number(t.realized) > 0).length;
  const openPnl = st.open.reduce((s, t) => s + ((t.last_price ?? t.entry) - t.entry) * t.qty_open, 0);
  return (
    <div className="card uptrend-test">
      <h3>Uptrend rule: paper test {!acc.uptrend_test && <span className="tag watch">switched off</span>}</h3>
      <p className="ctx-note">A separate $10,000 pretend account, not part of the account above. Buys stocks, indices and funds on the daily chart when the last close is above the 200-day average (EMA200), stop 2.95 x ATR below, one position per market, at most 5 open and 2 per group, {acc.risk_pct}% risk per trade. Lab expectation: about +0.26R per trade after costs, about 43% winners. Too few trades yet to judge until about 100 have closed.</p>
      {err && <p className="err">{err}</p>}
      <div className="stats">
        <div><span className="mono big">{money(Number(acc.balance) + openPnl)}</span><span>account value (started {money(Number(acc.starting_balance))})</span></div>
        <div><span className="mono big">{st.open.length}/5</span><span>open trades</span></div>
        <div><span className="mono big">{st.closed.length}</span><span>closed trades{st.closed.length ? `, ${Math.round((wins / st.closed.length) * 100)}% winners` : ""}</span></div>
        <div><span className={`mono big ${avgR === null ? "" : avgR >= 0 ? "bull" : "bear"}`}>{avgR === null ? "–" : `${avgR >= 0 ? "+" : ""}${avgR.toFixed(2)}R`}</span><span>average per closed trade (lab: +0.26R)</span></div>
      </div>
      {st.open.length > 0 && <div className="tbl-wrap"><table className="tbl compact"><thead><tr><th>Market</th><th className="r">Entry</th><th className="r">Now</th><th className="r">Stop</th><th className="r">Target 2</th><th>Opened</th></tr></thead>
        <tbody>{st.open.map((t) => <tr key={t.id}><td><button className="link" onClick={() => onOpenMarket(t.symbol)}>{t.label}</button></td><td className="r mono">{fmt(t.entry)}</td><td className="r mono">{fmt(t.last_price ?? t.entry)}</td><td className="r mono bear">{fmt(t.stop)}</td><td className="r mono bull">{fmt(t.target2)}</td><td className="mono">{t.opened_at.slice(5, 10)}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
