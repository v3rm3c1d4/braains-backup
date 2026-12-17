// Frente B (Resp24): nivel 4 laboratorio isolado no mapa real Two Houses 2018.
// Geometria/debris/colisoes reais do JSON 2018 (walls gid!=0 = AABB 64px;
// demais debris = obstaculos estaticos 56/58px). Destino = tile interior
// logo apos a entrada da casa mais proxima (BFS em tiles livres desde a borda).
// Baseline: agente v2 SEM modificacoes, sem rota privilegiada (gap=null,
// alvo direto = destino). Fisica simplificada de laboratorio (mesmas
// constantes etapa5), NAO Box2D, NAO integrado a build. Limite 120s/episodio
// (mapa 2240x3648, Speed140). Sucesso: centro da caixa <=42px do destino.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {mulberry32,clamp,dist,HUMAN,BOX,BAT}=require('./etapa5_box_transport_env.js');
const JSON_PATH=path.join(__dirname,'..','recuperados','originais_usuario','iogamemaker-20180712-api-game-client-5a7fd59b.json');
const raw=fs.readFileSync(JSON_PATH);
const map=JSON.parse(raw).data.map;
const W=map.width,H=map.height,T=map.tilewidth; // 35x57, 64
const layer=n=>map.layers.find(l=>l.name===n);
const wallsData=layer('walls').data, debris=layer('debris').objects;
const solid=(x,y)=>x<0||y<0||x>=W||y>=H||wallsData[y*W+x]!==0;
// BFS tiles livres desde a borda = exterior; livre nao alcancado = interior
const bfs=new Int32Array(W*H).fill(-1); const q=[];
for(let x=0;x<W;x++)for(const y of [0,H-1])if(!solid(x,y)&&bfs[y*W+x]<0){bfs[y*W+x]=0;q.push([x,y]);}
for(let y=0;y<H;y++)for(const x of [0,W-1])if(!solid(x,y)&&bfs[y*W+x]<0){bfs[y*W+x]=0;q.push([x,y]);}
while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
  if(nx>=0&&ny>=0&&nx<W&&ny<H&&!solid(nx,ny)&&bfs[ny*W+nx]<0){bfs[ny*W+nx]=bfs[y*W+x]+1;q.push([nx,ny]);}}}
// entradas: tile livre exterior adjacente a interior? Interior so liga ao exterior
// por aberturas (portas) onde nao ha wall: logo BFS atravessa a porta e o interior
// tem bfs alto. Entrada = tile com gradiente: interior profundo comeco = tiles cujo
// bfs e minimo local dentro de regiao cercada. Aproximacao documentada: destino =
// centro do tile livre com bfs>=6 mais proximo da caixa (dentro da casa, apos entrada).
const wallAABBs=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(wallsData[y*W+x]!==0)
  wallAABBs.push({x:x*T+T/2,y:y*T+T/2,w:T,h:T});
