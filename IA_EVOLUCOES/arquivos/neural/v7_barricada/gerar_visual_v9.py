#!/usr/bin/env python3
# Gera visual ao vivo v9: mapa/sprites/moveis REAIS JSON2018, mesmo
# controlador do treino (codigo extraido de v9_quartos_reais.js).
import json, base64, pathlib, re, glob
ROOT = pathlib.Path.home()/"workspace/projects/braains-io"
SRC = (ROOT/"neural/v7_barricada/v9_quartos_reais.js").read_text()
data = json.loads((ROOT/"recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json").read_text())["data"]
# extrai nucleo: de "const wallAABBs" ate antes de evalSet
core = SRC[SRC.index("const wallAABBs"):SRC.index("function evalSet")]
# remove dependencia Etapa12 (anterior nao roda no visual)
core = core.replace("if(mode!=='anterior')return runAtual(seed,roomIdx,cfg,trace);",
                    "return runAtual(seed,roomIdx,cfg,trace);")
# run() anterior usa Etapa12Agent: corta corpo apos dispatch
core = re.sub(r"function run\(seed,roomIdx,mode,cfg,trace\)\{\n  return runAtual\(seed,roomIdx,cfg,trace\);.*?\n\}\nfunction evalSet",
              "function run(seed,roomIdx,mode,cfg,trace){return runAtual(seed,roomIdx,cfg,trace);}\nfunction evalSet",
              core, flags=re.S) if "function evalSet" in core else core
# na verdade core termina antes de evalSet; corta run anterior manualmente
i = core.index("function run(seed,roomIdx,mode,cfg,trace){")
core = core[:i] + "function run(seed,roomIdx,mode,cfg,trace){return runAtual(seed,roomIdx,cfg,trace);}\n"
sprites = {}
files = {
 "tilesheet_complete":"spriteImage__1524311504249_tilesheet.png",
 "2x1":"two_houses-0.18__2x1.png","2x3":"two_houses-0.18__2x3.png",
 "3x1":"two_houses-0.18__3x1.png","3x4":"two_houses-0.18__3x4.png",
 "man":"spritesheet__man.png"}
for k,f in files.items():
    b=(ROOT/"recuperados/originais_usuario/sprites_s3"/f).read_bytes()
    sprites[k]="data:image/png;base64,"+base64.b64encode(b).decode()
report=None
reps=sorted(glob.glob(str(ROOT/"neural/v7_barricada/v9_quartos_reais_relatorio_*.json")))
if reps: report=json.loads(pathlib.Path(reps[-1]).read_text())
placar = ""
if report:
    a=report["validacao"]["atual"]; b=report["validacao"]["anterior"]
    placar=f"Fechar porta quarto real: <b>{a['pct']}% atual vs {b['pct']}% anterior</b> (200 tentativas pareadas)"
html = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Braains — quartos reais Two Houses</title>
<style>body{margin:0;background:#111;color:#eee;font-family:system-ui}
header{padding:10px 12px}h1{font-size:18px;margin:0 0 4px}
.sub{font-size:13px;color:#bbb}#hud{padding:8px 12px;font-size:14px;line-height:1.5}
canvas{display:block;width:100vw;height:62vh;background:#222;touch-action:none}
button{font-size:15px;padding:8px 12px;margin:4px;border-radius:8px;border:0}
.ok{color:#7f7}.bad{color:#f88}</style></head><body>
<header><h1>Two Houses real — fechar porta do quarto</h1>
<div class="sub">Mapa 35×57 · tile 64px · paredes e 53 móveis nas posições/tamanhos exatos do JSON 2018. Nada inventado.</div>
<div class="sub">PLACAR</div></header>
<canvas id="c"></canvas><div id="hud"></div>
<div style="padding:4px 8px"><button id="pause">Pausar</button>
<button id="speed">Velocidade 2×</button><button id="next">Próximo quarto</button>
<button id="restart">Reiniciar</button></div>
<script>
const DATA=__DATA__, SPRITES=__SPRITES__;
const data=DATA,map=data.map,W=map.width,H=map.height,T=map.tilewidth;
const layer=n=>map.layers.find(l=>l.name===n);
const wallsData=layer('walls').data,debrisOrig=layer('debris').objects;
const SPAWN=data.variables.spawn.default,PREP=data.variables['@timePreoutbreak'].default;
const mulberry32=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
__CORE__
// --- visual ao vivo: mesmo runAtual, passo a passo via trace? roda episodio
// com trace e reproduz estados reais da simulacao (nao animacao inventada)
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const imgs={};let loaded=0;
for(const k in SPRITES){imgs[k]=new Image();imgs[k].onload=()=>loaded++;imgs[k].src=SPRITES[k];}
function tileSrc(gid){let ts=null;for(const t of map.tilesets)if(gid>=t.firstgid)ts=t;
 if(!ts)return null;const i=gid-ts.firstgid;
 return{ts,sx:(i%ts.columns)*ts.tilewidth,sy:Math.floor(i/ts.columns)*ts.tileheight};}
let roomIdx=0,seed=71000000,trace=[],result=null,frame=0,playing=true,speed=2,last=0;
function startEpisode(){
 trace=[];result=run(seed,roomIdx,'atual',{sizeW:1,forceNear:.25,switchT:14},trace);
 frame=0;}
function draw(){
 const dpr=devicePixelRatio||1;
 cv.width=cv.clientWidth*dpr;cv.height=cv.clientHeight*dpr;
 const st=trace[Math.min(frame,trace.length-1)];if(!st)return;
 const scale=Math.min(cv.width/760,cv.height/760);
 const camX=clamp(st.agent[0]-cv.width/scale/2,0,W*T-cv.width/scale);
 const camY=clamp(st.agent[1]-cv.height/scale/2,0,H*T-cv.height/scale);
 ctx.setTransform(scale,0,0,scale,-camX*scale,-camY*scale);
 ctx.fillStyle='#2a2a2a';ctx.fillRect(camX,camY,cv.width/scale,cv.height/scale);
 for(const L of map.layers){if(L.type!=='tilelayer')continue;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const gid=L.data[y*W+x];if(!gid)continue;
   const t=tileSrc(gid);if(t&&imgs[t.ts.name].complete)
    ctx.drawImage(imgs[t.ts.name],t.sx,t.sy,t.ts.tilewidth,t.ts.tileheight,x*T,y*T,T,T);}}
 const room=ROOMS[roomIdx%ROOMS.length];
 ctx.fillStyle='rgba(80,200,120,.18)';
 for(const[tx,ty]of room.interiorTiles)ctx.fillRect(tx*T,ty*T,T,T);
 ctx.strokeStyle='#ff0';ctx.lineWidth=4;ctx.strokeRect(room.tile[0]*T+2,room.tile[1]*T+2,T-4,T-4);
 const pos=new Map(st.boxes.map(b=>[b[0],b]));
 for(const o of debrisOrig){const p=pos.get(o.id);if(!p)continue;
  const t=tileSrc(o.gid);ctx.save();ctx.translate(p[1],p[2]);
  ctx.rotate((+o.rotation||0)*Math.PI/180);
  if(t&&imgs[t.ts.name].complete)
   ctx.drawImage(imgs[t.ts.name],t.sx,t.sy,t.ts.tilewidth,t.ts.tileheight,-o.width/2,-o.height/2,o.width,o.height);
  if(o.id===st.chosen){ctx.strokeStyle='#0f0';ctx.lineWidth=4;
   ctx.strokeRect(-o.width/2,-o.height/2,o.width,o.height);}
  ctx.restore();}
 ctx.save();ctx.translate(st.agent[0],st.agent[1]);ctx.rotate(st.cmd?Math.atan2(st.cmd[1],st.cmd[0]):0);
 if(imgs.man.complete)ctx.drawImage(imgs.man,-22,-17,44,34);
 ctx.strokeStyle='#c90';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(48,0);ctx.stroke();
 ctx.restore();
 const chosen=debrisOrig.find(o=>o.id===st.chosen);
 const done=frame>=trace.length-1;
 document.getElementById('hud').innerHTML=
  `Quarto real ${roomIdx%ROOMS.length+1}/4 · porta tile (${room.tile}) · tempo ${st.t}s / ${PREP}s<br>`+
  `Móvel escolhido: id ${chosen.id} · ${Math.round(chosen.width)}×${Math.round(chosen.height)}px (tamanho real) · fase ${st.phase}<br>`+
  (done?(result.ok?'<span class="ok">PORTA SELADA — agente dentro do abrigo</span>'
                   :'<span class="bad">Não selou neste episódio</span>'):'Treinando ao vivo…');
}
function loop(ts){requestAnimationFrame(loop);
 if(playing&&ts-last>500/speed){last=ts;
  if(frame<trace.length-1)frame++;
  else if(ts-last>0){/* espera no fim */}}
 draw();}
document.getElementById('pause').onclick=e=>{playing=!playing;e.target.textContent=playing?'Pausar':'Continuar';};
document.getElementById('speed').onclick=e=>{speed=speed>=8?1:speed*2;e.target.textContent='Velocidade '+speed+'×';};
document.getElementById('next').onclick=()=>{roomIdx++;seed++;startEpisode();};
document.getElementById('restart').onclick=()=>{seed++;startEpisode();};
startEpisode();requestAnimationFrame(loop);
</script></body></html>"""
html=html.replace("PLACAR",placar or "Placar: validação rodando")
html=html.replace("__DATA__",json.dumps({"map":data["map"],"variables":data["variables"]}))
html=html.replace("__SPRITES__",json.dumps(sprites))
html=html.replace("__CORE__",core)
out=ROOT/"neural/v7_barricada/visual/v9_quartos_reais_ao_vivo.html"
out.parent.mkdir(exist_ok=True);out.write_text(html)
print(out,len(html),"placar:",placar)
