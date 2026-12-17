#!/usr/bin/env python3
# Gera build móvel SEPARADA Resp22 (autorização [RESPOSTA DO CHATGPT 22]: zumbis visíveis + debug barricada):
# não substitui a Space validada braains-two-houses. Mapa/sprites = dados
# originais embutidos no prototipo_2b2 (JSON 2018); NPC = npc_3_3b_3_3c.js.
import re, pathlib
base = pathlib.Path(__file__).parent
proto = (base.parent / 'build_etapa2a/prototipo_2b2_colisao.html').read_text()
pdata = re.search(r'const P=(\{.*?\});const M=', proto, re.S).group(1)
npc = (base / 'npc_3_3b_3_3c.js').read_text().replace(
    "module.exports = { TILE, COLS, ROWS, PLAYER_SPEED, NPC_SPEED, BODY, BAT_PRICE_POINTS, RESET_POINTS, BAT_VISUAL, PUSH_FACTOR, rng, makeWorld, findPath, hitsWall, decideBatPurchase, BuilderNPC };", "")
corr = (base / 'correcao_etapa3_resp21.js').read_text()
corr = corr.replace("'use strict';","").split("module.exports=")[0]
# evitar redeclaração de consts já definidas pelo núcleo 3.3
corr = corr.replace("const TILE=64,COLS=35,ROWS=57,BODY=40,ZOMBIE_SPEED=145,HUMAN_SPEED=140;",
                    "const ZOMBIE_SPEED=145,HUMAN_SPEED=140;")
html = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Braains Two Houses — build separada Resp22 zumbis+barricada (experimental)</title>
<style>html,body{margin:0;height:100%;background:#111;overflow:hidden;font-family:system-ui;touch-action:none}
#c{display:block;width:100vw;height:100vh}
#dbg{position:fixed;top:6px;left:6px;right:6px;color:#fff;background:rgba(0,0,0,.55);font-size:12px;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre-wrap}
.joy{position:fixed;bottom:18px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.35)}
#jl{left:18px}#jr{right:18px}.knob{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.45)}</style></head>
<body><canvas id="c"></canvas><div id="dbg"></div>
<div class="joy" id="jl"><div class="knob"></div></div><div class="joy" id="jr"><div class="knob"></div></div>
<script>
const P=__PDATA__;
__NPC__
__CORR__
// ---- mundo a partir do JSON 2018 embutido ----
const M=P.map, layer=n=>M.layers.find(l=>l.name===n);
const walls=Uint8Array.from(layer('walls').data.map(v=>v?1:0));
const debris0=layer('debris').objects.map(o=>({id:o.id,x:o.x,y:o.y,w:o.width,h:o.height,gid:o.gid,rotation:o.rotation||0}));
const world=makeWorld(walls,debris0);
const imgs={}; for(const k in P.images){const i=new Image();i.src=P.images[k];imgs[k]=i;}
const tilesets=M.tilesets;
// fixture igual aos testes: 1o debris com corredor livre a leste (destino experimental, NAO historico)
let goal=null,spawn=null;
for(const d of [...world.debris].sort((a,b)=>a.id-b.id)){
  const gx=Math.floor((d.x+d.w/2)/64)+3, gy=Math.floor((d.y+d.h/2)/64);
  const sx=d.x-3*64, sy=d.y+d.h/2; let clear=gx<35&&!hitsWall(world,sx,sy)&&!hitsWall(world,d.x-22,d.y+d.h/2);
  for(let s=0;s<=192&&clear;s+=16) if(hitsWall(world,d.x+s+d.w/2,d.y+d.h/2,Math.min(d.w,d.h)/2-2)) clear=false;
  if(clear){goal=[gx,gy];spawn=[sx,sy];break;}
}
const npc=new BuilderNPC('npc1',spawn[0],spawn[1],'construtor');
npc.assign(world,goal,rng(99));
const buy=decideBatPurchase({points:npc.points,shopHasBat:true,alreadyHasBat:false});
const player={x:spawn[0],y:spawn[1]+160,ang:0,points:RESET_POINTS};
// zumbis visíveis Resp22: nascem longe (canto livre), perseguem jogador/NPC sem vibrar
const zombies=[new ZombieNPC('z1',112,112),new ZombieNPC('z2',2128,352),new ZombieNPC('z3',112,3400)];
let barStatus={status:'-',reason:'calculando'},barTimer=0;
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),dbg=document.getElementById('dbg');
function resize(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;}addEventListener('resize',resize);resize();
// joysticks: esquerdo move, direito mira (sensivel)
const joy={l:{x:0,y:0,id:null},r:{x:0,y:0,id:null}};
function bindJoy(el,k){const knob=el.firstElementChild;
 const set=t=>{const r=el.getBoundingClientRect(),cx=r.left+60,cy=r.top+60;let dx=(t.clientX-cx)/45,dy=(t.clientY-cy)/45;
  const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}joy[k].x=dx;joy[k].y=dy;knob.style.transform=`translate(${dx*35}px,${dy*35}px)`;};
 el.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];joy[k].id=t.identifier;set(t);},{passive:false});
 el.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===joy[k].id)set(t);},{passive:false});
 const end=e=>{for(const t of e.changedTouches)if(t.identifier===joy[k].id){joy[k]={x:0,y:0,id:null};knob.style.transform='';}};
 el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);}
