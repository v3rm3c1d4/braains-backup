'use strict';
// BOT PROGRAMADO ETAPA 1B (mesa): setor de empurrao (arco atras do movel,
// Qwen) + desobstrucao deslocando bloqueador max 2 ciclos (ChatGPT/Gemini).
// Sem ML, sem forca artificial/teleporte, fisica canonica intacta.
// A* grade 16px, paredes+moveis obstaculo DURO inflado raio agente.
const{ROOMS}=require('../etapa1_programado/engine.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
const supDir=(size,d)=>Math.abs(d[0])*size[0]/2+Math.abs(d[1])*size[1]/2;
function setorInfo(s){const u=norm([s.door[0]-s.box[0],s.door[1]-s.box[1]]);
 const rel=[s.agent[0]-s.box[0],s.agent[1]-s.box[1]];
 const atras=-(rel[0]*u[0]+rel[1]*u[1]),lat=rel[0]*-u[1]+rel[1]*u[0];
 const sup=supDir(s.boxSize,u);
 const distPose=Math.hypot(s.agent[0]-(s.box[0]-u[0]*(sup+54)),
   s.agent[1]-(s.box[1]-u[1]*(sup+54)));
 const surf=Math.hypot(...rel)-(Math.hypot(...s.boxSize)/2+20);
 return{u,sup,atras,lat,distPose,
  setor:atras>=sup+12&&atras<=sup+78&&Math.abs(lat)<=58,
  poseEstrita:atras>sup*0.4&&Math.abs(lat)<=26&&distPose<=30,
  contato:surf<=18};}
// candidatos do arco atras: angulos -75..75 passo 15, raio sup(dir)+54
function candidatos(s){const{u}=setorInfo(s),out=[];
 for(let a=-75;a<=75;a+=15){const r=a*Math.PI/180,ca=Math.cos(r),sa=Math.sin(r);
  const d=[-u[0]*ca+u[1]*sa,-u[0]*sa-u[1]*ca]; // rotaciona -u
  for(const extra of(s.boxSize[0]>80?[44,64]:[54])){const rad=supDir(s.boxSize,d)+extra;
   out.push({p:[s.box[0]+d[0]*rad,s.box[1]+d[1]*rad],ang:a,
    lat:Math.abs(Math.sin(r))*rad});}}
 return out;}
function grade(group,s,infl){const room=ROOMS[group],rb=room.rb,cell=16;
 const W=Math.ceil((rb.x1-rb.x0)/cell),H=Math.ceil((rb.y1-rb.y0)/cell);
 const blocked=new Uint8Array(W*H);
 const mark=(cx,cy,hw,hh)=>{const x0=Math.max(0,Math.floor((cx-hw-rb.x0)/cell)),
   x1=Math.min(W-1,Math.floor((cx+hw-rb.x0)/cell)),
   y0=Math.max(0,Math.floor((cy-hh-rb.y0)/cell)),
   y1=Math.min(H-1,Math.floor((cy+hh-rb.y0)/cell));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)blocked[y*W+x]=1;};
 for(const[cx,cy]of room.walls)mark(cx,cy,32+infl,32+infl);
 for(const b of s.boxes){const ca=Math.abs(Math.cos(b[3])),sa=Math.abs(Math.sin(b[3]));
  mark(b[1],b[2],(b[4]*ca+b[5]*sa)/2+infl,(b[4]*sa+b[5]*ca)/2+infl);}
 return{rb,cell,W,H,blocked};}
function bfs(group,s,goals){ // goals: [[x,y],...] retorna melhor caminho
 for(const infl of[18,12,6]){const{rb,cell,W,H,blocked}=grade(group,s,infl);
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
  let best=null;
  goals.forEach((g,gi)=>{const[ gx,gy]=idx(g);
   // celula do goal pode estar inflada: procura vizinhanca 2
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
    const x=gx+dx,y=gy+dy;if(x<0||y<0||x>=W||y>=H)continue;
    const d=dist[y*W+x];if(d>=1e17)continue;
    const score=d*cell+(g.lat||0)*1.5;
    if(!best||score<best.score)best={score,goal:g,cell:[x,y]};}});
  if(best){const path=[];let k=best.cell[1]*W+best.cell[0];
   while(k>=0){path.push([rb.x0+(k%W+.5)*cell,rb.y0+(Math.floor(k/W)+.5)*cell]);
    k=came[k];}
   path.reverse();path.push(best.goal.p||best.goal);
   return{path,goal:best.goal,infl};}
 }
 return null;}
