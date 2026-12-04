"""Alpha vs buy-and-hold (Phase 1, Dec 4 2026): does each edge trade beat simply holding the same market over the same window?
Usage: python lab/alpha.py setups.jsonl <cache dir>
For every edge trade: buy-and-hold R = (close at exit bar - close at entry bar) / entry close / stopPct, i.e. the same window and the same
risk unit, minus one round trip of the market's costs. Alpha = rNet - holdR. Also: a random-entry benchmark (every daily bar above EMA200
in the same markets, held the median edge hold) shows what "being long in an uptrend" alone earned. Daily Yahoo closes, cached.
Read-only research: changes nothing in the app."""
import json, math, os, statistics as st, sys, urllib.request, time
from collections import defaultdict
rows = [json.loads(l) for l in open(sys.argv[1])]
E = sorted([r for r in rows if r.get("edge") is True and r.get("variant", "main") == "main"], key=lambda r: r["t"])
cache = sys.argv[2]
RT = {"stock/index": 2 * 0.0005 + 2 * 0.0003, "commod": 4 * 0.0002}
def candles(sym):
    f = os.path.join(cache, sym.replace(":", "_").replace("^", "I").replace("=", "_") + ".json")
    if not os.path.exists(f):
        y = sym.split(":", 1)[-1]
        req = urllib.request.Request(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(y)}?interval=1d&period1=946684800&period2={int(time.time())}", headers={"user-agent": "Mozilla/5.0"})
        j = json.load(urllib.request.urlopen(req, timeout=30)); time.sleep(0.5)
        r = j["chart"]["result"][0]; q = r["indicators"]["quote"][0]
        c = [(t, x) for t, x in zip(r["timestamp"], q["close"]) if x]
        json.dump(c, open(f, "w"))
    return json.load(open(f))
import urllib.parse
def S(x):
    n = len(x); m = sum(x) / n; sd = st.pstdev(x) or 1
    return f"n={n:>4} avg={m:+.3f}R t={m / (sd / math.sqrt(n)):+.2f}"
by = defaultdict(list)
for r in E: by[r["sym"]].append(r)
res = []
for sym, rs in by.items():
    try: c = candles(sym)
    except Exception as e: print("skip", sym, e); continue
    ts = [t for t, _ in c]
    import bisect
    for r in rs:
        i = bisect.bisect_right(ts, r["t"] + 43200) - 1  # entry = close of the signal day
        j = min(i + r["bars"], len(c) - 1)
        if i < 0 or j <= i: continue
        hold = (c[j][1] - c[i][1]) / c[i][1] / (r["stopPct"] / 100) - RT.get(r["kind"], 0.0016) / (r["stopPct"] / 100)
        res.append((r, hold))
cut = defaultdict(list)
for r, _ in res: cut[r["sym"]].append(r["t"])
lim = {s: sorted(v)[int(len(v) * .7)] for s, v in cut.items()}
print(f"# Alpha vs buy-and-hold: {len(res)} of {len(E)} edge trades matched to daily closes")
for name, sel in (("all", lambda r: True), ("older 70%", lambda r: r["t"] < lim[r["sym"]]), ("newest 30%", lambda r: r["t"] >= lim[r["sym"]])):
    x = [(r["rNet"], h) for r, h in res if sel(r)]
    print(f"{name:<11} strategy {S([a for a, _ in x])} | hold same window {S([h for _, h in x])} | alpha {S([a - h for a, h in x])}")
for k in ("stock/index", "commod"):
    x = [(r["rNet"], h) for r, h in res if r["kind"] == k]
    print(f"{k:<11} strategy {S([a for a, _ in x])} | hold {S([h for _, h in x])} | alpha {S([a - h for a, h in x])}")

# ---- Random-entry benchmark: does the wave-3 entry DATE matter, or does any day above EMA200 do as well? ----
# For each market: every daily close above its EMA200 (from 2010 on) is a hypothetical entry, held the market's own median edge hold
# (bars), measured in the market's own median edge stop (% of price), minus round-trip costs. Same 70/30 time split per market.
import random
med = lambda v: sorted(v)[len(v) // 2]
rand_all, rand_old, rand_new = [], [], []
for sym, rs in by.items():
    c = candles(sym); px = [x for _, x in c]; ts = [t for t, _ in c]
    ema, k = [], 2 / 201
    for i, p in enumerate(px): ema.append(p if i == 0 else p * k + ema[-1] * (1 - k))
    hold, stop = med([r["bars"] for r in rs]), med([r["stopPct"] for r in rs]) / 100
    lo = max(200, bisect.bisect_left(ts, min(r["t"] for r in rs)))
    cut_t = lim[sym]
    for i in range(lo, len(px) - hold):
        if px[i] <= ema[i]: continue
        x = (px[i + hold] - px[i]) / px[i] / stop - RT.get(rs[0]["kind"], 0.0016) / stop
        rand_all.append(x); (rand_old if ts[i] < cut_t else rand_new).append(x)
print("\n## Random entries: every close above EMA200, same markets/period, each market's median edge hold and stop")
for name, x in (("all", rand_all), ("older 70%", rand_old), ("newest 30%", rand_new)):
    print(f"{name:<11} {S(x)}   (t is inflated: overlapping daily entries are not independent; compare the AVERAGE)")
