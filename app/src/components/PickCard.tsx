import type { ReactNode } from "react";
import type { Tf } from "../engine/types";
import { fmt } from "../engine/analyze";
import type { PaperPick } from "./PaperTicket";

/** One setup in the shape every pick screen shares. */
export type PickItem = {
  key: string; symbol: string; label: string; market: string; tf: Tf; dir: "long" | "short"; score: number | null;
  name: string; entry: number; stop: number; t1: number; t2: number; price: number;
  /** Verdict APPROVED: shows "Approval: NN%". Everything else shows "Confluence: NN%". */
  approved: boolean;
  /** May be opened with real money: approved, inside the tested edge, entry signal fired. */
  realOk: boolean;
  /** False when paper can't take it right now (the bar then asks to untick it). */
  paperOk?: boolean;
  /** The paper-ticket payload (also the source of the real-money pick). */
  pick: PaperPick;
};

const TF_NAME: Record<Tf, string> = { "5m": "5-min", "15m": "15-min", "30m": "30-min", "1h": "1-hour", "2h": "2-hour", "4h": "4-hour", "1d": "daily", "1w": "weekly", "1M": "monthly" };
const gain = (dir: string, from: number, to: number) => (dir === "long" ? to - from : from - to) / from;
const pct = (x: number) => `${x >= 0 ? "+" : "−"}${(Math.abs(x) * 100).toFixed(1)}%`;

/** "Approval: NN%" for approved setups, "Confluence: NN%" (a rule-check score, not a win chance) for the rest. */
export function PctBadge({ approved, score, big }: { approved: boolean; score: number | null; big?: boolean }) {
  if (score === null) return <span className="pick-conf mono">Confluence: –</span>;
  return approved
    ? <span className="pick-score mono" style={big ? { fontSize: 28 } : undefined} title="Approved setup: the % is how many of Viko's checks pass">Approval: {score}%</span>
    : <span className="pick-conf mono" title="Rule-check score, not a win chance">Confluence: {score}%</span>;
}

/** One pick card, used by Try a trade, Today's picks and the lining-up list. Tap the card or its box to select it. */
export default function PickCard({ item, selected, onToggle, onOpen, onPaper, onReal, paperLabel = "Paper trade", dim, checked, children, footExtra }: {
  item: PickItem; selected: boolean; onToggle: () => void; onOpen: () => void; onPaper: () => void; onReal?: () => void; paperLabel?: string;
  dim?: boolean; checked?: string; children?: ReactNode; footExtra?: ReactNode;
}) {
  const tap = (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest("button, a, input, label, summary")) return; onToggle(); };
  return (
    <article className={`card pick ${dim ? "dim" : ""} ${selected ? "picked" : ""}`} onClick={tap}>
      <div className="pick-head">
        <div>
          <h3>{item.label} <span className="sub">{TF_NAME[item.tf]} chart</span></h3>
          <p className="sub">{item.name} · {item.market}</p>
        </div>
        <div className="pick-badges">
          <span className={`tag ${item.dir === "long" ? "ok" : "sell"}`}>{item.dir === "long" ? "Buy" : "Sell"}</span>
          <PctBadge approved={item.approved} score={item.score} />
        </div>
      </div>
      <label className="check pick-sel"><input type="checkbox" checked={selected} onChange={onToggle} aria-label={`Select ${item.label} ${item.tf}`} /> Select to open with others</label>
      {children}
      <dl className="pick-levels mono">
        <div><dt>Entry</dt><dd>{fmt(item.entry)}</dd></div>
        <div><dt>Stop-loss</dt><dd className="neg">{fmt(item.stop)} <small>{pct(gain(item.dir, item.entry, item.stop))}</small></dd></div>
        <div><dt>Target 1</dt><dd className="pos-c">{fmt(item.t1)} <small>{pct(gain(item.dir, item.entry, item.t1))}</small></dd></div>
        <div><dt>Target 2</dt><dd className="pos-c">{fmt(item.t2)} <small>{pct(gain(item.dir, item.entry, item.t2))}</small></dd></div>
      </dl>
      {footExtra}
      <div className="pick-foot">
        <span className="sub">{checked ?? ""}</span>
        <span className="pick-btns">
          <button className="btn" onClick={onOpen}>Open chart</button>
          <button className={onReal ? "btn" : "btn primary"} onClick={onPaper}>{paperLabel}</button>
          {onReal && <button className="btn primary" onClick={onReal}>Real money</button>}
        </span>
      </div>
    </article>
  );
}
