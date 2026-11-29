import { useEffect, useState } from "react";
import { auto, type FinancingResult } from "../lib/api";
import { setFinancing } from "../engine/costs";
import { setFinancingExcluded } from "../engine/analyze";

const pct = (x: number | null) => (x == null ? "unknown" : `${(x * 100).toFixed(2)}% / yr${x < 0 ? " (paid to you)" : ""}`);

export default function Financing({ appKey }: { appKey: string }) {
  const [r, setR] = useState<FinancingResult | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const apply = (x: FinancingResult) => { setR(x); setFinancing(Object.fromEntries(Object.entries(x.rates).map(([k, v]) => [k, v.annual]))); setFinancingExcluded(x.excluded ?? {}); };
  useEffect(() => { if (appKey) auto.financing(appKey).then(setR).catch(() => {}); }, [appKey]);
  const read = async () => {
    setErr("");
    try {
      let x = await auto.financing(appKey, true); apply(x);
      for (let i = 1; i < 12 && (x.remaining ?? 0) > 0; i++) { setBusy(`Reading… ${x.remaining} markets left`); x = await auto.financing(appKey, true); apply(x); }
      setBusy("");
    } catch (e) { setErr((e as Error).message); setBusy(""); }
  };
  const rows = r ? Object.entries(r.rates).sort((a, b) => (b[1].annual ?? -Infinity) - (a[1].annual ?? -Infinity)) : [];
  const ex = r ? Object.entries(r.excluded) : [];
  return (
    <section className="card">
      <h3>Overnight financing (your MT5 broker)</h3>
      <p className="sub">Rates come from your own broker's symbol specifications. Markets where financing over a typical hold costs more than the tested edge earns are excluded from approvals; unknown rates are not charged.</p>
      <p className="sub">{r?.at ? `Last read ${new Date(r.at).toLocaleString()} from your ${r.mode ?? "MT5"} account.` : "Not read yet."}</p>
      <button className="btn" disabled={!!busy} onClick={read}>{busy || "Read rates from my broker"}</button>
      {err && <p className="neg">{err}</p>}
      {ex.length > 0 && <div><h4>Excluded from approvals</h4><ul>{ex.map(([k, why]) => <li key={k}><b>{k}</b>: {why}</li>)}</ul></div>}
      {rows.length > 0 && <table className="mono"><thead><tr><th>Market</th><th>Cost</th><th>Note</th></tr></thead><tbody>{rows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{pct(v.annual)}</td><td>{v.note ?? ""}</td></tr>)}</tbody></table>}
    </section>
  );
}
