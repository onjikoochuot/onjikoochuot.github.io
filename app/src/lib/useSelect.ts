import { useCallback, useState } from "react";
import type { Tf } from "../engine/types";

/** One id for a pick: market, timeframe and setup, so the same market on two charts (or two setups) never collides. */
export const itemKey = (symbol: string, tf: Tf, setup: string) => `${symbol}|${tf}|${setup}`;

/** A set of ticked picks, keyed by `symbol|tf|setup`. Keeps the whole item so the bulk bar can act on it. */
export function useSelect<T extends { key: string }>() {
  const [m, setM] = useState<Record<string, T>>({});
  const has = useCallback((k: string) => k in m, [m]);
  const toggle = useCallback((it: T) => setM((p) => { const n = { ...p }; if (n[it.key]) delete n[it.key]; else n[it.key] = it; return n; }), []);
  const clear = useCallback(() => setM({}), []);
  return { items: Object.values(m), has, toggle, clear };
}
