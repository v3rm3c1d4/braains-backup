#!/usr/bin/env python3
import json,math,os,subprocess
from PIL import Image,ImageDraw,ImageFont
BASE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(BASE,'..','..')
def font(sz,bold=False):
 p=f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf"
 return ImageFont.truetype(p,sz)
hold=json.load(open(os.path.join(BASE,'hold2_outras_salas.json')))
hr=list(hold['resultados'].values())[0]['dev']
grande=json.load(open(os.path.join(BASE,'resultado_grande_etapa11.json')))
eq=json.load(open(os.path.join(BASE,'resultado_equipe_etapa11.json')))
salas=[s['selo'] for s in hr['porSala']];g=grande['lotes']['hold2_grande']['selo']
total=sum(salas)+g
W,H=1080,1500;img=Image.new('RGB',(W,H),(16,20,16));d=ImageDraw.Draw(img)
d.text((40,28),'ETAPA 11 - VALIDACAO FINAL',font=font(40,True),fill=(255,255,120))
d.text((40,84),'v27 caixa grande + Etapa8 outras salas | falso 0',font=font(27),fill=(230,230,230))
y=145
nomes=['Porta 8,21','Porta 23,14','Porta 29,42','Porta 12,47','Caixa grande v27']
vals=salas+[g]
for n,v in zip(nomes,vals):
 d.text((40,y),n,font=font(31),fill=(255,255,255))
 cor=(120,255,120) if v>=19 else (255,210,90)
 d.rectangle([700,y-4,980,y+42],outline=cor,width=3)
 d.text((760,y),f'{v}/25',font=font(32,True),fill=cor);y+=64
y+=16
lines=[
 (f'HOLD2 LIMPO TOTAL: {total}/125',True,(120,255,120)),
 (f"Grande jitter20: {grande['lotes']['jitter20']['selo']}/25",False,(255,255,255)),
 (f"Grande robustez100 spawn: {grande['lotes']['robustez100_spawn']['selo']}/100",False,(255,255,255)),
 (f"Grande stress jitter60: {grande['lotes']['stress_jitter60']['selo']}/50",False,(255,210,90)),
 ('',False,(255,255,255)),
 ('EQUIPE barricada (6 seeds cada):',True,(255,255,120))]
for bots in ['2','3','4']:
 e=eq['porBots'][bots]
 lines.append((f"{bots} bots: selou {e['selou']}/6 | linha {e['linhaCompleta']}/6 | cobertura {e['coberturaAtrasMedia']}%",False,(255,255,255)))
lines += [('',False,(255,255,255)),
 ('Selo = caixa no centro da porta (<=22px)',False,(220,220,220)),
 ('Engine original speed140 weld12x42 dt1/60',False,(220,220,220))]
for txt,bold,cor in lines:
 if txt:d.text((40,y),txt,font=font(31,bold),fill=cor)
 y+=50
out=os.path.join(ROOT,'relatorios','print_etapa11_validacao_equipe.png');img.save(out);print(out,total)

