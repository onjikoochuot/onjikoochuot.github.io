# Usage: python3 test.py <folder with the skill's trader.py>
import sys,random,statistics as st,math,datetime as dt
from concurrent.futures import ThreadPoolExecutor as P
sys.path.insert(0,sys.argv[1]); import trader as T
U,_=T.universe(None); sec={s[0]:s[2] for s in U}; rnd=random.Random(20270101); C=0.0005
with P(8) as ex: D=dict(zip(sec,ex.map(lambda k:T.bars(k,"10y",ttl=86400),sec)))
S={k:T.Study(b) for k,b in D.items() if b and len(b)>260}
ix={k:{b.b.date(i):i for i in range(len(b.b))} for k,b in S.items()}
spy=T.bars("SPY","10y",ttl=86400); cal=[spy.date(i) for i in range(len(spy))]
print(len(S),"stocks",cal[0],cal[-1])
def picks(d):
    on=[(k,ix[k][d]) for k in S if d in ix[k] and ix[k][d]>=200]
    if len(on)<100: return [],on
    rv={k:S[k].rvol(i) for k,i in on}; norm=st.median([x for x in rv.values() if x] or [1]) or 1
    o=sorted(on,key=lambda q:S[q[0]].b.c[q[1]]/S[q[0]].b.c[q[1]-63]); rk={k:n/(len(o)-1) for n,(k,_) in enumerate(o)}
    c=[]
    for k,i in on:
        b=S[k].b
        if b.c[i]<5 or st.mean(b.v[i-19:i+1])*b.c[i]<2e7: continue
        su=T.setup_at(S[k],i,norm)
        if su: c.append((sum(T.score(S[k],i,su,rv[k]/norm,rk[k]).values()),k,i,su))
    c.sort(key=lambda q:-q[0]); out=[];used=set()
    n=len({sec[q[1]] for q in c[:40]})
    for q in c[:40]:
        if sec[q[1]] in used and n>=3: continue
        out.append(q);used.add(sec[q[1]])
        if len(out)==3: break
    return out,on
def go(b,j0,buy,stop,hold):
    tg=buy+2*(buy-stop); R=buy-stop
    for j in range(j0,len(b)):
        f=j==j0
        if not f and b.o[j]<=stop: x=b.o[j]
        elif b.l[j]<=stop: x=stop
        elif not f and b.o[j]>=tg: x=b.o[j]
        elif b.h[j]>=tg: x=tg
        elif j-j0+1>=hold: x=b.c[j]
        else: continue
        return (x-buy)/R,(x+buy)/R
    return None
def rep(name,tr,ctl=None):
    tr.sort(key=lambda t:t[0]); net=lambda t,c=C:t[1]-c*t[2]
    a,z=tr[0][0],tr[-1][0]; cut=a+(z-a)*0.7; old=[net(t) for t in tr if t[0]<cut]; new=[net(t) for t in tr if t[0]>=cut]; x=[net(t) for t in tr]; m=st.mean(x); g={}
    for t in tr: w=t[0].isocalendar()[:2]; g[w]=g.get(w,0)+net(t)-m
    G=len(g); tt=m*len(x)/math.sqrt(G/(G-1)*sum(v*v for v in g.values()))
    print(f"{name}: n {len(x)} ({len(old)}/{len(new)}) {a}..{z} gross {st.mean(t[1] for t in tr):+.3f} net {m:+.3f} old {st.mean(old):+.3f} new {st.mean(new):+.3f} double {st.mean(net(t,2*C) for t in tr):+.3f} t {tt:.2f} win {sum(v>0 for v in x)/len(x):.0%}",end=" ")
    if ctl: q=[st.mean(c) for c in ctl]; gr=st.mean(t[1] for t in tr); print(f"random {st.mean(q):+.3f} p {(sum(v>=gr for v in q)+1)/(len(q)+1):.3f}",end="")
    print()
N=200; sw=[];rc=[[] for _ in range(N)]; allp=[]
for d,nx in zip(cal,cal[1:]):
    p,on=picks(d)
    for sc,k,i,su in p:
        b=S[k].b
        if i+1>=len(b) or b.date(i+1)!=nx: continue
        allp.append((nx,k,i,su))
        if b.h[i+1]<su["trigger"]: continue
        buy=max(b.o[i+1],su["trigger"])
        if buy>su["trigger"]+S[k].atr[i]: continue
        r=go(b,i+1,buy,su["stop"],10)
        if not r: continue
        sw.append((nx,*r,su["kind"])); rel=(buy-su["stop"])/S[k].atr[i]
        for s in range(N):
            for _ in range(5):
                k2,i2=rnd.choice(on); b2=S[k2].b
                if i2+1<len(b2) and S[k2].atr[i2]:
                    o=b2.o[i2+1]; q=go(b2,i2+1,o,o-rel*S[k2].atr[i2],10)
                    if q: rc[s].append(q[0]); break
rep("D1 swing top 3",sw,rc)
for kd in T.SETUPS:
    y=[t for t in sw if t[3]==kd]
    if len(y)>30: rep("   "+kd,y)
# D2
need=sorted({p[1] for p in allp if p[0]>=cal[-500]})
with P(8) as ex: H=dict(zip(need,ex.map(lambda k:T.bars(k,"730d","60m",ttl=86400),need)))
hx={}
for k,b in H.items():
    if b:
        m=hx.setdefault(k,{})
        for i in range(len(b)): m.setdefault(b.date(i),[]).append(i)
worst=[];best=[];miss=0;amb=0
for d,k,i,su in allp:
    if d<cal[-500]: continue
    js=hx.get(k,{}).get(d)
    if not js: miss+=1; continue
    b=H[k]; a=S[k].atr[i]; tr=su["trigger"]; stop=max(su["stop"],tr-0.4*a)
    if abs(b.o[js[0]]/S[k].b.o[i+1]-1)>0.02: miss+=1; continue # split or bad data
    e=next((j for j in js if b.h[j]>=tr),None)
    if e is None: continue
    buy=max(b.o[e],tr)
    if buy>tr+a: continue
    R=buy-stop; tg=buy+2*R; res=[]
    for good in (False,True):
        x=None
        for j in js[js.index(e):]:
            f=j==e; lo,hi=b.l[j]<=stop,b.h[j]>=tg
            if not f and b.o[j]<=stop: x=b.o[j]
            elif good and hi: x=tg
            elif lo and not (good and f and b.c[j]>stop): x=stop
            elif hi: x=tg
            if x is not None: break
        if x is None: x=b.c[js[-1]]
        res.append(((x-buy)/R,(x+buy)/R))
    amb+=res[0]!=res[1]; worst.append((d,*res[0])); best.append((d,*res[1]))
print("day trades: no hourly data",miss,"order unknown",amb)
rep("D2 day top 3, worst case",worst); rep("D2 day top 3, best case",best)
