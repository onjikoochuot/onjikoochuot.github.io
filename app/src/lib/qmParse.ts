/** Viko Quartermaster: a deterministic (no AI) command parser. Pure, so it is easy to test. */
export type Intent = "help" | "where" | "best" | "plan" | "paperOpen" | "close" | "trades" | "go" | "quick" | "real" | "yes" | "no" | "unknown";
export type Parsed = { intent: Intent; amount?: number; hours?: number; symbol?: string; page?: string };

export const PAGE_ALIASES: [string, RegExp][] = [
  ["picks", /\b(today'?s? )?picks?\b/], ["top", /\b(high ?performers?|top)\b/], ["auto", /\bauto(-| )?trad(e|ing)?\b|\bautopilot\b/],
  ["trades", /\bmy trades\b|\breal (money|trades?)\b/], ["paper", /\bpaper\b|\bpractice\b/], ["brokers", /\bbrokers?\b|\bbinance\b|\bderiv\b/],
  ["alerts", /\balerts?\b/], ["scan", /\bscan(ner)?\b/], ["markets", /\bmarkets?\b/], ["backtest", /\bback ?test\b/],
  ["record", /\btrack ?record\b|\brecord\b/], ["journal", /\bjournal\b/], ["rules", /\brules\b|\bhow it decides\b/],
  ["guide", /\bguide\b|\bhow to use\b/], ["analyse", /\banaly[sz]e\b|\bchart\b|\bhome\b/],
];

/** "3 days" / "48 hours" / "a week" / "tomorrow" to hours. */
export function parseHours(t: string): number | undefined {
  const m = t.match(/(\d+(?:\.\d+)?|\b(?:an?|one|two|three|four|five)\b)\s*(hours?|hrs?|h|days?|d|weeks?|wks?|w|months?)\b/);
  if (m) {
    const words: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5 };
    const n = words[m[1]!] ?? Number(m[1]);
    const u = m[2]!;
    const per = u.startsWith("h") ? 1 : u.startsWith("d") ? 24 : u.startsWith("w") ? 168 : 720;
    return n * per;
  }
  if (/\btomorrow\b|\bovernight\b/.test(t)) return 24;
  if (/\bthis week\b|\bby (the )?end of (the )?week\b/.test(t)) return 168;
  return undefined;
}

/** "2,000" / "2000.5" as thousands separators; a lone comma with 1-2 decimals ("2,5") is a decimal comma. Anything else is ambiguous. */
function toNum(s: string): number {
  s = s.replace(/,+$/, ""); // "$500, take profit" captures a trailing comma
  if (!s.includes(",") || /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return Number(s.replace(/,/g, ""));
  if (/^\d+,\d{1,2}$/.test(s)) return Number(s.replace(",", "."));
  return NaN;
}

export function parseAmount(t: string): number | undefined {
  const m = t.match(/(?:\$|usd\s*)\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?/) ?? t.match(/\b(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(?:dollars?|usd|bucks|\$)/) ?? t.match(/\b(?:have|got|with|invest|stake|put|of)\s+(\d[\d,]*(?:\.\d+)?)\s*(k)?\b/);
  if (!m) return undefined;
  if (/^\s*%/.test(t.slice(m.index! + m[0].length))) return undefined; // "0.5%" is a percentage, not dollars
  const n = toNum(m[1]!) * (m[2] ? 1000 : 1);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

const AMT_RE = /\$\s*\d[\d,]*(?:\.\d+)?\s*k?(?![\w.])|(?<![\w.:=^$-])\d[\d,]*(?:\.\d+)?\s*k\b|(?<![\w.:=^$-])\d[\d,]*(?:\.\d+)?(?=\s|$)/;
const HOR_RE = /\bin\s+(?:\d+(?:\.\d+)?|an?)\s*(?:hours?|hrs?|h|days?|d|weeks?|wks?|w)\b|(?<![\w.])\d+(?:\.\d+)?\s*(?:hours?|hrs?|h)\b/g;

/** Pull out the first amount ($2,000 / 2000 / 2k / 2.5k) and any horizon ("in 3 days", "48h"); return the leftover words. */
export function stripAmountHorizon(t: string): { amount?: number; hours?: number; rest: string } {
  let rest = t, hours: number | undefined;
  const h = rest.match(HOR_RE);
  if (h) { hours = parseHours(h[0].replace(/^in\s+/, "")); rest = rest.replace(HOR_RE, " "); }
  let amount: number | undefined;
  const m = rest.match(AMT_RE);
  if (m) {
    const g = m[0].replace(/[$\s]/g, "");
    const n = toNum(g.replace(/k$/, "")) * (g.endsWith("k") ? 1000 : 1);
    if (Number.isFinite(n) && n > 0) amount = n;
    rest = rest.replace(AMT_RE, " ");
  }
  return { amount, hours, rest: rest.replace(/\s+/g, " ").trim() };
}

export function parseCommand(text: string): Parsed {
  const raw = text.trim();
  const t = raw.toLowerCase().replace(/\s+/g, " ");
  if (!t) return { intent: "unknown" };
  if (/^(yes|y|yep|yeah|ok|okay|confirm|do it|sure)\W*$/.test(t)) return { intent: "yes" };
  if (/^(no|n|nope|cancel|stop|never ?mind|abort)\W*$/.test(t)) return { intent: "no" };
  if (/^(help|\?|commands|what can you do.*|menu)\W*$/.test(t) || /\bhelp\b/.test(t)) return { intent: "help" };

  const amount = parseAmount(t), hours = parseHours(t);

  // Real money is never executed from chat.
  if (/\breal[- ]?money\b|\blive (order|trade)s?\b|\breal (buy|order|trade)\b|\b(buy|sell) .*\b(binance|deriv|broker)\b/.test(t) && !/\bpaper\b/.test(t) && !/^go\b|\bgo to\b|\bopen the\b/.test(t)) return { intent: "real", amount };

  if (/\bquick (money|cash|profit|win)\b|\bget rich\b|\bmake money fast\b|\bfast money\b|\beasy money\b|\bday ?trad/.test(t)) return { intent: "quick", amount, hours };

  const isBuy = /\b(?:paper|practice|demo)\s+(?:buy|sell|trade|long|short)\b|\b(?:open|start|place)\s+(?:a |an |the )?(?:paper|practice)\b|\b(?:buy|long)\b.*\b(?:on paper|paper)\b/.test(t);
  if (isBuy) {
    const { amount: amt, hours: hrs, rest } = stripAmountHorizon(t);
    const FILLER = /^(paper|practice|demo|buy|sell|open|start|place|trade|order|long|short|position|of|for|with|usd|dollars?|bucks|in|on|a|an|the|some|my|to|at)$/;
    const sym = rest.split(" ").map((w) => w.replace(/^\$/, "")).find((w) => w && !FILLER.test(w) && /^[a-z0-9.:=^_-]+$/.test(w)) ?? "";
    return { intent: "paperOpen", symbol: sym ? sym.toUpperCase() : undefined, amount: amt ?? amount, hours: hrs ?? hours };
  }

  const cl = t.match(/\b(?:close|exit|sell out of|shut)\s+(?:my |the |a )?(?:paper )?(?:trade |position )?(?:on |in |for )?([a-z0-9.:=^_-]+)/);
  if (cl && !/^(all|everything)$/.test(cl[1]!)) { const s = cl[1]!.replace(/^\$/, ""); if (!/^(the|my|paper|trade|position|it|this|page|panel|chat)$/.test(s)) return { intent: "close", symbol: s.toUpperCase() }; }
  if (/\bclose\b.*\b(it|this|trade)\b/.test(t)) return { intent: "close" };

  const g = t.match(/^(?:go to|goto|open|show me|take me to|navigate to|switch to|go)\s+(?:the |my )?(.+)$/);
  if (g) {
    const dest = g[1]!;
    for (const [v, re] of PAGE_ALIASES) if (re.test(dest)) return { intent: /\bpaper\b.*\b(trades?|pnl)\b/.test(t) && /show|how/.test(t) ? "trades" : "go", page: v };
  }

  if (/\b(show|list|see|check)\b.*\b(my )?(paper )?(trades|positions)\b|\bhow am i doing\b|\bhow('?s| is) (my )?(paper|account|portfolio)\b|\bmy (trades|positions|p\/?l|pnl)\b|\bpositions\b/.test(t)) return { intent: "trades" };

  if ((amount != null && hours != null) || /\bwhat do you say\b|\bwhat would you (do|suggest)\b|\bi have \$?\d|\btake profit\b|\bin \d+ ?(hours?|days?|weeks?)\b/.test(t)) return { intent: "plan", amount, hours };
  if (amount != null && /\b(invest|trade|put|stake|spend)\b/.test(t)) return { intent: "plan", amount, hours };

  if (/\b(best|top|good)\s+(trades?|picks?|setups?|ideas?|markets?)\b|\bwhat (should|can|do) i (trade|buy)\b|\bscan\b|\bany(thing)? to (trade|buy)\b|\bideas?\b|\bpicks?\b|\bwhat to (trade|buy)\b/.test(t)) return { intent: "best", amount };

  if (/\bwhere am i\b|\bexplain\b|\bwhat('?s| is) (this|here)\b|\bthis page\b|\bwhat am i (looking|seeing)\b|\bwhat do you see\b|\bdescribe\b/.test(t)) return { intent: "where" };

  return { intent: "unknown" };
}
