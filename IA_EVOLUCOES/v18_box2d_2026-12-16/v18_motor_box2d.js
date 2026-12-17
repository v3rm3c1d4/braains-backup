// v18 (2026-12-16 23:32, visual APROVADO Joao): copia v17 controlador/cenarios,
// fisica trocada p/ Box2D real (planck 1.5.1 vendor/, escala 30px=1m).
// Caixa original gira no proprio eixo: debris dynamic density3 friction1
// restitution0.1 linearDamping5 angularDamping1 fixedRotation=false sleep
// (valores build Two Houses/visual v18). Agente 40x40 density3 fric/rest0.01
// damp5/1 (JSON Human). Taco 12x42 density1 friction0 restitution1 damp1/1
// (JSON bat), soldado a frente do agente, colide SO debris (sem parede/arvore,
// regra Joao), contato fora do centro gera torque real. Falha=0, centro<=22px.
// v17/v16/checkpoints intactos. Numeros v17 (sem rotacao) INVALIDOS p/ v18.
// v17 (2026-12-16): copia v16, correcao porta 14,14: side/recovery anti-trava
// valia so interior ou stage0 (movel grande); agente preso no spawn leste
// (stage99, fora) nunca destravava: 5/7 falhas gen10 batContact0. Agora vale
// tambem movel pequeno fora e longe da porta (>560px). Movel grande intacto
// (gate w/h<=80). Sem geometria inventada, sem gen nova.
// v16 (2026-12-16): copia do v15, correcoes isoladas movel grande + porta 14,14.
// Geometria JSON: id149 128x56 centro(352,1703) fundo1731 encosta parede sul
// (topo tile27=1728); stand oeste antigo x=262 na margem da parede oeste
// (agente raio20, centro min276) + corredor oeste ocupado id15/17 => contato
// taco escolhido 0. Correcao stages: pull leste ate centro448 (corredor row22
// x384-512 exige centro448), pull norte alinhado x448 ate y=porta+22 (parar
// antes de empurrar id153), contorno norte/oeste (370,1287)->(330,1287)->
// (330,y)->stand oeste, empurra leste c/ correcao norte p/ centro do vao.
// Pull = taco atras do movel (face p/ movel, agente recua, contato transfere
// velocidade). Porta 14,14: interior x960-1152 y832-1024, id3 56x56
// centro(997,958), gap fisico norte do movel 34px (896-930), agente 40 passa
// espremido; causas 0%: (a) A* tiles selava unico corredor, planner escolhia
// empurrar leste primeiro; (b) nav longe caia no fallback e travava na parede.
// Correcoes: planner aceita stand interior se agente alcanca tile da porta
// (gap fisico), nav longe rota p/ fora do vao antes da entrada fisica por
// waypoints deslocados p/ lado livre. Falha=0 mantido. Sem gen nova/treino.
// v15 (2026-12-16): copia do v14_motor_taco.js com UMA correcao de pontuacao:
// FALHA = 0 pontos. So selado + centro do vao <=22px pontua (700-14*desvio+300).
// Divergencias estruturais conhecidas registradas (teste mecanica isolado):
//  - movel grande real 128x56 (id149) colado parede: 0/25 anterior e 0/25 gen010.
//  - porta 14,14: 0% (0/25 anterior, 0/25 gen010). Falha estrutural, nao resolvida aqui.
// Fisica/cenarios/objetos inalterados vs v14. Lab dt1/60 AABB sem rotacao, nao Box2D.
// v14 TACO FISICO (visual aprovado Joao 2026-12-16 21:30): taco 12x42 a frente/centro,
// sem colisao parede/arvore, SO contato do taco transfere velocidade ao movel (corpo nao empurra),
// contato atras do movel arrasta p/ fora da parede (pull do visual). Pontos centro ate 1000.
// Base v13/v12 planner/quartos/objetos reais intactos; gen contaminada sem taco NAO usada.
// v12 MOVEIS GRANDES REAIS Etapa12A (ChatGPT backup7 2026-12-16 14:54).
// Base v11 intacta; nova versao: planejador ciente do footprint real
// (128x56 ocupa 2 tiles), descolamento da parede por empurrao de canto
// (stand sul invalido: movel colado na parede sul do quarto 8,21),
// transporte alinhado ate a porta. Cenario/fisica/criterio verbatim.
// Base v9 quartos reais: cenario/fisica/criterio verbatim; muda SO controle.
// Correcoes: (1) sinal da correcao lateral estava invertido (empurrava o
// movel p/ longe do alinhamento; portas 29,42 e 14,14 selavam 0%);
// (2) etapa so conclui com desvio lateral <=28px, senao replana;
// (3) watchdog: movel parado >6s -> replana do estado atual (sem loop
// nav/push de 100s); (4) velocidade cai com distancia restante.
// v9 QUARTOS REAIS — correcao Joao 2026-12-16 14:17.
// SOMENTE cenario que existe no jogo: mapa Two Houses JSON jul/2018
// (35x57, tile 64px, layer walls 315 tiles, layer debris 53 objetos com
// x/y/width/height/gid/rotation EXATOS do JSON, todos soltos/empurraveis).
// NENHUM quarto/parede/movel/caixa inventado, nenhum tamanho arredondado
// p/ tile, nenhuma posicao sorteada de movel. Unica variacao entre
// episodios: ponto do agente dentro da regiao de spawn ORIGINAL do JSON
// (x722 y1936 600x200) e qual porta interna real (gargalo topologico
// parede-nada-parede que desconecta um quarto real). Tempo = preparacao
// original 118s. Humano 40x40 Speed140 damping5 (JSON), taco alcance 30
// sem colisao com parede (regra Joao). Fisica lab dt1/60, NAO Box2D;
// colisao do movel usa AABB width/height exatos (rotacao original fica
// no visual/dados; limitacao declarada, geometria nao inventada).
// Sucesso: flood-fill nao chega da rua/spawn ao interior do quarto
// (porta selada de verdade) E agente dentro do abrigo.
// Anterior: movel mais perto da porta (qualquer um), forca total sempre,
// sem troca se travar. Atual (treinado): so movel que ja esta dentro do
// quarto real, escolha por distancia+tamanho, forca cai perto da porta,
// troca de movel se travar.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const JSON_PATH=path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json');
const raw=fs.readFileSync(JSON_PATH);
const data=JSON.parse(raw).data,map=data.map;
const W=map.width,H=map.height,T=map.tilewidth;
const layer=n=>map.layers.find(l=>l.name===n);
const wallsData=layer('walls').data,debrisOrig=layer('debris').objects;
const SPAWN=data.variables.spawn.default;
const PREP=data.variables['@timePreoutbreak'].default;
console.assert(W===35&&H===57&&T===64,'mapa nao e Two Houses 35x57 tile64');
console.assert(wallsData.filter(x=>x).length===315,'walls != 315');
console.assert(debrisOrig.length===53,'debris != 53');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const wallAABBs=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(wallsData[y*W+x])
  wallAABBs.push({x:x*T+32,y:y*T+32,w:T,h:T});
