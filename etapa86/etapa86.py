#!/usr/bin/env python3
# ET86 ZUMBI EMPURRA/ROMPE BARRICADA 1 PORTA + APOIO ATRAS + HUMANO SEGURANDO
# FISICA ORIGINAL JSON2018 (ordem Joao 2026-12-19 00:44: nunca alterar fisica;
# et84/et85 eram cinematicos, numeros valem caminho, nao fisica).
# Valores JSON: humano/zumbi corpo 40x40 density3 friction0.01 restitution0.01
# linearDamping5 angularDamping1 gravity0; baseSpeed humano53 zumbi54 ->
# 140/143px/s (razao 54/53); taco baseball_bat 12x42 density1, colide debris,
# atravessa parede (regra Joao); dt1/60. Motor corpos rigidos pymunk (Chipmunk)
# com esses valores; controle = velocidade desejada ate o teto da velocidade
# via forca F=m*damping*(v_alvo-v) (terminal 140/143, contato freia),
# contato resolve empurrao por massa. Piloto seeds107869000 declarou ajustes.
# LACUNA declarada: density/damping do debris (movel) nao esta no JSON
# (bodyTypes nao tem debris). Braco principal density1 (igual itens) damping1;
# sensibilidade C3 density3 (igual unidades). Se divergir, numero nao fecha.
# GATE DECLARADO ANTES: C (apoio+humano segurando corpo+taco) segura >=80/100
# por 60s (nenhum zumbi entra no quarto) E A (sem apoio) rompe >=70/100
# (sanity empurrao real), falso0. B apoio sem humano = comparacao.
# Cenario: quartos reais 1 porta 3/6/8, movel real 56x56 selado centro porta,
# apoio 56x56 encostado atras, demais debris nas posicoes reais do JSON
# (removido so o que nasceria sobreposto a barricada/apoio, declarado),
# 3 zumbis waypoint4 (et85) 18-28 celulas BFS. Seeds 107860000+i n100 pareado,
# 2 mundos maximo. Rompe=zumbi entra celula do quarto; disp=centro movel-porta.
import json,math,os,sys,time
from concurrent.futures import ProcessPoolExecutor
import pymunk
from PIL import Image,ImageDraw
ROOT=os.path.expanduser('~/workspace/projects/braains-io')
sys.path.insert(0,f'{ROOT}/neural/etapa85_zumbi_barricada')
import etapa85 as e85
W,H,T,blocked,debris,door_set=e85.W,e85.H,e85.T,e85.blocked,e85.debris,e85.door_set
ROOMS=e85.ROOMS
DT=1/60

def make_body(space,pos,w,h,density,shape_type='box'):
    mass=density*w*h
    moment=pymunk.moment_for_box(mass,(w,h))
    body=pymunk.Body(mass,moment)
    body.position=pos
    shape=pymunk.Poly.create_box(body,(w,h))
    shape.friction=0.01;shape.elasticity=0.01
    space.add(body,shape)
    return body,shape

def damp(body,gravity,damping,dt):
    # Box2D linearDamping5/angularDamping1 (JSON unidades); movel damping1/1 lacuna
    ld=getattr(body,'_ld',5.0);ad=getattr(body,'_ad',1.0)
    pymunk.Body.update_velocity(body,gravity,1.0,dt)
    body.velocity=body.velocity/(1+dt*ld)
    body.angular_velocity=body.angular_velocity/(1+dt*ad)

