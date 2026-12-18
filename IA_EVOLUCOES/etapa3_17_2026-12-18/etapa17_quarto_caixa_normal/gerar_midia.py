import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
W,H,T = 576,448,64
DOOR=(W-32,224)
def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p,sz)
    return ImageFont.load_default()
def frame(tr, titulo, sub):
    img=Image.new('RGB',(720,900),(24,26,32)); d=ImageDraw.Draw(img)
    d.text((24,18),titulo,fill=(255,255,255),font=font(30))
    d.text((24,56),sub,fill=(180,190,205),font=font(21))
    ox,oy,sc=72,110,1.0
    # chao
    d.rectangle([ox,oy,ox+W*sc,oy+H*sc],fill=(52,58,66))
    for gx in range(0,W+1,T): d.line([ox+gx,oy,ox+gx,oy+H],fill=(62,68,78))
    for gy in range(0,H+1,T): d.line([ox,oy+gy,ox+W,oy+gy],fill=(62,68,78))
    # paredes
    for y in range(7):
        for x in range(9):
            if 0<x<8 and 0<y<6: continue
            if x==8 and y==3: continue
            d.rectangle([ox+x*T,oy+y*T,ox+(x+1)*T-2,oy+(y+1)*T-2],fill=(110,100,88))
    # porta
    d.rectangle([ox+8*T,oy+3*T,ox+9*T-2,oy+4*T-2],fill=(70,180,90))
    d.text((ox+8*T-6,oy+3*T-30),'PORTA',fill=(120,230,140),font=font(20))
    bx,by,ba=tr['box']
    pts=[]
    for cx,cy in [(-29,-29),(29,-29),(29,29),(-29,29)]:
        pts.append((ox+bx+cx*math.cos(ba)-cy*math.sin(ba),oy+by+cx*math.sin(ba)+cy*math.cos(ba)))
    d.polygon(pts,fill=(196,150,84),outline=(255,220,160),width=3)
    for i,(x,y,face) in enumerate(tr['bots']):
        # taco
        tx,ty=x+33*math.cos(face),y+33*math.sin(face)
        d.line([ox+x,oy+y,ox+tx+21*math.cos(face),oy+ty+21*math.sin(face)],fill=(230,230,230),width=9)
        d.ellipse([ox+x-20,oy+y-20,ox+x+20,oy+y+20],fill=(80,160,255) if i==0 else (255,140,80),outline=(255,255,255),width=3)
    d.text((24,oy+H+22),f"t={tr['t']:.0f}s  centro da porta: {tr['centro']}px  modo: {tr['mode']}",
           fill=(255,255,255),font=font(24))
    return img
def video(traces, out, titulo):
    tmp='/tmp/etapa17_frames'; os.makedirs(tmp,exist_ok=True)
    for f in os.listdir(tmp): os.remove(os.path.join(tmp,f))
    n=0
    for nome,tr in traces:
        step=max(1,len(tr)//90)
        for f in tr[::step]:
            frame(f,titulo,nome).save(f'{tmp}/f{n:05d}.png'); n+=1
        for _ in range(10):
            frame(tr[-1],titulo,nome).save(f'{tmp}/f{n:05d}.png'); n+=1
    subprocess.run(['ffmpeg','-y','-framerate','12','-i',f'{tmp}/f%05d.png',
        '-c:v','libx264','-pix_fmt','yuv420p',out],check=True,capture_output=True)
    print(out,n,'frames')
if __name__=='__main__':
    dados=json.load(open(os.path.join(os.path.dirname(__file__),'traces_midia.json')))
    video([(d['nome'],d['trace']) for d in dados],
          os.path.join(ROOT,'video_etapa17_quarto_caixa_normal.mp4'),
          'Quarto pequeno - caixa normal aleatoria')
    # print placar
    res=json.load(open(os.path.join(os.path.dirname(__file__),'resultado_treino.json')))
    img=Image.new('RGB',(720,900),(24,26,32)); d=ImageDraw.Draw(img)
    d.text((24,20),'Treino caixa normal aleatoria',fill=(255,255,255),font=font(31))
    y=76
    linhas=[f"Quarto 9x7, 1 bot, caixa 58x58 lugar aleatorio",
            f"Treino: {res['geracoes']} geracoes x {res['populacao']} variantes, 2 mundos",
            f"Melhor no treino: selo {res['melhor']['selo']}/25  pontos {res['melhor']['scoreMed']}",
            f"Seeds ineditas (50): selo {res['validacaoHold50']['melhor']['selo']}/50  pontos {res['validacaoHold50']['melhor']['scoreMed']}",
            f"Base sem treino ineditas: selo {res['validacaoHold50']['base']['selo']}/50  pontos {res['validacaoHold50']['base']['scoreMed']}",
            '', 'Pontos: +selo +perto do centro +contato',
            '        -tempo -giro -loop -longe', '']
    for g in res['historico']:
        linhas.append(f"gen {g['gen']:2d}: selo {g['melhor']['selo']:2d}/25  pontos {g['melhor']['scoreMed']:5d}  centro {g['melhor']['centroMed']}px")
    for l in linhas:
        d.text((24,y),l,fill=(230,235,245),font=font(23)); y+=36
    img.save(os.path.join(ROOT,'relatorios/print_etapa17_quarto_caixa_normal.png'))
    print('print ok')
