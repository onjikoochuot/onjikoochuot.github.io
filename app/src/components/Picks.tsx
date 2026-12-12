import { useEffect, useMemo, useState } from "react";
import type { Setup, Tf } from "../engine/types";
import { fmt } from "../engine/analyze";
import { makeTip, TF_HOURS } from "../engine/layman";
import type { BnTradeIdea } from "./Binance";
import type { PaperPick } from "./PaperTicket";
import { getPicks, save, store, type AutoPick, type PickRow } from "../lib/api";
import { every } from "../lib/poll";
import { isTested } from "../lib/tested";
import { itemKey, useSelect } from "../lib/useSelect";
import PickCard, { type PickItem } from "./PickCard";
import BulkBar from "./BulkBar";

const TFS: Tf[] = ["5m", "15m", "30m", "1h", "2h", "4h", "1d", "1w", "1M"];
const TF_NAME: Record<Tf, string> = { "5m": "5-min", "15m": "15-min", "30m": "30-min", "1h": "1-hour", "2h": "2-hour", "4h": "4-hour", "1d": "daily", "1w": "weekly", "1M": "monthly" };
type Tab = "top" | "combined" | "day";
type Bar = 95 | 90 | 80;

const toSetup = (r: PickRow) => ({ ...r.setup!, checks: [], labels: [] }) as unknown as Setup;
const ago = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };
const lean = (r?: PickRow) => (r && r.setup && !r.hard_fail && (r.score ?? 0) >= 55 ? r.dir : null);

/** A row is still usable if it was scanned recently and its chart is still printing candles (market open). */
export function isFresh(r: PickRow, now: number) {
  const h = TF_HOURS[r.tf];
  if (now - Date.parse(r.scanned_at) > Math.max(45 * 60000, 2 * h * 3600000)) return false;
  const quiet = r.tf === "1M" ? 40 * 86400 : r.tf === "1w" ? 10 * 86400 : r.tf === "1d" ? 4 * 86400 : 3 * h * 3600 + 20 * 60;
  return now / 1000 - r.candle_t <= quiet;
}

export const ideaOf = (r: PickRow, price?: number): BnTradeIdea => ({ symbol: r.symbol, label: r.label, dir: r.setup!.dir, entry: price ?? r.setup!.entry, stop: r.setup!.stop, target1: r.setup!.target1, target2: r.setup!.target2, setup: `${r.setup!.name} (${r.setup!.degree}), ${r.tf}`, score: r.setup!.score });

export const pickOf = (r: PickRow): AutoPick => { const s = r.setup!; return { symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: s.dir, score: s.score, name: `${s.name} (${s.degree})`, stop: s.stop, target1: s.target1, target2: s.target2, expectBars: s.expectBars ?? 3, price: r.price, entryLevel: s.entry, triggered: s.triggered, edgeOk: s.edge?.ok, atr: s.atr }; };
type Sel = ReturnType<typeof useSelect<PickItem>>;

/** A scanned row in the shape the shared card and bulk bar use. Real money only for approved, tested-edge setups whose entry has fired. */
export function itemOfRow(r: PickRow, now: number, account: number, riskPct: number): PickItem {
  const s = r.setup!;
  const tip = makeTip(toSetup(r), r.label, r.tf, Math.floor(now / 1000), account, riskPct);
  const approved = r.verdict === "APPROVED";
  return { key: itemKey(r.symbol, r.tf, s.name), symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: s.dir, score: s.score, name: `${s.name}, ${s.degree.toLowerCase()}`, entry: s.entry, stop: s.stop, t1: s.target1, t2: s.target2, price: r.price,
    approved, realOk: approved && isTested(r) && s.triggered === true, pick: { ...pickOf(r), entry: r.price, tip: [tip.headline, ...tip.steps].join("\n") } };
}

