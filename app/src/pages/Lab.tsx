import { useState } from "react";
import { LAB, rFmt, type Result } from "../lib/wb";
import { MARKETS, STRATEGIES } from "../wb/strategies";
import { Facts, Note, tone } from "./parts";

const ymd = (s: string) => new Date(s + "T12:00:00Z").toLocaleDateString(undefined, { month: "short", year: "numeric" });
function Card({ r }: { r: Result }) {
  const [open, setOpen] = useState(false), s = STRATEGIES.find((x) => x.id === r.id);
  return (
    <li className="card wb-lab">
      <button type="button" className="wb-lab-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span><b>{r.name}</b><span className="sub">{r.n.toLocaleString()} trades, {ymd(r.from)} to {ymd(r.to)}</span></span>
        <span className="wb-r"><b className={`mono ${tone(r.net)}`}>{rFmt(r.net, 3)}</b><span className="sub">per trade</span></span>
      </button>
      {open && <div>
        <p>{s?.rule ?? "Buy or sell at random. A lab that finds an edge here is broken."}</p>
        {s && <p className="fine">Markets: {s.markets.map((m) => MARKETS[m]!.label).join(", ")}.</p>}
        <Facts rows={[["Before costs", rFmt(r.gross, 3)], ["After costs", rFmt(r.net, 3)], ["Older 70%", rFmt(r.old, 3)], ["Newer 30%", rFmt(r.new, 3)], ["Double costs", rFmt(r.dbl, 3)], ["Random entries, before costs", rFmt(r.random, 3)], ["Winning trades", `${Math.round(r.win * 100)}%`], ["t (needs 2)", r.t.toFixed(2)], ["Trades a week", r.perWeek.toFixed(1)], ["Worst losing stretch", `−${r.dd.toFixed(0)}R`]]} />
        {r.holdout && <><p className="wb-why">Passed, but weakly</p><p>On the sealed prices ({ymd(r.holdout.from)} to {ymd(r.holdout.to)}) it made {rFmt(r.holdout.net, 3)} a trade over {r.holdout.n} trades, well under the {rFmt(r.net, 3)} it made before. Its t there is only {r.holdout.t.toFixed(2)}, so it could still be luck.</p></>}
        {!!r.fails?.length && <><p className="wb-why">Why it failed</p><ul className="wb-fails">{r.fails.map((f) => <li key={f}>{f[0]!.toUpperCase() + f.slice(1)}.</li>)}</ul></>}
        {r.need && <p className="fine">If this small edge were real, it would take about {r.need > 1e6 ? "millions of" : r.need.toLocaleString()} trades to prove it.</p>}
      </div>}
    </li>
  );
}
export default function Lab() {
  const real = LAB.rows.filter((r) => r.id !== "S0"), passed = real.filter((r) => r.devPass), fam = [...new Set(real.map((r) => r.family))], coin = LAB.rows.find((r) => r.id === "S0")!;
  return (
    <section className="view">
      <div className="view-head"><div><h2>Lab</h2><p>{passed.length} of {real.length} rules passed. Every rule was written down before its test was run on up to 13 years of prices.</p></div></div>
      <Note>None of these has a proven edge. Nasdaq momentum passed, but only weakly on the newest prices. The London fix reversals do predict price a little, but the move is about as small as the cost of trading it.</Note>
      {fam.map((f) => <div key={f}><h3 className="wb-h">{f}</h3><ul className="wb-list one">{real.filter((r) => r.family === f).map((r) => <Card key={r.id} r={r} />)}</ul></div>)}
      <h3 className="wb-h">Check on the lab itself</h3><ul className="wb-list one"><Card r={coin} /></ul>
      <div className="card wb-text"><h3>What a rule must do to pass</h3><ul><li>At least 100 trades in both the older and the newer period.</li><li>Make money after costs in both, and still make money at double costs.</li><li>Beat random entries with the same stop and holding time.</li><li>Reach t of 2 or more, and still stand after correcting for how many rules were tried. Nasdaq momentum was a single test of a published rule, so that correction was not applied to it.</li><li>Then make money on prices from December 2024 on, which stay unopened until a rule earns it.</li></ul><p className="fine">Tested {ymd(LAB.ranOn)}. R is the amount risked: +0.10R means earning 10 cents for each dollar risked. Spreads were measured in 2026 and applied to all years; overnight financing is an estimate.</p></div>
      <details className="card wb-text"><summary>Older ideas that failed</summary><ul><li>Elliott wave-3 entries with Wyckoff: +0.23R a trade, but random entries in the same uptrends made the same. No edge from the waves.</li><li>Day trading gold, silver, copper, oil and gas, and intraday rules on currencies, crypto and indices: hundreds of rules, none passed.</li><li>Wyckoff springs, time stops and trend filters: no improvement that held up.</li></ul></details>
    </section>
  );
}
