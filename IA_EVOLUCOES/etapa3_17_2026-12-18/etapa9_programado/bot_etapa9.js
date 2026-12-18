'use strict';
// ETAPA9 grande: consenso mesa 02:05 reverter gflat -> finalNE (mix6)
// ate centro<=limiar (65-180 divergencia, testar), alinhar SO no fim:
// empurra leste face oeste centro, offLat corrige giro (alvo 5-10deg),
// anti-cunha unanime: stall -> recuar alternando canto.
// Outras salas mix8 intacto (planner/planFast 29,42 no worker).
const{BotEtapa8,norm,devH,errH}=require('../etapa8_programado/bot_etapa8.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class BotEtapa9 extends BotEtapa8{
 constructor(group,variant){super(group,variant);this.variant9=variant||'mix9';
  this.fase9=null;this.t9=0;this.hist9=[];this.cunha=0;this.cantoSgn=1;
  const m=/lim(\d+)/.exec(this.variant9);this.lim9=m?+m[1]:85;}
 cmd(s){
  if(this.group!==4||!this.variant9.includes('g9'))return super.cmd(s);
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(centro<=22)return{move:[0,0],aim:[1,0],fase:'selado_parado'};
  if(!this.fase9){
   if(centro>this.lim9)return super.cmd(s); // finalNE diagonal mix6
   this.fase9='alinhar';this.t9=0;this.hist9=[];this.path8=null;}
  this.t9++;this.hist9.push(centro);
  if(this.variant9.includes('g9seq')){
   // sequencia beam offline bench B (vertical entalada -> deitada)
   const SEGS=[[-135,-44],[-90,-44],[-45,44],[-135,-44],[0,44],
    [180,-44],[180,-44],[0,44],[-90,0],[-90,44],[0,0],[0,0],[0,0]];
   const i=Math.floor((this.t9-1)/45);
   if(i<SEGS.length){const[deg,off]=SEGS[i];
    const dir=[Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)];
    const p=[-dir[1],dir[0]];
    const rel=Math.atan2(dir[1],dir[0])-s.boxAngle;
    const sup=Math.abs(Math.cos(rel))*64+Math.abs(Math.sin(rel))*28;
    const stance=[s.box[0]-dir[0]*(sup+42)+p[0]*off,
                  s.box[1]-dir[1]*(sup+42)+p[1]*off];
    const distSt=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
    const contato=Math.hypot(s.box[0]-s.agent[0],s.box[1]-s.agent[1])<sup+66;
    if(distSt>34&&!contato)return{move:norm([stance[0]-s.agent[0],stance[1]-s.agent[1]]),aim:dir,fase:'g9_seq'+i+'_ir'};
    const alvo=[stance[0]+dir[0]*48,stance[1]+dir[1]*48];
    return{move:norm([alvo[0]-s.agent[0],alvo[1]-s.agent[1]]),aim:dir,fase:'g9_seq'+i};}}
  const dev=devH(s.boxAngle),err=errH(s.boxAngle),dy=s.box[1]-s.door[1];
  // anti-cunha: 90f sem melhorar centro >=3px -> recuo+canto alternado
  if(this.fase9==='alinhar'&&!this.variant9.includes('g9duoEast')&&this.hist9.length>95
   &&centro>this.hist9[this.hist9.length-95]-3&&this.cunha<6){
   this.cunha++;this.cantoSgn*=-1;this.fase9='recuo';this.t9=0;this.hist9=[];}
  if(this.fase9==='recuo'){
   if(this.t9>40){this.fase9='canto';this.t9=0;this.path8=null;}
   else return{move:[-1,0.25*this.cantoSgn],aim:[1,0],fase:'g9_recuo'};}
  if(this.fase9==='canto'){
   if(this.t9>85){this.fase9='alinhar';this.t9=0;this.hist9=[];this.path8=null;}
   else return this.servo8(s,[1,0],48*this.cantoSgn,0.8,'g9_canto');}
  // giro grande longe da boca: endireita empurrando rumo (448,1376)
  if(dev>30&&centro>55&&!this.variant9.includes('g9semGira')){
   const c=this.girar8(s,0,'g9_gira');if(c)return c;}
  if(this.variant9.includes('g9alvo')&&s.box[0]<400&&Math.abs(dy)>26)
   return this.rumo8(s,[420,s.door[1]],0,0.6,'g9_alvo420');
  if(this.variant9.includes('g9duoEast')&&dev>55&&s.box[0]>432){
   const via=[378,1452];
   return{move:norm([via[0]-s.agent[0],via[1]-s.agent[1]]),aim:[1,0],fase:'g9_espera_oeste'};}
  if(this.variant9.includes('g9duoEast')&&dev<=55&&s.agent[0]<s.box[0]-18)
   return{move:norm([1,-0.22]),aim:[1,0],fase:'g9_empurra_final'};
  const ganho=this.variant9.includes('g9canto')?2.3:1.6;
  let off=clamp(err*ganho,-46,46);
  if(this.variant9.includes('g9duoEast')&&dev>55)off=48;
  const dir=norm([1,clamp(-dy*0.011,-0.32,0.32)]);
  const mag=this.variant9.includes('g9lento')?0.38:(centro<50?0.45:0.65);
  return this.servo8(s,dir,off,mag,'g9_alinhar_leste');}
}
module.exports={BotEtapa9,norm,devH,errH};
