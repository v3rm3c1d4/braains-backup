#!/usr/bin/env python3
# Midia ET84: episodio quarto3 sucesso (acao visivel), azul raio20/taco branco12x42.
import json,os,math,hashlib
import etapa84 as e
from PIL import Image,ImageDraw
ROOT=e.ROOT
j=json.load(open(os.path.join(os.path.dirname(__file__),'resultado_etapa84_centro10.json')))
cand=[r for r in j['rows'] if r['room']==3 and r['ok'] and 5<=r['t']<=16]
pick=sorted(cand,key=lambda r:r['t'])[len(cand)//2]
o=e.run((3,pick['seed'],True,10))
assert o['ok'],o
tr=o['trace'];print('pick seed',pick['seed'],'t',o['t'],'disp',o['disp'],'frames',len(tr))
print('inicio pos',tr[0][0],'mov',tr[0][1]);print('meio pos',tr[len(tr)//2][0],'mov',tr[len(tr)//2][1])
print('fim pos',tr[-1][0],'mov',tr[-1][1])
# crop quarto3+porta: x 192..640, y 1152..1792
X0,Y0,X1,Y1=192,1152,640,1792
S=720/(X1-X0);VW,VH=720,int((Y1-Y0)*S)
def frame(pos,mov,label):
    img=Image.new('RGB',(VW,VH+40),(245,245,240));dr=ImageDraw.Draw(img)
    def XY(p): return ((p[0]-X0)*S,(p[1]-Y0)*S)
    for (x,y) in e.blocked:
        a=XY((x*64,y*64))
        if -64*S<a[0]<VW and -64*S<a[1]<VH:
            dr.rectangle([a[0],a[1],a[0]+64*S,a[1]+64*S],fill=(90,90,100))
    door=e.ROOMS[3]['door'];a=XY((door[0]*64,door[1]*64))
    dr.rectangle([a[0],a[1],a[0]+64*S,a[1]+64*S],outline=(255,140,0),width=4)
    for b in e.debris:
        if abs(b['x']-400)<500 and abs(b['y']-1400)<600:
            a=XY((b['x'],b['y']))
            dr.rectangle([a[0],a[1],a[0]+b['w']*S,a[1]+b['h']*S],fill=(170,150,120),outline=(0,0,0))
    a=XY((mov[0],mov[1]))
    dr.rectangle([a[0],a[1],a[0]+mov[2]*S,a[1]+mov[3]*S],fill=(200,90,40),outline=(0,0,0),width=3)
    mc=(mov[0]+mov[2]/2,mov[1]+mov[3]/2);dc=e.ROOMS[3]['dc']
    a=XY(dc);dr.ellipse([a[0]-8,a[1]-8,a[0]+8,a[1]+8],outline=(255,140,0),width=3)
    # bot azul raio20, taco branco 12x42 rumo ao movel/porta
    a=XY(pos);r=20*S
    ang=math.atan2(dc[1]-pos[1],dc[0]-pos[0])
    tip=(a[0]+math.cos(ang)*42*S,a[1]+math.sin(ang)*42*S)
    dr.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],fill=(80,160,255),outline=(0,0,0),width=2)
    dr.line([a,tip],fill=(255,255,255),width=max(4,int(12*S)))
    dr.line([a,tip],fill=(0,0,0),width=1)
    dr.rectangle([0,VH,VW,VH+40],fill=(255,255,255))
    dr.text((10,VH+12),label,fill=(0,0,0))
    return img
frames=os.path.join(os.path.dirname(__file__),'frames');os.makedirs(frames,exist_ok=True)
for f in os.listdir(frames): os.remove(os.path.join(frames,f))
for i,(pos,mov,state) in enumerate(tr):
    img=frame(pos,mov,f"ET84 ABRIGO q3 selou 112/150 gate65 azul=bot laranja=movel/porta t={i*3/60:.1f}s {state}")
    img.save(f'{frames}/f{i:04d}.png')
# print 3 paineis inicio/meio/fim
idx=[0,len(tr)//2,len(tr)-1]
panels=[frame(tr[i][0],tr[i][1],f"{lab} t={i*3/60:.1f}s bot=({tr[i][0][0]:.0f},{tr[i][0][1]:.0f}) movel=({tr[i][1][0]+tr[i][1][2]/2:.0f},{tr[i][1][1]+tr[i][1][3]/2:.0f})")
        for i,lab in zip(idx,('INICIO','MEIO','FIM selado centro'))]
W=sum(p.width//2 for p in panels);H=panels[0].height//2+44
img=Image.new('RGB',(W,H),(255,255,255));dr=ImageDraw.Draw(img)
dr.text((10,12),f"ET84 abrigo fisico 1 porta quartos3/6/8: selou 112/150 (74,7%) gate>=65% PASSA falso0 | q3 36/50 q6 38/50 q8 38/50 | centro<=10 tambem 112/150",fill=(0,0,0))
x=0
for p in panels:
    p=p.resize((p.width//2,p.height//2));img.paste(p,(x,44));x+=p.width
img.save(f'{ROOT}/relatorios/print_etapa84_abrigo.png')
# conferir frames diferentes
hs=[hashlib.md5(open(f'{frames}/f{i:04d}.png','rb').read()).hexdigest() for i in idx]
print('hash inicio/meio/fim diferentes:',len(set(hs))==3,hs)
json.dump(dict(seed=pick['seed'],t=o['t'],disp=o['disp'],frames=len(tr),
               inicio=tr[0],meio=tr[len(tr)//2],fim=tr[-1],hashes=hs),
          open(os.path.join(os.path.dirname(__file__),'midia_etapa84.json'),'w'),indent=1,default=str)
