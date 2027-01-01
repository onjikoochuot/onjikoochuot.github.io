import type { State } from "../lib/wb";
import { ago, money, rFmt } from "../lib/wb";
import { MARKETS, STRATEGIES } from "../wb/strategies";
import { R_MONEY, START_ACCOUNT } from "../wb/paper";
import { Empty, Note, StatusChip, TradeCard, tone } from "./parts";

const NEXT: Record<string, string> = { S3a: "Weekdays 08:00 to 15:00 Berlin", S1e: "Last weekday of the month, 16:00 to 19:00 London", S4b: "Every weekday from the New York close to 09:00 next morning", S6a: "Weekdays 10:00 to 16:00 New York, on days that move more than normal" };
export default function Today({ d }: { d: State }) {
  const stale = !d.state.last_tick || d.at - Date.parse(d.state.last_tick) > 40 * 60000;
  const running = d.strategies.filter((s) => s.status === "testing" || s.status === "passed");
  const doneR = d.closed.reduce((a, t) => a + (t.net_r ?? 0), 0), openR = d.open.reduce((a, t) => a + (t.net_r ?? 0), 0), midnight = new Date(d.at).setHours(0, 0, 0, 0) / 1000;
  const today = d.closed.filter((t) => (t.exit_t ?? 0) >= midnight), todayR = today.reduce((a, t) => a + (t.net_r ?? 0), 0);
  const eq = START_ACCOUNT + (doneR + openR) * R_MONEY;
  return (
    <section className="view">
      <div className="view-head"><div><h2>Today</h2><p>Paper money only. Each trade risks $50 of a $10,000 practice account (1R = $50).</p></div></div>
      {stale && <Note kind="bad">Automatic checks have stopped. Last check: {ago(d.state.last_tick, d.at)}. Open trades aren't being updated, so don't trust the prices below.</Note>}
      {d.state.paused && <Note>New automatic trades are paused. Resume them on the Strategies page.</Note>}
      {!stale && d.state.errors.length > 0 && <Note kind="bad">The last check found a problem. {d.state.errors[0]}.{d.state.errors.length > 1 ? ` And ${d.state.errors.length - 1} more.` : ""} It tries again within half an hour.</Note>}
      <div className="wb-strip card">
        <div><span className="sub">Practice account</span><b className="mono">${eq.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></div>
        <div><span className="sub">Closed today</span><b className={`mono ${tone(todayR)}`}>{today.length ? rFmt(todayR) : "None"}</b></div>
        <div><span className="sub">Open now</span><b className={`mono ${tone(openR)}`}>{d.open.length ? money(openR * R_MONEY) : "None"}</b></div>
        <div><span className="sub">Last check</span><b>{ago(d.state.last_tick, d.at)}</b></div>
      </div>
      <h3 className="wb-h">Open trades</h3>
      {d.open.length ? <ul className="wb-list">{d.open.map((t) => <TradeCard key={t.id} t={t} />)}</ul> : <Empty title="No open trades">{d.state.paused ? "New automatic trades are paused." : running.length ? "Strategies open trades by themselves at the times below. Nothing needs you." : "No strategy is being tested right now."}</Empty>}
      <h3 className="wb-h">Being tested</h3>
      {running.length ? <ul className="wb-rows card">{running.map((s) => { const x = STRATEGIES.find((q) => q.id === s.id)!; return <li key={s.id}><div><b>{x.name}</b><span className="sub">{NEXT[s.id]}. {x.markets.map((m) => MARKETS[m]!.label).join(", ")}</span></div><StatusChip s={s.status} /></li>; })}</ul> : <Empty title="Nothing is being tested">Every strategy was killed or stopped. New ideas start in the lab.</Empty>}
    </section>
  );
}
