import type { ReactNode } from "react";
import { MARKETS, STRATEGIES } from "../wb/strategies";
import { R_MONEY, type Status } from "../wb/paper";
import { money, px, rFmt, when, type Trade } from "../lib/wb";

export const stratName = (id: string | null) => STRATEGIES.find((s) => s.id === id)?.name ?? "Your trade";
const CHIP: Record<Status, [string, string]> = { testing: ["Testing, unproven", "watch"], passed: ["Passed", "ok"], killed: ["Killed", "bad"], stopped: ["Stopped", "no"] };
export const StatusChip = ({ s }: { s: Status }) => <span className={`tag ${CHIP[s][1]}`}>{CHIP[s][0]}</span>;
export const tone = (v: number | null | undefined) => (v == null || Math.abs(v) < 0.005 ? "flat" : v > 0 ? "bull" : "bear");
export const Note = ({ children, kind = "info" }: { children: ReactNode; kind?: "info" | "bad" }) => <p className={`wb-note ${kind}`} role={kind === "bad" ? "alert" : undefined}>{children}</p>;
export const Empty = ({ title, children }: { title: string; children: ReactNode }) => <div className="card wb-empty"><h3>{title}</h3><p>{children}</p></div>;
export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="wb-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
const HOW: Record<string, string> = { stop: "hit the stop", target: "hit the target", time: "planned exit time", rule: "exit rule", "closed by you": "closed by you" };

export function TradeCard({ t, children }: { t: Trade; children?: ReactNode }) {
  const m = MARKETS[t.market], open = t.status === "open";
  return (
    <li className="card wb-trade">
      <div className="wb-trade-top">
        <div><b>{t.dir > 0 ? "Buy" : "Sell"} {m?.label ?? t.market}</b><span className="sub">{t.ledger === "manual" ? `Your trade: ${t.setup}` : stratName(t.strategy_id)}</span></div>
        <div className={`wb-r ${tone(t.net_r)}`}><b className="mono">{rFmt(t.net_r)}</b><span className="sub mono">{t.net_r == null ? "" : money(t.net_r * R_MONEY)}</span></div>
      </div>
      <Facts rows={[["Entry", <span className="mono">{px(t.entry)}</span>], [open ? "Price now" : "Exit", <span className="mono">{px(open ? t.last_price : t.exit)}</span>], ["Stop", <span className="mono">{px(t.stop)}</span>], t.target ? ["Target", <span className="mono">{px(t.target)}</span>] : ["Closes", t.plan_exit_t && open ? when(t.plan_exit_t) : open ? "at the stop, or by you" : HOW[t.how ?? ""] ?? "–"]]} />
      <p className="fine wb-meta">Opened {when(t.entry_t)}{open ? "" : `, closed ${when(t.exit_t)} (${HOW[t.how ?? ""] ?? t.how})`}. Costs {rFmt(t.cost_r == null ? null : -t.cost_r)}, included.{t.late ? " Recorded late, at the price the rule would have got." : ""}</p>
      {children}
    </li>
  );
}
