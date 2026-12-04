/** Daily Money lab results, copied from lab/research/daily-money-README.md (Dec 5 2026). Numbers come from the lab, never from here. */
export type DmRound = {
  round: number; title: string; family: string; source: string; variants: number; passed: number;
  trades: number; grossR: number | null; costR: number | null; netR: number; /** t-statistic text: best t for round 1, older / newest 30% for round 2 */ t: string; note: string;
};
export type DmApprovedRule = { id: string; name: string };

/** Rules that passed the bar. Empty today: a passing rule only needs an entry here (plus the server side). */
export const DM_APPROVED_RULES: DmApprovedRule[] = [];

export const DM_ROUNDS: DmRound[] = [
  { round: 1, title: "Round 1: common intraday rules", family: "RSI mean reversion", source: "Common rule (RSI2/RSI14 extremes)", variants: 80, passed: 0, trades: 901153, grossR: -0.009, costR: 0.120, netR: -0.129, t: "+0.8", note: "Direction was no better than a coin; costs decided the sign." },
  { round: 1, title: "Round 1: common intraday rules", family: "Breakout (squeeze / NR7)", source: "Common rule (10/20-bar break)", variants: 80, passed: 0, trades: 558080, grossR: -0.007, costR: 0.131, netR: -0.138, t: "-0.7", note: "Direction was no better than a coin; costs decided the sign." },
  { round: 1, title: "Round 1: common intraday rules", family: "Prior-settlement skeleton (09:50 NY)", source: "Book rule skeleton", variants: 64, passed: 0, trades: 204347, grossR: -0.006, costR: 0.085, netR: -0.091, t: "-0.8", note: "Wide stop and small target won 84-86% of trades but still lost money after costs." },
  { round: 1, title: "Round 1: common intraday rules", family: "EMA momentum (20/50/100)", source: "Common rule", variants: 60, passed: 0, trades: 1941088, grossR: -0.003, costR: 0.124, netR: -0.128, t: "-2.2", note: "Direction was no better than a coin; costs decided the sign." },
  { round: 2, title: "Round 2: published intraday effects", family: "IM1 index intraday momentum", source: "Gao-Han-Li-Zhou, JFE 2018", variants: 1, passed: 0, trades: 4961, grossR: null, costR: null, netR: -0.032, t: "-8.8 / -7.1", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "IM2 index momentum + second-to-last half hour", source: "Gao-Han-Li-Zhou, JFE 2018", variants: 1, passed: 0, trades: 4964, grossR: null, costR: null, netR: -0.028, t: "-8.0 / -5.5", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "FIX1 sell USD at the London 4pm fix", source: "Krohn-Mueller-Whelan, JF 2024", variants: 1, passed: 0, trades: 7126, grossR: null, costR: null, netR: -0.048, t: "-12.7 / -11.2", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "FIX2 fade the 15:30-16:00 USD move", source: "Krohn-Mueller-Whelan, JF 2024", variants: 1, passed: 0, trades: 7093, grossR: null, costR: null, netR: -0.034, t: "-11.2 / -4.7", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "FIX3 same, out at 18:00", source: "Krohn-Mueller-Whelan, JF 2024", variants: 1, passed: 0, trades: 7093, grossR: null, costR: null, netR: -0.041, t: "-11.6 / -3.3", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "TOD1 sell USD in US hours", source: "Breedon-Ranaldo, JMCB 2013", variants: 1, passed: 0, trades: 7125, grossR: null, costR: null, netR: -0.065, t: "-3.0 / -7.8", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 2, title: "Round 2: published intraday effects", family: "TOD2 sell each currency in its home hours", source: "Breedon-Ranaldo, JMCB 2013", variants: 1, passed: 0, trades: 10182, grossR: null, costR: null, netR: -0.039, t: "-5.9 / -3.4", note: "An effect published on older data is not present in 2023-2026 after costs." },
  { round: 3, title: "Round 3: machine-learning filter (one capped attempt)", family: "Meta-labeling: 2 models x 3 thresholds on 1-hour EMA momentum trades (16 features, purged cross-validation)", source: "Lopez de Prado, Advances in Financial ML", variants: 6, passed: 0, trades: 52791, grossR: null, costR: null, netR: -0.078, t: "best kept set: +0.004 / +0.013 (t 0.07 / 0.21), holdout -0.004", note: "The models predicted winners no better than chance (AUC 0.50), so filtering could not create an edge." },
];
export const DM_TOTAL_VARIANTS = 297;
export const DM_TOTAL_PASSED = 0;
export const DM_TRAP = "Trades that happened to be held over a weekend looked strongly profitable, but that was look-ahead (only trades that survived early stops lived that long); grouped by the day they were entered, every day lost money, so it was not an edge.";
export const DM_ROUND2_NOTE = "Round 2 costs are not split out in the log: across all 48,544 trades the average before costs was about -0.001R, so costs and no edge decide the result. The t columns are for the older 70% / newest 30% of history.";
