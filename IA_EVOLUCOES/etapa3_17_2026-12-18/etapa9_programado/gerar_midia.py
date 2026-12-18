import json,math,os,subprocess
from PIL import Image,ImageDraw,ImageFont
BASE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(BASE,'..','..')
R0=json.load(open(os.path.join(BASE,'resultado_etapa9.json')));R={'dev':R0['resultados'][list(R0['resultados'])[0]]['dev'],'holdout':R0['resultados'][list(R0['resultados'])[0]]['hold'],'gate':R0['gate']}
def font(sz,bold=False):
 p=f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf"
 return ImageFont.truetype(p,sz) if os.path.exists(p) else ImageFont.load_default()
nomes=['Porta 8,21','Porta 23,14','Porta 29,42','Porta 12,47','Caixa grande 128x56']
W,H=1080,1560;img=Image.new('RGB',(W,H),(16,20,16));d=ImageDraw.Draw(img)
d.text((40,28),'BOT PROGRAMADO - ETAPA 9',font=font(38,True),fill=(255,255,120))
d.text((40,82),'Engine original speed140 weld dt1/60, 2 mundos, falso 0',font=font(26),fill=(230,230,230))
y=140
for linha,cor in [
 ('Etapa8 selo 96/96 -> Etapa9 grande finalNE (sem gflat)',(255,200,120)),
 ('Grande: centro 121 -> 61px, mas vertical entala na boca',(255,255,255)),
 ('Grande selo 0/25 dev+hold (gate >=5 NAO passou)',(255,200,120)),
 ('Selo = movel no centro da porta (<=22px), falso 0',(255,255,255))]:
 d.text((40,y),linha,font=font(29,True),fill=cor);y+=46
y+=14
d.text((40,y),'Sala',font=font(26,True),fill=(180,220,255))
d.text((470,y),'Centro med px',font=font(26,True),fill=(180,220,255))
d.text((760,y),'SELO dev/hold',font=font(26,True),fill=(180,220,255));y+=52
for i,n in enumerate(nomes):
 d.text((40,y),n,font=font(28),fill=(255,255,255))
 for x,key in [(470,'centroMediano'),(760,'selo')]:
  a=R['dev']['porSala'][i][key];b=R['holdout']['porSala'][i][key]
  num=a;cor=(120,255,120) if (key=='selo' and num>=15) or (key!='selo' and num<=22) else (255,120,120)
  d.rectangle([x,y-4,x+250,y+40],outline=cor,width=3)
  d.text((x+28,y),f"{a}/25 / {b}/25" if key=='selo' else f"{a} / {b}",font=font(29,True),fill=cor)
 y+=62
y+=12
for linha,cor in [
 (f"Total SELO dev {R['dev']['seloTotal']} hold {R['holdout']['seloTotal']} falso 0 (etapa8 96/96)",(255,255,255)),
 (f"Gate total>=96 dev:{'SIM' if R['gate']['dev96'] else 'NAO'} hold:{'SIM' if R['gate']['hold96'] else 'NAO'} grande>=5 dev:{'SIM' if R['gate']['pisosDev'] else 'NAO'}",(255,200,120)),
 ('Robustez 100/sala spawn60: ver ata (base 296/500)',(255,200,120)),
 ('Grande vertical128 nao passa vao64; horizontal56 passa.',(255,200,120))]:
 d.text((40,y),linha,font=font(29,True),fill=cor);y+=46
out=os.path.join(ROOT,'relatorios','print_etapa9_programado.png');img.save(out);print(out)
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data'];MW=35
# segmentos: sucesso 8,21 + sucesso 23,14 + falha 29,42 + falha grande
segs=[]
for g,quer in [(0,True),(3,True),(2,True),(4,False)]:
 cands=[t for t in R['dev']['traces'] if t['group']==g and t['seloOk']==quer]
 if cands:segs.append(cands[0])
