'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS}=require('../etapa1_programado/engine.js');
const{EngineDuo}=require('../etapa4_programado/engine_duo.js');
const{setorInfo}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo}=require('../etapa2_programado/bot_etapa2.js');
const{BotEtapa5}=require('./bot_etapa5.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
// servo simples p/ stance contornando a caixa grande pelo canto SE/SW
function irStance(agent,stance,box,fase){
 const dist=Math.hypot(stance[0]-agent[0],stance[1]-agent[1]);
 if(dist<24)return{move:[0,0],pronto:true,fase};
 // segmento cruza caixa expandida? desvia pelo canto sul mais perto
 let alvo=stance;
 for(let t=0.15;t<0.95;t+=0.15){
  const x=agent[0]+(stance[0]-agent[0])*t,y=agent[1]+(stance[1]-agent[1])*t;
  if(Math.abs(x-box[0])<105&&Math.abs(y-box[1])<70){
   alvo=[box[0]+(agent[0]>=box[0]?125:-125),box[1]+95];break;}}
 return{move:norm([alvo[0]-agent[0],alvo[1]-agent[1]]),pronto:false,fase};}
function cmdDuo(s,st){
 const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
 if(centro<=22)return{move:[0,0],aim:[1,0],move2:[0,0],aim2:[1,0],fase:'selado_parado'};
 if(st.fase==='norte'&&s.box[1]<=s.door[1]+46){st.fase='oeste';st.t=0;}
 st.t++;
 if(st.fase==='norte'){
  const stances=[[s.box[0]-42,s.box[1]+82],[s.box[0]+42,s.box[1]+82]];
  const c1=irStance(s.agent,stances[0],s.box,'duo_ir_sul');
  const c2=irStance(s.agent2,stances[1],s.box,'duo_ir_sul');
  if(c1.pronto&&c2.pronto)st.empurrando=true;
  if(st.empurrando)return{move:[0,-1],aim:[0,-1],move2:[0,-1],aim2:[0,-1],
   fase:'duo_empurra_norte'};
  return{move:c1.move,aim:[0,-1],move2:c2.move,aim2:[0,-1],fase:'duo_ir_sul'};}
 // oeste: dois na face oeste empurrando leste p/ porta
 const stances=[[s.box[0]-116,s.box[1]-20],[s.box[0]-116,s.box[1]+20]];
 const c1=irStance(s.agent,stances[0],s.box,'duo_ir_oeste');
 const c2=irStance(s.agent2,stances[1],s.box,'duo_ir_oeste');
 if(c1.pronto&&c2.pronto)st.empurrando2=true;
 if(st.empurrando2){const mag=centro<70?0.45:1;
  // correcao lateral: mira ligeiro p/ centro da porta
  const aim1=norm([s.door[0]-s.agent[0],(s.door[1]-s.agent[1])*0.4]);
  const aim2=norm([s.door[0]-s.agent2[0],(s.door[1]-s.agent2[1])*0.4]);
  return{move:[mag,0],aim:aim1,move2:[mag,0],aim2,fase:'duo_empurra_leste'};}
 return{move:c1.move,aim:[1,0],move2:c2.move,aim2:[1,0],fase:'duo_ir_oeste'};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 let boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 if(job.exactGrande)boxPos=[352.36346969697,1703.27272727273];
 const face=g.face0+(rnd()*2-1)*0.2;
 const duo=false;
 const eng=duo?new EngineDuo(job.group,{agentPos,boxPos,face,
   agent2Pos:[agentPos[0]+150,agentPos[1]+60],face2:face})
  :new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa5(job.group,job.variant);
 const duoSt={fase:'norte',t:0,empurrando:false,empurrando2:false};
 let setorOk=false,poseOk=false,seloOk=false,streak=0,streakP=0,streakS=0;
 let tSelo=null,minCentro=1e9;const fases={};const trace=job.trace?[]:null;
 for(let s=0;s<45*60;s++){const st=eng.state();
  const info=setorInfo(st),pi=poseInfo(st),v=verificar(st);
  minCentro=Math.min(minCentro,v.centro);
  if(info.setor){if(++streak>=30)setorOk=true;}else streak=0;
  if(pi.poseEstrita){if(++streakP>=30)poseOk=true;}else streakP=0;
  if(v.sucesso){if(++streakS>=30){seloOk=true;tSelo=+(s/60).toFixed(1);break;}}
  else streakS=0;
  if(trace&&s%10===0)trace.push({t:+(s/60).toFixed(2),
   agent:st.agent.map(Math.round),
   agent2:st.agent2?st.agent2.map(Math.round):null,
   face:+st.face.toFixed(3),face2:st.face2!=null?+st.face2.toFixed(3):null,
   door:st.door,centro:Math.round(v.centro),rb:st.rb,setor:info.setor,
   pose:pi.poseEstrita,selo:v.sucesso,
   boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),Math.round(b[2]),
    +b[3].toFixed(3),b[4],b[5]])});
  const c=duo?cmdDuo(st,duoSt):bot.cmd(st);
  fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,variant:job.variant||'solo',
  setorOk,poseOk,seloOk,tSelo,centroFinal:v.centro,
  minCentro:Math.round(minCentro),desbloqCiclos:bot.desbloqCiclos,
  bocaCiclos:bot.bocaCiclos,fases,
  falso:(fases.selado_parado>0&&!seloOk)?1:0,trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});