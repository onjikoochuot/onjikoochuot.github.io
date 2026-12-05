import { useBackClose } from "../lib/hist";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { fmt } from "../engine/analyze";
import { costsFor, roundTripPct } from "../engine/costs";
import type { Setup } from "../engine/types";
import { getPicks, paper, qm, store, save, type AutoPick, type PickRow, type QmAction, type QmNote } from "../lib/api";
import { parseCommand } from "../lib/qmParse";
import { isTested } from "../lib/tested";
import { isFresh, pickOf } from "./Picks";
import ConfirmButton from "./Confirm";

/* Viko Quartermaster: AI assistant (server: viko-qm) plus a few instant commands. It only calls functions the app already has. It never places real-money orders. */

type Msg = { id: number; who: "me" | "qm"; text: string; brain?: "claude" | "free" };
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
const HELP = `Ask me anything in plain words: what to trade, why a setup is or is not approved, how your paper trades are doing, what the lab proved. I reason over your account, today's picks and what I remember about you.
Instant commands:
- paper buy TM 2000  (asks you to confirm)
- close TM  (paper, asks you to confirm)
- show my trades
- go to paper / picks / record ...
- yes / no (to confirm)
Tell me a preference or correction and I will remember it ("What I remember" below).
Real-money orders are never placed from here.`;

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
/** Only short, command-shaped messages are answered instantly without the AI. */
function isLocal(intent: string, raw: string, hasPending: boolean): boolean {
  const n = words(raw);
  switch (intent) {
    case "yes": case "no": return hasPending;
    case "help": return n <= 3;
    case "go": return n <= 6;
    case "trades": return n <= 5;
    case "close": return n <= 5;
    case "paperOpen": return n <= 8;
    default: return false;
  }
}

/** Minimal markdown: **bold**, "- " and "1. " lists, line breaks. Built as React nodes, so nothing is injected as HTML. */
function inline(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (/^\*\*[^*]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : part));
}
function Md({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let list: { ordered: boolean; items: ReactNode[][] } | null = null;
  const flush = () => { if (list) { const L = list; out.push(L.ordered ? <ol key={out.length}>{L.items.map((it, i) => <li key={i}>{it}</li>)}</ol> : <ul key={out.length}>{L.items.map((it, i) => <li key={i}>{it}</li>)}</ul>); list = null; } };
  for (const line of text.split("\n")) {
    const b = line.match(/^\s*(?:[-*\u2022])\s+(.*)$/), o = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (b || o) { const ordered = !!o; if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] }; } list.items.push(inline((b ?? o)![1]!)); continue; }
    flush();
    const h = line.match(/^\s*#{1,4}\s+(.*)$/);
    if (h) out.push(<p key={out.length}><strong>{inline(h[1]!)}</strong></p>);
    else if (line.trim()) out.push(<p key={out.length}>{inline(line)}</p>);
  }
  flush();
  return <>{out}</>;
}

const usd = (x: number) => `${x < -0.004 ? "-" : ""}$${Math.abs(x).toFixed(2)}`;
const move = (from: number, to: number) => Math.abs(to - from) / from;
const tested = isTested;

