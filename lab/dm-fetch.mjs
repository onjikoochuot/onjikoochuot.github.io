// Daily Money data: intraday history from Dukascopy (free; MIT-licensed dukascopy-node). Run locally: data stays OUT of the public repo.
// Usage (from a folder with dukascopy-node@1.52.0 installed): node dm-fetch.mjs <instrument> <outdir>
// Writes <outdir>/<instrument>/m5.csv.gz (bid, from 2023), h1.csv.gz (bid, from 2012) and spread.json (median ask-bid by UTC hour, last 6 months, m5 closes).
// Rows: t (UTC ms),o,h,l,c,v. 15m/30m are built from m5 and 4h from h1 in the lab (no look-ahead: a bar is only used after it closes).
import { getHistoricalRates } from "dukascopy-node";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const [inst, out] = process.argv.slice(2);
const dir = `${out}/${inst}`; mkdirSync(dir, { recursive: true });
const now = new Date(); now.setUTCHours(0, 0, 0, 0);
const get = async (timeframe, from, priceType = "bid") => {
  const rows = [];
  for (let y = new Date(from).getUTCFullYear(); y <= now.getUTCFullYear(); y++) { // one call per year keeps memory and retries small
    const a = new Date(Math.max(Date.parse(from), Date.UTC(y, 0, 1))), b = new Date(Math.min(now.getTime(), Date.UTC(y + 1, 0, 1)));
    if (a >= b) continue;
    let r = [];
    try { r = await getHistoricalRates({ instrument: inst, dates: { from: a, to: b }, timeframe, priceType, format: "array", volumes: true, ignoreFlats: true, batchSize: 15, pauseBetweenBatchesMs: 300, retryCount: 5, pauseBetweenRetriesMs: 2000 }); }
    catch (e) { console.log("ERROR", inst, timeframe, priceType, y, String(e?.stack ?? e).slice(0, 600)); }
    rows.push(...r); console.log(inst, timeframe, priceType, y, r.length);
  }
  return rows;
};
const csv = (rows) => gzipSync("t,o,h,l,c,v\n" + rows.map((r) => r.join(",")).join("\n"));
const probe = await fetch("https://datafeed.dukascopy.com/datafeed/EURUSD/2024/00/02/BID_candles_min_1.bi5").then((r) => `HTTP ${r.status}`, (e) => `fetch failed: ${e?.cause?.code ?? e}`);
console.log("probe", probe);
const m5 = await get("m5", "2023-01-01"); writeFileSync(`${dir}/m5.csv.gz`, csv(m5));
const h1 = await get("h1", "2012-01-01"); writeFileSync(`${dir}/h1.csv.gz`, csv(h1));
const from6 = new Date(now.getTime() - 182 * 86400000).toISOString().slice(0, 10);
const ask = await get("m5", from6, "ask"), bidBy = new Map(m5.map((r) => [r[0], r[4]]));
const byHour = Array.from({ length: 24 }, () => []);
for (const r of ask) { const b = bidBy.get(r[0]); if (b > 0 && r[4] >= b) byHour[new Date(r[0]).getUTCHours()].push((r[4] - b) / ((r[4] + b) / 2)); }
const med = (v) => (v.length ? v.sort((x, y) => x - y)[Math.floor(v.length / 2)] : null);
writeFileSync(`${dir}/spread.json`, JSON.stringify({ instrument: inst, from: from6, note: "median (ask-bid)/mid of m5 closes, by UTC hour", byHourUtc: byHour.map(med), all: med(byHour.flat()) }));
console.log(inst, "done", m5.length, h1.length, ask.length);
