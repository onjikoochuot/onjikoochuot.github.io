import { useEffect, useMemo, useState } from "react";
import type { Tf } from "../engine/types";
import { fmt } from "../engine/analyze";
import { getPicks, type AutoPick, type PickRow } from "../lib/api";
import { every } from "../lib/poll";
import { isFresh } from "./Picks";
import type { PaperPick } from "./PaperTicket";
import PickCard, { type PickItem } from "./PickCard";
import BulkBar from "./BulkBar";
import { itemKey, useSelect } from "../lib/useSelect";
import { isTested } from "../lib/tested";

type Cat = "approved" | "uptrend" | "practice";
type Card = { r: PickRow; cat: Cat; dir: "long" | "short"; entry: number; stop: number; t1: number; t2: number; score: number | null; name: string };

const MAX = 15;
const CAT_BADGE: Record<Cat, string> = {
  approved: "Edge approved",
  uptrend: "Uptrend rule — tested: ~43% wins, +0.26R avg after costs, stocks/indices/funds",
  practice: "Practice — not approved",
};
const CAT_LINE: Record<Cat, string> = {
  approved: "Meets the tested rule",
  uptrend: "Tested rule, paper test running",
  practice: "Not a tested setup — for practice/learning only",
};
const CAT_TAG: Record<Cat, string> = { approved: "ok", uptrend: "ok", practice: "" };

const ago = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };

/** Stocks, indices and funds only: no crypto, forex (=X) or commodities (=F). */
const uptrendMarket = (r: PickRow) => r.symbol.startsWith("yahoo:") && !/=[XF]$/.test(r.symbol) && !/crypto|forex|commodit/i.test(r.market);

/** Up to 15 trades: edge-approved first, then Uptrend-rule signals, then the best remaining no-hard-fail picks. One card per market. */
export function chooseTrades(rows: PickRow[]): Card[] {
  const seen = new Set<string>();
  const out: Card[] = [];
  const add = (c: Card | null) => { if (c && out.length < MAX && !seen.has(c.r.symbol)) { seen.add(c.r.symbol); out.push(c); } };
  const fromSetup = (r: PickRow, cat: Cat): Card | null => r.setup && r.dir ? { r, cat, dir: r.setup.dir, entry: r.price, stop: r.setup.stop, t1: r.setup.target1, t2: r.setup.target2, score: r.score, name: `${r.setup.name} (${r.setup.degree})` } : null;
  const byScore = (a: PickRow, b: PickRow) => ((b.score ?? -1) - (a.score ?? -1)) || ((b.rr1 ?? 0) - (a.rr1 ?? 0));

  rows.filter((r) => r.verdict === "APPROVED").sort(byScore).forEach((r) => add(fromSetup(r, "approved")));
  rows.filter((r) => r.tf === "1d" && r.uptrend && uptrendMarket(r)).sort(byScore).forEach((r) => {
    const u = r.uptrend!;
    add({ r, cat: "uptrend", dir: "long", entry: r.price, stop: u.stop, t1: u.target1, t2: u.target2, score: r.score, name: "Uptrend rule, daily chart" });
  });
  rows.filter((r) => !r.hard_fail && r.score !== null).sort(byScore).forEach((r) => add(fromSetup(r, "practice")));
  return out;
}

