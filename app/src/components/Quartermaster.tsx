import { useCallback, useEffect, useRef, useState } from "react";
import { fmt } from "../engine/analyze";
import { costsFor, roundTripPct } from "../engine/costs";
import { TF_HOURS } from "../engine/layman";
import type { Setup, Tf } from "../engine/types";
import { getPicks, paper, store, save, type AutoPick, type PickRow } from "../lib/api";
import { parseCommand } from "../lib/qmParse";
import { isTested } from "../lib/tested";
import { isFresh, pickOf } from "./Picks";

/* Viko Quartermaster: a no-AI command helper. It only calls functions the app already has. It never places real-money orders. */

type Msg = { id: number; who: "me" | "qm"; text: string };
type Pending = { kind: "open"; pick: AutoPick; entry: number; amount: number } | { kind: "close"; ids: string[]; labels: string[] };
type Props = { view: string; go: (v: string) => void; appKey: string; onNeedKey: () => void; account: number; riskPct: number; market?: { id: string; label: string; tf: string }; setup?: Setup | null; onOpenMarket: (id: string, tf?: string) => void };

const VIEW_LABEL: Record<string, [string, string]> = {
  analyse: ["Analyse", "the chart page: pick a market and timeframe, and Viko draws the wave count, verdict, entry, stop and targets."],
  picks: ["Today's picks", "setups found by the background scan of all markets; approved ones are the strongest."],
  top: ["High performers", "markets whose setups did best in past tests."],
  trades: ["My trades", "your real-money trades."],
  alerts: ["Alerts", "price and setup alerts."],
  auto: ["Auto-trade", "plans that place several trades at once for a set time."],
  brokers: ["Brokers", "broker connections and keys."],
  guide: ["How to use", "a short guide to the app."],
  markets: ["Markets", "the list of markets you can open."],
  paper: ["Paper trading", "practice trades with pretend money and live prices."],
  scan: ["Scan", "scan markets for setups yourself."],
  backtest: ["Backtest", "test Viko's rules on past prices."],
  record: ["Track record", "how Viko's trades have done, after costs."],
  journal: ["Journal", "your saved analyses and notes."],
  rules: ["How it decides", "the rules behind each verdict."],
};
const HELP = `I understand:
- where am I / explain this page
- best trades / what should I trade / scan
- I have $500, take profit in 3 days
- paper buy TM 2000  (asks you to confirm)
- close TM  (paper, asks you to confirm)
- show my trades / how am I doing
- go to paper / picks / record ...
- quick money
Real-money orders are never placed from here.`;

const usd = (x: number) => `${x < -0.004 ? "-" : ""}$${Math.abs(x).toFixed(2)}`;
const move = (from: number, to: number) => Math.abs(to - from) / from;
const dur = (h: number) => (h < 48 ? `${Math.max(1, Math.round(h))} h` : `${Math.round(h / 24)} days`);
const tfH = (tf: string) => TF_HOURS[tf as Tf] ?? 1;
const tested = isTested;

/** Same figures PaperTicket shows: half closes at target 1, costs included. */
function figures(symbol: string, entry: number, stop: number, t1: number, t2: number, money: number) {
  const c = costsFor(symbol);
  return {
    loss: money * move(entry, stop) + money * roundTripPct(c, true),
    p1: (money / 2) * move(entry, t1) - money * roundTripPct(c, false),
    p2: (money / 2) * move(entry, t1) + (money / 2) * move(entry, t2) - money * roundTripPct(c, false),
  };
}