class BotEtapa1B{constructor(group){this.group=group;this.path=null;
  this.replan=0;this.hist=[];this.fase='setor';this.ciclos=0;
  this.bloq=null;this.pushDir=null;this.pushIni=null;this.pushT=0;
  this.semRota=0;this.travou=0;this.escape=0;this.escDir=[1,0];this.escFlip=false;}
 seguir(s,alvoFinal){let alvo=alvoFinal;
  if(this.path&&Math.hypot(alvoFinal[0]-s.agent[0],alvoFinal[1]-s.agent[1])>70){
   while(this.path.length>1&&Math.hypot(this.path[0][0]-s.agent[0],
     this.path[0][1]-s.agent[1])<20)this.path.shift();
   alvo=this.path[0];}
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d);
  const mv=norm(d),mag=Math.min(1,dist/50);
  return{move:[mv[0]*mag,mv[1]*mag],aim:mv};}
 escolherBloqueador(s){const info=setorInfo(s);
  const ideal=[s.box[0]-info.u[0]*(info.sup+54),s.box[1]-info.u[1]*(info.sup+54)];
  let best=null;
  for(const b of s.boxes){if(Math.hypot(b[1]-s.box[0],b[2]-s.box[1])<40)continue;
   const dIdeal=Math.hypot(b[1]-ideal[0],b[2]-ideal[1]);
   const dAg=Math.hypot(b[1]-s.agent[0],b[2]-s.agent[1]);
   const score=dIdeal+dAg*0.3;
   if(dIdeal<300&&(!best||score<best.score))best={b,score,ideal};}
  return best;}
 cmd(s){const info=setorInfo(s);
  const aimBox=[s.box[0]-s.agent[0],s.box[1]-s.agent[1]];
  if(info.setor&&this.fase==='setor')
   return{move:[0,0],aim:aimBox,fase:'setor_ok'};
  // anti-travamento
  this.hist.push(s.agent);if(this.hist.length>60)this.hist.shift();
  const travado=this.hist.length===60&&Math.hypot(
    s.agent[0]-this.hist[0][0],s.agent[1]-this.hist[0][1])<6;
  if(this.escape>0){this.escape--;
   return{move:this.escDir,aim:this.escDir,fase:'escape'};}
  if(travado&&this.fase==='setor'){this.hist=[];this.travou++;
   if(this.travou>=3&&this.ciclos<2){this.iniciarDesobstrucao(s);}
   else{const d0=norm(aimBox);const lado=(this.escFlip=!this.escFlip)?1:-1;
    this.escDir=[-d0[1]*lado,d0[0]*lado];this.escape=36;this.path=null;
    return{move:this.escDir,aim:this.escDir,fase:'escape'};}}
  if(this.fase==='desobstruir')return this.cmdDesobstruir(s);
  // fase setor: replaneja 2Hz p/ melhor candidato do arco
  if(!this.path||this.replan--<=0){this.replan=30;
   const cands=candidatos(s).map(c=>({...c,p:c.p}));
   const r=bfs(this.group,s,cands.map(c=>({0:c.p[0],1:c.p[1],p:c.p,lat:c.lat})));
   if(r){this.path=r.path;this.alvo=r.goal.p;this.semRota=0;}
   else{this.path=null;this.semRota++;
    if(this.ciclos<2)this.iniciarDesobstrucao(s);
    else this.alvo=candidatos(s)[5].p;}}
  if(this.fase==='desobstruir')return this.cmdDesobstruir(s);
  const c=this.seguir(s,this.alvo||candidatos(s)[5].p);
  return{...c,fase:'setor'};}
 iniciarDesobstrucao(s){const esc=this.escolherBloqueador(s);
  if(!esc){this.fase='setor';return;}
  const b=esc.b;
  // direcao de deslocamento: afastar da pose ideal, 8 direcoes testadas
  let melhor=null;
  for(let k=0;k<8;k++){const a=k*Math.PI/4,d=[Math.cos(a),Math.sin(a)];
   const destino=[b[1]+d[0]*90,b[2]+d[1]*90];
   const ganho=Math.hypot(destino[0]-esc.ideal[0],destino[1]-esc.ideal[1])
     -Math.hypot(b[1]-esc.ideal[0],b[2]-esc.ideal[1]);
   if(ganho<30)continue;
   const sup=supDir([b[4],b[5]],d);
   const pose=[b[1]-d[0]*(sup+50),b[2]-d[1]*(sup+50)];
   const r=bfs(this.group,s,[{0:pose[0],1:pose[1],p:pose,lat:0}]);
   if(r&&(!melhor||ganho>melhor.ganho))
    melhor={d,pose,ganho,path:r.path};}
  if(!melhor){this.fase='setor';this.ciclos=2;return;}
  this.bloqId=b[0];this.pushDir=melhor.d;this.pushPose=melhor.pose;
  this.path=melhor.path;this.pushIni=[b[1],b[2]];this.pushT=0;
  this.fase='desobstruir';this.empurrando=false;}
 cmdDesobstruir(s){const b=s.boxes.find(x=>x[0]===this.bloqId);
  if(!b){this.fase='setor';this.path=null;return{move:[0,0],aim:[1,0],fase:'setor'};}
  const desloc=Math.hypot(b[1]-this.pushIni[0],b[2]-this.pushIni[1]);
  if(desloc>=70||this.pushT>60*6){this.ciclos++;this.fase='setor';
   this.path=null;this.replan=0;this.travou=0;this.hist=[];
   return{move:[0,0],aim:[s.box[0]-s.agent[0],s.box[1]-s.agent[1]],
    fase:'desobstruiu'};}
  this.pushT++;
  if(!this.empurrando){
   const dPose=Math.hypot(this.pushPose[0]-s.agent[0],this.pushPose[1]-s.agent[1]);
   if(dPose<26){this.empurrando=true;}
   else{if(this.pushT%30===0){const r=bfs(this.group,s,
      [{0:this.pushPose[0],1:this.pushPose[1],p:this.pushPose,lat:0}]);
     if(r)this.path=r.path;}
    const c=this.seguir(s,this.pushPose);
    return{...c,fase:'desobstruir_ir'};}}
  // empurra bloqueador na direcao escolhida (taco/corpo, fisica real)
  return{move:this.pushDir,aim:this.pushDir,fase:'desobstruir_empurra'};}}
module.exports={BotEtapa1B,setorInfo,candidatos,bfs};
