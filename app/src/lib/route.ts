// The URL hash is the address of a screen: "#picks", or for charts "#analyse/<market id>/<timeframe>".
// Old hashes ("#analyse", "#binance") keep working. Pure functions so they can be tested.

export type Route = { view: string; id?: string; tf?: string };

/** Read a hash into a page, and for Analyse the market and timeframe if they are in it. Unknown hashes fall back to Analyse. */
export function parseHash(hash: string, views: readonly string[], tfs: readonly string[]): Route {
  const raw = hash.replace(/^#/, "");
  const [first = "", a, b] = raw.split("/");
  const name = first === "binance" ? "brokers" : first;
  const view = views.includes(name) ? name : "analyse";
  if (view !== "analyse" || name !== "analyse") return { view };
  let id: string | undefined;
  if (a) { try { id = decodeURIComponent(a) || undefined; } catch { id = undefined; } }
  const tf = b && tfs.includes(b) ? b : undefined;
  return { view, id, tf };
}

/** The hash for a page; Analyse carries its market and timeframe. */
export function formatHash(view: string, id?: string, tf?: string): string {
  if (view !== "analyse" || !id) return `#${view}`;
  return `#analyse/${encodeURIComponent(id)}${tf ? `/${tf}` : ""}`;
}