export default function TryTrades({ account, riskPct, onOpen, onPaper, onReal }: { account: number; riskPct: number; onOpen: (id: string, tf: Tf) => void; onPaper: (p: PaperPick[]) => void; onReal: (p: AutoPick[]) => void }) {
  void account; void riskPct;
  const [rows, setRows] = useState<PickRow[]>([]);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try { const j = await getPicks(); setRows(j.all ?? j.rows); setNow(Date.now()); setErr(""); }
    catch (e) { setErr((e as Error).message); }
    setLoading(false);
  };
  useEffect(() => { load(); return every(load, 120000); }, []);

  const cards = useMemo(() => {
    const fresh = rows.filter((r) => isFresh(r, now));
    return chooseTrades(fresh.length ? fresh : rows); // never empty while any pick exists
  }, [rows, now]);
  const hasUptrend = rows.some((r) => r.uptrend);

  const items = useMemo(() => {
    const m = new Map<Card, PickItem>();
    for (const c of cards) {
      const { r } = c;
      const approved = c.cat === "approved";
      const p: AutoPick = { symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: c.dir, score: c.score ?? 0, name: c.cat === "practice" ? `${c.name}, practice at ${c.score ?? 0}%` : c.name, stop: c.stop, target1: c.t1, target2: c.t2, expectBars: r.setup?.expectBars ?? 3, price: r.price, entryLevel: c.entry, triggered: r.triggered ?? true, edgeOk: approved ? r.setup?.edge?.ok : false, atr: r.setup?.atr };
      m.set(c, { key: itemKey(r.symbol, r.tf, c.name), symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: c.dir, score: c.score, name: c.name, entry: c.entry, stop: c.stop, t1: c.t1, t2: c.t2, price: r.price, approved,
        realOk: approved && isTested(r) && (r.setup?.triggered ?? false), pick: { ...p, entry: c.entry, tip: `${CAT_LINE[c.cat]}. Paper trade only.` } });
    }
    return m;
  }, [cards]);
  const sel = useSelect<PickItem>();

  return (
    <section className="view picks">
      <header className="view-head">
        <div>
          <h2>Try a trade</h2>
          <p>Trades you can practise on paper right now. This page is never empty while Viko has any scanned pick: tested setups come first, then the best of the rest, clearly labelled.</p>
        </div>
      </header>
      <div className="card" role="note">
        <p><b>The percentage is a rule-check score, not a win chance.</b> "Approval" marks a tested, approved setup; "Confluence" marks everything else. It shows how many of Viko's checks pass. No setup wins every time, so always use the stop-loss.</p>
        <p className="sub">Tested results after costs: the edge rule wins about 43% of trades and averages +0.23R; the Uptrend rule wins about 43% and averages +0.26R. Practice trades have no tested record.</p>
        <p className="sub"><b>Real money stays off for anything not approved.</b> The buttons on each card open a paper (virtual money) ticket; tick several to open them together.</p>
      </div>

      {err && <p className="err">{err}</p>}
      {loading && <p className="muted">Loading the latest scan…</p>}
      {!loading && cards.length === 0 && !err && <div className="empty-pick"><h3>No scanned picks yet</h3><p>The background scan has not returned any markets. It checks again every 15 minutes.</p></div>}
      {!loading && rows.length > 0 && !hasUptrend && <p className="muted">Uptrend-rule signals are not reaching the app yet, so only score-based trades are shown.</p>}

      <div className="pick-grid">
        {cards.map((c) => {
          const { r } = c, it = items.get(c)!;
          const rr = Math.abs(c.entry - c.stop) > 0 ? Math.abs(c.t1 - c.entry) / Math.abs(c.entry - c.stop) : null;
          const rr2 = Math.abs(c.entry - c.stop) > 0 ? Math.abs(c.t2 - c.entry) / Math.abs(c.entry - c.stop) : null;
          return (
            <PickCard key={it.key} item={it} selected={sel.has(it.key)} onToggle={() => sel.toggle(it)} dim={c.cat === "practice"}
              onOpen={() => onOpen(r.symbol, r.tf)} onPaper={() => onPaper([it.pick])} paperLabel="Try on paper"
              checked={`Checked ${ago(now - Date.parse(r.scanned_at))} at ${fmt(r.price)}`}
              footExtra={<>
                <p className="sub">Reward: {rr !== null ? `${rr.toFixed(1)}R at target 1, ${rr2!.toFixed(1)}R at target 2` : "–"} · {r.tf} chart</p>
                <p className={c.cat === "practice" ? "pick-warn" : "sub"}><b>{CAT_LINE[c.cat]}.</b></p>
              </>}>
              <p><span className={`tag ${CAT_TAG[c.cat]}`}>{CAT_BADGE[c.cat]}</span></p>
            </PickCard>
          );
        })}
      </div>
      <BulkBar items={sel.items} onClear={sel.clear} onPaper={onPaper} onReal={onReal} />
    </section>
  );
}
