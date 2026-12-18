'use strict';
// ETAPA4 mistura mesa: (1) boca da porta: se caixa diagonal (>12deg do
// eixo, modulo 90) ou fora do eixo antes da boca, NAO empurra final:
// recua, empurra canto com arco curto de mira p/ girar de volta, repete.
// (2) 29,42: desbloqueio empurrando SE rumo a porta (stance NW).
// (3) grande solo gancho: stance sul deslocada, empurra N/NE em ciclos.
// Fisica canonica intacta, sem ML.
const{GROUPS}=require('../etapa1_programado/engine.js');
const{bfs}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo,candidatoPose}=require('../etapa2_programado/bot_etapa2.js');
const{BotEtapa3}=require('../etapa3_programado/bot_etapa3.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
const supDir=(size,d)=>Math.abs(d[0])*size[0]/2+Math.abs(d[1])*size[1]/2;
function desvioEixo(s,a){ // 0..45 deg da caixa vs eixo da porta
 const eixoAng=Math.atan2(a[1],a[0]);
 let d=(s.boxAngle-eixoAng)*180/Math.PI;
 d=((d%90)+90)%90; if(d>45)d=90-d; return d;}
function sinalGiro(s,a){ // sinal p/ corrigir: empurrar canto oposto
 const eixoAng=Math.atan2(a[1],a[0]);
 let d=(s.boxAngle-eixoAng)*180/Math.PI;
 d=((d%180)+180)%180; if(d>90)d-=180; return Math.sign(d)||1;}
class BotEtapa4 extends BotEtapa3{
 constructor(group){super(group);this.bocaFase=null;this.bocaT=0;
  this.bocaCiclos=0;this.arcoT=0;}
 // empurrar com contato deslocado lateralmente (canto) + arco de mira
 empurrarCanto(s,dir,offLat,mag=0.8){
  const p=[-dir[1],dir[0]],sup=supDir(s.boxSize,dir);
  const desejado=[s.box[0]-dir[0]*(sup+44)+p[0]*offLat,
                  s.box[1]-dir[1]*(sup+44)+p[1]*offLat];
  const distDes=Math.hypot(desejado[0]-s.agent[0],desejado[1]-s.agent[1]);
  if(distDes>80&&!poseInfo(s).contatoFace){
   if(!this.path3||this.replan3--<=0){this.replan3=30;
    const r=bfs(this.group,s,[{0:desejado[0],1:desejado[1],p:desejado,lat:0}]);
    this.path3=r?r.path:null;}
   if(this.path3){const save=this.path;this.path=this.path3;
    const c=this.seguir(s,desejado);this.path3=this.path;this.path=save;
    return{move:c.move,aim:dir,fase:'boca_ir_canto'};}}
  // arco curto: mira oscila +-18deg em volta do eixo (gameplay epoca)
  this.arcoT++;
  const osc=Math.sin(this.arcoT/9)*18*Math.PI/180;
  const ca=Math.cos(osc),sa=Math.sin(osc);
  const aim=[dir[0]*ca-dir[1]*sa,dir[0]*sa+dir[1]*ca];
  const alvo=[desejado[0]+dir[0]*34,desejado[1]+dir[1]*34];
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d)||1;
  return{move:[d[0]/dist*mag,d[1]/dist*mag],aim,fase:'boca_canto_arco'};}
 cmd(s){const e=this.eixo(s);
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  // salas prontas: trava de boca antes do empurrao final diagonal
  if(this.modo==='empurrar'&&this.group===0&&centro>28&&centro<120
   &&desvioEixo(s,e.a)>14&&this.hist3.length>=60
   &&Math.hypot(s.box[0]-this.hist3[this.hist3.length-60][0],
                s.box[1]-this.hist3[this.hist3.length-60][1])<4
   &&this.bocaCiclos<5){
   this.bocaCiclos++;this.hist3=[];this.modo='alinhar';
   this.fase2='alinhar';this.path2=null;this.poseStreak=0;this.tModo=0;
   return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'boca_jam_recuo'};}
  return super.cmd(s);}
 cmdDesbloquear(s,pi,e){
  if(this.group===4){ // gancho solo: sul deslocado, empurra N/NE
   const lat=e.lat; // caixa ao sul da porta: lat grande
   if(Math.abs(lat)<150){ // ja na faixa da porta: empurrao normal
    this.modo='empurrar';this.angPush=s.boxAngle;this.tModo=0;
    return super.cmd(s);}
   const stance=[s.box[0]-46,s.box[1]+78];
   const mv=norm([0.22,-1]);
   const aim=norm([s.box[0]+30-s.agent[0],s.box[1]-s.agent[1]]);
   this.tDesb++;
   if(this.faseDesb==='ir'){
    const dist=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
    if(dist<30||this.tDesb>7*60){this.faseDesb='empurrar';this.tDesb=0;
     this.desbloqCiclos++;}
    else{if(!this.path3||this.replan3--<=0){this.replan3=30;
       const r=bfs(this.group,s,[{0:stance[0],1:stance[1],p:stance,lat:0}]);
       this.path3=r?r.path:null;}
     if(this.path3){const save=this.path;this.path=this.path3;
      const c=this.seguir(s,stance);this.path3=this.path;this.path=save;
      return{move:c.move,aim,fase:'gancho_ir'};}
     const d=norm([stance[0]-s.agent[0],stance[1]-s.agent[1]]);
     return{move:d,aim,fase:'gancho_ir'};}}
   if(this.faseDesb==='empurrar'){
    if(this.tDesb>110){this.faseDesb='recuar';this.tDesb=0;}
    else return{move:mv,aim,fase:'gancho_empurra'};}
   if(this.faseDesb==='recuar'){
    if(this.tDesb>40){this.faseDesb='ir';this.tDesb=0;this.path3=null;
     if(this.desbloqCiclos>=16){this.modo='empurrar';
      this.angPush=s.boxAngle;this.tModo=0;}}
    return{move:[0,1],aim,fase:'gancho_recuo'};}
   return{move:[0,0],aim,fase:'gancho'};}
  return super.cmdDesbloquear(s,pi,e);}}
module.exports={BotEtapa4,desvioEixo};