export default function Picks({ account, riskPct, onOpen, onReal, onPaper, onGoPlan }: { appKey: string; onNeedKey: () => void; account: number; riskPct: number; onOpen: (id: string, tf: Tf) => void; onBinance?: (i: BnTradeIdea) => void; onReal: (p: AutoPick[]) => void; onPaper: (p: PaperPick[]) => void; onGoPlan?: () => void }) {
  const [rows, setRows] = useState<PickRow[]>([]);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>(() => store("picksTab", "top"));
  const [bar, setBar] = useState<Bar>(() => store("picksBar2", 0 as Bar));
  const msg = "";
  const placing = "";
  const sel = useSelect<PickItem>();

  const load = async () => {
    try { const j = await getPicks(); setRows(j.rows); setNow(Date.now()); setErr(""); }
    catch (e) { setErr((e as Error).message); }
    setLoading(false);
  };
  useEffect(() => { load(); return every(load, 120000); }, []);
  useEffect(() => save("picksTab", tab), [tab]);
  useEffect(() => save("picksBar2", bar), [bar]);

  const fresh = useMemo(() => rows.filter((r) => isFresh(r, now)), [rows, now]);
  const approved = (min: number) => fresh.filter((r) => r.verdict === "APPROVED" && (r.score ?? 0) >= min).sort((a, b) => (b.score! - a.score!) || (b.rr1! - a.rr1!));
  const lastScan = rows.reduce((m, r) => Math.max(m, Date.parse(r.scanned_at)), 0);

  const paperIt = (r: PickRow) => onPaper([itemOfRow(r, now, account, riskPct).pick]);

  return (
    <section className="view picks">
      <header className="view-head">
        <div>
          <h2>Today's picks</h2>
          <p>Viko checks all 373 markets on all 9 timeframes in the background, every 15 minutes, and keeps only the setups the books approve. Tick the ones you like and open them together, on paper or with real money (approved setups only). {lastScan ? `Last check ${ago(now - lastScan)}.` : ""}</p>
        </div>
        <div className="picks-bar">
          <span>Only show</span>
          <div className="seg" role="group" aria-label="Minimum score">
            {([95, 90, 80] as Bar[]).map((b) => <button key={b} className={bar === b ? "on" : ""} aria-pressed={bar === b} onClick={() => setBar(b)}>{b}%+</button>)}
          </div>
        </div>
      </header>
      <p className="picks-note">The % is a rule-check score, not a win chance: how many of the Elliott Wave and Wyckoff rules agree. "Approval" marks a tested, approved setup; "Confluence" marks the rest. No method wins every time, so always use the stop-loss.</p>

      <div className="seg picks-tabs" role="tablist">
        {([["top", "Top picks"], ["combined", "All timeframes agree"], ["day", "Plan my day"]] as [Tab, string][]).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {err && <p className="err">{err}</p>}
      {msg && <p className="ok-msg">{msg}</p>}
      {loading && <p className="muted">Loading the latest scan…</p>}

      {!loading && tab === "top" && <TopPicks sel={sel} onReal={onReal} list={approved(bar)} below={bar > 80 ? approved(80).filter((r) => r.score! < bar) : []} bar={bar} now={now} account={account} riskPct={riskPct} onOpen={onOpen} onPaper={paperIt} placing={placing} />}
      {!loading && tab === "combined" && <Combined fresh={fresh} onOpen={onOpen} sel={sel} now={now} account={account} riskPct={riskPct} onPaper={onPaper} />}
      <BulkBar items={sel.items} onClear={sel.clear} onPaper={onPaper} onReal={onReal} />
      {!loading && tab === "day" && <DayPlan onGoPlan={onGoPlan} />}
    </section>
  );
}

function NewsWarn({ r }: { r: PickRow }) {
  if (!r.news_warn) return null;
  const m = r.news_warn.match(/^(.*) is due (.*)$/);
  const at = m ? new Date(m[2]) : null;
  return <p className="pick-warn">Big news first: {m ? m[1] : r.news_warn}{at ? ` at ${at.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : ""}. Wait until it's out.</p>;
}

function TopPicks({ sel, onReal, list, below, bar, now, account, riskPct, onOpen, onPaper, placing }: { list: PickRow[]; below: PickRow[]; bar: Bar; now: number; account: number; riskPct: number; onOpen: (id: string, tf: Tf) => void; onPaper: (r: PickRow) => void; placing: string; sel: Sel; onReal: (p: AutoPick[]) => void }) {
  const card = (r: PickRow, dim = false) => {
    const it = itemOfRow(r, now, account, riskPct);
    return (
      <PickCard key={it.key} item={it} selected={sel.has(it.key)} onToggle={() => sel.toggle(it)} dim={dim}
        onOpen={() => onOpen(r.symbol, r.tf)} onPaper={() => onPaper(r)} paperLabel={placing === r.symbol + r.tf ? "Placing…" : "Paper trade"} onReal={() => onReal([pickOf(r)])}
        checked={`Checked ${ago(now - Date.parse(r.scanned_at))} at ${fmt(r.price)}`}>
        <NewsWarn r={r} />
        <ol className="tip-steps">{it.pick.tip!.split("\n").slice(1, 5).map((x) => <li key={x}>{x}</li>)}</ol>
      </PickCard>
    );
  };
  return (
    <>
      {list.length === 0 && (
        <div className="empty-pick">
          <h3>Nothing scores {bar}% or more right now</h3>
          <p>That's normal: setups this clean are rare, and Viko won't lower its bar to fill the page. It checks again every 15 minutes.{below.length ? " Below are the approved setups just under your bar." : ""}</p>
        </div>
      )}
      <div className="pick-grid">{list.map((r) => card(r))}</div>
      {below.length > 0 && (
        <>
          <h3 className="pick-sec">Approved, but under {bar}%</h3>
          <div className="pick-grid">{below.map((r) => card(r, true))}</div>
        </>
      )}
    </>
  );
}

function TfDots({ by, focus }: { by: Partial<Record<Tf, PickRow>>; focus?: Tf }) {
  return (
    <div className="tf-dots" aria-label="Direction on each timeframe">
      {TFS.map((t) => {
        const d = lean(by[t]);
        return (
          <span key={t} className={`tf-dot ${d === "long" ? "up" : d === "short" ? "down" : ""} ${focus === t ? "focus" : ""}`} title={`${TF_NAME[t]}: ${d === "long" ? "leans up" : d === "short" ? "leans down" : "no clear direction"}`}>
            <b>{d === "long" ? "▲" : d === "short" ? "▼" : "·"}</b>{t}
          </span>
        );
      })}
    </div>
  );
}

function agreeText(agree: number, against: number) {
  const n = (k: number, one: string, many: string) => `${k} other timeframe${k === 1 ? "" : "s"} ${k === 1 ? one : many}`;
  const opp = `${against} point${against === 1 ? "s" : ""} the other way`;
  if (against) return agree ? `${n(agree, "agrees", "agree")}, but ${opp}. Use a smaller size, or wait.` : `No other timeframe agrees, and ${opp}. Treat this one with care.`;
  if (agree >= 3) return `${n(agree, "agrees", "agree")} and none disagree. This is as aligned as it gets.`;
  return agree ? `${n(agree, "agrees", "agree")} and none disagree.` : "No other timeframe confirms it yet.";
}

function Combined({ fresh, onOpen, sel, now, account, riskPct, onPaper }: { fresh: PickRow[]; onOpen: (id: string, tf: Tf) => void; sel: Sel; now: number; account: number; riskPct: number; onPaper: (p: PaperPick[]) => void }) {
  const groups = useMemo(() => {
    const m = new Map<string, Partial<Record<Tf, PickRow>>>();
    for (const r of fresh) { const g = m.get(r.symbol) ?? {}; g[r.tf] = r; m.set(r.symbol, g); }
    const strong: { by: Partial<Record<Tf, PickRow>>; r: PickRow; agree: number; against: number }[] = [];
    const lining: { by: Partial<Record<Tf, PickRow>>; label: string; symbol: string; dir: "long" | "short"; agree: number; rep: PickRow }[] = [];
    for (const [symbol, by] of m) {
      const best = Object.values(by).filter((r) => r!.verdict === "APPROVED").sort((a, b) => b!.score! - a!.score!)[0];
      const count = (d: string) => TFS.filter((t) => lean(by[t]) === d).length;
      if (best) {
        const agree = count(best.dir!) - 1, against = count(best.dir === "long" ? "short" : "long");
        strong.push({ by, r: best, agree, against });
      } else {
        for (const d of ["long", "short"] as const) {
          const a = count(d), o = count(d === "long" ? "short" : "long");
          if (a >= 4 && o === 0) {
            // The chart with the best-scoring setup in that direction stands for the market (paper only: nothing has fired yet).
            const rep = TFS.map((t) => by[t]).filter((x): x is PickRow => lean(x) === d).sort((x, y) => (y.setup!.score - x.setup!.score))[0]!;
            lining.push({ by, symbol, label: rep.label, dir: d, agree: a, rep });
          }
        }
      }
    }
    strong.sort((a, b) => (b.agree - 2 * b.against) - (a.agree - 2 * a.against) || b.r.score! - a.r.score!);
    lining.sort((a, b) => b.agree - a.agree);
    return { strong, lining: lining.slice(0, 10) };
  }, [fresh]);

  return (
    <>
      <p className="muted">A trade is stronger when the shorter and longer charts point the same way. ▲ means that timeframe leans up, ▼ down, · no clear direction.</p>
      {groups.strong.length === 0 && <div className="empty-pick"><h3>No approved setups right now</h3><p>Check the markets lining up below: they are the ones to watch.</p></div>}
      <div className="pick-grid">
        {groups.strong.map(({ by, r, agree, against }) => {
          const it = itemOfRow(r, now, account, riskPct);
          return (
            <PickCard key={it.key} item={it} selected={sel.has(it.key)} onToggle={() => sel.toggle(it)} onOpen={() => onOpen(r.symbol, r.tf)} onPaper={() => onPaper([it.pick])}>
              <TfDots by={by} focus={r.tf} />
              <p className={`pick-agree ${against ? "warn" : ""}`}>{agreeText(agree, against)}</p>
              <NewsWarn r={r} />
            </PickCard>
          );
        })}
      </div>
      {groups.lining.length > 0 && (
        <>
          <h3 className="pick-sec">Lining up, not approved yet</h3>
          <p className="muted">Most timeframes already point the same way, but no chart has fired its entry signal. Wait for an approval here before trading with real money. The Confluence % is a rule-check score, not a win chance; these can be opened on paper only.</p>
          <div className="pick-grid">
            {groups.lining.map((g) => {
              const it = itemOfRow(g.rep, now, account, riskPct);
              return (
                <PickCard key={it.key + g.dir} item={it} selected={sel.has(it.key)} onToggle={() => sel.toggle(it)} dim onOpen={() => onOpen(g.symbol, g.rep.tf)} onPaper={() => onPaper([it.pick])} paperLabel="Try on paper">
                  <p><span className={`tag ${g.dir === "long" ? "ok" : "sell"}`}>{g.dir === "long" ? "Leaning up" : "Leaning down"}</span> <span className="sub">Not triggered yet: paper only</span></p>
                  <TfDots by={g.by} />
                </PickCard>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

function DayPlan({ onGoPlan }: { onGoPlan?: () => void }) {
  return (
    <div className="empty-pick">
      <h3>The day planner moved</h3>
      <p>Plan my time now covers 24 hours up to 1 week, shows only setups that are still open and worth the risk after costs, and lets you set the amount per trade.</p>
      {onGoPlan && <button className="btn primary" onClick={onGoPlan}>Open Plan my time</button>}
    </div>
  );
}
