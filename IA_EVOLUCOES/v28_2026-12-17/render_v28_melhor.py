#!/usr/bin/env python3
import json, math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

TRACE=sys.argv[1]; OUT=sys.argv[2]
ROOT='/home/hatch/workspace/projects/braains-io'
data=json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
mp=data['map']; W,H,T=mp['width'],mp['height'],mp['tilewidth']
walls=next(l for l in mp['layers'] if l['name']=='walls')['data']
debris={d['id']:(d['width'],d['height']) for d in next(l for l in mp['layers'] if l['name']=='debris')['objects']}
doc=json.load(open(TRACE)); trace=doc['trace']; result=doc.get('result',{})
SLOTS={153:(442,1376),17:(388,1366),15:(334,1386),154:(280,1376)}
X0,Y0,X1,Y1=192,1152,704,1792
CW,CH,HEAD=720,960,64
S=CW/(X1-X0)
def P(x,y): return ((x-X0)*S, HEAD+(y-Y0)*S)
def font(n,bold=False):
    p='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(p,n)
F1,F2,F3=font(25,True),font(19,True),font(16,True)

def frame(fr,final=False):
    img=Image.new('RGB',(CW,CH),(24,28,24)); d=ImageDraw.Draw(img)
    d.rectangle([0,0,CW,HEAD],fill=(12,14,12))
    boxes={b[0]:b for b in fr['boxes']}
    slots_ok=sum(1 for i,(sx,sy) in SLOTS.items() if i in boxes and math.hypot(boxes[i][1]-sx,boxes[i][2]-sy)<=20)
    sealed=fr.get('teamPhase',0)>=1
    title='EQUIPE 3 BOTS - LINHA ATRAS DO SELO'
    d.text((18,8),title,font=F1,fill=(255,255,255))
    status=f"t={fr['t']:.0f}s  selo={'SIM' if sealed else 'ainda nao'}  caixas na linha {slots_ok}/4"
    d.text((18,38),status,font=F2,fill=(120,255,150) if sealed else (255,210,90))
    # floor + walls
    for ty in range(Y0//T,Y1//T):
        for tx in range(X0//T,X1//T):
            x,y=P(tx*T,ty*T); x2,y2=P((tx+1)*T,(ty+1)*T)
            if walls[ty*W+tx]:
                d.rectangle([x,y,x2,y2],fill=(92,78,62),outline=(55,46,36))
            else:
                d.rectangle([x,y,x2,y2],fill=(48,58,48),outline=(40,50,40))
    # door axis + slots
    a=P(256,1376); b=P(608,1376); d.line([a,b],fill=(255,70,70),width=3)
    for i,(sx,sy) in SLOTS.items():
        w,h=debris[i]; x,y=P(sx-w/2,sy-h/2); x2,y2=P(sx+w/2,sy+h/2)
        ok=i in boxes and math.hypot(boxes[i][1]-sx,boxes[i][2]-sy)<=20
        col=(80,255,120) if ok else (255,220,80)
        for k in range(0,int(x2-x),14): d.line([(x+k,y),(min(x+k+8,x2),y)],fill=col,width=3); d.line([(x+k,y2),(min(x+k+8,x2),y2)],fill=col,width=3)
        for k in range(0,int(y2-y),14): d.line([(x,y+k),(x,min(y+k+8,y2))],fill=col,width=3); d.line([(x2,y+k),(x2,min(y+k+8,y2))],fill=col,width=3)
        d.text((x+4,y+3),str(i),font=F3,fill=col)
    # boxes in crop
    for bid,x,y,ang in fr['boxes']:
        if not (X0-90<x<X1+90 and Y0-90<y<Y1+90): continue
        w,h=debris[bid]; ca,sa=math.cos(ang),math.sin(ang); pts=[]
        for lx,ly in [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]:
            pts.append(P(x+lx*ca-ly*sa,y+lx*sa+ly*ca))
        fill=(196,132,62) if bid==149 else (150,105,58) if bid in SLOTS else (112,92,66)
        d.polygon(pts,fill=fill,outline=(40,28,16),width=3)
        cx,cy=P(x,y)
        if bid==149 or bid in SLOTS:
            label='GRANDE' if bid==149 else str(bid)
            tw=d.textlength(label,font=F3); d.text((cx-tw/2,cy-9),label,font=F3,fill=(255,255,255))
    # bots: selador + extras
    bots=[(fr['agent'][0],fr['agent'][1],fr['face'],'SELADOR',(70,170,255),'S')]
    colors={'transportador':((255,170,60),'T'),'posicionador':((190,120,255),'P')}
    for a in fr.get('agents',[]):
        col,ini=colors.get(a[3],((255,255,255),'?'))
        bots.append((a[0],a[1],a[2],a[3].upper(),col,ini))
    for x,y,face,label,col,ini in bots:
        cx,cy=P(x,y); r=20*S
        bx,by=P(x+math.cos(face)*54,y+math.sin(face)*54)
        d.line([(cx,cy),(bx,by)],fill=(255,240,180),width=7)
        d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=col,outline=(0,0,0),width=3)
        tw=d.textlength(ini,font=F2); d.text((cx-tw/2,cy-11),ini,font=F2,fill=(0,0,0))
        tw=d.textlength(label,font=F3)
        lx=min(max(cx-tw/2,4),CW-tw-4); ly=max(HEAD+4,cy-r-24)
        d.rectangle([lx-4,ly-2,lx+tw+4,ly+20],fill=(0,0,0))
        d.text((lx,ly),label,font=F3,fill=col)
    if final:
        d.rectangle([0,CH-92,CW,CH],fill=(0,0,0))
        ok=result.get('ok') or result.get('linhaCompleta')
        line='LINHA COMPLETA!' if ok else 'SELOU - LINHA AINDA INCOMPLETA'
        d.text((18,CH-82),line,font=F1,fill=(120,255,150) if ok else (255,210,90))
        d.text((18,CH-48),f"caixas na linha {result.get('slotsOk',slots_ok)}/4 - falso sucesso 0",font=F2,fill=(255,255,255))
    return img

frames=trace[::2]
cmd=['ffmpeg','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{CW}x{CH}','-r','24','-i','-',
     '-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart',OUT]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for fr in frames: p.stdin.write(frame(fr).tobytes())
last=frame(frames[-1],final=True)
for _ in range(48): p.stdin.write(last.tobytes())
p.stdin.close(); p.wait()
print(OUT,'frames',len(frames)+48,'result',result)
