import type { AutoPick } from "../lib/api";
import type { PickItem } from "./PickCard";
import type { PaperPick } from "./PaperTicket";

export const REAL_REASON = "Real money: approved setups only";
export const PAPER_REASON = "Paper: untick the ones that aren't tradeable now";
/** The AutoPick a real-money ticket takes (no paper-only fields). */
export const toRealPick = (it: PickItem): AutoPick => { const { entry, tip, ...a } = it.pick; void entry; void tip; return a; };

/**
 * Bottom bar for ticked picks. "Open with real money" only hands the picks to the existing real-money review screen
 * (which still confirms each trade) and is enabled only when every ticked pick is an approved, tested-edge setup that has triggered.
 * Phone: a fixed sheet above the bottom bar. Desktop: a sticky bar.
 */
export default function BulkBar({ items, onClear, onPaper, onReal }: { items: PickItem[]; onClear: () => void; onPaper: (p: PaperPick[]) => void; onReal: (p: AutoPick[]) => void }) {
  if (!items.length) return null;
  const canReal = items.every((i) => i.realOk);
  const canPaper = items.every((i) => i.paperOk !== false);
  return (
    <div className="sel-bar bulk-bar" role="region" aria-label="Selected setups">
      <span className="bulk-count"><b>{items.length}</b> selected
        {!canReal && <small className="bulk-why"> {REAL_REASON}</small>}
        {!canPaper && <small className="bulk-why"> {PAPER_REASON}</small>}
      </span>
      <span className="pick-btns">
        <button className="btn" onClick={onClear}>Clear</button>
        <button className="btn" disabled={!canPaper} onClick={() => onPaper(items.map((i) => i.pick))}>Open as paper</button>
        <button className="btn primary" disabled={!canReal} title={canReal ? "" : REAL_REASON} onClick={() => onReal(items.map(toRealPick))}>Open with real money</button>
      </span>
    </div>
  );
}
