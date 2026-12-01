import { useEffect, useMemo, useState } from "react";
import { fmt } from "../engine/analyze";
import { duration, TF_HOURS } from "../engine/layman";
import { costsFor, roundTripPct } from "../engine/costs";
import { getPicks, paper, type PickRow } from "../lib/api";
import ConfirmButton from "./Confirm";
import { isTested } from "../lib/tested";
import { isFresh } from "./Picks";
import { every } from "../lib/poll";

const TABS: [string, string, number][] = [["24", "24 hours", 24], ["48", "48 hours", 48], ["72", "72 hours", 72], ["96", "4 days", 96], ["120", "5 days", 120], ["144", "6 days", 144], ["168", "1 week", 168]];
const MIN_RR = 1.5;
const AMT_KEY = "viko.planAmount";
const loadAmt = () => { try { const n = Number(localStorage.getItem(AMT_KEY)); return n > 0 ? n : 2000; } catch { return 2000; } };
/** Price text that never collapses small prices: 5 significant digits below 0.01. */
function fmtPrice(x: number): string {
  if (!Number.isFinite(x)) return "n/a";
  const a = Math.abs(x);
  if (a === 0) return "0";
  if (a >= 0.01) return fmt(x);
  const d = Math.min(20, Math.max(0, 4 - Math.floor(Math.log10(a))));
  return x.toFixed(d);
}
const mv = (dir: string, from: number, to: number) => (dir === "long" ? to - from : from - to) / from;
const WHOLE = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }); // built once: per-call options are slow
const sgn = (x: number) => `${x < 0 ? "-" : "+"}${WHOLE.format(Math.abs(x))}`;
const usd = (x: number) => `${WHOLE.format(Math.abs(x))}`;

/** loss, g1 (reaches T1 then turns back: trailing stop locks in half the gain to T1), g2 (whole position closes at T2) are per $1 staked, after costs. */
type Row = { r: PickRow; hours: number; tdays: number; tested: boolean; loss: number; g1: number; g2: number | null; rr: number; bad: boolean };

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
  // The longest tab is one week, so stop walking after 8 calendar days: anything past that is only ever "too long".
  // (Walking day by day to the end of a monthly setup, for ~2,000 picks, froze the page for about a second.)
  while (left > 0 && guard++ < 2000) {
    if (t - now > 8 * DAY) return (t - now + left) / 3600000;
    const d = new Date(t), dow = d.getDay();
    const nextMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    if (dow === 0 || dow === 6) { t = nextMidnight; continue; }
    const step = Math.min(left, nextMidnight - t);
    t += step; left -= step;
  }
  return (t - now) / 3600000;
}

const keyOf = (x: { r: PickRow }) => x.r.symbol + "|" + x.r.tf;
const pct = (x: number) => `${(Math.abs(x) * 100).toFixed(1)}%`;

