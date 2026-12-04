"""Daily Money meta-labeling attempt (Dec 5 2026). Usage: python lab/dm_meta.py [--log]
Primary: round-1 momentum|1h|n=50,longOnly=false,k=1.5,m=1.5 trades (fixed, not re-simulated). Features from h1 bars fully closed before entry.
6 fixed trials: {logreg, gb} x p>{.50,.55,.60}. (A) purged 6-fold OOF with uniqueness weights; (B) 70/30 single holdout. Read-only research."""
import json, math, sys, os, gzip, time, datetime as dt
from collections import defaultdict
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as swv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dm_analyze import tstat, cluster_t, split70, avg
from pbo import deflated
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score
T0 = time.time()
D = "C:/Users/USER/Documents/viko-dm-data/"; VAR = "momentum|1h|n=50,longOnly=false,k=1.5,m=1.5"
INST = ["eurusd", "usdjpy", "xauusd", "usa500idxusd"]; H = 3600000
TRIALS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "research", "trials.jsonl")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "research", "dm-meta-2026-12-05.txt")
LOG = []
def P(*a):
    s = " ".join(str(x) for x in a); print(s); LOG.append(s)

# ---------- trades
trades = []
with open(D + "r1-momentum.jsonl", encoding="utf8") as f:
    for l in f:
        if VAR in l:
            r = json.loads(l)
            if r["variant"] == VAR and r["inst"] in INST: trades.append(r)
trades.sort(key=lambda r: (r["t"], r["inst"])); N = len(trades)
P(f"# DM meta-labeling: primary {VAR}; {N} trades; load {time.time() - T0:.0f}s")

# ---------- features
def ema(x, n):
    a = 2.0 / (n + 1); o = np.empty_like(x); o[0] = x[0]
    for i in range(1, len(x)): o[i] = a * x[i] + (1 - a) * o[i - 1]
    return o
def rmean(x, n):  # trailing mean, NaN until n obs
    c = np.cumsum(np.insert(x, 0, 0.0)); o = np.full(len(x), np.nan); o[n - 1:] = (c[n:] - c[:-n]) / n; return o
def rstd(x, n):
    o = np.full(len(x), np.nan); o[n - 1:] = swv(x, n).std(axis=1, ddof=1); return o
def fracdiff_w(d, thr=1e-4):
    w = [1.0]; k = 1
    while True:
        wk = -w[-1] * (d - k + 1) / k
        if abs(wk) < thr: break
        w.append(wk); k += 1
    return np.array(w)
