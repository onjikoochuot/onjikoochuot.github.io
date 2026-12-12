import { useEffect, useMemo, useState } from "react";
import { fmt } from "../engine/analyze";
import { costsFor, roundTripPct } from "../engine/costs";
import { getPicks, paper, type AutoPick, type PickRow } from "../lib/api";
import { every } from "../lib/poll";
import { isTested } from "../lib/tested";
import { EDGE_TRACK, trackFor, type Track } from "../lib/edgeTrack";
import ConfirmButton from "./Confirm";
import { isFresh } from "./Picks";
import { PctBadge } from "./PickCard";

/** Live positions allowed at once across everything (MAX_OPEN in viko-auto); paper follows the same limit here. */
const MAX_OPEN = 5;
const DEFAULT_RISK_PCT = 0.5;
const AGES: [string, string, number][] = [["15m", "15 min", 0.25], ["1h", "1 hour", 1], ["24h", "24 hours", 24], ["3d", "3 days", 72], ["1w", "1 week", 168]];
const MARKETS = ["All", "Stocks", "Indices", "Commodities"] as const;
const TFS = [["1d", "Daily"], ["4h", "4h"], ["1h", "1h"], ["15m", "15m"]] as const;
const CENTS = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = (x: number) => `$${CENTS.format(Math.abs(x))}`;
const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
const keyOf = (r: PickRow) => `${r.symbol}|${r.tf}`;

type Row = { r: PickRow; track: Track; riskShare: number; inSlice: boolean };

/**
 * Approve trades: only setups that pass the tested edge (and, when the lab has proven it, the best slice),
 * each with its lab track record. You pick which to take and how much to put on each; nothing is placed until you confirm.
 */
