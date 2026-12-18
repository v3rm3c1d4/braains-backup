'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS}=require('../etapa1_programado/engine.js');
const{setorInfo}=require('../etapa1b_programado/bot_etapa1b.js');
const{BotEtapa2,poseInfo}=require('./bot_etapa2.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 const face=g.face0+(rnd()*2-1)*0.2;
 const eng=new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa2(job.group);
 let contato=false,setorOk=false,poseOk=false,streak=0,streakP=0;
 let tSetor=null,tPose=null;
 const fases={};const trace=job.trace?[]:null;
 for(let s=0;s<25*60;s++){const st=eng.state();
  const info=setorInfo(st),pi=poseInfo(st);
  if(pi.contatoFace)contato=true;
  if(info.setor&&!setorOk){if(++streak>=30){setorOk=true;
    tSetor=+(s/60).toFixed(1);}}else if(!info.setor)streak=0;
  if(pi.poseEstrita){if(++streakP>=30){poseOk=true;
    tPose=+(s/60).toFixed(1);break;}}else streakP=0;
  const v=verificar(st);
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),
   agent:st.agent.map(Math.round),face:+st.face.toFixed(3),door:st.door,
   centro:Math.round(v.centro),rb:st.rb,setor:info.setor,
   pose:pi.poseEstrita,ang:pi.ang,offset:Math.round(pi.offset),
   boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),Math.round(b[2]),
    +b[3].toFixed(3),b[4],b[5]])});
  const c=bot.cmd(st);fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st),pi=poseInfo(st);
 return{id:job.id,group:job.group,seed:job.seed,setorOk,poseOk,contato,
  tSetor,tPose,ciclos:bot.ciclos,rajadas:bot.rajadas,fases,
  falso:v.sucesso&&!poseOk?1:0,
  infoFinal:{ang:pi.ang,offset:Math.round(pi.offset),
   extra:Math.round(pi.extra),atras:Math.round(pi.atras),
   lat:Math.round(pi.lat),centro:v.centro},trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});
