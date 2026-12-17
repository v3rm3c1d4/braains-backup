'use strict';
const{parentPort}=require('worker_threads');
const C=require('./comum.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const PX=30,CAT={WALL:1,DEBRIS:2,AGENT:4,BAT:8};
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function run(job){
 const g=C.GROUPS[job.group],rnd=mulberry(job.seed),rb=C.roomBox(g),j=job.jitter||0;
 const world=new planck.World({gravity:new planck.Vec2(0,0)});
 const wallBody=world.createBody({type:'static'});
 // paredes originais SOMENTE da sala + moldura arena no bbox (isola, nao conecta)
 for(let ty=0;ty<C.MH;ty++)for(let tx=0;tx<C.MW;tx++){
  if(!C.wallsData[ty*C.MW+tx])continue;const cx=tx*64+32,cy=ty*64+32;
  if(cx<rb.x0||cx>rb.x1||cy<rb.y0||cy>rb.y1)continue;
  wallBody.createFixture(planck.Box(32/PX,32/PX,new planck.Vec2(cx/PX,cy/PX),0),
   {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});}
 const frame=[[rb.x0,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],[rb.x1,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],
  [(rb.x0+rb.x1)/2,rb.y0,rb.x1-rb.x0,16],[(rb.x0+rb.x1)/2,rb.y1,rb.x1-rb.x0,16]];
 for(const[x,y,w,h]of frame)wallBody.createFixture(planck.Box(w/2/PX,h/2/PX,new planck.Vec2(x/PX,y/PX),0),
  {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
 // moveis originais dentro da sala; escolhida = tamanho/posicao Teach
 const boxes=C.debrisOrig.filter(d=>d.x>=rb.x0&&d.x<=rb.x1&&d.y>=rb.y0&&d.y<=rb.y1)
  .map(d=>({id:d.id,x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0}));
 let chosen=boxes.filter(b=>Math.abs(b.w-g.boxSize[0])<2&&Math.abs(b.h-g.boxSize[1])<2)
  .sort((a,b)=>Math.hypot(a.x-g.box0[0],a.y-g.box0[1])-Math.hypot(b.x-g.box0[0],b.y-g.box0[1]))[0];
 if(!chosen){chosen={id:-1,x:g.box0[0],y:g.box0[1],w:g.boxSize[0],h:g.boxSize[1],rotation:0};boxes.push(chosen);}
 chosen.x=g.box0[0]+(rnd()*2-1)*j*0.5;chosen.y=g.box0[1]+(rnd()*2-1)*j*0.5;
 const bodies=new Map();
 for(const b of boxes){const body=world.createBody({type:'dynamic',position:new planck.Vec2(b.x/PX,b.y/PX),
   angle:b.rotation*Math.PI/180,linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:true});
  body.createFixture(planck.Box(b.w/2/PX,b.h/2/PX),{density:3,friction:1,restitution:.1,
   filterCategoryBits:CAT.DEBRIS,filterMaskBits:CAT.WALL|CAT.DEBRIS|CAT.AGENT|CAT.BAT});
  bodies.set(b.id,body);b.body=body;}
 const agent={x:g.player0[0]+(rnd()*2-1)*j,y:g.player0[1]+(rnd()*2-1)*j,vx:0,vy:0};
 let face=g.face0+(rnd()*2-1)*0.2;
 const agentBody=world.createBody({type:'dynamic',position:new planck.Vec2(agent.x/PX,agent.y/PX),
  linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:false});
 agentBody.createFixture(planck.Box(20/PX,20/PX),{density:3,friction:.01,restitution:.01,
  filterCategoryBits:CAT.AGENT,filterMaskBits:CAT.WALL|CAT.DEBRIS});
 const batBody=world.createBody({type:'dynamic',position:new planck.Vec2((agent.x+33)/PX,agent.y/PX),
  linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
 batBody.createFixture(planck.Box(21/PX,6/PX),{density:1,friction:0,restitution:1,
  filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
 world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},agentBody,batBody,
  new planck.Vec2((agent.x+33)/PX,agent.y/PX)));
 let prev=[0,0,Math.cos(face),Math.sin(face)],cmd={vx:0,vy:0};
 const trace=job.trace?[]:null;let okStreak=0,minCentro=1e9;
 const maxS=job.maxS||45;
 for(let s=0;s<maxS*60;s++){
  if(s%3===0){const ap=agentBody.getPosition(),av=agentBody.getLinearVelocity();
   agent.x=ap.x*PX;agent.y=ap.y*PX;agent.vx=av.x*PX;agent.vy=av.y*PX;
   const cp=chosen.body.getPosition(),cv=chosen.body.getLinearVelocity();
   chosen.x=cp.x*PX;chosen.y=cp.y*PX;chosen.vx=cv.x*PX;chosen.vy=cv.y*PX;
   chosen.angle=chosen.body.getAngle();chosen.angVel=chosen.body.getAngularVelocity();
   const p=[agent.x,agent.y,agent.vx,agent.vy,face,0];
   const b=[chosen.x,chosen.y,chosen.vx,chosen.vy,chosen.angle,chosen.angVel];
   const _x=C.feats(p,b,g.door,g.boxSize,g.axis,prev,boxes.filter(o=>o!==chosen).map(o=>{const q=o.body.getPosition();return[q.x*PX,q.y*PX];}));
   let o;
   if(job.weights.knn){const K=job.weights.knn;const rows=K.rows[job.group]||K.rows;
    const dists=[];
    for(let i=0;i<rows.length;i++){let d=0;const r=rows[i];
     for(let j=0;j<27;j++){const dd=(_x[j]-r[j])*(K.wfeat?K.wfeat[j]:1);d+=dd*dd;}
     dists.push([d,i]);}
    dists.sort((a,b)=>a[0]-b[0]);o=[0,0,0,0];let tw=0;
    for(let i=0;i<Math.min(K.k,dists.length);i++){const wt=1/(0.01+dists[i][0]);const r=rows[dists[i][1]];
     for(let j=0;j<4;j++)o[j]+=wt*r[27+j];tw+=wt;}
    for(let j=0;j<4;j++)o[j]/=tw;}
   else if(job.weights.ensemble){o=[0,0,0,0];for(const ew of job.weights.ensemble){const oo=C.forward(ew,_x).o;for(let i=0;i<4;i++)o[i]+=oo[i]/job.weights.ensemble.length;}}
   else o=C.forward(job.weights.specialists?job.weights.specialists[job.group]:job.weights,_x).o;
   const mv=C.uncanon([o[0],o[1]],g.axis),am=C.uncanon([o[2],o[3]],g.axis);
   const ex=job.exec||{};const mm=Math.hypot(mv[0],mv[1]),sp=Math.pow(Math.min(1,mm),ex.curve??1.5)*140*(ex.moveScale??1);
   cmd={vx:mm>0.05?mv[0]/mm*sp:0,vy:mm>0.05?mv[1]/mm*sp:0};
   if(Math.hypot(am[0],am[1])>0.15){const target=Math.atan2(am[1],am[0]);
    face+=C.clamp(Math.atan2(Math.sin(target-face),Math.cos(target-face)),-(ex.aimRate??8)/20,(ex.aimRate??8)/20);}
   prev=[mv[0],mv[1],am[0],am[1]];}
  agentBody.setLinearVelocity(new planck.Vec2(cmd.vx/PX,cmd.vy/PX));
  agentBody.setAngle(face);agentBody.setAngularVelocity(0);
  world.step(1/60,8,3);
  const cp=chosen.body.getPosition();chosen.x=cp.x*PX;chosen.y=cp.y*PX;chosen.angle=chosen.body.getAngle();
  const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
  if(centro<minCentro)minCentro=centro;
  if(trace&&s%10===0){const ap=agentBody.getPosition();
   trace.push({t:+(s/60).toFixed(2),agent:[Math.round(ap.x*PX),Math.round(ap.y*PX)],face:+face.toFixed(3),
    door:g.door,centro:Math.round(centro),rb,
    boxes:boxes.map(b=>{const q=b.body.getPosition();return[b.id,Math.round(q.x*PX),Math.round(q.y*PX),+b.body.getAngle().toFixed(3),b.w,b.h];})});}
  if(s%15===0&&s>0){
   // selo isolado: caixa cobre centro do vao (expandido corpo40) + centro<=22 sustentado
   const ca=Math.abs(Math.cos(chosen.angle)),sa=Math.abs(Math.sin(chosen.angle));
   const ew=(chosen.w*ca+chosen.h*sa)/2,eh=(chosen.w*sa+chosen.h*ca)/2;
   const sealed=Math.abs(chosen.x-g.door[0])<ew+16&&Math.abs(chosen.y-g.door[1])<eh+16;
   if(sealed&&centro<=22){okStreak++;if(okStreak>=4)
    return{ok:true,t:+(s/60).toFixed(1),centro:Math.round(centro),minCentro:Math.round(minCentro),trace};}
   else okStreak=0;}}
 const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
 return{ok:false,t:maxS,centro:Math.round(centro),minCentro:Math.round(minCentro),trace};
}
parentPort.on('message',job=>{try{parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,...run(job)});}
 catch(e){parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,ok:false,error:String(e&&e.stack||e)});}});
