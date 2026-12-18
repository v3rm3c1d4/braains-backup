'use strict';
const{parentPort}=require('worker_threads');
const{Engine,verificar,GROUPS,K}=require('../etapa1_programado/engine.js');
const{EngineDuo}=require('../etapa4_programado/engine_duo.js');
const{setorInfo}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo,clearance}=require('../etapa2_programado/bot_etapa2.js');
const{BotEtapa9,norm}=require('./bot_etapa9.js');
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

function custoGrande(s){const v=verificar(s);
 const dev=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
 const lat=Math.abs(s.box[1]-s.door[1]);
 const distAg=Math.hypot(s.box[0]-s.agent[0],s.box[1]-s.agent[1]);
 if(typeof VAR7!=='undefined'&&VAR7.includes('gflatPlan'))
  return v.centro+lat*0.35+dev*9+Math.max(0,dev-20)*14
   +(v.centro<175&&dev>24?260:0)+Math.max(0,distAg-130)*0.08
   -(v.sucesso?700:0);
 return v.centro+lat*0.25+dev*5.0+(v.centro<150&&dev>18?(dev-18)*4:0)
  +Math.max(0,distAg-120)*0.1-(v.sucesso?500:0);}
function simServo(snap,group,cand,H){const e2=clonar(group,snap);let minC=1e9;
 for(let i=0;i<H;i++){const s=e2.state();minC=Math.min(minC,custoGrande(s));
  e2.step(cand.tipo==='const'?{move:cand.dir,aim:cand.dir}:servoCmd(s,cand.dir,cand.off,1));}
 return{e2,minC,score:custoGrande(e2.state())*0.7+minC*0.3};}
function planejarGrande(eng,bot,variant){
 const snap=snapshot(eng);const cands=[{tipo:'base'}];
 const dirs=[];for(let k=0;k<12;k++){const t=k*Math.PI/6;dirs.push([Math.cos(t),Math.sin(t)]);}
 for(const dir of dirs)for(const off of[-24,0,24])cands.push({tipo:'servo',dir,off});
 let best=null;
 const avalia=(cand,H,snap0)=>{if(cand.tipo==='base'){
   const e2=clonar(4,snap0),b2=clonarBot(bot);let minC=1e9;
   for(let i=0;i<H;i++){const s=e2.state();minC=Math.min(minC,custoGrande(s));e2.step(b2.cmd(s));}
   return{e2,minC,score:custoGrande(e2.state())*0.7+minC*0.3};}
  return simServo(snap0,4,cand,H);};
 if(variant.includes('gbeam')){
  // sequencias 2 empurroes: poda top8 apos 60f, expande 2o segmento 60f
  const prim=cands.map(c=>({c,...avalia(c,60,snap)})).sort((a,b)=>a.score-b.score).slice(0,8);
  for(const p of prim){const snap1=snapshot(p.e2);
   for(const dir of dirs)for(const off of[-44,0,44]){
    const cand2={tipo:'servo',dir,off};const r=simServo(snap1,4,cand2,60);
    const score=r.score*0.8+p.score*0.2;
    if(!best||score<best.score)best={...p.c,score};}}
  return best;}
 const H=variant.includes('gdeep')?180:120;
 for(const cand of cands){const r=avalia(cand,H,snap);
  if(!best||r.score<best.score)best={...cand,score:r.score};}
 return best;}
