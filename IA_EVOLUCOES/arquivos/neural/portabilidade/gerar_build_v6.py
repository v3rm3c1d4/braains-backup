#!/usr/bin/env python3
# Portabilidade DAgger v6 (Resp ChatGPT 07:34): build experimental separada.
# Embute modulos originais VERBATIM via shim CommonJS; genoma exato do
# checkpoint; nao altera checkpoint/fisica/build principal.
import json, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).parent
def read(p): return (ROOT/p).read_text()
def sha(b): return hashlib.sha256(b if isinstance(b,bytes) else b.encode()).hexdigest()

ckpt_path = ROOT/'neural/dagger_real/checkpoints/dagger_real_v6_r2_2026-12-16T09-47-42-807Z.json'
ckpt_raw = ckpt_path.read_bytes(); ckpt = json.loads(ckpt_raw)
genome = ckpt['genome']; assert ckpt['arch']==[27,64,64,4] and len(genome)==6212
import struct
genome_hash = sha(struct.pack('<%df'%len(genome), *genome))
assert genome_hash=='ebe6e46e065c9426000d3db181ff90548cbb83d5189c24a392557044e8910b29', genome_hash
assert sha(ckpt_raw)=='a56e66b698b6a341c298b94eb299a3fca733925940bf29ca3de8430e2f5ebdf9'

