#!/usr/bin/env python3
# ET84 ABRIGO FISICO 1 PORTA quarto real (consenso mesa 21:11 Z>A>F, pos-ET83 abrigo;
# ordem Joao 19:40 fila2). Gate ANTES: novo >=60/100 selar em 60s, falso0.
# Selar = centro do movel a <=22px do centro do vao da porta (encostar na borda nao conta).
# Fisica JSON2018: humano140, dt1/60, tile64, raio20, mapa real Two Houses 35x57,
# movel real (debris dentro do quarto) deslizante sem rotacao (declarado; rotacao cama=et75-79).
# base=ir ao movel e empurrar reto p/ porta. novo=posicionar atras alinhado ao eixo
# movel->centro da porta antes de empurrar + realinhar se desviar >18px do eixo.
import json,random,collections,math,os,time
from concurrent.futures import ProcessPoolExecutor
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
def debris_in_room(ri):
    cells=set(rooms[ri]);out=[]
    for b in debris:
        cx,cy=int((b['x']+b['w']/2)//T),int((b['y']+b['h']/2)//T)
        if (cx,cy) in cells and b['w']>=40 and b['h']>=40: out.append(b)
    return out
one_door=[i for i in rooms_sorted[1:] if 6<=len(rooms[i])<=60 and len(room_doors[i])==1 and debris_in_room(i)]
def rect_hits_wall(rx,ry,rw,rh):
    for gx in range(int(rx//T),int((rx+rw)//T)+1):
        for gy in range(int(ry//T),int((ry+rh)//T)+1):
            if (gx,gy) in blocked:
                if rx<gx*T+T and rx+rw>gx*T and ry<gy*T+T and ry+rh>gy*T: return True
    return False
def collide(pos,mov,others):
    x,y=pos;r=20;cx,cy=int(x//T),int(y//T);rects=[]
    for gx in range(cx-1,cx+2):
        for gy in range(cy-1,cy+2):
            if (gx,gy) in blocked: rects.append((gx*T,gy*T,T,T))
    rects.append(mov);rects+=others
    for (rx,ry,rw,rh) in rects:
        nx=max(rx,min(x,rx+rw));ny=max(ry,min(y,ry+rh))
        if (x-nx)**2+(y-ny)**2<r*r: return True
    return False
def run_ep(seed,arm,trace=False):
    r=random.Random(seed)
    ri=r.choice(one_door);door=room_doors[ri][0]
    dc=(door[0]*T+32,door[1]*T+32)
    mov0=r.choice(debris_in_room(ri))
    mov=[float(mov0['x']),float(mov0['y']),float(mov0['w']),float(mov0['h'])]
    others=[(b['x'],b['y'],b['w'],b['h']) for b in debris if b is not mov0]
    cells=[c for c in rooms[ri] if not collide([c[0]*T+32.0,c[1]*T+32.0],tuple(mov),others)]
    hc=r.choice(cells);pos=[hc[0]*T+32.0,hc[1]*T+32.0]
    frames=[];falso=0;stuck=0;last=None;cache={}
    for step in range(3600):
        mc=(mov[0]+mov[2]/2,mov[1]+mov[3]/2)
        dist=math.hypot(mc[0]-dc[0],mc[1]-dc[1])
        if dist<=22: return dict(ok=1,t=step/60,dist=dist,falso=falso,room=ri,frames=frames,door=door)
        # eixo movel->porta
        ax,ay=dc[0]-mc[0],dc[1]-mc[1];L=math.hypot(ax,ay) or 1;ax,ay=ax/L,ay/L
        # desvio lateral do centro do movel vs linha porta (0 por construcao); desvio do humano
        behind=(mc[0]-ax*(max(mov[2],mov[3])/2+24),mc[1]-ay*(max(mov[2],mov[3])/2+24))
        if arm=='novo':
            # se humano nao esta atras alinhado, ir p/ behind (contornando: alvo lateral se perto do movel)
            rel=(pos[0]-mc[0],pos[1]-mc[1]);along=rel[0]*ax+rel[1]*ay;lat=abs(rel[0]*-ay+rel[1]*ax)
            target=behind if (along>-10 or lat>18) else dc
        else:
            target=dc if math.hypot(pos[0]-mc[0],pos[1]-mc[1])<max(mov[2],mov[3])/2+30 else mc
        # navegacao BFS ate o alvo (replan 0,5s, cache; exceto empurrando p/ porta)
        if target!=dc:
            tc=(int(target[0]//T),int(target[1]//T));pc=(int(pos[0]//T),int(pos[1]//T))
            if tc not in blocked and pc!=tc:
                key=(tc,step//30)
                if cache.get('key')!=key:
                    movcells={(gx,gy) for gx in range(int(mov[0]//T),int((mov[0]+mov[2])//T)+1)
                              for gy in range(int(mov[1]//T),int((mov[1]+mov[3])//T)+1)}
                    distg={tc:0};q=collections.deque([tc])
                    while q:
                        c=q.popleft()
                        for ddx,ddy in ((1,0),(-1,0),(0,1),(0,-1)):
                            n=(c[0]+ddx,c[1]+ddy)
                            if n in blocked or n in distg or n in movcells or not(0<=n[0]<W and 0<=n[1]<H): continue
                            if abs(n[0]-tc[0])+abs(n[1]-tc[1])>22: continue
                            distg[n]=distg[c]+1;q.append(n)
                    cache['key']=key;cache['dist']=distg
                distg=cache['dist']
                if pc in distg:
                    nb=min(((pc[0]+ddx,pc[1]+ddy) for ddx,ddy in ((1,0),(-1,0),(0,1),(0,-1))),
                           key=lambda n:distg.get(n,10**9))
                    if distg.get(nb,10**9)<distg[pc]: target=(nb[0]*T+32,nb[1]*T+32)
        dx,dy=target[0]-pos[0],target[1]-pos[1];dl=math.hypot(dx,dy) or 1
        sx,sy=dx/dl*140/60,dy/dl*140/60
        # tentar mover humano; se colide com movel, empurrar movel
        cand=[pos[0]+sx,pos[1]+sy]
        contact=math.hypot(pos[0]-mc[0],pos[1]-mc[1])<max(mov[2],mov[3])/2+26
        if contact and target==dc:
            nm=[mov[0]+sx,mov[1]+sy,mov[2],mov[3]]
            hit_other=any(nm[0]<o[0]+o[2] and nm[0]+nm[2]>o[0] and nm[1]<o[1]+o[3] and nm[1]+nm[3]>o[1] for o in others if abs(o[0]-nm[0])<300 and abs(o[1]-nm[1])<300)
            if not rect_hits_wall(*nm) and not hit_other: mov=nm
            else:
                for (px,py) in ((sx,0),(0,sy)):
                    nm=[mov[0]+px,mov[1]+py,mov[2],mov[3]]
                    if not rect_hits_wall(*nm): mov=nm;break
            if not collide(cand,tuple(mov),others): pos=cand
        elif not collide(cand,tuple(mov),others):
            pos=cand
        else:
            # empurrao: movel desliza na direcao do passo se livre de parede/outros
            nm=[mov[0]+sx,mov[1]+sy,mov[2],mov[3]]
            hit_other=any(nm[0]<o[0]+o[2] and nm[0]+nm[2]>o[0] and nm[1]<o[1]+o[3] and nm[1]+nm[3]>o[1] for o in others if abs(o[0]-nm[0])<300 and abs(o[1]-nm[1])<300)
            if not rect_hits_wall(*nm) and not hit_other:
                mov=nm;pos=cand if not collide(cand,tuple(mov),others) else pos
            else:
                # deslize por eixo
                for (px,py) in ((sx,0),(0,sy)):
                    nm=[mov[0]+px,mov[1]+py,mov[2],mov[3]]
                    if not rect_hits_wall(*nm):
                        mov=nm;break
                cand2=[pos[0]+sx,pos[1]]
                if not collide(cand2,tuple(mov),others): pos=cand2
                else:
                    cand2=[pos[0],pos[1]+sy]
                    if not collide(cand2,tuple(mov),others): pos=cand2
        if (int(pos[0]//T),int(pos[1]//T)) in blocked: falso+=1
        if trace and step%6==0: frames.append((pos[:],mov[:]))
    mc=(mov[0]+mov[2]/2,mov[1]+mov[3]/2)
    return dict(ok=0,t=60,dist=math.hypot(mc[0]-dc[0],mc[1]-dc[1]),falso=falso,room=ri,frames=frames,door=door)
def job(a):
    seed,arm=a;res=run_ep(seed,arm);res.pop('frames');return arm,res
if __name__=='__main__':
    print('quartos 1 porta c/ movel:',[(i,len(rooms[i]),room_doors[i],len(debris_in_room(i))) for i in one_door])
    seeds=[107860000+i for i in range(100)]
    t0=time.time();out={'base':[],'novo':[]}
    with ProcessPoolExecutor(max_workers=2) as ex:
        for arm,res in ex.map(job,[(s,a) for a in ('base','novo') for s in seeds]):
            out[arm].append(res)
    el=time.time()-t0
    summ={}
    for arm in out:
        ok=sum(x['ok'] for x in out[arm]);ts=sorted(x['t'] for x in out[arm] if x['ok'])
        summ[arm]=dict(ok=ok,med_t=ts[len(ts)//2] if ts else None,falso=sum(x['falso'] for x in out[arm]),
                       med_dist=sorted(x['dist'] for x in out[arm])[50])
    print(json.dumps(summ,indent=1));print(f'200eps 2mundos {200/el*60:.1f}eps/min {el:.1f}s')
    json.dump(dict(summ=summ,eps_min=200/el*60,seeds='107860000+i n100x2'),open(os.path.join(os.path.dirname(__file__),'resultado_etapa84.json'),'w'),indent=1)
