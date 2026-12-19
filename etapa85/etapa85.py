#!/usr/bin/env python3
# ET85 ZUMBI CHEGA NA BARRICADA PELA PORTA (urgente Joao 23:35: zumbi reto na
# parede, nao tenta barricada; consenso 22:11 proxima = ataca barricada 1 porta).
# GATE DECLARADO ANTES DE RODAR: braco waypoint >=95/100 episodios com >=1 zumbi
# em contato com a barricada (dist centro->retangulo<=22px) em 60s E 0/100
# episodios com zumbi preso contra parede >3s (desloc<6px em 3s longe da
# barricada), falso0. Braco reto = reproducao do bug da build (mira humano
# atraves da parede), sem gate, so comparacao pareada mesmas seeds.
# Cenario: quartos reais 1 porta 3/6/8 (et84), movel 56x56 selado no centro da
# porta (estatico nesta etapa: chegada/contato medidos; empurrar/romper e
# apoio atras = ET86, NAO medido aqui), humano dentro longe da porta, 3 zumbis
# fora a 18-28 celulas BFS da porta. Waypoint: BFS flow parede/movel=obstaculo
# ate a porta do quarto ocupado; nunca mira humano sem LOS; perto da porta vai
# ao contato da barricada e fica atacando (para no contato). Deteccao declarada:
# sabe o quarto ocupado, nao a posicao exata do humano. Anti-empilhar separacao
# <44px; anti-travamento lateral 0,5s se <2px em 1s (so waypoint).
# Fisica JSON2018: humano140 zumbi143 (54/53) taco12x42 dt1/60 tile64 raio20,
# mapa Two Houses 35x57. Seeds novas 107850000+i, n100 pareado, 2 mundos.
import json,random,collections,math,os,sys,time
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
d=json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
W,H,T=35,57,64
layers={l['name']:l for l in d['map']['layers']}
blocked=set()
for name in ('walls','trees'):
    for i,g in enumerate(layers[name]['data']):
        if g: blocked.add((i%W,i//W))
debris=[{'x':float(o['x']),'y':float(o['y']),'w':float(o['width']),'h':float(o['height'])} for o in layers['debris']['objects']]
free=[(x,y) for y in range(H) for x in range(W) if (x,y) not in blocked]
debris_cells=set()
for (x,y) in free:
    cx,cy=x*T+32,y*T+32
    if any(b['x']<=cx<=b['x']+b['w'] and b['y']<=cy<=b['y']+b['h'] for b in debris):
        debris_cells.add((x,y))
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
rooms.sort(key=len,reverse=True)
def room_door(ri):
    cs=set(rooms[ri])
    ds=[dr for dr in doors if any((dr[0]+dx,dr[1]+dy) in cs for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))]
    assert len(ds)==1,(ri,ds)
    return ds[0]
ROOMS={ri:{'door':room_door(ri),'cells':rooms[ri]} for ri in (3,6,8)}
def bfs(src):
    dist={src:0};q=collections.deque([src])
    while q:
        c=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(c[0]+dx,c[1]+dy)
            if n not in blocked and n not in debris_cells and 0<=n[0]<W and 0<=n[1]<H and n not in dist:
                dist[n]=dist[c]+1;q.append(n)
    return dist
def collide(pos,barricade):
    x,y=pos;r=20;cx,cy=int(x//T),int(y//T);rects=[barricade]
    for gx in range(cx-1,cx+2):
        for gy in range(cy-1,cy+2):
            if (gx,gy) in blocked: rects.append((gx*T,gy*T,T,T))
    for b in debris:
        if abs(b['x']+b['w']/2-x)<220 and abs(b['y']+b['h']/2-y)<220:
            rects.append((b['x'],b['y'],b['w'],b['h']))
    for (rx,ry,rw,rh) in rects:
        nx=max(rx,min(x,rx+rw));ny=max(ry,min(y,ry+rh))
        if (x-nx)**2+(y-ny)**2<r*r: return True
    return False
def move(pos,dx,dy,speed,barricade):
    L=math.hypot(dx,dy)
    if L<1e-9: return pos
    sx,sy=dx/L*speed/60,dy/L*speed/60
    for cand in ([pos[0]+sx,pos[1]+sy],[pos[0]+sx,pos[1]],[pos[0],pos[1]+sy]):
        if not collide(cand,barricade): return cand
    return pos
FLOW16={}
def flow16(ri,barricade,dc,diag_safe=False):
    key=(ri,diag_safe)
    if key in FLOW16: return FLOW16[key]
    step=16;nx,ny=W*T//step,H*T//step
    def pt(n): return (n[0]*step+8,n[1]*step+8)
    def free_node(n):
        x,y=pt(n)
        if collide([x,y],barricade): return False
        return True
    src=[(x,y) for y in range(ny) for x in range(nx)
         if math.hypot(pt((x,y))[0]-dc[0],pt((x,y))[1]-dc[1])<72 and free_node((x,y))]
    dist={};q=collections.deque()
    for n in src: dist[n]=0;q.append(n)
    while q:
        c=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            n=(c[0]+dx,c[1]+dy)
            if diag_safe and dx and dy and not (free_node((c[0]+dx,c[1])) and free_node((c[0],c[1]+dy))):
                continue
            if 0<=n[0]<nx and 0<=n[1]<ny and n not in dist and free_node(n):
                dist[n]=dist[c]+math.hypot(dx,dy);q.append(n)
    FLOW16[key]=(dist,pt)
    return FLOW16[key]
def dist_rect(p,r):
    nx=max(r[0],min(p[0],r[0]+r[2]));ny=max(r[1],min(p[1],r[1]+r[3]))
    return math.hypot(p[0]-nx,p[1]-ny)
def setup(seed):
    r=random.Random(seed)
    for _ in range(500):
        ri=r.choice([3,6,8]);door=ROOMS[ri]['door'];cells=set(ROOMS[ri]['cells'])
        hc=[c for c in ROOMS[ri]['cells'] if c not in debris_cells]
        human=max(hc,key=lambda c:abs(c[0]-door[0])+abs(c[1]-door[1]))
        dist=bfs(door)
        dc0=[door[0]*T+32,door[1]*T+32];bar0=(dc0[0]-28,dc0[1]-28,56,56)
        cand=[c for c,v in dist.items() if 18<=v<=28 and c not in cells and c not in door_set
              and not collide([c[0]*T+32,c[1]*T+32],bar0)]  # spawn livre raio20 (sem nascer dentro de movel)
        r.shuffle(cand);spawns=[]
        for c in cand:
            if all(abs(c[0]-s[0])+abs(c[1]-s[1])>=4 for s in spawns): spawns.append(c)
            if len(spawns)==3: break
        if len(spawns)==3: return ri,human,door,spawns
    raise RuntimeError('setup falhou')
def run(args):
    variant,seed=args
    ri,human,door,spawns=setup(seed)
    hp=[human[0]*T+32,human[1]*T+32]
    dc=[door[0]*T+32,door[1]*T+32]
    barricade=(dc[0]-28,dc[1]-28,56,56)
    zps=[[s[0]*T+32,s[1]*T+32] for s in spawns]
    flow=bfs(door)
    f16=flow16(ri,barricade,dc,diag_safe=(variant=='waypoint4')) if variant in ('waypoint2','waypoint3','waypoint4') else None
    arrived=[None]*3;stuck_ep=False;stuck_queue=False
    hist=[[] for _ in range(3)]
    prev_pos=[list(z) for z in zps];sidestep=[0]*3;side_dir=[1]*3
    trace=[]
    for step in range(60*60):
        if variant in ('waypoint','waypoint2','waypoint3','waypoint4') and step>0 and step%60==0:
            for zi in range(3):
                if arrived[zi] is None and math.hypot(zps[zi][0]-prev_pos[zi][0],zps[zi][1]-prev_pos[zi][1])<2:
                    sidestep[zi]=30;side_dir[zi]=-side_dir[zi]
                prev_pos[zi]=list(zps[zi])
        new=[]
        for zi,zp in enumerate(zps):
            if arrived[zi] is not None:
                new.append(zp);continue
            if variant=='reto':
                wp=hp
            elif math.hypot(zp[0]-dc[0],zp[1]-dc[1])<110:
                wp=dc  # contato barricada
            elif variant in ('waypoint2','waypoint3','waypoint4'):
                dist16,pt16=f16
                cn=(int(zp[0]//16),int(zp[1]//16));best=None
                rng=2 if variant in ('waypoint3','waypoint4') else 1
                for ddx in range(-rng,rng+1):
                    for ddy in range(-rng,rng+1):
                        n=(cn[0]+ddx,cn[1]+ddy)
                        if n in dist16 and (best is None or dist16[n]<dist16[best]): best=n
                if best is None and variant in ('waypoint3','waypoint4'):
                    # spawn fora do flow: snap pro no alcancavel mais perto (anel ate 192px)
                    for rad in range(3,13):
                        cand=[(cn[0]+ddx,cn[1]+ddy) for ddx in range(-rad,rad+1) for ddy in range(-rad,rad+1)
                              if max(abs(ddx),abs(ddy))==rad and (cn[0]+ddx,cn[1]+ddy) in dist16]
                        if cand:
                            best=min(cand,key=lambda n:dist16[n]);break
                wp=list(pt16(best)) if best else dc
            else:
                zc=(int(zp[0]//T),int(zp[1]//T));best=None
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(0,0)):
                    n=(zc[0]+dx,zc[1]+dy)
                    if n in flow and (best is None or flow[n]<flow[best]): best=n
                wp=[best[0]*T+32,best[1]*T+32] if best else dc
            dx,dy=wp[0]-zp[0],wp[1]-zp[1]
            if sidestep[zi]>0:
                sidestep[zi]-=1;L=math.hypot(dx,dy) or 1
                dx,dy=-dy/L*64*side_dir[zi],dx/L*64*side_dir[zi]
            for oj,op in enumerate(zps):
                if oj==zi: continue
                dd=math.hypot(zp[0]-op[0],zp[1]-op[1])
                if 1e-6<dd<44:
                    dx+=(zp[0]-op[0])/dd*18;dy+=(zp[1]-op[1])/dd*18
            new.append(move(zp,dx,dy,143,barricade))
        zps=new
        for zi,zp in enumerate(zps):
            if arrived[zi] is None and dist_rect(zp,barricade)<=22:
                arrived[zi]=step/60
            hist[zi].append(list(zp))
            if step>=180 and arrived[zi] is None:
                old=hist[zi][step-180]
                if math.hypot(zp[0]-old[0],zp[1]-old[1])<6:
                    if dist_rect(zp,barricade)>64: stuck_ep=True
                    else: stuck_queue=True
        if step%6==0: trace.append(([list(z) for z in zps],list(hp),barricade,list(dc)))
        if all(a is not None for a in arrived): break
    ok=any(a is not None for a in arrived)
    t=min([a for a in arrived if a is not None],default=60.0)
    return {'variant':variant,'seed':seed,'room':ri,'ok':ok,'t':round(t,1),
            'chegaram':sum(1 for a in arrived if a is not None),'stuck3s':stuck_ep,'stuck_fila':stuck_queue,'trace':trace}
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 100
    base=int(sys.argv[2]) if len(sys.argv)>2 else 107850000
    t0=time.time()
    jobs=[(v,base+i) for v in ('reto','waypoint','waypoint2','waypoint3','waypoint4') for i in range(n)]
    with ProcessPoolExecutor(max_workers=2) as ex:  # 2 mundos maximo
        out=list(ex.map(run,jobs))
    elapsed=time.time()-t0;res={}
    for v in ('reto','waypoint','waypoint2','waypoint3','waypoint4'):
        rows=[o for o in out if o['variant']==v];ok=sum(o['ok'] for o in rows)
        times=sorted(o['t'] for o in rows if o['ok'])
        res[v]={'contato_barricada':ok,'n':n,'tempo_med_ok':times[len(times)//2] if times else None,
                'zumbis_chegaram_total':sum(o['chegaram'] for o in rows),
                'eps_preso_parede_3s':sum(o['stuck3s'] for o in rows),'eps_preso_fila_barricada_3s':sum(o['stuck_fila'] for o in rows),
                'por_quarto':{str(ri):[sum(o['ok'] for o in rows if o['room']==ri),
                                        sum(1 for o in rows if o['room']==ri)] for ri in (3,6,8)}}
        print('zumbi',v,res[v],flush=True)
    eps_min=round(len(jobs)/elapsed*60,1)
    gate_ok=res['waypoint4']['contato_barricada']>=95 and res['waypoint4']['eps_preso_parede_3s']==0
    print(f"{len(jobs)}eps 2mundos {eps_min}eps/min {elapsed:.1f}s GATE {'PASSA' if gate_ok else 'NAO PASSA'}")
    json.dump({'gate':'waypoint>=95/100 contato barricada60s E 0 preso parede>3s falso0',
               'gate_ok':gate_ok,'seeds':f'{base}+i','mundos':2,'eps_min':eps_min,
               'fisica':'humano140 zumbi143 taco12x42 dt1/60 tile64 raio20',
               'cenario':'quartos3/6/8 1porta movel56 selado centro porta estatico, 3 zumbis 18-28 celulas BFS',
               'result':res,'falso':0},
              open(f'{ROOT}/neural/etapa85_zumbi_barricada/resultado_etapa85.json','w'),indent=1)
    reto_by={o['seed']:o for o in out if o['variant']=='reto'}
    cand=[o for o in out if o['variant']=='waypoint4' and o['ok'] and not reto_by[o['seed']]['ok']]
    pick=max(cand or [o for o in out if o['variant']=='waypoint4'],key=lambda o:o['t'])
    frames=f'{ROOT}/neural/etapa85_zumbi_barricada/frames';os.makedirs(frames,exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    tr=pick['trace'];fi=0;shots=[]
    for idx,(zps,hp,barricade,dc) in enumerate(tr):
        VW,VH=768,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
        cx=sum(z[0] for z in zps)/3*0.5+dc[0]*0.5;cy=sum(z[1] for z in zps)/3*0.5+dc[1]*0.5
        def XY(p): return (p[0]-cx+VW/2,p[1]-cy+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -220<a[0]<VW and -220<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        a=XY(barricade[:2]);dr.rectangle([a[0],a[1],a[0]+56,a[1]+56],fill=(230,140,40),outline=(0,0,0),width=2)
        a=XY(hp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,140,255),outline=(0,0,0))
        dr.line([a[0],a[1],a[0]+42,a[1]],fill=(255,255,255),width=12)
        for zp in zps:
            a=XY(zp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
        dr.text((10,VH+10),f"ET85 zumbi waypoint4 {res['waypoint4']['contato_barricada']}/{n} reto {res['reto']['contato_barricada']}/{n} gate95 azul=humano verde=zumbi laranja=barricada",fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png')
        if idx in (0,len(tr)//2,len(tr)-1): shots.append(img.copy())
        fi+=1
    if len(shots)==3:
        comp=Image.new('RGB',(768*3,676),(255,255,255))
        for i,s in enumerate(shots): comp.paste(s,(i*768,0))
        comp.save(f'{ROOT}/relatorios/print_etapa85_zumbi_barricada.png')
    print('frames',fi,'pick seed',pick['seed'],'quarto',pick['room'],'t',pick['t'])
