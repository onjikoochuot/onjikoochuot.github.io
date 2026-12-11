"""Day-trading lab evidence bar (lab/research/daytrading-prereg-2026-12-11.md). Usage: python lab/dt_bar.py <outDir> [result.txt]
Reads <outDir>/dt_<inst>.jsonl + meta_<inst>.json written by lab/dtlab.ts. ONE calendar cut per instrument (first session of the newest 30% of its 5m session days), same cut for every variant and timeframe.
t and month-cluster t use the same method as lab/htf_bar.py. PASS = >=100 trades each half, avgR>0 each half, t>=2 and cluster-t>=2 each half, positive (both halves) in >=4 of 5 markets, avg rNet2x>0 in both halves."""
import json, math, sys, glob, os, datetime as dt
from collections import defaultdict
out_dir = sys.argv[1]; res_file = sys.argv[2] if len(sys.argv) > 2 else None
INSTS = ["xauusd", "xagusd", "coppercmdusd", "lightcmdusd", "gascmdusd"]
ENT = ["H1a", "H1b", "H1c", "H2", "H3", "H4a", "H4b", "H5", "H6"]; TFS = ["5m", "15m", "30m", "1h"]
EXP = []
for tf in TFS:
    for e in ENT:
        for x in (["E4"] if e == "H2" else ["E1", "E2", "E3", "E4"]): EXP.append(("H2" if e == "H2" else f"{e}-{x}", tf))
meta = {i: json.load(open(os.path.join(out_dir, f"meta_{i}.json"))) for i in INSTS}
weeks = {i: meta[i]["sessionDays"] / 5.0 for i in INSTS}
# acc[(variant,tf)][half] = dict(n, wins, s, ss, s2, sf, mon{ym:[n,s]}) ; per-market: pm[(variant,tf)][(inst,half)] = [n, s]
def blank(): return {"n": 0, "w": 0, "s": 0.0, "ss": 0.0, "s2": 0.0, "sf": 0.0, "mon": defaultdict(lambda: [0, 0.0])}
acc = defaultdict(lambda: {"older": blank(), "newer": blank()}); pm = defaultdict(lambda: defaultdict(lambda: [0, 0.0])); cnt = defaultdict(lambda: defaultdict(int))
months = {}
for inst in INSTS:
    cut = meta[inst]["cutT"]
    for line in open(os.path.join(out_dir, f"dt_{inst}.jsonl")):
        r = json.loads(line); key = (r["variant"], r["tf"]); h = "older" if r["t"] < cut else "newer"
        a = acc[key][h]; v = r["rNet"]; a["n"] += 1; a["w"] += v > 0; a["s"] += v; a["ss"] += v * v; a["s2"] += r["rNet2x"]; a["sf"] += r["rFut"]
        ym = months.get(r["t"] // 86400000)
        if ym is None: ym = months[r["t"] // 86400000] = dt.datetime.fromtimestamp(r["t"] / 1000, dt.UTC).strftime("%Y-%m")
        m = a["mon"][ym]; m[0] += 1; m[1] += v
        p = pm[key][(inst, h)]; p[0] += 1; p[1] += v; cnt[key][inst] += 1
def stats(a):
    n = a["n"]
    if n < 2: return dict(n=n, win=0, avg=0.0, t=0.0, ct=0.0, a2=0.0, af=0.0)
    m = a["s"] / n; var = max((a["ss"] - n * m * m) / (n - 1), 0); sd = math.sqrt(var) or 1
    g = sum((s - c * m) ** 2 for c, s in a["mon"].values()); ct = m / (math.sqrt(g) / n) if g > 0 else 0.0
    return dict(n=n, win=100 * a["w"] / n, avg=m, t=m / (sd / math.sqrt(n)), ct=ct, a2=a["s2"] / n, af=a["sf"] / n)
rows = []
for key in EXP:
    A = acc.get(key)
    if A is None: rows.append(dict(key=key, empty=True, score=-9)); continue
    o, n = stats(A["older"]), stats(A["newer"]); P = pm[key]
    mk_both = sum(1 for i in INSTS if P[(i, "older")][0] and P[(i, "newer")][0] and P[(i, "older")][1] > 0 and P[(i, "newer")][1] > 0)
    mk_all = sum(1 for i in INSTS if P[(i, "older")][1] + P[(i, "newer")][1] > 0)
    tw = sum(cnt[key][i] / weeks[i] for i in INSTS) / len(INSTS)  # trades per week per market (mean over the 5 markets)
    ok = all(h["n"] >= 100 and h["avg"] > 0 and h["t"] >= 2 and h["ct"] >= 2 and h["a2"] > 0 for h in (o, n)) and mk_both >= 4
    rows.append(dict(key=key, o=o, n=n, mk_both=mk_both, mk_all=mk_all, tw=tw, ok=ok, score=min(o["avg"], n["avg"]), empty=False))
rows.sort(key=lambda r: -r["score"])
lines = []
def P_(s=""): print(s); lines.append(s)
P_(f"Day Trading lab results (pre-reg daytrading-prereg-2026-12-11.md). Cuts (first newer-half session per market): " + ", ".join(f"{i}={dt.datetime.fromtimestamp(meta[i]['cutT']/1000, dt.UTC):%Y-%m-%d}" for i in INSTS))
P_("avgR = mean R after CFD costs; 2x = CFD costs doubled; fut = futures cost model; mk+ = markets positive in BOTH halves (of 5), mk+all = positive over the whole period; tw = trades/week/market; ct = month-cluster t")
hdr = f"{'variant':<9}{'tf':<4}| {'n old':>6} {'n new':>6} | {'win%o':>5} {'win%n':>5} | {'avgR old':>8} {'avgR new':>8} | {'t old':>6} {'t new':>6} | {'ct old':>6} {'ct new':>6} | {'2x old':>7} {'2x new':>7} | {'fut old':>7} {'fut new':>7} | {'mk+':>3} {'all':>3} | {'tw':>5} | PASS"
P_(hdr); P_("-" * len(hdr))
for r in rows:
    if r["empty"]: P_(f"{r['key'][0]:<9}{r['key'][1]:<4}| no trades"); continue
    o, n = r["o"], r["n"]
    P_(f"{r['key'][0]:<9}{r['key'][1]:<4}| {o['n']:>6} {n['n']:>6} | {o['win']:>5.1f} {n['win']:>5.1f} | {o['avg']:>+8.3f} {n['avg']:>+8.3f} | {o['t']:>+6.2f} {n['t']:>+6.2f} | {o['ct']:>+6.2f} {n['ct']:>+6.2f} | {o['a2']:>+7.3f} {n['a2']:>+7.3f} | {o['af']:>+7.3f} {n['af']:>+7.3f} | {r['mk_both']:>3} {r['mk_all']:>3} | {r['tw']:>5.2f} | {'PASS' if r['ok'] else '-'}")
P_("")
tested = len(set(EXP)); P_(f"Total variants tested: {tested} (must be 132); with at least one trade: {sum(1 for r in rows if not r['empty'])}")
P_(f"PASS count: {sum(1 for r in rows if r.get('ok'))}; both halves positive after CFD costs: {sum(1 for r in rows if not r['empty'] and r['o']['avg'] > 0 and r['n']['avg'] > 0)}; "
   f"both halves t>=2 (any sign positive): {sum(1 for r in rows if not r['empty'] and r['o']['t'] >= 2 and r['n']['t'] >= 2)}")
if res_file: open(res_file, "w").write("\n".join(lines) + "\n")