const solid=(x,y)=>x<0||y<0||x>=W||y>=H||wallsData[y*W+x]!==0;
// --- detector de portas reais: gargalo que desconecta quarto ---
function components(blocked){
  const comp=new Int32Array(W*H).fill(-1),sizes=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(solid(x,y)||blocked.has(x+','+y)||comp[y*W+x]>=0)continue;
    const id=sizes.length,q=[[x,y]];comp[y*W+x]=id;let n=0;
    while(q.length){const[cx,cy]=q.pop();n++;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=cx+dx,ny=cy+dy;
        if(nx<0||ny<0||nx>=W||ny>=H||solid(nx,ny)||blocked.has(nx+','+ny)||comp[ny*W+nx]>=0)continue;
        comp[ny*W+nx]=id;q.push([nx,ny]);}}
    sizes.push(n);}
  return{comp,sizes};
}
const baseComp=components(new Set());
const DOORS=[];
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(solid(x,y))continue;
  const L=solid(x-1,y),R=solid(x+1,y),U=solid(x,y-1),D=solid(x,y+1);
  if(!((L&&R)||(U&&D)))continue; // parede-nada-parede
  const f=components(new Set([x+','+y]));
  if(f.sizes.length<=baseComp.sizes.length)continue; // nao desconecta = nao e porta de abrigo
  let small=-1;for(let i=0;i<f.sizes.length;i++)
    if(f.sizes[i]>2&&(small<0||f.sizes[i]<f.sizes[small]))small=i;
  const interiorTiles=[];
  for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++)
    if(f.comp[ty*W+tx]===small)interiorTiles.push([tx,ty]);
  if(interiorTiles.length<8||interiorTiles.length>60)continue;
  DOORS.push({tile:[x,y],x:x*T+32,y:y*T+32,interiorTiles,
    interiorSet:new Set(interiorTiles.map(t=>t[0]+','+t[1]))});
}
DOORS.sort((a,b)=>b.interiorTiles.length-a.interiorTiles.length);
// quartos reais unicos (mesmo interior = mesma porta logica; mantem a maior lista)
const ROOMS=[];const seenInterior=new Set();
for(const d of DOORS){
  const k=[...d.interiorSet].sort().join('|');
  if(seenInterior.has(k))continue;seenInterior.add(k);ROOMS.push(d);
}
// --- simulacao: estado inicial EXATO do JSON ---
function initialState(seed,roomIdx){
  const rnd=mulberry32(seed);
  const boxes=debrisOrig.map(d=>({id:d.id,gid:d.gid,name:d.name||'',
    x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0,vx:0,vy:0}));
  const agent={x:SPAWN.x+40+rnd()*(SPAWN.width-80),
               y:SPAWN.y+40+rnd()*(SPAWN.height-80),vx:0,vy:0,face:0};
  return{boxes,agent,room:ROOMS[roomIdx%ROOMS.length],t:0,moved:new Set()};
}
const planck=require('./vendor/planck-1.5.1.js');
const PX=30; // px por metro Box2D
const CAT={WALL:1,DEBRIS:2,AGENT:4,BAT:8};
class Sim{
  constructor(st){
    this.st=st;
    const world=this.world=new planck.World({gravity:new planck.Vec2(0,0)});
    // paredes reais 315 tiles estaticas
    const wallBody=world.createBody({type:'static'});
    for(const w of wallAABBs)
      wallBody.createFixture(planck.Box(32/PX,32/PX,new planck.Vec2(w.x/PX,w.y/PX),0),
        {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
    this.bodies=new Map();
    for(const b of st.boxes){
      const body=world.createBody({type:'dynamic',position:new planck.Vec2(b.x/PX,b.y/PX),
        angle:(+b.rotation||0)*Math.PI/180,linearDamping:5,angularDamping:1,
        fixedRotation:false,allowSleep:true});
      body.createFixture(planck.Box(b.w/2/PX,b.h/2/PX),
        {density:3,friction:1,restitution:.1,filterCategoryBits:CAT.DEBRIS,
         filterMaskBits:CAT.WALL|CAT.DEBRIS|CAT.AGENT|CAT.BAT});
      body.setUserData({kind:'debris',id:b.id});
      this.bodies.set(b.id,body);
    }
    const a=st.agent;
    this.agentBody=world.createBody({type:'dynamic',position:new planck.Vec2(a.x/PX,a.y/PX),
      linearDamping:5,angularDamping:1,fixedRotation:true,allowSleep:false});
    this.agentBody.createFixture(planck.Box(20/PX,20/PX),
      {density:3,friction:.01,restitution:.01,filterCategoryBits:CAT.AGENT,
       filterMaskBits:CAT.WALL|CAT.DEBRIS});
    this.agentBody.setUserData({kind:'agent'});
    // taco fisico 12x42 a frente (centro +33px), soldado ao agente
    this.batBody=world.createBody({type:'dynamic',position:new planck.Vec2((a.x+33)/PX,a.y/PX),
      linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
    this.batBody.createFixture(planck.Box(21/PX,6/PX),
      {density:1,friction:0,restitution:1,filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
    this.batBody.setUserData({kind:'bat'});
    world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},
      this.agentBody,this.batBody,new planck.Vec2((a.x+33)/PX,a.y/PX)));
    world.on('begin-contact',c=>{
      const ua=c.getFixtureA().getBody().getUserData(),ub=c.getFixtureB().getBody().getUserData();
      if(!ua||!ub)return;
      const kinds=[ua.kind,ub.kind];
      if(kinds.includes('bat')&&kinds.includes('debris')){
        const id=ua.kind==='debris'?ua.id:ub.id;
        st.batContact=(st.batContact||0)+1;
        if(st.chosenId===id){st.batContactChosen=(st.batContactChosen||0)+1;st.batPush=(st.batPush||0)+1;}
        st.moved.add(id);
      }
    });
    this.sync();
  }
  sync(){
    const a=this.st.agent,ap=this.agentBody.getPosition();
    a.x=ap.x*PX;a.y=ap.y*PX;
    const av=this.agentBody.getLinearVelocity();a.vx=av.x*PX;a.vy=av.y*PX;
    for(const b of this.st.boxes){
      const body=this.bodies.get(b.id),pos=body.getPosition(),vel=body.getLinearVelocity();
      const nx=pos.x*PX,ny=pos.y*PX;
      if(Math.hypot(nx-b.x,ny-b.y)>.5)this.st.moved.add(b.id);
      b.x=nx;b.y=ny;b.vx=vel.x*PX;b.vy=vel.y*PX;
      b.angle=body.getAngle();b.angVel=body.getAngularVelocity();
    }
  }
  step(cmd){
    const dt=1/60,a=this.st.agent;
    a.face=cmd.face;
    // agente: velocidade alvo cmd (Speed140), gira p/ face (taco soldado gira junto)
    this.agentBody.setLinearVelocity(new planck.Vec2(cmd.vx/PX,cmd.vy/PX));
    this.agentBody.setAngle(cmd.face);
    this.agentBody.setAngularVelocity(0);
    this.world.step(dt,8,3);
    this.sync();
    this.st.t+=dt;
  }
}
function sealed(st){
  // tile bloqueado se movel real cobre o centro expandido p/ corpo 40
  const blocked=new Set();
  for(const b of st.boxes){
    const ca=Math.abs(Math.cos(b.angle||0)),sa=Math.abs(Math.sin(b.angle||0));
    const ew=(b.w*ca+b.h*sa)/2,eh=(b.w*sa+b.h*ca)/2; // extensao rotacionada real
    const x0=Math.floor((b.x-ew-16)/T),x1=Math.floor((b.x+ew+16)/T);
    const y0=Math.floor((b.y-eh-16)/T),y1=Math.floor((b.y+eh+16)/T);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
      if(Math.abs(x*T+32-b.x)<ew+16&&Math.abs(y*T+32-b.y)<eh+16)
        blocked.add(x+','+y);}
  const f=components(blocked);
  const spawnTile=[Math.floor((SPAWN.x+SPAWN.width/2)/T),Math.floor((SPAWN.y+SPAWN.height/2)/T)];
  // movel sobre o tile central do spawn nao abre passagem: rua = comp do
  // tile livre mais perto do centro do spawn (antes comp=-1 => sealed=false)
  let streetComp=f.comp[spawnTile[1]*W+spawnTile[0]];
  if(streetComp<0)outer:for(let r=1;r<12;r++)
    for(let y=spawnTile[1]-r;y<=spawnTile[1]+r;y++)
    for(let x=spawnTile[0]-r;x<=spawnTile[0]+r;x++)
      if(x>=0&&y>=0&&x<W&&y<H&&f.comp[y*W+x]>=0){streetComp=f.comp[y*W+x];break outer;}
  const agentTile=Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T);
  const agentInside=st.room.interiorSet.has(agentTile);
  const interiorReached=st.room.interiorTiles.some(([x,y])=>f.comp[y*W+x]===streetComp);
  return{sealed:!interiorReached,agentInside};
}

// --- atual: planejador de empurrao no grid real (tiles 64, paredes/moveis
// reais como bloqueios). Estado = tile do movel + tile do agente (Sokoban).
function blockedSets(st,chosen,door){
  const agentBlocked=new Set(),boxBlocked=new Set();
  for(const b of st.boxes){if(b===chosen)continue;
    if(door&&dist(b,door)>460)continue;
    for(let y=Math.floor((b.y-b.h/2)/T);y<=Math.floor((b.y+b.h/2)/T);y++)
    for(let x=Math.floor((b.x-b.w/2)/T);x<=Math.floor((b.x+b.w/2)/T);x++)
      if(Math.abs(x*T+32-b.x)<b.w/2&&Math.abs(y*T+32-b.y)<b.h/2)
        agentBlocked.add(x+','+y);
    for(let y=Math.floor((b.y-b.h/2)/T);y<=Math.floor((b.y+b.h/2)/T);y++)
    for(let x=Math.floor((b.x-b.w/2)/T);x<=Math.floor((b.x+b.w/2)/T);x++)
      if(Math.abs(x*T+32-b.x)<(b.w+chosen.w)/2-10&&Math.abs(y*T+32-b.y)<(b.h+chosen.h)/2-10)
        boxBlocked.add(x+','+y);}
  return{agentBlocked,boxBlocked};
}
function astarTiles(sx,sy,tx,ty,blocked){
  if(solid(tx,ty)||blocked.has(tx+','+ty))return null;
  const open=[{x:sx,y:sy,g:0,f:0,p:null}],seen=new Map([[sy*W+sx,0]]);
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
    const c=open.splice(bi,1)[0];
    if(c.x===tx&&c.y===ty){const p=[];let n=c;while(n){p.push([n.x,n.y]);n=n.p;}return p.reverse();}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.x+dx,ny=c.y+dy;
      if(solid(nx,ny)||blocked.has(nx+','+ny))continue;
      const g=c.g+1,k=ny*W+nx;if(seen.has(k)&&seen.get(k)<=g)continue;
      seen.set(k,g);open.push({x:nx,y:ny,g,f:g+Math.abs(nx-tx)+Math.abs(ny-ty),p:c});}}
  return null;
}

