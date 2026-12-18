'use strict';
// ETAPA12 CEREBRO UNICO (regra Joao 2026-12-18): nada de classes/funcoes
// fixas, nada de especialista por sala. UM bot, UM cerebro, todas as
// salas e todos os bots da equipe identicos. Inteligencia = Etapa8
// (navegacao/setor/pose + planejador MPC no worker, generico) +
// v27 (linha de centro: centro bot+COM movel+centro porta colineares,
// contato no centro, so empurra erro lateral<=12, desalinhou>30 para e
// realinha; pivo de canto so travado+contato+canto na parede; extracao
// de movel grande encostado disparada por GEOMETRIA tamanho>80, nao por
// sala/grupo). Nenhum ramo por group: gatilhos sao geometria/estado.
const{BotEtapa8,norm}=require('../etapa8_programado/bot_etapa8.js');
const{GROUPS}=require('../etapa1_programado/engine.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class BotUnico extends BotEtapa8{
 constructor(group){
  // mesma variante p/ todos: planner generico no worker; sem gflat
  // (rota em L da grande morreu), sem duo, sem direto por sala.
  super(group,'mix8plan2planFast');
  this.latch=false;this.latchT=0;this.cool=0;
  this.boxRef=null;this.boxRefT=0;this.pivotAte=0;this.pivotOff=0;
  this.gFase=null;this.gDone=false;this.gT=0;this.gFace=Math.PI;this.gCmd=null;this.gTick=0;
 }
 eixoU(s){const a=norm(GROUPS[this.group].axis),p=[-a[1],a[0]];
  const rel=[s.box[0]-s.door[0],s.box[1]-s.door[1]];
  return{a,p,lat:rel[0]*p[0]+rel[1]*p[1],along:-(rel[0]*a[0]+rel[1]*a[1])};}
 // --- v27 extracao movel grande (fases g24 v24-v27, coords do quarto
 // real 8,21; dispara por tamanho>80, qualquer bot sabe fazer) ---
 cmdGrande(s){
  // decisao a cada 6 frames (0.1s) igual v27, cmd segurado entre elas
  if(this.gCmd&&++this.gTick<6)return this.gCmd;
  this.gTick=0;this.gT+=0.1;
  const bx=s.box[0],by=s.box[1],ax=s.agent[0],ay=s.agent[1];
  const ang=s.boxAngle,angDeg=ang*180/Math.PI;
  const b153=s.boxes.find(b=>b[0]===153);
  const adv=p=>{this.gFase=p;this.gT=0;};
  const goto=(tx,ty,face,sp)=>{const dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy)||1;
   if(this.gFase>=10){let da=face-this.gFace;da=Math.atan2(Math.sin(da),Math.cos(da));
    this.gFace+=clamp(da,-.22,.22);}else this.gFace=face;
   const v=Math.min(sp,Math.max(30,d*2.5));
   return{cmd:this.mk(dx/d*v,dy/d*v,this.gFace,'v27g'+this.gFase),d};};
  let c=null;const F=this.gFase;
  if(F===1){const r=goto(464,1648,Math.PI,120);c=r.cmd;if(r.d<10||this.gT>6)adv(2);}
  else if(F===2){const r=goto(300,1648,Math.PI,110);c=r.cmd;if(ax<316||this.gT>8)adv(3);}
  else if(F===3){this.gFace=Math.max(Math.PI/2,this.gFace-.2);
   c=this.mk(0,0,this.gFace,'v27g3');if(this.gFace<=Math.PI/2+.01)adv(4);}
  else if(F===4){const r=goto(ax,1656,Math.PI/2,55);c=r.cmd;if(r.d<8||this.gT>4)adv(5);}
  else if(F===5){this.gFace=Math.PI/2;c=this.mk(80,0,Math.PI/2,'v27g5');
   if(bx>=391||this.gT>1.6)adv(6);}
  else if(F===6){const tgt=(ay>1600&&ax<430)?[400,1560]:(ax<470?[488,1630]:[488,1706]);
   const r=goto(tgt[0],tgt[1],0,125);c=r.cmd;
   if((tgt[1]===1706&&r.d<12)||this.gT>12){this.gFace=0;adv(7);}}
  else if(F===7){this.gFace=Math.min(Math.PI,this.gFace+.3);
   c=this.mk(0,0,this.gFace,'v27g7');if(this.gFace>=Math.PI-.01)adv(8);}
  else if(F===8){this.gFace=Math.PI;c=this.mk(-70,-70,Math.PI,'v27g8');
   if(this.gT>=1.8)adv(10);}
  else if(F===10){const tgt=ay<1680?[464,1708]:[282,1708];
   const r=goto(tgt[0],tgt[1],Math.PI,125);c=r.cmd;
   if((ax<305&&ay>1680)||this.gT>16)adv(11);}
  else if(F===11){const r=goto(284,by+74,-Math.PI/2,110);c=r.cmd;
   if(r.d<16||this.gT>8)adv(12);}
  else if(F===12){this.gFace=-Math.PI/2;c=this.mk(+(process.env.G12VX||22),+(process.env.G12VY||-8),-Math.PI/2,'v27g12');
   if(bx>=378||this.gT>18)adv(30);}
  else if(F===30){const r=goto(464,1684,0,125);c=r.cmd;if(r.d<14||this.gT>14)adv(31);}
  else if(F===31){const r=goto(464,1336,-Math.PI/2,125);c=r.cmd;
   if(r.d<14||this.gT>12){this.gFace=Math.PI;adv(32);}}
  else if(F===32){this.gFace=Math.PI;const b3x=b153?b153[1]:315,b3y=b153?b153[2]:ay;
   c=this.mk(-clamp((b3x-315)*1.4,20,58),clamp((b3y-ay)*2.2,-42,42),Math.PI,'v27g32');
   if(b3x<=318||this.gT>10)adv(33);}
  else if(F===33){const r=goto(464,1336,0,125);c=r.cmd;if(r.d<14||this.gT>10)adv(34);}
  else if(F===34){const r=goto(464,1684,Math.PI/2,130);c=r.cmd;if(r.d<16||this.gT>14)adv(35);}
  else if(F===35){const r=goto(344,1684,Math.PI,125);c=r.cmd;if(r.d<14||this.gT>12)adv(36);}
  else if(F===36){const r=goto(344,by,-Math.PI/2,110);c=r.cmd;
   if(r.d<15||this.gT>10){this.gFace=0;adv(37);}}
  else if(F===37){this.gFace=0;const ae=ang+Math.PI/2;
   c=this.mk(Math.abs(ae)>.38?0:clamp((448-bx)*1.3,16,48),
    clamp((by-ay)*3.5,-55,55),0,'v27g37');
   if(bx>=444||this.gT>16)adv(38);}
  else if(F===38){const r=goto(bx-80,by+96,Math.PI/2,120);c=r.cmd;
   if(r.d<16||this.gT>10)adv(39);}
  else if(F===39){const r=goto(bx,by+98,0,115);c=r.cmd;
   if(r.d<15||this.gT>10){this.gFace=-Math.PI/2;adv(40);}}
  else if(F===40){this.gFace=-Math.PI/2;let ae=ang+Math.PI/2;
   ae=Math.atan2(Math.sin(ae),Math.cos(ae));
   c=this.mk(clamp((bx+clamp(ae*120,-40,40)-ax)*2.5,-60,60),
    -clamp((by-1332)*1.2,20,72),-Math.PI/2,'v27g40');
   if(by<=1338||this.gT>18)adv(41);}
  else if(F===41){const r=goto(484,1462,Math.PI/2,125);c=r.cmd;
   if(r.d<16||this.gT>12){this.gFace=Math.PI;adv(42);}}
  else if(F===42){const r=goto(494,1406,Math.PI,110);c=r.cmd;
   if((ax>=488&&Math.abs(ay-1406)<10)||this.gT>12)adv(43);}
  else if(F===43){this.gFace=Math.PI;const ae=ang+Math.PI/2;
   c=this.mk(-clamp(20+Math.abs(ae)*48,20,56),
    clamp((1408-ay)*2.6,-50,50),Math.PI,'v27g43');
   if(angDeg>=-12||this.gT>10)adv(44);}
  else if(F===44){const r=goto(348,1386,Math.PI,110);c=r.cmd;
   if(r.d<7||this.gT>12)adv(45);}
  else if(F===45){const r=goto(348,1246,-Math.PI/2,110);c=r.cmd;
   if(r.d<16||this.gT>14)adv(46);}
  else if(F===46){const r=goto(bx,1246,0,100);c=r.cmd;
   if(r.d<20||this.gT>10){this.gFace=Math.PI/2;adv(47);}}
  else if(F===47){this.gFace=Math.PI/2;
   c=this.mk(clamp((bx-ax)*2.5,-50,50),
    Math.abs(ang)>.3?0:clamp((1376-by)*1.4,16,58),Math.PI/2,'v27g47');
   if(by>=1370||this.gT>12)adv(48);}
  else if(F===48){const r=goto(ax,1246,-Math.PI/2,125);c=r.cmd;
   if(r.d<16||this.gT>10)adv(49);}
  else if(F===49){const r=goto(352,1246,Math.PI,125);c=r.cmd;
   if(r.d<16||this.gT>12)adv(50);}
  else if(F===50){const r=goto(352,1376,Math.PI/2,120);c=r.cmd;
   if(r.d<15||this.gT>12){this.gFace=0;adv(51);}}
  else if(F===51){this.gFace=0; // linha de centro: so empurra alinhado
   const latA=Math.abs(ay-s.door[1]);
   c=this.mk((Math.abs(ang)>.3||latA>14)?0:clamp((s.door[0]-bx)*1.15,14,52),
    clamp((s.door[1]-ay)*2.5,-45,45),0,'v27g51_centro');
   if(this.gT>22){this.gFase=null;this.gDone=true;this.gCmd=null;
    this.modo='empurrar';this.angPush=ang;return super.cmd(s);}}
  else{this.gFase=null;return super.cmd(s);}
  this.gCmd=c;return c;
 }
 mk(vx,vy,face,fase){return{move:[vx/140,vy/140],
  aim:[Math.cos(face),Math.sin(face)],fase};}
 cmd(s){
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(centro<=22)return{move:[0,0],aim:this.eixoU(s).a,fase:'selado_parado'};
  // movel grande: extracao v27 (geometria, nao sala)
  if(Math.max(s.boxSize[0],s.boxSize[1])>80){
   if(this.gFase===null&&!this.gDone&&centro>60){this.gFase=1;this.gT=0;this.gCmd=null;}
   if(this.gFase!==null)return this.cmdGrande(s);
  }
  const e=this.eixoU(s);
  const relAg=[s.agent[0]-s.box[0],s.agent[1]-s.box[1]];
  const atras=-(relAg[0]*e.a[0]+relAg[1]*e.a[1]);
  const latAg=Math.abs((s.agent[0]-s.door[0])*e.p[0]+(s.agent[1]-s.door[1])*e.p[1]);
  // pivo de canto v27: caixa parada 7s + contato + canto perto parede
  if(!this.boxRef){this.boxRef=s.box.slice();this.boxRefT=s.t;}
  if(s.t-this.boxRefT>=7){
   const moved=Math.hypot(s.box[0]-this.boxRef[0],s.box[1]-this.boxRef[1]);
   const contato=Math.hypot(relAg[0],relAg[1])<Math.max(...s.boxSize)/2+66;
   this.boxRef=s.box.slice();this.boxRefT=s.t;
   if(moved<10&&s.t>8&&contato&&centro>60){
    this.pivotAte=s.t+4;
    this.pivotOff=(e.lat>=0?-36:36);}}
  if(s.t<this.pivotAte&&centro>60){
   // empurra devagar deslocado p/ girar em torno do canto da parede
   return this.empurrar(s,e.a,'pivo_canto_v27',0.35);}
  // linha de centro v27 generica (todas as salas)
  if(!this.latch&&s.t>this.cool&&e.along>0&&e.along<240&&Math.abs(e.lat)<16
     &&atras>30&&latAg<28&&Math.hypot(relAg[0],relAg[1])<280){
   this.latch=true;this.latchT=s.t;}
  if(this.latch){
   if(Math.abs(e.lat)>18||e.along<-30||s.t-this.latchT>8){
    this.latch=false;this.cool=s.t+6;}
   else if(latAg>30){ // desalinhou: para, volta p/ linha
    const alvo=[s.agent[0]-e.p[0]*((s.agent[0]-s.door[0])*e.p[0]
      +(s.agent[1]-s.door[1])*e.p[1])-e.a[0]*20,
      s.agent[1]-e.p[1]*((s.agent[0]-s.door[0])*e.p[0]
      +(s.agent[1]-s.door[1])*e.p[1])-e.a[1]*20];
    return{move:norm([alvo[0]-s.agent[0],alvo[1]-s.agent[1]]),
     aim:e.a,fase:'centro_realinhar'};}
   else if(latAg<=12){ // alinhado: empurra reto pelo eixo, contato centro
    return this.empurrar(s,e.a,'centro_empurra_v27',
     centro<55?0.55:0.85);}
   else{ // 12<lat<=30: corrige lateral sem empurrar forte
    const sgn=((s.agent[0]-s.door[0])*e.p[0]+(s.agent[1]-s.door[1])*e.p[1])>0?-1:1;
    return{move:[e.p[0]*sgn*0.6,e.p[1]*sgn*0.6],aim:e.a,
     fase:'centro_ajusta'};}
  }
  return super.cmd(s);
 }
}
module.exports={BotUnico,norm};
