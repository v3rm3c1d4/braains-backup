'use strict';
// v39 BC imitação Teach Joao: MLP relativo -> move/aim. Fisica Sim v38 intacta dt1/60.
const m=require('./v38_curriculo.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function feats(p,b,door,boxSize){
 const dx=b[0]-p[0],dy=b[1]-p[1],gx=door[0]-b[0],gy=door[1]-b[1];
 const d1=Math.hypot(dx,dy)||1,d2=Math.hypot(gx,gy)||1;
 return [clamp(dx/300,-2,2),clamp(dy/300,-2,2),clamp(gx/300,-2,2),clamp(gy/300,-2,2),
  clamp(p[2]/140,-2,2),clamp(p[3]/140,-2,2),clamp(b[2]/140,-2,2),clamp(b[3]/140,-2,2),
  Math.sin(p[4]),Math.cos(p[4]),Math.sin(b[4]),Math.cos(b[4]),clamp(b[5],-2,2),
  clamp(d1/300,0,2),clamp(d2/300,0,2),(boxSize[0]>80?1:0),
  dx/d1,dy/d1,gx/d2,gy/d2];
}
const IN=20,H=48,OUT=4;
function initWeights(seed){let s=seed>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296*2-1;};
 const mk=(n,k)=>Array.from({length:n},()=>rnd()*Math.sqrt(2/k));
 return{W1:mk(H*IN,IN),b1:new Array(H).fill(0),W2:mk(OUT*H,H),b2:new Array(OUT).fill(0)};}
function forward(w,x){const h=new Array(H);
 for(let i=0;i<H;i++){let s=w.b1[i];for(let j=0;j<IN;j++)s+=w.W1[i*IN+j]*x[j];h[i]=Math.tanh(s);}
 const o=new Array(OUT);for(let i=0;i<OUT;i++){let s=w.b2[i];for(let j=0;j<H;j++)s+=w.W2[i*H+j]*h[j];o[i]=Math.tanh(s);}
 return{h,o};}
function trainEpoch(w,data,lr){
 let loss=0,n=0;
 for(const[x,y]of data){const{h,o}=forward(w,x);
  const dO=o.map((v,i)=>2*(v-y[i])*(1-v*v)/OUT);
  loss+=o.reduce((a,v,i)=>a+(v-y[i])**2,0)/OUT;n++;
  const dH=new Array(H).fill(0);
  for(let i=0;i<OUT;i++){w.b2[i]-=lr*dO[i];for(let j=0;j<H;j++){dH[j]+=dO[i]*w.W2[i*H+j];w.W2[i*H+j]-=lr*dO[i]*h[j];}}
  for(let j=0;j<H;j++){const g=dH[j]*(1-h[j]*h[j]);w.b1[j]-=lr*g;for(let k=0;k<IN;k++)w.W1[j*IN+k]-=lr*g*x[k];}}
 return loss/Math.max(1,n);}
function runBC(seed,group,weights,trace){
 const st=m.initialState(seed,group%4),door=st.room;
 const inside=st.boxes.filter(b=>door.interiorSet.has(Math.floor(b.x/64)+','+Math.floor(b.y/64)));
 let chosen=group===4?st.boxes.find(b=>b.id===149):
   inside.sort((a,b)=>Math.hypot(a.x-door.x,a.y-door.y)-Math.hypot(b.x-door.x,b.y-door.y))[0];
 if(!chosen)return{ok:false,t:0,centro:null,door:door.tile,chosenId:-1};
 st.chosenId=chosen.id;const sim=new m.Sim(st);
 let face=0,cmd={vx:0,vy:0,face:0};
 for(let s=0;s<118*60;s++){
  if(s%3===0){const p=[st.agent.x,st.agent.y,st.agent.vx||0,st.agent.vy||0,face,0];
   const b=[chosen.x,chosen.y,chosen.vx||0,chosen.vy||0,chosen.angle||0,chosen.angVel||0];
   const{o}=forward(weights,feats(p,b,[door.x,door.y],[chosen.w,chosen.h]));
   const mm=Math.hypot(o[0],o[1]),sp=Math.min(1,mm)**1.5*140;
   const vx=mm>0.05?o[0]/mm*sp:0,vy=mm>0.05?o[1]/mm*sp:0;
   if(Math.hypot(o[2],o[3])>0.15)face=Math.atan2(o[3],o[2]);
   cmd={vx,vy,face};}
  sim.step(cmd);
  if(trace&&s%15===0)trace.push({t:+(s/60).toFixed(2),agent:[Math.round(st.agent.x),Math.round(st.agent.y)],face:+face.toFixed(3),
    chosen:chosen.id,door:[door.x,door.y],boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y),+((b.angle||0)).toFixed(3),b.w,b.h])});
  if(s%30===0&&s>0){const r=m.sealed(st);const centro=Math.hypot(chosen.x-door.x,chosen.y-door.y);
   if(r.sealed&&r.agentInside&&centro<=22)return{ok:true,t:+(s/60).toFixed(1),centro:Math.round(centro),door:door.tile,chosenId:chosen.id,trace};}
 }
 const centro=Math.hypot(chosen.x-door.x,chosen.y-door.y);
 return{ok:false,t:118,centro:Math.round(centro),door:door.tile,chosenId:chosen.id,trace};
}
module.exports={feats,initWeights,forward,trainEpoch,runBC,IN,H,OUT};
