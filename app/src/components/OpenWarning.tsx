import { useState } from "react";
import { useBackClose } from "../lib/hist";

const FLAG = "viko:paperWarned";
/** Paper: asked once per browser session. Real money: asked every time (never remembered). */
export const paperWarned = () => { try { return sessionStorage.getItem(FLAG) === "1"; } catch { return false; } };
export const markPaperWarned = () => { try { sessionStorage.setItem(FLAG, "1"); } catch { /* ignore */ } };

/** Short acknowledgement shown before any ticket opens. Continue stays off until "I understand" is ticked; Cancel and Back close it. */
export default function OpenWarning({ kind, onContinue, onCancel }: { kind: "paper" | "real"; onContinue: () => void; onCancel: () => void }) {
  const [ok, setOk] = useState(false);
  useBackClose(true, onCancel);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="ow-h" onKeyDown={(e) => e.key === "Escape" && onCancel()} onClick={onCancel}>
      <div className="sheet open-warn" onClick={(e) => e.stopPropagation()} data-kind={kind}>
        <h2 id="ow-h">Before you open this</h2>
        <p>This is not a get-rich-quick scheme. The percentage is a rule-check score, not a promise of profit: no method wins every time. Only setups with the tested Approval badge are proven. Trading outside the tested rules, or without a stop-loss, is your own call and your own risk: Viko won't stop you, but it won't back you up.</p>
        <label className="check"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} autoFocus /> I understand</label>
        <div className="rt-actions">
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={!ok} onClick={onContinue}>Continue</button>
        </div>
      </div>
    </div>
  );
}
