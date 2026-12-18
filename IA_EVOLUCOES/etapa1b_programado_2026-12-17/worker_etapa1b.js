'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS}=require('../etapa1_programado/engine.js');
const{BotEtapa1B,setorInfo}=require('./bot_etapa1b.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 const face=g.face0+(rnd()*2-1)*0.2;
 const eng=new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa1B(job.group);
 let contato=false,setorOk=false,poseOk=false,streak=0,streakP=0,tSetor=null;
 const fases={};const trace=job.trace?[]:null;
 for(let s=0;s<25*60;s++){const st=eng.state();const info=setorInfo(st);
  if(info.contato)contato=true;
  if(info.poseEstrita)streakP++;else streakP=0;
  if(streakP>=30)poseOk=true;
  if(info.setor){if(++streak>=30){setorOk=true;tSetor=+(s/60).toFixed(1);break;}}
  else streak=0;
  const v=verificar(st);
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),
   agent:st.agent.map(Math.round),face:+st.face.toFixed(3),door:st.door,
   centro:Math.round(v.centro),rb:st.rb,
   boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),Math.round(b[2]),
    +b[3].toFixed(3),b[4],b[5]])});
  const c=bot.cmd(st);fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,setorOk,poseOk,contato,
  tSetor,ciclos:bot.ciclos,fases,
  falso:v.sucesso&&!setorOk?1:0,infoFinal:(()=>{const i=setorInfo(st);
   return{atras:+i.atras.toFixed(0),lat:+i.lat.toFixed(0),
    distPose:+i.distPose.toFixed(0)};})(),trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});
