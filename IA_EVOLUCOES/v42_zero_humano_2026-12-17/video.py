import json, math, subprocess, os
from PIL import Image, ImageDraw
BASE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.join(BASE,'..','..')
# paredes do JSON original
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data']
W,H,T=35,57,64
traces=json.load(open(os.path.join(BASE,'traces_teach.json')))
res=json.load(open(os.path.join(BASE,'avaliacao_resultado.json')))
labels=['Porta 8,21','Porta 23,14','Porta 29,42','Porta 12,47','Caixa grande']
# retrato 540x960, 5 paineis empilhados (recorte ao redor da porta)
PW,PH=540,176
frames_dir='/tmp/v42_frames'; os.makedirs(frames_dir,exist_ok=True)
maxlen=max(len(t['trace']) for t in traces)
step=max(1,maxlen//180)
fi=0
for idx in range(0,maxlen,step):
    img=Image.new('RGB',(PW,960),(24,28,24)); d=ImageDraw.Draw(img)
    d.rectangle([0,0,PW,64],fill=(12,14,12))
    d.text((14,10),'NOVO DO ZERO - so 50 humanas (sem treino antigo)',fill=(255,255,120))
    d.text((14,34),f"Teach jitter {res['teachJitter']['total']}  |  spawn {res['spawn']['total']}  |  {res['maxMundos']['mundos']} mundos",fill=(220,220,220))
    for gi,t in enumerate(traces):
        tr=t['trace']; fr=tr[min(idx,len(tr)-1)]
        door=fr['door']; scale=0.42; ox,oy=PW//2,64+gi*PH+PH//2
        def XY(x,y): return (ox+(x-door[0])*scale, oy+(y-door[1])*scale)
        d.rectangle([0,64+gi*PH,PW,64+(gi+1)*PH],outline=(70,80,70))
        for ty in range(H):
            for tx in range(W):
                if walls[ty*W+tx]:
                    x,y=tx*T+32,ty*T+32
                    if abs(x-door[0])<640 and abs(y-door[1])<220:
                        a=XY(x-32,y-32); b=XY(x+32,y+32); d.rectangle([a,b],fill=(90,90,100))
        a=XY(door[0]-32,door[1]-32); b=XY(door[0]+32,door[1]+32)
        d.rectangle([a,b],outline=(0,255,0),width=3)
        for bid,bx,by,ang,bw,bh in fr['boxes']:
            ca,sa=math.cos(ang),math.sin(ang); pts=[]
            for dx,dy in [(-bw/2,-bh/2),(bw/2,-bh/2),(bw/2,bh/2),(-bw/2,bh/2)]:
                pts.append(XY(bx+dx*ca-dy*sa,by+dx*sa+dy*ca))
            col=(255,180,0) if bid==fr['chosen'] else (150,120,80)
            d.polygon(pts,fill=col,outline=(0,0,0))
        ax,ay=XY(*fr['agent']); d.ellipse([ax-9,ay-9,ax+9,ay+9],fill=(80,200,255),outline=(0,0,0))
        fx,fy=ax+math.cos(fr['face'])*26,ay+math.sin(fr['face'])*26
        d.line([ax,ay,fx,fy],fill=(255,255,255),width=4)  # taco
        status='SELOU' if t['ok'] else 'falhou'
        d.text((10,64+gi*PH+6),f"{labels[gi]} {res['teachJitter']['porGrupo'][gi]}  exemplo:{status} centro={t['centro']}px t={fr['t']}s",fill=(255,255,255))
    img.save(f'{frames_dir}/f{fi:04d}.png'); fi+=1
out=os.path.join(ROOT,'video_zero_humano_v42.mp4')
subprocess.run(['ffmpeg','-y','-framerate','15','-i',f'{frames_dir}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p',out],check=True,capture_output=True)
print(out,fi,'frames')
