import json, math, subprocess, os, shutil
from PIL import Image, ImageDraw
BASE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(BASE,'..','..')
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data']; W,H,T=35,57,64
doc=json.load(open(os.path.join(BASE,'/tmp/traces_ref.json'))); traces=doc['traces']
labels=['8,21','23,14','29,42','12,47','grande']
# grade retrato: 3 colunas x 10 linhas = 30 individuos, cada um no seu quarto
PW,PH=720,1280; COLS=2; ROWS=5; HEAD=92
cw,ch=PW//COLS,(PH-HEAD)//ROWS
frames_dir='/tmp/v44_frames'; shutil.rmtree(frames_dir,ignore_errors=True); os.makedirs(frames_dir)
maxlen=max(len(t['trace']) for t in traces); step=2; fi=0
combo=doc['comboDev125']
for idx in range(0,maxlen,step):
    img=Image.new('RGB',(PW,PH),(22,26,22)); d=ImageDraw.Draw(img)
    d.rectangle([0,0,PW,HEAD],fill=(10,12,10))
    d.text((12,8),'UM MUNDO POR INDIVIDUO - cada um no seu quarto',fill=(255,255,120))
    d.text((12,30),f"geracao {doc['geracao']} | combo {combo['ok']}/125 {combo['porGrupo']} vs v43 43/125",fill=(230,230,230))
    d.text((12,52),'replay real 8x | treino: 2 mundos simultaneos = max throughput 518 eps/min',fill=(180,220,180))
    d.text((12,72),'verde=porta  azul=bot  marrom=caixa  rotulo=score do individuo',fill=(170,170,170))
    for n,t in enumerate(traces):
        cx,cy=(n%COLS)*cw,HEAD+(n//COLS)*ch
        tr=t['trace']; fr=tr[min(idx,len(tr)-1)]; door=fr['door']; scale=0.24
        ox,oy=cx+cw//2,cy+ch//2+6
        def XY(x,y,ox=ox,oy=oy,door=door): return (ox+(x-door[0])*scale, oy+(y-door[1])*scale)
        d.rectangle([cx,cy,cx+cw-1,cy+ch-1],outline=(70,85,70))
        for ty in range(H):
            for tx in range(W):
                if walls[ty*W+tx]:
                    x,y=tx*T+32,ty*T+32
                    if abs(x-door[0])<720 and abs(y-door[1])<340:
                        a=XY(x-32,y-32); b=XY(x+32,y+32); d.rectangle([a,b],fill=(95,95,105))
        a=XY(door[0]-32,door[1]-32); b=XY(door[0]+32,door[1]+32)
        d.rectangle([a,b],outline=(0,255,0),width=2)
        for bid,bx,by,ang,bw,bh in fr['boxes']:
            ca,sa=math.cos(ang),math.sin(ang); pts=[]
            for dx,dy in [(-bw/2,-bh/2),(bw/2,-bh/2),(bw/2,bh/2),(-bw/2,bh/2)]:
                pts.append(XY(bx+dx*ca-dy*sa,by+dx*sa+dy*ca))
            d.polygon(pts,fill=(205,155,80),outline=(0,0,0))
        ax,ay=XY(*fr['agent']); d.ellipse([ax-5,ay-5,ax+5,ay+5],fill=(80,200,255),outline=(0,0,0))
        fx,fy=ax+math.cos(fr['face'])*14,ay+math.sin(fr['face'])*14
        d.line([ax,ay,fx,fy],fill=(255,255,255),width=2)
        fim = idx>=len(tr)-1
        tag='SELOU' if (fim and t['ok']) else ('falhou' if fim else f"{fr['centro']}px")
        d.text((cx+4,cy+3),f"sala {labels[t['group']]} {t['scoreGeracao']} {tag}",fill=(255,255,255))
    img.save(f'{frames_dir}/f{fi:04d}.png'); fi+=1
out=os.path.join(ROOT,'video_v44_um_mundo_por_individuo.mp4')
subprocess.run(['ffmpeg','-y','-framerate','24','-i',f'{frames_dir}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p',out],check=True,capture_output=True)
print(out,fi,'frames')