mapfull = json.loads(read('recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))
mp = mapfull['data']['map']
layers = {l['name']: l for l in mp['layers']}
map_embed = {'data':{'map':{'width':mp['width'],'height':mp['height'],'tilewidth':mp['tilewidth'],
  'layers':[{'name':n,'data':layers[n].get('data'),'objects':layers[n].get('objects')} for n in ('floor','walls','trees','debris')]}}}
v2 = json.loads(read('etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'))['params']

mods = {
 'etapa5_box_transport_env.js':'etapa5/etapa5_box_transport_env.js',
 'etapa5_box_transport_agent.js':'etapa5/etapa5_box_transport_agent.js',
 'etapa5_frenteB_nivel4.js':'etapa5/etapa5_frenteB_nivel4.js',
 'etapa5_planejador_astar.js':'etapa5/etapa5_planejador_astar.js',
 'etapa7_execucao_jogador.js':'etapa5/etapa7_execucao_jogador.js',
 'etapa10a_posicionamento.js':'etapa5/etapa10a_posicionamento.js',
 'etapa11_posicionamento.js':'etapa5/etapa11_posicionamento.js',
 'etapa12_empurrao.js':'etapa5/etapa12_empurrao.js',
 'etapa12_env_fast.js':'etapa5/etapa12_env_fast.js',
 'neural_sensors.js':'neural/neural_sensors.js',
}
mod_src = {k: read(v) for k,v in mods.items()}
mod_hashes = {v: sha(mod_src[k]) for k,v in mods.items()}

# senseReal + NeuralInner extraidos VERBATIM do dagger_mapa_real_v6.js
v6 = read('neural/dagger_real/dagger_mapa_real_v6.js')
def extract(start, end):
    i = v6.index(start); j = v6.index(end, i); return v6[i:j]
sense_src = extract('function senseReal', 'function targetFromPath')
inner_src = extract('class NeuralInner', 'class StudentAgent')
forward_src = extract('function forward(genome', 'const {forward:forwardOld}')

core = r'''
'use strict';
// ===== core portado v6: modulos originais verbatim + shim =====
globalThis.__dirname=globalThis.__dirname||'.';
const __MAP_JSON__ = %MAP%;
const __modules = {}; const __cache = {};
function __define(name, fn){ __modules[name]=fn; }
function __require(name){
  const base = String(name).split('/').pop();
  if(base==='fs') return {readFileSync:()=>JSON.stringify(__MAP_JSON__), writeFileSync:()=>{throw new Error('fs indisponivel na build')}, existsSync:()=>false};
  if(base==='path') return {join:(...a)=>a.join('/')};
  if(base==='crypto') return {createHash:()=>({update(){return this},digest:()=>'stub'})};
  if(__cache[base]) return __cache[base].exports;
  const m = {exports:{}}; __cache[base]=m;
  __modules[base](m, m.exports, __require);
  return m.exports;
}
%MODS%
const {mulberry32,clamp,dist,HUMAN,BOX} = __require('etapa5_box_transport_env.js');
const {DOORS,wallAABBs,debris,W,H,T} = __require('etapa5_frenteB_nivel4.js');
const {FastEnvB} = __require('etapa12_env_fast.js');
const {Etapa12Agent} = __require('etapa12_empurrao.js');
const {rayAABB} = __require('neural_sensors.js');
const ARCH=[27,64,64,4];
const LAYERS=[];{let o=0;for(let i=0;i<3;i++){LAYERS.push({w:o,b:o+ARCH[i]*ARCH[i+1],inn:ARCH[i],out:ARCH[i+1]});o+=ARCH[i]*ARCH[i+1]+ARCH[i+1];}}
%FORWARD%
const V2_PARAMS = %V2%;
const GENOME = new Float32Array(%GENOME%);
const OBSTACLES = wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
%SENSE%
%INNER%
class StudentAgent extends Etapa12Agent{
  constructor(genome,dest){ super(V2_PARAMS,OBSTACLES,{w:W*T,h:H*T},dest); this.inner=new NeuralInner(genome); }
}
function scenario(seed){
  const rnd=mulberry32(seed),dest=DOORS[seed%2];let boxC;
  do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  return {seed,dest,boxC,agentPos,orientacao:seed%2===0?'norte':'sul'};
}
function makeEpisode(seed){
  const s=scenario(seed);
  const env=new FastEnvB({x:s.boxC.x-28,y:s.boxC.y-28,width:56,height:56},{...s.dest},s.agentPos,OBSTACLES.map(w=>({...w})));
  const agent=new StudentAgent(GENOME,{x:s.dest.x,y:s.dest.y});
  return {s,env,agent};
}
const FLOOR = __MAP_JSON__.data.map.layers.find(l=>l.name==='floor').data;
const WALLS = __MAP_JSON__.data.map.layers.find(l=>l.name==='walls').data;
const TREES = __MAP_JSON__.data.map.layers.find(l=>l.name==='trees').data;
if(typeof module!=='undefined' && module.exports){
  module.exports={forward,senseReal,NeuralInner,StudentAgent,makeEpisode,scenario,GENOME,ARCH,DOORS,W,H,T,wallAABBs,debris,OBSTACLES,HUMAN,BOX,dist};
}
'''
mods_js = '\n'.join(f"__define({json.dumps(k)}, function(module,exports,require){{\n{v}\n}});" for k,v in mod_src.items())
core = (core.replace('%MAP%', json.dumps(map_embed, separators=(',',':')))
  .replace('%MODS%', mods_js).replace('%FORWARD%', forward_src)
  .replace('%V2%', json.dumps(v2)).replace('%GENOME%', json.dumps(genome))
  .replace('%SENSE%', sense_src).replace('%INNER%', inner_src))
(OUT/'core_v6.js').write_text(core)

ui = r'''
// ===== UI celular (paisagem, toque) =====
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const hud=document.getElementById('hud');
let mode='ia', paused=false, ep=null, seed=31000000, wins=0,total=0,steps=0;
let fps=0,frames=0,fpsT=performance.now(),inferMs=0;
const joy={x:0,y:0,active:false,id:null}, aim={x:1,y:0,active:false,id:null};
function resize(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;}
addEventListener('resize',resize);resize();
function novo(s){ seed=s; ep=makeEpisode(seed); steps=0; }
novo(seed);
function fim(ok){ total++; if(ok)wins++; novo(seed+1); }
document.getElementById('btnIA').onclick=()=>{mode='ia';};
document.getElementById('btnHumano').onclick=()=>{mode='humano';};
document.getElementById('btnPausa').onclick=e=>{paused=!paused;e.target.textContent=paused?'Continuar':'Pausa';};
document.getElementById('btnNovo').onclick=()=>novo(seed+1);
function bindJoy(el,st){
  el.addEventListener('pointerdown',e=>{st.id=e.pointerId;st.active=true;el.setPointerCapture(e.pointerId);move(e);});
  el.addEventListener('pointermove',e=>{if(st.active&&e.pointerId===st.id)move(e);});
  const end=e=>{if(e.pointerId===st.id){st.active=false;st.x=0;st.y=0;}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  function move(e){const r=el.getBoundingClientRect();let dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
    const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}st.x=dx;st.y=dy;}
}
bindJoy(document.getElementById('joyL'),joy);
bindJoy(document.getElementById('joyR'),aim);
let last=performance.now(),acc=0;
function frame(now){
  requestAnimationFrame(frame);
  frames++; if(now-fpsT>=1000){fps=frames;frames=0;fpsT=now;}
  let dt=Math.min(0.1,(now-last)/1000); last=now;
  if(!paused){ acc+=dt;
    while(acc>=1/60){ acc-=1/60; steps++;
      let cmd;
      if(mode==='ia'){ const t0=performance.now(); cmd=ep.agent.act(ep.env); ep.env.dest={...ep.s.dest};
        inferMs=inferMs*0.9+(performance.now()-t0)*0.1; }
      else{ const face=(aim.active&&(aim.x||aim.y))?Math.atan2(aim.y,aim.x):ep.env.agent.face;
        cmd={vx:joy.x*HUMAN.speed,vy:joy.y*HUMAN.speed,face}; }
      ep.env.step(cmd);
      if(dist(ep.env.box,ep.s.dest)<=42){ fim(true); break; }
      if(steps>=120*60){ fim(false); break; }
    }
  }
  draw();
}
function draw(){
  const Wpx=cv.width,Hpx=cv.height,scale=Math.max(Wpx/900,Hpx/620);
  const camX=clamp(ep.env.agent.x,450/(scale/devicePixelRatio)*0+ (Wpx/scale)/2, W*T-(Wpx/scale)/2);
  const camY=clamp(ep.env.agent.y,(Hpx/scale)/2,H*T-(Hpx/scale)/2);
  ctx.setTransform(scale,0,0,scale,Wpx/2-camX*scale,Hpx/2-camY*scale);
  ctx.fillStyle='#3d6b35';ctx.fillRect(camX-Wpx/scale/2-64,camY-Hpx/scale/2-64,Wpx/scale+128,Hpx/scale+128);
  const x0=Math.max(0,Math.floor((camX-Wpx/scale/2)/T)),x1=Math.min(W-1,Math.ceil((camX+Wpx/scale/2)/T));
  const y0=Math.max(0,Math.floor((camY-Hpx/scale/2)/T)),y1=Math.min(H-1,Math.ceil((camY+Hpx/scale/2)/T));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const f=FLOOR[y*W+x],w=WALLS[y*W+x],tr=TREES[y*W+x];
    ctx.fillStyle=f?((x+y)%2?'#8a7a5c':'#94835f'):'#466f3a';
    ctx.fillRect(x*T,y*T,T,T);
    if(w){ctx.fillStyle='#5b4632';ctx.fillRect(x*T,y*T,T,T);ctx.fillStyle='#7a5f42';ctx.fillRect(x*T+4,y*T+4,T-8,T-8);}
    if(tr){ctx.fillStyle='#274d24';ctx.beginPath();ctx.arc(x*T+32,y*T+32,26,0,7);ctx.fill();}
  }
  for(const d of debris){ if(Math.abs(d.x+d.width/2-camX)>Wpx/scale/2+80||Math.abs(d.y+d.height/2-camY)>Hpx/scale/2+80)continue;
    ctx.fillStyle='#a67c44';ctx.fillRect(d.x,d.y,d.width,d.height);ctx.strokeStyle='#6e4f24';ctx.strokeRect(d.x,d.y,d.width,d.height);}
  // destino
  ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.beginPath();ctx.arc(ep.s.dest.x,ep.s.dest.y,42,0,7);ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.font='bold 20px sans-serif';ctx.fillText('PORTA '+(ep.s.orientacao==='norte'?'NORTE':'SUL'),ep.s.dest.x-52,ep.s.dest.y-52);
  // caixa alvo
  const b=ep.env.box;ctx.fillStyle='#c98f3d';ctx.fillRect(b.x-28,b.y-28,56,56);
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(b.x-28,b.y-28,56,56);
  // agente
  const a=ep.env.agent;
  ctx.fillStyle=mode==='ia'?'#2f9e44':'#1971c2';ctx.beginPath();ctx.arc(a.x,a.y,20,0,7);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#8a5a2b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(a.x,a.y);
  ctx.lineTo(a.x+Math.cos(a.face)*46,a.y+Math.sin(a.face)*46);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 15px sans-serif';ctx.fillText(mode==='ia'?'IA v6':'VOCÊ',a.x-22,a.y-28);
  ctx.setTransform(1,0,0,1,0,0);
  const st=ep.agent.mode+(ep.agent.sup?'/sup':'')+'/'+(ep.agent.inner?ep.agent.inner.state:'');
  hud.textContent=`Braains IA v6 (experimental, separada) • ${mode==='ia'?'IA jogando':'Você jogando'} • porta ${ep.s.orientacao} • seed ${seed} • ${(steps/60).toFixed(0)}s/120s • caixa→porta ${Math.round(dist(ep.env.box,ep.s.dest))}px • vitórias ${wins}/${total}${total?' ('+(100*wins/total).toFixed(0)+'%)':''} • ${fps} FPS • inferência+supervisor ${inferMs.toFixed(2)}ms • estado ${st}${paused?' • PAUSADO':''}`;
}
requestAnimationFrame(frame);
'''
html = f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Braains Two Houses — IA v6 experimental (build separada)</title>
<style>html,body{{margin:0;height:100%;overflow:hidden;background:#222;font-family:sans-serif;touch-action:none}}
#cv{{position:fixed;inset:0;width:100%;height:100%}}
#hud{{position:fixed;top:6px;left:6px;right:6px;color:#fff;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:10px;font-size:13px;z-index:3}}
#bar{{position:fixed;top:52px;left:6px;z-index:3;display:flex;gap:6px}}
button{{font-size:15px;padding:9px 13px;border-radius:10px;border:0;background:#ffd23f;font-weight:bold}}
.joy{{position:fixed;bottom:22px;width:118px;height:118px;border-radius:50%;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.5);z-index:3;touch-action:none}}
#joyL{{left:18px}}#joyR{{right:18px}}
.joy span{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:bold}}
@media(orientation:portrait){{#hud:after{{content:" — vire o celular (paisagem)";color:#ffd23f}}}}
</style></head><body>
<canvas id="cv"></canvas><div id="hud">carregando…</div>
<div id="bar"><button id="btnIA">IA v6</button><button id="btnHumano">Eu jogo</button><button id="btnPausa">Pausa</button><button id="btnNovo">Novo episódio</button></div>
<div class="joy" id="joyL"><span>MOVER</span></div><div class="joy" id="joyR"><span>MIRAR</span></div>
<script>
{core}
{ui}
</script></body></html>'''
(OUT/'build_v6_experimental.html').write_text(html)
meta = {'checkpoint':'neural/dagger_real/checkpoints/dagger_real_v6_r2_2026-12-16T09-47-42-807Z.json',
 'checkpointBytes':len(ckpt_raw),'checkpointSha256':sha(ckpt_raw),'genomeFloat32Sha256':genome_hash,
 'arch':ckpt['arch'],'genes':len(genome),'modulosVerbatimSha256':mod_hashes,
 'coreBytes':len(core.encode()),'coreSha256':sha(core),
 'htmlBytes':len(html.encode()),'htmlSha256':sha(html),
 'nota':'v6 = motor neural inner 27-64-64-4 dentro do supervisor Etapa12 (posicionamento A* + supervisor), igual ao simulador avaliado; nao e rede sozinha.'}
(OUT/'build_v6_meta.json').write_text(json.dumps(meta,indent=1))
print(json.dumps(meta,indent=1))