let picksCache: { at: number; rows: PickRow[] } | null = null;
async function loadRows(): Promise<PickRow[]> {
  if (picksCache && Date.now() - picksCache.at < 60_000) return picksCache.rows;
  const j = await getPicks();
  picksCache = { at: Date.now(), rows: j.rows };
  return j.rows;
}
const usable = (rows: PickRow[]) => { const now = Date.now(); return rows.filter((r) => r.setup && r.dir && !r.hard_fail && isFresh(r, now) && (r.verdict === "APPROVED" || tested(r) || (r.score ?? 0) >= 55)); };
const rank = (a: PickRow, b: PickRow) => (+tested(b) - +tested(a)) || (+(b.verdict === "APPROVED") - +(a.verdict === "APPROVED")) || ((b.score ?? 0) - (a.score ?? 0));
const symKey = (symbol: string) => { const u = symbol.toUpperCase(); const crypto = u.startsWith("CRYPTO:"); let k = u.includes(":") ? u.slice(u.indexOf(":") + 1) : u; k = k.replace(/=X$|=F$/, ""); if (crypto) k = k.replace(/USDT$/, ""); return k; };
const isExact = (r: { symbol: string; label: string }, s: string) => { const S = s.toUpperCase(); return r.symbol.toUpperCase() === S || symKey(r.symbol) === S || r.label.toUpperCase() === S; };
const isLoose = (r: { symbol: string; label: string }, s: string) => { const S = s.toUpperCase(); return r.label.toUpperCase().startsWith(S + " ") || (S.length >= 3 && (r.symbol.toUpperCase().replace(/[:=]/g, "").includes(S) || r.label.toUpperCase().includes(S))); };
/** Exact matches win; substring matching is only a fallback when nothing matches exactly. */
const matchRows = <T extends { symbol: string; label: string }>(rows: T[], s: string): T[] => { const ex = rows.filter((r) => isExact(r, s)); return ex.length ? ex : rows.filter((r) => isLoose(r, s)); };
const matchSym = (r: { symbol: string; label: string }, s: string) => matchRows([r], s).length > 0;
const tag = (r: PickRow) => (tested(r) ? "TESTED EDGE" : r.verdict === "APPROVED" ? "approved, not tested" : "practice only");