export default function Approve({ appKey, onNeedKey, onOpen, onReal, paperGate }: { appKey: string; onNeedKey: () => void; onOpen: (id: string, tf: string) => void; onReal: (p: AutoPick[]) => void; /** shows the open-warning (once per session for paper) before go() */ paperGate?: (go: () => void) => void }) {
  const [rows, setRows] = useState<PickRow[]>([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [age, setAge] = useState("1w");
  const [market, setMarket] = useState<(typeof MARKETS)[number]>("All");
  const [tf, setTf] = useState("1d");
  const [account, setAccount] = useState<"paper" | "real">("paper");
  const [mode, setMode] = useState<"each" | "total">("each");
  const [amount, setAmount] = useState(500);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [balance, setBalance] = useState<number | null>(null);
  const [riskPct, setRiskPct] = useState(DEFAULT_RISK_PCT);
  const [openSyms, setOpenSyms] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = () => getPicks().then((j) => { setRows(j.rows); setErr(""); }).catch((e) => setErr((e as Error).message)).finally(() => setLoading(false));
    load();
    return every(load, 120000);
  }, []);
  const loadAccount = () => {
    if (!appKey) return;
    paper.state(appKey).then((st) => {
      const b = Number(st.account?.balance); setBalance(Number.isFinite(b) ? b : null);
      if (Number(st.account?.risk_pct) > 0) setRiskPct(Number(st.account.risk_pct));
      setOpenSyms((st.open ?? []).map((t) => t.symbol));
    }).catch(() => {});
  };
  useEffect(loadAccount, [appKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = useMemo<Row[]>(() => {
    const now = Date.now();
    return rows
      .filter((r) => r.verdict === "APPROVED" && r.setup && !r.setup.hardFail && r.setup.triggered && isTested(r) && isFresh(r, now) && r.price > 0)
      .map((r) => {
        const s = r.setup!, c = costsFor(r.symbol);
        // Share of the amount lost if the stop is hit: the move to the stop from today's price plus round-trip costs.
        const riskShare = Math.abs(r.price - s.stop) / r.price + roundTripPct(c, true);
        const track = trackFor(r.market, s.rr2);
        return { r, track, riskShare, inSlice: EDGE_TRACK.slice.proven ? s.rr2 >= EDGE_TRACK.slice.minRR2 : true };
      })
      .filter((x) => x.inSlice && x.riskShare > 0 && Number.isFinite(x.riskShare));
  }, [rows]);

  const ageH = AGES.find((a) => a[0] === age)![2];
  const now = Date.now();
  const shown = all
    .filter((x) => x.r.tf === tf)
    .filter((x) => market === "All" || x.r.market === market)
    // Time window: how long ago this setup became approved (kept by the database; rows without it count as just seen).
    .filter((x) => now - Date.parse(x.r.approved_since ?? x.r.scanned_at) <= ageH * 3600000)
    .sort((a, b) => b.track.avgR - a.track.avgR || b.r.setup!.rr2 - a.r.setup!.rr2);

  const chosen = shown.filter((x) => sel.has(keyOf(x.r)));
  const each = mode === "each" ? amount : chosen.length ? amount / chosen.length : 0;
  const perTradeCap = balance != null ? balance * Math.min(riskPct, DEFAULT_RISK_PCT) / 100 : null;
  // Paper sizes every trade by risk on the server (at most 0.5% of the balance at the stop); your amount is the most it puts in.
  const fitAmount = (x: Row) => (perTradeCap != null ? Math.floor((perTradeCap / x.riskShare) * 100) / 100 : null);
  const used = (x: Row, a: number) => (account === "paper" ? Math.min(a, fitAmount(x) ?? a) : a);
  const plan = chosen.map((x) => { const amt = used(x, each); return { x, amt, risk: amt * x.riskShare }; });
  const totalAmt = plan.reduce((s, p) => s + p.amt, 0), totalRisk = plan.reduce((s, p) => s + p.risk, 0);
  const tooBig = perTradeCap != null ? plan.filter((p) => p.risk > perTradeCap * 1.0001) : [];
  const alreadyOpen = chosen.filter((x) => openSyms.includes(x.r.symbol)).map((x) => x.r.label);
  const room = Math.max(0, MAX_OPEN - openSyms.length);
  const overMax = account === "paper" && chosen.length > room;

  const toggle = (k: string) => setSel((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const placePaper = (list: { x: Row; amt: number }[]) => { if (!appKey) { onNeedKey(); return; } if (paperGate) paperGate(() => void placeNow(list)); else void placeNow(list); };
  const placeNow = async (list: { x: Row; amt: number }[]) => {
    setBusy(true);
    for (const { x, amt } of list) {
      const r = x.r, s = r.setup!;
      let msg = "Paper trade opened";
      try {
        await paper.open(appKey, { symbol: r.symbol, label: r.label, tf: r.tf, dir: s.dir, stop: s.stop, target1: s.target1, target2: s.target2, setup: `${s.name}, ${r.tf}, tested edge (Approve trades)`, score: r.score ?? 0, tip: "", source: "manual", amount: Math.round(amt * 100) / 100 });
      } catch (e) { msg = `Not opened: ${(e as Error).message}`; }
      setResults((p) => ({ ...p, [keyOf(r)]: msg }));
    }
    setBusy(false); loadAccount();
  };
  const toReal = (list: Row[]) => onReal(list.map(({ r }) => {
    const s = r.setup!;
    return { symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: s.dir, score: r.score ?? 0, name: `${s.name} (${s.degree})`, stop: s.stop, target1: s.target1, target2: s.target2, expectBars: s.expectBars ?? 3, price: r.price, entryLevel: s.entry, triggered: s.triggered, edgeOk: s.edge?.ok, atr: s.atr };
  }));

  const T = EDGE_TRACK.all;
  return (
    <section className="view approve">
      <header className="view-head">
        <div>
          <h2>Approve trades</h2>
          <p>Only setups inside Viko's tested edge{EDGE_TRACK.slice.proven ? ` and its best proven group (${EDGE_TRACK.slice.label})` : ""}. Choose which to take and how much to put on each. Nothing is placed until you confirm.</p>
        </div>
      </header>

      <div className="card approve-honest" role="note">
        <b>No trade here is a sure thing.</b> In {T.n.toLocaleString("en-US")} past trades like these (lab, after costs), {pct(T.win)} won and the average was {T.avgR >= 0 ? "+" : ""}{T.avgR.toFixed(2)}R per trade.
        Most trades lose a little; the edge comes from winners being bigger than losers. The worst losing streak was {T.worstStreak} in a row, so expect runs of losses.
        {!EDGE_TRACK.slice.proven && <> {EDGE_TRACK.slice.note}</>}
      </div>

      <div className="card opp-filters approve-filters">
        <div className="auto-field"><span className="auto-label">Approved in the last</span>
          <div className="seg wrap" role="radiogroup" aria-label="Signal age">{AGES.map(([k, l]) => <button key={k} role="radio" aria-checked={age === k} className={age === k ? "on" : ""} onClick={() => setAge(k)}>{l}</button>)}</div>
        </div>
        <div className="auto-field"><span className="auto-label">Market</span>
          <div className="seg wrap" role="radiogroup" aria-label="Market">{MARKETS.map((m) => <button key={m} role="radio" aria-checked={market === m} className={market === m ? "on" : ""} onClick={() => setMarket(m)}>{m}</button>)}</div>
        </div>
        <div className="auto-field"><span className="auto-label">Timeframe</span>
          <div className="seg wrap" role="radiogroup" aria-label="Timeframe">{TFS.map(([k, l]) => <button key={k} role="radio" aria-checked={tf === k} className={tf === k ? "on" : ""} onClick={() => setTf(k)}>{l}</button>)}</div>
          {tf !== "1d" && <p className="sub">Only daily charts have a tested edge, so other timeframes never have setups here.</p>}
        </div>
        <div className="auto-field"><span className="auto-label">Account</span>
          <div className="seg" role="radiogroup" aria-label="Account">
            <button role="radio" aria-checked={account === "paper"} className={account === "paper" ? "on" : ""} onClick={() => setAccount("paper")}>Paper (practice money)</button>
            <button role="radio" aria-checked={account === "real"} className={account === "real" ? "on" : ""} onClick={() => setAccount("real")}>Real money</button>
          </div>
          {account === "paper" && <p className="sub">Paper sizes every trade by risk, like the lab: a stop-out loses at most {DEFAULT_RISK_PCT}% of the balance. The amount is the most it will put in.</p>}
          {account === "real" && <p className="sub warn-text">Real money: you'll pick the broker and confirm on the next screen. Your daily loss limit, the {MAX_OPEN}-position limit and a stop-loss on every order are enforced there.</p>}
        </div>
        <div className="auto-field"><span className="auto-label">Amount</span>
          <div className="seg" role="radiogroup" aria-label="Amount is">
            <button role="radio" aria-checked={mode === "each"} className={mode === "each" ? "on" : ""} onClick={() => setMode("each")}>Per trade</button>
            <button role="radio" aria-checked={mode === "total"} className={mode === "total" ? "on" : ""} onClick={() => setMode("total")}>Total, split equally</button>
          </div>
          <label className="approve-amt">$ <input type="number" min={1} step={50} value={amount} onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))} aria-label="Amount in dollars" /></label>
        </div>
      </div>

      {err && <p className="err">{err}</p>}
      {loading && <p className="sub">Loading setups…</p>}
      {!loading && shown.length === 0 && <p className="card sub">No setup qualifies with these filters right now. Tested-edge setups appear about once a day across all markets; try a longer window.</p>}

      {shown.length > 0 && (
        <ul className="approve-list">
          {shown.map((x) => {
            const r = x.r, s = r.setup!, k = keyOf(r), on = sel.has(k);
            const p = plan.find((q) => keyOf(q.x.r) === k);
            const fit = fitAmount(x);
            return (
              <li key={k} className={`card approve-row${on ? " on" : ""}`}>
                <label className="pd-check"><input type="checkbox" checked={on} onChange={() => toggle(k)} aria-label={`Select ${r.label}`} /></label>
                <div className="approve-main">
                  <button className="link" onClick={() => onOpen(r.symbol, r.tf)}><b>{r.label}</b></button> <PctBadge approved score={r.score} /> <span className="sub">{r.market} · Daily · Buy · {s.name} ({s.degree})</span>
                  <span className="sub mono">Price {fmt(r.price)} · Stop {fmt(s.stop)} · Target 2 {fmt(s.target2)} · {s.rr2.toFixed(1)}R to target 2</span>
                  <span className="approve-track">Historical win rate <b>{pct(x.track.win)}</b> over <b>{x.track.n.toLocaleString("en-US")}</b> similar past trades · average <b>{x.track.avgR >= 0 ? "+" : ""}{x.track.avgR.toFixed(2)}R</b> after costs · chance of a loss <b>{pct(1 - x.track.win)}</b> · worst losing streak <b>{x.track.worstStreak}</b></span>
                  <span className="sub">Lab group: {x.track.label}</span>
                  {on && p && <span className={p.risk > (perTradeCap ?? Infinity) * 1.0001 ? "err" : "sub"}>Puts {usd(p.amt)} on it; money at risk if the stop is hit: <b>{usd(p.risk)}</b>{perTradeCap != null ? ` (${pct(p.risk / (balance || 1), 2)} of your account)` : ""}.{fit != null && p.risk > perTradeCap! * 1.0001 ? ` To risk ${riskPct}% use about ${usd(fit)}.` : ""}</span>}
                  {results[k] && <span className={results[k]!.startsWith("Not") ? "err" : "ok-msg"}>{results[k]}</span>}
                </div>
                <div className="approve-one">
                  {account === "paper"
                    ? <ConfirmButton className="btn small" label="Take (paper)" question={`Open a paper trade on ${r.label} with ${usd(on && p ? p.amt : used(x, amount))}? Money at risk: ${usd((on && p ? p.amt : used(x, amount)) * x.riskShare)}.`} yes="Open it" busy={busy} onConfirm={() => placePaper([{ x, amt: on && p ? p.amt : used(x, amount) }])} />
                    : <button className="btn small" onClick={() => toReal([x])}>Real money…</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {chosen.length > 0 && (
        <div className="card approve-total" aria-live="polite">
          <p><b>{chosen.length}</b> selected · total amount <b>{usd(totalAmt)}</b> · total money at risk if every stop is hit <b>{usd(totalRisk)}</b>{balance != null ? ` (${pct(totalRisk / balance, 2)} of your ${account === "paper" ? "paper " : ""}account)` : ""}.</p>
          {tooBig.length > 0 && <p className="err">Warning: {tooBig.length === 1 ? `${tooBig[0]!.x.r.label} risks` : `${tooBig.length} trades risk`} more than the default {riskPct}% of your account per trade. Lower the amount or confirm only if you mean it.</p>}
          {alreadyOpen.length > 0 && <p className="err">Already open: {alreadyOpen.join(", ")}. A second position doubles the risk on one market.</p>}
          {overMax && <p className="err">{openSyms.length} paper positions are open and the limit is {MAX_OPEN} at once, so only {room} more can be opened. Unselect some.</p>}
          {account === "paper"
            ? <ConfirmButton className="btn primary" label={`Take ${chosen.length} paper trade${chosen.length === 1 ? "" : "s"}`} disabled={overMax || totalAmt <= 0} busy={busy}
                question={`Open ${chosen.length} paper trade${chosen.length === 1 ? "" : "s"} for ${usd(totalAmt)} in total? Money at risk if every stop is hit: ${usd(totalRisk)}.${tooBig.length ? ` ${tooBig.length} risk more than ${riskPct}% each.` : ""}`}
                yes="Open them" onConfirm={() => placePaper(plan)} />
            : <button className="btn primary" onClick={() => toReal(chosen)}>Continue to real-money ticket ({chosen.length})</button>}
        </div>
      )}
      <p className="sub">Track record source: {EDGE_TRACK.source}</p>
    </section>
  );
}
