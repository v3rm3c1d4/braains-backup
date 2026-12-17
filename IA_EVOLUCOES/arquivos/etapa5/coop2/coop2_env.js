// Coop 2 humanos — lab isolado (não altera build validada nem física original).
// Líder escolhe abrigo entre 3 cômodos por custo ponderado; 2 ajudantes buscam
// caixas em outros cômodos e levam a slots distintos no abrigo.
// Física/valores reusados: humano 40x40 Speed140 damping5, caixa 56, taco sem parede.
// Controlador por ajudante: Etapa10A (A* jogador->posição empurrão + planejador A* caixa + v2).
'use strict';
const fs=require('fs'),path=require('path');
const {mulberry32,clamp,dist,ARENA,HUMAN,BOX,BAT}=require('../etapa5_box_transport_env.js');
const {Etapa10AAgent}=require('../etapa10a_posicionamento.js');

const BEST=JSON.parse(fs.readFileSync(path.join(__dirname,'..','checkpoints',
  'etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json'),'utf8')).params;

const ROOMS=[
 {id:'esquerda', cx:225, cy:320, entrances:1, area:450*640, slots:[[130,190],[250,190],[130,320],[250,320]]},
 {id:'direita-cima', cx:675, cy:160, entrances:2, area:450*320, slots:[[590,90],[720,90],[590,210],[720,210]]},
 {id:'direita-baixo', cx:675, cy:480, entrances:2, area:450*320, slots:[[590,420],[720,420],[590,540],[720,540]]},
];
function makeScenario(seed,nBoxes=4){
  const rnd=mulberry32(seed*2654435761>>>0);
  const gapY=200+rnd()*240, gapH=150, gapX=600+rnd()*150;
  const walls=[
    {x:450,y:(gapY-gapH/2)/2,w:24,h:gapY-gapH/2},
    {x:450,y:(gapY+gapH/2+ARENA.h)/2,w:24,h:ARENA.h-(gapY+gapH/2)},
    // parede horizontal direita com passagem
    {x:(450+(gapX-75))/2,y:320,w:(gapX-75)-450,h:24},
    {x:((gapX+75)+900)/2,y:320,w:900-(gapX+75),h:24},
  ].filter(w=>w.w>4&&w.h>4);
  const zones=[ // caixas espalhadas pelos 3 cômodos
    {x:[90,360],y:[80,560]},{x:[540,820],y:[70,250]},{x:[540,820],y:[390,570]},{x:[90,360],y:[80,560]}];
  const boxes=[];
  for(let i=0;i<nBoxes;i++){const z=zones[i%zones.length];
    let p,tries=0;
    do{p={x:z.x[0]+rnd()*(z.x[1]-z.x[0]),y:z.y[0]+rnd()*(z.y[1]-z.y[0])};tries++;}
    while(tries<50&&boxes.some(b=>dist(b,p)<110));
    boxes.push(p);}
  const agents=[{x:180,y:300},{x:180,y:360}];
  return {seed,walls,gap:{x:450,y:gapY},boxes,agents};
}
// Líder: menor custo = wDist*distMedia/900 + wEntr*entradas - wArea*area/maxArea
function leaderChoose(scen,weights){
  let best=null;
  for(const room of ROOMS){
    const avg=scen.boxes.reduce((a,b)=>a+dist(b,room),0)/scen.boxes.length;
    const cost=weights.wDist*avg/900+weights.wEntr*room.entrances-weights.wArea*room.area/(450*640);
    if(!best||cost<best.cost)best={room,cost,avgDist:avg};
  }
  return best;
}
class CoopEnv{
  constructor(scen,nAgents){
    this.s=scen;this.t=0;this.dt=1/60;this.walls=scen.walls;
    this.agents=scen.agents.slice(0,nAgents).map(a=>({x:a.x,y:a.y,vx:0,vy:0,face:0,pathLen:0}));
    this.boxes=scen.boxes.map(b=>({x:b.x,y:b.y,vx:0,vy:0,done:false,claimedBy:-1,slot:null}));
    this.collisions=0;
  }
  delivered(){return this.boxes.filter(b=>b.done).length;}
  success(){return this.boxes.every(b=>b.done);}
  step(cmds){
    const dt=this.dt;
    this.agents.forEach((a,i)=>{
      const cmd=cmds[i]||{vx:0,vy:0,face:a.face};
      const k=1-Math.exp(-HUMAN.linearDamping*dt);
      a.vx+=(cmd.vx-a.vx)*k;a.vy+=(cmd.vy-a.vy)*k;a.face=cmd.face;
      const px=a.x,py=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;
      a.pathLen+=Math.hypot(a.x-px,a.y-py);
      a.x=clamp(a.x,HUMAN.r,ARENA.w-HUMAN.r);a.y=clamp(a.y,HUMAN.r,ARENA.h-HUMAN.r);
      for(const w of this.walls)this.collideCircle(a,w);
    });
    // separação agente-agente
    for(let i=0;i<this.agents.length;i++)for(let j=i+1;j<this.agents.length;j++){
      const A=this.agents[i],B=this.agents[j],d=dist(A,B);
      if(d<40&&d>0.01){const push=(40-d)/2,ux=(B.x-A.x)/d,uy=(B.y-A.y)/d;
        A.x-=ux*push;A.y-=uy*push;B.x+=ux*push;B.y+=uy*push;this.collisions++;}
    }
    for(const b of this.boxes){
      const bk=Math.exp(-BOX.linearDamping*dt);b.vx*=bk;b.vy*=bk;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      b.x=clamp(b.x,BOX.half,ARENA.w-BOX.half);b.y=clamp(b.y,BOX.half,ARENA.h-BOX.half);
      for(const w of this.walls)this.collideBox(b,w);
      for(const a of this.agents){
        this.push(a,a.x,a.y,HUMAN.r,1.0,b);
        const tip={x:a.x+Math.cos(a.face)*BAT.reach,y:a.y+Math.sin(a.face)*BAT.reach};
        this.push(a,tip.x,tip.y,BAT.r,0.85,b);
      }
      if(!b.done&&b.slot&&dist(b,b.slot)<=56)b.done=true;
    }
    for(let i=0;i<this.boxes.length;i++)for(let j=i+1;j<this.boxes.length;j++){
      const A=this.boxes[i],B=this.boxes[j];
      const ox=56-Math.abs(A.x-B.x),oy=56-Math.abs(A.y-B.y);
      if(ox>0&&oy>0){if(ox<oy){const s=A.x<B.x?-1:1;A.x+=s*ox/2;B.x-=s*ox/2;}
        else{const s=A.y<B.y?-1:1;A.y+=s*oy/2;B.y-=s*oy/2;}}
    }
    this.t+=dt;
  }
  collideCircle(c,w){const nx=clamp(c.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(c.y,w.y-w.h/2,w.y+w.h/2);
    let dx=c.x-nx,dy=c.y-ny;const d2=dx*dx+dy*dy;
    if(d2<HUMAN.r*HUMAN.r){if(d2<1e-6){dx=0;dy=-1;}const d=Math.sqrt(d2)||1;
      c.x+=dx/d*(HUMAN.r-d);c.y+=dy/d*(HUMAN.r-d);
      const vn=c.vx*dx/d+c.vy*dy/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d;this.collisions++;}}}
  collideBox(b,w){const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x),oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
    if(ox>0&&oy>0){this.collisions++;
      if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}}
  push(a,cx,cy,r,strength,b){
    const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
    let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
    if(d<r){if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
      const ux=dx/(d||1),uy=dy/(d||1),vn=a.vx*ux+a.vy*uy;
      if(vn>0){const t=vn*strength,cur=b.vx*ux+b.vy*uy;
        if(t>cur){b.vx+=(t-cur)*ux;b.vy+=(t-cur)*uy;}}
      if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}
}
// mode: 'coop' (líder+atribuição exclusiva) | 'solo' (1 humano) | 'semcoord' (2, duplicam alvo)
function runEpisode(seed,weights={wDist:1,wEntr:0.15,wArea:0.1},mode='coop',maxT=150){
  const scen=makeScenario(seed);
  const choice=mode==='semcoord'?{room:ROOMS[1],cost:0,avgDist:0}:leaderChoose(scen,weights);
  const room=choice.room;
  const nAgents=mode==='solo'?1:2;
  const env=new CoopEnv(scen,nAgents);
  // slots otimizados: permutação caixa->slot de menor distância total
  {const slots=room.slots.map(s=>({x:s[0],y:s[1]}));
   let bestPerm=null,bestCost=1e18;
   const perm=(arr,l)=>{if(l===arr.length){const c=arr.reduce((a,si,i)=>a+dist(env.boxes[i],slots[si]),0);
     if(c<bestCost){bestCost=c;bestPerm=[...arr];}return;}
     for(let i=l;i<arr.length;i++){[arr[l],arr[i]]=[arr[i],arr[l]];perm(arr,l+1);[arr[l],arr[i]]=[arr[i],arr[l]];}};
   perm(slots.map((_,i)=>i),0);
   env.boxes.forEach((b,i)=>b.slot=slots[bestPerm[i]]);}
  const helpers=env.agents.map(()=>({ctrl:null,boxIdx:-1,stallT:0,lastBoxPos:null}));
  let replans=0;
  const obstaclesFor=(idx)=>env.walls.concat(env.boxes
    .filter((b,i)=>i!==idx).map(b=>({x:b.x,y:b.y,w:56,h:56})));
  let assignments=0,duplicates=0;
  const assign=(hi)=>{
    const a=env.agents[hi];
    let best=-1,bd=1e18;
    env.boxes.forEach((b,i)=>{
      if(b.done)return;
      if(mode!=='semcoord'&&b.claimedBy>=0&&b.claimedBy!==hi)return;
      const d=dist(a,b)+0.5*dist(b,b.slot);
      if(d<bd){bd=d;best=i;}
    });
    if(best<0){helpers[hi].boxIdx=-1;helpers[hi].ctrl=null;return;}
    if(env.boxes[best].claimedBy>=0&&env.boxes[best].claimedBy!==hi)duplicates++;
    env.boxes[best].claimedBy=hi;assignments++;
    helpers[hi].boxIdx=best;
    helpers[hi].ctrl=new Etapa10AAgent(BEST,obstaclesFor(best),ARENA,env.boxes[best].slot);
    helpers[hi].lastBoxPos={x:env.boxes[best].x,y:env.boxes[best].y};helpers[hi].stallT=0;
  };
  helpers.forEach((_,hi)=>assign(hi));
  while(env.t<maxT&&!env.success()){
    const cmds=helpers.map((h,hi)=>{
      if(h.boxIdx<0||env.boxes[h.boxIdx].done){assign(hi);}
      if(h.boxIdx<0)return {vx:0,vy:0,face:0};
      // replanejo por estagnação: caixa sem progresso 20s -> novo controlador c/ obstáculos atuais
      if(h.lastBoxPos&&dist(env.boxes[h.boxIdx],h.lastBoxPos)>20){
        h.lastBoxPos={x:env.boxes[h.boxIdx].x,y:env.boxes[h.boxIdx].y};h.stallT=0;}
      else{h.stallT+=env.dt;
        if(h.stallT>20){replans++;h.stallT=0;
          h.ctrl=new Etapa10AAgent(BEST,obstaclesFor(h.boxIdx),ARENA,env.boxes[h.boxIdx].slot);
          h.lastBoxPos={x:env.boxes[h.boxIdx].x,y:env.boxes[h.boxIdx].y};}}
      const shim={agent:env.agents[hi],box:env.boxes[h.boxIdx],
        dest:env.boxes[h.boxIdx].slot,dt:env.dt,s:{gap:null}};
      return h.ctrl.act(shim);
    });
    env.step(cmds);
  }
  return {seed,mode,shelter:room.id,success:env.success(),delivered:env.delivered(),
    nBoxes:env.boxes.length,time:+env.t.toFixed(2),collisions:env.collisions,
    pathLen:Math.round(env.agents.reduce((a,x)=>a+x.pathLen,0)),
    assignments,duplicates,replans};
}
function evaluate(seeds,weights,mode){
  const rs=seeds.map(s=>runEpisode(s,weights,mode));
  const n=rs.length,succ=rs.filter(r=>r.success).length;
  const shelters={};rs.forEach(r=>shelters[r.shelter]=(shelters[r.shelter]||0)+1);
  return {mode,n,successRate:succ/n,deliveredAvg:rs.reduce((a,r)=>a+r.delivered,0)/n,
    timeAvg:+(rs.reduce((a,r)=>a+r.time,0)/n).toFixed(2),
    timeSuccessAvg:succ?+(rs.filter(r=>r.success).reduce((a,r)=>a+r.time,0)/succ).toFixed(2):null,
    collisionsAvg:+(rs.reduce((a,r)=>a+r.collisions,0)/n).toFixed(1),
    duplicates:rs.reduce((a,r)=>a+r.duplicates,0),shelters,results:rs};
}
module.exports={ROOMS,makeScenario,leaderChoose,CoopEnv,runEpisode,evaluate,BEST};
if(require.main===module){
  const seeds=Array.from({length:+(process.argv[2]||5)},(_,i)=>1000+i);
  console.time('coop');console.log(JSON.stringify(evaluate(seeds,undefined,'coop'),null,1));console.timeEnd('coop');
}
