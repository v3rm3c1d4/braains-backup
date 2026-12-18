'use strict';
// ETAPA 0 mesa 7 agentes: fidelidade worker<->Teach. Replay demos humanas
// com implementacao parametrizavel p/ isolar divergencia. Fisica JSON 2018
// dt1/60; parametros debris/taco sao os desconhecidos sob auditoria
// (JSON nao define bodyType debris), calibrar contra Teach = corrigir
// implementacao, nao inventar fisica. Sucesso selo+centro<=22 falso0.
const{parentPort}=require('worker_threads');
const C=require('../a1_mesa/comum_a1.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const CAT={WALL:1,DEBRIS:2,AGENT:4,BAT:8};
const ROOMS=C.GROUPS.map(g=>{
 const rb=C.roomBox(g),walls=[];
 for(let ty=0;ty<C.MH;ty++)for(let tx=0;tx<C.MW;tx++){
  if(!C.wallsData[ty*C.MW+tx])continue;const cx=tx*64+32,cy=ty*64+32;
  if(cx<rb.x0||cx>rb.x1||cy<rb.y0||cy>rb.y1)continue;walls.push([cx,cy]);}
 const boxes=C.debrisOrig.filter(d=>d.x>=rb.x0&&d.x<=rb.x1&&d.y>=rb.y0&&d.y<=rb.y1)
  .map(d=>({id:d.id,x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0}));
 let chosenIdx=boxes.map((b,i)=>[Math.abs(b.w-g.boxSize[0])<2&&Math.abs(b.h-g.boxSize[1])<2
   ?Math.hypot(b.x-g.box0[0],b.y-g.box0[1]):1e18,i]).sort((a,b)=>a[0]-b[0])[0];
 return{rb,walls,boxes,chosenIdx:chosenIdx[0]<1e17?chosenIdx[1]:-1};});

function run(job){
 const ex=job.exec||{};
 const PX=ex.px??30;
 const g=C.GROUPS[job.group],room=ROOMS[job.group],rb=room.rb;
 const world=new planck.World({gravity:new planck.Vec2(0,0)});
 const wallBody=world.createBody({type:'static'});
 for(const[cx,cy]of (ex.semParedesInternas?[]:room.walls))
  wallBody.createFixture(planck.Box(32/PX,32/PX,new planck.Vec2(cx/PX,cy/PX),0),
   {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
 const frame=[[rb.x0,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],[rb.x1,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],
  [(rb.x0+rb.x1)/2,rb.y0,rb.x1-rb.x0,16],[(rb.x0+rb.x1)/2,rb.y1,rb.x1-rb.x0,16]];
 for(const[x,y,w,h]of frame)wallBody.createFixture(planck.Box(w/2/PX,h/2/PX,new planck.Vec2(x/PX,y/PX),0),
  {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
 const boxes=room.boxes.map(b=>({...b}));
 let chosen=room.chosenIdx>=0?boxes[room.chosenIdx]
  :{id:-1,x:g.box0[0],y:g.box0[1],w:g.boxSize[0],h:g.boxSize[1],rotation:0};
 if(room.chosenIdx<0)boxes.push(chosen);
 if(ex.soCaixaAlvo||ex.furnitureMode==='soAlvo'){boxes.splice(0,boxes.length,chosen);}
 chosen.x=job.replay.init.box[0];chosen.y=job.replay.init.box[1];
 chosen.rotation=(job.replay.init.box[2]||0)*180/Math.PI;
 const deb={density:ex.debDensity??3,friction:ex.debFriction??1,
  restitution:ex.debRestitution??.1,linearDamping:ex.debDamping??5,
  angularDamping:ex.debAngDamping??1};
 for(const b of boxes){const estatico=ex.furnitureMode==='estatico'&&b!==chosen;
  const body=world.createBody({type:estatico?'static':'dynamic',
   position:new planck.Vec2(b.x/PX,b.y/PX),angle:b.rotation*Math.PI/180,
   linearDamping:deb.linearDamping,angularDamping:deb.angularDamping,
   fixedRotation:false,allowSleep:ex.debSleep??true});
  body.createFixture(planck.Box(b.w/2/PX,b.h/2/PX),{density:deb.density,
   friction:deb.friction,restitution:deb.restitution,
   filterCategoryBits:CAT.DEBRIS,filterMaskBits:ex.furnitureMode==='semColisaoAgente'&&b!==chosen?CAT.WALL|CAT.DEBRIS|CAT.BAT:CAT.WALL|CAT.DEBRIS|CAT.AGENT|CAT.BAT});
  b.body=body;}
 const agent={x:job.replay.init.agent[0],y:job.replay.init.agent[1]};
 let face=job.replay.init.face;
 const batMode=ex.batMode||'weld'; // weld|composto|cinematico
 const agentBody=world.createBody({type:'dynamic',
  position:new planck.Vec2(agent.x/PX,agent.y/PX),angle:face,
  linearDamping:ex.agentDamping??5,angularDamping:1,fixedRotation:false,allowSleep:false});
 if(ex.agentCircle)agentBody.createFixture(planck.Circle(20/PX),{density:3,friction:.01,restitution:.01,filterCategoryBits:CAT.AGENT,filterMaskBits:ex.agentSemDebris?CAT.WALL:CAT.WALL|CAT.DEBRIS});
 else agentBody.createFixture(planck.Box(20/PX,20/PX),{density:3,friction:.01,restitution:.01,
  filterCategoryBits:CAT.AGENT,filterMaskBits:ex.agentSemDebris?CAT.WALL:CAT.WALL|CAT.DEBRIS});
 let batBody=null,prevBatPos=null;
 const batOff=[agent.x+(ex.batOffset??33)*Math.cos(face),agent.y+(ex.batOffset??33)*Math.sin(face)];
 if(batMode==='composto'){
  // taco fixture do proprio corpo: centro local (33,0), 42x12, JSON bat
  agentBody.createFixture(planck.Box(21/PX,6/PX,new planck.Vec2((ex.batOffset??33)/PX,0),0),
   {density:1,friction:0,restitution:1,filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
 }else{
  batBody=world.createBody({type:batMode==='cinematico'?'kinematic':'dynamic',
   position:new planck.Vec2(batOff[0]/PX,batOff[1]/PX),angle:face,
   linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
  batBody.createFixture(planck.Box(21/PX,6/PX),{density:1,friction:0,restitution:1,
   filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
  if(batMode==='weld')world.createJoint(new planck.WeldJoint(
   {frequencyHz:ex.weldHz??0,dampingRatio:ex.weldDamp??0},agentBody,batBody,
   new planck.Vec2(batOff[0]/PX,batOff[1]/PX)));
  prevBatPos=batOff.slice();}
 let cmd={vx:0,vy:0},faceRate=0;
 const trace=job.trace?[]:null,stepLog=job.stepLog?[]:null;
 let okStreak=0,minCentro=1e9,sealedEver=false,seloStreakMax=0;
 let contato=0,desloc=0,lastBox=[chosen.x,chosen.y];
 const maxS=job.maxS||45,actions=job.replay.actions;
 const hz=ex.replayHz??30; // 30=nativo demo; 20=reamostrado v10
 const decisaoCada=Math.round(60/hz);
 for(let s=0;s<maxS*60;s++){
  if(s%decisaoCada===0){
   const ap=agentBody.getPosition();agent.x=ap.x*PX;agent.y=ap.y*PX;
   const cp=chosen.body.getPosition();chosen.x=cp.x*PX;chosen.y=cp.y*PX;
   chosen.angle=chosen.body.getAngle();
   const surf=Math.hypot(chosen.x-agent.x,chosen.y-agent.y)
     -(Math.hypot(chosen.w,chosen.h)/2+20);
   if(surf<=18)contato++;
   desloc+=Math.hypot(chosen.x-lastBox[0],chosen.y-lastBox[1]);
   lastBox=[chosen.x,chosen.y];
   const ai=hz===30?Math.floor(s/2)
     :Math.min(actions.length-1,Math.floor((s/3)*1.5));
   const a=actions[Math.min(ai,actions.length-1)]||[0,0,0,0,0];
   const mv=[a[0],a[1]];const mm0=v=>Math.hypot(v[0],v[1]);
   const am=a[4]?[a[2],a[3]]:(ex.faceSegueMove&&mm0(mv)>0.15?mv:[Math.cos(face),Math.sin(face)]);
   const mm=Math.hypot(mv[0],mv[1]);
   const sp=Math.pow(Math.min(1,mm),ex.curve??1.5)*140*(ex.moveScale??1.29);
   cmd={vx:mm>0.05?mv[0]/mm*sp:0,vy:mm>0.05?mv[1]/mm*sp:0};
   faceRate=0;
   if(ex.diagFaceDemo&&job.replay.demoState){const ds=job.replay.demoState[Math.min(ai,job.replay.demoState.length-1)];
    let dF=Math.atan2(Math.sin(ds[2]-face),Math.cos(ds[2]-face));face+=dF;faceRate=dF*hz;}
   else if(Math.hypot(am[0],am[1])>0.15){const target=Math.atan2(am[1],am[0]);
    const dFace=C.clamp(Math.atan2(Math.sin(target-face),Math.cos(target-face)),
      -(ex.aimRate??7.87)/hz,(ex.aimRate??7.87)/hz);
    face+=dFace;faceRate=dFace*hz;}
   if(stepLog)stepLog.push({t:+(s/60).toFixed(3),
    agent:[+agent.x.toFixed(1),+agent.y.toFixed(1)],
    box:[+chosen.x.toFixed(1),+chosen.y.toFixed(1),+chosen.angle.toFixed(3)],
    centro:+Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]).toFixed(1),face:+face.toFixed(3)});}
  if(ex.diagAgentDemo&&job.replay.demoState){const fi=Math.min(Math.floor(s/2),job.replay.demoState.length-1);
   const ds=job.replay.demoState[fi],dn=job.replay.demoState[Math.min(fi+1,job.replay.demoState.length-1)];
   agentBody.setTransform(new planck.Vec2(ds[0]/PX,ds[1]/PX),face);
   agentBody.setLinearVelocity(new planck.Vec2((dn[0]-ds[0])*30/PX,(dn[1]-ds[1])*30/PX));}
  else agentBody.setLinearVelocity(new planck.Vec2(cmd.vx/PX,cmd.vy/PX));
  if(ex.agentRot==='angVel'){agentBody.setAngularVelocity(faceRate);}
  else{agentBody.setAngle(face);agentBody.setAngularVelocity(0);}
  if(batMode==='cinematico'){
   const ap2=agentBody.getPosition();
   const nb=[ap2.x*PX+(ex.batOffset??33)*Math.cos(face),ap2.y*PX+(ex.batOffset??33)*Math.sin(face)];
   batBody.setTransform(new planck.Vec2(nb[0]/PX,nb[1]/PX),face);
   batBody.setLinearVelocity(new planck.Vec2(
     (nb[0]-prevBatPos[0])*60/PX,(nb[1]-prevBatPos[1])*60/PX));
   batBody.setAngularVelocity(faceRate);prevBatPos=nb;}
  const sub=ex.substeps??1;
  for(let k=0;k<sub;k++)world.step(1/(60*sub),ex.solverVel??8,ex.solverPos??3);
  const cp=chosen.body.getPosition();chosen.x=cp.x*PX;chosen.y=cp.y*PX;
  chosen.angle=chosen.body.getAngle();
  const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
  if(centro<minCentro)minCentro=centro;
  if(trace&&s%6===0){const ap=agentBody.getPosition();
   trace.push({t:+(s/60).toFixed(2),agent:[Math.round(ap.x*PX),Math.round(ap.y*PX)],
    face:+face.toFixed(3),door:g.door,centro:Math.round(centro),rb,
    boxes:boxes.map(b=>{const q=b.body.getPosition();
     return[b.id,Math.round(q.x*PX),Math.round(q.y*PX),+b.body.getAngle().toFixed(3),b.w,b.h];})});}
  if(s%15===0&&s>0){
   const ca=Math.abs(Math.cos(chosen.angle)),sa=Math.abs(Math.sin(chosen.angle));
   const ew=(chosen.w*ca+chosen.h*sa)/2,eh=(chosen.w*sa+chosen.h*ca)/2;
   const sealed=Math.abs(chosen.x-g.door[0])<ew+16&&Math.abs(chosen.y-g.door[1])<eh+16;
   if(sealed)sealedEver=true;
   if(sealed&&centro<=22){okStreak++;seloStreakMax=Math.max(seloStreakMax,okStreak);
    if(okStreak>=4)return fim(true,s);}
   else okStreak=0;}}
 return fim(false,maxS*60);
 function fim(ok,s){const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
  const ap=agentBody.getPosition();
  return{ok,t:+(s/60).toFixed(1),centro:Math.round(centro),
   minCentro:Math.round(minCentro),sealedEver,seloStreakMax,
   contatoDecisoes:contato,deslocCaixaPx:Math.round(desloc),trace,stepLog,
   final:{agent:[Math.round(ap.x*PX),Math.round(ap.y*PX)],
    box:[Math.round(chosen.x),Math.round(chosen.y),+chosen.angle.toFixed(3)],
    boxSize:[chosen.w,chosen.h],door:g.door}};}
}
parentPort.on('message',job=>{try{
 parentPort.postMessage({id:job.id,group:job.group,individuo:job.individuo,...run(job)});}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,individuo:job.individuo,
  ok:false,error:String(e&&e.stack||e)});}});
