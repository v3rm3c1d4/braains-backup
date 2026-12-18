'use strict';
// ETAPA8 grande deitada: rota em L. Caixa sobe (quase) em pe pelo vao
// sul x384-512 ate a camara norte, gira p/ horizontal longe da boca
// (dev<=20, empurroes so no centro da face larga / cantos p/ torque),
// alinha y=porta em x~448 e empurra leste pelo centro da face oeste.
// Nunca finalNE diagonal (girava vertical na boca, Etapa6/7).
// Outras salas: mix7 intacto (planner/direto29,42).
const{BotEtapa7,norm}=require('../etapa7_programado/bot_etapa7.js');
const{bfs}=require('../etapa1b_programado/bot_etapa1b.js');
const{clearance}=require('../etapa2_programado/bot_etapa2.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// desvio da horizontal 0..90 (0=deitada, 90=em pe)
const devH=ang=>Math.asin(Math.min(1,Math.abs(Math.sin(ang))))*180/Math.PI;
// erro assinado p/ horizontal mais proxima, graus -90..90
function errH(ang){let d=ang*180/Math.PI;d=((d%180)+180)%180;if(d>90)d-=180;return d;}
class BotEtapa8 extends BotEtapa7{
 constructor(group,variant){super(group,variant);this.variant8=variant||'mix8';
  this.fase8=null;this.t8=0;this.path8=null;this.replan8=0;this.hist8=[];}
 // servo: empurra caixa na direcao dir, contato deslocado offLat
 // (perpendicular) p/ torque; suporte OBB real da caixa girada.
 servo8(s,dir,offLat,mag,fase){
  const p=[-dir[1],dir[0]];
  const rel=Math.atan2(dir[1],dir[0])-s.boxAngle;
  const sup=Math.abs(Math.cos(rel))*64+Math.abs(Math.sin(rel))*28;
  const stance=[s.box[0]-dir[0]*(sup+42)+p[0]*offLat,
                s.box[1]-dir[1]*(sup+42)+p[1]*offLat];
  const distSt=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
  const contato=Math.hypot(s.box[0]-s.agent[0],s.box[1]-s.agent[1])<sup+66;
  const relAg=[s.agent[0]-s.box[0],s.agent[1]-s.box[1]];
  const atras=-(relAg[0]*dir[0]+relAg[1]*dir[1]);
  const latAg=Math.abs(relAg[0]*p[0]+relAg[1]*p[1]-offLat);
  const alinhado=atras>sup*0.55&&latAg<19;
  if(distSt>30&&!alinhado){
   const cruza=!this.variant8.includes('semContorna')&&s.box[1]>1420&&(s.agent[0]-s.box[0])*(stance[0]-s.box[0])<0
    &&Math.abs(s.agent[1]-s.box[1])<150;
   if(cruza&&s.agent[1]<s.box[1]+140){
    const via=Math.abs(s.agent[1]-(s.box[1]+128))<20
     ?[stance[0],s.box[1]+128]
     :[s.agent[0]>s.box[0]?Math.max(s.agent[0],s.box[0]+96):Math.min(s.agent[0],s.box[0]-96),s.box[1]+128];
    return{move:norm([via[0]-s.agent[0],via[1]-s.agent[1]]),
     aim:norm([s.agent[0]-s.box[0],s.agent[1]-s.box[1]]),fase:fase+'_contorna'};}
   if(!this.path8||this.replan8--<=0){this.replan8=24;
    const r=bfs(this.group,s,[{0:stance[0],1:stance[1],p:stance,lat:0}]);
    this.path8=r?r.path:null;}
   if(this.path8){const save=this.path;this.path=this.path8;
    const c=this.seguir(s,stance);this.path8=this.path;this.path=save;
    return{move:c.move,aim:norm([s.agent[0]-s.box[0],s.agent[1]-s.box[1]]),fase:fase+'_ir'};}
   return{move:norm([stance[0]-s.agent[0],stance[1]-s.agent[1]]),
    aim:dir,fase:fase+'_ir'};}
  const alvo=[stance[0]+dir[0]*48,stance[1]+dir[1]*48];
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d)||1;
  return{move:[d[0]/dist*mag,d[1]/dist*mag],aim:dir,fase};}
 // empurra centro da caixa rumo a alvo, offLat corrige giro p/ devAlvo
 // (0=horizontal, 90=vertical): torque = offLat x dir; sinal medido:
 // empurrar norte (dir 0,-1) no lado leste (offLat>0 => stance x+)
 // gira caixa CW (ang aumenta). err>0 precisa girar CCW (ang diminui).
 rumo8(s,alvo,devAlvo,mag,fase){
  const d=[alvo[0]-s.box[0],alvo[1]-s.box[1]],dist=Math.hypot(...d);
  const dir=norm(d);
  let err; // >0: precisa diminuir |ang| (girar p/ horizontal)
  if(devAlvo===0)err=errH(s.boxAngle);
  else{const e=errH(s.boxAngle);err=e>=0?e-90:e+90;} // p/ vertical
  // torque desejado: dAng = -err. offLat sinal: torque ~ -offLat*(dir x p)
  // p=[-dirY,dirX]; forca dir aplicada em -p*offLat... empirico abaixo,
  // invertido pela variante gflatInv se o bench mostrar sinal trocado.
  let off=clamp(err*1.05,-38,38);
  if(this.variant8.includes('gflatInv'))off=-off;
  // perto do alvo e giro errado: prioriza torque (empurra canto)
  if(dist<70&&Math.abs(err)>18)off=clamp(err*1.6,-52,52)*(this.variant8.includes('gflatInv')?-1:1);
  return this.servo8(s,dir,off,mag,fase);}

 // gira caixa p/ angulo alvo empurrando ponta perpendicular ao eixo
 // longo (torque maximo, translacao minima). Retorna null se ja la.
 girar8(s,alvoDeg,fase){
  let dAng=alvoDeg-s.boxAngle*180/Math.PI;
  dAng=((dAng%180)+180)%180;if(dAng>90)dAng-=180;
  if(Math.abs(dAng)<7)return null;
  const u=[Math.cos(s.boxAngle),Math.sin(s.boxAngle)];
  const perp=[-u[1],u[0]];
  let best=null;
  // orientacao alvo modulo180: girar p/ qualquer lado serve; escolher
  // stance alcancavel do lado do agente (nao atravessar a caixa)
  for(const dA of[(this.variant8.includes('duoGira')&&s.box[1]<1465)?dAng:dAng,dAng>0?dAng-180:dAng+180].slice(0,(this.variant8.includes('duoGira')&&s.box[1]<1465)?1:2))
  for(const endSgn of[1,-1]){
   const dir=dA>0?[perp[0]*endSgn,perp[1]*endSgn]:[-perp[0]*endSgn,-perp[1]*endSgn];
   const ponta=[s.box[0]+u[0]*46*endSgn,s.box[1]+u[1]*46*endSgn];
   const stance=[ponta[0]-dir[0]*74,ponta[1]-dir[1]*74];
   const cl=Math.min(36,clearance(this.group,s,stance));
   const distAg=Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1]);
   const score=cl*1.6-distAg*0.75-Math.abs(dA)*0.22;
   if(!best||score>best.score)best={dir,stance,score,distAg};}
  if(best.distAg>46){
   if(!this.path8||this.replan8--<=0){this.replan8=24;
    const r=bfs(this.group,s,[{0:best.stance[0],1:best.stance[1],p:best.stance,lat:0}]);
    this.path8=r?r.path:null;}
   if(this.path8){const save=this.path;this.path=this.path8;
    const c=this.seguir(s,best.stance);this.path8=this.path;this.path=save;
    return{move:c.move,aim:norm([s.agent[0]-s.box[0],s.agent[1]-s.box[1]]),fase:fase+'_ir'};}
   return{move:norm([best.stance[0]-s.agent[0],best.stance[1]-s.agent[1]]),
    aim:best.dir,fase:fase+'_ir'};}
  return{move:[best.dir[0]*0.9,best.dir[1]*0.9],aim:best.dir,fase};}
 cmd(s){
  if(this.group!==4||!this.variant8.includes('gflat'))return super.cmd(s);
  const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
  if(centro<=22)return{move:[0,0],aim:[1,0],fase:'selado_parado'};
  // intercepta antes do finalNE diagonal (centro<150) e depois do
  // transporte do gancho repetido; variante gflatCertoNNN = limiar
  const lim=this.variant8.includes('gflatCedo')?999:(this.variant8.includes('gflatCerto')?210:245);
  if(!this.fase8){
   if(centro>lim||s.t<(this.variant8.includes('gflatCedo')?7.6:15))return super.cmd(s);
   this.fase8=this.variant8.includes('gflatSeq')?'seq':'sul';this.t8=0;this.seqI=0;}
  if(this.fase8==='seq'){
   const SEGS=[[29,-14,176,0.99],[348,22,173,0.67],[258,-11,120,0.85],[338,45,80,0.79]];
   if(this.seqI>=SEGS.length){this.fase8='entrar';this.t8=0;}
   else{const[deg,off,dur,mag]=SEGS[this.seqI];
    if(++this.t8>dur){this.seqI++;this.t8=0;this.path8=null;}
    const dir=[Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)];
    return this.servo8(s,dir,off,mag,'gflat_seq'+this.seqI);}}
  this.t8++;
  const dev=devH(s.boxAngle);
  // FASE sul: girar p/ em pe e centrar x448 sul do vao (deitada128
  // entala no vao128; em pe56 passa folgado)
  if(this.fase8==='sul'){
   const alvo=[448,1552];
   const dist=Math.hypot(alvo[0]-s.box[0],alvo[1]-s.box[1]);
   if((dist<72&&dev>60)||(dev>62&&s.box[1]<1545)||s.box[1]<1465||this.t8>11*60){this.fase8='camara';this.t8=0;this.path8=null;}
   else if(dev<62){const c=this.girar8(s,90,'gflat_sul_gira');
    if(c)return c;return this.rumo8(s,alvo,90,0.9,'gflat_sul');}
   else return this.rumo8(s,alvo,90,0.9,'gflat_sul');}
  // FASE camara: norte pelo vao ate (448,1305) em pe
  if(this.fase8==='camara'){
   const alvo=s.box[1]>1460&&Math.abs(s.box[0]-448)>38?[448,1552]:[448,1340];
   const dist=Math.hypot(448-s.box[0],1340-s.box[1]);
   if(dist<50||this.t8>14*60){this.fase8='girar';this.t8=0;this.path8=null;}
   else if(dev<76&&s.box[1]>1415){const c=this.girar8(s,90,'gflat_camara_endireita');
    if(c)return c;return this.rumo8(s,alvo,90,0.9,'gflat_camara');}
   else return this.rumo8(s,alvo,90,0.9,'gflat_camara');}
  // FASE girar: horizontal longe da boca. Empurra canto: dir leste na
  // ponta norte ou dir oeste na ponta sul conforme sinal do erro.
  if(this.fase8==='girar'){
   if(dev<=16||this.t8>14*60){this.fase8='alinhar';this.t8=0;this.path8=null;}
   else{
    const distC=Math.hypot(448-s.box[0],1340-s.box[1]);
    if(distC>45)return this.rumo8(s,[448,1340],90,0.85,'gflat_girar_rumo');
    const c=this.girar8(s,0,'gflat_girar');if(c)return c;
    return this.rumo8(s,[448,1340],0,0.85,'gflat_girar');}}
  // FASE alinhar: centro (448,1376) deitada; corrige giro cedo
  if(this.fase8==='alinhar'){
   // L por eixos: leste ate x448, sul ate y porta, depois entrar
   if(dev>18&&s.box[1]<1420){const c=this.girar8(s,0,'gflat_alinhar_gira');
    if(c)return c;}
   const dist=Math.hypot(448-s.box[0],s.door[1]-s.box[1]);
   if((dev<=18&&s.box[0]>=388&&Math.abs(s.box[1]-s.door[1])<58)||this.t8>12*60){
    this.fase8='entrar';this.t8=0;this.path8=null;}
   else if(Math.abs(s.box[0]-420)>26)
    return this.rumo8(s,[420,s.box[1]],0,0.6,'gflat_alinhar_leste');
   else if(this.variant8.includes('duoFinal')&&s.box[1]<1332){
    // bot2 empurra sul lento; bot1 espera stance oeste p/ entrar
    const via=[312,s.door[1]];
    return{move:norm([via[0]-s.agent[0],via[1]-s.agent[1]]),
     aim:[1,0],fase:'gflat_alinhar_espera_oeste'};}
   else if(s.box[1]<1332){ // sul LENTO pelo centro da face larga norte
    const stance=[s.box[0],s.box[1]-72];
    if(s.agent[1]>s.box[1]-42){ // contorna pelo corredor oeste
     const via=s.agent[0]>338?[326,s.box[1]+6]:[326,1238];
     return{move:norm([via[0]-s.agent[0],via[1]-s.agent[1]]),
      aim:norm([s.agent[0]-s.box[0],s.agent[1]-s.box[1]]),
      fase:'gflat_alinhar_sul_via'};}
    if(Math.hypot(stance[0]-s.agent[0],stance[1]-s.agent[1])>34)
     return{move:norm([stance[0]-s.agent[0],stance[1]-s.agent[1]]),
      aim:[0,1],fase:'gflat_alinhar_sul_ir'};
    const err=errH(s.boxAngle);
    return this.servo8(s,[0,1],clamp(err*1.05,-38,38),0.45,'gflat_alinhar_sul_lento');}
   else return this.rumo8(s,[448,s.door[1]],0,0.55,'gflat_alinhar_sul');}
  // FASE entrar: leste pelo centro da face oeste, mag baixo, offLat
  // corrige giro>~8 e desvio y; se girar >28, volta p/ alinhar (recuo)
  if(dev>30&&centro>60){this.fase8='alinhar';this.t8=0;this.path8=null;
   return{move:[-1,0],aim:[1,0],fase:'gflat_recuo_giro'};}
  // pre-stance oeste via SW (nao atravessar canto SW da caixa)
  if(s.agent[0]>s.box[0]-72||s.agent[1]>s.box[1]+48){
   const via=s.agent[1]>s.box[1]+48?[s.box[0]-102,s.box[1]+74]:[s.box[0]-108,s.box[1]];
   if(Math.hypot(via[0]-s.agent[0],via[1]-s.agent[1])>26)
    return{move:norm([via[0]-s.agent[0],via[1]-s.agent[1]]),
     aim:norm([s.agent[0]-s.box[0],s.agent[1]-s.box[1]]),fase:'gflat_entrar_via'};}
  const err=errH(s.boxAngle);
  const dy=s.box[1]-s.door[1];
  // empurrar leste: stance oeste; offLat>0 = stance sul (p=[0,1]).
  // contato sul (off>0) torque=-off gira CCW (ang-); err>0 precisa CCW => off>0. dy>0 (caixa sul) empurrar
  // um pouco NE: dir inclinada.
  let off=clamp(err*1.4,-40,40); // torque=-off
  if(this.variant8.includes('gflatInv'))off=-off;
  const dir=norm([1,clamp(-dy*0.012,-0.35,0.35)]);
  return this.servo8(s,dir,off,centro<70?0.55:0.8,'gflat_entrar');}
}
module.exports={BotEtapa8,norm,devH,errH};
