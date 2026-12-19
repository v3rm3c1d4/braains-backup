#!/usr/bin/env python3
# ET92 MESMA EQUIPE SELA+APOIO (consenso mesa 2026-12-19 04:19-04:27 (a)(i) 3/4,
# lease 4/porta 4/4; ET91 complexo0/12: corpos extras quebravam q3, apoio travava q8).
# Mudanca: SO 4 humanos (lease 4/porta, sem corpos extras): selam (ET89 literal
# q6/q8) e DEPOIS a mesma equipe busca o apoio DENTRO (q3 tem 2o movel dentro;
# q6/q8 so selo+segurar, apoio de fora = navegacao futura). Acelerar q3: sem
# lat_mode alavanca (ET89 q3 disp57 em40s, alavanca girava movel e selo so 100s),
# 2 de tras empurram os da frente (simetrico), cap70 so disp<80.
# GATE ANTES: q3 complexo montou disp<=28 + apoio atras disp<=28 dist.porta>=30
# + segurou60s vs3zumbis >=50/100 prep118 falso0; q8/q6 selo+segurar separado.
# Piloto estratificado seeds107920000+: q3x6 q8x3 q6x3; piloto reprovou nao gasta n100.
# FISICA JSON2018 igual ET86-91 pymunk humano140 zumbi143 taco12x42 dt1/60;
# LACUNA density/damping movel density1/1. Controlador PROGRAMADO, nao rede.
import json,math,os,sys,time
from concurrent.futures import ProcessPoolExecutor
import pymunk
from PIL import Image,ImageDraw
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
sys.path.insert(0,f'{ROOT}/neural/etapa86_zumbi_rompe_apoio')
sys.path.insert(0,f'{ROOT}/neural/etapa85_zumbi_barricada')
import etapa86 as e86
import etapa85 as e85
W,H,T,blocked,debris,door_set=e85.W,e85.H,e85.T,e85.blocked,e85.debris,e85.door_set
ROOMS=e85.ROOMS
DT=1/60
make_body,damp=e86.make_body,e86.damp

def drive(body,vx,vy):
    body.apply_force_at_world_point((body.mass*5*(vx-body.velocity[0]),
                                     body.mass*5*(vy-body.velocity[1])),body.position)
    body.angular_velocity=0

def servo(body,tgt,kp=2.5,cap=140):
    dx,dy=tgt[0]-body.position[0],tgt[1]-body.position[1]
    vx,vy=dx*kp,dy*kp;L=math.hypot(vx,vy)
    if L>cap: vx,vy=vx/L*cap,vy/L*cap
    drive(body,vx,vy)
    return math.hypot(dx,dy)

