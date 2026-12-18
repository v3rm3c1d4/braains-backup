'use strict';
// BOT PROGRAMADO ETAPA 2 (mesa): alinhamento fino setor -> pose estrita.
// Pose estrita (verificador externo, so estado fisico): angulo agente->caixa
// vs caixa->porta <=10deg, offset lateral <=15px, contato taco na face
// correta (atras, bat alcanca face). Recuo se caixa girar >12deg do inicial.
// Candidatos filtrados parede/movel com margem (Qwen). Se pose estrita
// cai dentro da parede (29,42/grande), abre espaco empurrando o movel-alvo
// em rajadas curtas rumo a porta e recuando (sem selagem, sem fisica nova).
const{ROOMS}=require('../etapa1_programado/engine.js');
const{BotEtapa1B,setorInfo,bfs}=require('../etapa1b_programado/bot_etapa1b.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
const supDir=(size,d)=>Math.abs(d[0])*size[0]/2+Math.abs(d[1])*size[1]/2;
function poseInfo(s){const i=setorInfo(s);
 const ang=Math.atan2(Math.abs(i.lat),Math.max(i.atras,1))*180/Math.PI;
 const faceHalf=supDir(s.boxSize,[-i.u[1],i.u[0]]);
 const extra=i.atras-i.sup;
 const contatoFace=extra>=20&&extra<=56&&Math.abs(i.lat)<=faceHalf;
 return{...i,ang:+ang.toFixed(1),offset:Math.abs(i.lat),extra,faceHalf,
  contatoFace,poseEstrita:ang<=10&&Math.abs(i.lat)<=15&&contatoFace};}
function clearance(group,s,p){let m=1e9;
 for(const[cx,cy]of ROOMS[group].walls)
  m=Math.min(m,Math.hypot(Math.max(Math.abs(p[0]-cx)-32,0),
   Math.max(Math.abs(p[1]-cy)-32,0)));
 for(const b of s.boxes){if(Math.hypot(b[1]-s.box[0],b[2]-s.box[1])<40)continue;
  const ca=Math.abs(Math.cos(b[3])),sa=Math.abs(Math.sin(b[3]));
  const hw=(b[4]*ca+b[5]*sa)/2,hh=(b[4]*sa+b[5]*ca)/2;
  m=Math.min(m,Math.hypot(Math.max(Math.abs(p[0]-b[1])-hw,0),
   Math.max(Math.abs(p[1]-b[2])-hh,0)));}
 return m;}
// melhor candidato pose estrita filtrado parede/margem; null se impossivel
function candidatoPose(group,s,minClear){
 const i=setorInfo(s);let best=null;
 for(let extra=34;extra<=56;extra+=4)for(let lat=-15;lat<=15;lat+=5){
  const atras=i.sup+extra;
  if(Math.atan2(Math.abs(lat),atras)*180/Math.PI>10)continue;
  const p=[s.box[0]-i.u[0]*atras-i.u[1]*lat,
           s.box[1]-i.u[1]*atras+i.u[0]*lat];
  const cl=clearance(group,s,p);if(cl<minClear)continue;
  const score=Math.abs(lat)*2+Math.abs(extra-46)+Math.max(0,26-cl);
  if(!best||score<best.score)best={p,lat,extra,clear:cl,score};}
 return best;}
// BFS proprio inflacao maior (agente raio20 + taco): nao raspar moveis
function bfs2(group,s,goal){const room=ROOMS[group],rb=room.rb,cell=16;
 for(const infl of[26,20,14]){const W=Math.ceil((rb.x1-rb.x0)/cell),
  H=Math.ceil((rb.y1-rb.y0)/cell),blocked=new Uint8Array(W*H);
  const mark=(cx,cy,hw,hh)=>{const x0=Math.max(0,Math.floor((cx-hw-rb.x0)/cell)),
   x1=Math.min(W-1,Math.floor((cx+hw-rb.x0)/cell)),
   y0=Math.max(0,Math.floor((cy-hh-rb.y0)/cell)),
   y1=Math.min(H-1,Math.floor((cy+hh-rb.y0)/cell));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)blocked[y*W+x]=1;};
  for(const[cx,cy]of room.walls)mark(cx,cy,32+infl,32+infl);
  for(const b of s.boxes){const ca=Math.abs(Math.cos(b[3])),
   sa=Math.abs(Math.sin(b[3]));
   mark(b[1],b[2],(b[4]*ca+b[5]*sa)/2+infl,(b[4]*sa+b[5]*ca)/2+infl);}
  const idx=p=>[Math.max(0,Math.min(W-1,Math.floor((p[0]-rb.x0)/cell))),
                Math.max(0,Math.min(H-1,Math.floor((p[1]-rb.y0)/cell)))];
  const st=idx(s.agent);blocked[st[1]*W+st[0]]=0;
  const dist=new Float32Array(W*H).fill(1e18),came=new Int32Array(W*H).fill(-1);
  const q=[st];dist[st[1]*W+st[0]]=0;let qi=0;
  while(qi<q.length){const[x,y]=q[qi++];
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;
    const k=ny*W+nx;if(blocked[k])continue;
    const nd=dist[y*W+x]+Math.hypot(dx,dy);
    if(nd<dist[k]){dist[k]=nd;came[k]=y*W+x;q.push([nx,ny]);}}}
  const[gx,gy]=idx(goal);let best=null;
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const x=gx+dx,y=gy+dy;if(x<0||y<0||x>=W||y>=H)continue;
   const d=dist[y*W+x];if(d<1e17&&(!best||d<best.d))best={d,x,y};}
  if(best){const path=[];let k=best.y*W+best.x;
   while(k>=0){path.push([rb.x0+(k%W+.5)*cell,rb.y0+(Math.floor(k/W)+.5)*cell]);
    k=came[k];}
   path.reverse();path.push(goal);return path;}}
 return null;}
