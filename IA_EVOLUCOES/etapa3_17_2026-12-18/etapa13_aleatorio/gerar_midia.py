import json,math,os,subprocess
from PIL import Image,ImageDraw,ImageFont
BASE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(BASE,'..','..')
R=json.load(open(os.path.join(BASE,'resultado_etapa13.json')))
def font(sz,bold=False):
 p=f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf"
 return ImageFont.truetype(p,sz) if os.path.exists(p) else ImageFont.load_default()
L=R['lotes']
def selo(k):return f"{L[k]['selo']}/{L[k]['n']}"
# ---------- PRINT tabela historico + aleatorio ----------
W,H=1080,1680;img=Image.new('RGB',(W,H),(16,20,16));d=ImageDraw.Draw(img)
d.text((40,26),'CAIXA EM QUALQUER LUGAR? TESTE ALEATORIO',font=font(36,True),fill=(255,255,120))
d.text((40,78),'Objetos espalhados no quarto real, seeds novas, falso 0',font=font(26),fill=(230,230,230))
y=140
d.text((40,y),'MELHORES DA HISTORIA (caixa normal + grande)',font=font(30,True),fill=(180,220,255));y+=52
hist=[
 ('v27 alinhamento centro (ontem)','117/125','21,25,25,25 + grande 21'),
 ('v26 consenso B','114/125','grande 23/25 triagem'),
 ('v24/v23 (sem extracao grande)','92/125','normal 19,25,23,25 grande 0'),
 ('Etapa8 planejador (hoje)','96/125','23,25,24,24 grande 0'),
 ('Etapa8 + v27 na grande','119/125','soma de protocolos, validar'),
 ('ML v43 (treino IA)','43/125','so 2 salas'),
]
for nome,total,det in hist:
 d.text((40,y),nome,font=font(27),fill=(255,255,255))
 d.text((640,y),total,font=font(29,True),fill=(120,255,120));y+=40
 d.text((70,y),det,font=font(24),fill=(190,190,190));y+=44
y+=16
d.text((40,y),'TESTE ALEATORIO (espalhado pelo quarto)',font=font(30,True),fill=(180,220,255));y+=56
linhas=[
 ('Grande 128x56 v27 completa',selo('grande_aleatoria_v27completa')),
 ('Grande 128x56 v27 generica',selo('grande_aleatoria_generica')),
 ('Normal porta 8,21',selo('normal_aleatoria_821')),
 ('Normal porta 23,14',selo('normal_aleatoria_2314')),
 ('Normal porta 29,42',selo('normal_aleatoria_2942')),
]
for nome,val in linhas:
 num=int(val.split('/')[0]);cor=(120,255,120) if num>=15 else ((255,220,120) if num>=5 else (255,120,120))
 d.text((40,y),nome,font=font(29),fill=(255,255,255))
 d.rectangle([760,y-4,1010,y+42],outline=cor,width=3)
 d.text((800,y),val,font=font(31,True),fill=cor);y+=64
y+=14
for linha in ['Cerebro unico, todos iguais, sem classes.',
              'Selo = caixa no centro da porta (<=22px).',
              'Alvo nasce longe da porta (>110px), sem parede.']:
 d.text((40,y),linha,font=font(27,True),fill=(255,220,160));y+=44