# video equipe from trace_equipe.json
doc=json.load(open(os.path.join(BASE,'trace_equipe.json')));trace=doc['trace'];res=doc['result']
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data']
debris={x['id']:(x['width'],x['height']) for x in [l for l in data['map']['layers'] if l['name']=='debris'][0]['objects']}
X0,Y0,X1,Y1=192,1152,704,1792;CW,CH,HEAD=720,960,72;S=CW/(X1-X0)
def P(x,y):return((x-X0)*S,HEAD+(y-Y0)*S)
SLOTS=[(442,1348),(442,1404),(386,1348),(386,1404)]
def frame(fr,final=False):
 im=Image.new('RGB',(CW,CH),(24,28,24));dd=ImageDraw.Draw(im)
 dd.rectangle([0,0,CW,HEAD],fill=(12,14,12))
 slots=sum(1 for sx,sy in SLOTS if any(b[0]!=149 and math.hypot(b[1]-sx,b[2]-sy)<=20 for b in fr['boxes']))
 sealed=fr.get('teamPhase',0)>=1
 dd.text((18,8),f"EQUIPE {res['bots']} BOTS - BARRICADA",font=font(27,True),fill=(255,255,255))
 dd.text((18,40),f"t={fr['t']:.0f}s selo={'SIM' if sealed else 'ainda nao'} caixas atras {slots}/4",font=font(21,True),fill=(120,255,150) if sealed else (255,210,90))
 for ty in range(Y0//64,Y1//64):
  for tx in range(X0//64,X1//64):
   x,y=P(tx*64,ty*64);x2,y2=P((tx+1)*64,(ty+1)*64)
   dd.rectangle([x,y,x2,y2],fill=(92,78,62) if walls[ty*35+tx] else (48,58,48),outline=(40,50,40))
 for sx,sy in SLOTS:
  x,y=P(sx-28,sy-28);x2,y2=P(sx+28,sy+28)
  ok=any(b[0]!=149 and math.hypot(b[1]-sx,b[2]-sy)<=20 for b in fr['boxes'])
  dd.rectangle([x,y,x2,y2],outline=(80,255,120) if ok else (255,220,80),width=3)
 for b in fr['boxes']:
  bid,x,y=b[0],b[1],b[2];ang=b[3] if len(b)>3 else 0
  if not(X0-90<x<X1+90 and Y0-90<y<Y1+90):continue
  w,h=debris[bid];ca,sa=math.cos(ang),math.sin(ang);pts=[]
  for lx,ly in[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
   pts.append(P(x+lx*ca-ly*sa,y+lx*sa+ly*ca))
  dd.polygon(pts,fill=(210,140,60) if bid==149 else (150,105,58),outline=(40,28,16),width=3)
  if bid==149:
   cx,cy=P(x,y);dd.text((cx-34,cy-9),'GRANDE',font=font(16,True),fill=(255,255,255))
 cols=[(70,170,255),(255,170,60),(190,120,255),(80,255,150)]
 for i,a in enumerate(fr.get('agents',[])):
  x,y,face=a[0],a[1],a[2];cx,cy=P(x,y);r=20*S
  bx,by=P(x+math.cos(face)*54,y+math.sin(face)*54)
  dd.line([(cx,cy),(bx,by)],fill=(255,240,180),width=7)
  dd.ellipse([cx-r,cy-r,cx+r,cy+r],fill=cols[i%4],outline=(0,0,0),width=3)
  dd.text((cx-7,cy-11),str(i),font=font(20,True),fill=(0,0,0))
 if final:
  dd.rectangle([0,CH-96,CW,CH],fill=(0,0,0))
  ok=res.get('linhaCompleta')
  line='BARRICADA COMPLETA!' if ok else ('SELOU - BARRICADA INCOMPLETA' if res.get('sealT') else 'NAO SELOU')
  dd.text((18,CH-86),line,font=font(28,True),fill=(120,255,150) if ok else (255,210,90))
  cob=res['jam']['atras']['coberturaPct'] if res.get('jam') else 0
  dd.text((18,CH-48),f"cobertura atras {cob}% | caixas {res.get('slotsOk',slots)}/4 | falso 0",font=font(21,True),fill=(255,255,255))
 return im
frames=trace[::2]
outv=os.path.join(ROOT,'video_etapa11_equipe.mp4')
cmd=['ffmpeg','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{CW}x{CH}','-r','24','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart',outv]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for fr in frames:p.stdin.write(frame(fr).tobytes())
last=frame(frames[-1],True)
for _ in range(48):p.stdin.write(last.tobytes())
p.stdin.close();p.wait();print(outv,len(frames)+48,res)
# final frame print
frame(frames[-1],True).save(os.path.join(ROOT,'relatorios','print_etapa11_equipe_final.png'))