function aabbLivre(st,chosen,cx,cy,w,h){
  for(let ty=Math.floor((cy-h/2)/T);ty<=Math.floor((cy+h/2)/T);ty++)
  for(let tx=Math.floor((cx-w/2)/T);tx<=Math.floor((cx+w/2)/T);tx++){
    if(!solid(tx,ty))continue;
    const ox=(w/2+32)-Math.abs(cx-(tx*T+32)),oy=(h/2+32)-Math.abs(cy-(ty*T+32));
    if(ox>2&&oy>2)return false;}
  for(const b of st.boxes){if(b===chosen)continue;
    if(Math.abs(cx-b.x)<(w+b.w)/2-4&&Math.abs(cy-b.y)<(h+b.h)/2-4)return false;}
  return true;}
function sokobanPlan(st,chosen,door){
  const{agentBlocked,boxBlocked}=blockedSets(st,chosen,door);
  const start=[Math.round((chosen.x-32)/T),Math.round((chosen.y-32)/T)];
  const goal=door.tile;
  const agentStart=[Math.floor(st.agent.x/T),Math.floor(st.agent.y/T)];
  const key=(b,a)=>b[0]+','+b[1]+'|'+a[0]+','+a[1];
  const open=[{b:start,a:agentStart,g:0,path:[]}];
  const seen=new Set([key(start,agentStart)]);
  while(open.length){
    let bi=0;for(let i=1;i<open.length;i++)
      if(open[i].g+Math.abs(open[i].b[0]-goal[0])+Math.abs(open[i].b[1]-goal[1])<
         open[bi].g+Math.abs(open[bi].b[0]-goal[0])+Math.abs(open[bi].b[1]-goal[1]))bi=i;
    const c=open.splice(bi,1)[0];
    if(c.b[0]===goal[0]&&c.b[1]===goal[1])return c.path;
    if(c.g>40)continue;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const dest=[c.b[0]+dx,c.b[1]+dy],stand=[c.b[0]-dx,c.b[1]-dy];
      const grande=chosen.w>80||chosen.h>80;
      if(grande?!aabbLivre(st,chosen,dest[0]*T+32,dest[1]*T+32,chosen.w,chosen.h)
               :(solid(dest[0],dest[1])||boxBlocked.has(dest[0]+','+dest[1])))continue;
      if(solid(stand[0],stand[1])||agentBlocked.has(stand[0]+','+stand[1]))continue;
      if(grande&&!aabbLivre(st,chosen,stand[0]*T+32,stand[1]*T+32,36,36))continue;
      // alcance do agente: movel solto nao e parede (empurra no caminho);
      // so o movel escolhido bloqueia. Stand ocupado por outro movel ja barrado acima.
      const blocked=new Set();
      for(let by=c.b[1]-1;by<=c.b[1]+1;by++)for(let bx=c.b[0]-1;bx<=c.b[0]+1;bx++)
        if(Math.abs(bx*T+32-(c.b[0]*T+32))<chosen.w/2+10&&
           Math.abs(by*T+32-(c.b[1]*T+32))<chosen.h/2+10)blocked.add(bx+','+by);
      blocked.delete(stand[0]+','+stand[1]); // stand adjacente ao footprint e alcancavel
      if(!astarTiles(c.a[0],c.a[1],stand[0],stand[1],blocked)&&
         !(door.interiorSet.has(stand[0]+','+stand[1])&&
           Math.abs(chosen.x-door.x)<chosen.w/2+54&&Math.abs(chosen.y-door.y)<chosen.h/2+54&&
           astarTiles(c.a[0],c.a[1],goal[0],goal[1],blocked)))continue; // movel sobre o vao: gap fisico, tiles selam, corpo passa de lado
      const na=c.b,nk=key(dest,na);
      if(seen.has(nk))continue;seen.add(nk);
      open.push({b:dest,a:na,g:c.g+1,path:c.path.concat([{dir:[dx,dy],dest,stand}])});
    }
  }
  return null;
}
function runAtual(seed,roomIdx,cfg,trace){
  const st=initialState(seed,roomIdx),sim=new Sim(st),door=st.room;
  const inside=st.boxes.filter(b=>door.interiorSet.has(Math.floor(b.x/T)+','+Math.floor(b.y/T)))
    .sort((a,b)=>(dist(a,door)+cfg.sizeW*(Math.abs(a.w-64)+Math.abs(a.h-64)))-
                  (dist(b,door)+cfg.sizeW*(Math.abs(b.w-64)+Math.abs(b.h-64))));
  let chosen=null,plan=null;
  if(cfg.forceId){chosen=st.boxes.find(b=>b.id===cfg.forceId);
    plan=sokobanPlan(st,chosen,door)||[];}
  else for(const b of inside){plan=sokobanPlan(st,b,door);if(plan){chosen=b;break;}}
  if(!chosen)return{ok:false,t:0,door:door.tile,chosenId:inside[0]?inside[0].id:-1,
    chosenSize:inside[0]?[inside[0].w,inside[0].h]:[0,0],moved:0,semPlano:true};
  st.chosenId=chosen.id;
  let stepIdx=0,phase='nav',phaseT=0,cmd={vx:0,vy:0,face:0},replans=0;
  const initPos={x:chosen.x,y:chosen.y};let minY=chosen.y,maxDisp=0,transporte=false;
  let stage=cfg.forceId?0:99,stageT=0,cornerUntil=0;const stageTimeouts=[];
  const eastEdge=(Math.max(...door.interiorTiles.map(t=>t[0]))+1)*T;
  const metrics=()=>({retiradaParede:minY<=initPos.y-70,
    transporte,alinhamentoFinal:Math.abs(chosen.y-door.y)<=28,
    deslocamentoMax:Math.round(maxDisp),minY:Math.round(minY),
    posInicial:[Math.round(initPos.x),Math.round(initPos.y)],
    posFinal:[Math.round(chosen.x),Math.round(chosen.y)],centroDist:Math.round(Math.hypot(chosen.x-door.x,chosen.y-door.y)),anguloDeg:Math.round(((chosen.angle||0)*180/Math.PI)%360),batContact:st.batContactChosen||0,batPush:st.batPush||0,stageTimeouts});
  let wdRef={x:chosen.x,y:chosen.y},wdT=0;
  let agRef=null,agRefT=0,sideUntil=0,sideSign=1,recoveryUntil=0,recoverySign=1;
  const navCmd=(target,avoidBox)=>{
    // navegacao: TODOS moveis reais bloqueiam caminho (soltos, mas nao atravessa)
    const agentBlocked=new Set();
    for(let y=Math.floor((chosen.y-chosen.h/2-22)/T);y<=Math.floor((chosen.y+chosen.h/2+22)/T);y++)
    for(let x=Math.floor((chosen.x-chosen.w/2-22)/T);x<=Math.floor((chosen.x+chosen.w/2+22)/T);x++)
      agentBlocked.add(x+','+y);
    for(const b of st.boxes){if(b===chosen)continue;
      for(let y=Math.floor((b.y-b.h/2)/T);y<=Math.floor((b.y+b.h/2)/T);y++)
      for(let x=Math.floor((b.x-b.w/2)/T);x<=Math.floor((b.x+b.w/2)/T);x++)
        if(Math.abs(x*T+32-b.x)<b.w/2+14&&Math.abs(y*T+32-b.y)<b.h/2+14)
          agentBlocked.add(x+','+y);}
    agentBlocked.delete(Math.floor(target.x/T)+','+Math.floor(target.y/T));
    if(avoidBox)agentBlocked.add(Math.round((chosen.x-32)/T)+','+Math.round((chosen.y-32)/T));
    let path=astarTiles(Math.floor(st.agent.x/T),Math.floor(st.agent.y/T),
      Math.floor(target.x/T),Math.floor(target.y/T),agentBlocked);
    // agente fora + alvo dentro + perto do vao: entrada fisica pelo vao
    // (A* tiles pode mandar rota longa/cortar canto e travar na parede)
    const chosenNoVao=Math.abs(chosen.x-door.x)<chosen.w/2+54&&Math.abs(chosen.y-door.y)<chosen.h/2+54;
    const _cx=door.interiorTiles.reduce((a,t)=>a+t[0]*T+32,0)/door.interiorTiles.length;
    const _cy=door.interiorTiles.reduce((a,t)=>a+t[1]*T+32,0)/door.interiorTiles.length;
    const _ix=Math.abs(_cx-door.x)>=Math.abs(_cy-door.y)?Math.sign(_cx-door.x):0,_iy=_ix?0:Math.sign(_cy-door.y);
    const _proj=(st.agent.x-door.x)*_ix+(st.agent.y-door.y)*_iy; // <40: agente do lado de fora do vao
    if((chosenNoVao||chosen.w>80||chosen.h>80)&&_proj<40&&!door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))&&
       door.interiorSet.has(Math.floor(target.x/T)+','+Math.floor(target.y/T))&&
       dist(st.agent,door)<560)path=null;
    if(!path&&chosenNoVao&&!door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))&&
       door.interiorSet.has(Math.floor(target.x/T)+','+Math.floor(target.y/T))&&
       dist(st.agent,door)>=500){
      const cx=door.interiorTiles.reduce((a,t)=>a+t[0]*T+32,0)/door.interiorTiles.length;
      const cy=door.interiorTiles.reduce((a,t)=>a+t[1]*T+32,0)/door.interiorTiles.length;
      const ix=Math.abs(cx-door.x)>=Math.abs(cy-door.y)?Math.sign(cx-door.x):0,iy=ix?0:Math.sign(cy-door.y);
      return navCmd({x:door.x-ix*150,y:door.y-iy*150},avoidBox);}
    let wp=null;
    if(!path){
      // grid selou o unico corredor (movel expandido), mas ha gap fisico:
      // waypoint pelo vao deslocado p/ lado livre, depois interior, depois alvo
      const agentIn=door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T));
      const targetIn=door.interiorSet.has(Math.floor(target.x/T)+','+Math.floor(target.y/T));
      if((chosenNoVao||chosen.w>80||chosen.h>80)&&_proj<40&&!agentIn&&targetIn&&dist(st.agent,door)<560){
        const cx=door.interiorTiles.reduce((a,t)=>a+t[0]*T+32,0)/door.interiorTiles.length;
        const cy=door.interiorTiles.reduce((a,t)=>a+t[1]*T+32,0)/door.interiorTiles.length;
        const ix=Math.abs(cx-door.x)>=Math.abs(cy-door.y)?Math.sign(cx-door.x):0,iy=ix?0:Math.sign(cy-door.y);
        const lado=(Math.abs(ix)>Math.abs(iy))?(chosen.y>=door.y?-14:14):0;
        const ladoX=(Math.abs(iy)>=Math.abs(ix))?(chosen.x>=door.x?-14:14):0;
        const wps=[{x:door.x-ix*115+ladoX,y:door.y-iy*115+lado},
                   {x:door.x+ix*10+ladoX,y:door.y+iy*10+lado},
                   {x:door.x+ix*120+ladoX,y:door.y+iy*120+lado},target];
        const proj=(st.agent.x-door.x)*ix+(st.agent.y-door.y)*iy;
        const ekey=door.tile.join(',')+'|'+Math.floor(target.x/T)+','+Math.floor(target.y/T);
        if(!st._entry||st._entry.key!==ekey)st._entry={key:ekey,idx:0};
        if(st._entry.idx===0&&dist(st.agent,wps[0])<=40)st._entry.idx=1;
        if(st._entry.idx===1&&(proj>=40||dist(st.agent,wps[1])<=40))st._entry.idx=2;
        if(st._entry.idx===2&&(proj>=110||dist(st.agent,wps[2])<=40))st._entry.idx=3;
        wp=wps[st._entry.idx];wp.entry=true;
      }
    }
    if(!wp&&!path){ // movel solto nao e parede: rota so paredes
      const onlyBox=new Set();
      if(avoidBox)onlyBox.add(Math.round((chosen.x-32)/T)+','+Math.round((chosen.y-32)/T));
      onlyBox.delete(Math.floor(target.x/T)+','+Math.floor(target.y/T));
      path=astarTiles(Math.floor(st.agent.x/T),Math.floor(st.agent.y/T),
        Math.floor(target.x/T),Math.floor(target.y/T),onlyBox);}
    if(!wp){wp=target;
      if(path&&path.length>1){const t=path[1];wp={x:t[0]*T+32,y:t[1]*T+32};}
      if(path&&path.length<=1)wp=target;}
    const d=dist(st.agent,wp)||1;
    return{vx:(wp.x-st.agent.x)/d*140,vy:(wp.y-st.agent.y)/d*140,
      face:dist(st.agent,chosen)>(cfg.batNavDist||220)?Math.atan2(wp.y-st.agent.y,wp.x-st.agent.x):Math.atan2(st.agent.y-chosen.y,st.agent.x-chosen.x)}; // longe: taco frente empurra bloqueio; perto: taco p/ tras nao estraga plano
  };
  for(let s=0;s<PREP*60;s++){
    if(s%6===0){
      phaseT+=.1;wdT+=.1;
      if((stage===0||stage>=4)&&phase==='nav'&&st.t>sideUntil){
        if(!agRef||st.t-agRefT>=2){
          if(agRef&&dist(st.agent,agRef)<8&&st.t>4){sideSign*=-1;sideUntil=st.t+.9;}
          agRef={x:st.agent.x,y:st.agent.y};agRefT=st.t;}}
      if(wdT>=6){const movedWd=dist(chosen,wdRef);wdRef={x:chosen.x,y:chosen.y};wdT=0;
        if(stage>=4&&movedWd<10&&stepIdx<plan.length){replans++;
          recoverySign*=-1;recoveryUntil=st.t+(cfg.recoveryT||1.6);
          const np=sokobanPlan(st,chosen,door);
          if(np&&np.length){plan=np;stepIdx=0;}
          phase='nav';phaseT=0;if(replans>24)break;}}
      if(stage<4){stageT+=.1;
        const pushDir=(dx,dy,tx,ty,useCorner)=>{
          const halfS=(Math.abs(dx)*chosen.w+Math.abs(dy)*chosen.h)/2;
          const stand={x:chosen.x-dx*(halfS+(cfg.standOff||26)),y:chosen.y-dy*(halfS+(cfg.standOff||26))};
          const lat=Math.abs((st.agent.x-chosen.x)*dy-(st.agent.y-chosen.y)*dx);
          const side=(st.agent.x-chosen.x)*(-dx)+(st.agent.y-chosen.y)*(-dy);
          if(side>halfS-6&&lat<=28){
            const corr=clamp(((tx-chosen.x)*dy-(ty-chosen.y)*dx)/64,-.3,.3)*(cfg.corrGain||1);
            const vx=dx-dy*corr,vy=dy+dx*corr,L=Math.hypot(vx,vy)||1;
            const resta=(tx-chosen.x)*dx+(ty-chosen.y)*dy;
            const esc=clamp(resta/90,.3,1); // freio perto do alvo
            return{vx:vx/L*140*esc,vy:vy/L*140*esc,face:Math.atan2(dy,dx)};}
          // contorna pelo canto (corredor real entre movel e parede),
          // sem rota A* que atravesse o movel e empurre de volta
          if(!useCorner||dist(st.agent,chosen)>280)return navCmd(stand,true);
          const perpS=((st.agent.x-chosen.x)*dy-(st.agent.y-chosen.y)*dx)>=0?1:-1;
          const halfP=(Math.abs(dy)*chosen.w+Math.abs(dx)*chosen.h)/2;
          const corner={x:chosen.x-dx*(halfS+38)+dy*perpS*(halfP+38),
                        y:chosen.y-dy*(halfS+38)-dx*perpS*(halfP+38)};
          let alvo=(side<=halfS+12&&dist(st.agent,corner)>26)?corner:stand;
          // empurrao leste c/ agente ao sul: contorna por baixo (linha
          // sul do quarto) ate o stand oeste; canto SW cai em parede
          if(dx===1&&dy===0&&st.agent.y>chosen.y+40){
            const sul={x:chosen.x,y:chosen.y+chosen.h/2+112};
            const sudoeste={x:chosen.x-chosen.w/2-44,y:sul.y};
            if(st.agent.y<sul.y-24&&st.agent.x>sudoeste.x+30)alvo=sul;
            else if(st.agent.x>sudoeste.x+24)alvo=sudoeste;
            else alvo=stand;}
          // agente ao norte do movel: afasta p/ oeste antes de descer,
          // senao desce empurrando o movel de volta p/ parede sul
          if(dx===0&&dy===-1&&st.agent.y<chosen.y-10&&
             st.agent.x>chosen.x-chosen.w/2-48)
            alvo={x:chosen.x-chosen.w/2-48,y:st.agent.y};
          const d=dist(st.agent,alvo)||1;
          return{vx:(alvo.x-st.agent.x)/d*140,vy:(alvo.y-st.agent.y)/d*140,
            face:Math.atan2(chosen.y-st.agent.y,chosen.x-st.agent.x)};};
        if(stageT>(stage===3?12:40)){stageTimeouts.push(stage);stage++;stageT=0;if(stage===4){plan=[];stepIdx=0;}}
        else if(stage<4&&(chosen.w>80||chosen.h>80)){
          // pull com taco atras do movel: leste (foge da coluna oeste id15/17),
          // norte ate alinhar porta, depois empurra leste p/ centro do vao
          const pull=(dx,dy,done,alignX)=>{
            if(done){stage++;stageT=0;return;}
            const halfS=(Math.abs(dx)*chosen.w+Math.abs(dy)*chosen.h)/2;
            const pullPos={x:(alignX!=null?alignX:chosen.x)+dx*(halfS+50),y:chosen.y+dy*(halfS+50)};
            const along=(st.agent.x-pullPos.x)*dx+(st.agent.y-pullPos.y)*dy;
            const lat=Math.abs((st.agent.x-pullPos.x)*dy-(st.agent.y-pullPos.y)*dx);
            if(lat>24||along>10||along<-32){
              let alvo=pullPos;
              if(dx===1&&st.agent.x<door.x&&pullPos.x>door.x&&st.agent.y<door.y-12)
                alvo={x:door.x-52,y:door.y+4}; // alinha no vao antes de atravessar
              cmd=(door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))&&dist(st.agent,chosen)<380)?(()=>{const d=dist(st.agent,alvo)||1;
                return{vx:(alvo.x-st.agent.x)/d*140,vy:(alvo.y-st.agent.y)/d*140,
                  face:Math.atan2(st.agent.y-chosen.y,st.agent.x-chosen.x)};})()
                :navCmd(alvo,true);}
            else{const corr=clamp((-(pullPos.x-st.agent.x)*dy+(chosen.y-st.agent.y)*dx),-20,20);
              cmd={vx:dx*80-dy*corr,vy:dy*80+dx*corr,face:Math.atan2(-dy,-dx)};}
          };
          if(stage===0)pull(1,0,chosen.x>=440); // corredor row22 x384-512 exige centro448
          else if(stage===1)pull(0,-1,chosen.y<=door.y+22,448); // corredor x448
          else if(chosen.x>=door.x-70&&Math.abs(chosen.y-door.y)<=24){stage=4;stageT=0;plan=[];stepIdx=0;}
          else{ // empurra leste: contorna norte/oeste sem atravessar moveis
            const stand={x:chosen.x-chosen.w/2-26,y:chosen.y};
            if(st._s2===undefined)st._s2=0;
            const wps=[{x:370,y:1287},{x:330,y:1287},{x:330,y:chosen.y},stand];
            if(st._s2<wps.length&&dist(st.agent,wps[st._s2])<18)st._s2++;
            if(st._s2<wps.length){const wp=wps[st._s2];const d=dist(st.agent,wp)||1;
              cmd={vx:(wp.x-st.agent.x)/d*140,vy:(wp.y-st.agent.y)/d*140,face:Math.atan2(st.agent.y-chosen.y,st.agent.x-chosen.x)};}
            else cmd={vx:90,vy:clamp((door.y-chosen.y)*4,-70,40),face:0};
          }
        }
        else if(stage===0){const tx=eastEdge-chosen.w/2-4;
          if(chosen.x>=tx-6){stage=1;stageT=0;}else cmd=pushDir(1,0,tx,initPos.y);}
        else if(stage===1){
          if(chosen.y<=initPos.y-75){stage=2;stageT=0;}
          else{const stand={x:chosen.x-chosen.w/2-20,y:chosen.y+chosen.h/2-20};
            // ratchet: perto do canto SW empurra norte (taco mirar SE
            // alcanca face sul); longe, volta direto ao canto
            if(dist(st.agent,stand)<=22&&st.agent.y>=stand.y-10)
              cmd={vx:10,vy:-135,face:Math.PI/4};
            else if(dist(st.agent,chosen)<300){
              const d=dist(st.agent,stand)||1;
              cmd={vx:(stand.x-st.agent.x)/d*140,vy:(stand.y-st.agent.y)/d*140,
                face:Math.PI/4};}
            else cmd=navCmd(stand,true);}}
        else if(stage===2){
          if(chosen.y<=door.y+28){stage=3;stageT=0;}
          else cmd=pushDir(0,-1,chosen.x,door.y+24,true);}
        else if(stage===3){
          if(chosen.x>=door.x-64&&Math.abs(chosen.y-door.y)<=24){stage=4;stageT=0;plan=[];stepIdx=0;}
          else cmd=pushDir(1,0,door.x,door.y,true);}
      }
      else if(stepIdx>=plan.length){
        const d=dist(chosen,door);
        if(d>14){const dir={x:(door.x-chosen.x)/(d||1),y:(door.y-chosen.y)/(d||1)};
          const stand={x:chosen.x-dir.x*(chosen.w/2+24),y:chosen.y-dir.y*(chosen.h/2+24)};
          cmd=dist(st.agent,stand)>26?navCmd(stand,true)
            :{vx:dir.x*140*cfg.forceNear,vy:dir.y*140*cfg.forceNear,face:Math.atan2(dir.y,dir.x)};}
        else cmd={vx:0,vy:0,face:st.agent.face};
      }else{
        const step=plan[stepIdx],dir=step.dir;
        const destC={x:step.dest[0]*T+32,y:step.dest[1]*T+32};
        // stand dinamico: atras do movel real, nao centro do tile
        const halfS=(Math.abs(dir[0])*chosen.w+Math.abs(dir[1])*chosen.h)/2;
        const torqueOff=clamp(-(chosen.angle||0)*(cfg.torqueGain||0),-26,26); // contato fora centro gira caixa de volta
        let stand={x:chosen.x-dir[0]*(halfS+(cfg.standOff||26))-dir[1]*torqueOff,y:chosen.y-dir[1]*(halfS+(cfg.standOff||26))+dir[0]*torqueOff};
        if(solid(Math.floor(stand.x/T),Math.floor(stand.y/T))||
           solid(Math.floor((stand.x+20)/T),Math.floor(stand.y/T))&&dir[0]<0||
           solid(Math.floor((stand.x-20)/T),Math.floor(stand.y/T))&&dir[0]>0||
           solid(Math.floor(stand.x/T),Math.floor((stand.y+20)/T))&&dir[1]<0||
           solid(Math.floor(stand.x/T),Math.floor((stand.y-20)/T))&&dir[1]>0)
          stand={x:step.stand[0]*T+32,y:step.stand[1]*T+32};
        const latAgent=Math.abs((st.agent.x-chosen.x)*dir[1]-(st.agent.y-chosen.y)*dir[0]);
        const sideAgent=(st.agent.x-chosen.x)*(-dir[0])+(st.agent.y-chosen.y)*(-dir[1]);
        if(phase==='nav'){
          if((dist(st.agent,stand)<=24&&latAgent<=22)||phaseT>25){phase='push';phaseT=0;}
          else{
            const pre={x:stand.x-dir[0]*T,y:stand.y-dir[1]*T};
            const aligned=latAgent<36&&sideAgent>halfS;
            cmd=navCmd(aligned||solid(Math.floor(pre.x/T),Math.floor(pre.y/T))?stand:pre,true);
          }
        }
        if(phase==='push'){
          const side=(st.agent.x-chosen.x)*(-dir[0])+(st.agent.y-chosen.y)*(-dir[1]);
          if(side<10||latAgent>30){phase='nav';phaseT=0;cmd=navCmd(stand,true);}
          const along=(destC.x-chosen.x)*dir[0]+(destC.y-chosen.y)*dir[1];
          const perp=Math.abs((destC.x-chosen.x)*dir[1]-(destC.y-chosen.y)*dir[0]);
          if(along<=10&&perp<=28){stepIdx++;phase='nav';phaseT=0;cmd={vx:0,vy:0,face:st.agent.face};}
          else if(along<=10&&perp>28&&phaseT>1){
            replans++;const np=sokobanPlan(st,chosen,door);
            if(np){plan=np;stepIdx=0;}phase='nav';phaseT=0;
            if(replans>16)break;}
          else if(phaseT>8||(perp>80&&phaseT>2)){
            replans++;const np=sokobanPlan(st,chosen,door);
            if(np){plan=np;stepIdx=0;}phase='nav';phaseT=0;
            if(replans>12)break;
          }else{
            const finalPush=step.dest[0]===door.tile[0]&&step.dest[1]===door.tile[1];
            const scale=along<70?Math.max(.35,along/130):Math.max(.55,Math.min(1,along/120));
            const corr=-clamp(((destC.x-chosen.x)*dir[1]-(destC.y-chosen.y)*dir[0])/64,-.3,.3)*(cfg.corrGain||1); // v17: sinal corrigido, antes empurrava p/ longe do alinhamento (base canto 988,860/996)
            const vx=dir[0]-dir[1]*corr,vy=dir[1]+dir[0]*corr,L=Math.hypot(vx,vy)||1;
            cmd={vx:vx/L*140*scale*(cfg.pushScale||1),vy:vy/L*140*scale*(cfg.pushScale||1),face:Math.atan2(dir[1],dir[0])};
          }
        }
      }
      if((stage===0||stage>=4)&&st.t<sideUntil&&phase==='nav'&&(door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))||(dist(st.agent,door)>560&&(stage===0||(chosen.w<=80&&chosen.h<=80))))){ // fora longe: destrava spawn; perto do vao nao atrapalha entrada
        const L=Math.hypot(cmd.vx,cmd.vy)||1;
        cmd={vx:-cmd.vy/L*140*sideSign,vy:cmd.vx/L*140*sideSign,face:Math.atan2(cmd.vx*sideSign,-cmd.vy*sideSign)};} // taco p/ direcao do desvio: empurra bloqueio
    }
    if(phase==='nav'&&stage>=4&&(st.t%(cfg.navBatPeriod||14))>(cfg.navBatPeriod||14)-2)
      cmd={vx:cmd.vx,vy:cmd.vy,face:Math.atan2(cmd.vy,cmd.vx)}; // janela taco-frente destrava nav
    if(st.t<recoveryUntil&&plan&&plan[stepIdx]&&(door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))||(dist(st.agent,door)>560&&(stage===0||(chosen.w<=80&&chosen.h<=80))))){
      const dir=plan[stepIdx].dir;
      cmd={vx:-dir[1]*140*recoverySign,vy:dir[0]*140*recoverySign,
        face:Math.atan2(dir[1],dir[0])};} // desliza de lado, taco varre contato/bloqueio
    sim.step(cmd);
    if(chosen.y<minY)minY=chosen.y;
    maxDisp=Math.max(maxDisp,dist(chosen,initPos));
    if(Math.abs(chosen.y-door.y)<=32&&chosen.x<door.x)transporte=true;
    if(trace&&s%30===0)trace.push({t:+st.t.toFixed(1),
      agent:[Math.round(st.agent.x),Math.round(st.agent.y)],chosen:chosen.id,cmd:[Math.round(cmd.vx),Math.round(cmd.vy)],phase,stepIdx,planLen:plan.length,
      boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y)])});
    if(s%30===0&&s>0){const r=sealed(st);
      const doorBlocked=Math.abs(chosen.x-door.x)<chosen.w/2+16&&
        Math.abs(chosen.y-door.y)<chosen.h/2+16;
      const centroDist=Math.hypot(chosen.x-door.x,chosen.y-door.y);
      if(r.sealed&&r.agentInside&&doorBlocked&&centroDist<=(cfg.centerTol||22))
        return{ok:true,pontos:Math.max(0,700-14*Math.round(centroDist))+300,centroDist:Math.round(centroDist),t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
          chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans,metrics:metrics()};}
  }
  const r=sealed(st);
  return{ok:false,pontos:0,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
    chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans,metrics:metrics(),
    sealedButOutside:r.sealed&&!r.agentInside,finalDist:Math.round(dist(chosen,door))};
}