class BotEtapa2 extends BotEtapa1B{
 constructor(group){super(group);this.fase2=null;this.setorStreak=0;
  this.ang0=null;this.recuo=0;this.rajada=0;this.rajadas=0;this.cool=0;
  this.hist2=[];this.travou2=0;this.escape2=0;this.escDir2=[1,0];
  this.flip2=false;this.replan2=0;this.alvo2=null;this.path2=null;
  this.stance=null;this.abrirFase=null;}
 escolherStance(s){const pi=poseInfo(s);let best=null;
  for(let deg=0;deg<360;deg+=10){const a=deg*Math.PI/180;
   const d=[Math.cos(a),Math.sin(a)]; // direcao de empurrao stance->caixa
   const alinh=d[0]*pi.u[0]+d[1]*pi.u[1];if(alinh<0.2)continue;
   const rad=supDir(s.boxSize,d)+46;
   const p=[s.box[0]-d[0]*rad,s.box[1]-d[1]*rad];
   const cl=clearance(this.group,s,p);if(cl<10)continue;
   const r=bfs(this.group,s,[{0:p[0],1:p[1],p,lat:0}]);if(!r)continue;
   const score=(1-alinh)*200+Math.hypot(p[0]-s.agent[0],p[1]-s.agent[1])*0.2;
   if(!best||score<best.score)best={p,d,path:r.path,score};}
  return best;}
 cmd(s){if(this.ang0===null){this.ang0=s.boxAngle;
   this.fase2='setor';}
  const pi=poseInfo(s),aimBox=[s.box[0]-s.agent[0],s.box[1]-s.agent[1]];
  if(pi.poseEstrita&&this.fase2!=='setor')
   return{move:[0,0],aim:aimBox,fase:'pose_ok'};
  if(this.fase==='desobstruir')return super.cmd(s);
  if(this.fase2==='setor'){const c=super.cmd(s);
   if(c.fase==='setor_ok'){if(++this.setorStreak>=30){
     this.fase2='alinhar';this.path2=null;this.replan2=0;}
    return{move:[0,0],aim:aimBox,fase:'setor_ok'};}
   this.setorStreak=0;return c;}
  // ---- alinhamento fino ----
  const giro=Math.abs(s.boxAngle-this.ang0)*180/Math.PI;
  if(this.recuo>0){this.recuo--;
   const d=[-pi.u[0],-pi.u[1]];
   return{move:d,aim:aimBox,fase:'recuo_giro'};}
  if(giro>12&&pi.contatoFace){this.recuo=30;this.rajada=0;this.path2=null;
   this.ang0=s.boxAngle;return{move:[-pi.u[0],-pi.u[1]],aim:aimBox,
    fase:'recuo_giro'};}
  if(this.escape2>0){this.escape2--;
   return{move:this.escDir2,aim:this.escDir2,fase:'escape2'};}
  this.hist2.push(s.agent);if(this.hist2.length>60)this.hist2.shift();
  const travado=this.hist2.length===60&&Math.hypot(
   s.agent[0]-this.hist2[0][0],s.agent[1]-this.hist2[0][1])<6;
  if(travado&&this.rajada===0){this.hist2=[];this.travou2++;this.path2=null;
   const d0=norm(aimBox),lado=(this.flip2=!this.flip2)?1:-1;
   this.escDir2=[-d0[1]*lado,d0[0]*lado];this.escape2=30;
   return{move:this.escDir2,aim:this.escDir2,fase:'escape2'};}
  const cand=candidatoPose(this.group,s,20)||candidatoPose(this.group,s,14);
  if(!cand){ // pose dentro da parede: stance viavel empurra alvo p/ porta
   if(this.cool>0){this.cool--;
    return{move:[-pi.u[0],-pi.u[1]],aim:aimBox,fase:'abrir_recuo'};}
   if(!this.stance){if(this.rajadas>=10)
     return{move:[0,0],aim:aimBox,fase:'pose_impossivel'};
    this.stance=this.escolherStance(s);this.abrirFase='ir';
    if(!this.stance){this.rajadas=10;
     return{move:[0,0],aim:aimBox,fase:'pose_impossivel'};}}
   if(this.abrirFase==='ir'){
    const distSt=Math.hypot(this.stance.p[0]-s.agent[0],
     this.stance.p[1]-s.agent[1]);
    if(distSt<24){this.abrirFase='empurrar';this.rajada=90;this.rajadas++;}
    else{const save=this.path;this.path=this.stance.path;
     const c=this.seguir(s,this.stance.p);this.stance.path=this.path;
     this.path=save;return{move:c.move,aim:aimBox,fase:'abrir_ir'};}}
   if(this.abrirFase==='empurrar'){this.rajada--;
    if(this.rajada<=0){this.stance=null;this.abrirFase=null;this.cool=36;
     this.path2=null;}
    return{move:this.stance?this.stance.d:pi.u,aim:aimBox,
     fase:'abrir_espaco'};}}
  // servo p/ candidato: BFS longe, direto e lento perto (nao empurrar alvo)
  const distAlvo=Math.hypot(cand.p[0]-s.agent[0],cand.p[1]-s.agent[1]);
  if(distAlvo<8)return{move:[0,0],aim:aimBox,fase:'pose_ok'};
  const los=(()=>{for(let t=0.1;t<1;t+=0.1){
    const p=[s.agent[0]+(cand.p[0]-s.agent[0])*t,
             s.agent[1]+(cand.p[1]-s.agent[1])*t];
    if(clearance(this.group,s,p)<22)return false;}return true;})();
  if(distAlvo>30&&!los){if(!this.path2||this.replan2--<=0){this.replan2=30;
     const r=bfs(this.group,s,[{0:cand.p[0],1:cand.p[1],p:cand.p,lat:0}]);
     this.path2=r?r.path:null;}
   if(this.path2){const save=this.path;this.path=this.path2;
    const c=this.seguir(s,cand.p);this.path2=this.path;this.path=save;
    return{move:c.move,aim:aimBox,fase:'alinhar_rota'};}}
  const d=[cand.p[0]-s.agent[0],cand.p[1]-s.agent[1]];
  const mv=norm(d),mag=Math.min(0.6,distAlvo/70);
  return{move:[mv[0]*mag,mv[1]*mag],aim:aimBox,fase:'alinhar_fino'};}}
module.exports={BotEtapa2,poseInfo,candidatoPose,clearance};
