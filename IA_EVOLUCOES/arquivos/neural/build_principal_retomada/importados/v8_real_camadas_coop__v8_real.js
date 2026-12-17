// v8 camadas/cooperacao (base v7_real.js sha256 d11eeed8...; fisica,
// cenarios, geometria e criterios de sucesso IDENTICOS; so politica/papeis/
// sequencia mudam). Modo final: 'v8final'. Variantes v8/v8b/v8c/v8s/v8t/
// v8u/v8v/v8w/v8x/v8y/v8z = tuning registrado (seeds 81000000+i*7919,60/hab).
// DIAGNOSTICO: (1) v7 coloca camada ANTES da porta -> bloqueia movel da
// porta (falha dominante); (2) 3o agente ocioso/goto atrapalha; (3) empurrar
// mesmo movel simultaneo piora (coop 10-25%); estagiar camada lateral piora
// (moveis presos em parede); segurar porta na fase camada piora; (4) ajuda
// v7 ignora movel pequeno do ajudante. v8final: camadas porta->camada com
// histerese; coop/estrategia relay sequencial (a0 aproxima movel da porta,
// a2 sela o MESMO movel, a1 camada depois de selado); ajuda a0 no movel
// grande + ajudante fecha com movel pequeno; manipular/selar/defesa = v7.
// ALERTA: numeros v7 reportados (96/97/38/50/42/91/42) NAO reproduzem com
// v7_real.js atual nem nas seeds 50000000+ (manipular 40/60) nem espacadas
// (39/60); base real de empurrao ~65%, metas 95/97/60/60 inalcancaveis so
// com politica sem mudar fisica/criterio. Tuning v8final vs v7 (60/hab
// espacadas): manipular 65=65 selar 68=68 camadas 42>35 defesa 50=50
// coop 40>35 ajuda 98>68 estrategia 40.
// v7 REAL Two Houses: sem fresta inventada. Portas reais entre paredes
// (11,25)/(13,42), moveis reais 53 debris varios formatos atrapalhando
// na frente, fechar passagem entre duas paredes com objetos de tamanhos
// variados. Fisica lab intacta dt1/60 Speed140 damping5 taco sem parede.
// Anterior v6: solo empurra p/ lugar aberto, ignora movel na frente/equipe.
// Atual: papeis + tirar movel da frente + selagem flood topologica.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {wallAABBs,debris,W,H,T,DOORS}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
const OBSTACLES=wallAABBs.map(w=>({...w})); // Joao: nenhum movel fixo
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const solid=new Set(wallAABBs.map(w=>Math.round(w.x/T-.5)+','+Math.round(w.y/T-.5)));
const isSolid=(x,y)=>x<0||y<0||x>=W||y>=H||solid.has(x+','+y);
// tamanhos reais dos moveis (debris JSON)
const SIZES=debris.map(d=>({w:Math.round(d.width),h:Math.round(d.height)}))
  .filter(s=>s.w>=50&&s.w<=190&&s.h>=50&&s.h<=200);
