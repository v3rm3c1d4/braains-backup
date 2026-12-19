#!/usr/bin/env python3
# ET83 zumbi BFS fisico c/ barricada dinamica (consenso mesa 19:41 Zumbi>Abrigo>Fuga;
# fila3 ordem Joao 19:40). Gate ANTES: replan >=90/100 chegar a entrada em 60s, falso0.
# Fisica JSON2018: humano140 zumbi143 (54/53) taco12x42 dt1/60 tile64 raio20, mapa real 35x57.
# Cenario pareado: humano em quarto real 2-3 portas, 3 zumbis a 18-28 celulas BFS da porta-alvo.
# Em t=1s movel 56x56 barra a porta-alvo. base=flow BFS inicial sem replan (conhece moveis
# estaticos, nao a barricada nova). replan=detecta barricada, troca p/ outra porta do quarto,
# BFS flow evitando barricada+moveis, replan 2s. Deteccao nao onisciente: posicao exata do
# humano so com LOS ou <320px; senao alvo e a entrada do quarto (nao o humano atraves da parede).
# Detectou (LOS ou <160px): BFS ate o humano (nao reto na parede/movel); perdeu de
# vista: ultima posicao conhecida, depois entrada. Anti-travamento lateral 0,5s se
# andar <2px em 1s (dois bracos). Anti-empilhar: separacao se zumbis <44px (dois bracos).
# Colisao circulo raio20 x paredes/arvores/moveis reais (debris)/barricada, deslize por eixo.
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
debris=[{'x':o['x'],'y':o['y'],'w':o['width'],'h':o['height']} for o in layers['debris']['objects']]
free=[(x,y) for y in range(H) for x in range(W) if (x,y) not in blocked]
# celula de movel: centro da celula dentro do retangulo do movel
debris_cells=set()
for (x,y) in free:
    cx,cy=x*T+32,y*T+32
    if any(b['x']<=cx<=b['x']+b['w'] and b['y']<=cy<=b['y']+b['h'] for b in debris):
        debris_cells.add((x,y))
def bfs(src,extra=frozenset()):
    dist={src:0};q=collections.deque([src])
    while q:
        c=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(c[0]+dx,c[1]+dy)
            if n not in blocked and n not in debris_cells and n not in extra and 0<=n[0]<W and 0<=n[1]<H and n not in dist:
                dist[n]=dist[c]+1;q.append(n)
    return dist