function run(seed,roomIdx,mode,cfg,trace){
  if(mode!=='anterior')return runAtual(seed,roomIdx,cfg,trace);
  const st=initialState(seed,roomIdx),sim=new Sim(st),door=st.room;
  const insideBoxes=()=>st.boxes.filter(b=>
    door.interiorSet.has(Math.floor(b.x/T)+','+Math.floor(b.y/T)));
  const tried=new Set();
  const pick=()=>{
    if(mode==='anterior')
      return st.boxes.reduce((m,b)=>dist(b,door)<dist(m,door)?b:m,st.boxes[0]);
    let best=null,bs=1e18;
    for(const b of insideBoxes()){
      if(tried.has(b.id))continue;
      const score=dist(b,door)+cfg.sizeW*(Math.abs(b.w-64)+Math.abs(b.h-64));
      if(score<bs){bs=score;best=b;}}
    return best||insideBoxes()[0]||st.boxes[0];
  };
  let chosen=pick(),motor=null,motorKey='',lastD=dist(chosen,door),lastT=0;
  const obstaclesFor=()=>wallAABBs.concat(st.boxes.filter(b=>b!==chosen)
    .map(b=>({x:b.x,y:b.y,w:b.w,h:b.h})));
  let cmd={vx:0,vy:0,face:0};
  for(let s=0;s<PREP*60;s++){
    if(s%6===0){
      if(mode!=='anterior'){
        const d=dist(chosen,door);
        if(d<lastD-8){lastD=d;lastT=st.t;}
        if(st.t-lastT>cfg.switchT&&d>60&&insideBoxes().length>1){
          tried.add(chosen.id);chosen=pick();motor=null;
          lastD=dist(chosen,door);lastT=st.t;}}
      const key=chosen.id;
      if(!motor||motorKey!==key){
        motor=new Etapa12Agent(v2,obstaclesFor(),{w:W*T,h:H*T},{x:door.x,y:door.y});
        motorKey=key;}
      cmd=motor.act({agent:st.agent,box:chosen,dest:door,dt:.1,s:{gap:null}});
      if(mode!=='anterior'){
        const d=dist(chosen,door);
        const scale=d<180?Math.max(cfg.forceNear,d/180):1; // nao escapar da porta
        cmd={vx:cmd.vx*scale,vy:cmd.vy*scale,face:cmd.face};}
    }
    sim.step(cmd);
    if(trace&&s%30===0)trace.push({t:+st.t.toFixed(1),
      agent:[Math.round(st.agent.x),Math.round(st.agent.y)],
      chosen:chosen.id,
      boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y)])});
    if(s%30===0&&s>0){
      const r=sealed(st);
      if(r.sealed&&r.agentInside)
        return{ok:true,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
          chosenSize:[chosen.w,chosen.h],moved:st.moved.size};
    }
  }
  const r=sealed(st);
  return{ok:false,t:PREP,door:door.tile,chosenId:chosen.id,
    chosenSize:[chosen.w,chosen.h],moved:st.moved.size,
    sealedButOutside:r.sealed&&!r.agentInside,
    finalDist:Math.round(dist(chosen,door))};
}
function evalSet(base,n,mode,cfg){
  let ok=0;const byDoor={},used={};let timeSum=0;
  for(let i=0;i<n;i++){
    const r=run(base+i,i,mode,cfg);
    const dk=r.door.join(',');
    byDoor[dk]=byDoor[dk]||{ok:0,n:0};byDoor[dk].n++;
    if(r.ok){ok++;byDoor[dk].ok++;timeSum+=r.t;
      const sk=r.chosenSize.map(v=>Math.round(v)).join('x');
      used[sk]=(used[sk]||0)+1;}}
  return{ok,n,pct:+(ok/n*100).toFixed(1),
    tempoMedioSucesso:ok?+(timeSum/ok).toFixed(1):null,
    porPorta:Object.fromEntries(Object.entries(byDoor)
      .map(([k,v])=>[k,Math.round(v.ok/v.n*100)+' ('+v.ok+'/'+v.n+')'])),
    tamanhosReaisQueSelaram:used};
}
if(false&&require.main===module){
  const at=new Date().toISOString();
  const v11=require('../v11_motor_empurrao/v11_motor.js');
  const cfg={sizeW:1,forceNear:.25,switchT:14,forceId:149};
  const agg=(base,n,fn)=>{let ok=0,ret=0,tra=0,ali=0;const tempos=[];
    for(let i=0;i<n;i++){const r=fn(base+i);if(r.ok){ok++;tempos.push(r.t);}
      if(r.metrics){if(r.metrics.retiradaParede)ret++;
        if(r.metrics.transporte)tra++;if(r.metrics.alinhamentoFinal)ali++;}}
    const pct=v=>+(v/n*100).toFixed(1);
    return{n,manipulacao:pct(ok),ok,retiradaParede:pct(ret),transporte:pct(tra),
      alinhamentoFinal:pct(ali),
      tempoMedioSucesso:tempos.length?+(tempos.reduce((a,b)=>a+b,0)/tempos.length).toFixed(1):null};};
  console.log('dev20 forcado 149 128x56 quarto 8,21');
  const dev=agg(80000000,20,seed=>run(seed,0,'atual',cfg));
  console.log(JSON.stringify(dev));
  const valid=agg(81000000,200,seed=>run(seed,0,'atual',cfg));
  console.log('valid200',JSON.stringify(valid));
  // baseline v11 tentando o grande: nao escolhe/nao planeja o 149
  let baseOk=0,baseEscolheu=0;
  for(let i=0;i<200;i++){const r=v11.run(81000000+i,0,'atual',{sizeW:-10,forceNear:.25,switchT:14});
    if(r.chosenId===149){baseEscolheu++;if(r.ok)baseOk++;}}
  console.log('baseline v11 grande: escolheu149',baseEscolheu,'/200 selouCom149',baseOk);
  // regressao menores 4 portas pareado v12 vs v11
  const reg12=evalSet(82000000,200,'atual',{sizeW:1,forceNear:.25,switchT:14});
  const reg11=v11.evalSet(82000000,200,'atual',{sizeW:1,forceNear:.25,switchT:14});
  console.log('regressao200 v12',reg12.pct,JSON.stringify(reg12.porPorta),
    'v11',reg11.pct,JSON.stringify(reg11.porPorta));
  let ineditas=null;
  if(valid.manipulacao>=80){ineditas=agg(83000000,500,seed=>run(seed,0,'atual',cfg));
    console.log('ineditas500',JSON.stringify(ineditas));}
  const rep={at,etapa:'12A moveis grandes reais',movel:{id:149,tamanho:'128x56',quartoPorta:[8,21]},
    fonte:'JSON jul/2018 Two Houses 35x57 tile64 walls315 debris53 posicoes/dimensoes exatas',
    jsonSha256:crypto.createHash('sha256').update(raw).digest('hex'),
    dev,validacao200:valid,baselineV11Grande:{escolheu149:baseEscolheu,selouCom149:baseOk,n:200},
    regressaoMenores200:{v12:reg12,v11:reg11},ineditas500:ineditas,
    metas:{manipulacao:80,retiradaParede:85,transporte:80,alinhamentoFinal:85,selagem4portas:95,menores:95},
    nota:'Variacao so spawn original. Fisica lab dt1/60 AABB sem rotacao, nao Box2D. Outros moveis dentro dos 4 quartos reais sao so 56x56/58x58 (regressao).'};
  const rf=path.join(__dirname,'v12_resultados_'+at.replace(/[:.]/g,'-')+'.json');
  fs.writeFileSync(rf,JSON.stringify(rep,null,1));
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
}
module.exports={run,evalSet,initialState,sealed,ROOMS,DOORS,W,H,T,map,debrisOrig,SPAWN,PREP,Sim};
