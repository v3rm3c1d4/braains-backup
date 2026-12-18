import json,math,os,subprocess
from PIL import Image,ImageDraw,ImageFont
BASE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(BASE,'..','..')
R=json.load(open(os.path.join(BASE,'resultado_etapa1b.json')))
def font(sz,bold=False):
 p=f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf"
 return ImageFont.truetype(p,sz) if os.path.exists(p) else ImageFont.load_default()
W,H=1080,1500;img=Image.new('RGB',(W,H),(16,20,16));d=ImageDraw.Draw(img)
d.text((40,28),'BOT PROGRAMADO - ETAPA 1B (SETOR)',font=font(38,True),fill=(255,255,120))
d.text((40,80),'Engine original speed140 weld12x42 dt1/60, 2 mundos, falso 0',font=font(26),fill=(230,230,230))
y=140
for linha,cor in [
 ('CAUSA 29,42+GRANDE ZERADAS NA ETAPA 1:',(255,200,120)),
 ('Pose ponto unico caia dentro/na borda de parede.',(255,255,255)),
 ('A* tratava movel como custo mole: bot empurrava',(255,255,255)),
 ('bloqueador sem plano e entrava em escape.',(255,255,255)),
 ('1B: setor arco atras + desobstruir bloqueador',(120,255,120)),
 ('(max 2 ciclos), A* movel = obstaculo duro.',(120,255,120))]:
 d.text((40,y),linha,font=font(29,True),fill=cor);y+=44
y+=16;d.text((40,y),'Setor de empurrao por sala (Etapa1 era 74/125 dev)',font=font(30,True),fill=(180,220,255));y+=52
d.text((40,y),'Sala',font=font(26,True),fill=(180,220,255))
d.text((620,y),'Dev',font=font(26,True),fill=(180,220,255))
d.text((800,y),'Hold-out',font=font(26,True),fill=(180,220,255));y+=50
nomes=['Porta 8,21','Porta 23,14','Porta 29,42','Porta 12,47','Caixa grande 128x56']
for i,n in enumerate(nomes):
 d.text((40,y),n,font=font(29),fill=(255,255,255))
 for x,lote in [(620,R['dev']),(800,R['holdout'])]:
  v=lote['porSala'][i]['setor'];num=int(v.split('/')[0])
  cor=(120,255,120) if num>=20 else (255,120,120)
  d.rectangle([x,y-4,x+130,y+38],outline=cor,width=3)
  d.text((x+22,y),v,font=font(30,True),fill=cor)
 y+=58
y+=10
for linha,cor in [
 (f"Total setor dev {R['dev']['setorTotal']}  hold-out {R['holdout']['setorTotal']}",(255,255,255)),
 (f"Pose estrita dev {R['dev']['poseEstritaTotal']}  hold-out {R['holdout']['poseEstritaTotal']}",(255,255,255)),
 ('Qwen >=115: PASSOU dev+hold. Gemini: PASSOU.',(120,255,120)),
 ('ChatGPT >=20/sala: hold PASSOU, dev 29,42=19/25.',(255,200,120)),
 ('GATE 1B ESTRITO: NAO PASSOU por 1 ep dev.',(255,120,120)),
 ('Empurrao/selagem segue bloqueado p/ mesa.',(255,255,120))]:
 d.text((40,y),linha,font=font(29,True),fill=cor);y+=44
out=os.path.join(ROOT,'relatorios','print_etapa1b_programado.png');img.save(out);print(out)
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data'];MW=35
fd='/tmp/etapa1b_frames';os.makedirs(fd,exist_ok=True)
for f in os.listdir(fd):os.remove(os.path.join(fd,f))
fi=0
for tr in R['dev']['traces']:
 trace=tr['trace'];nome=nomes[tr['group']]
 step=max(1,len(trace)//70)
 for fr in trace[::step]:
  im=Image.new('RGB',(720,1280),(24,34,24));dd=ImageDraw.Draw(im);rb=fr['rb']
  sc=min(680/(rb['x1']-rb['x0']),980/(rb['y1']-rb['y0']))
  ox=20-(rb['x0'])*sc;oy=170-(rb['y0'])*sc
  X=lambda x:ox+x*sc;Y=lambda y:oy+y*sc
  for ty in range(57):
   for tx in range(MW):
    if walls[ty*MW+tx]:
     cx,cy=tx*64+32,ty*64+32
     if rb['x0']<=cx<=rb['x1'] and rb['y0']<=cy<=rb['y1']:
      dd.rectangle([X(cx-32),Y(cy-32),X(cx+32),Y(cy+32)],fill=(90,90,100))
  dd.ellipse([X(fr['door'][0])-16,Y(fr['door'][1])-16,X(fr['door'][0])+16,Y(fr['door'][1])+16],fill=(80,255,120))
  for b in fr['boxes']:
   _,bx,by,ang,bw,bh=b;pts=[]
   for dx,dy in[(-bw/2,-bh/2),(bw/2,-bh/2),(bw/2,bh/2),(-bw/2,bh/2)]:
    pts.append((X(bx+dx*math.cos(ang)-dy*math.sin(ang)),Y(by+dx*math.sin(ang)+dy*math.cos(ang))))
   dd.polygon(pts,fill=(200,150,80),outline=(255,220,160))
  ax,ay=fr['agent'];dd.ellipse([X(ax)-20,Y(ay)-20,X(ax)+20,Y(ay)+20],fill=(80,160,255))
  dd.line([X(ax),Y(ay),X(ax+54*math.cos(fr['face'])),Y(ay+54*math.sin(fr['face']))],fill=(255,255,120),width=7)
  dd.text((30,36),nome,font=font(44,True),fill=(255,255,255))
  dd.text((30,92),'Etapa 1B: entrar no setor atras do movel',font=font(32),fill=(220,220,220))
  res='SETOR OK' if tr['setorOk'] else 'NAO CHEGOU NO SETOR'
  dd.text((30,1190),res,font=font(40,True),fill=(120,255,120) if tr['setorOk'] else (255,120,120))
  im.save(f'{fd}/f{fi:05d}.png');fi+=1
outv=os.path.join(ROOT,'video_etapa1b_programado.mp4')
subprocess.run(['ffmpeg','-y','-framerate','12','-i',f'{fd}/f%05d.png','-c:v','libx264','-pix_fmt','yuv420p',outv],check=True,capture_output=True)
print(outv,fi,'frames')
