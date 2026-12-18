'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS}=require('./engine.js');
const{BotEtapa1,poseValida}=require('./bot_etapa1.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 const face=g.face0+(rnd()*2-1)*0.2;
 const eng=new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa1(job.group);
 let contato=false,poseOk=false,poseStreak=0,minCentro=1e9,tPose=null;
 const trace=job.trace?[]:null;
 for(let s=0;s<20*60;s++){const st=eng.state();
  const pv=poseValida(st);if(pv.contato)contato=true;
  if(pv.valida){if(++poseStreak>=30){poseOk=true;tPose=+(s/60).toFixed(1);break;}}
  else poseStreak=0;
  const v=verificar(st);minCentro=Math.min(minCentro,v.centro);
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),agent:st.agent.map(Math.round),
   face:+st.face.toFixed(3),door:st.door,centro:Math.round(v.centro),rb:st.rb,
   boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),Math.round(b[2]),+b[3].toFixed(3),b[4],b[5]])});
  eng.step(bot.cmd(st));}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,poseOk,contato,tPose,
  falso:v.sucesso&&!poseOk?1:0,minCentro:Math.round(minCentro),
  poseFinal:poseValida(st),trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,error:String(e.stack||e)});}});
