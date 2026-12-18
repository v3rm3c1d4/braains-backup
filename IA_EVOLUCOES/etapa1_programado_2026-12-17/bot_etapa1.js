'use strict';
// BOT PROGRAMADO ETAPA 1 do zero (sem ML, sem controlador antigo):
// A* em grade 32px ate pose pre-contato atras do movel alinhado ao vao.
// Obstaculos: paredes JSON + moveis da sala (alvo inflado). Replaneja 2Hz.
const{ROOMS}=require('./engine.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
function astar(group,start,goal,boxPos,boxSize){
 const room=ROOMS[group],rb=room.rb,cell=16;
 const W=Math.ceil((rb.x1-rb.x0)/cell),H=Math.ceil((rb.y1-rb.y0)/cell);
 const blocked=new Uint8Array(W*H),soft=new Float32Array(W*H);
 const mark=(cx,cy,hw,hh,custo)=>{const x0=Math.max(0,Math.floor((cx-hw-rb.x0)/cell)),
   x1=Math.min(W-1,Math.floor((cx+hw-rb.x0)/cell)),
   y0=Math.max(0,Math.floor((cy-hh-rb.y0)/cell)),
   y1=Math.min(H-1,Math.floor((cy+hh-rb.y0)/cell));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
   if(custo)soft[y*W+x]+=custo;else blocked[y*W+x]=1;};
 for(const[cx,cy]of room.walls)mark(cx,cy,32+6,32+6);
 for(const b of room.boxes){const alvo=Math.hypot(b.x-boxPos[0],b.y-boxPos[1])<90;
  mark(alvo?boxPos[0]:b.x,alvo?boxPos[1]:b.y,(alvo?boxSize[0]:b.w)/2+14,(alvo?boxSize[1]:b.h)/2+14,alvo?40:6);}
 const idx=p=>[Math.max(0,Math.min(W-1,Math.floor((p[0]-rb.x0)/cell))),
               Math.max(0,Math.min(H-1,Math.floor((p[1]-rb.y0)/cell)))];
 const s=idx(start),g=idx(goal);
 blocked[s[1]*W+s[0]]=0; // spawn pode estar em celula inflada
 // goal pode cair em inflacao do alvo: libera vizinhanca 1 celula
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const x=g[0]+dx,y=g[1]+dy;if(x>=0&&y>=0&&x<W&&y<H)blocked[y*W+x]=0;}
 const open=[[0,s[0],s[1]]],came=new Map(),gs=new Map([[s[1]*W+s[0],0]]);
 const h=(x,y)=>Math.hypot(x-g[0],y-g[1]);
 let found=null,guard=0;
 while(open.length&&guard++<60000){let bi=0;
  for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;
  const[,x,y]=open.splice(bi,1)[0];
  if(x===g[0]&&y===g[1]){found=[x,y];break;}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||blocked[ny*W+nx])continue;
   const ng=gs.get(y*W+x)+Math.hypot(dx,dy)+soft[ny*W+nx],k=ny*W+nx;
   if(ng<(gs.get(k)??1e18)){gs.set(k,ng);came.set(k,[x,y]);
    open.push([ng+h(nx,ny),nx,ny]);}}}
 if(!found)return null;
 const path=[];let cur=found;
 while(cur){path.push([rb.x0+(cur[0]+.5)*cell,rb.y0+(cur[1]+.5)*cell]);
  cur=came.get(cur[1]*W+cur[0]);}
 path.reverse();path.push(goal);return path;}
function poseAlvo(s){const u=norm([s.door[0]-s.box[0],s.door[1]-s.box[1]]);
 const sup=Math.abs(u[0])*s.boxSize[0]/2+Math.abs(u[1])*s.boxSize[1]/2;
 return{u,sup,pose:[s.box[0]-u[0]*(sup+54),s.box[1]-u[1]*(sup+54)]};}
function poseValida(s){const{u,sup,pose}=poseAlvo(s);
 const rel=[s.agent[0]-s.box[0],s.agent[1]-s.box[1]];
 const atras=-rel[0]*u[0]-rel[1]*u[1],lat=Math.abs(rel[0]*-u[1]+rel[1]*u[0]);
 const distPose=Math.hypot(s.agent[0]-pose[0],s.agent[1]-pose[1]);
 const surf=Math.hypot(...rel)-(Math.hypot(...s.boxSize)/2+20);
 return{valida:atras>sup*0.4&&lat<=26&&distPose<=30,atras:+atras.toFixed(1),
  lat:+lat.toFixed(1),distPose:+distPose.toFixed(1),contato:surf<=18};}
class BotEtapa1{constructor(group){this.group=group;this.path=null;this.replan=0;this.hist=[];this.escape=0;this.escDir=[1,0];}
 cmd(s){const{pose}=poseAlvo(s);
  if(poseValida(s).valida)return{move:[0,0],aim:[s.box[0]-s.agent[0],s.box[1]-s.agent[1]],fase:'pose'};
  if(!this.path||this.replan--<=0){this.path=astar(this.group,s.agent,pose,s.box,s.boxSize);
   this.replan=20;}
  // anti-travamento: mexeu <6px em 1s -> desvia perpendicular 0,7s
  this.hist.push(s.agent);if(this.hist.length>60)this.hist.shift();
  if(this.escape>0){this.escape--;
   return{move:this.escDir,aim:this.escDir,fase:'escape'};}
  if(this.hist.length===60&&Math.hypot(s.agent[0]-this.hist[0][0],
    s.agent[1]-this.hist[0][1])<6){const d0=norm([pose[0]-s.agent[0],pose[1]-s.agent[1]]);
   const lado=(this.escFlip=!this.escFlip)?1:-1;
   this.escDir=[-d0[1]*lado,d0[0]*lado];this.escape=42;this.hist=[];
   return{move:this.escDir,aim:this.escDir,fase:'escape'};}
  let alvo=pose;
  const distPose=Math.hypot(pose[0]-s.agent[0],pose[1]-s.agent[1]);
  if(this.path&&distPose>90){while(this.path.length>1&&
    Math.hypot(this.path[0][0]-s.agent[0],this.path[0][1]-s.agent[1])<18)this.path.shift();
   alvo=this.path[0];}
  const d=[alvo[0]-s.agent[0],alvo[1]-s.agent[1]],dist=Math.hypot(...d);
  const mv=norm(d),mag=Math.min(1,dist/60);
  return{move:[mv[0]*mag,mv[1]*mag],aim:mv,fase:this.path?'astar':'direto'};}}
module.exports={BotEtapa1,poseAlvo,poseValida,astar};