function destFor(box){
  let best=null,bd=1e18;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(solid(x,y)||bfs[y*W+x]<6)continue;
    // exige cercado: >=3 vizinhos (8-dir) solidos ou bfs>=6 (interior, nao rua)
    let enc=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;
      const nx=x+dx,ny=y+dy; if(solid(nx,ny)||(nx>=0&&ny>=0&&nx<W&&ny<H&&bfs[ny*W+nx]>=6))enc++;}
    if(enc<6)continue;
    const c={x:x*T+T/2,y:y*T+T/2},d=dist(c,box);
    if(d<bd){bd=d;best={...c,tile:[x,y],bfs:bfs[y*W+x]};}
  }
  return best;
}
class EnvB{
  constructor(boxObj,dest,agentPos,obstacles){
    this.s={gap:null};this.t=0;this.dt=1/60;
    this.agent={x:agentPos.x,y:agentPos.y,vx:0,vy:0,face:0};
    this.box={x:boxObj.x+boxObj.width/2,y:boxObj.y+boxObj.height/2,vx:0,vy:0};
    this.dest=dest;this.walls=obstacles;this.collisions=0;this.pathLen=0;
    this.initBoxDist=dist(this.box,dest);
  }
  near(p,r){return this.walls.filter(w=>Math.abs(w.x-p.x)<r+w.w/2&&Math.abs(w.y-p.y)<r+w.h/2);}
  step(cmd){
    const dt=this.dt,a=this.agent,b=this.box;
    const k=1-Math.exp(-HUMAN.linearDamping*dt);
    a.vx+=(cmd.vx-a.vx)*k;a.vy+=(cmd.vy-a.vy)*k;a.face=cmd.face;
    const px=a.x,py=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;
    this.pathLen+=Math.hypot(a.x-px,a.y-py);
    a.x=clamp(a.x,HUMAN.r,W*T-HUMAN.r);a.y=clamp(a.y,HUMAN.r,H*T-HUMAN.r);
    for(const w of this.near(a,80)){ // circulo-AABB (mesma resolucao do env etapa5)
      const nx=clamp(a.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(a.y,w.y-w.h/2,w.y+w.h/2);
      let dx=a.x-nx,dy=a.y-ny;const d2=dx*dx+dy*dy;
      if(d2<HUMAN.r*HUMAN.r){if(!w._t){this.collisions++;w._t=true;}
        if(d2<1e-6){dx=0;dy=-1;}const d=Math.sqrt(d2)||1,pen=HUMAN.r-d;
        a.x+=dx/d*pen;a.y+=dy/d*pen;
        const vn=a.vx*dx/d+a.vy*dy/d;if(vn<0){a.vx-=vn*dx/d;a.vy-=vn*dy/d;}}
      else w._t=false;
    }
    const bk=Math.exp(-BOX.linearDamping*dt);b.vx*=bk;b.vy*=bk;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    b.x=clamp(b.x,BOX.half,W*T-BOX.half);b.y=clamp(b.y,BOX.half,H*T-BOX.half);
    for(const w of this.near(b,90)){
      const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x),oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
      if(ox>0&&oy>0){if(!w._bt){this.collisions++;w._bt=true;}
        if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}
      else w._bt=false;
    }
    for(const [cx,cy,r,str] of [[a.x,a.y,HUMAN.r,1.0],
        [a.x+Math.cos(a.face)*BAT.reach,a.y+Math.sin(a.face)*BAT.reach,BAT.r,0.85]]){
      const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
      let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
      if(d<r){if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
        const ux=dx/(d||1),uy=dy/(d||1),vn=a.vx*ux+a.vy*uy;
        if(vn>0){const tg=vn*str,cur=b.vx*ux+b.vy*uy;
          if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;}}
        if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}}
    }
    this.t+=dt;
  }
  boxDist(){return dist(this.box,this.dest);}
  success(){return this.boxDist()<=42;}
}
// Cenario3 (Etapa6): destinos = interior logo apos abertura real p/ rua central.
// Cenario2 (27,24)/(27,39) era slot de corredor, nao entrada da rua (parede ao norte da inferior) - invalidado p/ criterio de passagem, preservado.
const DOORS=[{tile:[11,25],x:11*T+T/2,y:25*T+T/2},{tile:[13,42],x:13*T+T/2,y:42*T+T/2}];
if(require.main===module){
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
// Cenario v2 (corrige v1 destino trivial, preservado como evidencia invalida):
// caixa nasce na rua central (tiles livres linhas 29-37), destino = centro de
// tile-porta real (parede dos dois lados) voltado p/ rua: (27,24) casa superior
// ou (27,39) casa inferior. Distancia inicial >400px garantida por construcao.
const N=50,episodes=[];
for(let i=0;i<N;i++){
  const seed=2400000+i,rnd=mulberry32(seed);
  const dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const boxObj={id:'rua-spawn',x:boxC.x-28,y:boxC.y-28,width:56,height:56};
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB(boxObj,dest,agentPos,obstacles);
  const agent=new Agent(v2);let steps=0;const MAX=60*120;
  while(steps<MAX&&!env.success()){env.step(agent.act(env));steps++;}
  const ep={seed,boxStart:{x:Math.round(boxC.x),y:Math.round(boxC.y)},
    dest:{x:dest.x,y:dest.y,tile:dest.tile},
    initDistance:Math.round(env.initBoxDist),success:env.success(),
    time:+(steps/60).toFixed(1),finalDistance:Math.round(env.boxDist()),
    collisions:env.collisions,stuck:agent.stuckEvents,repositions:agent.repositions};
  episodes.push(ep);console.log(JSON.stringify(ep));
}
const succ=episodes.filter(e=>e.success).length;
const out={runAt:new Date().toISOString(),frente:'B-nivel4-mapa-real-baseline-v2-cenario2-rua-para-porta',
  map:{w:W,h:H,tile:T,wallTiles:wallAABBs.length,debris:debris.length,
    jsonSha256:crypto.createHash('sha256').update(raw).digest('hex')},
  agent:'v2 sem modificacoes, sem rota privilegiada (alvo direto)',
  timeLimitSec:120,n:N,successes:succ,successRate:succ/N,
  meanFinalDistance:Math.round(episodes.reduce((s,e)=>s+e.finalDistance,0)/N),
  meanInitDistance:Math.round(episodes.reduce((s,e)=>s+e.initDistance,0)/N),
  episodes};
const file=path.join(__dirname,`etapa5_frenteB_nivel4_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('RESUMO',succ+'/'+N,'meanFinal',out.meanFinalDistance,'meanInit',out.meanInitDistance);
console.log('FILE',file,fs.statSync(file).size,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));

}
module.exports={EnvB,DOORS:typeof DOORS!=='undefined'?DOORS:null,wallAABBs,debris,W,H,T};
