import { costsFor, roundTripPct } from "../engine/costs";
import { useEffect, useState } from "react";
import { assetClass, fmt, stopInNoise } from "../engine/analyze";
import { TF_HOURS } from "../engine/layman";
import type { Tf } from "../engine/types";
import { paper, save, store, type AutoPick } from "../lib/api";
import WhenToOpen, { defaultWait, levelProblem, waitFields, waitSentence, type Wait } from "./WhenToOpen";

/** A setup to paper trade, with Viko's latest price for it (the trade itself opens at the live price). */
export type PaperPick = AutoPick & { entry: number; tip?: string; /** Day Trading: close at this many hours from now (the rule's time exit). */ closeAfterHours?: number };
type Split = "each" | "equal";

/** Proposed cap (owner to confirm): more than this many open bets in one direction on one asset class is really one big bet. */
export const SAME_WAY_CAP = 4;
/** Asset classes where open + new positions in the same direction would exceed SAME_WAY_CAP. */
export function sameWayCrowd(picks: { symbol: string; dir: string }[], open: { symbol: string; dir: string }[]): string[] {
  const n = new Map<string, number>();
  for (const t of [...open, ...picks]) { const k = `${assetClass(t.symbol)}|${t.dir}`; n.set(k, (n.get(k) ?? 0) + 1); }
  const hit = new Set(picks.map((p) => `${assetClass(p.symbol)}|${p.dir}`));
  return [...n].filter(([k, c]) => c > SAME_WAY_CAP && hit.has(k)).map(([k, c]) => { const [cls, d] = k.split("|"); return `${c} ${d === "long" ? "buys" : "sells"} on ${cls}`; });
}

