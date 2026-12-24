import { useState } from "react";
import { call, rFmt, when, type State, type Trade } from "../lib/wb";
import { MARKETS } from "../wb/strategies";
import { stats } from "../wb/paper";
import { Empty, Facts, stratName, tone } from "./parts";

function NoteBox({ t, appKey, reload }: { t: Trade; appKey: string; reload: () => Promise<void> }) {
  const [v, setV] = useState(t.note ?? ""), [st, setSt] = useState("");
  const saveIt = async () => { setSt("Saving…"); try { await call(appKey, "manual-note", { id: t.id, note: v }); setSt("Saved."); void reload(); } catch (e) { setSt((e as Error).message); } };
  return <li className="card"><div className="wb-trade-top"><div><b>{t.dir > 0 ? "Buy" : "Sell"} {MARKETS[t.market]!.label}</b><span className="sub">{t.setup}, {when(t.entry_t)}</span></div><b className={`mono ${tone(t.net_r)}`}>{rFmt(t.net_r)}</b></div>
    <p className="wb-reason">“{t.reason}”</p>{t.random_r != null && t.gross_r != null && <p className="fine">Before costs you made {rFmt(t.gross_r)}. The same trade opened at other times in the weeks before averaged {rFmt(t.random_r)}.</p>}
    <label className="wb-label">What did you learn?<textarea rows={2} maxLength={2000} value={v} onChange={(e) => { setV(e.target.value); setSt(""); }} /></label><div className="wb-actions"><span className="sub" role="status">{st}</span><button type="button" className="btn" disabled={v === (t.note ?? "") || st === "Saving…"} onClick={saveIt}>Save note</button></div></li>;
}
export default function Review({ d, appKey, reload }: { d: State; appKey: string; reload: () => Promise<void> }) {
  const [more, setMore] = useState(20);
  const mine = d.closed.filter((t) => t.ledger === "manual"), st = stats(mine.map((t) => ({ entry_t: t.entry_t, net_r: t.net_r! }))), cmp = mine.filter((t) => t.random_r != null), edge = cmp.length ? cmp.reduce((a, t) => a + t.gross_r! - t.random_r!, 0) / cmp.length : null;
  const weeks = new Map<number, Trade[]>(); for (const t of d.closed) { const x = new Date(t.exit_t! * 1000); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); weeks.set(+x, [...(weeks.get(+x) ?? []), t]); }
  const say = st.n < 30 ? `${st.n} of 30 trades. Too few to say anything yet.` : st.t >= 2 ? "Your trades are making money by more than luck would explain. Keep going, and keep the same rules." : st.t <= -2 ? "Your trades are losing by more than bad luck would explain. Stop and change something." : "So far your results can't be told apart from luck.";
  return (
    <section className="view">
      <div className="view-head"><div><h2>Review</h2><p>What happened, week by week, and whether your own trades beat random ones.</p></div></div>
      <h3 className="wb-h">Weeks</h3>
      {weeks.size ? <div className="card tbl-wrap"><table className="tbl compact wb-cmp"><thead><tr><th>Week of</th><th className="r">Trades</th><th className="r">Strategies</th><th className="r">You</th></tr></thead><tbody>{[...weeks].sort((a, b) => b[0] - a[0]).slice(0, 26).map(([w, x]) => { const sum = (l: string) => { const q = x.filter((t) => t.ledger === l); return q.length ? q.reduce((a, t) => a + t.net_r!, 0) : null; }; return <tr key={w}><td>{new Date(w).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</td><td className="r mono">{x.length}</td><td className={`r mono ${tone(sum("strategy"))}`}>{rFmt(sum("strategy"))}</td><td className={`r mono ${tone(sum("manual"))}`}>{rFmt(sum("manual"))}</td></tr>; })}</tbody></table></div> : <Empty title="Nothing to review yet">The first week appears when a paper trade closes.</Empty>}
      <h3 className="wb-h">Your own trades</h3>
      <div className="card wb-text"><p>{say}</p>{st.n > 0 && <Facts rows={[["Closed", st.n], ["Average, after costs", rFmt(st.mean)], ["Winning", `${Math.round(st.win * 100)}%`], ["Better than random, before costs", edge == null ? "–" : rFmt(edge)]]} />}</div>
      {mine.length > 0 && <ul className="wb-list">{mine.slice(0, more).map((t) => <NoteBox key={t.id} t={t} appKey={appKey} reload={reload} />)}</ul>}
      {mine.length > more && <button type="button" className="btn" onClick={() => setMore(more + 30)}>Show more</button>}
      <h3 className="wb-h">What changed</h3>
      {d.events.length ? <ul className="wb-rows card">{d.events.map((e) => <li key={e.id}><div><b>{e.strategy_id ? stratName(e.strategy_id) : "Automatic trades"}</b><span className="sub">{e.message}</span></div><span className="sub">{when(Date.parse(e.at) / 1000)}</span></li>)}</ul> : <Empty title="No changes yet">Passed, killed, stopped and paused strategies are listed here.</Empty>}
    </section>
  );
}