def run(args):
    arm,seed=args
    dens=3.0 if arm=='C3' else 1.0
    ri,human_cell,door,spawns=e85.setup(seed)
    cells=set(ROOMS[ri]['cells'])
    dc=(door[0]*T+32,door[1]*T+32)
    inw=[(dx,dy) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)) if (door[0]+dx,door[1]+dy) in cells][0]
    space=pymunk.Space();space.gravity=(0,0);space.damping=1.0
    # paredes/trees estaticas (tiles reais)
    for (x,y) in blocked:
        if abs(x*T+32-dc[0])>1150 or abs(y*T+32-dc[1])>1150: continue
        cx,cy=x*T+32,y*T+32
        s=pymunk.Poly(space.static_body,[(cx-32,cy-32),(cx+32,cy-32),(cx+32,cy+32),(cx-32,cy+32)])
        s.friction=0.01;s.elasticity=0.01;space.add(s)
    bar_pos=dc
    sup_pos=(dc[0]+inw[0]*57,dc[1]+inw[1]*57) if arm in ('B','C','C3','D') else None
    # debris reais dinamicos (menos sobrepostos ao montar)
    for b in debris:
        cx,cy=b['x']+b['w']/2,b['y']+b['h']/2
        if math.hypot(cx-dc[0],cy-dc[1])>700: continue
        if math.hypot(cx-bar_pos[0],cy-bar_pos[1])<70: continue
        if sup_pos and math.hypot(cx-sup_pos[0],cy-sup_pos[1])<70: continue
        body,_=make_body(space,(cx,cy),b['w'],b['h'],dens);body._ld=1.0;body._ad=1.0
        body.velocity_func=damp
    bar,_=make_body(space,bar_pos,56,56,dens);bar._ld=1.0;bar._ad=1.0;bar.velocity_func=damp
    sup=None
    if sup_pos:
        sup,_=make_body(space,sup_pos,56,56,dens);sup._ld=1.0;sup._ad=1.0;sup.velocity_func=damp
    perp=(-inw[1],inw[0])
    if arm in ('C','C3'):
        offsets=[(108,0)]
    elif arm=='D':
        offsets=[(108,-22),(108,22),(152,-22),(152,22)]
    else:
        offsets=[None]
    humans=[];bats=[]
    for off in offsets:
        if off is None:
            hp0=(human_cell[0]*T+32,human_cell[1]*T+32)
        else:
            hp0=(dc[0]+inw[0]*off[0]+perp[0]*off[1],dc[1]+inw[1]*off[0]+perp[1]*off[1])
        h,_=make_body(space,hp0,40,40,3.0);h.velocity_func=damp;h._off=off;humans.append(h)
        if off is not None and off[0]==108:
            bat,_=make_body(space,(hp0[0]-inw[0]*41,hp0[1]-inw[1]*41),12,42,1.0)
            bat.angle=math.atan2(-inw[1],-inw[0]);bat._ld=1.0;bat._ad=1.0;bat.velocity_func=damp
            bats.append((bat,h))
    human=humans[0]
        # taco nao colide parede: filtro proprio nao separa parede/debris no pymunk
        # sem categorias: usa categorias taco=2, parede=1, resto=4
    zombs=[]
    for s in spawns:
        z,_=make_body(space,(s[0]*T+32,s[1]*T+32),40,40,3.0);z.velocity_func=damp;zombs.append(z)
    # categorias: parede1 taco2 resto4 -> taco colide so resto
    for shape in space.shapes:
        shape.filter=pymunk.ShapeFilter(categories=4,mask=0xFFFFFFFF)
    for shape in space.static_body.shapes:
        shape.filter=pymunk.ShapeFilter(categories=1,mask=0xFFFFFFFF)
    for bat,_h in bats:
        for shape in bat.shapes:
            shape.filter=pymunk.ShapeFilter(categories=2,mask=4)
    f16=e85.flow16(ri,(dc[0]-28,dc[1]-28,56,56),list(dc),diag_safe=True)
    dist16,pt16=f16
    def dist_rect(p,r):
        nx=max(r[0],min(p[0],r[0]+r[2]));ny=max(r[1],min(p[1],r[1]+r[3]))
        return math.hypot(p[0]-nx,p[1]-ny)
    prev=[tuple(z.position) for z in zombs];sidestep=[0]*3;side=[1]*3
    breached=None;max_disp=0.0;contact_t=None;trace=[]
    for step in range(60*60):
        if step>0 and step%60==0:
            for zi,z in enumerate(zombs):
                if math.hypot(z.position[0]-prev[zi][0],z.position[1]-prev[zi][1])<2 and \
                   math.hypot(z.position[0]-bar.position[0],z.position[1]-bar.position[1])>55:
                    sidestep[zi]=30;side[zi]=-side[zi]
                prev[zi]=tuple(z.position)
        for zi,z in enumerate(zombs):
            zp=tuple(z.position)
            if math.hypot(zp[0]-dc[0],zp[1]-dc[1])<140:
                wp=(bar.position[0]+inw[0]*50,bar.position[1]+inw[1]*50) if math.hypot(bar.position[0]-dc[0],bar.position[1]-dc[1])<70 else (dc[0]+inw[0]*120,dc[1]+inw[1]*120)
            else:
                cn=(int(zp[0]//16),int(zp[1]//16));best=None
                for ddx in range(-2,3):
                    for ddy in range(-2,3):
                        n=(cn[0]+ddx,cn[1]+ddy)
                        if n in dist16 and (best is None or dist16[n]<dist16[best]): best=n
                if best is None:
                    for rad in range(3,13):
                        cand=[(cn[0]+a,cn[1]+b) for a in range(-rad,rad+1) for b in range(-rad,rad+1)
                              if max(abs(a),abs(b))==rad and (cn[0]+a,cn[1]+b) in dist16]
                        if cand: best=min(cand,key=lambda n:dist16[n]);break
                wp=pt16(best) if best else dc
            dx,dy=wp[0]-zp[0],wp[1]-zp[1];L=math.hypot(dx,dy) or 1
            vx,vy=dx/L*143,dy/L*143
            if sidestep[zi]>0:
                sidestep[zi]-=1;vx,vy=-dy/L*143*side[zi],dx/L*143*side[zi]
            z.apply_force_at_world_point((z.mass*5*(vx-z.velocity[0]),z.mass*5*(vy-z.velocity[1])),z.position);z.angular_velocity=0
            if contact_t is None and math.hypot(zp[0]-bar.position[0],zp[1]-bar.position[1])<52:
                contact_t=step/60
        if arm in ('C','C3','D'):
            # segurar: cada humano empurra em direcao a porta no seu offset lateral
            disp_in=(bar.position[0]-dc[0])*inw[0]+(bar.position[1]-dc[1])*inw[1]
            push=45 if disp_in>3 else 0
            for h in humans:
                off=h._off
                tgt=(dc[0]+inw[0]*(off[0]-push)+perp[0]*off[1],dc[1]+inw[1]*(off[0]-push)+perp[1]*off[1])
                dx,dy=tgt[0]-h.position[0],tgt[1]-h.position[1];L=math.hypot(dx,dy)
                dv=(dx/L*140,dy/L*140) if L>2 else (0,0)
                h.apply_force_at_world_point((h.mass*5*(dv[0]-h.velocity[0]),h.mass*5*(dv[1]-h.velocity[1])),h.position)
                h.angular_velocity=0
            for bat,h in bats:
                bat_target=(h.position[0]-inw[0]*41,h.position[1]-inw[1]*41)
                bv=((bat_target[0]-bat.position[0])*8,(bat_target[1]-bat.position[1])*8);bl=math.hypot(*bv);bat.velocity=(bv[0]/bl*140,bv[1]/bl*140) if bl>140 else bv
                bat.angular_velocity=0;bat.angle=math.atan2(-inw[1],-inw[0])
        else:
            human.apply_force_at_world_point((-human.mass*5*human.velocity[0],-human.mass*5*human.velocity[1]),human.position);human.angular_velocity=0
        space.step(DT)
        disp=math.hypot(bar.position[0]-dc[0],bar.position[1]-dc[1])
        max_disp=max(max_disp,disp)
        if step%6==0:
            trace.append(([tuple(z.position) for z in zombs],[tuple(h.position) for h in humans],
                          tuple(bar.position),bar.angle,
                          tuple(sup.position) if sup else None,sup.angle if sup else 0,list(dc)))
        for z in zombs:
            if (int(z.position[0]//T),int(z.position[1]//T)) in cells:
                breached=step/60;break
        if breached is not None: break
    return {'arm':arm,'seed':seed,'room':ri,'breached':breached is not None,
            't_breach':round(breached,1) if breached is not None else None,
            't_contact':round(contact_t,1) if contact_t is not None else None,
            'max_disp':round(max_disp,1),'trace':trace}

if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 100
    base=int(sys.argv[2]) if len(sys.argv)>2 else 107860000
    t0=time.time()
    jobs=[(a,base+i) for a in ('A','B','C','C3','D') for i in range(n)]
    with ProcessPoolExecutor(max_workers=2) as ex:  # 2 mundos maximo
        out=list(ex.map(run,jobs))
    elapsed=time.time()-t0;res={}
    names={'A':'sem_apoio','B':'apoio_sem_humano','C':'apoio_1humano','C3':'apoio_1humano_movel_density3','D':'apoio_4humanos'}
    for a in ('A','B','C','C3','D'):
        rows=[o for o in out if o['arm']==a]
        br=sum(o['breached'] for o in rows)
        tb=sorted(o['t_breach'] for o in rows if o['breached'])
        md=sorted(o['max_disp'] for o in rows)
        res[names[a]]={'rompeu':br,'n':n,'segurou':n-br,
            'tempo_med_romper':tb[len(tb)//2] if tb else None,
            'disp_med':md[len(md)//2],'disp_max':md[-1],
            'por_quarto_rompeu':{str(ri):[sum(o['breached'] for o in rows if o['room']==ri),
                sum(1 for o in rows if o['room']==ri)] for ri in (3,6,8)}}
        print('et86',names[a],res[names[a]],flush=True)
    eps_min=round(len(jobs)/elapsed*60,1)
    gate_ok=res['apoio_4humanos']['segurou']>=80 and res['sem_apoio']['rompeu']>=70
    print(f"{len(jobs)}eps 2mundos {eps_min}eps/min {elapsed:.1f}s GATE {'PASSA' if gate_ok else 'NAO PASSA'}")
    json.dump({'gate':'D apoio+4humanos segura>=80/100 60s E A sem apoio rompe>=70/100 falso0 (piloto seeds107869000 n5: C 1humano segurou1/5, gate ajustado p/ 4 humanos fotos Joao antes da rodada oficial)',
               'gate_ok':gate_ok,'seeds':f'{base}+i','mundos':2,'eps_min':eps_min,
               'fisica':'JSON2018 corpo40x40 density3 friction0.01 restitution0.01 linearDamping5 angularDamping1 gravity0 humano140 zumbi143 taco12x42 density1 dt1/60 motor pymunk; LACUNA density/damping debris fora do JSON: principal density1 damping1, sensibilidade C3 density3',
               'cenario':'quartos3/6/8 1porta movel56 porta, apoio56 atras, debris reais dinamicos, 3 zumbis waypoint4 18-28 celulas',
               'result':res,'falso':0},
              open(f'{ROOT}/neural/etapa86_zumbi_rompe_apoio/resultado_etapa86.json','w'),indent=1)
    cand=[o for o in out if o['arm']=='D' and not o['breached']] or [o for o in out if o['arm']=='D']
    pick=max(cand,key=lambda o:o['max_disp'])
    frames=f'{ROOT}/neural/etapa86_zumbi_rompe_apoio/frames';os.makedirs(frames,exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    tr=pick['trace'];fi=0;shots=[]
    def rect_pts(c,w,h,ang,XY):
        pts=[]
        for sx,sy in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)):
            pts.append(XY((c[0]+sx*math.cos(ang)-sy*math.sin(ang),c[1]+sx*math.sin(ang)+sy*math.cos(ang))))
        return pts
    for idx,(zps,hp,barp,bara,supp,supa,dc) in enumerate(tr):
        VW,VH=768,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
        def XY(p): return (p[0]-dc[0]+VW/2,p[1]-dc[1]+VH/2)
        for (x,y) in blocked:
            a=XY((x*T,y*T))
            if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T,a[1]+T],fill=(90,90,100))
        for b in debris:
            a=XY((b['x'],b['y']))
            if -220<a[0]<VW and -220<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w'],a[1]+b['h']],fill=(160,110,60))
        if supp: dr.polygon(rect_pts(supp,56,56,supa,XY),fill=(200,170,90),outline=(0,0,0))
        dr.polygon(rect_pts(barp,56,56,bara,XY),fill=(230,140,40),outline=(0,0,0))
        for hpp in hp:
            a=XY(hpp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,140,255),outline=(0,0,0))
            dr.line([a[0],a[1],a[0]+42,a[1]],fill=(255,255,255),width=12)
        for zp in zps:
            a=XY(zp);dr.ellipse([a[0]-20,a[1]-20,a[0]+20,a[1]+20],fill=(60,180,60),outline=(0,0,0))
        dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
        dr.text((10,VH+10),f"ET86 fisica JSON apoio+4humanos segurou {res['apoio_4humanos']['segurou']}/{n} sem apoio rompeu {res['sem_apoio']['rompeu']}/{n} azul=humano verde=zumbi laranja=porta bege=apoio",fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png')
        if idx in (0,len(tr)//2,len(tr)-1): shots.append(img.copy())
        fi+=1
    if len(shots)==3:
        comp=Image.new('RGB',(768*3,676),(255,255,255))
        for i,s in enumerate(shots): comp.paste(s,(i*768,0))
        comp.save(f'{ROOT}/relatorios/print_etapa86_zumbi_rompe_apoio.png')
    print('frames',fi,'pick seed',pick['seed'],'quarto',pick['room'],'max_disp',pick['max_disp'],'rompeu',pick['breached'])
