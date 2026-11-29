import { useEffect, useMemo, useState } from "react";
import type { Setup, Tf } from "../engine/types";
import { fmt } from "../engine/analyze";
import { makeTip, TF_HOURS } from "../engine/layman";
import type { BnTradeIdea } from "./Binance";
import type { PaperPick } from "./PaperTicket";
import { getPicks, save, store, type AutoPick, type PickRow } from "../lib/api";

const TFS: Tf[] = ["5m", "15m", "30m", "1h", "2h", "4h", "1d", "1w", "1M"];
const TF_NAME: Record<Tf, string> = { "5m": "5-min", "15m": "15-min", "30m": "30-min", "1h": "1-hour", "2h": "2-hour", "4h": "4-hour", "1d": "daily", "1w": "weekly", "1M": "monthly" };
type Tab = "top" | "combined" | "day";
type Bar = 95 | 90 | 80;

const toSetup = (r: PickRow) => ({ ...r.setup!, checks: [], labels: [] }) as unknown as Setup;
const gain = (dir: string, from: number, to: number) => (dir === "long" ? to - from : from - to) / from;
const pct = (x: number) => `${x >= 0 ? "+" : "−"}${(Math.abs(x) * 100).toFixed(1)}%`;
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

export const pickOf = (r: PickRow): AutoPick => { const s = r.setup!; return { symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: s.dir, score: s.score, name: `${s.name} (${s.degree})`, stop: s.stop, target1: s.target1, target2: s.target2, expectBars: s.expectBars ?? 3, price: r.price, entryLevel: s.entry, triggered: s.triggered }; };
type Sel = { has: (r: PickRow) => boolean; toggle: (r: PickRow) => void };