export default function PlanDay({ appKey, onNeedKey, onOpen }: { appKey: string; onNeedKey: () => void; account: number; onOpen: (id: string, tf: string) => void }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [total, setTotal] = useState(2000);
  const [amount, setAmount] = useState(loadAmt);
  useEffect(() => { try { localStorage.setItem(AMT_KEY, String(amount)); } catch { /* ignore */ } }, [amount]);
  const [split, setSplit] = useState<"equal" | "risk">("equal");
  const [balance, setBalance] = useState<number | null>(null);
  const [riskPct, setRiskPct] = useState(0.5);
  const [openSyms, setOpenSyms] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!appKey) return;
    paper.state(appKey).then((st) => {
      const b = Number(st.account?.balance);
      setBalance(Number.isFinite(b) ? b : null);
      if (Number(st.account?.risk_pct) > 0) setRiskPct(Number(st.account.risk_pct));
      setOpenSyms((st.open ?? []).map((t) => t.symbol));
    }).catch(() => {});
  }, [appKey]);
  const [rows, setRows] = useState<PickRow[]>([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("24");
  useEffect(() => {
    const load = () => getPicks().then((j) => { setRows(j.rows); setErr(""); }).catch((e) => setErr((e as Error).message)).finally(() => setLoading(false));
    load();
    return every(load, 120000);
  }, []);

  const all = useMemo<Row[]>(() => {
    const now = Date.now();
    return rows
      .filter((r) => r.setup && !r.setup.hardFail && r.setup.expectBars > 0 && r.setup.entry > 0 && isFresh(r, now))
      .map((r) => {
        const s = r.setup!, c = costsFor(r.symbol);
        const hours = clockHours(r.symbol, r.tf, s.expectBars, now), tdays = tradingDays(r.tf, s.expectBars);
        if (hours == null || tdays == null || !(r.price > 0)) return null;
        // Nothing closes at T1: the whole position takes profit at T2, or exits on the trailing stop (about half the gain to T1 once T1 is reached), minus round-trip costs; entry is the live price.
        const dir = s.dir, p = r.price, cs = roundTripPct(c, true), cn = roundTripPct(c, false);
        const long = dir === "long";
        const finished = long ? p >= s.target1 || p <= s.stop : p <= s.target1 || p >= s.stop;
        const wrongSide = long ? s.target1 <= s.entry : s.target1 >= s.entry;
        const reward = mv(dir, p, s.target1), risk = Math.abs(mv(dir, p, s.stop));
        const rr = risk > 0 && reward > 0 ? (reward - cn) / (risk + cs) : NaN;
        const bad = finished || wrongSide || !Number.isFinite(rr) || rr < MIN_RR;
        const t2ok = s.target2 > 0 && (long ? s.target2 > s.target1 : s.target2 < s.target1);
        return { r, hours, tdays, tested: isTested(r), loss: Math.abs(risk) + cs, g1: 0.5 * reward - cs, g2: t2ok ? mv(dir, p, s.target2) - cn : null, rr, bad };
      })
      .filter((x): x is Row => x != null);
  }, [rows]);

  const win = TABS.find((t) => t[0] === tab)![2];
  const inWin = all.filter((x) => x.hours <= win);
  const hidden = inWin.filter((x) => x.bad).length;
  const fit = inWin.filter((x) => !x.bad).sort((a, b) => Number(b.tested) - Number(a.tested) || b.rr - a.rr || a.hours - b.hours);
  const tested = fit.filter((x) => x.tested), practice = fit.filter((x) => !x.tested);
  const allTested = all.filter((x) => x.tested && !x.bad).sort((a, b) => a.hours - b.hours);
  const tds = allTested.map((x) => x.tdays).sort((a, b) => a - b);
  const medDays = tds.length ? tds[Math.floor(tds.length / 2)]! : NaN;

  const head = (() => {
    const base = Number.isFinite(medDays) ? `Tested trades take a median of about ${Math.max(1, Math.round(medDays))} trading days to reach target 1 (daily setups need at least 3), so the short tabs will mostly have none; ` : "No tested setup is open right now; ";
    if (!tested.length && !practice.length) return `${base}none of the ${inWin.length} setups expected to fit in ${TABS.find((t) => t[0] === tab)![1]}.`;
    if (!tested.length) return `${base}none fit ${TABS.find((t) => t[0] === tab)![1]}. Shown below: ${practice.length} practice setup${practice.length === 1 ? "" : "s"} only.`;
    return `${tested.length} tested setup${tested.length === 1 ? "" : "s"} expected to reach target 1 within ${TABS.find((t) => t[0] === tab)![1]}${practice.length ? `, plus ${practice.length} practice-only` : ""}. Tested means the setup type had a positive average after costs in past data; any single trade can still lose.`;
  })();

  const shown = [...tested, ...practice.slice(0, 30)];
  const chosen = shown.filter((x) => sel.has(keyOf(x)));
  const toggle = (k: string) => setSel((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const allOn = shown.length > 0 && shown.every((x) => sel.has(keyOf(x)));
  const selectAll = () => setSel((p) => { const n = new Set(p); shown.forEach((x) => (allOn ? n.delete(keyOf(x)) : n.add(keyOf(x)))); return n; });
  // Loss and gain per $1 staked, so any amount scales linearly.
  const weights = chosen.map((x) => (split === "risk" ? 1 / x.loss : 1));
  const wsum = weights.reduce((a, b) => a + b, 0);
  const plan = chosen.map((x, i) => {
    const amt = wsum > 0 && total > 0 ? (total * weights[i]!) / wsum : 0;
    return { x, amt, loss: amt * x.loss, gain: amt * x.g1, gain2: x.g2 == null ? null : amt * x.g2 };
  });
  const sumLoss = plan.reduce((a, p) => a + p.loss, 0), sumGain = plan.reduce((a, p) => a + p.gain, 0), sumGain2 = plan.reduce((a, p) => a + (p.gain2 ?? p.gain), 0), sumAmt = plan.reduce((a, p) => a + p.amt, 0);
  const budget = balance != null ? (balance * riskPct / 100) * chosen.length : null;
  const overBudget = budget != null && sumLoss > budget * 1.0001;
  const symCount = new Map<string, number>();
  chosen.forEach((x) => symCount.set(x.r.symbol, (symCount.get(x.r.symbol) ?? 0) + 1));
  const sameSel = [...symCount.entries()].filter(([, n]) => n > 1).map(([k]) => chosen.find((x) => x.r.symbol === k)!.r.label);
  const alreadyOpen = chosen.filter((x) => openSyms.includes(x.r.symbol)).map((x) => x.r.label);

  const openAll = async () => {
    if (!appKey) { onNeedKey(); return; }
    setBusy(true); setResults({});
    for (const { x, amt } of plan) {
      const r = x.r, s = r.setup!;
      let msg = "Opened";
      try {
        await paper.open(appKey, { symbol: r.symbol, label: r.label, tf: r.tf, dir: s.dir, stop: s.stop, target1: s.target1, target2: s.target2, setup: `${s.name}, ${r.tf}`, score: r.score ?? 0, tip: "", source: "manual", amount: Math.round(amt * 100) / 100 });
      } catch (e) { msg = `Failed: ${(e as Error).message}`; }
      setResults((p) => ({ ...p, [keyOf(x)]: msg }));
    }
    setBusy(false);
    paper.state(appKey).then((st) => setOpenSyms((st.open ?? []).map((t) => t.symbol))).catch(() => {});
  };

  const line = (x: Row) => {
    const { r, hours } = x, s = r.setup!, k = keyOf(x);
    return (
      <div className="pd-row" key={k}>
        <label className="pd-check"><input type="checkbox" checked={sel.has(k)} onChange={() => toggle(k)} aria-label={`Select ${r.label}`} /></label>
        <div><b>{r.label}</b> <span className="sub">{r.tf} · {s.dir === "long" ? "Buy" : "Sell"} · {s.name}</span>
          <span className="sub pd-rule">Rules agree: {r.score != null ? `${Math.round(r.score)}%` : "n/a"} · Verdict: {r.verdict ?? "n/a"} · {x.tested ? "Tested edge" : "Practice only"}</span>
          {results[k] && <span className={results[k]!.startsWith("Failed") ? "err" : "ok-msg"}>{results[k]}</span>}
        </div>
        <div className="mono">
          Entry {fmtPrice(s.entry)} · Stop {fmtPrice(s.stop)} · T1 {fmtPrice(s.target1)}{s.target2 > 0 ? ` · T2 ${fmtPrice(s.target2)}` : ""}
          <span className="sub">{pct(mv(s.dir, r.price, s.stop))} to stop · {pct(mv(s.dir, r.price, s.target1))} to T1 (from live {fmtPrice(r.price)})</span>
          <span className="sub"><b>Reward per $1 risked: {x.rr.toFixed(1)}</b> (after costs) · About {duration(hours)} to T1</span>
          <span className="sub">On {usd(amount)}, no leverage, after costs: <span className="neg">lose ~{usd(x.loss * amount)}</span> at stop</span>
          <span className="sub"><span className="pos-c">{sgn(x.g1 * amount)}</span> if it reaches T1 and then turns back (trailing stop locks in about half the gain)</span>
          {x.g2 != null && <span className="sub"><span className="pos-c">{sgn(x.g2 * amount)}</span> if it reaches T2 (whole position closes)</span>}
        </div>
        <button className="btn" onClick={() => onOpen(r.symbol, r.tf)}>Open</button>
      </div>
    );
  };

  return (
    <section className="view plan-day">
      <header className="view-head"><div><h2>Plan my time</h2><p>Setups sorted by how soon they are expected to reach target 1. Timing is a rough estimate from wave counts, not a promise. Times skip weekends for stocks, funds, indices and commodities. Money figures use your amount per trade, after estimated costs.</p></div></header>
      <div className="seg" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <label className="pd-field">Amount per trade $<input type="number" min={1} step="any" inputMode="decimal" value={amount || ""} onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))} aria-label="Amount per trade" /></label>
      {err && <p className="err">{err}</p>}
      {loading ? <p className="muted">Loading the latest scan…</p> : (
        <>
          <p className="muted">{head}</p>
          <p className="muted">{fit.length} shown{hidden > 0 ? `, ${hidden} setup${hidden === 1 ? "" : "s"} hidden: target too close to be worth the risk after costs, or already finished.` : "."}</p>
          {shown.length > 0 && (
            <div className="card pd-multi">
              <label className="pd-all"><input type="checkbox" checked={allOn} onChange={selectAll} /> Select all in this tab ({shown.length})</label>
              <label className="pd-field">Total cash $<input type="number" min={1} step="any" inputMode="decimal" value={total || ""} onChange={(e) => setTotal(Math.max(0, Number(e.target.value)))} aria-label="Total cash" /></label>
              <div className="seg" role="radiogroup" aria-label="Split">{([["equal", "Equal"], ["risk", "By risk"]] as const).map(([v, l]) => <button key={v} role="radio" aria-checked={split === v} className={split === v ? "on" : ""} onClick={() => setSplit(v)}>{l}</button>)}</div>
              <span className="sub">{split === "risk" ? "Each trade loses the same dollars at its stop; amounts add up to the total cash." : "The same amount in each trade."} {chosen.length} selected.</span>
              {chosen.length > 0 && (
                <>
                  <div className="pd-table-wrap"><table className="pd-table mono">
                    <thead><tr><th>Trade</th><th>Amount</th><th>Loss at stop</th><th>Gain if it turns back after T1</th><th>Gain at T2</th></tr></thead>
                    <tbody>{plan.map(({ x, amt, loss, gain, gain2 }) => <tr key={keyOf(x)}><td>{x.r.label} <span className="sub">{x.r.tf}</span></td><td>{usd(amt)}</td><td className="neg">-{usd(loss)}</td><td className="pos-c">{sgn(gain)}</td><td className="pos-c">{gain2 == null ? "n/a" : sgn(gain2)}</td></tr>)}</tbody>
                    <tfoot><tr><td>Total</td><td>{usd(sumAmt)}</td><td className="neg">-{usd(sumLoss)}</td><td className="pos-c">{sgn(sumGain)}</td><td className="pos-c">{sgn(sumGain2)}</td></tr></tfoot>
                  </table></div>
                  {overBudget && <p className="err">Warning: total loss at stops ({usd(sumLoss)}) is above your risk budget ({usd(budget!)} = balance x {riskPct}% x {chosen.length} trades). You can still go ahead.</p>}
                  {sameSel.length > 0 && <p className="err">Warning: more than one selected trade is in the same market: {sameSel.join(", ")}.</p>}
                  {alreadyOpen.length > 0 && <p className="err">Warning: you already have an open paper trade in {alreadyOpen.join(", ")}.</p>}
                  <ConfirmButton className="btn primary" label={busy ? "Opening…" : `Open ${chosen.length} paper trade${chosen.length === 1 ? "" : "s"}`} question={`Open ${chosen.length} paper trade${chosen.length === 1 ? "" : "s"} for ${usd(sumAmt)}?`} yes="Yes, open" onConfirm={openAll} disabled={!(total > 0)} busy={busy} />
                </>
              )}
              <p className="sub">Real-money orders: open each from Today's picks (needs your confirmation per trade).</p>
            </div>
          )}
          {fit.length === 0 && tab !== "168" && <p className="muted">Try the 1 week tab.</p>}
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
