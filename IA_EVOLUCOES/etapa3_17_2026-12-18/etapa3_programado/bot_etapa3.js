'use strict';
// BOT PROGRAMADO ETAPA 3 (mistura mesa): contato face traseira (ChatGPT/
// Gemini offset44), guarda torque recuo giro>12 + freio perto do vao
// (Perplexity), alinhamento no eixo da porta antes do empurrao final,
// desbloqueio canto: empurrao lateral/deslizante repetido (Qwen) mirando
// canto, permanencia setor/pose (Kimi). Sem ML, fisica canonica intacta.
const{GROUPS}=require('../etapa1_programado/engine.js');
const{bfs}=require('../etapa1b_programado/bot_etapa1b.js');
const{BotEtapa2,poseInfo,candidatoPose,clearance}=require('../etapa2_programado/bot_etapa2.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
const supDir=(size,d)=>Math.abs(d[0])*size[0]/2+Math.abs(d[1])*size[1]/2;
class BotEtapa3 extends BotEtapa2{
 constructor(group){super(group);this.modo='alinhar';this.poseStreak=0;
  this.tModo=0;this.recuo3=0;this.angPush=null;this.path3=null;
  this.replan3=0;this.desbloqCiclos=0;this.faseDesb=null;this.tDesb=0;
  this.hist3=[];this.escape3=0;this.escDir3=[1,0];this.flip3=false;
  this.boxIni=null;this.setorPerm=0;}
 eixo(s){const a0=GROUPS[this.group].axis,a=norm(a0),p=[-a[1],a[0]];
  const rel=[s.box[0]-s.door[0],s.box[1]-s.door[1]];
  return{a,p,lat:rel[0]*p[0]+rel[1]*p[1],along:-(rel[0]*a[0]+rel[1]*a[1])};}
 // servo empurrar caixa na direcao dir (ponto centro face oposta)
 empurrar(s,dir,fase,mag=1){
  // stance cai na parede? gira direcao +-25/45/65deg, melhor clearance
  const sup0=supDir(s.boxSize,dir);
  const cl0=clearance(this.group,s,
   [s.box[0]-dir[0]*(sup0+44),s.box[1]-dir[1]*(sup0+44)]);
  let melhorDir=dir,melhorCl=-1;
  for(const rot of(cl0<10?[0,25,-25,45,-45,65,-65]:[0])){
   const r=rot*Math.PI/180,ca=Math.cos(r),sa=Math.sin(r);
   const d=[dir[0]*ca-dir[1]*sa,dir[0]*sa+dir[1]*ca];
   const supD=supDir(s.boxSize,d);
   const p=[s.box[0]-d[0]*(supD+44),s.box[1]-d[1]*(supD+44)];
   const cl=clearance(this.group,s,p)-Math.abs(rot)*0.35;
   if(cl>melhorCl){melhorCl=cl;melhorDir=d;}}
  dir=melhorDir;
  const sup=supDir(s.boxSize,dir);
  const desejado=[s.box[0]-dir[0]*(sup+44),s.box[1]-dir[1]*(sup+44)];
  const distDes=Math.hypot(desejado[0]-s.agent[0],desejado[1]-s.agent[1]);
  const pi=poseInfo(s);
  if(distDes>75&&!pi.contatoFace){ // navegar ate stance sem empurrar errado
   if(!this.path3||this.replan3--<=0){this.replan3=30;
    const r=bfs(this.group,s,[{0:desejado[0],1:desejado[1],p:desejado,lat:0}]);
    this.path3=r?r.path:null;}
   if(this.path3){const save=this.path;this.path=this.path3;
    const c=this.seguir(s,desejado);this.path3=this.path;this.path=save;
    return{move:c.move,aim:dir,fase:fase+'_ir'};}}
  const alvo=[desejado[0]+dir[0]*36,desejado[1]+dir[1]*36];
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d)||1;
  return{move:[d[0]/dist*mag,d[1]/dist*mag],aim:dir,fase};}
 cmd(s){if(!this.boxIni)this.boxIni=s.box.slice();
  const pi=poseInfo(s),e=this.eixo(s);
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(centro<=22&&Math.abs(e.along)<40)
   return{move:[0,0],aim:e.a,fase:'selado_parado'};
  this.tModo++;
  if(this.modo==='alinhar'){
   const c=super.cmd(s);
   if(pi.poseEstrita){if(++this.poseStreak>=10){
     this.modo='empurrar';this.tModo=0;this.angPush=s.boxAngle;}}
   else this.poseStreak=0;
   // pose impossivel/canto: 11s sem pose ou rajadas esgotadas -> desbloqueio
   if(this.modo==='alinhar'&&(this.tModo>16*60||(this.rajadas>=10&&!candidatoPose(this.group,s,14)))){
    if(this.group===2||this.group===4){this.modo='desbloquear';
     this.faseDesb='ir';this.tDesb=0;this.path3=null;}
    else{this.modo='empurrar';this.angPush=s.boxAngle;}
    this.tModo=0;}
   return c;}
  if(this.modo==='desbloquear')return this.cmdDesbloquear(s,pi,e);
  // ---- empurrar / selar ----
  const giro=this.angPush===null?0:
   Math.abs(s.boxAngle-this.angPush)*180/Math.PI;
  if(this.recuo3>0){this.recuo3--;
   if(this.recuo3===0){this.modo='alinhar';this.fase2='alinhar';
    this.path2=null;this.poseStreak=0;this.tModo=0;}
   return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'recuo_giro3'};}
  if(giro>10&&pi.contatoFace){this.recuo3=28;
   return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'recuo_giro3'};}
  // anti-travamento no empurrao
  this.hist3.push(s.box.slice());if(this.hist3.length>150)this.hist3.shift();
  if(this.escape3>0){this.escape3--;
   return{move:this.escDir3,aim:this.escDir3,fase:'escape3'};}
  const caixaParada=this.hist3.length===150&&Math.hypot(
   s.box[0]-this.hist3[0][0],s.box[1]-this.hist3[0][1])<5&&centro>30;
  if(caixaParada){this.hist3=[];this.angPush=s.boxAngle;
   // troca mistura: recua e realinha (ou desbloqueia se canto)
   if((this.group===2||this.group===4)&&!candidatoPose(this.group,s,14)){this.modo='desbloquear';
    this.faseDesb='ir';this.tDesb=0;this.path3=null;}
   else{this.modo='alinhar';this.fase2='alinhar';this.path2=null;
    this.poseStreak=0;this.tModo=0;}
   const lado=(this.flip3=!this.flip3)?1:-1;
   this.escDir3=[e.p[0]*lado-e.a[0]*0.5,e.p[1]*lado-e.a[1]*0.5];
   const n=norm(this.escDir3);this.escDir3=n;this.escape3=24;
   return{move:n,aim:n,fase:'escape3'};}
  const supA=supDir(s.boxSize,e.a);
  if(e.along>supA+130){ // ir ao ponto de alinhamento no eixo
   const S=[s.door[0]-e.a[0]*(supA+130),s.door[1]-e.a[1]*(supA+130)];
   const dir=norm([S[0]-s.box[0],S[1]-s.box[1]]);
   return this.empurrar(s,dir,'empurrar_alinhamento');}
  if(Math.abs(e.lat)>10&&e.along>20){ // correcao lateral perpendicular
   const dir=[-Math.sign(e.lat)*e.p[0],-Math.sign(e.lat)*e.p[1]];
   return this.empurrar(s,dir,'empurrar_lateral',0.85);}
  const mag=centro<55?Math.max(0.32,centro/65):(e.along<170?0.6:1); // freio boca da porta
  return this.empurrar(s,e.a,'empurrar_final',mag);}
 cmdDesbloquear(s,pi,e){
  // Manobra canto (medida): stance do lado livre, mira canto oposto,
  // empurra deslizando ao longo da parede; repete ate pose existir.
  const grande=s.boxSize[0]>80;
  const stance=grande?[s.box[0]+112,s.box[1]-25]:[s.box[0]-15,s.box[1]-72];
  const miraOff=grande?[0,0]:[-25,-25];
  const mvDeg=grande?210:80;
  const mv=[Math.cos(mvDeg*Math.PI/180),Math.sin(mvDeg*Math.PI/180)];
  const aim=[s.box[0]+miraOff[0]-s.agent[0],s.box[1]+miraOff[1]-s.agent[1]];
  this.tDesb++;
  if(candidatoPose(this.group,s,14)&&this.desbloqCiclos>0){
   this.modo='alinhar';this.fase2='setor';this.setorStreak=0;
   this.poseStreak=0;this.tModo=0;this.path=null;this.replan=0;
   return{move:[0,0],aim,fase:'desbloqueou'};}
  if(this.faseDesb==='ir'){
   const dist=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
   if(dist<26||this.tDesb>6*60){this.faseDesb='empurrar';this.tDesb=0;
    this.desbloqCiclos++;}
   else{if(!this.path3||this.replan3--<=0){this.replan3=30;
      const r=bfs(this.group,s,[{0:stance[0],1:stance[1],p:stance,lat:0}]);
      this.path3=r?r.path:null;}
    if(this.path3){const save=this.path;this.path=this.path3;
     const c=this.seguir(s,stance);this.path3=this.path;this.path=save;
     return{move:c.move,aim,fase:'desbloq_ir'};}
    const d=norm([stance[0]-s.agent[0],stance[1]-s.agent[1]]);
    return{move:d,aim,fase:'desbloq_ir'};}}
  if(this.faseDesb==='empurrar'){
   if(this.tDesb>72){this.faseDesb='recuar';this.tDesb=0;}
   else return{move:mv,aim,fase:'desbloq_empurra'};}
  if(this.faseDesb==='recuar'){
   if(this.tDesb>36){this.faseDesb='ir';this.tDesb=0;this.path3=null;
    if(this.desbloqCiclos>=14){ // sem evolucao: tenta empurrar mesmo assim
     this.modo='empurrar';this.angPush=s.boxAngle;this.tModo=0;}}
   return{move:[-mv[0],-mv[1]],aim,fase:'desbloq_recuo'};}
  return{move:[0,0],aim,fase:'desbloq'};}}
module.exports={BotEtapa3};