export default function Picks({ account, riskPct, onOpen, onReal, onPaper, onGoPlan }: { appKey: string; onNeedKey: () => void; account: number; riskPct: number; onOpen: (id: string, tf: Tf) => void; onBinance?: (i: BnTradeIdea) => void; onReal: (p: AutoPick[]) => void; onPaper: (p: PaperPick[]) => void; onGoPlan?: () => void }) {
  const [rows, setRows] = useState<PickRow[]>([]);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>(() => store("picksTab", "top"));
  const [bar, setBar] = useState<Bar>(() => store("picksBar2", 0 as Bar));
  const msg = "";
  const placing = "";
  const [picked, setPicked] = useState<Record<string, PickRow>>({});
  const sel: Sel = { has: (r) => !!picked[r.symbol + r.tf], toggle: (r) => setPicked((m) => { const k = r.symbol + r.tf, n = { ...m }; if (n[k]) delete n[k]; else n[k] = r; return n; }) };
  const chosen = Object.values(picked);

  const load = async () => {
    try { const j = await getPicks(); setRows(j.rows); setNow(Date.now()); setErr(""); }
    catch (e) { setErr((e as Error).message); }
    setLoading(false);
  };
  useEffect(() => { load(); const t = setInterval(load, 120000); return () => clearInterval(t); }, []);
  useEffect(() => save("picksTab", tab), [tab]);
  useEffect(() => save("picksBar2", bar), [bar]);

  const fresh = useMemo(() => rows.filter((r) => isFresh(r, now)), [rows, now]);
  const approved = (min: number) => fresh.filter((r) => r.verdict === "APPROVED" && (r.score ?? 0) >= min).sort((a, b) => (b.score! - a.score!) || (b.rr1! - a.rr1!));
  const lastScan = rows.reduce((m, r) => Math.max(m, Date.parse(r.scanned_at)), 0);

  const paperIt = (r: PickRow) => {
    const tip = makeTip(toSetup(r), r.label, r.tf, Math.floor(now / 1000), account, riskPct);
    onPaper([{ ...pickOf(r), entry: r.price, tip: [tip.headline, ...tip.steps].join("\n") }]);
  };

  return (
    <section className="view picks">
      <header className="view-head">
        <div>
          <h2>Today's picks</h2>
          <p>Viko checks all 373 markets on all 9 timeframes in the background, every 15 minutes, and keeps only the setups the books approve. Tick the ones you like and trade them together with real money. {lastScan ? `Last check ${ago(now - lastScan)}.` : ""}</p>
        </div>
        <div className="picks-bar">
          <span>Only show</span>
          <div className="seg" role="group" aria-label="Minimum score">
            {([95, 90, 80] as Bar[]).map((b) => <button key={b} className={bar === b ? "on" : ""} aria-pressed={bar === b} onClick={() => setBar(b)}>{b}%+</button>)}
          </div>
        </div>
      </header>
      <p className="picks-note">The % is how many of the Elliott Wave and Wyckoff rules agree, not a promise of profit. No method wins every time, so always use the stop-loss.</p>

      <div className="seg picks-tabs" role="tablist">
        {([["top", "Top picks"], ["combined", "All timeframes agree"], ["day", "Plan my day"]] as [Tab, string][]).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {err && <p className="err">{err}</p>}
      {msg && <p className="ok-msg">{msg}</p>}
      {loading && <p className="muted">Loading the latest scan…</p>}

      {!loading && tab === "top" && <TopPicks sel={sel} onReal={onReal} list={approved(bar)} below={bar > 80 ? approved(80).filter((r) => r.score! < bar) : []} bar={bar} now={now} account={account} riskPct={riskPct} onOpen={onOpen} onPaper={paperIt} placing={placing} />}
      {!loading && tab === "combined" && <Combined fresh={fresh} onOpen={onOpen} />}
      {chosen.length > 0 && (
        <div className="sel-bar" role="region" aria-label="Selected picks">
          <span><b>{chosen.length}</b> selected: {chosen.map((r) => r.label).join(", ")}</span>
          <span className="pick-btns"><button className="btn" onClick={() => setPicked({})}>Clear</button><button className="btn primary" onClick={() => onReal(chosen.map(pickOf))}>Trade {chosen.length === 1 ? "it" : `all ${chosen.length}`} with real money</button></span>
        </div>
      )}
      {!loading && tab === "day" && <DayPlan onGoPlan={onGoPlan} />}
    </section>
  );
}

function PickHead({ r }: { r: PickRow }) {
  const s = r.setup!;
  return (
    <div className="pick-head">
      <div>
        <h3>{r.label} <span className="sub">{TF_NAME[r.tf]} chart</span></h3>
        <p className="sub">{s.name}, {s.degree.toLowerCase()} · {r.market}</p>
      </div>
      <div className="pick-badges">
        <span className={`tag ${s.dir === "long" ? "ok" : "sell"}`}>{s.dir === "long" ? "Buy" : "Sell"}</span>
        <span className="pick-score mono">{s.score}%</span>
      </div>
    </div>
  );
}

function Levels({ r }: { r: PickRow }) {
  const s = r.setup!;
  return (
    <dl className="pick-levels mono">
      <div><dt>Entry</dt><dd>{fmt(s.entry)}</dd></div>
      <div><dt>Stop-loss</dt><dd className="neg">{fmt(s.stop)} <small>{pct(gain(s.dir, s.entry, s.stop))}</small></dd></div>
      <div><dt>Target 1</dt><dd className="pos-c">{fmt(s.target1)} <small>{pct(gain(s.dir, s.entry, s.target1))}</small></dd></div>
      <div><dt>Target 2</dt><dd className="pos-c">{fmt(s.target2)} <small>{pct(gain(s.dir, s.entry, s.target2))}</small></dd></div>
    </dl>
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
    const tip = makeTip(toSetup(r), r.label, r.tf, Math.floor(now / 1000), account, riskPct);
    return (
      <article key={r.symbol + r.tf} className={`card pick ${dim ? "dim" : ""} ${sel.has(r) ? "picked" : ""}`}>
        <PickHead r={r} />
        <label className="check pick-sel"><input type="checkbox" checked={sel.has(r)} onChange={() => sel.toggle(r)} /> Select to trade with others</label>
        <Levels r={r} />
        <NewsWarn r={r} />
        <ol className="tip-steps">{tip.steps.slice(0, 4).map((x) => <li key={x}>{x}</li>)}</ol>
        <div className="pick-foot">
          <span className="sub">Checked {ago(now - Date.parse(r.scanned_at))} at {fmt(r.price)}</span>
          <span className="pick-btns">
            <button className="btn" onClick={() => onOpen(r.symbol, r.tf)}>Open chart</button>
            <button className="btn" onClick={() => onPaper(r)} disabled={placing === r.symbol + r.tf}>{placing === r.symbol + r.tf ? "Placing…" : "Paper trade"}</button>
            <button className="btn primary" onClick={() => onReal([pickOf(r)])}>Real money</button>
          </span>
        </div>
      </article>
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

function Combined({ fresh, onOpen }: { fresh: PickRow[]; onOpen: (id: string, tf: Tf) => void }) {
  const groups = useMemo(() => {
    const m = new Map<string, Partial<Record<Tf, PickRow>>>();
    for (const r of fresh) { const g = m.get(r.symbol) ?? {}; g[r.tf] = r; m.set(r.symbol, g); }
    const strong: { by: Partial<Record<Tf, PickRow>>; r: PickRow; agree: number; against: number }[] = [];
    const lining: { by: Partial<Record<Tf, PickRow>>; label: string; symbol: string; dir: "long" | "short"; agree: number }[] = [];
    for (const [symbol, by] of m) {
      const best = Object.values(by).filter((r) => r!.verdict === "APPROVED").sort((a, b) => b!.score! - a!.score!)[0];
      const count = (d: string) => TFS.filter((t) => lean(by[t]) === d).length;
      if (best) {
        const agree = count(best.dir!) - 1, against = count(best.dir === "long" ? "short" : "long");
        strong.push({ by, r: best, agree, against });
      } else {
        for (const d of ["long", "short"] as const) {
          const a = count(d), o = count(d === "long" ? "short" : "long");
          if (a >= 4 && o === 0) lining.push({ by, symbol, label: Object.values(by)[0]!.label, dir: d, agree: a });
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
        {groups.strong.map(({ by, r, agree, against }) => (
          <article key={r.symbol} className="card pick">
            <PickHead r={r} />
            <TfDots by={by} focus={r.tf} />
            <p className={`pick-agree ${against ? "warn" : ""}`}>
              {agreeText(agree, against)}
            </p>
            <Levels r={r} />
            <NewsWarn r={r} />
            <div className="pick-foot"><span /><button className="btn" onClick={() => onOpen(r.symbol, r.tf)}>Open chart</button></div>
          </article>
        ))}
      </div>
      {groups.lining.length > 0 && (
        <>
          <h3 className="pick-sec">Lining up, not approved yet</h3>
          <p className="muted">Most timeframes already point the same way, but no chart has fired its entry signal. Wait for an approval here before trading.</p>
          <div className="lining">
            {groups.lining.map((g) => (
              <button key={g.symbol + g.dir} className="lining-row" onClick={() => onOpen(g.symbol, "1h")}>
                <span><b>{g.label}</b> <span className={`tag ${g.dir === "long" ? "ok" : "sell"}`}>{g.dir === "long" ? "Leaning up" : "Leaning down"}</span></span>
                <TfDots by={g.by} />
              </button>
            ))}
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