/** Same figures PaperTicket shows: the whole position closes at target 2 (or turns back after target 1 and exits on the trailing stop), costs included. */
function figures(symbol: string, entry: number, stop: number, t1: number, t2: number, money: number) {
  const c = costsFor(symbol);
  return {
    loss: money * move(entry, stop) + money * roundTripPct(c, true),
    p1: money * 0.5 * move(entry, t1) - money * roundTripPct(c, true), // reaches T1, turns back: trailing stop locks in half the gain
    p2: money * move(entry, t2) - money * roundTripPct(c, false), // whole position closes at T2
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

export default function Quartermaster(p: Props) {
  const [open, setOpen] = useState(false);
  useBackClose(open, () => setOpen(false));
  const [msgs, setMsgs] = useState<Msg[]>(() => { const m = store<Msg[]>("qm", []); return Array.isArray(m) ? m.slice(-30) : []; });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [big, setBig] = useState(false);
  const [showMem, setShowMem] = useState(false);
  const [notes, setNotes] = useState<QmNote[] | null>(null);
  const [vh, setVh] = useState<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(Date.now());
  const props = useRef(p); props.current = p;

  useEffect(() => { try { save("qm", msgs.slice(-30)); } catch { /* ignore */ } endRef.current?.scrollIntoView?.({ block: "end" }); }, [msgs, pending]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  // On phones the keyboard shrinks the visual viewport; follow it so the input stays visible.
  useEffect(() => {
    const v = window.visualViewport;
    if (!open || !v) { setVh(null); return; }
    const f = () => { setVh(Math.round(v.height)); endRef.current?.scrollIntoView?.({ block: "end" }); };
    f(); v.addEventListener("resize", f);
    return () => v.removeEventListener("resize", f);
  }, [open]);
  const grow = () => { const el = inputRef.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 5 * 22 + 16)}px`; };
  useEffect(grow, [text]);

  const say = useCallback((who: Msg["who"], t: string, brain?: Msg["brain"]) => setMsgs((m) => [...m, { id: ++nextId.current, who, text: t, brain }].slice(-30)), []);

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
    return `PAPER ${pick.dir === "long" ? "buy" : "sell"} ${pick.label}, ${pick.tf} chart${amount ? "" : " (amount sized to your risk)"}:\nMoney ${usd(money)} at about ${fmt(entry)}. Stop ${fmt(pick.stop)}, T1 ${fmt(pick.target1)}, T2 ${fmt(pick.target2)}.\nLoses ${usd(f.loss)} at the stop; gains ${usd(f.p2)} if it reaches T2 (the whole position closes there), or about ${usd(f.p1)} if it reaches T1 and then turns back (the trailing stop locks in about half the gain). Practice money only.${warn}\nReply "yes" to open it, or "no".`;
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

  const askAi = async (history: Msg[]) => {
    if (!p.appKey) { p.onNeedKey(); say("qm", "I need your app key to think with the AI. Add it in Settings, then ask again."); return; }
    const s = p.setup;
    const context = {
      view: p.view,
      market: p.market ?? null,
      setup: s ? { dir: s.dir, verdict: s.verdict, score: s.score, name: s.name, entry: s.entry, stop: s.stop, target1: s.target1, target2: s.target2, rr1: s.rr1, expectBars: s.expectBars ?? null, edgeOk: s.edge?.ok ?? false, edgeWhy: s.edge?.why ?? "" } : null,
      account: p.account, riskPct: p.riskPct,
    };
    const messages = history.slice(-20).map((m) => ({ role: (m.who === "me" ? "user" : "assistant") as "user" | "assistant", content: m.text }));
    const a = await qm.ask(p.appKey, messages, context);
    say("qm", a.reply, a.brain);
    for (const act of a.actions ?? []) await doAction(act);
  };

  const doAction = async (act: QmAction) => {
    if (act.type === "go") { if (VIEW_LABEL[act.page]) { p.go(act.page); say("qm", `Opening ${VIEW_LABEL[act.page]![0]}.`); } return; }
    if (act.type === "paper_open") { say("qm", await askOpen(act.symbol.split(":").pop() ?? act.symbol, act.amount)); return; }
    if (act.type === "paper_close") {
      const st = await paper.state(p.appKey);
      const t = st.open.find((x) => x.id === act.id);
      if (!t) { say("qm", "I could not find that open paper trade any more."); return; }
      setPending({ kind: "close", ids: [t.id], labels: [t.label] });
      say("qm", `Close PAPER trade: ${t.label} (${t.dir === "long" ? "buy" : "sell"}, entry ${fmt(t.entry)}) at the market price?\nReply "yes" or "no".`);
    }
  };

  const loadNotes = async () => { if (!p.appKey) { p.onNeedKey(); return; } try { setNotes(await qm.memory(p.appKey)); } catch (e) { say("qm", `Could not load my notes: ${(e as Error).message}`); } };
  const forget = async (id: string) => { try { await qm.forget(p.appKey, id); setNotes((n) => (n ? n.filter((x) => x.id !== id) : n)); } catch (e) { say("qm", `Could not forget that: ${(e as Error).message}`); } };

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
        const ok: string[] = [], bad: string[] = [];
        for (let i = 0; i < pd.ids.length; i++) { try { await paper.close(p.appKey, pd.ids[i]); ok.push(pd.labels[i] ?? pd.ids[i]); } catch (e) { bad.push(`${pd.labels[i] ?? pd.ids[i]} (${(e as Error).message})`); } }
        say("qm", `${ok.length ? `Closed paper trade${ok.length > 1 ? "s" : ""}: ${ok.join(", ")}.` : ""}${bad.length ? `${ok.length ? " " : ""}Could not close: ${bad.join(", ")}.` : ""}`);
      }
    } catch (e) { say("qm", `That didn't work: ${(e as Error).message}`); }
    setBusy(false);
  };

  const run = async (raw: string, history: Msg[]) => {
    const c = parseCommand(raw);
    const local = isLocal(c.intent, raw, !!pending);
    if (local && c.intent === "yes") return confirm(true);
    if (local && c.intent === "no") return confirm(false);
    setPending(null);
    setBusy(true);
    try {
      if (!local) { await askAi(history); setBusy(false); return; }
      let r = "";
      switch (c.intent) {
        case "help": r = HELP; break;
        case "paperOpen": r = await askOpen(c.symbol, c.amount); break;
        case "close": r = await askClose(c.symbol); break;
        case "trades": r = await trades(); break;
        case "go": if (c.page && VIEW_LABEL[c.page]) { p.go(c.page); r = `Opening ${VIEW_LABEL[c.page]![0]}.`; } else r = "I don't know that page."; break;
        default: r = "I could not read that as a command."; break;
      }
      say("qm", r);
    } catch (e) { say("qm", `Sorry, that failed: ${(e as Error).message}`); }
    setBusy(false);
  };

  const send = () => {
    const t = text.trim(); if (!t || busy) return;
    setText("");
    const mine: Msg = { id: ++nextId.current, who: "me", text: t };
    setMsgs((m) => [...m, mine].slice(-30));
    void run(t, [...msgs, mine]);
  };

  return (
    <>
      {!(open && vh !== null && window.innerWidth <= 700) && <MovableFab open={open} onTap={() => setOpen((o) => !o)} />}
      {open && (
        <div className={`qm-panel${big ? " big" : ""}`} style={vh && window.innerWidth <= 700 ? { height: vh } : undefined} role="dialog" aria-label="Viko Quartermaster chat" onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); } }}>
          <div className="qm-head">
            <b>Viko Quartermaster</b>
            <span className="qm-head-btns">
              <button type="button" className="qm-x qm-expand" aria-label={big ? "Make smaller" : "Full screen"} onClick={() => setBig((b) => !b)}>{big ? "\u2921" : "\u2922"}</button>
              <button type="button" className="qm-x" aria-label="Close Quartermaster" onClick={() => setOpen(false)}>{"\u2715"}</button>
            </span>
          </div>
          <div className="qm-list" role="log" aria-live="polite" aria-label="Messages">
            {msgs.length === 0 && <div className="qm-msg qm"><p>Hi, I'm the Quartermaster. Ask me anything about your trades, today's picks or what the lab proved. I never place real-money orders.</p></div>}
            {msgs.map((m) => (
              <div key={m.id} className={`qm-msg ${m.who}`}>
                {m.who === "qm" ? <Md text={m.text} /> : <p>{m.text}</p>}
                {m.brain && <span className="qm-badge">{m.brain === "claude" ? "Claude" : "Free AI"}</span>}
              </div>
            ))}
            {pending && <div className="qm-actions"><button type="button" className="btn primary" disabled={busy} onClick={() => void confirm(true)}>Confirm</button><button type="button" className="btn" disabled={busy} onClick={() => void confirm(false)}>Cancel</button></div>}
            {busy && <div className="qm-msg qm qm-think"><p>thinking{"\u2026"}</p></div>}
            <div ref={endRef} />
          </div>
          {showMem && (
            <div className="qm-mem">
              <b>What I remember</b>
              {notes === null ? <p>Loading{"\u2026"}</p> : notes.length === 0 ? <p>Nothing yet. Tell me a preference and I will keep it.</p> : (
                <ul>{notes.map((n) => <li key={n.id}><span>{n.note}</span><ConfirmButton className="btn" label="Forget" question="Forget this note?" yes="Yes, forget" onConfirm={() => void forget(n.id)} /></li>)}</ul>
              )}
            </div>
          )}
          <div className="qm-foot"><button type="button" className="qm-link" onClick={() => { const v = !showMem; setShowMem(v); if (v) void loadNotes(); }}>{showMem ? "Hide what I remember" : "What I remember"}</button></div>
          <form className="qm-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea ref={inputRef} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} aria-label="Message the Quartermaster" placeholder="Ask anything, or try paper buy TM 2000" autoComplete="off" />
            <button type="submit" className="btn primary" disabled={busy || !text.trim()} aria-label="Send">Send</button>
          </form>
        </div>
      )}
    </>
  );
}
export { Quartermaster };

