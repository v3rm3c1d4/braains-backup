'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS,K}=require('../etapa1_programado/engine.js');
const{EngineDuo}=require('../etapa4_programado/engine_duo.js');
const{setorInfo}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo}=require('../etapa2_programado/bot_etapa2.js');
const{BotEtapa6,norm}=require('./bot_etapa6.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0|0;
 let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;};}
// ---- snapshot/clone engine (mesma fisica, so copia estado) ----
function snapshot(eng){const PX=K.px;
 const cp=b=>{const p=b.getPosition(),v=b.getLinearVelocity();
  return[p.x*PX,p.y*PX,b.getAngle(),v.x*PX,v.y*PX,b.getAngularVelocity()];};
 return{agent:cp(eng.agentBody),bat:cp(eng.batBody),face:eng.face,
  boxes:eng.boxes.map(b=>cp(b.body))};}
function clonar(group,snap){const PX=K.px;
 const eng=new Engine(group,{agentPos:[snap.agent[0],snap.agent[1]],
  boxPos:[snap.boxes[0][0],snap.boxes[0][1]],face:snap.face});
 const ap=(body,c)=>{body.setTransform(new planck.Vec2(c[0]/PX,c[1]/PX),c[2]);
  body.setLinearVelocity(new planck.Vec2(c[3]/PX,c[4]/PX));
  body.setAngularVelocity(c[5]);body.setAwake(true);};
 ap(eng.agentBody,snap.agent);ap(eng.batBody,snap.bat);
 eng.boxes.forEach((b,i)=>{if(snap.boxes[i])ap(b.body,snap.boxes[i]);});
 eng.face=snap.face;return eng;}
function clonarBot(bot){const c=Object.create(Object.getPrototypeOf(bot));
 for(const k of Object.keys(bot)){try{c[k]=JSON.parse(JSON.stringify(bot[k]));}
  catch(e){c[k]=bot[k];}}return c;}
// servo empurrar direcao dir com offset lateral (politica candidata MPC)
function servoCmd(s,dir,offLat,mag){
 const p=[-dir[1],dir[0]];
 const sup=Math.abs(dir[0])*s.boxSize[0]/2+Math.abs(dir[1])*s.boxSize[1]/2;
 const stance=[s.box[0]-dir[0]*(sup+44)+p[0]*offLat,
               s.box[1]-dir[1]*(sup+44)+p[1]*offLat];
 const distSt=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
 // longe da stance e sem contato: contorna pelo lado do offset
 const contato=Math.hypot(s.box[0]-s.agent[0],s.box[1]-s.agent[1])<sup+62;
 if(distSt>70&&!contato){
  const via=[s.box[0]-dir[0]*(sup+95)+p[0]*(offLat>=0?95:-95),
             s.box[1]-dir[1]*(sup+95)+p[1]*(offLat>=0?95:-95)];
  const alvo=Math.hypot(via[0]-s.agent[0],via[1]-s.agent[1])>45?via:stance;
  return{move:norm([alvo[0]-s.agent[0],alvo[1]-s.agent[1]]),aim:dir,fase:'mpc_ir'};}
 const alvo=[stance[0]+dir[0]*38,stance[1]+dir[1]*38];
 return{move:norm([alvo[0]-s.agent[0],alvo[1]-s.agent[1]]).map(x=>x*mag),
  aim:dir,fase:'mpc_empurra'};}
function custo(s,group){const v=verificar(s);const a=norm(GROUPS[group].axis);
 const rel=[s.box[0]-s.door[0],s.box[1]-s.door[1]];
 const lat=Math.abs(rel[0]*-a[1]+rel[1]*a[0]);
 let d=(s.boxAngle-Math.atan2(a[1],a[0]))*180/Math.PI;
 d=((d%90)+90)%90;if(d>45)d=90-d;
 const distAg=Math.hypot(s.box[0]-s.agent[0],s.box[1]-s.agent[1]);
 return v.centro+lat*0.35+d*1.6+Math.max(0,distAg-110)*0.12
  -(v.sucesso?400:0);}
