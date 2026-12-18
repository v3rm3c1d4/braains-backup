#!/usr/bin/env python3
import json,os
BASE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(BASE,'..','..')
doc=json.load(open(os.path.join(BASE,'trace_equipe.json')))
data=json.load(open(os.path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json')))['data']
walls=[l for l in data['map']['layers'] if l['name']=='walls'][0]['data']
debris={str(x['id']):[x['width'],x['height']] for x in [l for l in data['map']['layers'] if l['name']=='debris'][0]['objects']}
payload={'trace':doc['trace'][::2],'result':{k:doc['result'].get(k) for k in ['bots','seed','sealT','slotsOk','linhaCompleta','centro','jam']},'walls':walls,'debris':debris}
html='''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Braains equipe - teste celular</title>
<style>body{margin:0;background:#101510;color:#fff;font-family:system-ui;text-align:center}
h1{font-size:20px;margin:10px}canvas{width:min(100vw,56vh);height:auto;background:#182818;touch-action:none}
.controls{display:flex;gap:8px;justify-content:center;align-items:center;padding:10px;flex-wrap:wrap}
button{font-size:18px;padding:12px 18px;border:0;border-radius:12px;background:#ffd75e;color:#111;font-weight:700}
input[type=range]{width:70vw;height:36px}#info{font-size:16px;padding:4px 10px 14px}</style></head>
<body><h1 id="title"></h1><canvas id="c" width="720" height="900"></canvas>
<div class="controls"><button id="play">Pausar</button><button id="restart">Reiniciar</button>
<button id="speed">Velocidade 4x</button></div>
<input id="scrub" type="range" min="0" value="0"><div id="info"></div>
<script>
const D=__PAYLOAD__;const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const X0=192,Y0=1152,X1=704,Y1=1792,S=720/(X1-X0),HEAD=0;
const P=(x,y)=>[(x-X0)*S,(y-Y0)*S];let i=0,playing=true,speed=4,last=0;
const slots=[[442,1348],[442,1404],[386,1348],[386,1404]];
document.getElementById('title').textContent='Equipe '+D.result.bots+' bots - barricada';
const scrub=document.getElementById('scrub');scrub.max=D.trace.length-1;
function draw(){const fr=D.trace[i];ctx.fillStyle='#182818';ctx.fillRect(0,0,720,900);
 for(let ty=Y0/64;ty<Y1/64;ty++)for(let tx=X0/64;tx<X1/64;tx++){const[x,y]=P(tx*64,ty*64);
  ctx.fillStyle=D.walls[ty*35+tx]?'#5c4e3e':'#303a30';ctx.fillRect(x,y,64*S,64*S);}
 for(const[sx,sy]of slots){const[x,y]=P(sx-28,sy-28);ctx.strokeStyle='#ffdc50';ctx.lineWidth=3;ctx.strokeRect(x,y,56*S,56*S);}
 for(const b of fr.boxes){const[id,x,y,ang=0]=b;if(x<X0-90||x>X1+90||y<Y0-90||y>Y1+90)continue;
  const[w,h]=D.debris[id];ctx.save();const[cx,cy]=P(x,y);ctx.translate(cx,cy);ctx.rotate(ang);
  ctx.fillStyle=id==149?'#d28c3c':'#96693a';ctx.fillRect(-w/2*S,-h/2*S,w*S,h*S);
  ctx.strokeStyle='#281c10';ctx.strokeRect(-w/2*S,-h/2*S,w*S,h*S);ctx.restore();
  if(id==149){ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText('GRANDE',cx-34,cy+5);}}
 const cols=['#46aaff','#ffaa3c','#be78ff','#50ff96'];
 (fr.agents||[]).forEach((a,n)=>{const[x,y,f]=a;const[cx,cy]=P(x,y);
  ctx.strokeStyle='#fff0b4';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx,cy);
  ctx.lineTo(cx+Math.cos(f)*54*S,cy+Math.sin(f)*54*S);ctx.stroke();
  ctx.fillStyle=cols[n%4];ctx.beginPath();ctx.arc(cx,cy,20*S,0,7);ctx.fill();
  ctx.fillStyle='#000';ctx.font='bold 20px system-ui';ctx.fillText(n,cx-6,cy+7);});
 const ok=slots.filter(([sx,sy])=>fr.boxes.some(b=>b[0]!=149&&Math.hypot(b[1]-sx,b[2]-sy)<=20)).length;
 document.getElementById('info').textContent='t='+fr.t.toFixed(0)+'s | selo '+(fr.teamPhase>=1?'SIM':'ainda nao')+' | caixas atras '+ok+'/4 | toque para pausar/continuar';
 scrub.value=i;}
function loop(ts){if(playing&&ts-last>1000/(12*speed)){last=ts;i=Math.min(D.trace.length-1,i+1);if(i>=D.trace.length-1)playing=false,play.textContent='Repetir';draw();}
 requestAnimationFrame(loop);}
const play=document.getElementById('play');
function toggle(){if(i>=D.trace.length-1)i=0;playing=!playing;play.textContent=playing?'Pausar':'Continuar';draw();}
play.onclick=toggle;cv.onclick=toggle;
document.getElementById('restart').onclick=()=>{i=0;playing=true;play.textContent='Pausar';draw();};
document.getElementById('speed').onclick=e=>{speed=speed>=8?1:speed*2;e.target.textContent='Velocidade '+speed+'x';};
scrub.oninput=()=>{i=+scrub.value;playing=false;play.textContent='Continuar';draw();};
draw();requestAnimationFrame(loop);
</script></body></html>'''
html=html.replace('__PAYLOAD__',json.dumps(payload,separators=(',',':')))
out=os.path.join(ROOT,'teste_celular_equipe_etapa11.html')
open(out,'w').write(html);print(out,len(html))
