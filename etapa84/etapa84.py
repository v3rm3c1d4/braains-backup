#!/usr/bin/env python3
# ET84 ABRIGO FISICO 1 PORTA quartos reais 3/6/8 Two Houses (consenso mesa 21:11:
# ET83 zumbi replan 97/100 gate>=90/95 PASSA -> abrigo fisico 1 porta 3/6/8).
# GATE DECLARADO ANTES DE RODAR: selar >=65% (referencia mediana mesa: votos
# 80/65/60 + cama81) em n=150 (50/quarto), falso0, tempo<=60s/episodio.
# Selar = centro do movel a <=22px do centro do vao (centro, nao borda; mesa
# Gemini/Perplexity centro<=22). Disp = distancia final centro movel->centro vao.
# Fisica JSON2018: mapa 35x57 tile64, humano140px/s raio20, taco12x42 (desenho),
# dt1/60. Movel real de dentro do quarto (debris), deslizante SEM rotacao
# (declarado; quadrado 56/58). Movel 56 nao fecha vao64 sozinho: selo geometrico
# no centro + bot atras segurando corpo+taco ao selar (regra Joao cama+apoio/
# segurar; apoio 2o movel e assalto zumbi = proxima etapa, nao medidos aqui).
# Escolha do movel: <=64x64 de dentro do quarto mais perto da porta (q3:58x58,
# q6:56x56, q8:56x56; 128x56 do q3 fora desta etapa). Outros moveis = obstaculo.
# Variacao por seed: spawn do bot aleatorio dentro do quarto + jitter do movel
# +-20px (rejeitado se bater parede/outro movel). Seeds novas 107870000+idx*100+i.
# Controlador programado (nao IA): BFS grid ate atras do movel alinhado ao eixo
# movel->porta, empurra p/ centro do vao, realinha se desvio lateral>18px ou
# sem progresso 2s. 2 mundos (maximo sustentavel medido et83).
import json,random,collections,math,os,sys,time,statistics
from concurrent.futures import ProcessPoolExecutor
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
d=json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
W,H,T=35,57,64
layers={l['name']:l for l in d['map']['layers']}
blocked=set()
for name in ('walls','trees'):
    for i,g in enumerate(layers[name]['data']):
        if g: blocked.add((i%W,i//W))
debris=[{'x':float(o['x']),'y':float(o['y']),'w':float(o['width']),'h':float(o['height']),'id':o['id']} for o in layers['debris']['objects']]
free=[(x,y) for y in range(H) for x in range(W) if (x,y) not in blocked]
doors=[c for c in free if ((c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked)
       or ((c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked)]
door_set=set(doors);seen=set();rooms=[]
for c in free:
    if c in seen or c in door_set: continue
    comp=[];q=collections.deque([c]);seen.add(c)
    while q:
        cur=q.popleft();comp.append(cur)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(cur[0]+dx,cur[1]+dy)
            if n not in blocked and n not in door_set and n not in seen and 0<=n[0]<W and 0<=n[1]<H:
                seen.add(n);q.append(n)
    if len(comp)>=4: rooms.append(comp)
rooms.sort(key=len,reverse=True)  # indices = os da et81 (3,6,8)
def room_door(ri):
    cs=set(rooms[ri])
    ds=[dr for dr in doors if any((dr[0]+dx,dr[1]+dy) in cs for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))]
    assert len(ds)==1,(ri,ds)
    return ds[0]
def furniture_in(ri):
    cs=set(rooms[ri])
    return [b for b in debris if (int(b['x']//T),int(b['y']//T)) in cs]
ROOMS={}
for ri in (3,6,8):
    door=room_door(ri);dc=(door[0]*T+32,door[1]*T+32)
    cand=[b for b in furniture_in(ri) if b['w']<=64 and b['h']<=64]
    mov=min(cand,key=lambda b:math.hypot(b['x']+b['w']/2-dc[0],b['y']+b['h']/2-dc[1]))
    ROOMS[ri]={'door':door,'dc':dc,'mov':mov,'cells':rooms[ri]}
def rect_hits(rx,ry,rw,rh,others):
    for gx in range(int(rx//T),int((rx+rw-0.01)//T)+1):
        for gy in range(int(ry//T),int((ry+rh-0.01)//T)+1):
            if (gx,gy) in blocked and rx<gx*T+T and rx+rw>gx*T and ry<gy*T+T and ry+rh>gy*T:
                return True
    return any(rx<o[0]+o[2] and rx+rw>o[0] and ry<o[1]+o[3] and ry+rh>o[1] for o in others)
def circle_hits(pos,mov,others):
    x,y=pos;r=20;cx,cy=int(x//T),int(y//T);rects=[tuple(mov)]+list(others)
    for gx in range(cx-1,cx+2):
        for gy in range(cy-1,cy+2):
            if (gx,gy) in blocked: rects.append((gx*T,gy*T,T,T))
    for (rx,ry,rw,rh) in rects:
        nx=max(rx,min(x,rx+rw));ny=max(ry,min(y,ry+rh))
        if (x-nx)**2+(y-ny)**2<r*r-1e-6: return True
    return False
def seg_free(a,b,mov,others):
    n=max(2,int(math.hypot(b[0]-a[0],b[1]-a[1])//8)+1)
    return all(not circle_hits((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n),mov,others) for i in range(n+1))
def bfs_path(start,goal,mov,others,ri):
    # A* fino 16px no bbox do quarto+porta; no livre se circulo raio20 nao colide.
    import heapq
    cells=rooms[ri]+[ROOMS[ri]['door']]
    x0=min(c[0] for c in cells)*T-32;x1=max(c[0] for c in cells)*T+T+32
    y0=min(c[1] for c in cells)*T-32;y1=max(c[1] for c in cells)*T+T+32
    def snap(p):
        if not circle_hits(p,mov,others): return p
        best=None
        for rad in (16,32,48,64,96):
            for k in range(16):
                q=(p[0]+rad*math.cos(k*math.pi/8),p[1]+rad*math.sin(k*math.pi/8))
                if not circle_hits(q,mov,others):
                    dd=math.hypot(q[0]-p[0],q[1]-p[1])
                    if best is None or dd<best[0]: best=(dd,q)
            if best: return best[1]
        return p
    goal=snap(goal)
    def node(p): return (round((p[0]-x0)/16),round((p[1]-y0)/16))
    def pt(n): return (x0+n[0]*16,y0+n[1]*16)
    s,g=node(start),node(goal)
    if circle_hits(pt(g),mov,others): g=node(snap(pt(g)))
    openh=[(0,s)];prev={s:None};cost={s:0}
    while openh:
        _,c=heapq.heappop(openh)
        if c==g: break
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            n=(c[0]+dx,c[1]+dy);p=pt(n)
            if not (x0<=p[0]<=x1 and y0<=p[1]<=y1): continue
            if circle_hits(p,mov,others): continue
            nc=cost[c]+math.hypot(dx,dy)
            if n not in cost or nc<cost[n]:
                cost[n]=nc;prev[n]=c
                heapq.heappush(openh,(nc+math.hypot(n[0]-g[0],n[1]-g[1]),n))
    if g not in prev: return None
    p=[];c=g
    while c is not None: p.append(pt(c));c=prev[c]
    p=p[::-1]
    # suavizar: saltar p/ ponto mais longe visivel
    out=[];cur=start;i=0
    while i<len(p):
        j=len(p)-1
        while j>i and not seg_free(cur,p[j],mov,others): j-=1
        out.append(p[j]);cur=p[j];i=j+1
    if math.hypot(out[-1][0]-goal[0],out[-1][1]-goal[1])>4 and seg_free(out[-1],goal,mov,others):
        out.append(goal)
    return out
def run(args):
    ri,seed,want_trace=args[:3];seal_r=args[3] if len(args)>3 else 22
    info=ROOMS[ri];door,dc=info['door'],info['dc'];m0=info['mov']
    others=[(b['x'],b['y'],b['w'],b['h']) for b in debris if b is not m0
            and abs(b['x']-dc[0])<700 and abs(b['y']-dc[1])<700]
    r=random.Random(seed)
    mov=[m0['x'],m0['y'],m0['w'],m0['h']]
    for _ in range(50):  # jitter movel +-20 livre
        jx,jy=r.uniform(-20,20),r.uniform(-20,20)
        if not rect_hits(m0['x']+jx,m0['y']+jy,m0['w'],m0['h'],others):
            mov=[m0['x']+jx,m0['y']+jy,m0['w'],m0['h']];break
    pos=None
    for _ in range(200):  # spawn dentro do quarto sem colisao
        c=r.choice(info['cells'])
        cand=[c[0]*T+32+r.uniform(-18,18),c[1]*T+32+r.uniform(-18,18)]
        if not circle_hits(cand,mov,others): pos=cand;break
    if pos is None: pos=[dc[0],dc[1]]
    start_mov=[mov[0]+mov[2]/2,mov[1]+mov[3]/2];start_pos=list(pos)
    state='approach';path=[];realigns=0;falso=0;trace=[];stuck_ref=None;stuck_t=0;lat_cycle=0
    last_dist=math.hypot(start_mov[0]-dc[0],start_mov[1]-dc[1]);last_prog=0
    for step in range(60*60):
        mc=(mov[0]+mov[2]/2,mov[1]+mov[3]/2)
        dist=math.hypot(mc[0]-dc[0],mc[1]-dc[1])
        if dist<last_dist-2: last_dist=dist;last_prog=step
        if dist<=seal_r:
            return dict(room=ri,seed=seed,ok=1,t=round(step/60,2),disp=round(dist,1),
                        dx=round(mc[0]-dc[0],1),dy=round(mc[1]-dc[1],1),falso=falso,
                        realigns=realigns,mov=[round(m0['w']),round(m0['h'])],
                        start_mov=[round(v,1) for v in start_mov],end_mov=[round(v,1) for v in mc],
                        start_pos=[round(v,1) for v in start_pos],end_pos=[round(v,1) for v in pos],
                        trace=trace)
        ax,ay=(dc[0]-mc[0])/dist,(dc[1]-mc[1])/dist
        half=max(mov[2],mov[3])/2
        behind=None
        offs=(0,14,-14,28,-28,42,-42);offs=offs[lat_cycle%len(offs):]+offs[:lat_cycle%len(offs)]
        for lat_off in offs:
            cand_b=(mc[0]-ax*(half+21)+(-ay)*lat_off,mc[1]-ay*(half+21)+ax*lat_off)
            if not circle_hits(cand_b,mov,others): behind=cand_b;break
        if behind is None: behind=(mc[0]-ax*(half+21),mc[1]-ay*(half+21))
        rel=(pos[0]-mc[0],pos[1]-mc[1])
        along=rel[0]*ax+rel[1]*ay;lat=rel[0]*-ay+rel[1]*ax
        contact=math.hypot(*rel)<half+24
        if step%60==0:
            if stuck_ref is not None and math.hypot(pos[0]-stuck_ref[0],pos[1]-stuck_ref[1])<2 and state!='push':
                path=[];lat_cycle+=1
            stuck_ref=list(pos)
        if state=='push' and ((contact and abs(lat)>30) or step-last_prog>120):
            state='realign';realigns+=1;last_prog=step;path=[]
        target=(dc[0],dc[1])
        if state=='approach':
            if math.hypot(pos[0]-behind[0],pos[1]-behind[1])<10 or (contact and along<0 and abs(lat)<=26):
                state='push';path=[];last_prog=step
            else:
                if not path:
                    path=bfs_path(pos,behind,mov,others,ri) or [behind]
                target=path[0]
                if math.hypot(pos[0]-target[0],pos[1]-target[1])<10: path.pop(0);target=path[0] if path else behind
        elif state=='realign':
            side=(mc[0]-ax*(half+58)+(-ay)*(70 if lat>=0 else -70),
                  mc[1]-ay*(half+58)+(ax)*(70 if lat>=0 else -70))
            if math.hypot(pos[0]-side[0],pos[1]-side[1])<12 or step-last_prog>90:
                state='approach';path=[];last_prog=step;target=behind
            else:
                if not path: path=bfs_path(pos,side,mov,others,ri) or [side]
                target=path[0]
                if math.hypot(pos[0]-target[0],pos[1]-target[1])<10: path.pop(0);target=path[0] if path else side
        else:  # push: rumo ao centro do vao passando pelo centro do movel
            target=(dc[0],dc[1])
            if not contact and math.hypot(pos[0]-behind[0],pos[1]-behind[1])>26:
                state='approach';path=[];target=behind
        dx,dy=target[0]-pos[0],target[1]-pos[1];dl=math.hypot(dx,dy) or 1
        sx,sy=dx/dl*140/60,dy/dl*140/60
        cand=[pos[0]+sx,pos[1]+sy]
        if not circle_hits(cand,mov,others):
            pos=cand
        elif state!='push':
            # contornar sem empurrar: girar o passo ate deslizar ao redor
            for ang in (30,-30,60,-60,90,-90,135,-135):
                ca,sa=math.cos(math.radians(ang)),math.sin(math.radians(ang))
                rx,ry=sx*ca-sy*sa,sx*sa+sy*ca
                c2=[pos[0]+rx,pos[1]+ry]
                if not circle_hits(c2,mov,others): pos=c2;break
        else:
            # empurra: movel desliza pelo passo (ou eixo) se livre; humano segue
            moved=False
            for (px,py) in ((sx,sy),(sx,0),(0,sy)):
                if px==0 and py==0: continue
                nm=[mov[0]+px,mov[1]+py,mov[2],mov[3]]
                if not rect_hits(nm[0],nm[1],nm[2],nm[3],others):
                    mov=nm;moved=True;break
            if moved and not circle_hits(cand,mov,others): pos=cand
            else:
                for c2 in ([pos[0]+sx,pos[1]],[pos[0],pos[1]+sy]):
                    if not circle_hits(c2,mov,others): pos=c2;break
        # falso: penetracao real (centro em parede ou movel sobre parede/outro)
        if (int(pos[0]//T),int(pos[1]//T)) in blocked: falso+=1
        if rect_hits(mov[0],mov[1],mov[2],mov[3],others): falso+=1
        if want_trace and step%3==0:
            trace.append((list(pos),list(mov),state))
    mc=(mov[0]+mov[2]/2,mov[1]+mov[3]/2)
    return dict(room=ri,seed=seed,ok=0,t=60.0,disp=round(math.hypot(mc[0]-dc[0],mc[1]-dc[1]),1),
                dx=round(mc[0]-dc[0],1),dy=round(mc[1]-dc[1],1),falso=falso,realigns=realigns,
                mov=[round(m0['w']),round(m0['h'])],
                start_mov=[round(v,1) for v in start_mov],end_mov=[round(v,1) for v in mc],
                start_pos=[round(v,1) for v in start_pos],end_pos=[round(v,1) for v in pos],trace=trace)
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 50
    seal_r=float(sys.argv[2]) if len(sys.argv)>2 else 22
    print('GATE ANTES: selar>=65% n=150 falso0 centro<=22 tempo<=60s')
    for ri in (3,6,8):
        i=ROOMS[ri];print('quarto',ri,'cel',len(i['cells']),'porta',i['door'],
                          'movel',i['mov']['id'],round(i['mov']['w']),round(i['mov']['h']),
                          'em',round(i['mov']['x']),round(i['mov']['y']))
    jobs=[(ri,107870000+idx*100+i,False,seal_r) for idx,ri in enumerate((3,6,8)) for i in range(n)]
    t0=time.time()
    with ProcessPoolExecutor(max_workers=2) as ex: out=list(ex.map(run,jobs))
    el=time.time()-t0;eps=len(jobs)/el*60
    summ={}
    for ri in (3,6,8):
        rows=[o for o in out if o['room']==ri];ok=[o for o in rows if o['ok']]
        summ[str(ri)]=dict(ok=len(ok),n=len(rows),
            t_med=round(statistics.median([o['t'] for o in ok]),2) if ok else None,
            disp_med_ok=round(statistics.median([o['disp'] for o in ok]),1) if ok else None,
            disp_med_all=round(statistics.median([o['disp'] for o in rows]),1),
            dx_med=round(statistics.median([o['dx'] for o in rows]),1),
            dy_med=round(statistics.median([o['dy'] for o in rows]),1),
            falso=sum(o['falso'] for o in rows),realigns=sum(o['realigns'] for o in rows))
        print('quarto',ri,summ[str(ri)])
    ok=sum(o['ok'] for o in out);falso=sum(o['falso'] for o in out)
    print(f'TOTAL selou {ok}/{len(out)} = {ok/len(out)*100:.1f}% gate65 {"PASSA" if ok/len(out)>=0.65 and falso==0 else "NAO"} falso{falso} 2mundos {eps:.1f}eps/min {el:.1f}s')
    for o in out: o.pop('trace',None)
    json.dump(dict(gate='selar>=65% n150 falso0 centro<=22 tempo<=60s (declarado antes)',
                   seeds='107870000+idx*100+i, idx quarto 3/6/8, n50/quarto',mundos=2,
                   eps_min=round(eps,1),total_ok=ok,total_n=len(out),falso=falso,
                   summ=summ,rows=out),
              open(os.path.join(os.path.dirname(__file__),'resultado_etapa84.json' if seal_r==22 else 'resultado_etapa84_centro10.json'),'w'),indent=1)