bindJoy(document.getElementById('jl'),'l');bindJoy(document.getElementById('jr'),'r');
function drawTile(gid,dx,dy){if(!gid)return;let ts=null;for(const t of tilesets)if(gid>=t.firstgid)ts=t;
 const img=imgs[ts.name];if(!img||!img.complete)return;const i=gid-ts.firstgid;
 const sx=(i%ts.columns)*ts.tilewidth,sy=Math.floor(i/ts.columns)*ts.tileheight;
 ctx.drawImage(img,sx,sy,ts.tilewidth,ts.tileheight,dx,dy,ts.tilewidth,ts.tileheight);}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 // jogador: mesma velocidade JSON, colisao walls, empurra debris leve, taco sem colisao c/ parede
 const vx=joy.l.x*PLAYER_SPEED,vy=joy.l.y*PLAYER_SPEED;
 if(Math.hypot(joy.r.x,joy.r.y)>.15)player.ang=Math.atan2(joy.r.y,joy.r.x);
 else if(Math.hypot(vx,vy)>1)player.ang=Math.atan2(vy,vx);
 let nx=player.x+vx*dt,ny=player.y+vy*dt;
 if(!hitsWall(world,nx,player.y))player.x=nx; if(!hitsWall(world,player.x,ny))player.y=ny;
 for(const d of world.debris){const cx=d.x+d.w/2,cy=d.y+d.h/2;
  if(Math.abs(cx-player.x)<d.w/2+20&&Math.abs(cy-player.y)<d.h/2+20){
   const px=d.x+vx*dt*PUSH_FACTOR,py=d.y+vy*dt*PUSH_FACTOR;
   if(!hitsWall(world,px+d.w/2,py+d.h/2,Math.min(d.w,d.h)/2-2)){d.x=px;d.y=py;}}}
 npc.step(world,dt);
 const humans=[{id:'jogador',x:player.x,y:player.y},{id:'npc1',x:npc.x,y:npc.y}];
 for(const z of zombies)z.step(world,humans,dt);
 barTimer-=dt; if(barTimer<=0){barTimer=0.5;
  barStatus=barricadeStatus(world,{x:goal[0]*64-160,y:goal[1]*64+32},{x:goal[0]*64+224,y:goal[1]*64+32},[goal]);}
 const scale=Math.max(cv.width/900,cv.height/620);
 const camX=player.x-cv.width/scale/2,camY=player.y-cv.height/scale/2;
 ctx.setTransform(scale,0,0,scale,-camX*scale,-camY*scale);
 ctx.fillStyle='#222';ctx.fillRect(camX,camY,cv.width/scale,cv.height/scale);
 for(const name of ['floor','walls','trees']){const data=layer(name).data;
  for(let ty=0;ty<57;ty++)for(let tx=0;tx<35;tx++){const x=tx*64,y=ty*64;
   if(x<camX-64||y<camY-64||x>camX+cv.width/scale||y>camY+cv.height/scale)continue;
   drawTile(data[ty*35+tx],x,y);}}
 // destino experimental do construtor
 ctx.strokeStyle='#ff0';ctx.lineWidth=3;ctx.strokeRect(goal[0]*64,goal[1]*64,64,64);
 if(npc.path){ctx.strokeStyle='rgba(0,255,255,.7)';ctx.beginPath();
  npc.path.forEach((p,i)=>{const x=p[0]*64+32,y=p[1]*64+32;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}
 for(const d of world.debris){ctx.save();ctx.translate(d.x+d.w/2,d.y+d.h/2);ctx.rotate((d.rotation||0)*Math.PI/180);
  ctx.fillStyle=npc.target&&d.id===npc.target.id?'rgba(255,200,0,.85)':'rgba(160,110,60,.9)';
  ctx.fillRect(-d.w/2,-d.h/2,d.w,d.h);ctx.restore();}
 const man=imgs.man;
 const drawMan=(x,y,ang,label)=>{ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  if(man&&man.complete)ctx.drawImage(man,-20,-20,40,40);else{ctx.fillStyle='#0f0';ctx.fillRect(-20,-20,40,40);}
  // taco fixo 12x42, nao escala, sem colisao com parede
  ctx.fillStyle='#c89b5a';ctx.fillRect(14,-BAT_VISUAL.w/2,BAT_VISUAL.h,BAT_VISUAL.w);ctx.restore();
  ctx.fillStyle='#fff';ctx.font='13px system-ui';ctx.fillText(label,x-20,y-26);};
 drawMan(player.x,player.y,player.ang,'voce');
 drawMan(npc.x,npc.y,0,'NPC construtor');
 for(const z of zombies){ctx.save();ctx.translate(z.x,z.y);
  const zi=imgs.zombie; if(zi&&zi.complete)ctx.drawImage(zi,-20,-20,40,40);
  else{ctx.fillStyle='#3a3';ctx.fillRect(-20,-20,40,40);} ctx.restore();
  ctx.fillStyle='#8f8';ctx.font='13px system-ui';ctx.fillText('zumbi '+z.state,z.x-24,z.y-26);
  if(z.path){ctx.strokeStyle='rgba(0,255,0,.35)';ctx.beginPath();
   z.path.forEach((p,i)=>{const x=p[0]*16+8,y=p[1]*16+8;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}}
 const d=npc.debug||{};
 dbg.textContent='BUILD SEPARADA Resp22 experimental (zumbis+barricada) — validada nao substituida | vire o celular deitado\\n'+
  'NPC papel='+npc.role+' objetivo=empurrar debris p/ destino amarelo (experimental) alvo=debris#'+(d.target??'-')+
  ' estado='+npc.state+' caminho='+(d.routeTiles??0)+' tiles motivo='+(npc.log[npc.log.length-1]||'-')+
  '\\nBARRICADA destino amarelo: '+barStatus.status.toUpperCase()+' — '+barStatus.reason+
  '\\nZUMBIS: '+zombies.map(z=>z.id+' '+z.state+' alvo='+z.targetId+' flips='+z.flips).join(' | ')+
  '\\nPontos NPC='+npc.points+' compra taco: '+buy.reason+' | sem dash/stamina/combate/infeccao';
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
</script></body></html>
"""
out = html.replace('__PDATA__', pdata).replace('__NPC__', npc).replace('__CORR__', corr)
dest = base / 'build_separada_resp22.html'
dest.write_text(out)
print(dest, len(out.encode()))