const pc = (x: number) => `${(x * 100).toFixed(1)}%`;
const usd = (x: number) => `${x < 0 ? "−" : "+"}$${Math.abs(x).toFixed(2)}`;
const when = (h: number) => {
  const ms = Date.now() + h * 3600000, far = h > 45 * 24;
  return new Date(ms).toLocaleString(undefined, far ? { day: "numeric", month: "short", year: "numeric" } : { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

/** Same flow as Real money: choose the amount, see the expected profit and loss, then OK. */
export default function PaperTicket({ picks, appKey, onClose, onNeedKey, onDone }: { picks: PaperPick[]; appKey: string; onClose: () => void; onNeedKey: () => void; onDone: () => void }) {
  const many = picks.length > 1;
  const [amount, setAmount] = useState<number>(() => store("paperAmount", 100));
  const [split, setSplit] = useState<Split>(() => store("paperSplit", "each"));
  const [closeAfter, setCloseAfter] = useState<number>(() => (picks.every((p) => p.tf === "1d") ? 0 : store("paperCloseAfter", 0)));
  const [balance, setBalance] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<string[] | null>(null);
  const [wait, setWait] = useState<Wait>(() => defaultWait(picks));
  const waiting = wait.mode !== "now";
  const waitBad = !many && wait.mode === "price" ? levelProblem(picks[0]!, wait.level) : "";
  useEffect(() => { save("paperAmount", amount); save("paperSplit", split); save("paperCloseAfter", closeAfter); }, [amount, split, closeAfter]);
  const [riskPct, setRiskPct] = useState<number>(0.5);
  const [openPos, setOpenPos] = useState<{ symbol: string; dir: string }[]>([]);
  const openSyms = openPos.map((t) => t.symbol);
  useEffect(() => { if (appKey) paper.state(appKey).then((s) => { setBalance(Number(s.account?.balance ?? NaN)); if (Number(s.account?.risk_pct) > 0) setRiskPct(Number(s.account.risk_pct)); setOpenPos((s.open ?? []).map((t: { symbol: string; dir: string }) => ({ symbol: t.symbol, dir: t.dir }))); }).catch(() => {}); }, [appKey]);

  const per = many && split === "equal" ? amount / picks.length : amount;
  const rows = picks.map((p) => {
    // With "at my price", the figures are worked out from that entry price.
    const from = !many && wait.mode === "price" && wait.level ? wait.level : p.entry;
    const move = (to: number) => Math.abs(to - from) / from;
    const h = (p.expectBars ?? 3) * (TF_HOURS[p.tf as Tf] ?? 1);
    // Estimated fees and slippage (see Track record): a target exit is a limit order, a stop-loss exit is a market order.
    const c = costsFor(p.symbol), costWin = per * roundTripPct(c, false), costLoss = per * roundTripPct(c, true);
    return { p, cost: costLoss, loss: per * move(p.stop) + costLoss, p1: per * 0.5 * move(p.target1) - costLoss, p2: per * move(p.target2) - costWin, // p1: reaches target 1 then turns back (trailing stop locks in half the gain); p2: whole position closes at target 2
    h0: h * 0.6, h1: h * 1.6 };
  });
  const tot = rows.reduce((a, r) => ({ money: a.money + per, cost: a.cost + r.cost, loss: a.loss + r.loss, p1: a.p1 + r.p1, p2: a.p2 + r.p2, h0: Math.max(a.h0, r.h0), h1: Math.max(a.h1, r.h1) }), { money: 0, cost: 0, loss: 0, p1: 0, p2: 0, h0: 0, h1: 0 });
  const riskBudget = balance != null && Number.isFinite(balance) ? balance * riskPct / 100 : null;
  const overRisk = riskBudget != null ? rows.filter((r) => r.loss > riskBudget * 1.05) : [];
  const dupes = picks.filter((p) => openSyms.includes(p.symbol)).map((p) => p.label);
  const wide = picks.filter((p) => Math.abs(p.stop - p.entry) / p.entry > 0.15).map((p) => p.label);
  const tooMuch = balance != null && Number.isFinite(balance) && tot.money > balance;
  // Phase A guard-rails (Dec 2026 post-mortem of the losing intraday paper trades).
  const untested = picks.filter((p) => p.edgeOk !== true).map((p) => `${p.label} (${p.tf})`);
  const noisy = picks.map((p) => ({ p, w: stopInNoise(p.entry, p.stop, p.atr, p.tf) })).filter((x) => x.w).map((x) => `${x.p.label}: ${x.w}`);
  const crowd = sameWayCrowd(picks, openPos);

  const go = async () => {
    if (!appKey) { onNeedKey(); return; }
    setBusy(true); setErr("");
    const ok: string[] = [], bad: string[] = [];
    for (const p of picks) {
      try {
        if (waiting) { await paper.pendingAdd(appKey, { kind: "paper", pick: { ...p, tip: p.tip ?? "" }, ...waitFields(wait), amount: Math.round(per * 100) / 100, closeAfterHours: p.closeAfterHours ?? (closeAfter || undefined) }); ok.push(p.label); continue; }
        await paper.open(appKey, { symbol: p.symbol, label: p.label, tf: p.tf, dir: p.dir, stop: p.stop, target1: p.target1, target2: p.target2, setup: `${p.name}, ${p.tf}`, score: p.score, tip: p.tip ?? "", source: "manual", amount: Math.round(per * 100) / 100, closeAfterHours: p.closeAfterHours ?? (closeAfter || undefined) }); ok.push(p.label); }
      catch (e) { bad.push(`${p.label}: ${(e as Error).message}`); }
    }
    setBusy(false);
    if (ok.length) setDone(ok);
    if (bad.length) setErr(bad.join(" "));
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pt-h" onKeyDown={(e) => e.key === "Escape" && onClose()} onClick={onClose}>
      <div className="sheet ticket rt-ticket" onClick={(e) => e.stopPropagation()}>
        <p className="bn-mode">Paper: practice money</p>
        <h2 id="pt-h">{many ? `Paper trade ${picks.length} setups` : `Paper ${picks[0].dir === "long" ? "buy" : "sell"}: ${picks[0].label}`}</h2>
        <p className="sub">{many ? picks.map((p) => `${p.label} (${p.dir === "long" ? "buy" : "sell"}, ${p.tf})`).join(", ") : `${picks[0].name}, ${picks[0].tf} chart, ${picks[0].score}%`}. Viko's own stop-loss and targets are used, and the stop trails the price like a real trade.</p>

        {done ? (
          <>
            <p className="ok-msg">{waiting ? `Waiting order${done.length > 1 ? "s" : ""} saved: ${done.join(", ")}. ${wait.askFirst ? `When the entry comes, Viko alerts you and waits for your OK (${wait.askMinutes < 60 ? `${wait.askMinutes} min` : `${wait.askMinutes / 60} h`} to answer).` : `${many ? "Each opens" : "It opens"} only when the entry comes; you'll get an alert when it does.`}` : `${done.length} paper trade${done.length > 1 ? "s" : ""} opened: ${done.join(", ")}.`}</p>
            {err && <p className="err">Not {waiting ? "saved" : "opened"}: {err}</p>}
            {waiting ? <p>{!many && waitSentence(picks[0]!, wait)} You can see or cancel {many ? "them" : "it"} on the Paper page, under "Waiting for entry".</p> : <p>Come back around <b>{when(tot.h0)}</b>.</p>}
            <div className="rt-actions"><button className="btn" onClick={onClose}>Close</button><button className="btn primary" onClick={onDone}>See them in Paper trading</button></div>
          </>
        ) : (
          <>
            <div className="rt-form">
              <WhenToOpen picks={picks} value={wait} onChange={setWait} />
              <label className="auto-field">
                <span className="auto-label">{many && split === "each" ? "Paper money per trade" : "Paper money to put in"}</span>
                <span className="money-in"><input className="cur" value="$" readOnly aria-label="Currency" /><input type="number" min={1} step="any" inputMode="decimal" autoFocus value={amount || ""} onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))} aria-label="Amount" /></span>
                {balance != null && Number.isFinite(balance) && <small className="sub">Paper balance: ${balance.toFixed(2)}</small>}
              </label>
              {picks.every((p) => p.closeAfterHours) ? <p className="sub">Day trade: Viko closes it at the rule's time limit (in about {Math.round(Math.max(...picks.map((p) => p.closeAfterHours!)) * 10) / 10} hours) if the stop isn't hit first.</p> : <div className="auto-field"><span className="auto-label">Close it</span>
                <div className="seg wrap" role="radiogroup" aria-label="Close it">{([[0, "At target or stop (up to 2 months)"], [24, "Within 24 h"], [48, "Within 48 h"], [72, "Within 72 h"], [168, "Within a week"]] as const).map(([v, l]) => <button key={v} role="radio" aria-checked={closeAfter === v} className={closeAfter === v ? "on" : ""} onClick={() => setCloseAfter(v)}>{l}</button>)}</div>
                {closeAfter > 0 && picks.some((p) => p.tf === "1d") && <small className="err">Daily-chart trades usually need weeks: in testing, half took over a month. A short time limit cuts most of them before they pay.</small>}
                <small className="sub">{closeAfter ? `If a trade hasn't reached its target or stop after ${closeAfter} hours, Viko closes it at the market price so you see the result.` : "Each trade stays open until it reaches its targets or its (trailing) stop-loss."}</small>
              </div>}
              {many && (
                <div className="auto-field"><span className="auto-label">Share the money</span>
                  <div className="seg" role="radiogroup" aria-label="Share the money">{([["each", "Same amount on each"], ["equal", "Split it equally"]] as const).map(([v, l]) => <button key={v} role="radio" aria-checked={split === v} className={split === v ? "on" : ""} onClick={() => setSplit(v)}>{l}</button>)}</div>
                </div>
              )}
            </div>
            {amount > 0 && (
              <>
                <ul className="rt-list">{rows.map(({ p, loss, p1, p2, h0, h1 }) => (
                  <li key={p.symbol + p.tf} className="rt-row">
                    <div className="rt-top"><b>{p.label}</b><span className={`tag ${p.dir === "long" ? "ok" : "sell"}`}>{p.dir === "long" ? "Buy" : "Sell"}</span><span className="tag no">{p.tf} · {p.score}%</span></div>
                    <dl className="pick-levels mono">
                      <div><dt>Money</dt><dd>${per.toFixed(2)}</dd></div>
                      <div><dt>{!many && wait.mode === "price" && wait.level ? "Opens at" : "Price now"}</dt><dd>{fmt(!many && wait.mode === "price" && wait.level ? wait.level : p.entry)}</dd></div>
                      <div><dt>Stop-loss</dt><dd className="neg">{fmt(p.stop)} ({pc(Math.abs(p.stop - p.entry) / p.entry)})</dd></div>
                      <div><dt>Target 1 / 2</dt><dd className="pos-c">{fmt(p.target1)} / {fmt(p.target2)}</dd></div>
                      <div><dt>Profit</dt><dd className="pos-c">{usd(p1)} if it turns back after target 1, {usd(p2)} at target 2</dd></div>
                      <div><dt>If stopped</dt><dd className="neg">{usd(-loss)}</dd></div>
                    </dl>
                    <p className="sub">Target 1 likely in {Math.round(h0) < 48 ? `${Math.max(1, Math.round(h0))}–${Math.round(h1)} hours` : `${Math.round(h0 / 24)}–${Math.round(h1 / 24)} days`} (around {when(h0)}).</p>
                  </li>
                ))}</ul>
                <div className="day-sum card">
                  <div><span className="sub">Paper money going in</span><b className="mono">${tot.money.toFixed(2)}</b></div>
                  <div><span className="sub">If it reaches target 1, then turns back</span><b className="pos-c mono">{usd(tot.p1)}</b></div>
                  <div><span className="sub">If it reaches target 2</span><b className="pos-c mono">{usd(tot.p2)}</b></div>
                  <div><span className="sub">If the stop-loss is hit</span><b className="neg mono">{usd(-tot.loss)}</b></div>
                </div>
                <p className="sub">These figures are after estimated fees and slippage of up to ${tot.cost.toFixed(2)}, like a real broker would charge.</p>
                <p className="sub">Come back around {when(tot.h0)}; {many ? "they should be" : "it should be"} done by about {when(closeAfter ? Math.min(tot.h1, closeAfter) : tot.h1)}.{closeAfter ? ` Anything still open closes on ${when(closeAfter)}.` : ""} Paper trades have no leverage: the money is the size of the position. Profits are targets, not promises.</p>
              </>
            )}
            {amount > 0 && riskBudget != null && overRisk.length > 0 && <p className="err">Risk warning: {overRisk.map((r) => `${r.p.label} loses ${usd(-r.loss)} at its stop`).join("; ")}. Your risk setting ({riskPct}% of the balance) allows about ${riskBudget.toFixed(2)} per trade{many ? "" : `; an amount of about $${Math.floor(per * riskBudget / overRisk[0].loss)} keeps it within that`}.</p>}
            {dupes.length > 0 && <p className="err">You already have an open paper trade in {dupes.join(", ")}. Opening another doubles your exposure to the same market.</p>}
            {wide.length > 0 && <p className="err">Very wide stop on {wide.join(", ")} (more than 15% away). Treat this as practice: one loss would be large.</p>}
            {untested.length > 0 && <p className="err">Untested pattern, no proven edge: {untested.join(", ")}. Viko's lab found no profit after costs for setups like this, and the score is a rule check, not a win chance. Paper practice only.</p>}
            {noisy.length > 0 && <p className="err">Stop inside normal noise: {noisy.join("; ")}.</p>}
            {crowd.length > 0 && <p className="err">One big bet, not many small ones: you would have {crowd.join(", ")}. These markets tend to move together, so one bad hour can stop them all out at once.</p>}
            {tooMuch && <p className="err">That's more than your paper balance.</p>}
            {err && <p className="err">{err}</p>}
            <div className="rt-actions">
              <button className="btn" onClick={onClose}>Cancel</button>
              <button className="btn primary" disabled={busy || !(amount > 0) || tooMuch || !!waitBad} onClick={go}>{busy ? "Saving…" : waiting ? `OK, wait for the entry ($${tot.money.toFixed(2)})` : `OK, open ${many ? `${picks.length} paper trades` : "paper trade"} ($${tot.money.toFixed(2)})`}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
