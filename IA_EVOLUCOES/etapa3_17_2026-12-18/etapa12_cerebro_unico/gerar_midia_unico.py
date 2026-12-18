#!/usr/bin/env python3
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT=os.path.join(os.path.dirname(__file__),'..','..')
REL=os.path.join(ROOT,'relatorios')
res=json.load(open(os.path.join(os.path.dirname(__file__),'resultado_unico.json')))
def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p,sz)
    return ImageFont.load_default()
# ---- PRINT ----
W,H=900,1450
img=Image.new('RGB',(W,H),(18,22,30)); d=ImageDraw.Draw(img)
d.text((40,30),'CEREBRO UNICO - todos iguais',font=font(44),fill=(255,220,90))
d.text((40,90),'sem classes, sem funcao fixa, sem especialista',font=font(30),fill=(220,230,240))
y=160
for nome in ['dev','hold','robustez']:
    lote=res.get('lotes',{}).get(nome)
    if not lote: continue
    d.text((40,y),f"{nome}: {lote['total']}  falso {lote['falso']}",
           font=font(40),fill=(120,255,160)); y+=60
    for c in lote['porCaso']:
        d.text((70,y),f"{c['sala']}: {c['selo']}/{c['n']}  centroMed {c['centroMediano']}",
               font=font(32),fill=(235,240,245)); y+=48
    y+=25
eq=res.get('equipe4')
if eq:
    d.text((40,y),f"equipe 4 bots iguais: selou {eq['selou']}/{eq['n']}",
           font=font(38),fill=(120,220,255)); y+=55
    d.text((70,y),f"linha completa {eq['linhaCompleta']}/{eq['n']}  slots {eq['slots']}",
           font=font(32),fill=(235,240,245)); y+=48
    d.text((70,y),f"cobertura atras media {eq['coberturaAtrasMedia']}%",
           font=font(32),fill=(235,240,245)); y+=70
d.text((40,y),'antes: 119/125 soma de protocolos',font=font(30),fill=(255,180,120)); y+=45
d.text((40,y),'agora: protocolo unico, mapa real',font=font(30),fill=(255,180,120)); y+=45
d.text((40,y),'fisica original, falso sucesso 0',font=font(30),fill=(200,210,220))
img.save(os.path.join(REL,'print_cerebro_unico.png'))
print('print ok')
# ---- VIDEO EQUIPE ----
tf=os.path.join(os.path.dirname(__file__),'trace_equipe4.json')
if not os.path.exists(tf):
    print('sem trace equipe'); sys.exit(0)
trace=json.load(open(tf))['trace']
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario',
    'iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=data['map']['layers']
walls=[l for l in walls if l['name']=='walls'][0]['data']
debris={o['id']:o for o in [l for l in data['map']['layers']
        if l['name']=='debris'][0]['objects']}
# crop quarto 8,21
X0,Y0,X1,Y1=160,1056,736,1888
VW,VH=720,1040
sc=min(VW/(X1-X0),VH/(Y1-Y0))
def P(x,y): return ((x-X0)*sc,(y-Y0)*sc+90)
frames='/tmp/frames_unico'; os.makedirs(frames,exist_ok=True)
sel=[t for i,t in enumerate(trace) if i%4==0]  # 2s por frame
for fi,t in enumerate(sel):
    im=Image.new('RGB',(VW,VH+110),(24,30,24)); dr=ImageDraw.Draw(im)
    for ty in range(57):
        for tx in range(35):
            if not walls[ty*35+tx]: continue
            x,y=tx*64,ty*64
            if x+64<X0 or x>X1 or y+64<Y0 or y>Y1: continue
            a=P(x,y); b=P(x+64,y+64)
            dr.rectangle([a,b],fill=(90,90,100),outline=(60,60,70))
    dx,dy=P(544,1376)
    dr.ellipse([dx-14,dy-14,dx+14,dy+14],outline=(80,255,120),width=4)
    for b in t['boxes']:
        bid,bx,by=b[0],b[1],b[2]; ang=b[3] if len(b)>3 else 0
        o=debris.get(bid)
        if not o: continue
        w,h=o['width'],o['height']
        pts=[]
        for lx,ly in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
            rx=bx+lx*math.cos(ang)-ly*math.sin(ang)
            ry=by+lx*math.sin(ang)+ly*math.cos(ang)
            pts.append(P(rx,ry))
        cor=(255,170,60) if bid==149 else (170,120,70)
        dr.polygon(pts,fill=cor,outline=(60,40,20))
    agentes=t.get('agents') or [[t['agent'][0],t['agent'][1],t.get('face',0)]]
    cores=[(80,200,255),(255,90,90),(140,255,140),(255,230,90)]
    for i,a in enumerate(agentes):
        x,y=P(a[0],a[1]); face=a[2] if len(a)>2 else 0
        dr.ellipse([x-16,y-16,x+16,y+16],fill=cores[i%4],outline=(0,0,0),width=2)
        dr.line([x,y,x+34*math.cos(face),y+34*math.sin(face)],
                fill=(240,240,240),width=6)
    dr.rectangle([0,0,VW,84],fill=(10,12,16))
    dr.text((18,12),f"4 bots iguais  t={t['t']:.0f}s  fase {t.get('teamPhase')}",
            font=font(34),fill=(255,220,90))
    dr.text((18,50),'mesmo cerebro, qualquer caixa',font=font(26),
            fill=(220,230,240))
    im.save(f'{frames}/f{fi:04d}.png')
out=os.path.join(ROOT,'video_equipe_cerebro_unico.mp4')
subprocess.run(['ffmpeg','-y','-framerate','10','-i',f'{frames}/f%04d.png',
 '-c:v','libx264','-pix_fmt','yuv420p','-crf','24',out],
 check=True,capture_output=True)
print('video ok',out,len(sel),'frames')