// MPC: amostra politicas, simula H frames na engine clonada, melhor custo
function planejar(eng,bot,group,H){
 const snap=snapshot(eng),a=norm(GROUPS[group].axis);
 const cands=[{tipo:'base'}];
 for(const rot of[-40,-20,0,20,40])
  for(const off of[-32,0,32]){
   const r=rot*Math.PI/180,ca=Math.cos(r),sa=Math.sin(r);
   cands.push({tipo:'servo',dir:[a[0]*ca-a[1]*sa,a[0]*sa+a[1]*ca],off});}
 for(let k=0;k<4;k++){const t=k*Math.PI/2+Math.PI/4;
  cands.push({tipo:'const',dir:[Math.cos(t),Math.sin(t)]});}
 let best=null;
 for(const cand of cands){
  const e2=clonar(group,snap);const b2=cand.tipo==='base'?clonarBot(bot):null;
  let minC=1e9;
  for(let i=0;i<H;i++){const s=e2.state();minC=Math.min(minC,custo(s,group));
   let c;
   if(cand.tipo==='base')c=b2.cmd(s);
   else if(cand.tipo==='servo')c=servoCmd(s,cand.dir,cand.off,1);
   else c={move:cand.dir,aim:cand.dir,fase:'mpc_const'};
   e2.step(c);}
  const sF=e2.state();
  const score=custo(sF,group)*0.75+minC*0.25;
  if(!best||score<best.score)best={...cand,score};}
 return best;}
// duo: 2o bot servo stance atras da caixa deslocada lateral
function cmdAgente2(s,offLat){
 const dir=[1,0]; // porta grande a leste
 const sup=s.boxSize[0]/2;
 const stance=[s.box[0]-(sup+44),s.box[1]+offLat];
 const distSt=Math.hypot(stance[0]-s.agent2[0],stance[1]-s.agent2[1]);
 const contato=Math.hypot(s.box[0]-s.agent2[0],s.box[1]-s.agent2[1])<sup+62;
 if(distSt>70&&!contato){
  const via=[s.box[0]-(sup+100),s.box[1]+(offLat>=0?110:-110)];
  const alvo=Math.hypot(via[0]-s.agent2[0],via[1]-s.agent2[1])>45?via:stance;
  return{move2:norm([alvo[0]-s.agent2[0],alvo[1]-s.agent2[1]]),aim2:dir};}
 // correcao giro/lat: mira centro porta, empurra leste com componente lat
 const lat=s.box[1]-s.door[1];
 const mv=norm([1,lat>25?-0.35:(lat<-25?0.35:0)]);
 const alvo=[stance[0]+38,stance[1]];
 const d=norm([alvo[0]-s.agent2[0],alvo[1]-s.agent2[1]]);
 return{move2:distSt<55?mv:d,aim2:mv};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=20;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*0.5,g.box0[1]+(rnd()*2-1)*j*0.5];
 const face=g.face0+(rnd()*2-1)*0.2;
 const variant=job.variant||'norepeat';
 const duo=variant.includes('duo')&&job.group===4;
 const eng=duo?new EngineDuo(job.group,{agentPos,boxPos,face,
   agent2Pos:[250,1500],face2:face})
  :new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa6(job.group,variant);
 const usarPlanner=variant.includes('planner')||variant==='mix6';
 let plano=null,planoT=0;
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
  let c;
  const centroAtual=Math.hypot(st.box[0]-st.door[0],st.box[1]-st.door[1]);
  const plannerAtivo=usarPlanner&&job.group!==2&&(variant==='mix6'?job.group!==4:(job.group!==4||centroAtual<(variant.includes('planner2')?200:140)));
  if(plannerAtivo){
   if(!plano||planoT<=0){const H=variant.includes('planner2')?110:60;plano=planejar(eng,bot,job.group,H);planoT=variant.includes('planner2')?20:30;}
   planoT--;
   if(plano.tipo==='base')c=bot.cmd(st);
   else if(plano.tipo==='servo')c=servoCmd(st,plano.dir,plano.off,1);
   else c={move:plano.dir,aim:plano.dir,fase:'mpc_const'};
   c={...c,fase:'planner_'+plano.tipo};
   // mantem estado do bot base sincronizado p/ descolou/modo
   if(plano.tipo!=='base'&&s%25===0)bot.cmd(st);
  }else c=bot.cmd(st);
  if(duo){
   if(Math.hypot(st.box[0]-st.door[0],st.box[1]-st.door[1])<160){const c2=cmdAgente2(st,34);
    c={...c,...c2,fase:c.fase+'+duo'};}
   else c={...c,move2:[0,0],aim2:[0,-1]};}
  fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,variant,
  setorOk,poseOk,seloOk,tSelo,centroFinal:v.centro,
  minCentro:Math.round(minCentro),desbloqCiclos:bot.desbloqCiclos,
  bocaCiclos:bot.bocaCiclos,fases,
  falso:(fases.selado_parado>0&&!seloOk)?1:0,trace};}
parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});
