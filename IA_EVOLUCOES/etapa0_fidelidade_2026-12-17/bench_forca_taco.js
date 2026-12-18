'use strict';
// Bench forca taco: original(JSON2018/v18) vs worker v43 vs Teach-inferido
// vs cinematico etapa0. Arena vazia, caixa 58x58 e 128x56.
// Teste1 giro: agente parado, face gira -90->0 em 0.5s varrendo a caixa.
// Teste2 empurrao reto: agente anda 2s rumo a caixa (face=move).
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const PX=30,CAT={DEBRIS:2,AGENT:4,BAT:8};
function bench(cfg,boxSize,teste){
 const world=new planck.World({gravity:new planck.Vec2(0,0)});
 const box=world.createBody({type:'dynamic',position:new planck.Vec2(0,0),
  linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:true});
 box.createFixture(planck.Box(boxSize[0]/2/PX,boxSize[1]/2/PX),
  {density:3,friction:1,restitution:.1,filterCategoryBits:CAT.DEBRIS,
   filterMaskBits:CAT.DEBRIS|CAT.AGENT|CAT.BAT});
 // agente a oeste da caixa; taco aponta leste (face0) tocando a caixa
 const gap=boxSize[0]/2+(teste==='giro'?40:54); // centro agente -> centro caixa c/ taco encostando
 const ag=world.createBody({type:'dynamic',position:new planck.Vec2(-gap/PX,0),
  angle:teste==='giro'?-Math.PI/4:0,linearDamping:cfg.agentDamping,
  angularDamping:1,fixedRotation:false,allowSleep:false});
 ag.createFixture(planck.Box(20/PX,20/PX),{density:3,friction:.01,restitution:.01,
  filterCategoryBits:CAT.AGENT,filterMaskBits:CAT.DEBRIS});
 let face=teste==='giro'?-Math.PI/4:0,bat=null,prevBat=null;
 const off=()=>{const p=ag.getPosition();
  return[p.x*PX+33*Math.cos(face),p.y*PX+33*Math.sin(face)];};
 if(cfg.batMode==='composto'){
  ag.createFixture(planck.Box(21/PX,6/PX,new planck.Vec2(33/PX,0),0),
   {density:1,friction:0,restitution:1,filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
 }else{
  const o=off();
  bat=world.createBody({type:cfg.batMode==='cinematico'?'kinematic':'dynamic',
   position:new planck.Vec2(o[0]/PX,o[1]/PX),angle:face,
   linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
  bat.createFixture(planck.Box(21/PX,6/PX),{density:1,friction:0,restitution:1,
   filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
  if(cfg.batMode==='weld')world.createJoint(new planck.WeldJoint(
   {frequencyHz:0,dampingRatio:0},ag,bat,new planck.Vec2(o[0]/PX,o[1]/PX)));
  prevBat=o;}
 let picoVel=0,faceRate=0;
 const steps=teste==='giro'?120:180;
 for(let s=0;s<steps;s++){
  if(teste==='giro'){
   const alvo=s<30?-Math.PI/4+(Math.PI/2)*(s/30):Math.PI/4;
   const d=Math.max(-cfg.aimRate/60,Math.min(cfg.aimRate/60,alvo-face));
   face+=d;faceRate=d*60;
   ag.setLinearVelocity(new planck.Vec2(0,0));
  }else{
   face=0;faceRate=0;
   ag.setLinearVelocity(new planck.Vec2(cfg.speed/PX,0));}
  ag.setAngle(face);ag.setAngularVelocity(0);
  if(cfg.batMode==='cinematico'){const nb=off();
   bat.setTransform(new planck.Vec2(nb[0]/PX,nb[1]/PX),face);
   bat.setLinearVelocity(new planck.Vec2((nb[0]-prevBat[0])*60/PX,(nb[1]-prevBat[1])*60/PX));
   bat.setAngularVelocity(faceRate);prevBat=nb;}
  world.step(1/60,8,3);
  const v=box.getLinearVelocity();picoVel=Math.max(picoVel,Math.hypot(v.x,v.y)*PX);}
 const p=box.getPosition();
 return{deslocPx:Math.round(Math.hypot(p.x*PX,p.y*PX)),
  dxPx:Math.round(p.x*PX),dyPx:Math.round(p.y*PX),
  picoVelPxS:Math.round(picoVel),rotRad:+box.getAngle().toFixed(2)};}
const CFGS=[
 {nome:'ORIGINAL JSON/v18 weld speed140',batMode:'weld',speed:140,aimRate:999,agentDamping:5},
 {nome:'WORKER v43 weld speed91 aim8',batMode:'weld',speed:91,aimRate:8,agentDamping:5},
 {nome:'TEACH inferido kin speed185 aim7.87',batMode:'cinematico',speed:185,aimRate:7.87,agentDamping:0},
 {nome:'ETAPA0 video kin speed185 (Joao: forte)',batMode:'cinematico',speed:185,aimRate:7.87,agentDamping:0},
 {nome:'composto speed140',batMode:'composto',speed:140,aimRate:999,agentDamping:5},
 {nome:'weld speed185 aim7.87',batMode:'weld',speed:185,aimRate:7.87,agentDamping:5}];
const out={};
for(const c of CFGS){out[c.nome]={};
 for(const bs of[[58,58],[128,56]])for(const t of['giro','reto']){
  const r=bench(c,bs,t);out[c.nome][bs.join('x')+'_'+t]=r;
  console.log(c.nome,bs.join('x'),t,JSON.stringify(r));}}
require('fs').writeFileSync(__dirname+'/bench_forca_taco.json',JSON.stringify(out,null,1));