FW = fracdiff_w(0.4)
FEATS = ["r1", "r4", "r24", "r72", "atrPct", "rsi", "bbPct", "csSpread", "cusum48", "fracdiff", "dEma50", "dEma200", "hSin", "hCos", "wday", "volRatio"]
def inst_features(name):
    ts, o, h, l, c = [], [], [], [], []
    with gzip.open(D + name + "/h1.csv.gz", "rt") as f:
        next(f)
        for ln in f:
            p = ln.split(","); ts.append(int(p[0])); o.append(float(p[1])); h.append(float(p[2])); l.append(float(p[3])); c.append(float(p[4]))
    ts = np.array(ts, np.int64); h = np.array(h); l = np.array(l); c = np.array(c); n = len(c)
    lc = np.log(c); ret = np.zeros(n); ret[1:] = np.diff(lc)
    F = {}
    for k in (1, 4, 24, 72):
        r = np.full(n, np.nan); r[k:] = lc[k:] - lc[:-k]; F[f"r{k}"] = r
    tr = np.empty(n); tr[0] = h[0] - l[0]; pc = c[:-1]
    tr[1:] = np.maximum(h[1:] - l[1:], np.maximum(abs(h[1:] - pc), abs(l[1:] - pc)))
    atr = rmean(tr, 14); F["atrPct"] = atr / c
    d = np.diff(c, prepend=c[0]); up = np.maximum(d, 0); dn = np.maximum(-d, 0); au = np.zeros(n); ad = np.zeros(n)
    for i in range(1, n):
        au[i] = (au[i - 1] * 13 + up[i]) / 14; ad[i] = (ad[i - 1] * 13 + dn[i]) / 14
    rsi = 100 - 100 / (1 + au / np.where(ad == 0, 1e-12, ad)); rsi[:15] = np.nan; F["rsi"] = rsi
    ma = rmean(c, 20); sd = rstd(c, 20); bw = 4 * sd / ma; bp = np.full(n, np.nan)
    ok = ~np.isnan(bw); idx0 = np.argmax(ok) + 119
    if idx0 < n:
        W = swv(bw[idx0 - 119:], 120); bp[idx0:] = (W <= W[:, -1:]).mean(axis=1)
    F["bbPct"] = bp
    lh, ll = np.log(h), np.log(l); beta = np.full(n, np.nan); gam = np.full(n, np.nan)
    b1 = (lh - ll) ** 2; beta[1:] = b1[1:] + b1[:-1]
    gam[1:] = (np.maximum(lh[1:], lh[:-1]) - np.minimum(ll[1:], ll[:-1])) ** 2
    k = 3 - 2 * math.sqrt(2); alpha = (np.sqrt(2 * beta) - np.sqrt(beta)) / k - np.sqrt(gam / k)
    S = 2 * (np.exp(alpha) - 1) / (1 + np.exp(alpha)); S[~np.isfinite(S)] = 0.0
    S1 = np.where(np.isnan(S), 0.0, S); cs = np.full(n, np.nan); cs[19:] = rmean(S1, 20)[19:]; F["csSpread"] = cs
    sd24 = rstd(ret, 24); sp = 0.0; sn = 0.0; ev = np.zeros(n)
    for i in range(1, n):
        th = 2 * sd24[i]
        if not np.isfinite(th): continue
        sp = max(0.0, sp + ret[i]); sn = min(0.0, sn + ret[i])
        if sp > th: ev[i] = 1; sp = 0.0
        elif sn < -th: ev[i] = 1; sn = 0.0
    ce = np.cumsum(ev); c48 = np.full(n, np.nan); c48[48:] = ce[48:] - ce[:-48]; F["cusum48"] = c48
    fd = np.full(n, np.nan); fd[len(FW) - 1:] = np.convolve(lc, FW, mode="valid")
    fm = np.full(n, np.nan); fs = np.full(n, np.nan); v = ~np.isnan(fd); s0 = np.argmax(v)
    if s0 + 499 < n:
        Wf = swv(fd[s0:], 500); fm[s0 + 499:] = Wf.mean(1); fs[s0 + 499:] = Wf.std(1, ddof=1)
    F["fracdiff"] = (fd - fm) / fs
    e50 = ema(c, 50); e200 = ema(c, 200); F["dEma50"] = (c - e50) / atr; F["dEma200"] = (c - e200) / atr
    rv24 = rstd(ret, 24); rv = np.full(n, np.nan); rv[500:] = 0
    m500 = np.full(n, np.nan); vv = ~np.isnan(rv24); s1 = np.argmax(vv)
    if s1 + 499 < n: m500[s1 + 499:] = np.median(swv(rv24[s1:], 500), axis=1)
    F["volRatio"] = rv24 / m500
    return ts, F
SGN = {"r1", "r4", "r24", "r72", "dEma50", "dEma200"}
X = np.full((N, len(FEATS)), np.nan, np.float32); cache = {}
for nm in INST:
    cache[nm] = inst_features(nm)
