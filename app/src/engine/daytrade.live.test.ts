// Manual check on real prices (network): RUN_LIVE=1 npx vitest run src/engine/daytrade.live.test.ts
import { it } from "vitest";
import { DT_MARKETS, replay, today } from "./daytrade";

const API = "https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-market";
it.skipIf(!process.env.RUN_LIVE)("runs the rules on real candles", async () => {
  for (const m of DT_MARKETS) {
    const get = async (tf: string) => (await (await fetch(`${API}/candles?symbol=${encodeURIComponent(m.id)}&tf=${tf}`)).json()).candles;
    const [c, h] = await Promise.all([get("5m"), get("1h")]);
    const t = today(c, m.id, Date.now() / 1000, h), r = replay(c, m.id, h);
    console.log(m.label, t.date, Object.entries(r).map(([k, v]) => `${k}:${v.length}`).join(" "), "|", t.rules.map((x) => `${x.rule}=${x.state}`).join(" "));
    console.log("  ", t.rules.map((x) => x.text).join(" / "));
  }
}, 120000);