// MPC: amostra politicas, simula H frames na engine clonada, melhor custo
function planejar(eng,bot,group,H){
 const snap=snapshot(eng),a=norm(GROUPS[group].axis);
 const cands=[{tipo:'base'}];
 for(const rot of((VAR7.includes('planFast')&&group===2)?[-30,0,30]:[-40,-20,0,20,40]))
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


// ETAPA8 duo: bot2 limpa bloqueador153 p/ norte cedo, depois estaciona
// fora da rota (SW) ou ajuda girar (gflatDuoGira: empurra ponta oposta).
function cmdAgente2Flat(s){const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const blk=s.boxes.find(b=>b[0]===153);
 const limpo=!blk||blk[2]<1272||blk[1]<322;
 const ir=(alvo,aim)=>({move2:norm([alvo[0]-s.agent2[0],alvo[1]-s.agent2[1]]),aim2:aim});
 if(!limpo&&s.t<38){
  const stance=[blk[1],blk[2]+84];
  if(s.agent2[1]>1472&&Math.abs(s.agent2[0]-448)>26)return ir([448,1508],[0,-1]);
  if(s.agent2[1]>stance[1]+30&&Math.abs(s.agent2[0]-stance[0])>40)
   return ir([448,1418],[0,-1]);
  if(Math.abs(s.agent2[0]-stance[0])>30||s.agent2[1]<blk[2]+58){
   const via=s.agent2[1]<blk[2]+82?[s.agent2[0],blk[2]+84]:stance;
   return ir(via,[0,-1]);}
  return{move2:[clamp((stance[0]-s.agent2[0])*0.03,-0.4,0.4),-1],aim2:[0,-1]};}
 if(VAR7.includes('duoFinal')){
  const devF=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
  if(devF<22&&s.box[1]<1345&&s.box[1]>1240&&s.box[0]>375){
   const stance=[s.box[0],s.box[1]-72];
   if(Math.hypot(stance[0]-s.agent2[0],stance[1]-s.agent2[1])>34)
    return ir(stance,[0,1]);
   return{move2:[0,0.45],aim2:[0,1]};}}
 if(blk&&blk[2]<1280&&blk[1]>=310&&s.t<26){
  const stance=[blk[1]+86,blk[2]];
  if(Math.hypot(stance[0]-s.agent2[0],stance[1]-s.agent2[1])>36)
   return ir(stance,[-1,0]);
  return{move2:[-1,0],aim2:[-1,0]};}
 if(VAR7.includes('duoGira')){
  const dev=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(dev>18&&centro<245&&s.box[1]<1465){
   // casal de torque com bot1: ponta perpendicular, stance alcancavel
   let dAng=-s.boxAngle*180/Math.PI;
   dAng=((dAng%180)+180)%180;if(dAng>90)dAng-=180;
   const u=[Math.cos(s.boxAngle),Math.sin(s.boxAngle)],perp=[-u[1],u[0]];
   let best=null;
   for(const dA of[dAng])
   for(const endSgn of[1,-1]){
    const dir=dA>0?[perp[0]*endSgn,perp[1]*endSgn]:[-perp[0]*endSgn,-perp[1]*endSgn];
    const ponta=[s.box[0]+u[0]*46*endSgn,s.box[1]+u[1]*46*endSgn];
    const stance=[ponta[0]-dir[0]*74,ponta[1]-dir[1]*74];
    const cl=Math.min(36,clearance(4,s,stance));
    const distAg=Math.hypot(stance[0]-s.agent2[0],stance[1]-s.agent2[1]);
    const score=cl*1.6-distAg*0.75-Math.abs(dA)*0.22;
    if(!best||score>best.score)best={dir,stance,score,distAg};}
   if(best.distAg>46)return ir(best.stance,best.dir);
   return{move2:[best.dir[0]*0.9,best.dir[1]*0.9],aim2:best.dir};}}
 // estaciona NW na camara norte, fora da rota da caixa
 return ir([296,1296],[1,0]);}


// ETAPA9 duo leste: bot2 atravessa porta ANTES da caixa entalar, espera
// camara leste; caixa vertical na boca -> empurra oeste ponta norte
// (casal de torque com bot1 empurrando leste ponta sul), gira p/ deitada.
function cmdAgente2East(s){
 const dev=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
 const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
 const ir=(alvo,aim)=>({move2:norm([alvo[0]-s.agent2[0],alvo[1]-s.agent2[1]]),aim2:aim});
 if(s.agent2[0]<580&&centro>130){ // rota: vao sul -> camara oeste -> porta -> leste
  if(s.agent2[1]>1445&&Math.abs(s.agent2[0]-480)>24)return ir([480,1508],[0,-1]);
  if(s.agent2[1]>1405)return ir([480,1376],[0,-1]);
  if(Math.abs(s.agent2[1]-1376)>26)return ir([480,1376],[1,0]);
  return ir([648,1376],[1,0]);}
 if(dev<22||centro<=30)return ir([668,1292],[1,0]); // sai da frente do selo
 if(centro>130||s.box[0]<=432)return ir([648,1376],[-1,0]);
 // stance leste dentro da parede; empurra oeste pelo vao da porta,
 // parte norte do vao (torque) direto, sem stance
 if(s.agent2[1]<1362||s.agent2[1]>1396)return ir([600,1384],[-1,0]);
 return{move2:[-1,0],aim2:[-1,0]};}

let VAR7='';function cmdAgente2Axis(s){const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const yAlvo=s.door[1]+(VAR7.includes('axis2')?35:20);
 const devS=(s.boxAngle-Math.round(s.boxAngle/Math.PI)*Math.PI)*180/Math.PI;
 const blk=s.boxes.find(b=>b[0]===153);
 if(s.t<26&&blk&&blk[2]>1255){const preB=[blk[1],blk[2]+84];
  if(Math.abs(s.agent2[0]-preB[0])>9||s.agent2[1]<blk[2]+56){
   const via=s.agent2[1]<blk[2]+80?[s.agent2[0],blk[2]+84]:preB;
   return{move2:norm([via[0]-s.agent2[0],via[1]-s.agent2[1]]),aim2:[0,-1]};}
  return{move2:[clamp((preB[0]-s.agent2[0])*0.03,-0.4,0.4),-1],aim2:[0,-1]};}
 if((VAR7.includes('axis3')||VAR7.includes('axis5'))&&s.t>=26){
  const stanceW=VAR7.includes('axis5')?[320,1480]:[355,1356];
  if(s.box[1]>(VAR7.includes('axis5')?1520:1450)){
   let viaW=stanceW;
   if(VAR7.includes('axis5')&&s.agent2[0]>340&&s.agent2[1]<1500)viaW=[s.agent2[0],1512];
   else if(VAR7.includes('axis5')&&s.agent2[0]>330)viaW=[320,1512];
   return{move2:norm([viaW[0]-s.agent2[0],viaW[1]-s.agent2[1]]),aim2:[1,0]};}
  const stanceE=[s.box[0]-100,s.box[1]-20];
  if(s.agent2[0]>s.box[0]-82||Math.abs(s.agent2[1]-stanceE[1])>9)
   return{move2:norm([stanceE[0]-s.agent2[0],stanceE[1]-s.agent2[1]]),aim2:[1,0]};
  return{move2:[1,clamp((stanceE[1]-s.agent2[1])*0.03,-0.4,0.4)],aim2:[1,0]};}
 if(VAR7.includes('axis4')&&s.box[1]<=1470){
  const stanceE=[s.box[0]-100,s.box[1]-20];let via=null;
  if(s.agent2[0]<560&&s.agent2[1]>1400)via=[610,1376];
  else if(s.agent2[1]>1310&&s.agent2[0]>400)via=[610,1300];
  else if(s.agent2[0]>370)via=[355,1300];
  else if(s.agent2[0]>s.box[0]-82||Math.abs(s.agent2[1]-stanceE[1])>9)via=stanceE;
  if(via)return{move2:norm([via[0]-s.agent2[0],via[1]-s.agent2[1]]),aim2:[1,0]};
  return{move2:[1,clamp((stanceE[1]-s.agent2[1])*0.03,-0.4,0.4)],aim2:[1,0]};}
 if((VAR7.includes('axis6')||VAR7.includes('axis7'))&&s.t>=26){
  const cen6=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(cen6>95){const waitY=VAR7.includes('axis7')?1445:1330;return{move2:norm([(VAR7.includes('axis7')?360:420)-s.agent2[0],waitY-s.agent2[1]]),aim2:[1,0]};}
  const stanceE=[s.box[0]-100,s.box[1]+(VAR7.includes('axis7')?45:-45)];
  if(s.agent2[0]>s.box[0]-82||Math.abs(s.agent2[1]-stanceE[1])>12)
   return{move2:norm([stanceE[0]-s.agent2[0],stanceE[1]-s.agent2[1]]),aim2:[1,0]};
  return{move2:[1,clamp((stanceE[1]-s.agent2[1])*0.03,-0.4,0.4)],aim2:[1,0]};}
 if(s.box[1]>yAlvo){const pre=[s.box[0]+43,s.box[1]+84];
  if(Math.abs(s.agent2[0]-pre[0])>9||s.agent2[1]<s.box[1]+56){
   const via=s.agent2[1]<s.box[1]+80?[s.agent2[0],s.box[1]+84]:pre;
   return{move2:norm([via[0]-s.agent2[0],via[1]-s.agent2[1]]),aim2:[0,-1]};}
  return{move2:[clamp((pre[0]-s.agent2[0])*0.03,-0.4,0.4),-1],aim2:[0,-1]};}
 if(VAR7.includes('gdiag'))return{move2:[0.8,-0.6],aim2:[0.8,-0.6]};
 const stance=[s.box[0]-100,s.box[1]-20];
 if(s.agent2[0]>s.box[0]-82||Math.abs(s.agent2[1]-stance[1])>9){
  let via=stance;
  if(s.agent2[0]>stance[0]+12&&s.agent2[1]<1495&&s.agent2[0]>300)via=[s.agent2[0],1508];
  else if(s.agent2[0]>245)via=[230,1508];
  else if(s.agent2[1]>stance[1]+12)via=[230,stance[1]];
  return{move2:norm([via[0]-s.agent2[0],via[1]-s.agent2[1]]),aim2:[1,0]};}
 return{move2:[1,clamp((stance[1]-s.agent2[1])*0.03,-0.4,0.4)],aim2:[1,0]};}
function run(job){const g=GROUPS[job.group],rnd=mulberry(job.seed),j=job.jitter??20,bj=job.boxJitter??0.5;
 const agentPos=[g.player0[0]+(rnd()*2-1)*j,g.player0[1]+(rnd()*2-1)*j];
 const boxPos=[g.box0[0]+(rnd()*2-1)*j*bj,g.box0[1]+(rnd()*2-1)*j*bj];
 const face=g.face0+(rnd()*2-1)*0.2;
 const variant=job.variant||'norepeat';VAR7=variant;
 const duo=(variant.includes('duo'))&&job.group===4;
 const eng=duo?new EngineDuo(job.group,{agentPos,boxPos,face,
   agent2Pos:(variant.includes('gduoaxis')||variant.includes('gflatduo')||variant.includes('g9duo'))?[460,1620]:[250,1500],face2:face})
  :new Engine(job.group,{agentPos,boxPos,face});
 const bot=new BotEtapa9(job.group,variant);
 const usarPlanner=variant.includes('planner')||variant.includes('mix');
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
  const grandePlan=job.group===4&&/gplan|gbeam|gdeep|gduoplan|gflatPlan/.test(variant)&&centroAtual<230;
  const plannerAtivo=usarPlanner&&(job.group!==2||variant.includes('plan2'))&&(grandePlan||(variant.includes('mix')?job.group!==4:(job.group!==4||centroAtual<140)));
  if(plannerAtivo){
   if(!plano||planoT<=0){plano=grandePlan?planejarGrande(eng,bot,variant):planejar(eng,bot,job.group,variant.includes('plan90')?90:60);planoT=grandePlan?15:((variant.includes('planFast')&&job.group===2)?45:30);}
   planoT--;
   if(plano.tipo==='base')c=bot.cmd(st);
   else if(plano.tipo==='servo')c=servoCmd(st,plano.dir,plano.off,1);
   else c={move:plano.dir,aim:plano.dir,fase:'mpc_const'};
   c={...c,fase:'planner_'+plano.tipo};
   // mantem estado do bot base sincronizado p/ descolou/modo
   if(plano.tipo!=='base'&&s%25===0)bot.cmd(st);
  }else c=bot.cmd(st);
  if(duo){
   const cenD=Math.hypot(st.box[0]-st.door[0],st.box[1]-st.door[1]);
   if(variant.includes('g9duoEast')){c={...c,...cmdAgente2East(st),fase:c.fase+'+duoeast'};}
   else if(variant.includes('gflatduo')||variant.includes('g9duo')){c={...c,...cmdAgente2Flat(st),fase:c.fase+'+duoflat'};}
   else if(variant.includes('gduoaxis')){c={...c,...cmdAgente2Axis(st),fase:c.fase+'+duoaxis'};}
   else if(cenD<240&&!variant.includes('gduoaxis')){const c2=cmdAgente2(st,Math.sin(st.boxAngle)>=0?38:-38);
    c={...c,...c2,fase:c.fase+'+duo'};}
   else c={...c,move2:[0,0],aim2:[0,-1]};}
  fases[c.fase]=(fases[c.fase]||0)+1;eng.step(c);}
 const st=eng.state(),v=verificar(st);
 return{id:job.id,group:job.group,seed:job.seed,variant,
  setorOk,poseOk,seloOk,tSelo,centroFinal:v.centro,
  minCentro:Math.round(minCentro),desbloqCiclos:bot.desbloqCiclos,
  bocaCiclos:bot.bocaCiclos,fases,
  falso:(fases.selado_parado>0&&!seloOk)?1:0,trace};}
if(parentPort)parentPort.on('message',job=>{try{parentPort.postMessage(run(job));}
 catch(e){parentPort.postMessage({id:job.id,group:job.group,
  error:String(e.stack||e)});}});

module.exports={cmdAgente2Flat,cmdAgente2East,setVar:v=>{VAR7=v;}};