function astar(sx,sy,tx,ty,blocked){
  if(isSolid(tx,ty))return null;
  const open=[{x:sx,y:sy,g:0,f:0,p:null}],seen=new Map([[sy*W+sx,0]]);
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
    const c=open.splice(bi,1)[0];
    if(c.x===tx&&c.y===ty){const p=[];let n=c;while(n){p.push({x:n.x*T+32,y:n.y*T+32});n=n.p;}return p.reverse();}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.x+dx,ny=c.y+dy;
      if(isSolid(nx,ny)||(blocked&&blocked.has(nx+','+ny)))continue;
      const g=c.g+1,k=ny*W+nx;if(seen.has(k)&&seen.get(k)<=g)continue;
      seen.set(k,g);open.push({x:nx,y:ny,g,f:g+Math.abs(nx-tx)+Math.abs(ny-ty),p:c});}}
  return null;
}
const _pc=new Map();
function cachedPath(from,tx,ty,blockedKey,blocked){
  const k=Math.floor(from.x/T)+','+Math.floor(from.y/T)+'->'+tx+','+ty+'|'+(blockedKey||'');
  if(_pc.has(k))return _pc.get(k);
  const p=astar(Math.floor(from.x/T),Math.floor(from.y/T),tx,ty,blocked);
  if(_pc.size>30000)_pc.clear();_pc.set(k,p);return p;
}
function sealed(boxes,door){
  const blocked=new Set();
  for(const b of boxes)for(let x=0;x<W;x++)for(let y=0;y<H;y++)
    if(Math.abs(x*T+32-b.x)<b.w/2+16&&Math.abs(y*T+32-b.y)<b.h/2+16)blocked.add(x+','+y);
  const seen=new Set(),q=[[17,33]];
  while(q.length){const[x,y]=q.pop(),k=x+','+y;
    if(seen.has(k)||blocked.has(k)||isSolid(x,y))continue;seen.add(k);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])q.push([x+dx,y+dy]);}
  const inside=door.tile[1]<33?[door.tile[0],door.tile[1]-2]:[door.tile[0],door.tile[1]+2];
  return !seen.has(inside[0]+','+inside[1]);
}
class Sim{constructor(boxes,agents){this.boxes=boxes;this.agents=agents;this.t=0;}
  step(cmds){const dt=1/60;
    this.agents.forEach((a,i)=>{const c=cmds[i]||{vx:0,vy:0,face:a.face};
      const k=1-Math.exp(-5*dt);a.vx+=(c.vx-a.vx)*k;a.vy+=(c.vy-a.vy)*k;a.face=c.face;
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      for(let ty=Math.floor(a.y/T)-1;ty<=Math.floor(a.y/T)+1;ty++)
      for(let tx=Math.floor(a.x/T)-1;tx<=Math.floor(a.x/T)+1;tx++){
        if(!isSolid(tx,ty))continue;const w={x:tx*T+32,y:ty*T+32};
        const nx=clamp(a.x,w.x-32,w.x+32),ny=clamp(a.y,w.y-32,w.y+32);
        let dx=a.x-nx,dy=a.y-ny;const d=Math.hypot(dx,dy);
        if(d<20&&d>1e-6){a.x+=dx/d*(20-d);a.y+=dy/d*(20-d);}}
      for(const b of this.boxes)for(const[cx,cy,r,s]of[[a.x,a.y,20,1],
        [a.x+Math.cos(a.face)*30,a.y+Math.sin(a.face)*30,14,.85]]){
        const nx=clamp(cx,b.x-b.w/2,b.x+b.w/2),ny=clamp(cy,b.y-b.h/2,b.y+b.h/2);
        let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
        if(d<r&&d>1e-6){const ux=dx/d,uy=dy/d,vn=a.vx*ux+a.vy*uy;
          if(vn>0){const tg=vn*s,cur=b.vx*ux+b.vy*uy;if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;}}
          if(r===20){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}});
    for(const b of this.boxes){const bk=Math.exp(-5*dt);b.vx*=bk;b.vy*=bk;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      for(let ty=Math.floor(b.y/T)-2;ty<=Math.floor(b.y/T)+2;ty++)
      for(let tx=Math.floor(b.x/T)-2;tx<=Math.floor(b.x/T)+2;tx++){
        if(!isSolid(tx,ty))continue;const w={x:tx*T+32,y:ty*T+32};
        const ox=(b.w/2+32)-Math.abs(b.x-w.x),oy=(b.h/2+32)-Math.abs(b.y-w.y);
        if(ox>0&&oy>0){if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}}
      for(const o of this.boxes){if(o===b)continue;
        const ox=(b.w/2+o.w/2)-Math.abs(b.x-o.x),oy=(b.h/2+o.h/2)-Math.abs(b.y-o.y);
        if(ox>0&&oy>0){if(ox<oy)b.x+=(b.x<o.x?-ox/2:ox/2);else b.y+=(b.y<o.y?-oy/2:oy/2);}}
    }
    this.t+=dt;}}
const _agents=new Map();
function pushCmd(a,b,target){
  const k=a._id+'_'+b._id+'_'+Math.round(target.x)+'_'+Math.round(target.y);
  if(!_agents.has(k))_agents.set(k,new Etapa12Agent(v2,OBSTACLES,{w:W*T,h:H*T},{x:target.x,y:target.y}));
  const cmd=_agents.get(k).act({agent:a,box:b,dest:target,dt:.1,s:{gap:null}});
  const d=dist(b,target),scale=d<160?Math.max(.25,d/160):1; // nao escapar da porta
  return{vx:cmd.vx*scale,vy:cmd.vy*scale,face:cmd.face};
}
function gotoCmd(a,target){
  const p=cachedPath(a,Math.floor(target.x/T),Math.floor(target.y/T));
  const wp=p&&p.length>2?p[2]:target,d=dist(a,wp)||1;
  return{vx:(wp.x-a.x)/d*140,vy:(wp.y-a.y)/d*140,face:Math.atan2(target.y-a.y,target.x-a.x)};}
const SKILLS=['manipular','selar_porta','camadas','defesa','cooperacao','ajuda','estrategia','selar_detectado','sequencia'];
const {detect}=require('./detector_portas.js');
const DETECTED=detect().segments.filter(sg=>sg.disconnects&&sg.gap<=2).slice(0,12);
function scenario(skill,seed){const rnd=mulberry32(seed),door=DOORS[seed%2];
  const north=door.tile[1]<33;
  const street=()=>({x:(10+rnd()*14)*T,y:(30+rnd()*6)*T});
  let bid=0,aid=0;
  const B=(p,size)=>{const s=size||SIZES[Math.floor(rnd()*SIZES.length)];
    return{x:p.x,y:p.y,vx:0,vy:0,w:s.w,h:s.h,_id:++bid};};
  const A=p=>({x:p.x,y:p.y,vx:0,vy:0,face:0,_id:++aid});
  // movel atrapalhando na frente da porta (lado rua)
  const blocker=()=>B({x:door.x+(rnd()*160-80),y:door.y+(north?-260:180)}); // dentro quarto
  const inside=()=>({x:door.x+(rnd()*200-100),y:door.y+(north?-200:200)});
  const layer2={x:door.x,y:door.y+(north?-70:70)};
  switch(skill){
   case 'manipular':return{boxes:[B(inside()),blocker()],agents:[A(inside())],targets:[door],door,time:100,main:0};
   case 'selar_porta':return{boxes:[B(inside(),{w:56,h:56}),blocker()],agents:[A(inside())],targets:[door],door,time:100,main:0};
   case 'camadas':return{boxes:[B(inside(),{w:56,h:56}),B(inside(),{w:56,h:56}),blocker()],
     agents:[A(inside())],targets:[door,layer2],door,time:160,main:0};
   case 'defesa':return{boxes:[B(door,{w:56,h:56})],
     agents:[A({x:door.x+150,y:door.y+(north?-150:150)})],targets:[door],door,time:45,zombie:true,main:0};
   case 'cooperacao':return{boxes:[B(inside(),{w:56,h:56}),B(inside(),{w:56,h:56}),blocker()],
     agents:[A(inside()),A(inside()),A(inside())],targets:[door,layer2],door,time:160,team:true,main:0};
   case 'ajuda':{const b=B({x:door.x+220,y:door.y+(north?220:-220)},{w:56,h:56});
     return{boxes:[b,blocker()],agents:[A(street()),A({x:b.x+55,y:b.y})],targets:[door],door,time:100,help:true,main:0};}
   case 'selar_detectado':{const seg=DETECTED[seed%DETECTED.length];
     const d={tile:seg.tile,x:seg.tile[0]*T+32,y:seg.tile[1]*T+32};
     const near=()=>({x:d.x+(rnd()*500-250),y:d.y+(rnd()*500-250)});
     return{boxes:[B(near(),{w:56,h:56}),B({x:d.x+150,y:d.y+120})],agents:[A(near())],targets:[d],door:d,time:100,main:0};}
   case 'sequencia':{const b=B({x:door.x+(north?-180:180),y:door.y+(north?-260:180)},{w:56,h:56});
     return{boxes:[b],agents:[A(inside())],targets:[door],door,time:100,main:0,seq:true};}
   case 'estrategia':return{boxes:[B(inside(),{w:56,h:56}),B(inside(),{w:56,h:56}),blocker()],
     agents:[A(inside()),A(inside()),A(inside())],targets:[door,layer2],door,time:160,team:true,zombie:true,main:0};
  }}
function run(skill,seed,mode,trace){
  _agents.clear();
  const sc=scenario(skill,seed),sim=new Sim(sc.boxes,sc.agents),north=sc.door.tile[1]<33;
  const zombie=sc.zombie?{x:sc.door.x+350,y:sc.door.y+(north?250:-250),vx:0,vy:0,face:0,_id:99}:null;
  const blocker=sc.boxes[sc.boxes.length-1];
  const hasBlocker=['manipular','selar_porta','camadas','cooperacao','ajuda','estrategia','selar_detectado','sequencia'].includes(skill);
  let cmds=[]; const contrib={}; // agente->caixa->segundos contato empurrando
  const noteAssign=(ai,bi)=>{const a=sc.agents[ai],b=sc.boxes[bi];
    const dx=Math.max(Math.abs(a.x-b.x)-b.w/2,0),dy=Math.max(Math.abs(a.y-b.y)-b.h/2,0);
    if(Math.hypot(dx,dy)<42){const k=ai+'->box'+bi;contrib[k]=Math.round(((contrib[k]||0)+0.1)*10)/10;}};
  const partial=()=>{const dB=dist(blocker,sc.door);
    if(['camadas','cooperacao','estrategia'].includes(skill)){
      const p=dB<=50,c=dist(sc.boxes[1],sc.targets[1])<=75;
      return p&&c?'completo':p?'so_porta':c?'so_camada':'nenhum';}
    if(skill==='ajuda')return(dB<=42||dist(sc.boxes[0],sc.door)<=42)?'completo':'nenhum';
    if(skill==='manipular')return dB<=50?'completo':dB<=130?'parcial_perto':'nenhum';
    if(skill==='selar_porta')return(dB<=42||dist(sc.boxes[0],sc.door)<=42)?'completo':Math.min(dB,dist(sc.boxes[0],sc.door))<=130?'parcial_perto':'nenhum';
    if(skill==='defesa')return dist(sc.boxes[0],sc.door)<=64?'completo'
      :dist(sc.boxes[0],sc.door)<=140?'parcial_perto':'nenhum';
    return null;};
  const details=()=>({door:sc.door.tile,north,blocker:{w:blocker.w,h:blocker.h,dDoor:Math.round(dist(blocker,sc.door))},
    boxes:sc.boxes.map(b=>({x:Math.round(b.x),y:Math.round(b.y),w:b.w,h:b.h,dDoor:Math.round(dist(b,sc.door)),
      dLayer:sc.targets[1]?Math.round(dist(b,sc.targets[1])):null})),
    agents:sc.agents.map(a=>({x:Math.round(a.x),y:Math.round(a.y)}))});
  for(let s=0;s<sc.time*60;s++){
    if(s%6===0){cmds=[];
      const blockerInWay=hasBlocker&&dist(blocker,sc.door)<230;
      if(sc.seq&&mode!=='v6'){
        const b=sc.boxes[0],d=sc.door,dirY=north?1:-1;
        const stages=[
          {name:'retirar_parede',p:sc._extract||{x:b.x+160,y:b.y}}, // lateral, solta da parede
          {name:'centro',p:{x:d.x,y:d.y-dirY*200}},
          {name:'alinhar',p:{x:d.x,y:d.y-dirY*140}},
          {name:'fechar',p:{x:d.x,y:d.y}}];
        if(sc._stage===undefined){sc._stage=0;sc._stageOk={detectar:true};sc._extract={x:b.x+(north?160:-160),y:b.y};}
        const st=stages[Math.min(sc._stage,3)];
        if(sc._stageT===undefined)sc._stageT=sim.t;
        if(dist(b,st.p)<=55){sc._stageOk[st.name]=true;sc._stage++;sc._stageT=sim.t;}
        else if(sim.t-sc._stageT>22&&sc._stage<3){sc._stage++;sc._stageT=sim.t;}
        cmds[0]=pushCmd(sc.agents[0],b,stages[Math.min(sc._stage,3)].p);
      }

      else if(mode.startsWith('v8')){
        const dirIn=north?-1:1, layer=sc.targets[1];
        if(sc._ph===undefined){sc._ph=0;sc._phT=sim.t;sc._wp={};
          const freePt=(p)=>{const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T);
            return !isSolid(tx,ty)&&!isSolid(tx+1,ty)&&!isSolid(tx-1,ty)&&!isSolid(tx,ty+1)&&!isSolid(tx,ty-1);};
          const pickStage=(box,sign)=>{let best=null,bd=1e18;
            for(const sg of[sign,-sign])for(const dx of[150,200,260,320])for(const dy of[120,170,230]){
              const p={x:sc.door.x+sg*dx,y:sc.door.y+dirIn*dy};
              if(!freePt(p))continue;
              const d=dist(box,p)+0.7*dist(p,layer||sc.door)+(sg!==sign?60:0);
              if(d<bd){bd=d;best=p;}}
            return best||{x:sc.door.x+sign*200,y:sc.door.y+dirIn*200};};
          sc._stage=pickStage(sc.boxes[1]||blocker,1);
          sc._stage2=pickStage(sc.boxes[0],-1);
          if(dist(sc._stage,sc._stage2)<150)sc._stage2=pickStage(sc.boxes[0],1);
        }
        const dB=dist(blocker,sc.door), bi=sc.boxes.indexOf(blocker);
        const Praw=(ai,boxIdx,t)=>{noteAssign(ai,boxIdx);
          if(mode==='v8w'){if(!sc._retry)sc._retry={};
            const k=ai+'_'+boxIdx+'_'+Math.round(t.x)+'_'+Math.round(t.y),b=sc.boxes[boxIdx];
            if(!sc._retry[k])sc._retry[k]={i:0,best:dist(b,t),t:sim.t};
            const r=sc._retry[k],d=dist(b,t);
            if(d<r.best-8){r.best=d;r.t=sim.t;}
            else if(sim.t-r.t>12&&d>55){r.i=(r.i+1)%6;r.t=sim.t;r.best=d;}
            const off=[[0,0],[45,0],[-45,0],[0,dirIn*70],[60,dirIn*40],[-60,dirIn*40]][r.i];
            t={x:t.x+off[0],y:t.y+off[1]};}
          return pushCmd(sc.agents[ai],sc.boxes[boxIdx],t);};
        const P=(ai,boxIdx,t)=>(mode==='v8s'||mode==='v8t')?PS(ai,boxIdx,t):Praw(ai,boxIdx,t);
        // empurrao por waypoints alinhados (centro->alinhar->final), como sequencia
        const PV=(ai,boxIdx,final)=>{if(mode==='v8s'||mode==='v8t')return PS(ai,boxIdx,final);const b=sc.boxes[boxIdx],k='box'+boxIdx+'_'+Math.round(final.x)+'_'+Math.round(final.y);
          if(!sc._wp[k])sc._wp[k]={i:0,t:sim.t};
          const w=sc._wp[k],pts=[{x:final.x,y:final.y+dirIn*200},{x:final.x,y:final.y+dirIn*130},final];
          if(w.i<2&&(dist(b,pts[w.i])<=55||sim.t-w.t>30)){w.i++;w.t=sim.t;}
          if(w.i===2&&dist(b,final)>240){w.i=0;w.t=sim.t;}
          return P(ai,boxIdx,pts[w.i]);};
        const setPh=p=>{if(sc._ph!==p){sc._ph=p;sc._phT=sim.t;}};
        // servo direto (politica): A* ate atras do movel, empurra pelo centro
        // com correcao lateral; forca cai perto do alvo (regra Joao)
        const PS=(ai,boxIdx,target)=>{noteAssign(ai,boxIdx);
          const a=sc.agents[ai],b=sc.boxes[boxIdx];
          const dx=target.x-b.x,dy=target.y-b.y,d=Math.hypot(dx,dy)||1;
          const ux=dx/d,uy=dy/d,px=-uy,py=ux,face=Math.atan2(uy,ux);
          const hx=Math.abs(ux)*b.w/2+Math.abs(uy)*b.h/2;
          const relx=a.x-b.x,rely=a.y-b.y;
          const along=relx*ux+rely*uy,lat=relx*px+rely*py;
          if(!sc._servo)sc._servo={};
          const k=ai+'_'+boxIdx+'_'+Math.round(target.x)+'_'+Math.round(target.y);
          if(!sc._servo[k])sc._servo[k]={st:'approach',t:sim.t,latOff:0,boxRef:null,boxT:sim.t};
          const sv=sc._servo[k];
          const stand={x:b.x-ux*(hx+24)+px*sv.latOff,y:b.y-uy*(hx+24)+py*sv.latOff};
          if(sv.st==='approach'&&dist(a,stand)<42&&along<-hx+15){sv.st='push';sv.t=sim.t;}
          else if(sv.st==='push'&&(along>-hx+12||Math.abs(lat)>hx+75)){sv.st='approach';sv.t=sim.t;}
          if(sv.st==='approach'&&sim.t-sv.t>14){sv.latOff=sv.latOff===0?45:-sv.latOff;sv.t=sim.t;}
          if(sv.st==='approach'){
            const blocked=new Set();
            for(const o of [b]){const r=Math.ceil(Math.max(o.w,o.h)/2/T); // so movel-alvo; outros podem ser afastados
              for(let tx=Math.floor(o.x/T)-r;tx<=Math.floor(o.x/T)+r;tx++)
              for(let ty=Math.floor(o.y/T)-r;ty<=Math.floor(o.y/T)+r;ty++)
                if(Math.abs(tx*T+32-o.x)<o.w/2+24&&Math.abs(ty*T+32-o.y)<o.h/2+24)blocked.add(tx+','+ty);}
            blocked.delete(Math.floor(stand.x/T)+','+Math.floor(stand.y/T));
            blocked.delete(Math.floor(a.x/T)+','+Math.floor(a.y/T));
            const bk=[...blocked].sort().join(';');
            const p=cachedPath(a,Math.floor(stand.x/T),Math.floor(stand.y/T),bk,blocked)
              ||cachedPath(a,Math.floor(stand.x/T),Math.floor(stand.y/T));
            let wp=stand;
            if(p&&p.length>1){wp=p[p.length-1];for(const q of p){wp=q;if(dist(a,q)>52)break;}}
            const dd=dist(a,wp)||1,sp=140*Math.min(1,dist(a,stand)/70+0.35);
            return{vx:(wp.x-a.x)/dd*sp,vy:(wp.y-a.y)/dd*sp,face};}
          // movel travado (outro movel/parede no caminho): reposicionar p/ canto
          if(!sv.boxRef||sim.t-sv.boxT>4){
            if(sv.boxRef&&dist(b,sv.boxRef)<12&&d>60){
              sv.latOff=sv.latOff===0?55:-sv.latOff;sv.st='approach';sv.t=sim.t;
              sv.boxRef={x:b.x,y:b.y};sv.boxT=sim.t;
              return{vx:-ux*90,vy:-uy*90,face};}
            sv.boxRef={x:b.x,y:b.y};sv.boxT=sim.t;}
          const scale=d<170?Math.max(.22,d/170):1;          const aimLat=clamp(-lat*0.7,-50,50);
          const gx=b.x+ux*50+px*aimLat,gy=b.y+uy*50+py*aimLat;
          const vx=gx-a.x,vy=gy-a.y,l=Math.hypot(vx,vy)||1;
          return{vx:vx/l*140*scale,vy:vy/l*140*scale,face};};
        const useServo=mode==='v8s'||mode==='v8t';
        const doorAim=(mode==='v8v'||mode==='v8w')?{x:sc.door.x,y:sc.door.y-dirIn*25}:sc.door;
        const layerAim=(mode==='v8v'||mode==='v8w')&&layer?{x:layer.x,y:layer.y+dirIn*45}:layer;
        const corridorBlocked=(box)=>{ // outro movel entre blocker e porta?
          const ux=sc.door.x-blocker.x,uy=sc.door.y-blocker.y,l=Math.hypot(ux,uy)||1;
          const rx=box.x-blocker.x,ry=box.y-blocker.y;
          const along=(rx*ux+ry*uy)/l,lat=Math.abs(rx*(-uy/l)+ry*(ux/l));
          return along>30&&along<l+40&&lat<120;};
        if((mode==='v8z'||mode==='v8final')&&sc.team){ // relay porta: a0 aproxima, a2 sela, a1 camada
          if(sc._ph===0&&dB<=150)setPh(1);
          else if(sc._ph===1&&(dB<=45||sim.t-sc._phT>45))setPh(2);
          else if(sc._ph===2&&dB>120)setPh(0);
          const idle={vx:0,vy:0,face:0};
          if(sc._ph===0){cmds[0]=P(0,bi,sc.door);cmds[1]=idle;cmds[2]=idle;}
          else if(sc._ph===1){cmds[0]=idle;cmds[1]=idle;cmds[2]=P(2,bi,sc.door);}
          else{cmds[0]=idle;cmds[1]=P(1,1,layer);cmds[2]=idle;}
        }else if(mode==='v8final'&&skill==='camadas'){ // porta -> camada, direto, histerese
          if(sc._ph===0&&(dB<=45||sim.t-sc._phT>75))setPh(1);
          else if(sc._ph===1&&dB>120)setPh(0);
          cmds[0]=sc._ph===0?P(0,bi,sc.door):P(0,1,layer);
        }else if(mode==='v8x'&&sc.team){ // papeis sequenciais puros, sem tocar porta selada
          if(sc._ph===0&&(dB<=45||sim.t-sc._phT>75))setPh(1);
          else if(sc._ph===1&&dB>120)setPh(0);
          const idle={vx:0,vy:0,face:0};
          if(sc._ph===0){cmds[0]=P(0,bi,sc.door);cmds[1]=idle;cmds[2]=idle;}
          else{cmds[0]=idle;cmds[1]=P(1,1,layer);cmds[2]=idle;}
        }else if(mode==='v8y'&&sc.team){ // a1 limpa corredor, a0 porta+camada, a2 relay final camada
          if(sc._ph===0&&(dB<=45||sim.t-sc._phT>75))setPh(1);
          else if(sc._ph===1&&dB>120)setPh(0);
          const idle={vx:0,vy:0,face:0};
          if(sc._ph===0){cmds[0]=P(0,bi,sc.door);
            cmds[1]=corridorBlocked(sc.boxes[0])?P(1,0,sc._stage2):idle;cmds[2]=idle;}
          else{cmds[0]=P(0,1,layer);cmds[1]=idle;cmds[2]=idle;}
        }else if((mode==='v8u'||mode==='v8v'||mode==='v8w')&&skill==='camadas'){
          if(sc._ph===0&&(!corridorBlocked(sc.boxes[0])||sim.t-sc._phT>35))setPh(1);
          else if(sc._ph===1&&(dB<=45||sim.t-sc._phT>75))setPh(2);
          else if(sc._ph===2&&dB>110)setPh(1);
          cmds[0]=sc._ph===0?P(0,0,sc._stage2):sc._ph===1?P(0,bi,doorAim):P(0,1,layerAim);
        }else if((mode==='v8u'||mode==='v8v'||mode==='v8w')&&sc.team){
          if(sc._ph===0&&(dB<=45||sim.t-sc._phT>75))setPh(1);
          else if(sc._ph===1&&dB>120)setPh(0);
          if(sc._ph===0){
            cmds[0]=P(0,bi,doorAim);
            cmds[1]=(mode==='v8v'||mode==='v8w')?{vx:0,vy:0,face:0}
              :(dist(sc.boxes[1],sc._stage)>65?P(1,1,sc._stage)
              :gotoCmd(sc.agents[1],{x:sc._stage.x,y:sc._stage.y+dirIn*110}));
            cmds[2]=corridorBlocked(sc.boxes[0])?P(2,0,sc._stage2)
              :gotoCmd(sc.agents[2],{x:sc.door.x-150,y:sc.door.y+dirIn*190});
          }else{
            cmds[0]=(mode==='v8v'||mode==='v8w')?{vx:0,vy:0,face:0}:gotoCmd(sc.agents[0],{x:sc.door.x-170,y:sc.door.y+dirIn*230});
            if(mode==='v8w'){ // relay: a1 aproxima camada, a2 posiciona final
              if(dist(sc.boxes[1],layerAim)<=170){cmds[1]={vx:0,vy:0,face:0};cmds[2]=P(2,1,layerAim);}
              else{cmds[1]=P(1,1,layerAim);cmds[2]={vx:0,vy:0,face:0};}
            }else{cmds[1]=P(1,1,layerAim);
            cmds[2]=P(2,bi,doorAim);} // segurar porta (2o agente no mesmo movel)
          }
        }else if((mode==='v8u'||mode==='v8v'||mode==='v8w')&&(skill==='manipular'||skill==='selar_porta')){
          if(sc._ph===0&&(!corridorBlocked(sc.boxes[0])||sim.t-sc._phT>35))setPh(1);
          cmds[0]=sc._ph===0?P(0,0,sc._stage2):P(0,bi,doorAim);
        }else if(skill==='camadas'){
          if(mode==='v8c'||mode==='v8t'){ // estagia camada lateral -> porta -> camada
            if(sc._ph===0&&(dist(sc.boxes[1],sc._stage)<=65||sim.t-sc._phT>45))setPh(1);
            else if(sc._ph===1&&(dB<=45||sim.t-sc._phT>70))setPh(2);
            else if(sc._ph===2&&dB>110)setPh(1);
            cmds[0]=sc._ph===0?P(0,1,sc._stage):sc._ph===1?PV(0,bi,sc.door):PV(0,1,layer);
          }else{ // porta -> camada, histerese
            if(sc._ph===0&&(dB<=45||sim.t-sc._phT>70))setPh(1);
            else if(sc._ph===1&&dB>110)setPh(0);
            cmds[0]=sc._ph===0?PV(0,bi,sc.door):PV(0,1,layer);
          }
        }else if(sc.team){
          if(mode==='v8c'||mode==='v8t'){
            // a0 porta; a1 estagia camada e depois coloca; a2 tira box0 da
            // frente (estrategia anti-zumbi) e depois SEGURA movel da porta
            // enquanto camada entra (2 agentes no mesmo movel, sequencial)
            if(sc._ph===0&&(dB<=45||sim.t-sc._phT>70))setPh(1);
            else if(sc._ph===1&&dB>120)setPh(0);
            if(sc._ph===0){
              cmds[0]=PV(0,bi,sc.door);
              cmds[1]=dist(sc.boxes[1],sc._stage)>65?P(1,1,sc._stage)
                :gotoCmd(sc.agents[1],{x:sc._stage.x,y:sc._stage.y+dirIn*110});
              cmds[2]=dist(sc.boxes[0],sc._stage2)>65&&dist(sc.boxes[0],sc.door)<330
                ?P(2,0,sc._stage2):gotoCmd(sc.agents[2],{x:sc.door.x-150,y:sc.door.y+dirIn*190});
            }else{
              cmds[0]=gotoCmd(sc.agents[0],{x:sc.door.x-170,y:sc.door.y+dirIn*230});
              cmds[1]=PV(1,1,layer);
              cmds[2]=P(2,bi,sc.door); // segurar porta
            }
          }else{ // v8 simultaneo (diagnostico: atrapalha)
            if(sc._ph===0&&(dB<=45||sim.t-sc._phT>70))setPh(1);
            else if(sc._ph===1&&dB>110)setPh(0);
            if(sc._ph===0){cmds[0]=PV(0,bi,sc.door);
              cmds[1]=dist(sc.boxes[1],sc._stage)>65?P(1,1,sc._stage):gotoCmd(sc.agents[1],sc._stage);
              cmds[2]=PV(2,bi,sc.door);
            }else{cmds[0]=P(0,bi,sc.door);cmds[1]=PV(1,1,layer);cmds[2]=PV(2,1,layer);}
          }
        }else if(sc.help){
          if(mode==='v8b'){cmds[0]=PV(0,bi,sc.door);cmds[1]=P(1,bi,sc.door);}
          else{cmds[0]=PV(0,bi,sc.door);cmds[1]=P(1,0,sc.door);}
        }else if(skill==='defesa')cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.door);
        else if(skill==='selar_detectado')cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0]);
        else cmds[0]=mode==='v8final'?P(0,bi,sc.door):PV(0,bi,sc.door); // manipular/selar
      }
      else if(mode==='v6'){cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0]);
        for(let i=1;i<sc.agents.length;i++)cmds[i]={vx:0,vy:0,face:0};}
      else if(skill==='defesa')cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.door);
      else if(sc.team){
        cmds[0]=pushCmd(sc.agents[0],blocker,sc.door);
        cmds[1]=pushCmd(sc.agents[1],sc.boxes[1],sc.targets[1]);
        cmds[2]=gotoCmd(sc.agents[2],{x:sc.door.x+220,y:sc.door.y+(north?-180:180)});}
      else if(sc.help){
        cmds[0]=pushCmd(sc.agents[0],blocker,sc.door);
        cmds[1]=gotoCmd(sc.agents[1],{x:1100,y:2100});}
      else{ // solo: tira movel da frente, camada interna, depois porta
        if(skill==='camadas'&&dist(sc.boxes[1],sc.targets[1])>60)
          cmds[0]=pushCmd(sc.agents[0],sc.boxes[1],sc.targets[1]);
        else cmds[0]=pushCmd(sc.agents[0],skill==='selar_detectado'?sc.boxes[0]:(hasBlocker?blocker:sc.boxes[0]),sc.targets[0]);}
    }
    sim.step(cmds);
    if(zombie&&s%6===0&&dist(sc.boxes[0],sc.door)<=80){
      const zs=new Sim([sc.boxes[0]],[zombie]);
      zs.step([pushCmd(zombie,sc.boxes[0],{x:sc.boxes[0].x,y:sc.boxes[0].y+(north?320:-320)})]);}
    if(trace&&s%300===0)trace.push({t:sim.t,boxes:sc.boxes.map(b=>[Math.round(b.x),Math.round(b.y),b.w,b.h]),
      agents:sc.agents.map(a=>[Math.round(a.x),Math.round(a.y)])});
    if(s%30===0){
      if(skill==='manipular'&&dist(blocker,sc.door)<=50)return{ok:true,t:sim.t,details:details(),contrib,partial:partial()};
      if(skill==='sequencia'&&dist(sc.boxes[0],sc.door)<=42)
        return{ok:true,t:sim.t,stages:{...(sc._stageOk||{}),fechar:true},details:details(),contrib,partial:partial()};
      if((skill==='selar_porta'||skill==='ajuda'||skill==='selar_detectado')&&(dist(blocker,sc.door)<=42||dist(sc.boxes[0],sc.door)<=42))return{ok:true,t:sim.t,details:details(),contrib,partial:partial()};
      if(['camadas','cooperacao','estrategia'].includes(skill)
        &&dist(blocker,sc.door)<=50&&dist(sc.boxes[1],sc.targets[1])<=75)return{ok:true,t:sim.t,details:details(),contrib,partial:partial()};
    }
  }
  if(skill==='defesa')return{ok:dist(sc.boxes[0],sc.door)<=64,t:sim.t,details:details(),contrib,partial:partial()};
  return{ok:false,t:sim.t,stages:sc._stageOk||{},details:details(),contrib,partial:partial()};
}
function evaluate(base,n){const out={};
  for(const k of SKILLS){let a=0,b=0;
    for(let i=0;i<n;i++){if(run(k,base+i,'v6').ok)a++;if(run(k,base+i,'treinado').ok)b++;}
    out[k]={anterior_v6:a/n,atual:b/n,n};console.log(k,Math.round(b/n*100),'vs',Math.round(a/n*100));}
  return out;}
if(require.main===module){
  const at=new Date().toISOString();
  console.log('VALIDACAO REAL 200/habilidade ineditas 50000000+');
  const val=evaluate(50000000,200);
  const rep={at,validacao:val,mapa:'Two Houses real 35x57, portas 11,25/13,42, moveis reais varios formatos na frente',
    nota:'atual=papeis+tirar movel+selagem; anterior=v6 solo ignora. Fisica lab intacta, nao Box2D.'};
  const rf=path.join(__dirname,`v7_real_relatorio_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(rf,JSON.stringify(rep,null,1));
  const ck=path.join(__dirname,'checkpoints',`v7_real_config_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(ck,JSON.stringify({motor:'v2+A* waypoint',papeis:1,at},null,1));
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
  console.log('CKPT',ck);
}
module.exports={run,evaluate,SKILLS,sealed,SIZES};
