#!/usr/bin/env python3
import json,math,os,subprocess,shutil
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.join(os.path.dirname(__file__),'..','..');REL=os.path.join(ROOT,'relatorios')
def font(sz):
 for p in['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
  if os.path.exists(p):return ImageFont.truetype(p,sz)
 return ImageFont.load_default()
# PRINT
img=Image.new('RGB',(900,1100),(18,22,30));d=ImageDraw.Draw(img)
d.text((40,30),'ANTI-ATRAPALHO - equipe',font=font(46),fill=(255,220,90))
linhas=[('regra: quem nao tem reserva espera',30,(220,230,240)),
('fora do corredor; 4o bot fora da porta',30,(220,230,240)),
('',30,(0,0,0)),
('4 bots: selou 0/6 -> 3/6',44,(120,255,160)),
('cobertura atras: 8% -> 88%',36,(120,255,160)),
('3 bots: selou 5/6 -> 4/6',40,(255,200,120)),
('cobertura atras: 52% -> 78%',36,(255,200,120)),
('',30,(0,0,0)),
('fugir do corredor MEXENDO piorou:',30,(255,150,120)),
('testado, 0 selos, descartado',30,(255,150,120)),
('esperar parado fora funcionou',30,(200,230,255)),
('',30,(0,0,0)),
('todos iguais, sem classe/funcao fixa',30,(220,230,240)),
('reserva temporaria caixa+porta,',30,(220,230,240)),
('quem empurra tem preferencia',30,(220,230,240)),
('fisica original, falso sucesso 0',30,(200,210,220))]
y=120
for t,sz,c in linhas:
 if t:d.text((40,y),t,font=font(sz),fill=c)
 y+=sz+18
img.save(os.path.join(REL,'print_anti_atrapalho.png'));print('print ok')
# VIDEO antes/depois mesma seed 884700001, 4 bots
antes=json.load(open(os.path.join(os.path.dirname(__file__),'trace_antes4.json')))['trace']
depois=json.load(open(os.path.join(os.path.dirname(__file__),'trace_depois4.json')))['trace']
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario','iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers']if l['name']=='walls'][0]['data']
debris={o['id']:o for o in[l for l in data['map']['layers']if l['name']=='debris'][0]['objects']}
X0,Y0,X1,Y1=160,1056,832,1888;VW=720;sc=VW/(X1-X0);PH=int((Y1-Y0)*sc)
def panel(trace,titulo,cor):
 im=Image.new('RGB',(VW,PH+56),(24,30,24));dr=ImageDraw.Draw(im)
 dr.rectangle([0,0,VW,56],fill=(15,18,24));dr.text((16,8),titulo,font=font(34),fill=cor)
 def P(x,y):return((x-X0)*sc,(y-Y0)*sc+56)
 for ty in range(57):
  for tx in range(35):
   if not walls[ty*35+tx]:continue
   x,y=tx*64,ty*64
   if x+64<X0 or x>X1 or y+64<Y0 or y>Y1:continue
   dr.rectangle([P(x,y),P(x+64,y+64)],fill=(90,90,100),outline=(60,60,70))
 dx,dy=P(544,1376);dr.ellipse([dx-13,dy-13,dx+13,dy+13],outline=(80,255,120),width=4)
 for b in trace['boxes']:
  o=debris.get(b[0])
  if not o:continue
  w,h,ang=o['width'],o['height'],b[3] if len(b)>3 else 0;pts=[]
  for lx,ly in[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
   pts.append(P(b[1]+lx*math.cos(ang)-ly*math.sin(ang),b[2]+lx*math.sin(ang)+ly*math.cos(ang)))
  dr.polygon(pts,fill=(255,170,60)if b[0]==149 else(170,120,70),outline=(60,40,20))
 bots=trace.get('agents')or[[trace['agent'][0],trace['agent'][1],0]]
 for i,a in enumerate(bots):
  x,y=P(a[0],a[1]);f=a[2]if len(a)>2 else 0
  dr.line([x,y,x+math.cos(f)*34,y+math.sin(f)*34],fill=(240,240,240),width=6)
  dr.ellipse([x-15,y-15,x+15,y+15],fill=(70,160,255),outline=(255,255,255),width=3)
  dr.text((x-8,y-13),str(i),font=font(24),fill=(255,255,255))
 dr.text((16,PH+14),f"t={trace['t']:.0f}s",font=font(30),fill=(255,255,255))
 return im
frames='/tmp/frames_anti';shutil.rmtree(frames,ignore_errors=True);os.makedirs(frames)
n=min(len(antes),len(depois));sel=list(range(0,n,6))  # 3s por frame
for fi,i in enumerate(sel):
 a=panel(antes[i],'ANTES: 4 bots no caminho - nao selou',(255,150,120))
 b=panel(depois[i],'DEPOIS: anti-atrapalho - selou 92s',(120,255,160))
 im=Image.new('RGB',(VW,(PH+56)*2));im.paste(a,(0,0));im.paste(b,(0,PH+56))
 im.save(f'{frames}/f{fi:04d}.png')
out=os.path.join(ROOT,'video_anti_atrapalho_antes_depois.mp4')
subprocess.run(['ffmpeg','-y','-framerate','2','-i',f'{frames}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p',out],check=True,capture_output=True)
print('video ok',out,len(sel),'frames')
