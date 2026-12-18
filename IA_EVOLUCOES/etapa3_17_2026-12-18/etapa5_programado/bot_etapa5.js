'use strict';
// ETAPA5: (1) grande descolar por dentro: stance NW dentro da sala,
// mira sul, move leste empurrando canto NW -> caixa gira CW e centro
// sobe p/ norte (bancada: dy-41px, ang45 em 2s). Nunca face externa sul.
// (2) variante OBB salas fracas: suporte OBB real (dir no frame da
// caixa), gatilho giro 6deg, recuo na boca se desvio>6 e centro<95.
const{BotEtapa4,desvioEixo}=require('../etapa4_programado/bot_etapa4.js');
const{bfs}=require('../etapa1b_programado/bot_etapa1b.js');
const{poseInfo,clearance}=require('../etapa2_programado/bot_etapa2.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
function supOBB(size,ang,d){const c=Math.cos(-ang),s=Math.sin(-ang);
 const lx=d[0]*c-d[1]*s,ly=d[0]*s+d[1]*c;
 return Math.abs(lx)*size[0]/2+Math.abs(ly)*size[1]/2;}
class BotEtapa5 extends BotEtapa4{
 constructor(group,variant){super(group);this.variant=variant||'base';
  this.descolou=false;this.tGiro=0;if(group===4){this.modo='desbloquear';this.faseDesb='ir';}}
 empurrar(s,dir,fase,mag=1){
  if(this.variant!=='obb')return super.empurrar(s,dir,fase,mag);
  // OBB: stance = box - dir*(supOBB+44), gira dir se stance na parede
  let melhorDir=dir,melhorCl=-1;
  for(const rot of[0,20,-20,40,-40,60,-60]){
   const r=rot*Math.PI/180,ca=Math.cos(r),sa=Math.sin(r);
   const d=[dir[0]*ca-dir[1]*sa,dir[0]*sa+dir[1]*ca];
   const sup=supOBB(s.boxSize,s.boxAngle,d);
   const p=[s.box[0]-d[0]*(sup+44),s.box[1]-d[1]*(sup+44)];
   const cl=clearance(this.group,s,p)-Math.abs(rot)*0.35;
   if(cl>melhorCl){melhorCl=cl;melhorDir=d;}
   if(rot===0&&cl>=10)break;}
  dir=melhorDir;
  const sup=supOBB(s.boxSize,s.boxAngle,dir);
  const desejado=[s.box[0]-dir[0]*(sup+44),s.box[1]-dir[1]*(sup+44)];
  const distDes=Math.hypot(desejado[0]-s.agent[0],desejado[1]-s.agent[1]);
  if(distDes>75&&!poseInfo(s).contatoFace){
   if(!this.path3||this.replan3--<=0){this.replan3=30;
    const r=bfs(this.group,s,[{0:desejado[0],1:desejado[1],p:desejado,lat:0}]);
    this.path3=r?r.path:null;}
   if(this.path3){const save=this.path;this.path=this.path3;
    const c=this.seguir(s,desejado);this.path3=this.path;this.path=save;
    return{move:c.move,aim:dir,fase:fase+'_ir_obb'};}}
  const alvo=[desejado[0]+dir[0]*36,desejado[1]+dir[1]*36];
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d)||1;
  return{move:[d[0]/dist*mag,d[1]/dist*mag],aim:dir,fase:fase+'_obb'};}
 cmd(s){
  if(this.variant==='obb'&&this.modo==='empurrar'){
   const e=this.eixo(s);
   const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
   const giro=this.angPush===null?0:
    Math.abs(s.boxAngle-this.angPush)*180/Math.PI;
   if(giro>6&&poseInfo(s).contatoFace&&this.recuo3<=0){
    this.recuo3=24;return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'recuo_giro6'};}
   if(centro>26&&centro<95&&desvioEixo(s,e.a)>6&&this.recuo3<=0
    &&this.hist3.length>=60
    &&Math.hypot(s.box[0]-this.hist3[this.hist3.length-60][0],
                 s.box[1]-this.hist3[this.hist3.length-60][1])<4
    &&this.bocaCiclos<6){
    this.bocaCiclos++;this.hist3=[];this.modo='alinhar';
    this.fase2='alinhar';this.path2=null;this.poseStreak=0;this.tModo=0;
    return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'boca_recuo_obb'};}}
  return super.cmd(s);}
 cmdDesbloquear(s,pi,e){
  if(this.group!==4)return super.cmdDesbloquear(s,pi,e);
  // grande: descolar girando pelo canto NW (por dentro)
  const angDeg=((s.boxAngle*180/Math.PI)%360+360)%360;
  // open-loop gancho SE (busca aleatoria spawn real, dy-85, robusto jitter)
  const SEGS=[[75,5,3],[56,4,15],[32,15,4],[96,7,6],[74,6,8],[114,11,2]];
  let acc=0;this.tDesb++;
  for(const[dur,ai,mi]of SEGS){acc+=dur;
   if(this.tDesb<=acc){const d=k=>[Math.cos(k*Math.PI/8),Math.sin(k*Math.PI/8)];
    return{move:d(mi),aim:d(ai),fase:'gancho_open'};}}
  this.descolou=true;this.modo='empurrar';this.angPush=s.boxAngle;
  this.tModo=0;this.hist3=[];this.desbloqCiclos=1;
  return{move:[0,0],aim:[1,0],fase:'descolou'};}}
module.exports={BotEtapa5,supOBB};