export default function Quartermaster(p: Props) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => { const m = store<Msg[]>("qm", []); return Array.isArray(m) ? m.slice(-30) : []; });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(Date.now());
  const props = useRef(p); props.current = p;

  useEffect(() => { try { save("qm", msgs.slice(-30)); } catch { /* ignore */ } endRef.current?.scrollIntoView?.({ block: "end" }); }, [msgs, pending]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  const say = useCallback((who: Msg["who"], t: string) => setMsgs((m) => [...m, { id: ++nextId.current, who, text: t }].slice(-30)), []);

  const where = (): string => {
    const [name, blurb] = VIEW_LABEL[p.view] ?? [p.view, "a page of the app."];
    let t = `You are on "${name}": ${blurb}`;
    if (p.market) {
      t += `\nOpen market: ${p.market.label}, ${p.market.tf} chart.`;
      const s = p.setup;
      if (s) t += `\nVerdict: ${s.verdict} (${s.dir === "long" ? "buy" : "sell"}, ${s.name}, score ${s.score}%).\nEntry ${fmt(s.entry)}, stop ${fmt(s.stop)}, target 1 ${fmt(s.target1)}, target 2 ${fmt(s.target2)}.\nReward:risk ${s.rr1.toFixed(1)} to target 1, ${s.rr2.toFixed(1)} to target 2.\nTested edge: ${s.edge?.ok ? "yes" : "no"}. ${s.edge?.why ?? ""}`;
      else t += "\nNo setup is showing for it right now.";
    }
    return t;
  };

  const best = async (): Promise<string> => {
    const list = usable(await loadRows()).sort(rank).slice(0, 5);
    if (!list.length) return "No usable setups in today's scan right now. Viko keeps its bar high; it checks again every 15 minutes.";
    const lines = list.map((r, i) => {
      const s = r.setup!, price = r.price, stake = Math.min(p.account, (p.account * p.riskPct / 100) / Math.max(move(price, s.stop), 0.002));
      const f = figures(r.symbol, price, s.stop, s.target1, s.target2, stake);
      return `${i + 1}. ${r.label} ${r.tf}, ${s.dir === "long" ? "buy" : "sell"} [${tag(r)}]\n   entry ${fmt(price)}, stop ${fmt(s.stop)}, T1 ${fmt(s.target1)}. Stake ${usd(stake)}: loses ${usd(f.loss)} at the stop, gains ${usd(f.p1)} if half closes at T1 (rest at break-even).`;
    });
    return `Top ${list.length} from today's scan (stake sized to risk ${p.riskPct}% of ${usd(p.account)}):\n${lines.join("\n")}\nTargets, not promises.`;
  };

  const plan = async (amount: number | undefined, hours: number | undefined): Promise<string> => {
    if (!amount) return "How much money do you have? e.g. \"I have $500, take profit in 3 days\".";
    const rows = usable(await loadRows()).sort(rank);
    const fits = (r: PickRow) => hours == null || (r.setup!.expectBars ?? 3) * tfH(r.tf) <= hours;
    const horizon = hours == null ? "any time" : dur(hours);
    const good = rows.filter((r) => tested(r) && fits(r)).slice(0, 3);
    const mk = (list: PickRow[]) => {
      const n = list.length, cap = amount / n;
      let tl = 0, tp = 0;
      const lines = list.map((r) => {
        const s = r.setup!, sp = Math.max(move(r.price, s.stop), 0.002);
        const stake = Math.min(cap, (p.account * p.riskPct / 100) / sp);
        const f = figures(r.symbol, r.price, s.stop, s.target1, s.target2, stake);
        tl += f.loss; tp += f.p1;
        return `- ${r.label} ${r.tf} ${s.dir === "long" ? "buy" : "sell"}: stake ${usd(stake)}, entry ${fmt(r.price)}, stop ${fmt(s.stop)}, T1 ${fmt(s.target1)} (about ${dur((s.expectBars ?? 3) * tfH(r.tf))}). Loses ${usd(f.loss)} at the stop, gains ${usd(f.p1)} if half closes at T1 (rest at break-even).`;
      });
      return { lines, tl, tp };
    };
    if (good.length) {
      const { lines, tl, tp } = mk(good);
      return `With ${usd(amount)} and ${horizon}, tested-edge setups that should reach T1 in time:\n${lines.join("\n")}\nIf every stop hit: ${usd(-tl)}. If every one reaches T1: ${usd(tp)}. Targets, not promises; any single trade can lose.`;
    }
    const prac = rows.filter(fits).slice(0, 3);
    const why = hours != null && hours < 24 * 7 ? " The tested edge is on daily charts and those usually take weeks." : "";
    if (!prac.length) return `Honest answer: nothing tested fits ${horizon} right now, and no practice setup does either.${why} Waiting is a valid choice. You could widen the time, or ask "best trades".`;
    const { lines, tl, tp } = mk(prac);
    return `Honest answer: nothing with a tested edge fits ${horizon} right now.${why} These are practice-only (no proven edge), so use PAPER money:\n${lines.join("\n")}\nIf every stop hit: ${usd(-tl)}; if all reach T1: ${usd(tp)}. To practise, say e.g. "paper buy ${prac[0]!.label.split(" ")[0]} ${Math.round(amount / prac.length)}".`;
  };

  const askOpen = async (symbol: string | undefined, amount: number | undefined): Promise<string> => {
    if (!symbol) return "Which market? e.g. \"paper buy TM 2000\".";
    const m = p.market, s = p.setup;
    let pick: AutoPick | null = null, entry = 0;
    const rows = matchRows(usable(await loadRows()).sort(rank), symbol);
    if (m && s && matchSym({ symbol: m.id, label: m.label }, symbol)) {
      pick = { symbol: m.id, label: m.label, market: "", tf: m.tf, dir: s.dir, score: s.score, name: `${s.name} (${s.degree})`, stop: s.stop, target1: s.target1, target2: s.target2, expectBars: s.expectBars ?? 3 }; entry = s.entry;
    } else if (rows[0]) { pick = pickOf(rows[0]); entry = rows[0].price; }
    if (!pick) return `I have no current setup for "${symbol}" in today's scan${m ? " or on the open chart" : ""}. Open it in Analyse to get one, or try "best trades".`;
    const money = amount ?? Math.min(p.account, (p.account * p.riskPct / 100) / Math.max(move(entry, pick.stop), 0.002));
    const f = figures(pick.symbol, entry, pick.stop, pick.target1, pick.target2, money);
    setPending({ kind: "open", pick, entry, amount: Math.round(money * 100) / 100 });
    const budget = p.account * p.riskPct / 100;
    let warn = "";
    if (f.loss > budget * 1.05) warn += `\nRisk warning: that loss is more than your ${p.riskPct}% risk setting (about ${usd(budget)}). About ${usd(money * budget / f.loss)} would keep it within it.`;
    if (move(entry, pick.stop) > 0.15) warn += "\nVery wide stop (over 15% away): treat this as practice.";
    try { const st = p.appKey ? await paper.state(p.appKey) : null; if (st?.open?.some((t: { symbol: string }) => t.symbol === pick!.symbol)) warn += `\nYou already have an open paper trade in ${pick.label}; this would double your exposure.`; } catch { /* ignore */ }
    return `PAPER ${pick.dir === "long" ? "buy" : "sell"} ${pick.label}, ${pick.tf} chart${amount ? "" : " (amount sized to your risk)"}:\nMoney ${usd(money)} at about ${fmt(entry)}. Stop ${fmt(pick.stop)}, T1 ${fmt(pick.target1)}, T2 ${fmt(pick.target2)}.\nLoses ${usd(f.loss)} at the stop; gains ${usd(f.p1)} if half closes at T1 and the rest at break-even, or ${usd(f.p2)} if half reaches T1 and half T2. Practice money only.${warn}\nReply "yes" to open it, or "no".`;
  };

  const askClose = async (symbol: string | undefined): Promise<string> => {
    if (!p.appKey) { p.onNeedKey(); return "I need your app key first (opening Settings)."; }
    const st = await paper.state(p.appKey);
    const list = symbol ? matchRows(st.open, symbol) : st.open.length === 1 ? st.open : [];
    if (!list.length) return symbol ? `No open paper trade matches "${symbol}". Say "show my trades".` : "Which trade? e.g. \"close TM\".";
    if (list.length > 1) return `More than one open paper trade matches "${symbol}", so I have not closed anything. Which one?\n${list.map((t) => `- ${t.label} ${t.tf} ${t.dir === "long" ? "buy" : "sell"}, opened ${new Date(t.opened_at).toLocaleString()}`).join("\n")}\nSay the full label of the one you want, or close it on the Paper page.`;
    setPending({ kind: "close", ids: list.map((t) => t.id), labels: list.map((t) => t.label) });
    return `Close PAPER trade${list.length > 1 ? "s" : ""}: ${list.map((t) => `${t.label} (${t.dir === "long" ? "buy" : "sell"}, entry ${fmt(t.entry)})`).join(", ")} at the market price?\nReply "yes" or "no".`;
  };

  const trades = async (): Promise<string> => {
    if (!p.appKey) { p.onNeedKey(); return "I need your app key first (opening Settings)."; }
    const st = await paper.state(p.appKey);
    const un = (t: (typeof st.open)[number]) => ((t.dir === "long" ? 1 : -1) * ((t.last_price ?? t.entry) - t.entry)) * t.qty_open;
    const open = st.open.map((t) => `- ${t.label} ${t.tf} ${t.dir === "long" ? "buy" : "sell"}: entry ${fmt(t.entry)}, last ${fmt(t.last_price ?? t.entry)}, P/L ${usd(un(t) + Number(t.realized || 0))}`);
    const wins = st.closed.filter((t) => Number(t.realized) > 0).length, total = st.closed.reduce((a, t) => a + Number(t.realized), 0);
    const openPnl = st.open.reduce((a, t) => a + un(t), 0);
    return `Paper account: balance ${usd(Number(st.account.balance))}.\nOpen trades (${st.open.length}), unrealised ${usd(openPnl)}:${open.length ? "\n" + open.join("\n") : " none"}\nClosed: ${st.closed.length}${st.closed.length ? `, ${wins} winners, total ${usd(total)}` : ""}.`;
  };

  const confirm = async (yes: boolean) => {
    const pd = pending; setPending(null);
    if (!pd) { say("qm", "Nothing is waiting for confirmation."); return; }
    if (!yes) { say("qm", "Cancelled. Nothing was done."); return; }
    if (!p.appKey) { p.onNeedKey(); say("qm", "I need your app key first (opening Settings)."); return; }
    setBusy(true);
    try {
      if (pd.kind === "open") {
        const k = pd.pick;
        await paper.open(p.appKey, { symbol: k.symbol, label: k.label, tf: k.tf, dir: k.dir, stop: k.stop, target1: k.target1, target2: k.target2, setup: `${k.name}, ${k.tf}`, score: k.score, tip: "", source: "manual", amount: pd.amount });
        say("qm", `Paper trade opened: ${k.label} ${usd(pd.amount)}. See it on the Paper page.`);
      } else {
        for (const id of pd.ids) await paper.close(p.appKey, id);
        say("qm", `Closed paper trade${pd.ids.length > 1 ? "s" : ""}: ${pd.labels.join(", ")}.`);
      }
    } catch (e) { say("qm", `That didn't work: ${(e as Error).message}`); }
    setBusy(false);
  };

  const run = async (raw: string) => {
    const c = parseCommand(raw);
    if (c.intent === "yes") return confirm(true);
    if (c.intent === "no") return confirm(false);
    setPending(null);
    setBusy(true);
    try {
      let r = "";
      switch (c.intent) {
        case "help": r = HELP; break;
        case "where": r = where(); break;
        case "best": r = await best(); break;
        case "plan": r = await plan(c.amount, c.hours); break;
        case "paperOpen": r = await askOpen(c.symbol, c.amount); break;
        case "close": r = await askClose(c.symbol); break;
        case "trades": r = await trades(); break;
        case "go": if (c.page && VIEW_LABEL[c.page]) { p.go(c.page); r = `Opening ${VIEW_LABEL[c.page]![0]}.`; } else r = "I don't know that page."; break;
        case "quick": r = "Honest answer: Viko's lab found no proven edge for quick trades. On 15m charts the average was -0.08R over 1,280 setups, on 1h -0.04R over 3,359, and forex lost -0.08R to -0.25R. Only the daily-chart wave-3 buy on stocks, funds, indices and commodities tested positive, and it takes weeks.\nIf you want to practise intraday anyway, I can open PAPER trades only: say \"best trades\", then \"paper buy <symbol> <amount>\"."; break;
        case "real": p.go("picks"); r = "I never place real-money orders from chat. I've opened Today's picks: tick a setup and use the real-money button there (or My trades / Brokers). Real orders always need your own confirmation on that page. For practice, say \"paper buy <symbol> <amount>\"."; break;
        default: r = "I didn't get that. Closest commands: \"best trades\", \"I have $500, take profit in 3 days\", \"paper buy TM 2000\", \"show my trades\", \"where am I\", \"go to paper\". Say \"help\" for all.";
      }
      say("qm", r);
    } catch (e) { say("qm", `Sorry, that failed: ${(e as Error).message}`); }
    setBusy(false);
  };

  const send = () => { const t = text.trim(); if (!t || busy) return; setText(""); say("me", t); void run(t); };

  return (
    <>
      <button type="button" className="qm-fab" title="Viko Quartermaster" aria-label="Viko Quartermaster: open command chat" aria-expanded={open} onClick={() => setOpen((o) => !o)}>QM</button>
      {open && (
        <div className="qm-panel" role="dialog" aria-label="Viko Quartermaster chat" onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); } }}>
          <div className="qm-head"><b>Viko Quartermaster</b><button type="button" className="qm-x" aria-label="Close Quartermaster" onClick={() => setOpen(false)}>x</button></div>
          <div className="qm-list" role="log" aria-live="polite" aria-label="Messages">
            {msgs.length === 0 && <p className="qm-msg qm">Hi, I'm the Quartermaster. Type "help" to see what I can do. I never place real-money orders.</p>}
            {msgs.map((m) => <p key={m.id} className={`qm-msg ${m.who}`}>{m.text}</p>)}
            {pending && <div className="qm-actions"><button type="button" className="btn primary" disabled={busy} onClick={() => void confirm(true)}>Confirm</button><button type="button" className="btn" disabled={busy} onClick={() => void confirm(false)}>Cancel</button></div>}
            {busy && <p className="qm-msg qm">Working...</p>}
            <div ref={endRef} />
          </div>
          <form className="qm-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} aria-label="Type a command" placeholder='Try "best trades"' autoComplete="off" />
            <button type="submit" className="btn primary" disabled={busy || !text.trim()} aria-label="Send">Send</button>
          </form>
        </div>
      )}
    </>
  );
}
export { Quartermaster };