const FAB_KEY = "viko.qmFab";
const FAB = 48, EDGE = 8;
const clampFab = (p: { x: number; y: number }) => ({ x: Math.min(Math.max(EDGE, p.x), window.innerWidth - FAB - EDGE), y: Math.min(Math.max(EDGE, p.y), window.innerHeight - FAB - EDGE) });

/** The QM button. Drag it anywhere on the screen (mouse or finger); a tap opens the assistant. Where you leave it is remembered on this device. */
function MovableFab({ open, onTap }: { open: boolean; onTap: () => void }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(() => { try { const p = JSON.parse(localStorage.getItem(FAB_KEY) ?? "null"); return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? clampFab(p) : null; } catch { return null; } });
  const drag = useRef<{ id: number; dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null);
  useEffect(() => { const f = () => setPos((p) => (p ? clampFab(p) : p)); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  return (
    <button type="button" className={`qm-fab${drag.current?.moved ? " dragging" : ""}`} title="Viko Quartermaster (drag to move)" aria-label="Viko Quartermaster: open assistant" aria-expanded={open}
      style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined}
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); drag.current = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d || d.id !== e.pointerId) return;
        if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return; // small wobble = still a tap
        d.moved = true; setPos(clampFab({ x: e.clientX - d.dx, y: e.clientY - d.dy }));
      }}
      onPointerUp={(e) => {
        const d = drag.current; drag.current = null;
        if (!d || d.id !== e.pointerId) return;
        if (d.moved) { const p = clampFab({ x: e.clientX - d.dx, y: e.clientY - d.dy }); setPos(p); try { localStorage.setItem(FAB_KEY, JSON.stringify(p)); } catch { /* private mode */ } }
        else onTap();
      }}
      onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(); } }}
    >QM</button>
  );
}
