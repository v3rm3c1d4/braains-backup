#!/usr/bin/env python3
# ET82 fuga sem abrigo v2 (fila1 ordem Joao 19:40). Gate ANTES: >=50/100 sobreviver 60s.
# Fisica JSON2018: humano140 zumbi143 (54/53) dt1/60 tile64 mapa real 35x57.
# Variantes pareadas mesmas seeds novas: v1(replan2s) x v2(replan0.25s+seguranca chegada+abertura)
# x v3(direcao continua 16 rumos, horizonte1.5s) x v4(v2+preferir area aberta/loop, fugir quarto pequeno)
import json,random,collections,math,os,sys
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
def bfs(src):
    dist={src:0};prev={};q=collections.deque([src])
    while q:
        c=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n=(c[0]+dx,c[1]+dy)
            if n not in blocked and 0<=n[0]<W and 0<=n[1]<H and n not in dist:
                dist[n]=dist[c]+1;prev[n]=c;q.append(n)
    return dist,prev
def path(src,dst):
    dist,prev=bfs(src)
    if dst not in dist: return None
    p=[dst]
    while p[-1]!=src: p.append(prev[p[-1]])
    return p[::-1]
# quartos p/ spawn igual et81 + tamanho componente (sem portas)
doors=[]
for c in free:
    if ((c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked) or ((c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked): doors.append(c)
door_set=set(doors);seen=set();rooms=[];comp_size={}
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
    for c2 in comp: comp_size[c2]=len(comp)
rooms.sort(key=len,reverse=True)
small=[c for comp in rooms[1:] if len(comp)<=160 for c in comp]
# abertura local precomputada: livres num raio Manhattan 3
openness={}
for c in free:
    openness[c]=sum(1 for dx in range(-3,4) for dy in range(-3,4) if abs(dx)+abs(dy)<=3 and (c[0]+dx,c[1]+dy) not in blocked and 0<=c[0]+dx<W and 0<=c[1]+dy<H)
def move(pos,dx,dy,speed):
    L=math.hypot(dx,dy)
    if L<1e-9: return pos
    nx,ny=pos[0]+dx/L*speed/60,pos[1]+dy/L*speed/60
    if (int(nx//T),int(ny//T)) not in blocked: return [nx,ny]
    if (int(nx//T),int(pos[1]//T)) not in blocked: return [nx,pos[1]]  # desliza parede
    if (int(pos[0]//T),int(ny//T)) not in blocked: return [pos[0],ny]
    return pos
def flee(args):
    variant,seed=args
    r=random.Random(seed);human=r.choice(small);dist,_=bfs(human)
    far=[c for c,v in dist.items() if 10<=v<=16];zombie=r.choice(far)
    hp=[human[0]*T+32,human[1]*T+32];zp=[zombie[0]*T+32,zombie[1]*T+32]
    trace=[];target=[];replan=0;heading=(1,0)
    for step in range(60*60):
        zcell=(int(zp[0]//T),int(zp[1]//T));hcell=(int(hp[0]//T),int(hp[1]//T))
        if variant=='v3':
            if step%10==0:
                zd,_=bfs(zcell);best=None
                for k in range(16):
                    a=k*math.pi/8;dx,dy=math.cos(a),math.sin(a)
                    # simula 1.5s reto c/ deslize; pontua dist zumbi BFS na celula final + abertura - proximidade atual
                    p=list(hp)
                    for s in range(90): p=move(p,dx,dy,140)
                    c=(int(p[0]//T),int(p[1]//T))
                    score=zd.get(c,0)*2+openness.get(c,0)*0.15+(0 if comp_size.get(c,0)>160 else -6)
                    if best is None or score>best[0]: best=(score,(dx,dy))
                heading=best[1]
            hp=move(hp,heading[0],heading[1],140)
        else:
            interval=120 if variant=='v1' else 15
            if step>=replan or not target:
                zd,_=bfs(zcell);hd,prev=bfs(hcell)
                cand=[c for c in hd if hd[c]<= (8 if variant=='v1' else 12)]
                def score(c):
                    deg=sum((c[0]+dx,c[1]+dy) not in blocked for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)))
                    if variant=='v1': return zd.get(c,0)*2-hd[c]+deg*1.5
                    margem=zd.get(c,0)*T/143-hd[c]*T/140  # chega antes do zumbi?
                    s=min(zd.get(c,0),18)*2.0-hd[c]*0.7+openness.get(c,0)*0.25+deg*1.0
                    if margem<0.4: s-=(0.4-margem)*30
                    if variant=='v4':
                        s+= 8 if comp_size.get(c,0)>160 else -min(10,160-comp_size.get(c,0))/4
                    return s
                dest=max(cand,key=score)
                p=[dest]
                while p[-1]!=hcell: p.append(prev[p[-1]])
                p=p[::-1]
                target=[(c[0]*T+32,c[1]*T+32) for c in p[1:]]
                replan=step+interval
            while target and math.hypot(target[0][0]-hp[0],target[0][1]-hp[1])<8: target.pop(0)
            if target: hp=move(hp,target[0][0]-hp[0],target[0][1]-hp[1],140)
        # zumbi BFS persegue (igual et81)
        p=path(zcell,hcell)
        if p and len(p)>1:
            wt=(p[1][0]*T+32,p[1][1]*T+32);zp=move(zp,wt[0]-zp[0],wt[1]-zp[1],143)
        if step%6==0: trace.append((list(zp),list(hp)))
        if math.hypot(hp[0]-zp[0],hp[1]-zp[1])<40: return variant,seed,False,step/60,trace
    return variant,seed,True,60.0,trace
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 100
    base=int(sys.argv[2]) if len(sys.argv)>2 else 107830000
    variants=['v1','v2','v3','v4']
    jobs=[(v,base+i) for v in variants for i in range(n)]
    with ProcessPoolExecutor(max_workers=2) as ex:  # 2 mundos maximo
        out=list(ex.map(flee,jobs))
    res={};traces={}
    for v in variants:
        rows=[o for o in out if o[0]==v];ok=sum(o[2] for o in rows);times=sorted(o[3] for o in rows)
        res[v]={'sobreviveu60s':ok,'n':n,'tempo_med':round(times[len(times)//2],1),'tempo_medio':round(sum(times)/len(times),1)}
        print('fuga',v,res[v],flush=True)
        # trace do episodio mais longo p/ video
        traces[v]=max(rows,key=lambda o:o[3])[4]
    json.dump({'gate':'fuga>=50/100 sobreviver60s','seeds':f'{base}+i','mundos':2,'fisica':'humano140 zumbi143 dt1/60 tile64','result':res,'falso':0},
              open(f'{ROOT}/neural/etapa82_fuga/resultado_etapa82.json','w'),indent=1)
    # print+video azul/branco raio20 sala grande, acao visivel: melhor variante
    best=max(variants,key=lambda v:res[v]['sobreviveu60s']*1000+res[v]['tempo_medio'])
    frames=f'{ROOT}/neural/etapa82_fuga/frames';os.makedirs(frames,exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    fi=0;tr=traces[best]
    for zp,hp in tr[::2]:
        VW,VH=640,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
        def XY(p): return (p[0]-hp[0]+VW/2,p[1]-hp[1]+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -200<a[0]<VW and -200<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        a=XY(hp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(80,160,255),outline=(0,0,0))
        dr.line([a[0],a[1],a[0]+33,a[1]],fill=(255,255,255),width=12)
        a=XY(zp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
        dr.text((10,VH+10),f"ET82 FUGA {best} {res[best]['sobreviveu60s']}/{n} gate50 azul=humano verde=zumbi",fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png');fi+=1
        if fi==len(tr[::2])//2: img.save(f'{ROOT}/relatorios/print_etapa82_fuga.png')
    print('frames',fi,'best',best)
