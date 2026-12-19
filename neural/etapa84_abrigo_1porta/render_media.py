#!/usr/bin/env python3
# Print+video ET84: azul raio20 + taco branco 12x42, movel marrom, porta laranja.
import os,sys,math
sys.path.insert(0,os.path.dirname(__file__))
import etapa84 as e
from PIL import Image,ImageDraw
ROOT=e.ROOT
# acha episodio novo com sucesso e duracao >=4s (acao visivel)
best=None
for i in range(100):
    r=e.run_ep(107860000+i,'novo',trace=True)
    if r['ok'] and r['t']>=4:
        best=(107860000+i,r);break
if not best:
    for i in range(100):
        r=e.run_ep(107860000+i,'novo',trace=True)
        if r['ok']: best=(107860000+i,r);break
seed,r=best;print('episodio',seed,'ok',r['ok'],'t',r['t'],'room',r['room'],'door',r['door'])
frames=r['frames']
xs=[f[0][0] for f in frames]+[f[1][0] for f in frames];ys=[f[0][1] for f in frames]+[f[1][1] for f in frames]
x0,x1=min(xs)-160,max(xs)+160;y0,y1=min(ys)-160,max(ys)+160
sc=640/max(x1-x0,y1-y0)
os.makedirs(os.path.join(os.path.dirname(__file__),'frames'),exist_ok=True)
def draw(idx):
    pos,mov=frames[idx]
    img=Image.new('RGB',(640,640),(30,60,30));dr=ImageDraw.Draw(img)
    def P(x,y): return ((x-x0)*sc,(y-y0)*sc)
    for gx in range(int(x0//64),int(x1//64)+1):
        for gy in range(int(y0//64),int(y1//64)+1):
            if (gx,gy) in e.blocked:
                a=P(gx*64,gy*64);b=P(gx*64+64,gy*64+64);dr.rectangle([a,b],fill=(90,90,90))
    for b in e.debris:
        a=P(b['x'],b['y']);c=P(b['x']+b['w'],b['y']+b['h'])
        if -50<a[0]<690 and -50<a[1]<690: dr.rectangle([a,c],fill=(120,85,50))
    dc=P(r['door'][0]*64,r['door'][1]*64);dc2=P(r['door'][0]*64+64,r['door'][1]*64+64)
    dr.rectangle([dc,dc2],outline=(255,140,0),width=4)
    a=P(mov[0],mov[1]);c=P(mov[0]+mov[2],mov[1]+mov[3]);dr.rectangle([a,c],fill=(200,140,60),outline=(255,255,255),width=2)
    hx,hy=P(pos[0],pos[1]);rr=20*sc
    dr.ellipse([hx-rr,hy-rr,hx+rr,hy+rr],fill=(40,90,255),outline=(255,255,255))
    dr.rectangle([hx,hy-6*sc,hx+42*sc,hy+6*sc],fill=(255,255,255))
    dr.text((8,8),f'ET84 abrigo 1 porta t={idx*6/60:.1f}s',fill=(255,255,255))
    return img
for i in range(len(frames)):
    draw(i).save(os.path.join(os.path.dirname(__file__),'frames',f'f{i:04d}.png'))
mid=draw(len(frames)//2);mid.save(f'{ROOT}/relatorios/print_etapa84_abrigo.png')
print('frames',len(frames))