fd='/tmp/etapa9_frames';os.makedirs(fd,exist_ok=True)
for f in os.listdir(fd):os.remove(os.path.join(fd,f))
fi=0
for tr in segs:
 trace=tr['trace'];nome=nomes[tr['group']]
 step=max(1,len(trace)//64)
 for fr in trace[::step]:
  # canvas 720x960, mapa preenche largura, sem faixa preta/corte lateral
  im=Image.new('RGB',(720,960),(24,40,24));dd=ImageDraw.Draw(im);rb=fr['rb']
  sc=min(720/(rb['x1']-rb['x0']),760/(rb['y1']-rb['y0']))
  mw=(rb['x1']-rb['x0'])*sc;mh=(rb['y1']-rb['y0'])*sc
  ox=(720-mw)/2-rb['x0']*sc;oy=120+(760-mh)/2-rb['y0']*sc
  X=lambda x:ox+x*sc;Y=lambda y:oy+y*sc
  dd.rectangle([X(rb['x0']),Y(rb['y0']),X(rb['x1']),Y(rb['y1'])],fill=(34,54,34))
  for ty in range(57):
   for tx in range(MW):
    if walls[ty*MW+tx]:
     cx,cy=tx*64+32,ty*64+32
     if rb['x0']<=cx<=rb['x1'] and rb['y0']<=cy<=rb['y1']:
      dd.rectangle([X(cx-32),Y(cy-32),X(cx+32),Y(cy+32)],fill=(90,90,100))
  dd.ellipse([X(fr['door'][0])-14,Y(fr['door'][1])-14,X(fr['door'][0])+14,Y(fr['door'][1])+14],fill=(80,255,120))
  for b in fr['boxes']:
   _,bx,by,ang,bw,bh=b;pts=[]
   for dx,dy in[(-bw/2,-bh/2),(bw/2,-bh/2),(bw/2,bh/2),(-bw/2,bh/2)]:
    pts.append((X(bx+dx*math.cos(ang)-dy*math.sin(ang)),Y(by+dx*math.sin(ang)+dy*math.cos(ang))))
   dd.polygon(pts,fill=(200,150,80),outline=(255,220,160))
  ax,ay=fr['agent'];dd.ellipse([X(ax)-17,Y(ay)-17,X(ax)+17,Y(ay)+17],fill=(80,160,255))
  dd.line([X(ax),Y(ay),X(ax+54*math.cos(fr['face'])),Y(ay+54*math.sin(fr['face']))],fill=(255,255,120),width=6)
  if fr.get('agent2'):
   bx2,by2=fr['agent2'];dd.ellipse([X(bx2)-17,Y(by2)-17,X(bx2)+17,Y(by2)+17],fill=(255,140,80))
   dd.line([X(bx2),Y(by2),X(bx2+54*math.cos(fr['face2'])),Y(by2+54*math.sin(fr['face2']))],fill=(255,255,120),width=6)
  dd.text((24,22),nome,font=font(40,True),fill=(255,255,255))
  dd.text((24,70),'Etapa 9: finalNE + alinhar no fim',font=font(28),fill=(220,220,220))
  # indicador RECALCULADO por frame (nao persistente do episodio)
  if fr['selo']:res,cor='SELOU A PORTA',(120,255,120)
  elif fr['pose']:res,cor='ALINHADO, EMPURRANDO',(255,220,120)
  else:res,cor='BUSCANDO POSICAO',(255,140,140)
  dd.text((24,884),res,font=font(34,True),fill=cor)
  dd.text((500,890),f"centro {fr['centro']}px",font=font(26),fill=(230,230,230))
  im.save(f'{fd}/f{fi:05d}.png');fi+=1
outv=os.path.join(ROOT,'video_etapa9_programado.mp4')
subprocess.run(['ffmpeg','-y','-framerate','12','-i',f'{fd}/f%05d.png','-c:v','libx264','-pix_fmt','yuv420p',outv],check=True,capture_output=True)
print(outv,fi,'frames','segmentos',[(s['group'],s['seloOk']) for s in segs])