for i, r in enumerate(trades):
    ts, F = cache[r["inst"]]; j = int(np.searchsorted(ts, r["t"] - H, side="right")) - 1  # last bar with t+1h <= entry
    if j < 0: continue
    s = 1.0 if r["dir"] == "long" else -1.0
    for q, fn in enumerate(FEATS):
        if fn == "hSin": X[i, q] = math.sin(2 * math.pi * ((r["t"] // H) % 24) / 24)
        elif fn == "hCos": X[i, q] = math.cos(2 * math.pi * ((r["t"] // H) % 24) / 24)
        elif fn == "wday": X[i, q] = dt.datetime.utcfromtimestamp(r["t"] / 1000).weekday()
        elif fn == "rsi": X[i, q] = (F["rsi"][j] - 50) * s
        else: X[i, q] = F[fn][j] * (s if fn in SGN else 1.0)
good = ~np.isnan(X).any(1)
P(f"features done {time.time() - T0:.0f}s; trades with complete features {int(good.sum())}/{N} (rest dropped, warm-up)")
trades = [r for r, g in zip(trades, good) if g]; X = X[good]; N = len(trades)
t = np.array([r["t"] for r in trades], np.int64); tx = np.array([r["exitT"] for r in trades], np.int64)
R = np.array([r["rNet"] for r in trades]); y = (R > 0).astype(int); inst = np.array([r["inst"] for r in trades]); kind = np.array([r["kind"] for r in trades])
# uniqueness: hourly grid, concurrency across all instruments
h0 = t // H; h1 = np.maximum(tx // H, h0); base = h0.min(); L = int(h1.max() - base + 2); diff = np.zeros(L + 1)
for a, b in zip(h0 - base, h1 - base): diff[a] += 1; diff[b + 1] -= 1
conc = np.cumsum(diff)[:L]; inv = np.where(conc > 0, 1.0 / np.maximum(conc, 1), 0); ci = np.concatenate([[0], np.cumsum(inv)])
u = np.array([(ci[b + 1] - ci[a]) / (b - a + 1) for a, b in zip(h0 - base, h1 - base)])
span = t.max() - t.min(); emb = 0.01 * span
P(f"N={N} base win% {y.mean() * 100:.1f}, avgR {R.mean():+.3f}, mean uniqueness {u.mean():.2f}, span {span / 86400000:.0f} d")

def mk(name):
    if name == "logreg": return LogisticRegression(C=0.3, max_iter=2000)
    return GradientBoostingClassifier(n_estimators=150, max_depth=2, learning_rate=0.05, subsample=0.8, random_state=1)
def fitpred(name, tr, te):
    sc = StandardScaler().fit(X[tr]); m = mk(name)
    m.fit(sc.transform(X[tr]), y[tr], sample_weight=u[tr]); return m, m.predict_proba(sc.transform(X[te]))[:, 1]
MODELS = ["logreg", "gb"]; oof = {m: np.full(N, np.nan) for m in MODELS}; imp = np.zeros(len(FEATS))
folds = np.array_split(np.arange(N), 6)
for k, te in enumerate(folds):
    tw0, tw1 = t[te].min(), tx[te].max(); hi = t[te].max()
    tr = np.ones(N, bool); tr[te] = False
    tr &= ~((t <= tw1) & (tx >= tw0)); tr &= ~((t > hi) & (t <= hi + emb)); tr = np.where(tr)[0]
    for nm in MODELS:
        m, p = fitpred(nm, tr, te); oof[nm][te] = p
        if nm == "gb": imp += m.feature_importances_ / 6
    P(f"fold {k + 1}: test {len(te)} train {len(tr)} {time.time() - T0:.0f}s")
cut = int(N * 0.7); tcut = t[cut]
trH = np.where((tx <= tcut) & (t <= tcut - emb) & (np.arange(N) < cut))[0]; teH = np.arange(cut, N)
hold = {}
for nm in MODELS: hold[nm] = fitpred(nm, trH, teH)[1]
P(f"holdout: train {len(trH)} (first 70% purged+embargo), test {len(teH)} trades from {dt.datetime.utcfromtimestamp(tcut / 1000).date()}")
# time-split labels (per instrument 70/30 on all primary trades, like dm_analyze)
isold = np.zeros(N, bool)
for nm in INST:
    ix = np.where(inst == nm)[0]; isold[ix[:int(len(ix) * 0.7)]] = True
days = (t.max() - t.min()) / 86400000.0
rows = [dict(r, i=i) for i, r in enumerate(trades)]
def stats(sel):
    ix = np.where(sel)[0]; n = len(ix)
    if n == 0: return dict(n=0, win=0, avg=0, t=0, ct=0, inst={}, kind={}, tpd=0)
    rs = [rows[i] for i in ix]; x = R[ix]
    return dict(n=n, win=float((x > 0).mean()), avg=float(x.mean()), t=tstat(x), ct=cluster_t(rs), tpd=n / days,
                inst={k: (int((inst[ix] == k).sum()), float(x[inst[ix] == k].mean())) for k in INST if (inst[ix] == k).any()},
                kind={k: (int((kind[ix] == k).sum()), float(x[kind[ix] == k].mean())) for k in sorted(set(kind[ix]))})
def fmt(s):
    ins = " ".join(f"{k[:6]}:{v[0]}/{v[1]:+.2f}" for k, v in s["inst"].items())
    return f"n={s['n']:>5} win={s['win'] * 100:4.1f}% avgR={s['avg']:+.3f} t={s['t']:+.2f} ct={s['ct']:+.2f} /day={s['tpd']:.2f} | {ins}"
for nm in MODELS:
    P(f"\n## {nm}: OOF AUC {roc_auc_score(y, oof[nm]):.4f} (unweighted), weighted {roc_auc_score(y, oof[nm], sample_weight=u):.4f}; holdout AUC {roc_auc_score(y[teH], hold[nm]):.4f}")
allm = np.ones(N, bool)
P("\n## Unfiltered primary\n  all     " + fmt(stats(allm)) + "\n  old70   " + fmt(stats(isold)) + "\n  new30   " + fmt(stats(~isold)) + "\n  holdout " + fmt(stats(np.arange(N) >= cut)))
res = []
for nm in MODELS:
    for thr in (0.50, 0.55, 0.60):
        keep = oof[nm] > thr; ho = np.zeros(N, bool); ho[teH] = hold[nm] > thr
        so, sn, sa, sh = stats(keep & isold), stats(keep & ~isold), stats(keep), stats(ho)
        kok = all(v[1] > 0 for v in sa["kind"].values() if v[0] >= 30) and len(sa["kind"]) > 0
        ok = (so["n"] >= 100 and sn["n"] >= 100 and so["avg"] > 0 and sn["avg"] > 0 and so["t"] >= 2 and sn["t"] >= 2 and so["ct"] >= 2 and sn["ct"] >= 2
              and sh["n"] > 0 and sh["avg"] > 0 and kok)
        P(f"\n### meta|{nm}|p>{thr:.2f}  PASS={ok}\n  OOF all  " + fmt(sa) + f"\n  OOF old70 " + fmt(so) + "\n  OOF new30 " + fmt(sn) + "\n  holdout   " + fmt(sh) + "\n  kinds(OOF) " + str(sa["kind"]))
        sel = np.where(keep)[0]; xs = R[sel]
        res.append(dict(nm=nm, thr=thr, n=sa["n"], avg=sa["avg"], t=sa["t"], to=so["t"], tn=sn["t"], sr=float(xs.mean() / xs.std()) if len(xs) > 2 and xs.std() > 0 else 0.0, ok=ok, xs=xs))
NT = 291 + 6; vsr = max(float(np.var([r["sr"] for r in res], ddof=1)), 1e-6)
P(f"\n## Deflated Sharpe (N={NT} trials, SR variance across the 6 meta trials {vsr:.2e}, OOF kept trades)")
for r in res:
    d = deflated(r["xs"], NT, vsr)[2] if r["n"] > 2 and r["sr"] != 0 else 0.0
    P(f"  meta|{r['nm']}|p>{r['thr']:.2f}: SR/trade={r['sr']:+.3f} DSR={d:.3f} -> {'pass' if d >= 0.95 else 'FAIL'}")
P("\n## GB feature importances (mean over 6 folds), top 8")
for q in np.argsort(-imp)[:8]: P(f"  {FEATS[q]:<10} {imp[q]:.3f}")
P(f"\nruntime {time.time() - T0:.0f}s")
open(OUT, "w", encoding="utf8").write("\n".join(LOG) + "\n")
if "--log" in sys.argv:
    with open(TRIALS, "a") as f:
        for r in res:
            f.write(json.dumps({"date": "2026-12-05", "system": "daily-money", "source": "dm_meta", "trial": f"meta|{r['nm']}|p>{r['thr']:.2f}", "n": r["n"], "avgR": round(r["avg"], 4), "sharpe": round(r["sr"], 4), "t": round(r["t"], 3), "tOld": round(r["to"], 3), "tNew": round(r["tn"], 3), "kept": bool(r["ok"])}) + "\n")
    P("logged 6")