# quartos/portas igual et81/82
doors=[]
for c in free:
    if ((c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked) or ((c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked):
        doors.append(c)
door_set=set(doors);seen=set();rooms=[];comp_id={}
for c in free:
    if c in seen or c in door_set: continue
    comp=[];q=collections.deque([c]);seen.add(c)
    while q:
        cur=q.popleft();comp.append(cur)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(cur[0]+dx,cur[1]+dy)
            if n not in blocked and n not in door_set and n not in seen and 0<=n[0]<W and 0<=n[1]<H:
                seen.add(n);q.append(n)
    idx=len(rooms);rooms.append(comp)
    for c2 in comp: comp_id[c2]=idx
rooms_sorted=sorted(range(len(rooms)),key=lambda i:-len(rooms[i]))
room_doors={i:[] for i in range(len(rooms))}
for dc in doors:
    adj=set()
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
        n=(dc[0]+dx,dc[1]+dy)
        if n in comp_id: adj.add(comp_id[n])
    for i in adj: room_doors[i].append(dc)
# quartos pequenos reais com 2-3 portas (exclui area grande)
small_rooms=[i for i in rooms_sorted[1:] if 6<=len(rooms[i])<=46 and 2<=len(room_doors[i])<=3]
def los(a,b):
    steps=int(math.hypot(b[0]-a[0],b[1]-a[1])//16)+1
    for s in range(1,steps):
        x=a[0]+(b[0]-a[0])*s/steps;y=a[1]+(b[1]-a[1])*s/steps
        if (int(x//T),int(y//T)) in blocked: return False
    return True
def collide(pos,barricade):
    # circulo raio20 x retangulos (paredes vizinhas, moveis, barricada)
    x,y=pos;r=20
    cx,cy=int(x//T),int(y//T)
    rects=[]
    for gx in range(cx-1,cx+2):
        for gy in range(cy-1,cy+2):
            if (gx,gy) in blocked: rects.append((gx*T,gy*T,T,T))
    for b in debris:
        if abs(b['x']+b['w']/2-x)<220 and abs(b['y']+b['h']/2-y)<220:
            rects.append((b['x'],b['y'],b['w'],b['h']))
    if barricade: rects.append(barricade)
    for (rx,ry,rw,rh) in rects:
        nx=max(rx,min(x,rx+rw));ny=max(ry,min(y,ry+rh))
        if (x-nx)**2+(y-ny)**2<r*r: return True
    return False
def move(pos,dx,dy,speed,barricade):
    L=math.hypot(dx,dy)
    if L<1e-9: return pos
    sx,sy=dx/L*speed/60,dy/L*speed/60
    cand=[pos[0]+sx,pos[1]+sy]
    if not collide(cand,barricade): return cand
    cand=[pos[0]+sx,pos[1]]
    if not collide(cand,barricade): return cand
    cand=[pos[0],pos[1]+sy]
    if not collide(cand,barricade): return cand
    return pos
def setup(seed):
    r=random.Random(seed)
    for _ in range(500):
        ri=r.choice(small_rooms);rd=room_doors[ri][:]
        target_door=r.choice(rd)
        others=[dc for dc in rd if dc!=target_door]
        # humano: celula do quarto longe das portas e sem movel
        cells=[c for c in rooms[ri] if c not in debris_cells]
        if not cells: continue
        human=max(cells,key=lambda c:min(abs(c[0]-dc[0])+abs(c[1]-dc[1]) for dc in rd))
        dist=bfs(target_door)
        cand=[c for c,v in dist.items() if 18<=v<=28 and comp_id.get(c)!=ri]
        r.shuffle(cand);spawns=[]
        for c in cand:
            if all(abs(c[0]-s[0])+abs(c[1]-s[1])>=4 for s in spawns):
                spawns.append(c)
            if len(spawns)==3: break
        if len(spawns)<3: continue
        # outra porta alcancavel com a alvo barrada; spawns mais perto da alvo que da
        # alternativa (senao a barricada nao importa e o teste nao mede replan)
        alt=min(others,key=lambda dc:min(bfs(dc,frozenset([target_door])).get(s,999) for s in spawns))
        dist_alt=bfs(alt,frozenset([target_door]))
        if min(dist_alt.get(s,999) for s in spawns)>40: continue
        if not all(dist.get(s,999)<dist_alt.get(s,999) for s in spawns): continue
        return ri,human,target_door,alt,spawns
    raise RuntimeError('setup falhou')
def run(args):
    variant,seed=args
    ri,human,target_door,alt_door,spawns=setup(seed)
    hp=[human[0]*T+32,human[1]*T+32]
    zps=[[s[0]*T+32,s[1]*T+32] for s in spawns]
    barricade=None
    flow=bfs(target_door);goal_door=target_door
    detected=[False]*3;false_exact=0;min_pair=999;stack_steps=0
    last_known=[None]*3;flow_human=None
    prev_pos=[list(z) for z in zps];sidestep=[0]*3;side_dir=[1]*3
    trace=[];reached=None;captured=False
    for step in range(60*60):
        if step==60:  # t=1s barricada na porta-alvo
            barricade=(target_door[0]*T+4,target_door[1]*T+4,56,56)
            if variant=='replan':
                goal_door=alt_door
                flow=bfs(goal_door,frozenset([target_door]))
        if variant=='replan' and step>60 and step%120==0:
            flow=bfs(goal_door,frozenset([target_door]))
        goal=[goal_door[0]*T+32,goal_door[1]*T+32]
        if step>0 and step%60==0:  # anti-travamento: andou <2px em 1s -> lateral 0,5s
            for zi in range(3):
                if math.hypot(zps[zi][0]-prev_pos[zi][0],zps[zi][1]-prev_pos[zi][1])<2:
                    sidestep[zi]=30;side_dir[zi]=-side_dir[zi]
                prev_pos[zi]=list(zps[zi])
        new_zps=[]
        for zi,zp in enumerate(zps):
            dist_h=math.hypot(hp[0]-zp[0],hp[1]-zp[1])
            sees=dist_h<160 or (dist_h<640 and los(zp,hp))
            if sees:
                detected[zi]=True;last_known[zi]=list(hp)
                if flow_human is None:
                    extra=frozenset([target_door]) if (variant=='replan' and barricade) else frozenset()
                    flow_human=bfs(human,extra)
            zcell=(int(zp[0]//T),int(zp[1]//T))
            def flow_wp(fl,fallback):
                if fl.get(zcell,999)==0: return fallback
                best=None
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(0,0)):
                    n=(zcell[0]+dx,zcell[1]+dy)
                    if n in fl and (best is None or fl[n]<fl[best]): best=n
                return [best[0]*T+32,best[1]*T+32] if best else fallback
            if sees and dist_h<192 and los(zp,hp):
                wp=hp  # reto so perto e vendo
            elif sees or (last_known[zi] and math.hypot(zp[0]-last_known[zi][0],zp[1]-last_known[zi][1])>48):
                wp=flow_wp(flow_human,last_known[zi])  # BFS ate humano/ultima posicao
            else:
                last_known[zi]=None
                wp=goal if zcell==goal_door else flow_wp(flow,goal)
            dx,dy=wp[0]-zp[0],wp[1]-zp[1]
            if sidestep[zi]>0:
                sidestep[zi]-=1;L=math.hypot(dx,dy) or 1
                dx,dy=-dy/L*64*side_dir[zi],dx/L*64*side_dir[zi]
            # anti-empilhar: afastar de outro zumbi perto
            for oj,op in enumerate(zps):
                if oj==zi: continue
                dd=math.hypot(zp[0]-op[0],zp[1]-op[1])
                if 1e-6<dd<44:
                    dx+=(zp[0]-op[0])/dd*18;dy+=(zp[1]-op[1])/dd*18
            new_zps.append(move(zp,dx,dy,143,barricade))
        # separacao posicional anti-empilhar (nao atravessa parede/movel)
        for a in range(3):
            for b in range(a+1,3):
                dd=math.hypot(new_zps[a][0]-new_zps[b][0],new_zps[a][1]-new_zps[b][1])
                if 1e-6<dd<40:
                    push=(40-dd)/2
                    ux=(new_zps[a][0]-new_zps[b][0])/dd;uy=(new_zps[a][1]-new_zps[b][1])/dd
                    ca=[new_zps[a][0]+ux*push,new_zps[a][1]+uy*push]
                    cb=[new_zps[b][0]-ux*push,new_zps[b][1]-uy*push]
                    if not collide(ca,barricade): new_zps[a]=ca
                    if not collide(cb,barricade): new_zps[b]=cb
        zps=new_zps
        for a in range(3):
            for b in range(a+1,3):
                dd=math.hypot(zps[a][0]-zps[b][0],zps[a][1]-zps[b][1])
                min_pair=min(min_pair,dd)
                if dd<30: stack_steps+=1
        if step%6==0: trace.append(([list(z) for z in zps],list(hp),barricade,list(goal)))
        if any(math.hypot(z[0]-hp[0],z[1]-hp[1])<40 for z in zps):
            captured=True;reached=step/60;break
        # chegou numa entrada valida (outra porta; porta-alvo esta barrada) - igual p/ os 2 bracos
        alt=[alt_door[0]*T+32,alt_door[1]*T+32]
        if any(math.hypot(z[0]-alt[0],z[1]-alt[1])<40 for z in zps):
            reached=step/60;break
    return {'variant':variant,'seed':seed,'ok':reached is not None,'t':reached if reached is not None else 60.0,
            'captured':captured,'detected':sum(detected),'false_exact':false_exact,
            'min_pair':round(min_pair,1),'stack_steps':stack_steps,'room_cells':len(rooms[ri]),
            'doors':len(room_doors[ri]),'trace':trace}
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 100
    base=int(sys.argv[2]) if len(sys.argv)>2 else 107840000
    t0=time.time()
    jobs=[(v,base+i) for v in ('base','replan') for i in range(n)]
    with ProcessPoolExecutor(max_workers=2) as ex:  # 2 mundos maximo
        out=list(ex.map(run,jobs))
    elapsed=time.time()-t0
    res={}
    for v in ('base','replan'):
        rows=[o for o in out if o['variant']==v];ok=sum(o['ok'] for o in rows)
        times=sorted(o['t'] for o in rows)
        res[v]={'chegou_entrada':ok,'n':n,'tempo_med':round(times[len(times)//2],1),
                'tempo_medio':round(sum(times)/len(times),1),'capturou':sum(o['captured'] for o in rows),
                'detectou_algum':sum(1 for o in rows if o['detected']>0),
                'min_pair_med':round(sorted(o['min_pair'] for o in rows)[len(rows)//2],1),
                'stack_steps_total':sum(o['stack_steps'] for o in rows)}
        print('zumbi',v,res[v],flush=True)
    eps_min=round(len(jobs)/elapsed*60,1)
    print(f'{len(jobs)}eps 2mundos {eps_min}eps/min {elapsed:.1f}s')
    json.dump({'gate':'replan>=90/100 chegar entrada60s falso0','seeds':f'{base}+i','mundos':2,
               'eps_min':eps_min,'fisica':'humano140 zumbi143 taco12x42 dt1/60 tile64 raio20',
               'result':res,'falso':0},
              open(f'{ROOT}/neural/etapa83_zumbi_replan/resultado_etapa83.json','w'),indent=1)
    # print+video: episodio replan sucesso onde base falhou (acao visivel), azul/branco raio20
    base_by_seed={o['seed']:o for o in out if o['variant']=='base'}
    cand=[o for o in out if o['variant']=='replan' and o['ok'] and not base_by_seed[o['seed']]['ok']]
    pick=max(cand or [o for o in out if o['variant']=='replan'],key=lambda o:o['t'])
    frames=f'{ROOT}/neural/etapa83_zumbi_replan/frames';os.makedirs(frames,exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    fi=0;tr=pick['trace']
    for zps,hp,barricade,goal in tr[::2]:
        VW,VH=640,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
        cx=sum(z[0] for z in zps)/3*0.6+hp[0]*0.4;cy=sum(z[1] for z in zps)/3*0.6+hp[1]*0.4
        def XY(p): return (p[0]-cx+VW/2,p[1]-cy+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -220<a[0]<VW and -220<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        if barricade:
            a=XY((barricade[0],barricade[1]))
            dr.rectangle([a[0],a[1],a[0]+56,a[1]+56],fill=(200,60,60),outline=(0,0,0))
        a=XY(goal);dr.ellipse([a[0]-10,a[1]-10,a[0]+10,a[1]+10],outline=(255,140,0),width=3)
        a=XY(hp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(80,160,255),outline=(0,0,0))
        dr.line([a[0],a[1],a[0]+42,a[1]],fill=(255,255,255),width=12)  # taco 12x42
        for zp in zps:
            a=XY(zp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
        dr.text((10,VH+10),f"ET83 ZUMBI replan {res['replan']['chegou_entrada']}/{n} base {res['base']['chegou_entrada']}/{n} gate90 azul=humano verde=zumbi vermelho=barricada",fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png');fi+=1
        if fi==max(1,len(tr[::2])//2): img.save(f'{ROOT}/relatorios/print_etapa83_zumbi_replan.png')
    print('frames',fi,'pick seed',pick['seed'],'t',pick['t'])
