import { useEffect, useMemo, useState } from "react";
import { fmt } from "../engine/analyze";
import { duration, TF_HOURS } from "../engine/layman";
import { costsFor, roundTripPct } from "../engine/costs";
import { getPicks, type PickRow } from "../lib/api";
import { isTested } from "../lib/tested";
import { isFresh } from "./Picks";

const STAKE = 2000;
const TABS: [string, string, number][] = [["24", "24 hours", 24], ["48", "48 hours", 48], ["72", "72 hours", 72], ["168", "7 days", 168]];
const mv = (dir: string, from: number, to: number) => (dir === "long" ? to - from : from - to) / from;
const usd = (x: number) => `$${Math.abs(x).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

type Row = { r: PickRow; hours: number; tdays: number; tested: boolean; loss: number; gain: number };

const DAY = 86400000;
/** Trading days a setup is expected to take. Daily bar = 1 trading day; intraday bars count ~6.5 trading hours per day. */
function tradingDays(tf: string, bars: number): number | null {
  const h = (TF_HOURS as Record<string, number | undefined>)[tf];
  if (h == null || !Number.isFinite(bars) || bars <= 0) return null;
  if (tf === "1M") return bars * 21;
  if (tf === "1w") return bars * 5;
  return h >= 24 ? bars * (h / 24) : (bars * h) / 6.5;
}
/** Calendar hours from `now` to finish `days` of trading, skipping Saturday and Sunday. Crypto never stops. */
function clockHours(symbol: string, tf: string, bars: number, now: number): number | null {
  const td = tradingDays(tf, bars);
  const h = (TF_HOURS as Record<string, number | undefined>)[tf];
  if (td == null || h == null) return null;
  if (symbol.startsWith("crypto:")) return bars * h;
  let t = now, left = td * DAY, guard = 0;
  while (left > 0 && guard++ < 2000) {
    const d = new Date(t), dow = d.getDay();
    const nextMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    if (dow === 0 || dow === 6) { t = nextMidnight; continue; }
    const step = Math.min(left, nextMidnight - t);
    t += step; left -= step;
  }
  return (t - now) / 3600000;
}

export default function PlanDay({ onOpen }: { appKey: string; onNeedKey: () => void; account: number; onOpen: (id: string, tf: string) => void }) {
  const [rows, setRows] = useState<PickRow[]>([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("24");
  useEffect(() => {
    const load = () => getPicks().then((j) => { setRows(j.rows); setErr(""); }).catch((e) => setErr((e as Error).message)).finally(() => setLoading(false));
    load();
    const t = setInterval(load, 120000);
    return () => clearInterval(t);
  }, []);

  const all = useMemo<Row[]>(() => {
    const now = Date.now();
    return rows
      .filter((r) => r.setup && !r.setup.hardFail && r.setup.expectBars > 0 && r.setup.entry > 0 && isFresh(r, now))
      .map((r) => {
        const s = r.setup!, c = costsFor(r.symbol);
        const hours = clockHours(r.symbol, r.tf, s.expectBars, now), tdays = tradingDays(r.tf, s.expectBars);
        if (hours == null || tdays == null || !(r.price > 0)) return null;
        // Same as paper/Quartermaster: half closes at T1, the rest at break-even, minus round-trip costs; entry is the live price.
        return { r, hours, tdays, tested: isTested(r), loss: STAKE * Math.abs(mv(s.dir, r.price, s.stop)) + STAKE * roundTripPct(c, true), gain: (STAKE / 2) * mv(s.dir, r.price, s.target1) - STAKE * roundTripPct(c, false) };
      })
      .filter((x): x is Row => x != null);
  }, [rows]);

  const win = TABS.find((t) => t[0] === tab)![2];
  const fit = all.filter((x) => x.hours <= win).sort((a, b) => Number(b.tested) - Number(a.tested) || a.hours - b.hours);
  const tested = fit.filter((x) => x.tested), practice = fit.filter((x) => !x.tested);
  const allTested = all.filter((x) => x.tested).sort((a, b) => a.hours - b.hours);
  const tds = allTested.map((x) => x.tdays).sort((a, b) => a - b);
  const medDays = tds.length ? tds[Math.floor(tds.length / 2)]! : NaN;

  const head = (() => {
    const base = Number.isFinite(medDays) ? `Tested trades take a median of about ${Math.max(1, Math.round(medDays))} trading days to reach target 1 (daily setups need at least 3), so the short tabs will mostly have none; ` : "No tested setup is open right now; ";
    if (!tested.length && !practice.length) return `${base}none of the ${all.length} current setups is expected to fit in ${TABS.find((t) => t[0] === tab)![1]}.`;
    if (!tested.length) return `${base}none fit ${TABS.find((t) => t[0] === tab)![1]}. Shown below: ${practice.length} practice setup${practice.length === 1 ? "" : "s"} only.`;
    return `${tested.length} tested setup${tested.length === 1 ? "" : "s"} expected to reach target 1 within ${TABS.find((t) => t[0] === tab)![1]}${practice.length ? `, plus ${practice.length} practice-only` : ""}. Tested means the setup type had a positive average after costs in past data; any single trade can still lose.`;
  })();

  const line = ({ r, hours, loss, gain }: Row) => {
    const s = r.setup!;
    return (
      <div className="pd-row" key={r.symbol + r.tf}>
        <div><b>{r.label}</b> <span className="sub">{r.tf} · {s.dir === "long" ? "Buy" : "Sell"} · {s.name}</span></div>
        <div className="mono">
          Entry {fmt(s.entry)} · Stop {fmt(s.stop)} · T1 {fmt(s.target1)}
          <span className="sub">About {duration(hours)} to T1 · on {usd(STAKE)}, no leverage: <span className="neg">lose ~{usd(loss)}</span> at stop, <span className="pos-c">gain ~{usd(gain)} if half closes at T1</span> (rest at break-even, after costs)</span>
        </div>
        <button className="btn" onClick={() => onOpen(r.symbol, r.tf)}>Open</button>
      </div>
    );
  };

  return (
    <section className="view plan-day">
      <header className="view-head"><div><h2>Plan my time</h2><p>Setups sorted by how soon they are expected to reach target 1. Timing is a rough estimate from wave counts, not a promise. Times skip weekends for stocks, funds, indices and commodities. Money examples use a {usd(STAKE)} stake, after estimated costs.</p></div></header>
      <div className="seg" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {err && <p className="err">{err}</p>}
      {loading ? <p className="muted">Loading the latest scan…</p> : (
        <>
          <p className="muted">{head}</p>
          {fit.length === 0 && tab !== "168" && <p className="muted">Try the 7 days tab.</p>}
          {tested.length > 0 && <div className="card">{tested.map(line)}</div>}
          {practice.length > 0 && (
            <>
              <h3 className="pick-sec">Practice only (no proven edge on this timeframe)</h3>
              <div className="card">{practice.slice(0, 30).map(line)}</div>
            </>
          )}
        </>
      )}
    </section>
  );
}
export { PlanDay };
