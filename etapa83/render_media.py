#!/usr/bin/env python3
# Midia ET83: re-roda SO o episodio do video (seed 107850004 replan) e enquadra
# humano+zumbis+entrada+barricada em todo frame. Nao altera resultado n100.
import os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from etapa83 import run,blocked,debris,T,ROOT
from PIL import Image,ImageDraw
res=json.load(open(f'{ROOT}/neural/etapa83_zumbi_replan/resultado_etapa83.json'))['result']
o=run(('replan',107850004));tr=o['trace']
print('episodio midia ok',o['ok'],'t',round(o['t'],1),'frames trace',len(tr))
frames=f'{ROOT}/neural/etapa83_zumbi_replan/frames';os.makedirs(frames,exist_ok=True)
for f in os.listdir(frames): os.remove(f'{frames}/{f}')
fi=0
for zps,hp,barricade,goal in tr[::2]:
    pts=[hp,goal]+zps+([(barricade[0]+28,barricade[1]+28)] if barricade else [])
    minx=min(p[0] for p in pts)-160;maxx=max(p[0] for p in pts)+160
    miny=min(p[1] for p in pts)-160;maxy=max(p[1] for p in pts)+160
    scale=min(640/(maxx-minx),640/(maxy-miny),1.0)
    VW,VH=640,640;img=Image.new('RGB',(VW,VH+36),(245,245,240));dr=ImageDraw.Draw(img)
    def XY(p): return ((p[0]-minx)*scale,(p[1]-miny)*scale)
    for (x,y) in blocked:
        a=XY((x*T,y*T))
        if -T<a[0]<VW and -T<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+T*scale,a[1]+T*scale],fill=(90,90,100))
    for b in debris:
        a=XY((b['x'],b['y']))
        if -220<a[0]<VW and -220<a[1]<VH: dr.rectangle([a[0],a[1],a[0]+b['w']*scale,a[1]+b['h']*scale],fill=(160,110,60))
    if barricade:
        a=XY((barricade[0],barricade[1]))
        dr.rectangle([a[0],a[1],a[0]+56*scale,a[1]+56*scale],fill=(200,60,60),outline=(0,0,0))
    a=XY(goal);r=max(8,12*scale);dr.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],outline=(255,140,0),width=3)
    a=XY(hp);r=max(10,20*scale);dr.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],fill=(80,160,255),outline=(0,0,0))
    dr.line([a[0],a[1],a[0]+42*scale,a[1]],fill=(255,255,255),width=max(4,int(12*scale)))  # taco 12x42
    for zp in zps:
        a=XY(zp);dr.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],fill=(60,180,60),outline=(0,0,0))
    dr.rectangle([0,VH,VW,VH+36],fill=(255,255,255))
    dr.text((10,VH+10),f"ET83 ZUMBI replan {res['replan']['chegou_entrada']}/100 base {res['base']['chegou_entrada']}/100 gate90 azul=humano verde=zumbi vermelho=barricada",fill=(0,0,0))
    img.save(f'{frames}/f{fi:04d}.png');fi+=1
    if fi==max(1,len(tr[::2])//2): img.save(f'{ROOT}/relatorios/print_etapa83_zumbi_replan.png')
print('frames',fi)