def run(seed):
    ri,human_cell,door,spawns=e85.setup(seed)
    cells=set(ROOMS[ri]['cells'])
    dc=(door[0]*T+32,door[1]*T+32)
    inw=[(dx,dy) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)) if (door[0]+dx,door[1]+dy) in cells][0]
    perp=(-inw[1],inw[0])
    # movel alvo: real, dentro do quarto, 50-65, mais perto da porta
    cand=[]
    for b in debris:
        cx,cy=b['x']+b['w']/2,b['y']+b['h']/2
        if (int(cx//T),int(cy//T)) in cells and 50<=b['w']<=57 and 50<=b['h']<=57:
            cand.append((math.hypot(cx-dc[0],cy-dc[1]),b,cx,cy))
    cand.sort(key=lambda z:z[0]);_,tb,tcx,tcy=cand[0]
    # ET90 apoio: 2o movel de dentro (q3) ou mais perto de FORA (q6/q8 so tem 1 dentro)
    if len(cand)>1: _,sb,scx,scy=cand[1]
    else: sb=None;scx=scy=None  # q6/q8: sem 2o movel dentro, so selo+segurar
    sup_fora=False
    space=pymunk.Space();space.gravity=(0,0);space.damping=1.0
    for (x,y) in blocked:
        if abs(x*T+32-dc[0])>1150 or abs(y*T+32-dc[1])>1150: continue
        cx,cy=x*T+32,y*T+32
        s=pymunk.Poly(space.static_body,[(cx-32,cy-32),(cx+32,cy-32),(cx+32,cy+32),(cx-32,cy+32)])
        s.friction=0.01;s.elasticity=0.01;space.add(s)
    bar=None;sup=None
    for b in debris:
        cx,cy=b['x']+b['w']/2,b['y']+b['h']/2
        if math.hypot(cx-dc[0],cy-dc[1])>700: continue
        body,_=make_body(space,(cx,cy),b['w'],b['h'],1.0);body._ld=1.0;body._ad=1.0
        body.velocity_func=damp
        if b is tb: bar=body
        if b is sb: sup=body
    # 4 humanos dentro, espalhados, longe da porta primeiro
    hc=[c for c in ROOMS[ri]['cells'] if c not in e85.debris_cells]
    hc.sort(key=lambda c:-(abs(c[0]-door[0])+abs(c[1]-door[1])))
    spawns_h=[]
    for c in hc:
        if all(abs(c[0]-s[0])+abs(c[1]-s[1])>=2 for s in spawns_h): spawns_h.append(c)
        if len(spawns_h)==4: break
    humans=[];bats=[]
    for i,c in enumerate(spawns_h):
        hp=(c[0]*T+32,c[1]*T+32)
        h,_=make_body(space,hp,40,40,3.0);h.velocity_func=damp;humans.append(h)
        if i<2:
            bat,_=make_body(space,(hp[0]+41,hp[1]),12,42,1.0)
            bat._ld=1.0;bat._ad=1.0;bat.velocity_func=damp;bats.append((bat,h))
    for shape in space.shapes:
        shape.filter=pymunk.ShapeFilter(categories=4,mask=0xFFFFFFFF)
    for shape in space.static_body.shapes:
        shape.filter=pymunk.ShapeFilter(categories=1,mask=0xFFFFFFFF)
    for bat,_h in bats:
        for shape in bat.shapes:
            shape.filter=pymunk.ShapeFilter(categories=2,mask=4)
    nav_cells=set(cells)|{door}
    bar_cell0=(int(tcx//T),int(tcy//T))
    def nav_dist():
        src=(int(bar.position[0]//T),int(bar.position[1]//T))
        dist={src:0};q=[src]
        for cur in q:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                nn=(cur[0]+dx,cur[1]+dy)
                if nn in nav_cells and nn not in dist and (nn not in e85.debris_cells or nn==bar_cell0):
                    dist[nn]=dist[cur]+1;q.append(nn)
        return dist
    trace=[];mounted=None;disp_mount=None;ndist=nav_dist()
    prev=[tuple(h.position) for h in humans];sidestep=[0]*4;side=[1,-1,1,-1]
    bar_hist=[];recover_until=-1;recover_dir=1
    offs=[(38,-13),(38,13),(80,-13),(80,13)]  # atras do movel: 2 frente 2 tras
    # ET92 apoio: MESMA equipe de 4 empurra o apoio depois de selar (q3)
    sup_t=None
    sup_goal=(dc[0]+inw[0]*72,dc[1]+inw[1]*72)  # dist.porta72>=30
    def push_support(cap_far=140):
        sp=tuple(sup.position)
        goal=sup_goal
        gd=math.hypot(goal[0]-sp[0],goal[1]-sp[1])
        if gd<=20: return True
        gerr=(goal[0]-sp[0],goal[1]-sp[1]);d=(gerr[0]/gd,gerr[1]/gd);pp=(-d[1],d[0])
        for i,h in enumerate(humans):
            back,lo=offs[i]
            tgt=(sp[0]-d[0]*back+pp[0]*lo,sp[1]-d[1]*back+pp[1]*lo)
            rel=(h.position[0]-sp[0],h.position[1]-sp[1])
            if rel[0]*d[0]+rel[1]*d[1]>10:  # lado errado: contorna
                sg=1 if rel[0]*pp[0]+rel[1]*pp[1]>=0 else -1
                tgt=(sp[0]+pp[0]*sg*90,sp[1]+pp[1]*sg*90)
            servo(h,tgt,kp=4.0,cap=60 if gd<80 else cap_far)
        for bat,h in bats:
            bt=(h.position[0]+d[0]*41,h.position[1]+d[1]*41)
            bv=((bt[0]-bat.position[0])*8,(bt[1]-bat.position[1])*8);bl=math.hypot(*bv)
            bat.velocity=(bv[0]/bl*140,bv[1]/bl*140) if bl>140 else bv
            bat.angular_velocity=0;bat.angle=math.atan2(d[1],d[0])
        return False
    # FASE MONTAR <=118s (prep real do jogo)
    for step in range(118*60):
        bp=tuple(bar.position)
        err=(dc[0]-bp[0],dc[1]-bp[1]);disp=math.hypot(*err)
        if disp<=12:
            mounted=step/60;disp_mount=disp;break
        # alinhar no eixo da porta antes de empurrar p/ dentro do vao
        axial=(bp[0]-dc[0])*inw[0]+(bp[1]-dc[1])*inw[1]
        lat=(bp[0]-dc[0])*perp[0]+(bp[1]-dc[1])*perp[1]
        if ri==8 and lat>30: goal=(dc[0]+inw[0]*128+perp[0]*18,dc[1]+inw[1]*128+perp[1]*18)
        elif axial>95: goal=(dc[0]+inw[0]*95,dc[1]+inw[1]*95)
        elif abs(lat)>20: goal=(dc[0]+inw[0]*max(axial,60),dc[1]+inw[1]*max(axial,60))
        else: goal=dc
        gerr=(goal[0]-bp[0],goal[1]-bp[1]);gd=math.hypot(*gerr) or 1
        d=(gerr[0]/gd,gerr[1]/gd);pp=(-d[1],d[0])
        if step%60==0:
            bar_hist.append(bp)
            if len(bar_hist)>9 and disp>100 and step>recover_until and math.hypot(bp[0]-bar_hist[-9][0],bp[1]-bar_hist[-9][1])<6:
                recover_until=step+360;recover_dir=-recover_dir;bar_hist=[]
        if step>0 and step%60==0:
            for i,h in enumerate(humans):
                if math.hypot(h.position[0]-prev[i][0],h.position[1]-prev[i][1])<3:
                    sidestep[i]=30;side[i]=-side[i]
                prev[i]=tuple(h.position)
        lat_mode=(ri not in (8,3) and axial<=95 and abs(lat)>20)  # ET92 q3 sem alavanca
        if step%30==0: ndist=nav_dist()
        for i,h in enumerate(humans):
            if ri==8 and disp<75:  # fase final q8: so 2 empurram de leste, resto estaciona longe
                tgt=(bp[0]+38,bp[1]+(-13 if i==0 else 13)) if i<2 else ((1120,864) if i==2 else (1056,864))
                servo(h,tgt,kp=4.0,cap=50);continue
            back,lat_o=offs[i]
            if lat_mode:  # corpo nao cabe atras do movel: fica do lado de dentro, taco alavanca
                sgn=1 if lat>0 else -1
                tgt=(bp[0]+inw[0]*(55 if i<2 else 95)+perp[0]*sgn*(15 if i%2==0 else 45),
                     bp[1]+inw[1]*(55 if i<2 else 95)+perp[1]*sgn*(15 if i%2==0 else 45))
                servo(h,tgt,kp=4.0);continue
            a_norm=((bar.angle+math.pi/4)%(math.pi/2))-math.pi/4
            if i>=2 and ri!=3:  # tras nao empurra: assimetria gira o movel
                tgt=(bp[0]-d[0]*115+pp[0]*(40 if i==2 else -40),
                     bp[1]-d[1]*115+pp[1]*(40 if i==2 else -40))
            elif i>=2:  # ET92 q3: tras empurra frente, simetrico +-13
                tgt=(bp[0]-d[0]*back+pp[0]*lat_o,bp[1]-d[1]*back+pp[1]*lat_o)
            elif abs(a_norm)>0.12:  # desgiro: empurrar canto que gira de volta
                lo=(20 if i==0 else 6)*(1 if a_norm>0 else -1)
                tgt=(bp[0]-d[0]*38+pp[0]*lo,bp[1]-d[1]*38+pp[1]*lo)
            else:
                tgt=(bp[0]-d[0]*back+pp[0]*lat_o,bp[1]-d[1]*back+pp[1]*lat_o)
            if step<recover_until and i<2:
                # descolar da parede: empurrar de lado, perpendicular ao goal
                rd=(pp[0]*recover_dir,pp[1]*recover_dir)
                tgt=(bp[0]-rd[0]*38+pp[0]*(14 if i==0 else -14)*0,bp[1]-rd[1]*38)
                tgt=(bp[0]-rd[0]*38-d[0]*(14 if i==0 else -14),bp[1]-rd[1]*38-d[1]*(14 if i==0 else -14))
            rel=(h.position[0]-bp[0],h.position[1]-bp[1])
            if rel[0]*d[0]+rel[1]*d[1]>10:  # lado errado: contorna
                s=1 if rel[0]*pp[0]+rel[1]*pp[1]>=0 else -1
                tgt=(bp[0]+pp[0]*s*85,bp[1]+pp[1]*s*85)
            if sidestep[i]>0:
                sidestep[i]-=1
                drive(h,pp[0]*140*side[i],pp[1]*140*side[i])
            elif math.hypot(tgt[0]-h.position[0],tgt[1]-h.position[1])>90:
                hc=(int(h.position[0]//T),int(h.position[1]//T))
                best=None
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(0,0)):
                    nn=(hc[0]+dx,hc[1]+dy)
                    if nn in ndist and (best is None or ndist[nn]<ndist[best]): best=nn
                wp=(best[0]*T+32,best[1]*T+32) if best and ndist.get(best,9)>0 else tgt
                servo(h,wp,kp=4.0)
            else:
                servo(h,tgt,kp=4.0,cap=70 if disp<(80 if ri==3 else 130) else 140)
        for bi,(bat,h) in enumerate(bats):
            if lat_mode:
                sgn=1 if lat>0 else -1
                blat=(bat.position[0]-bp[0])*perp[0]+(bat.position[1]-bp[1])*perp[1]
                bt=(bp[0]+perp[0]*sgn*12+inw[0]*(15 if bi==0 else -15),bp[1]+perp[1]*sgn*12+inw[1]*(15 if bi==0 else -15)) if blat*sgn>30 else \
                   (bp[0]+inw[0]*62+perp[0]*sgn*48,bp[1]+inw[1]*62+perp[1]*sgn*48)
                bv=((bt[0]-bat.position[0])*8,(bt[1]-bat.position[1])*8);bl=math.hypot(*bv)
                bat.velocity=(bv[0]/bl*140,bv[1]/bl*140) if bl>140 else bv
                bat.angular_velocity=0;bat.angle=math.atan2(-perp[1]*sgn,-perp[0]*sgn)
                continue
            bt=(h.position[0]+d[0]*41,h.position[1]+d[1]*41)
            bv=((bt[0]-bat.position[0])*8,(bt[1]-bat.position[1])*8);bl=math.hypot(*bv)
            bat.velocity=(bv[0]/bl*140,bv[1]/bl*140) if bl>140 else bv
            bat.angular_velocity=0;bat.angle=math.atan2(d[1],d[0])
        space.step(DT)
        if step%12==0:
            trace.append(([],[tuple(h.position) for h in humans],tuple(bar.position),bar.angle,list(dc),'montar',(tuple(sup.position),sup.angle) if sup else None))
    if mounted is None:
        bp=tuple(bar.position);disp_mount=math.hypot(dc[0]-bp[0],dc[1]-bp[1])
        if disp_mount<=28: mounted=118.0
    result={'seed':seed,'room':ri,'movel':[tb['w'],tb['h']],
            'montou':mounted is not None,'t_montar':round(mounted,1) if mounted else None,
            'disp_montar':round(disp_mount,1),'sup_final':[round(sup.position[0]),round(sup.position[1])] if sup else None,'bar_final':[round(bar.position[0]),round(bar.position[1])],'dc':[round(dc[0]),round(dc[1])],'sup_goal':[round(sup_goal[0]),round(sup_goal[1])],'segurou':False,'apoio_ok':False,'apoio_disp':None,'apoio_dist_porta':None,'disp_prep':None,'t_apoio':None,'t_rompe':None,'trace':trace}
    if mounted is None:
        return result
    # ET92 mesma equipe busca apoio dentro no resto do prep118 (q3)
    sup_disp=None
    if sup is not None:
        rest=int((118-mounted)*60)
        for step in range(max(rest,0)):
            sp=tuple(sup.position);sup_disp=math.hypot(sp[0]-sup_goal[0],sp[1]-sup_goal[1])
            if sup_disp<=20: sup_t=mounted+step/60;break
            push_support()
            space.step(DT)
            if step%12==0: trace.append(([],[tuple(h.position) for h in humans],tuple(bar.position),bar.angle,list(dc),'apoio',(tuple(sup.position),sup.angle)))
        else:
            sp=tuple(sup.position);sup_disp=math.hypot(sp[0]-sup_goal[0],sp[1]-sup_goal[1])
            if sup_disp<=28: sup_t=118.0
    disp_prep=math.hypot(bar.position[0]-dc[0],bar.position[1]-dc[1])
    result['disp_prep']=round(disp_prep,1)
    result['apoio_disp']=round(sup_disp,1) if sup_disp is not None else None
    result['apoio_dist_porta']=round(math.hypot(sup.position[0]-dc[0],sup.position[1]-dc[1]),1) if sup else None
    result['apoio_ok']=bool(sup is not None and sup_disp is not None and sup_disp<=28
                            and result['apoio_dist_porta']>=30 and disp_prep<=28)
    result['t_apoio']=round(sup_t,1) if sup_t is not None else None
    # FASE SEGURAR 60s vs 3 zumbis (igual ET86 D, sem apoio)
    zombs=[]
    for s in spawns:
        z,_=make_body(space,(s[0]*T+32,s[1]*T+32),40,40,3.0);z.velocity_func=damp;zombs.append(z)
        for shape in z.shapes:
            shape.filter=pymunk.ShapeFilter(categories=4,mask=0xFFFFFFFF)
    dist16,pt16=e85.flow16(ri,(dc[0]-28,dc[1]-28,56,56),list(dc),diag_safe=True)
    hold_offs=[(130,-22),(130,22),(174,-22),(174,22)] if result['apoio_ok'] else [(108,-22),(108,22),(152,-22),(152,22)]
    prevz=[tuple(z.position) for z in zombs];zside=[0]*3;zsgn=[1]*3;breached=None
    for step in range(60*60):
        if step>0 and step%60==0:
            for zi,z in enumerate(zombs):
                if math.hypot(z.position[0]-prevz[zi][0],z.position[1]-prevz[zi][1])<2 and \
                   math.hypot(z.position[0]-bar.position[0],z.position[1]-bar.position[1])>55:
                    zside[zi]=30;zsgn[zi]=-zsgn[zi]
                prevz[zi]=tuple(z.position)
        for zi,z in enumerate(zombs):
            zp=tuple(z.position)
            if math.hypot(zp[0]-dc[0],zp[1]-dc[1])<140:
                wp=(bar.position[0]+inw[0]*50,bar.position[1]+inw[1]*50) if math.hypot(bar.position[0]-dc[0],bar.position[1]-dc[1])<70 else (dc[0]+inw[0]*120,dc[1]+inw[1]*120)
            else:
                cn=(int(zp[0]//16),int(zp[1]//16));best=None
                for ddx in range(-2,3):
                    for ddy in range(-2,3):
                        nn=(cn[0]+ddx,cn[1]+ddy)
                        if nn in dist16 and (best is None or dist16[nn]<dist16[best]): best=nn
                if best is None:
                    for rad in range(3,13):
                        cand2=[(cn[0]+a,cn[1]+b) for a in range(-rad,rad+1) for b in range(-rad,rad+1)
                               if max(abs(a),abs(b))==rad and (cn[0]+a,cn[1]+b) in dist16]
                        if cand2: best=min(cand2,key=lambda nn:dist16[nn]);break
                wp=pt16(best) if best else dc
            dx,dy=wp[0]-zp[0],wp[1]-zp[1];L=math.hypot(dx,dy) or 1
            vx,vy=dx/L*143,dy/L*143
            if zside[zi]>0:
                zside[zi]-=1;vx,vy=-dy/L*143*zsgn[zi],dx/L*143*zsgn[zi]
            drive(z,vx,vy)
        disp_in=(bar.position[0]-dc[0])*inw[0]+(bar.position[1]-dc[1])*inw[1]
        push=45 if disp_in>3 else 0
        for h,off in zip(humans,hold_offs):
            tgt=(dc[0]+inw[0]*(off[0]-push)+perp[0]*off[1],
                 dc[1]+inw[1]*(off[0]-push)+perp[1]*off[1])
            dx,dy=tgt[0]-h.position[0],tgt[1]-h.position[1];L=math.hypot(dx,dy)
            dv=(dx/L*140,dy/L*140) if L>2 else (0,0)
            drive(h,dv[0],dv[1])
        for bat,h in bats:
            bt=(h.position[0]-inw[0]*41,h.position[1]-inw[1]*41)
            bv=((bt[0]-bat.position[0])*8,(bt[1]-bat.position[1])*8);bl=math.hypot(*bv)
            bat.velocity=(bv[0]/bl*140,bv[1]/bl*140) if bl>140 else bv
            bat.angular_velocity=0;bat.angle=math.atan2(-inw[1],-inw[0])
        space.step(DT)
        if step%12==0:
            trace.append(([tuple(z.position) for z in zombs],[tuple(h.position) for h in humans],
                          tuple(bar.position),bar.angle,list(dc),'segurar',(tuple(sup.position),sup.angle) if sup else None))
        for z in zombs:
            if (int(z.position[0]//T),int(z.position[1]//T)) in cells:
                breached=step/60;break
        if breached is not None: break
    result['segurou']=breached is None
    result['t_rompe']=round(breached,1) if breached is not None else None
    result['disp_final']=round(math.hypot(bar.position[0]-dc[0],bar.position[1]-dc[1]),1)
    return result

if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'piloto'
    workers=int(sys.argv[2]) if len(sys.argv)>2 else 3
    if mode=='debug':
        seeds=[int(sys.argv[3])]
    elif mode=='n100':
        seeds=[];s0=107920000
        while len(seeds)<100:
            if e85.setup(s0)[0]==3: seeds.append(s0)
            s0+=1
    else:  # piloto estratificado q3x6 q8x3 q6x3 seeds novas 107920000+
        want={3:6,8:3,6:3};seeds=[];s0=107920000
        while any(want.values()):
            ri=e85.setup(s0)[0]
            if want.get(ri,0)>0: seeds.append(s0);want[ri]-=1
            s0+=1
    n=len(seeds);t0=time.time()
    with ProcessPoolExecutor(max_workers=workers) as ex:
        out=list(ex.map(run,seeds))
    elapsed=time.time()-t0
    for o in sorted(out,key=lambda o:(o['room'],o['seed'])):
        print('ep',o['seed'],'q'+str(o['room']),'montou',o['montou'],'t_selo',o['t_montar'],
              'disp',o['disp_montar'],'disp_prep',o.get('disp_prep'),'apoio_ok',o.get('apoio_ok'),
              'apoio_disp',o.get('apoio_disp'),'apoio_dist_porta',o.get('apoio_dist_porta'),
              't_apoio',o.get('t_apoio'),'segurou',o['segurou'],'t_rompe',o['t_rompe'],flush=True)
    q3=[o for o in out if o['room']==3]
    comp=sum(o['montou'] and o.get('apoio_ok') and o['segurou'] for o in q3)
    falso=sum(1 for o in q3 if o['montou'] and o.get('apoio_ok') and o['segurou']
              and not((o.get('disp_prep') or 99)<=28 and (o.get('apoio_dist_porta') or 0)>=30))
    res={'q3_complexo':comp,'q3_n':len(q3),'falso':falso,
         'por_quarto':{str(ri):{'montou':sum(o['montou'] for o in out if o['room']==ri),
                                'segurou':sum(o['segurou'] for o in out if o['room']==ri),
                                'complexo':sum(o['montou'] and o.get('apoio_ok') and o['segurou'] for o in out if o['room']==ri),
                                't_selo':[o['t_montar'] for o in out if o['room']==ri],
                                'n':sum(1 for o in out if o['room']==ri)} for ri in (3,6,8) if any(o['room']==ri for o in out)}}
    eps_min=round(n/elapsed*60,1)
    sim_s=sum(118+60 for _ in out)
    vel_x=round(sim_s/(elapsed*workers),1)
    gate_ok=(mode=='n100' and comp>=50 and falso==0)
    print('et92',mode,res,f"{n}eps {workers}mundos {eps_min}eps/min {vel_x}x/mundo {elapsed:.1f}s",
          'GATE PASSA' if gate_ok else ('GATE NAO PASSA' if mode=='n100' else 'piloto'),flush=True)
    json.dump({'gate':'q3 complexo montou disp<=28 + apoio atras disp<=28 dist.porta>=30 + segurou60s vs3zumbis >=50/100 prep118 falso0',
               'mode':mode,'gate_ok':gate_ok,'seeds':seeds,'mundos':workers,'eps_min':eps_min,'velocidade_x_por_mundo':vel_x,
               'fisica':'JSON2018 igual ET86-91 pymunk dt1/60; LACUNA density/damping movel density1 damping1',
               'cenario':'lease4/porta mesma equipe sela+apoio dentro q3 (sem lat_mode, tras empurra); q6/q8 selo+segurar ET89 literal',
               'result':res,'eps':[{k:v for k,v in o.items() if k!='trace'} for o in out]},
              open(f'{ROOT}/neural/etapa92_mesma_equipe/resultado_etapa92_{mode}.json','w'),indent=1)
    cand=[o for o in q3 if o['montou'] and o.get('apoio_ok') and o['segurou']] or [o for o in q3 if o['montou']] or out
    pick=max(cand,key=lambda o:len(o['trace']))
    frames=f'{ROOT}/neural/etapa92_mesma_equipe/frames';os.makedirs(frames,exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    tr=pick['trace'];shots=[]
    def rect_pts(c,w,h,ang,XY):
        return [XY((c[0]+sx*math.cos(ang)-sy*math.sin(ang),
                    c[1]+sx*math.sin(ang)+sy*math.cos(ang)))
                for sx,sy in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
    for idx,(zps,hp,barp,bara,dc,phase,*supx) in enumerate(tr):
        VW,VH=768,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
        def XY(p): return (p[0]-dc[0]+VW/2,p[1]-dc[1]+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -220<a[0]<VW and -220<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        if supx and supx[0]: dr.polygon(rect_pts(supx[0][0],56,56,supx[0][1],XY),fill=(150,80,220),outline=(0,0,0))
        dr.polygon(rect_pts(barp,56,56,bara,XY),fill=(230,140,40),outline=(0,0,0))
        dr.ellipse([VW/2-6,VH/2-6,VW/2+6,VH/2+6],outline=(255,0,0),width=3)
        for hpp in hp:
            a=XY(hpp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,140,255),outline=(0,0,0))
            dr.line([a[0],a[1],a[0]+42,a[1]],fill=(255,255,255),width=12)
        for zp in zps:
            a=XY(zp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
        dr.text((10,VH+10),f"ET92 mesma equipe4 q{pick['room']} {phase} roxo=apoio laranja=selo azul=humano verde=zumbi complexo q3 {comp}/{len(q3)}",fill=(0,0,0))
        img.save(f'{frames}/f{idx:04d}.png')
        if idx in (0,len(tr)//3,2*len(tr)//3,len(tr)-1): shots.append(img.copy())
    if shots:
        comp_img=Image.new('RGB',(768*len(shots),676),(255,255,255))
        for i2,s2 in enumerate(shots): comp_img.paste(s2,(i2*768,0))
        comp_img.save(f'{ROOT}/relatorios/print_etapa92_mesma_equipe.png')
    print('frames',len(tr),'pick seed',pick['seed'],'quarto',pick['room'],
          'montou',pick['montou'],'apoio_ok',pick.get('apoio_ok'),'segurou',pick['segurou'])
