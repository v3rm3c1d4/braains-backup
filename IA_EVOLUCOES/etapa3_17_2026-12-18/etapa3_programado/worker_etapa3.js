'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS}=require('../etapa1_programado/engine.js');
const{setorInfo}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo}=require('../etapa2_programado/bot_etapa2.js');
const{BotEtapa3}=require('./bot_etapa3.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 const face=g.face0+(rnd()*2-1)*0.2;
 const eng=new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa3(job.group);
 let setorOk=false,poseOk=false,seloOk=false,qualquerOk=false,streak=0,streakP=0,streakS=0,streakQ=0;
 let tSelo=null,minCentro=1e9;const fases={};const trace=job.trace?[]:null;
 for(let s=0;s<45*60;s++){const st=eng.state();
  const info=setorInfo(st),pi=poseInfo(st),v=verificar(st);
  minCentro=Math.min(minCentro,v.centro);
  if(info.setor){if(++streak>=30)setorOk=true;}else streak=0;
  if(pi.poseEstrita){if(++streakP>=30)poseOk=true;}else streakP=0;
  if(v.sucesso){if(++streakS>=30){seloOk=true;tSelo=+(s/60).toFixed(1);break;}}
  else streakS=0;
  const qualquer=st.boxes.some(b=>{const c=Math.hypot(b[1]-st.door[0],b[2]-st.door[1]);
   const ca=Math.abs(Math.cos(b[3])),sa=Math.abs(Math.sin(b[3]));
   const ew=(b[4]*ca+b[5]*sa)/2,eh=(b[4]*sa+b[5]*ca)/2;
   return c<=22&&Math.abs(b[1]-st.door[0])<ew+16&&Math.abs(b[2]-st.door[1])<eh+16;});
  if(qualquer){if(++streakQ>=30)qualquerOk=true;}else streakQ=0;
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),
   agent:st.agent.map(Math.round),face:+st.face.toFixed(3),door:st.door,
   centro:Math.round(v.centro),rb:st.rb,setor:info.setor,pose:pi.poseEstrita,
   selo:v.sucesso,boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),
    Math.round(b[2]),+b[3].toFixed(3),b[4],b[5]])});
  const c=bot.cmd(st);fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,setorOk,poseOk,seloOk,qualquerOk,tSelo,
  centroFinal:v.centro,minCentro:Math.round(minCentro),
  desbloqCiclos:bot.desbloqCiclos,fases,
  falso:(fases.selado_parado>0&&!seloOk)?1:0,trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});
