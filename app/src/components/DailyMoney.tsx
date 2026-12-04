import { useMemo, useState } from "react";
import { DM_APPROVED_RULES, DM_ROUND2_NOTE, DM_ROUNDS, DM_TOTAL_PASSED, DM_TOTAL_VARIANTS, DM_TRAP } from "../lib/dmTrack";

const TABS = [["picks", "Today's picks"], ["approved", "Approved"], ["tested", "Tested"], ["paper", "Paper"], ["how", "How it works"]] as const;
type Tab = typeof TABS[number][0];

const rr = (x: number | null) => (x === null ? "–" : `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(3)}R`);
const num = (x: number) => x.toLocaleString("en-US");

/** The UTC instant at which New York's wall clock shows hh:mm on today's New York date. */
function nyToLocal(hh: number, mm: number): string {
  const now = new Date();
  const ny = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const [y, mo, d] = ny.split("-").map(Number) as [number, number, number];
  const guess = Date.UTC(y, mo - 1, d, hh, mm);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour12: false, hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(guess));
  const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asNy = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"));
  const t = new Date(guess + (guess - asNy));
  return t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function Empty({ what, goTested, goTry }: { what: string; goTested: () => void; goTry?: () => void }) {
  return (
    <div className="card dm-empty" role="note">
      <p><b>Nothing is approved, so there is no {what} to show.</b></p>
      <p className="sub">No Daily Money rule has passed testing yet: {DM_TOTAL_VARIANTS} rule variants were tried and {DM_TOTAL_PASSED} passed. Viko will not show a trade just to fill the page.</p>
      <p className="sub">Picks appear here automatically only after a rule passes the same bar as the main system: at least 100 trades in both the older 70% and the newest 30% of history, t of 2 or more in both, holding across market types, after costs, plus the overfitting checks.</p>
      <button className="btn" onClick={goTested}>See what was tested</button>
      {goTry && <p className="sub">Nothing passes in Daily Money yet — see Try a trade for daily trades you can practise on paper. <button className="btn primary" onClick={goTry}>Try a trade</button></p>}
    </div>
  );
}

export default function DailyMoney({ onGoTry }: { onGoTry?: () => void } = {}) {
  const [tab, setTab] = useState<Tab>("picks");
  const approved = DM_APPROVED_RULES;
  const void1 = useMemo(() => `${nyToLocal(16, 45)} to ${nyToLocal(17, 30)}`, []);
  const goTested = () => setTab("tested");
  const rounds = [...new Set(DM_ROUNDS.map((r) => r.round))];

  return (
    <section className="view dm">
      <header className="view-head">
        <h2>Daily Money</h2>
        <p className="sub">A separate system for short trades on 5 minute to 4 hour charts. It has its own picks, tests and paper account. Real money is off.</p>
      </header>
      <div className="seg" role="tablist" aria-label="Daily Money sections">
        {TABS.map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>

      {tab === "picks" && (approved.length === 0
        ? <Empty what="pick" goTested={goTested} goTry={onGoTry} />
        : <div className="card"><p>{approved.length} approved rule{approved.length === 1 ? "" : "s"}: {approved.map((r) => r.name).join(", ")}. Live picks will list here.</p></div>)}

      {tab === "approved" && (approved.length === 0
        ? <Empty what="approved trade" goTested={goTested} goTry={onGoTry} />
        : <div className="card"><p>{approved.length} approved rule{approved.length === 1 ? "" : "s"}: {approved.map((r) => r.name).join(", ")}. Trades waiting for your approval will list here.</p></div>)}

      {tab === "tested" && (
        <>
          <div className="card dm-head">
            <p className="dm-big"><b>{DM_TOTAL_PASSED} of {DM_TOTAL_VARIANTS}</b> rule variants passed</p>
            <p className="sub"><b>What this means:</b> these charts (5 minutes to 4 hours) were tested on 4 markets in round 1 (EUR/USD, USD/JPY, gold, S&amp;P 500) and 14 in round 2, using 1-hour and 4-hour history from 2012 and 5- to 30-minute history from 2023, up to December 2026. Before costs the trades averaged about 0R: the direction calls were no better than a coin flip. Costs (spread, slippage, commission, financing) are then taken from every trade, so they decided the result and every rule lost money.</p>
            <p className="sub">Trap avoided: {DM_TRAP}</p>
          </div>
          {rounds.map((n) => {
            const rows = DM_ROUNDS.filter((r) => r.round === n);
            return (
              <div className="card dm-round" key={n}>
                <h3>{rows[0]!.title}</h3>
                <div className="tbl-wrap">
                  <table className="tbl compact tr-table">
                    <thead><tr><th>Rule</th><th>Source</th><th className="r">Variants</th><th className="r">Passed</th><th className="r">Trades</th><th className="r">Before costs</th><th className="r">Costs</th><th className="r">After costs</th><th className="r">{n === 1 ? "Best t" : "t old / new"}</th></tr></thead>
                    <tbody>{rows.map((r) => (
                      <tr key={r.family}><td>{r.family}<small className="sub"> {r.note}</small></td><td className="sub">{r.source}</td><td className="r mono">{r.variants}</td><td className="r mono">{r.passed}</td><td className="r mono">{num(r.trades)}</td><td className="r mono">{rr(r.grossR)}</td><td className="r mono">{r.costR === null ? "–" : `−${r.costR.toFixed(3)}R`}</td><td className="r mono bear">{rr(r.netR)}</td><td className="r mono">{r.t}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
                {n === 2 && <p className="sub">{DM_ROUND2_NOTE}</p>}
              </div>
            );
          })}
          <p className="sub">Source: lab/research/daily-money-README.md. Results are in R (1R is the amount risked on one trade) and every figure already includes costs unless marked.</p>
        </>
      )}

      {tab === "paper" && (
        <div className="card dm-paper">
          <p><b>Not started.</b> This paper account opens when the first rule is approved.</p>
          <table className="tbl compact"><tbody>
            <tr><td>Start balance</td><td className="r mono">$10,000 (virtual)</td></tr>
            <tr><td>Balance now</td><td className="r mono">$10,000.00</td></tr>
            <tr><td>Trades</td><td className="r mono">0</td></tr>
          </tbody></table>
          <p className="sub">This account is separate from the main paper account, so the two never mix.</p>
        </div>
      )}

      {tab === "how" && (
        <div className="card dm-how">
          <ul>
            <li><b>Charts:</b> 5 minutes, 15 minutes, 30 minutes, 1 hour and 4 hours only.</li>
            <li><b>Time limit:</b> every trade closes within 72 hours. There is an 8 hour grace period, and 80 hours is the hard maximum.</li>
            <li><b>Stop-loss and target together:</b> both are placed at once as a linked pair. When one fills, the other is cancelled.</li>
            <li><b>Bank settlement pause:</b> no new trades from 16:45 to 17:30 New York time (in your local time: {void1}).</li>
            <li><b>Costs counted:</b> spread (which changes by hour), slippage, commission and overnight financing (triple on Wednesday).</li>
            <li><b>Real money is off.</b> It stays off until you give a separate yes.</li>
            <li><b>Times</b> are shown in your local time.</li>
            <li><b>Nothing is shown without a pass:</b> a rule appears only after it clears the same testing bar as the main system. See the Tested tab.</li>
          </ul>
        </div>
      )}
    </section>
  );
}
