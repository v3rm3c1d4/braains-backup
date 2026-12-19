#!/usr/bin/env python3
# Etapa81 ordem Joao 2026-12-18 19:40: quartos reais + zumbi caminho + fuga.
# Mapa JSON2018 real 35x57 tile64. Humano speed140 (estabelecido), zumbi
# baseSpeed54 vs humano53 no JSON -> 143px/s declarado. dt=1/60.
# Gates ANTES: zumbi BFS>=90/100 alcanca humano; fuga>=50/100 sobrevive60s;
# abrigo: selar porta com movel proximo em <=118s preparo, reportar por quarto.
import json, random, collections, math, os
from PIL import Image, ImageDraw
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
d=json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
W,H,T=35,57,64
layers={l['name']:l for l in d['map']['layers']}
blocked=set()
for name in ('walls','trees'):
    data=layers[name]['data']
    for i,g in enumerate(data):
        if g: blocked.add((i%W,i//W))
debris=[{'x':o['x'],'y':o['y'],'w':o['width'],'h':o['height'],'gid':o['gid'],'id':o['id']} for o in layers['debris']['objects']]
free=[(x,y) for y in range(H) for x in range(W) if (x,y) not in blocked]
def bfs(src):
    dist={src:0}; prev={}; q=collections.deque([src])
    while q:
        c=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(c[0]+dx,c[1]+dy)
            if n not in blocked and 0<=n[0]<W and 0<=n[1]<H and n not in dist:
                dist[n]=dist[c]+1; prev[n]=c; q.append(n)
    return dist,prev
def path(src,dst):
    dist,prev=bfs(src)
    if dst not in dist: return None
    p=[dst]
    while p[-1]!=src: p.append(prev[p[-1]])
    return p[::-1]
# componentes / quartos: celulas livres cercadas por parede em >=2 lados = interior
def wall_neighbors(c): return sum((c[0]+dx,c[1]+dy) in blocked for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
# casas: bounding areas detectadas por densidade parede; usar flood de 'interior' = livre nao alcancavel da borda sem cruzar parede? portas abertas ligam.
# Portas provaveis: celula livre com parede em lados opostos (vao em parede)
doors=[]
for c in free:
    horiz=(c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked
    vert=(c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked
    if horiz or vert: doors.append(c)
# quartos = componentes removendo portas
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
room_info=[]
for i,comp in enumerate(rooms[:14]):
    cs=set(comp); adj_doors=[dr for dr in doors if any((dr[0]+dx,dr[1]+dy) in cs for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))]
    xs=[c[0] for c in comp]; ys=[c[1] for c in comp]
    inside=[b for b in debris if (int(b['x']//T),int(b['y']//T)) in cs]
    room_info.append({'room':i,'cells':len(comp),'bbox':[min(xs),min(ys),max(xs),max(ys)],'doors':adj_doors,'furniture_inside':len(inside),
                      'furniture_sizes':collections.Counter(f"{int(b['w'])}x{int(b['h'])}" for b in inside)})
print('walls+trees blocked',len(blocked),'debris',len(debris),'doors',len(doors),'rooms>=4',len(rooms))
for r in room_info: print(r)
# episodios zumbi: humano em quarto pequeno/medio (comp 4..120, nao maior=rua), zumbi longe
rng=random.Random(107810000)
small=[c for comp in rooms[1:] if len(comp)<=160 for c in comp]
def simulate(mode,seed):
    r=random.Random(seed)
    human=r.choice(small)
    # zumbi a >=18 celulas BFS
    dist,_=bfs(human); far=[c for c,v in dist.items() if v>=18]
    zombie=r.choice(far)
    zp=[zombie[0]*T+32,zombie[1]*T+32]; hp=[human[0]*T+32,human[1]*T+32]
    speed=143; dt=1/60; trace=[]
    p=path(zombie,human); waypoints=[(c[0]*T+32,c[1]*T+32) for c in p[1:]] if p else []
    wi=0
    for step in range(90*60):
        if mode=='bfs':
            if wi>=len(waypoints): break
            target=waypoints[wi]
            if math.hypot(target[0]-zp[0],target[1]-zp[1])<8: wi+=1; continue
        else: target=hp
        dx,dy=target[0]-zp[0],target[1]-zp[1]; L=math.hypot(dx,dy) or 1
        nx,ny=zp[0]+dx/L*speed*dt, zp[1]+dy/L*speed*dt
        if (int(nx//T),int(ny//T)) not in blocked: zp=[nx,ny]
        if step%6==0: trace.append((list(zp),list(hp)))
        if math.hypot(hp[0]-zp[0],hp[1]-zp[1])<40:
            return True,step*dt,trace,human,zombie
    return False,90,trace,human,zombie
res={}
traces={}
for mode in ('reto','bfs'):
    ok=0; times=[]
    for i in range(100):
        s,t,tr,h,z=simulate(mode,107810000+i); ok+=s; times.append(t)
        if mode=='bfs' and i==0: traces['zumbi']=tr; traces['zumbi_human']=h
    res[mode]={'alcancou':ok,'tempo_med':round(sorted(times)[50],1)}
    print('zumbi',mode,res[mode])
# fuga: humano sem abrigo, zumbi BFS persegue, humano BFS foge maximizando dist ao zumbi (replaneja 2s)
def flee(seed):
    r=random.Random(seed); human=r.choice(small); dist,_=bfs(human)
    far=[c for c,v in dist.items() if 10<=v<=16]; zombie=r.choice(far)
    hp=[human[0]*T+32,human[1]*T+32]; zp=[zombie[0]*T+32,zombie[1]*T+32]
    trace=[]; target=None; replan=0
    for step in range(60*60):
        zcell=(int(zp[0]//T),int(zp[1]//T)); hcell=(int(hp[0]//T),int(hp[1]//T))
        if step>=replan or target is None:
            zd,_=bfs(zcell); hd,_=bfs(hcell)
            cand=[c for c in hd if hd[c]<=8]
            # maximizar distancia zumbi - custo, evitar canto sem saida (grau)
            def score(c):
                deg=sum((c[0]+dx,c[1]+dy) not in blocked for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
                return zd.get(c,0)*2-hd[c]+deg*1.5
            dest=max(cand,key=score); p=path(hcell,dest)
            target=[(c[0]*T+32,c[1]*T+32) for c in p[1:]] if p else []
            replan=step+120
        # humano segue waypoints
        while target and math.hypot(target[0][0]-hp[0],target[0][1]-hp[1])<8: target.pop(0)
        if target:
            dx,dy=target[0][0]-hp[0],target[0][1]-hp[1]; L=math.hypot(dx,dy) or 1
            nx,ny=hp[0]+dx/L*140/60,hp[1]+dy/L*140/60
            if (int(nx//T),int(ny//T)) not in blocked: hp=[nx,ny]
        # zumbi BFS
        p=path(zcell,hcell)
        if p and len(p)>1:
            wt=(p[1][0]*T+32,p[1][1]*T+32); dx,dy=wt[0]-zp[0],wt[1]-zp[1]; L=math.hypot(dx,dy) or 1
            zp=[zp[0]+dx/L*143/60,zp[1]+dy/L*143/60]
        if step%6==0: trace.append((list(zp),list(hp)))
        if math.hypot(hp[0]-zp[0],hp[1]-zp[1])<40: return False,step/60,trace
    return True,60,trace
ok=0; ft=[]
for i in range(100):
    s,t,tr=flee(107820000+i); ok+=s; ft.append(t)
    if i==0: traces['fuga']=tr
res['fuga']={'sobreviveu60s':ok,'tempo_med':round(sorted(ft)[50],1)}
print('fuga',res['fuga'])
# abrigo: por quarto, movel mais proximo de cada porta, tempo empurrar aprox dist/70px/s (empurrando metade) + ida 140
shelter=[]
for r in room_info[1:]:
    if not r['doors']: continue
    best=None
    for dr in r['doors']:
        for b in debris:
            bc=(int(b['x']//T),int(b['y']//T)); dist,_=bfs(bc)
            if dr in dist:
                tempo=dist[dr]*T/70
                if best is None or tempo<best['tempo_s']: best={'door':dr,'furniture':[int(b['w']),int(b['h'])],'dist_cells':dist[dr],'tempo_s':round(tempo,1)}
    shelter.append({**{k:r[k] for k in ('room','cells','bbox','furniture_inside')},'doors':len(r['doors']),'best':best,'sela_no_preparo118s':bool(best and best['tempo_s']<=118)})
res['abrigo_quartos']=shelter
for s in shelter: print('abrigo',s)
json.dump({'gates':'zumbi BFS>=90/100; fuga>=50/100 60s; abrigo selar<=118s','rooms':room_info,'result':res,'doors':doors},
          open(f'{ROOT}/neural/etapa81_quartos_zumbi_fuga/resultado_etapa81.json','w'),indent=1,default=str)
# midia azul/branco raio20, sala grande: mapa inteiro reduzido + zoom trace zumbi
def draw_map(scale=14):
    img=Image.new('RGB',(W*scale,H*scale+40),(245,245,240)); dr=ImageDraw.Draw(img)
    for (x,y) in blocked: dr.rectangle([x*scale,y*scale,(x+1)*scale-1,(y+1)*scale-1],fill=(90,90,100))
    for dr_ in doors: dr.rectangle([dr_[0]*scale,dr_[1]*scale,(dr_[0]+1)*scale-1,(dr_[1]+1)*scale-1],fill=(255,180,0))
    for b in debris:
        x,y=b['x']/T*scale,b['y']/T*scale; dr.rectangle([x,y,x+b['w']/T*scale,y+b['h']/T*scale],fill=(160,110,60))
    return img,dr
img,dr=draw_map()
dr.text((8,H*14+8),f"ET81 quartos={len(rooms)} portas={len(doors)} zumbi reto {res['reto']['alcancou']}/100 BFS {res['bfs']['alcancou']}/100 fuga {res['fuga']['sobreviveu60s']}/100",fill=(0,0,0))
img.save(f'{ROOT}/relatorios/print_etapa81_quartos_zumbi_fuga.png')
# video trace zumbi BFS + fuga, zoom seguindo humano, azul/branco
frames=f'{ROOT}/neural/etapa81_quartos_zumbi_fuga/frames'; os.makedirs(frames,exist_ok=True)
seq=[('ZUMBI BFS acha entrada',traces['zumbi']),('FUGA sem abrigo',traces['fuga'])]
fi=0
for label,tr in seq:
    for zp,hp in tr[::2]:
        S=1.0; VW,VH=640,640
        img=Image.new('RGB',(VW,VH+36),(245,245,240)); dr=ImageDraw.Draw(img)
        cx,cy=hp
        def XY(p): return (p[0]-cx+VW/2,p[1]-cy+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -200<a[0]<VW and -200<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        a=XY(hp); dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(80,160,255),outline=(0,0,0))
        dr.line([a[0],a[1],a[0]+33,a[1]],fill=(255,255,255),width=12)  # taco branco
        a=XY(zp); dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255)); dr.text((10,VH+10),label,fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png'); fi+=1
print('frames',fi)
