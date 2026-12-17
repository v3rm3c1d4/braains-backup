'use strict';
const {parentPort}=require('worker_threads');
const M=require('./modelo.js');
// SO infraestrutura fisica/mapa/avaliador original; controlador antigo NAO e chamado.
const sim0=require('../treino_taco_fisico/v38_curriculo.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function run(job){
 const g=M.GROUPS[job.group],rnd=mulberry(job.seed);
 const boxes=sim0.debrisOrig.map(d=>({id:d.id,gid:d.gid,x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0,vx:0,vy:0}));
 // caixa da tarefa na posicao Teach (identificada por tamanho+posicao inicial da demonstracao)
 let chosen=boxes.filter(b=>Math.abs(b.w-g.boxSize[0])<2&&Math.abs(b.h-g.boxSize[1])<2)
   .sort((a,b)=>Math.hypot(a.x-g.box0[0],a.y-g.box0[1])-Math.hypot(b.x-g.box0[0],b.y-g.box0[1]))[0];
 let agent,face;
 if(job.mode==='spawn'){
   agent={x:sim0.SPAWN.x+40+rnd()*(sim0.SPAWN.width-80),y:sim0.SPAWN.y+40+rnd()*(sim0.SPAWN.height-80),vx:0,vy:0,face:0};
   face=0;
 }else{
   const j=job.jitter||0;
   agent={x:g.player0[0]+(rnd()*2-1)*j,y:g.player0[1]+(rnd()*2-1)*j,vx:0,vy:0,face:g.face0};
   chosen.x=g.box0[0]+(rnd()*2-1)*j*0.5;chosen.y=g.box0[1]+(rnd()*2-1)*j*0.5;
   face=g.face0+(rnd()*2-1)*0.2;
 }
 const room=g.roomIdx>=0?sim0.ROOMS[g.roomIdx]:{tile:[12,47],x:g.door[0],y:g.door[1],interiorTiles:[],interiorSet:new Set()};
 const st={boxes,agent,room,t:0,moved:new Set(),chosenId:chosen.id};
 const sim=new sim0.Sim(st);
 let prev=[0,0,Math.cos(face),Math.sin(face)],cmd={vx:0,vy:0,face};
 const trace=job.trace?[]:null;
 let okStreak=0,minCentro=1e9;
 const maxS=job.mode==='spawn'?60:45;
 for(let s=0;s<maxS*60;s++){
  if(s%3===0){ // decisao 20Hz, fisica 60Hz intacta
   const p=[agent.x,agent.y,agent.vx||0,agent.vy||0,face,0];
   const b=[chosen.x,chosen.y,chosen.vx||0,chosen.vy||0,chosen.angle||0,chosen.angVel||0];
   const {o}=M.forward(job.weights,M.feats(p,b,g.door,g.boxSize,g.axis,prev));
   const mv=M.uncanon([o[0],o[1]],g.axis),am=M.uncanon([o[2],o[3]],g.axis);
   const mm=Math.hypot(mv[0],mv[1]),sp=Math.pow(Math.min(1,mm),1.5)*140;
   const vx=mm>0.05?mv[0]/mm*sp:0,vy=mm>0.05?mv[1]/mm*sp:0;
   if(Math.hypot(am[0],am[1])>0.15){
     let target=Math.atan2(am[1],am[0]),da=Math.atan2(Math.sin(target-face),Math.cos(target-face));
     face+=M.clamp(da,-8/20,8/20); // teto giro 8 rad/s do Teach
   }
   cmd={vx,vy,face};prev=[mv[0],mv[1],am[0],am[1]];
  }
  sim.step(cmd);
  const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
  if(centro<minCentro)minCentro=centro;
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),agent:[Math.round(agent.x),Math.round(agent.y)],face:+face.toFixed(3),
    chosen:chosen.id,door:g.door,centro:Math.round(centro),
    boxes:boxes.filter(b=>Math.hypot(b.x-g.door[0],b.y-g.door[1])<520).map(b=>[b.id,Math.round(b.x),Math.round(b.y),+((b.angle||0)).toFixed(3),b.w,b.h])});
  if(s%15===0&&s>0){
   let sealedOk=true,inside=true;
   if(g.roomIdx>=0){const r=sim0.sealed(st);sealedOk=r.sealed;inside=r.agentInside;}
   if(sealedOk&&inside&&centro<=22){okStreak++;if(okStreak>=4)return{ok:true,t:+(s/60).toFixed(1),centro:Math.round(centro),minCentro:Math.round(minCentro),trace};}
   else okStreak=0;
  }
 }
 const centro=Math.hypot(chosen.x-g.door[0],chosen.y-g.door[1]);
 let sealedOk=null,inside=null;
 if(g.roomIdx>=0){const r=sim0.sealed(st);sealedOk=r.sealed;inside=r.agentInside;}
 return{ok:false,t:maxS,centro:Math.round(centro),minCentro:Math.round(minCentro),sealed:sealedOk,inside,trace};
}
parentPort.on('message',job=>{
 try{parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,mode:job.mode,...run(job)});}
 catch(e){parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,error:String(e&&e.stack||e)});}
});
