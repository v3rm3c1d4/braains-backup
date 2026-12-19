#!/usr/bin/env python3
# ET82 rapido: distancias BFS precomputadas entre celulas livres (mesmo mapa/seeds).
import json, random, collections, math, os, itertools, time
t0=time.time()
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
d=json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
W,H,T=35,57,64
layers={l['name']:l for l in d['map']['layers']}
blocked=set()
for name in ('walls','trees'):
    for i,g in enumerate(layers[name]['data']):
        if g: blocked.add((i%W,i//W))
debris=[{'x':o['x'],'y':o['y'],'w':o['width'],'h':o['height']} for o in layers['debris']['objects']]
free=[(x,y) for y in range(H) for x in range(W) if (x,y) not in blocked]
idx={c:i for i,c in enumerate(free)}; N=len(free)
adj=[[] for _ in range(N)]
for c in free:
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
        n=(c[0]+dx,c[1]+dy)
        if n in idx: adj[idx[c]].append(idx[n])
DIST=[]
for s in range(N):
    dist=[-1]*N; dist[s]=0; q=collections.deque([s])
    while q:
        c=q.popleft()
        for n in adj[c]:
            if dist[n]<0: dist[n]=dist[c]+1; q.append(n)
    DIST.append(dist)
print('precompute',N,'celulas',round(time.time()-t0,1),'s',flush=True)
doors=[c for c in free if ((c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked) or ((c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked)]
door_set=set(doors); seen=set(); rooms=[]
for c in free:
    if c in seen or c in door_set: continue
    comp=[]; q=collections.deque([c]); seen.add(c)
    while q:
        cur=q.popleft(); comp.append(cur)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(cur[0]+dx,cur[1]+dy)
            if n not in blocked and n not in door_set and n not in seen and 0<=n[0]<W and 0<=n[1]<H:
                seen.add(n); q.append(n)
    if len(comp)>=4: rooms.append(comp)
rooms.sort(key=len,reverse=True)
small=[idx[c] for comp in rooms[1:] if len(comp)<=160 for c in comp]
deg=[len(a) for a in adj]
def waypoints(src,dst):
    # desce gradiente DIST[dst]
    p=[]; c=src
    while c!=dst:
        nxt=min(adj[c],key=lambda n:DIST[dst][n])
        if DIST[dst][nxt]>=DIST[dst][c]: break
        c=nxt; p.append((free[c][0]*T+32,free[c][1]*T+32))
    return p
def flee(seed,variant):
    r=random.Random(seed); human=r.choice(small)
    far=[i for i in range(N) if 10<=DIST[human][i]<=16]; zombie=r.choice(far)
    hp=[free[human][0]*T+32.0,free[human][1]*T+32.0]; zp=[free[zombie][0]*T+32.0,free[zombie][1]*T+32.0]
    htarget=[]; ztarget=[]; hreplan=0; zreplan=0
    cfg={'base':(120,8,2,1.5,0),'rapida':(30,14,2,1.5,0),'esperta':(30,16,3,3,25)}[variant]
    for step in range(60*60):
        hc=idx.get((int(hp[0]//T),int(hp[1]//T))); zc=idx.get((int(zp[0]//T),int(zp[1]//T)))
        if hc is None or zc is None: return False,step/60
        if step>=hreplan or not htarget:
            hd=DIST[hc]; zd=DIST[zc]
            cand=[i for i in range(N) if 0<=hd[i]<=cfg[1]]
            def score(i):
                s=zd[i]*cfg[2]-hd[i]+deg[i]*cfg[3]-(cfg[4] if deg[i]<=1 else 0)
                if variant=='esperta': s+=(zd[i]/143-hd[i]/140)*20
                return s
            dest=max(cand,key=score); htarget=waypoints(hc,dest); hreplan=step+cfg[0]
        if step>=zreplan or not ztarget:
            ztarget=waypoints(zc,hc); zreplan=step+30
        for pos,target,speed in ((hp,htarget,140),(zp,ztarget,143)):
            while target and math.hypot(target[0][0]-pos[0],target[0][1]-pos[1])<8: target.pop(0)
            if target:
                dx,dy=target[0][0]-pos[0],target[0][1]-pos[1]; L=math.hypot(dx,dy) or 1
                nx,ny=pos[0]+dx/L*speed/60,pos[1]+dy/L*speed/60
                if (int(nx//T),int(ny//T)) not in blocked: pos[0],pos[1]=nx,ny
        if math.hypot(hp[0]-zp[0],hp[1]-zp[1])<40: return False,step/60
    return True,60.0
res={}
for variant in ('base','rapida','esperta'):
    ok=0; times=[]
    for i in range(100):
        s,t=flee(107820000+i,variant); ok+=s; times.append(t)
    res[variant]={'sobreviveu60s':ok,'tempo_med':round(sorted(times)[50],1)}
    print('fuga',variant,res[variant],round(time.time()-t0,1),'s',flush=True)
ranking=[]
for i,comp in enumerate(rooms[1:],1):
    cs=set(comp)
    adjd=[dr for dr in doors if any((dr[0]+dx,dr[1]+dy) in cs for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))]
    inside=[b for b in debris if (int(b['x']//T),int(b['y']//T)) in cs]
    best=None
    if adjd and len(inside)>=len(adjd):
        costs=[[DIST[idx[(int(b['x']//T),int(b['y']//T))]][idx[dr]] for dr in adjd] for b in inside]
        for perm in itertools.permutations(range(len(inside)),len(adjd)):
            tot=sum(costs[perm[j]][j] for j in range(len(adjd)))
            if best is None or tot<best[0]: best=(tot,[f"{int(inside[perm[j]]['w'])}x{int(inside[perm[j]]['h'])}->{adjd[j]}" for j in range(len(adjd))])
    ranking.append({'room':i,'cells':len(comp),'doors':len(adjd),'moveis_dentro':len(inside),
        'selavel_dentro':bool(best and best[0]>=0),'custo_celulas_total':best[0] if best else None,
        'tempo_est_s':round(best[0]*T/70,1) if best else None,'plano':best[1] if best else None})
    print('quarto',ranking[-1])
json.dump({'gates':'fuga melhor>=25/100; abrigo >=3 quartos selaveis so dentro','fuga':res,'quartos':ranking,'segundos':round(time.time()-t0,1)},
    open(f'{ROOT}/neural/etapa82_fuga_quartos/resultado_etapa82.json','w'),indent=1)
print('selaveis',sum(r['selavel_dentro'] for r in ranking))
