'use strict';
// ETAPA6: grande fechar ultimos ~95px. Achado Etapa5: gancho open-loop
// REPETIA (fases gancho_open=894=2x447) via caixaParada->desbloquear,
// girando a caixa (-2.4rad) e comendo 15s dos 45s. Variantes:
//  norepeat: gancho 1x, depois empurrar continuo, nunca re-desbloquear
//  hookNNN: trunca gancho em NNN frames + norepeat
//  duo: norepeat + 2o bot apos descolar (worker)
//  planner: norepeat + MPC amostragem (worker clona engine)
//  direto: salas 0,2,3 sem exigir pose (modo empurrar desde inicio)
//  jam3: trava boca jam tambem na 12,47
const{BotEtapa5}=require('../etapa5_programado/bot_etapa5.js');
const{desvioEixo}=require('../etapa4_programado/bot_etapa4.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
class BotEtapa6 extends BotEtapa5{
 constructor(group,variant){super(group,'base');this.variant6=variant||'norepeat';
  this.hookLimite=447;const m=/(?:hook|repeat|loop)(\d+)/.exec(this.variant6);if(this.variant6==='mix6')this.hookLimite=447;
  if(m)this.hookLimite=+m[1];this.hooks=0;
  if(((this.variant6.includes('direto2')||this.variant6==='mix6')?group===2:this.variant6.includes('direto')&&group!==4&&group!==1)){
   this.modo='empurrar';this.angPush=null;}
 }
 cmd(s){
  // grande: depois de descolar, nunca voltar ao gancho/desbloquear
  // (exceto repeat/loop: gancho repetido era o transporte Etapa5)
  if(this.group===4&&this.descolou&&this.modo==='desbloquear'){
   if((this.variant6.includes('repeat')||this.variant6.includes('loop')||this.variant6==='mix6')
    &&this.hooks<4){this.descolou=false;this.tDesb=0;}
   else{this.modo='empurrar';this.angPush=s.boxAngle;this.tModo=0;this.hist3=[];}}
  // loop: centro ainda longe -> repete gancho ja, sem perder tempo alinhando
  if(this.group===4&&this.variant6.includes('loop')&&this.descolou
   &&this.hooks<4){
   const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
   if(centro>115){this.descolou=false;this.modo='desbloquear';
    this.faseDesb='ir';this.tDesb=0;this.hist3=[];}}
  // final direto: centro<150 empurra continuo rumo a porta, sem recuo
  if(this.group===4&&(this.variant6.includes('finalNE')||this.variant6==='mix6')){
   const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
   if(centro<150&&centro>22){
    const dir=norm([s.door[0]-s.box[0],s.door[1]-s.box[1]]);
    return this.empurrar(s,dir,'final_ne',centro<55?0.55:1);}}
  if(this.group===4&&this.variant6.includes('semAlinhar')&&this.descolou
   &&this.modo==='alinhar'){this.modo='empurrar';this.angPush=s.boxAngle;}
  // jam tambem 12,47 (variante jam3): caixa diagonal travada na boca
  if(this.variant6.includes('jam3')&&this.group===3&&this.modo==='empurrar'){
   const e=this.eixo(s);
   const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
   if(centro>28&&centro<140&&desvioEixo(s,e.a)>14&&this.hist3.length>=60
    &&Math.hypot(s.box[0]-this.hist3[this.hist3.length-60][0],
                 s.box[1]-this.hist3[this.hist3.length-60][1])<4
    &&this.bocaCiclos<5){
    this.bocaCiclos++;this.hist3=[];this.modo='alinhar';
    this.fase2='alinhar';this.path2=null;this.poseStreak=0;this.tModo=0;
    return{move:[-e.a[0],-e.a[1]],aim:e.a,fase:'boca_jam3_recuo'};}}
  return super.cmd(s);}
 cmdDesbloquear(s,pi,e){
  if(this.group!==4)return super.cmdDesbloquear(s,pi,e);
  if(this.descolou&&!this.variant6.includes('repeat')
   &&!this.variant6.includes('loop')&&this.variant6!=='mix6'){
   this.modo='empurrar';this.angPush=s.boxAngle;return super.cmd(s);}
  // gancho Etapa5 truncavel
  const SEGS=[[75,5,3],[56,4,15],[32,15,4],[96,7,6],[74,6,8],[114,11,2]];
  let acc=0;this.tDesb++;
  if(this.tDesb<=this.hookLimite){
   for(const[dur,ai,mi]of SEGS){acc+=dur;
    if(this.tDesb<=acc){const d=k=>[Math.cos(k*Math.PI/8),Math.sin(k*Math.PI/8)];
     return{move:d(mi),aim:d(ai),fase:'gancho_open6'};}}}
  this.descolou=true;this.hooks++;this.modo='empurrar';this.angPush=s.boxAngle;
  this.tModo=0;this.hist3=[];this.desbloqCiclos=1;
  return{move:[0,0],aim:[1,0],fase:'descolou6'};}
}
module.exports={BotEtapa6,norm};