out=os.path.join(ROOT,'relatorios','print_etapa13_aleatorio.png');img.save(out);print(out)
# ---------- VIDEOS sucesso ----------
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data']
# debris objects list
deb_list=[l for l in data['map']['layers'] if l['name']=='debris'][0]['objects']
debris={o['id']:o for o in deb_list}
def video(segs,outname):
 fd='/tmp/etapa13_frames';os.makedirs(fd,exist_ok=True)
 for f in os.listdir(fd):os.remove(os.path.join(fd,f))
 fi=0
 for titulo,tr in segs:
  trace=tr['trace']
  if not trace:continue
  door=trace[0]['door']
  # crop: centro porta, janela 900x1100 mundo
  x0,x1=door[0]-520,door[0]+380;y0,y1=door[1]-620,door[1]+480
  step=max(1,len(trace)//70)
  frames=trace[::step]
  if frames[-1] is not trace[-1]:frames.append(trace[-1])
  for idx,fr in enumerate(frames):
   im=Image.new('RGB',(720,960),(24,40,24));dd=ImageDraw.Draw(im)
   sc=min(720/(x1-x0),800/(y1-y0));ox=(720-(x1-x0)*sc)/2-x0*sc;oy=110+(800-(y1-y0)*sc)/2-y0*sc
   X=lambda x:ox+x*sc;Y=lambda y:oy+y*sc
   for ty in range(57):
    for tx in range(35):
     if walls[ty*35+tx]:
      dd.rectangle([X(tx*64),Y(ty*64),X(tx*64+64),Y(ty*64+64)],fill=(90,90,100))
   # porta
   dd.rectangle([X(door[0]-32),Y(door[1]-32),X(door[0]+32),Y(door[1]+32)],outline=(255,255,80),width=4)
   for bid,bx,by in fr['boxes']:
    o=debris.get(bid)
    if not o:continue
    w,h=o['width'],o['height']
    if bid==fr['chosen']:
     ang=fr.get('chosenAngle',0);ca,sa=math.cos(ang),math.sin(ang)
     pts=[]
     for lx,ly in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
      pts.append((X(bx+lx*ca-ly*sa),Y(by+lx*sa+ly*ca)))
     dd.polygon(pts,fill=(255,170,60),outline=(255,255,255))
    else:
     dd.rectangle([X(bx-w/2),Y(by-h/2),X(bx+w/2),Y(by+h/2)],fill=(150,110,70))
   ax,ay=fr['agent'];face=fr.get('face',0)
   dd.ellipse([X(ax-20),Y(ay-20),X(ax+20),Y(ay+20)],fill=(80,200,255),outline=(255,255,255),width=3)
   dd.line([X(ax),Y(ay),X(ax+math.cos(face)*54),Y(ay+math.sin(face)*54)],fill=(255,255,255),width=6)
   dd.rectangle([0,0,720,100],fill=(10,14,10))
   dd.text((24,14),titulo,font=font(30,True),fill=(255,255,120))
   dd.text((24,54),f"seed {tr['seed']}  t={fr['t']:.0f}s  selo centro {tr['centro']}px",font=font(24),fill=(255,255,255))
   if idx==len(frames)-1:
    dd.rectangle([0,880,720,960],fill=(10,60,10))
    dd.text((24,900),'SELOU - caixa no centro da porta',font=font(30,True),fill=(160,255,160))
   im.save(f'{fd}/f{fi:04d}.png');fi+=1
   if idx==len(frames)-1:
    for _ in range(10):
     im.save(f'{fd}/f{fi:04d}.png');fi+=1
 out=os.path.join(ROOT,outname)
 subprocess.run(['ffmpeg','-y','-framerate','8','-i',f'{fd}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-r','24',out],check=True,capture_output=True)
 print(out,fi,'frames')
segs=[]
nomes={'grande_aleatoria_v27completa':'GRANDE aleatoria v27','grande_aleatoria_generica':'GRANDE aleatoria generica',
 'normal_aleatoria_821':'NORMAL aleatoria 8,21','normal_aleatoria_2314':'NORMAL aleatoria 23,14','normal_aleatoria_2942':'NORMAL aleatoria 29,42'}
for k in nomes:
 for tr in R['tracesSucesso'].get(k,[])[:1]:
  segs.append((nomes[k],tr))
if segs:video(segs,'video_etapa13_aleatorio_sucessos.mp4')
# video so grande (ate 3 sucessos)
gsegs=[]
for k in ['grande_aleatoria_v27completa','grande_aleatoria_generica']:
 for tr in R['tracesSucesso'].get(k,[])[:2]:
  gsegs.append((nomes[k],tr))
if gsegs:video(gsegs[:3],'video_etapa13_grande_aleatoria.mp4')
