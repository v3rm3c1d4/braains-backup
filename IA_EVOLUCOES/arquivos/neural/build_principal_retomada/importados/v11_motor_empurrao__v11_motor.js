// v11 MOTOR DE EMPURRAO isolado (ChatGPT backup7 2026-12-16 14:42).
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
class Sim{
  constructor(st){this.st=st;}
  step(cmd){
    const dt=1/60,a=this.st.agent,boxes=this.st.boxes;
    const k=1-Math.exp(-5*dt);
    a.vx+=(cmd.vx-a.vx)*k;a.vy+=(cmd.vy-a.vy)*k;a.face=cmd.face;
    a.x+=a.vx*dt;a.y+=a.vy*dt;
    // agente x paredes reais (tiles 64)
    for(let ty=Math.floor(a.y/T)-1;ty<=Math.floor(a.y/T)+1;ty++)
    for(let tx=Math.floor(a.x/T)-1;tx<=Math.floor(a.x/T)+1;tx++){
      if(!solid(tx,ty))continue;
      const nx=clamp(a.x,tx*T,tx*T+T),ny=clamp(a.y,ty*T,ty*T+T);
      let dx=a.x-nx,dy=a.y-ny;const d=Math.hypot(dx,dy);
      if(d<20&&d>1e-6){a.x+=dx/d*(20-d);a.y+=dy/d*(20-d);}}
    // agente+taco x moveis reais soltos
    for(const b of boxes){
      if(Math.abs(b.x-a.x)>b.w/2+90||Math.abs(b.y-a.y)>b.h/2+90)continue;
      for(const[cx,cy,r,s]of[[a.x,a.y,20,1],
          [a.x+Math.cos(a.face)*30,a.y+Math.sin(a.face)*30,14,.85]]){
        const nx=clamp(cx,b.x-b.w/2,b.x+b.w/2),ny=clamp(cy,b.y-b.h/2,b.y+b.h/2);
        let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
        if(d<r&&d>1e-6){const ux=dx/d,uy=dy/d,vn=a.vx*ux+a.vy*uy;
          if(vn>0){const tg=vn*s,cur=b.vx*ux+b.vy*uy;
            if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;this.st.moved.add(b.id);}}
          if(r===20){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}}
    // moveis: damping, parede real, outro movel solto empurra
    for(const b of boxes){
      if(!b.vx&&!b.vy)continue;
      const bk=Math.exp(-5*dt);b.vx*=bk;b.vy*=bk;
      if(Math.abs(b.vx)<.5)b.vx=0;if(Math.abs(b.vy)<.5)b.vy=0;
      b.x+=b.vx*dt;b.y+=b.vy*dt;this.st.moved.add(b.id);
      for(let ty=Math.floor((b.y-b.h/2)/T);ty<=Math.floor((b.y+b.h/2)/T);ty++)
      for(let tx=Math.floor((b.x-b.w/2)/T);tx<=Math.floor((b.x+b.w/2)/T);tx++){
        if(!solid(tx,ty))continue;
        const ox=(b.w/2+32)-Math.abs(b.x-(tx*T+32)),
              oy=(b.h/2+32)-Math.abs(b.y-(ty*T+32));
        if(ox>0&&oy>0){if(ox<oy){b.x+=(b.x<tx*T+32?-ox:ox);b.vx=0;}
          else{b.y+=(b.y<ty*T+32?-oy:oy);b.vy=0;}}}
      for(const o of boxes){if(o===b)continue;
        const ox=(b.w/2+o.w/2)-Math.abs(b.x-o.x),
              oy=(b.h/2+o.h/2)-Math.abs(b.y-o.y);
        if(ox>0&&oy>0){
          if(ox<oy){const s=b.x<o.x?1:-1;o.x+=s*ox/2;b.x-=s*ox/2;o.vx+=s*20;}
          else{const s=b.y<o.y?1:-1;o.y+=s*oy/2;b.y-=s*oy/2;o.vy+=s*20;}
          this.st.moved.add(o.id);}}}
    this.st.t+=dt;
  }
}
function sealed(st){
  // tile bloqueado se movel real cobre o centro expandido p/ corpo 40
  const blocked=new Set();
  for(const b of st.boxes){
    const x0=Math.floor((b.x-b.w/2-16)/T),x1=Math.floor((b.x+b.w/2+16)/T);
    const y0=Math.floor((b.y-b.h/2-16)/T),y1=Math.floor((b.y+b.h/2+16)/T);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
      if(Math.abs(x*T+32-b.x)<b.w/2+16&&Math.abs(y*T+32-b.y)<b.h/2+16)
        blocked.add(x+','+y);}
  const f=components(blocked);
  const spawnTile=[Math.floor((SPAWN.x+SPAWN.width/2)/T),Math.floor((SPAWN.y+SPAWN.height/2)/T)];
  const streetComp=f.comp[spawnTile[1]*W+spawnTile[0]];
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
      if(solid(dest[0],dest[1])||boxBlocked.has(dest[0]+','+dest[1]))continue;
      if(solid(stand[0],stand[1])||agentBlocked.has(stand[0]+','+stand[1]))continue;
      // alcance do agente: movel solto nao e parede (empurra no caminho);
      // so o movel escolhido bloqueia. Stand ocupado por outro movel ja barrado acima.
      const blocked=new Set([c.b[0]+','+c.b[1]]);
      if(!astarTiles(c.a[0],c.a[1],stand[0],stand[1],blocked))continue;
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
  for(const b of inside){plan=sokobanPlan(st,b,door);if(plan){chosen=b;break;}}
  if(!chosen)return{ok:false,t:0,door:door.tile,chosenId:inside[0]?inside[0].id:-1,
    chosenSize:inside[0]?[inside[0].w,inside[0].h]:[0,0],moved:0,semPlano:true};
  let stepIdx=0,phase='nav',phaseT=0,cmd={vx:0,vy:0,face:0},replans=0;
  let wdRef={x:chosen.x,y:chosen.y},wdT=0;
  let agRef=null,agRefT=0,sideUntil=0,sideSign=1;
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
    if(!path){ // movel solto nao e parede: rota so paredes, empurra no caminho
      const onlyBox=new Set();
      if(avoidBox)onlyBox.add(Math.round((chosen.x-32)/T)+','+Math.round((chosen.y-32)/T));
      onlyBox.delete(Math.floor(target.x/T)+','+Math.floor(target.y/T));
      path=astarTiles(Math.floor(st.agent.x/T),Math.floor(st.agent.y/T),
        Math.floor(target.x/T),Math.floor(target.y/T),onlyBox);}
    let wp=target;
    if(path&&path.length>1){const t=path[1];wp={x:t[0]*T+32,y:t[1]*T+32};}
    if(path&&path.length<=1)wp=target;
    const d=dist(st.agent,wp)||1;
    return{vx:(wp.x-st.agent.x)/d*140,vy:(wp.y-st.agent.y)/d*140,
      face:Math.atan2(st.agent.y-chosen.y,st.agent.x-chosen.x)};
  };
  for(let s=0;s<PREP*60;s++){
    if(s%6===0){
      phaseT+=.1;wdT+=.1;
      if(phase==='nav'&&st.t>sideUntil){
        if(!agRef||st.t-agRefT>=2){
          if(agRef&&dist(st.agent,agRef)<8&&st.t>4){sideSign*=-1;sideUntil=st.t+.9;}
          agRef={x:st.agent.x,y:st.agent.y};agRefT=st.t;}}
      if(wdT>=6){const movedWd=dist(chosen,wdRef);wdRef={x:chosen.x,y:chosen.y};wdT=0;
        if(movedWd<10&&stepIdx<plan.length){replans++;
          const np=sokobanPlan(st,chosen,door);
          if(np&&np.length){plan=np;stepIdx=0;}
          phase='nav';phaseT=0;if(replans>16)break;}}
      if(stepIdx>=plan.length){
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
        let stand={x:chosen.x-dir[0]*(halfS+26),y:chosen.y-dir[1]*(halfS+26)};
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
            const corr=clamp(((destC.x-chosen.x)*dir[1]-(destC.y-chosen.y)*dir[0])/64,-.3,.3);
            const vx=dir[0]-dir[1]*corr,vy=dir[1]+dir[0]*corr,L=Math.hypot(vx,vy)||1;
            cmd={vx:vx/L*140*scale,vy:vy/L*140*scale,face:Math.atan2(dir[1],dir[0])};
          }
        }
      }
      if(st.t<sideUntil&&phase==='nav'){
        const L=Math.hypot(cmd.vx,cmd.vy)||1;
        cmd={vx:-cmd.vy/L*140*sideSign,vy:cmd.vx/L*140*sideSign,face:cmd.face};}
    }
    sim.step(cmd);
    if(trace&&s%30===0)trace.push({t:+st.t.toFixed(1),
      agent:[Math.round(st.agent.x),Math.round(st.agent.y)],chosen:chosen.id,cmd:[Math.round(cmd.vx),Math.round(cmd.vy)],phase,stepIdx,planLen:plan.length,
      boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y)])});
    if(s%30===0&&s>0){const r=sealed(st);
      const doorBlocked=Math.abs(chosen.x-door.x)<chosen.w/2+16&&
        Math.abs(chosen.y-door.y)<chosen.h/2+16;
      if(r.sealed&&r.agentInside&&doorBlocked)
        return{ok:true,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
          chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans};}
  }
  const r=sealed(st);
  return{ok:false,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
    chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans,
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
if(require.main===module){
  const at=new Date().toISOString();
  console.log('QUARTOS REAIS detectados (gargalo desconecta):',
    ROOMS.map(r=>({porta:r.tile,interiorTiles:r.interiorTiles.length,
      moveisDentro:debrisOrig.filter(d=>r.interiorSet.has(
        Math.floor(d.x/T)+','+Math.floor(d.y/T)))
        .map(d=>d.id+':'+Math.round(d.width)+'x'+Math.round(d.height))})));
  // treino: escolhe cfg em seeds dev (spawn original), valida ineditas
  const cfgs=[{sizeW:0,forceNear:.25,switchT:14},
              {sizeW:1,forceNear:.25,switchT:14},
              {sizeW:2,forceNear:.15,switchT:10},
              {sizeW:1,forceNear:.4,switchT:18}];
  let best=null;
  for(const c of cfgs){
    const r=evalSet(70000000,40,'atual',c);
    console.log('dev',JSON.stringify(c),r.pct+'%');
    if(!best||r.pct>best.r.pct)best={c,r};}
  console.log('cfg treinada',best.c);
  const anterior=evalSet(71000000,200,'anterior',best.c);
  const atual=evalSet(71000000,200,'atual',best.c);
  console.log('VALIDACAO 200 pareado quartos reais: atual',atual.pct,
    'vs anterior',anterior.pct);
  const rep={at,
    fonte:'JSON jul/2018 Two Houses 35x57 tile64 walls315 debris53 posicoes/dimensoes exatas',
    jsonSha256:crypto.createHash('sha256').update(raw).digest('hex'),
    spawnOriginal:SPAWN,tempoPreparacaoOriginal:PREP,
    quartosReais:ROOMS.map(r=>({porta:r.tile,interiorTiles:r.interiorTiles.length})),
    cfgTreinada:best.c,dev:best.r,validacao:{atual,anterior},
    nota:'Nada inventado: paredes/moveis/posicoes/tamanhos do JSON, todos soltos. Variacao so ponto dentro do spawn original + porta interna real. Fisica lab dt1/60 nao Box2D; colisao movel AABB w/h exatos (rotacao original no visual).'};
  const rf=path.join(__dirname,`v9_quartos_reais_relatorio_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(rf,JSON.stringify(rep,null,1));
  fs.mkdirSync(path.join(__dirname,'checkpoints'),{recursive:true});
  const ck=path.join(__dirname,'checkpoints',`v9_quartos_reais_config_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(ck,JSON.stringify({cfg:best.c,at,jsonSha256:rep.jsonSha256},null,1));
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
  console.log(JSON.stringify(rep,null,1));
}
module.exports={run,evalSet,initialState,sealed,ROOMS,DOORS,W,H,T,map,debrisOrig,SPAWN,PREP};
