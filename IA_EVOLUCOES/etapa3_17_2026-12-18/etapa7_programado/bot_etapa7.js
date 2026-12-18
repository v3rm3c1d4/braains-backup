'use strict';
// ETAPA7: mix6 intacto outras salas. Grande: a ~190px caixa ja horizontal
// (408,1508 ang-173) mas finalNE diagonal gira p/ vertical e entala boca
// (vao64; vertical128 nao passa, horizontal56 passa c/ 4px margem).
// gaxis: empurra norte pelo centro da face sul ate y~porta, depois leste
// pelo centro da face oeste. Bloqueador 58px (383,1336) fica 1px acima.
const{BotEtapa6,norm}=require('../etapa6_programado/bot_etapa6.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class BotEtapa7 extends BotEtapa6{
 constructor(group,variant){super(group,(variant||'mix7').includes('mix')?'mix6':variant);
  this.variant7=variant||'mix7';this.fase7=null;}
 ir(s,alvo,aim,fase){const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]];
  return{move:norm(d),aim,fase,dist:Math.hypot(d[0],d[1])};}
 cmd(s){
  if(this.group===4&&!this.variant7.includes('axis6')&&!this.variant7.includes('axis7')&&(this.variant7.includes('gaxis')||this.variant7.includes('gduoaxis'))){
   const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
   const dev=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
   const yAlvo=s.door[1]+(this.variant7.includes('axis2')?35:20);const off7=this.variant7.includes('gduoaxis')?-43:0;const devS=(s.boxAngle-Math.round(s.boxAngle/Math.PI)*Math.PI)*180/Math.PI;const offY7=this.variant7.includes('gduoaxis')?20:0;
   const mag=this.variant7.includes('gduoaxis')?1:(this.variant7.includes('gaxis2')?0.55:0.75);
   if(centro<(this.variant7.includes('axis2')?265:215)&&centro>22&&dev<55){
    if(s.box[1]>yAlvo){ // norte pelo centro
     if(this.variant7.includes('axis5')&&s.box[1]<1515&&s.box[0]<455)
      return this.ir(s,[s.box[0]-43,s.box[1]+118],[0,1],'gaxis_espera_leste');
     const pre=[s.box[0]+off7,s.box[1]+84];
     if(Math.abs(s.agent[0]-(s.box[0]+off7))>9||s.agent[1]<s.box[1]+56||(dev>35&&!this.variant7.includes('gduoaxis'))){
      const via=s.agent[1]<s.box[1]+80?[s.agent[0],s.box[1]+84]:pre;
      const c=this.ir(s,via,[0,-1],'gaxis_ir_sul');return c;}
     return{move:[clamp((s.box[0]+off7-s.agent[0])*0.03,-0.4,0.4),-mag],
      aim:[0,-1],fase:'gaxis_norte'};}
    if(this.variant7.includes('gdiag')||this.variant7.includes('axis3')||this.variant7.includes('axis4')||this.variant7.includes('axis5'))return{move:[0.8,-0.6],aim:[0.8,-0.6],fase:'gaxis_diag'};
    // leste pelo centro
    const stance=[s.box[0]-100,s.box[1]+offY7];
    if(s.agent[0]>s.box[0]-82||Math.abs(s.agent[1]-(s.box[1]+offY7))>9||(dev>35&&!this.variant7.includes('gduoaxis'))){
     let via=stance;
     if(s.agent[0]>stance[0]+12&&s.agent[1]<1495&&s.agent[0]>300)via=[s.agent[0],1508];
     else if(s.agent[0]>245)via=[230,1508];
     else if(s.agent[1]>stance[1]+12)via=[230,stance[1]];
     return this.ir(s,via,[1,0],'gaxis_ir_oeste');}
    return{move:[mag,clamp((s.box[1]+offY7-s.agent[1])*0.03,-0.4,0.4)],
     aim:[1,0],fase:'gaxis_leste'};}
  }
  return super.cmd(s);}
}
module.exports={BotEtapa7,norm};
