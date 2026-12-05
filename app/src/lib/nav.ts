/** Phone bottom navigation: which tab is lit for a page. Every page is either one of the four bottom tabs or lives in the More menu. */
export const BOTTOM_TABS = ["analyse", "picks", "trades", "paper"] as const;
export type BottomTab = typeof BOTTOM_TABS[number];
export const activeTab = (view: string): BottomTab | "more" => ((BOTTOM_TABS as readonly string[]).includes(view) ? (view as BottomTab) : "more");
