import { useState } from "react";
import ConfirmButton from "../components/Confirm";
import { call, LAB, rFmt, when, type State, type Strat, type Trade } from "../lib/wb";
import { MARKETS, STRATEGIES } from "../wb/strategies";
import { RULES, stats } from "../wb/paper";
import { Empty, Msg, Note, StatusChip, tone } from "./parts";

/** Running total in R, drawn from the first closed trade. */
export function Curve({ x }: { x: Trade[] }) {
  if (x.length < 2) return null;
  const s = [...x].sort((a, b) => a.exit_t! - b.exit_t!); let c = 0; const v = [0, ...s.map((t) => (c += t.net_r ?? 0))], hi = Math.max(...v), lo = Math.min(...v), sp = hi - lo || 1, y = (q: number) => 6 + (1 - (q - lo) / sp) * 68;
  return <svg className="wb-curve" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label={`Running total after ${x.length} trades: ${rFmt(c)}`}><line x1="0" x2="300" y1={y(0)} y2={y(0)} /><polyline points={v.map((q, i) => `${(i / (v.length - 1)) * 300},${y(q)}`).join(" ")} /></svg>;
}
function Card({ s, trades, appKey, done }: { s: Strat; trades: Trade[]; appKey: string; done: (m: string, bad?: boolean) => void }) {
  const x = STRATEGIES.find((q) => q.id === s.id)!, lab = LAB.rows.find((r) => r.id === s.id)!, st = stats(trades.map((t) => ({ entry_t: t.entry_t, net_r: t.net_r! }))), live = s.status === "testing" || s.status === "passed", [busy, setBusy] = useState(false);
  const stop = async () => { setBusy(true); try { await call(appKey, "strategy-stop", { id: s.id }); done(`${x.name} is stopped.`); } catch (e) { done((e as Error).message, true); } finally { setBusy(false); } };
  return (
    <li className="card wb-strat">
      <div className="wb-trade-top"><h3>{x.name}</h3><StatusChip s={s.status} /></div>
      <p>{x.rule}</p>
      <p className="fine">{x.markets.map((m) => MARKETS[m]!.label === MARKETS[m]!.feed ? MARKETS[m]!.label : `${MARKETS[m]!.label} (prices: ${MARKETS[m]!.feed})`).join(", ")}. Started {when(Date.parse(s.started_at) / 1000)}.</p>
      <table className="tbl compact wb-cmp"><thead><tr><th></th><th className="r">Backtest</th><th className="r">Paper</th></tr></thead><tbody>
        <tr><td>Trades</td><td className="r mono">{lab.n.toLocaleString()}</td><td className="r mono">{st.n}</td></tr>
        <tr><td>Average, after costs</td><td className="r mono">{rFmt(lab.net, 3)}</td><td className={`r mono ${st.n ? tone(st.mean) : ""}`}>{st.n ? rFmt(st.mean, 3) : "–"}</td></tr>
        <tr><td>Winning trades</td><td className="r mono">{Math.round(lab.win * 100)}%</td><td className="r mono">{st.n ? `${Math.round(st.win * 100)}%` : "–"}</td></tr>
        <tr><td>t</td><td className="r mono">{lab.t.toFixed(2)}</td><td className="r mono">{st.n > 1 ? st.t.toFixed(2) : "–"}</td></tr></tbody></table>
      {lab.holdout && <p className="fine">Backtest: 2023 to 2024. On the newer sealed prices it made only {rFmt(lab.holdout.net, 3)} a trade, t {lab.holdout.t.toFixed(2)}.</p>}
      <Curve x={trades} />
      {live && st.n < RULES.killFrom && <div className="wb-prog"><div role="progressbar" aria-label="Trades until the first verdict" aria-valuemin={0} aria-valuemax={RULES.killFrom} aria-valuenow={st.n}><i style={{ width: `${(st.n / RULES.killFrom) * 100}%` }} /></div><span className="sub">{st.n} of {RULES.killFrom} trades before the rules can judge it, about {Math.max(1, Math.round((RULES.killFrom - st.n) / lab.perWeek))} weeks</span></div>}
      {!live && <Note>{s.status_reason}</Note>}
      {live && <ConfirmButton label="Stop testing" question={`Stop ${x.name}? It can't be restarted.`} yes="Stop it" busy={busy} onConfirm={stop} className="btn ghost" />}
    </li>
  );
}
export default function Strategies({ d, appKey, reload }: { d: State; appKey: string; reload: () => Promise<void> }) {
  const [msg, setMsg] = useState<{ m: string; bad?: boolean } | null>(null), [busy, setBusy] = useState(false);
  const done = (m: string, bad?: boolean) => { setMsg({ m, bad }); void reload(); };
  const pause = async (p: boolean) => { setBusy(true); try { await call(appKey, "pause", { paused: p }); done(p ? "New automatic trades are paused. Open ones still run to their exit." : "Automatic paper trades are on again."); } catch (e) { done((e as Error).message, true); } finally { setBusy(false); } };
  return (
    <section className="view">
      <div className="view-head"><div><h2>Strategies</h2><p>Nasdaq momentum passed the lab, but weakly. The others failed it and run unproven. Expect them to go nowhere or lose slowly.</p></div></div>
      {msg && <Msg {...msg} />}
      {d.strategies.length ? <ul className="wb-list">{d.strategies.map((s) => <Card key={s.id} s={s} appKey={appKey} done={done} trades={d.closed.filter((t) => t.strategy_id === s.id)} />)}</ul> : <Empty title="No strategies yet">Strategies come from the lab.</Empty>}
      <div className="card wb-text"><h3>How a verdict is made</h3><p>Nobody can pass a strategy by hand. The numbers decide:</p><ul><li>Killed if t is {RULES.killT} or lower from trade {RULES.killFrom} on, or {RULES.killLateT} or lower from trade {RULES.killLate} on.</li><li>Passed if t reaches {RULES.passT} from trade {RULES.passFrom} on.</li><li>Anything else keeps testing.</li></ul><p className="fine">t measures how unlikely a result is to be luck. These have such small edges in the backtest that paper trading can kill them, but would need years to prove them.</p></div>
      <div className="card wb-pause"><div><b>Automatic paper trades are {d.state.paused ? "paused" : "on"}</b><span className="sub">Paper money only. Open trades always run to their exit.</span></div>{d.state.paused ? <button type="button" className="btn primary" disabled={busy} onClick={() => pause(false)}>Resume</button> : <ConfirmButton label="Pause" question="Pause all new automatic trades?" yes="Pause" busy={busy} onConfirm={() => pause(true)} />}</div>
    </section>
  );
}
