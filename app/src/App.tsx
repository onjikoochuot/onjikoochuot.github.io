import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import ConfirmButton from "./components/Confirm";
import PhoneSetup, { takeSetupKey } from "./components/PhoneSetup";
import PullToRefresh from "./components/PullToRefresh";
import { save, store } from "./lib/api";
import { useBackClose } from "./lib/hist";
import { useWb } from "./lib/wb";
import Lab from "./pages/Lab";
import Paper from "./pages/Paper";
import Review from "./pages/Review";
import Strategies from "./pages/Strategies";
import Today from "./pages/Today";

const ChartPage = lazy(() => import("./pages/ChartPage"));
export const TABS = ["today", "lab", "strategies", "paper", "review"] as const;
type View = (typeof TABS)[number] | "chart";
const LABEL: Record<View, string> = { today: "Today", lab: "Lab", strategies: "Strategies", paper: "Paper", review: "Review", chart: "Chart" };
const ICON: Record<View, string> = {
  today: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4", lab: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M8 15h8", strategies: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
  paper: "M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5", review: "M4 20V10M10 20V4M16 20v-8M22 20H2", chart: "M3 17l5-6 4 4 7-9M3 21h18" };
/** Old bookmarks and alerts land on the nearest new page. */
const OLD: Record<string, View> = { analyse: "chart", trades: "paper", journal: "review", record: "review", backtest: "lab", day: "lab", check: "lab" };
export const viewOf = (hash: string): View => { const h = hash.replace(/^#/, "").split("/")[0]!; return (TABS as readonly string[]).includes(h) || h === "chart" ? (h as View) : Object.hasOwn(OLD, h) ? OLD[h]! : "today"; };
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export type Theme = "light" | "dark";

function KeyForm({ bad, onSave }: { bad: boolean; onSave: (k: string) => void }) {
  const [v, setV] = useState("");
  const go = (e: FormEvent) => { e.preventDefault(); if (v.trim()) onSave(v.trim()); };
  return <form className="card wb-form wb-key" onSubmit={go}><h3>{bad ? "That app key didn't work" : "Enter your app key"}</h3><p>Use the same Viko key as before. It opens your paper trades on this device. The Lab and Chart pages work without it.</p><label>App key<input type="password" autoComplete="off" value={v} onChange={(e) => setV(e.target.value)} /></label><div className="wb-actions"><button className="btn primary" disabled={!v.trim()}>Save key</button></div></form>;
}
function Settings({ appKey, setKey, onClose }: { appKey: string; setKey: (k: string) => void; onClose: () => void }) {
  useBackClose(true, onClose);
  const box = useRef<HTMLDivElement>(null), from = useRef(document.activeElement as HTMLElement | null);
  useEffect(() => { const f = from.current; box.current?.focus(); return () => f?.focus?.(); }, []);
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return onClose(); if (e.key !== "Tab") return;
    const all = [...box.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input")], a = all[0], z = all[all.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === box.current)) { e.preventDefault(); z?.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus(); }
  };
  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={key}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="set-h" tabIndex={-1} ref={box}>
        <h2 id="set-h">Settings</h2>
        {appKey ? <><h3>This device</h3><p>Your app key is saved here.</p><PhoneSetup appKey={appKey} /><p><ConfirmButton label="Remove key from this device" question="Remove the key? You'll need it to see your trades here again." yes="Remove" className="btn ghost" onConfirm={() => { setKey(""); onClose(); }} /></p></> : <KeyForm bad={false} onSave={(k) => { setKey(k); onClose(); }} />}
        <h3>About</h3><p>Viko tests trading ideas on past prices, then on paper. It has no connection to any broker and never uses real money.</p>
        <div className="wb-actions"><button type="button" className="btn primary" onClick={onClose}>Done</button></div>
      </div>
    </div>
  );
}
const setupKey = takeSetupKey(); if (setupKey) save("jkey", setupKey);

export default function App() {
  const [view, setView] = useState<View>(() => viewOf(location.hash)), [key, setK] = useState<string>(() => store("jkey", "")), [settings, setSettings] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "light" ? "light" : "dark"));
  const wb = useWb(key), main = useRef<HTMLElement>(null), first = useRef(true);
  const setKey = (k: string) => { save("jkey", k); if (k === key) void wb.reload(); else setK(k); };
  useEffect(() => { const f = () => setView(viewOf(location.hash)); addEventListener("hashchange", f); addEventListener("popstate", f); return () => { removeEventListener("hashchange", f); removeEventListener("popstate", f); }; }, []);
  useEffect(() => { document.title = `${LABEL[view]} | Viko`; if (first.current) { first.current = false; return; } window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); }, [view]);
  const flip = useCallback(() => { const t: Theme = theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("viko-theme", t); } catch { /* private mode */ } document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = t === "dark" ? "#0E1A21" : "#EBF0EF"; setTheme(t); }, [theme]);
  const link = (v: View, icon = false) => <a key={v} href={`#${v}`} className={view === v ? "on" : ""} aria-current={view === v ? "page" : undefined}>{icon && <Icon d={ICON[v]} />}<span>{LABEL[v]}</span></a>;
  const d = wb.data, priv = view !== "lab" && view !== "chart";
  return (
    <div className="app wb">
      <PullToRefresh onRefresh={wb.reload} />
      <header className="top">
        <a className="brand" href="#today" aria-label="Viko, today"><svg viewBox="0 0 34 18" aria-hidden="true"><path d="M1 14l6-9 5 6 6-9 5 11 4-6 6 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg><span>Viko</span></a>
        <nav className="tabs" aria-label="Pages">{TABS.map((v) => link(v))}</nav>
        <div className="top-actions">
          <a className={`wb-icon ${view === "chart" ? "on" : ""}`} href="#chart" aria-label="Chart" aria-current={view === "chart" ? "page" : undefined}><Icon d={ICON.chart} /></a>
          <button type="button" className="wb-icon" onClick={flip} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}><Icon d={theme === "dark" ? "M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.600 4.600M19.400 19.400 18 18M6 18l-1.400 1.400M19.400 4.600 18 6M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z" : "M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"} /></button>
          <button type="button" className="wb-icon" onClick={() => setSettings(true)} aria-label="Settings"><Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5" /></button>
        </div>
      </header>
      <main className="main wb-main" ref={main} tabIndex={-1}>
        {priv && (!key || wb.badKey) && <KeyForm bad={wb.badKey} onSave={setKey} />}
        {priv && key && !wb.badKey && wb.error && <p className="err" role="alert">{wb.error} {d ? "Showing the last update." : ""} <button type="button" className="link" onClick={() => void wb.reload()}>Try again</button></p>}
        {priv && key && !d && !wb.error && <p className="wb-load" role="status">Loading your paper trades…</p>}
        {d && !wb.badKey && view === "today" && <Today d={d} />}
        {view === "lab" && <Lab />}
        {d && !wb.badKey && view === "strategies" && <Strategies d={d} appKey={key} reload={wb.reload} />}
        {d && !wb.badKey && view === "paper" && <Paper d={d} appKey={key} reload={wb.reload} />}
        {d && !wb.badKey && view === "review" && <Review d={d} appKey={key} reload={wb.reload} />}
        {view === "chart" && <Suspense fallback={<p className="wb-load" role="status">Loading the chart…</p>}><ChartPage theme={theme} /></Suspense>}
      </main>
      <nav className="bottom-nav wb-nav" aria-label="Main">{TABS.map((v) => link(v, true))}</nav>
      {settings && <Settings appKey={key} setKey={setKey} onClose={() => setSettings(false)} />}
    </div>
  );
}
