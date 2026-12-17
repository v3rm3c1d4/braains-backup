'use strict';
// v42 ZERO HUMANO: modelo novo, pesos aleatorios, treinado SO nas 50 demonstracoes Teach do Joao.
// Nenhum controlador/peso/servo antigo e usado. Fisica/mapa = Sim Box2D original (infraestrutura).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GROUPS=[
 {key:'porta1_8_21',door:[544,1376],axis:[1,0],player0:[283.751,1695.564],face0:-1.049,box0:[383.333,1336],boxSize:[58,58],roomIdx:0},
 {key:'porta2_23_14',door:[1504,928],axis:[0,1],player0:[1632,672],face0:2.034,box0:[1526.788,832.545],boxSize:[56,56],roomIdx:1},
 {key:'porta3_29_42',door:[1888,2720],axis:[0,1],player0:[1760,2528],face0:0.983,box0:[1820.45,2656],boxSize:[56,56],roomIdx:2},
 {key:'porta4_12_47',door:[800,3040],axis:[-0.762,-0.648],player0:[993.29,3168.013],face0:-2.432,box0:[927.332,3148.001],boxSize:[56,56],roomIdx:-1},
 {key:'grande_8_21',door:[544,1376],axis:[1,0],player0:[352,1632],face0:-0.927,box0:[352.363,1699.551],boxSize:[128,56],roomIdx:0},
];
function groupOfEp(e){return e.category==='big'?4:e.door-1;}
function canon(v,axis){return [v[0]*axis[0]+v[1]*axis[1], -v[0]*axis[1]+v[1]*axis[0]];}
function uncanon(v,axis){return [v[0]*axis[0]-v[1]*axis[1], v[0]*axis[1]+v[1]*axis[0]];}
// p=[x,y,vx,vy,face,angVel] b=[x,y,vx,vy,angle,angVel] prev=[moveX,moveY,aimX,aimY] mundo
function feats(p,b,door,boxSize,axis,prev){
 const theta=Math.atan2(axis[1],axis[0]);
 const pb=canon([b[0]-p[0],b[1]-p[1]],axis),bd=canon([door[0]-b[0],door[1]-b[1]],axis),pd=canon([door[0]-p[0],door[1]-p[1]],axis);
 const pv=canon([p[2],p[3]],axis),bv=canon([b[2],b[3]],axis);
 const pm=canon([prev[0],prev[1]],axis),pa=canon([prev[2],prev[3]],axis);
 const dPB=Math.hypot(b[0]-p[0],b[1]-p[1]),dBD=Math.hypot(door[0]-b[0],door[1]-b[1]);
 const c=v=>clamp(v,-2,2);
 return [c(pb[0]/300),c(pb[1]/300),c(bd[0]/300),c(bd[1]/300),c(pd[0]/300),c(pd[1]/300),
  c(pv[0]/180),c(pv[1]/180),c(bv[0]/180),c(bv[1]/180),
  Math.sin(p[4]-theta),Math.cos(p[4]-theta),Math.sin(b[4]-theta),Math.cos(b[4]-theta),clamp(b[5],-2,2),
  clamp(dPB/300,0,2),clamp(dBD/300,0,2),clamp(dBD/300,0,2),
  boxSize[0]/128,boxSize[1]/128,boxSize[0]>80?1:0,
  clamp((dPB-(Math.hypot(boxSize[0],boxSize[1])/2+33))/100,-2,2),
  pm[0],pm[1],pa[0],pa[1]];
}
const IN=26,H=96,OUT=4;
// indices de features com sinal y canonico (espelho)
const FLIP=[1,3,5,7,9,10,12,23,25];
function initWeights(seed){let s=seed>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296*2-1;};
 const mk=(n,k)=>Array.from({length:n},()=>rnd()*Math.sqrt(2/k));
 return {arch:[IN,H,H,OUT],W1:mk(H*IN,IN),b1:new Array(H).fill(0),W2:mk(H*H,H),b2:new Array(H).fill(0),W3:mk(OUT*H,H),b3:new Array(OUT).fill(0)};}
function forward(w,x){
 const h1=new Float64Array(H),h2=new Float64Array(H),o=new Float64Array(OUT);
 for(let i=0;i<H;i++){let s=w.b1[i];for(let j=0;j<IN;j++)s+=w.W1[i*IN+j]*x[j];h1[i]=Math.tanh(s);}
 for(let i=0;i<H;i++){let s=w.b2[i];for(let j=0;j<H;j++)s+=w.W2[i*H+j]*h1[j];h2[i]=Math.tanh(s);}
 for(let i=0;i<OUT;i++){let s=w.b3[i];for(let j=0;j<H;j++)s+=w.W3[i*H+j]*h2[j];o[i]=Math.tanh(s);}
 return {h1,h2,o};
}
// Adam minibatch, data=[{x,y,w}]
function train(w,data,epochs,seed,lr0){
 const params=['W1','b1','W2','b2','W3','b3'];
 const m={},v={};for(const k of params){m[k]=new Float64Array(w[k].length);v[k]=new Float64Array(w[k].length);}
 let s=seed>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
 const B=128;let step=0;const hist=[];
 for(let ep=0;ep<epochs;ep++){
  const idx=data.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]];}
  const lr=lr0*(0.5*(1+Math.cos(Math.PI*ep/epochs)))+lr0*0.02;
  let loss=0,nw=0;
  for(let bs=0;bs<idx.length;bs+=B){
   const batch=idx.slice(bs,bs+B);step++;
   const g={};for(const k of params)g[k]=new Float64Array(w[k].length);
   for(const ii of batch){const {x,y,w:sw}=data[ii];const {h1,h2,o}=forward(w,x);
    const dO=new Float64Array(OUT);
    for(let i=0;i<OUT;i++){const d=o[i]-y[i];loss+=sw*d*d/OUT;nw+=sw/OUT;dO[i]=sw*2*d*(1-o[i]*o[i])/OUT;}
    const dH2=new Float64Array(H);
    for(let i=0;i<OUT;i++){g.b3[i]+=dO[i];for(let j=0;j<H;j++){dH2[j]+=dO[i]*w.W3[i*H+j];g.W3[i*H+j]+=dO[i]*h2[j];}}
    const dH1=new Float64Array(H);
    for(let i=0;i<H;i++){const d=dH2[i]*(1-h2[i]*h2[i]);g.b2[i]+=d;for(let j=0;j<H;j++){dH1[j]+=d*w.W2[i*H+j];g.W2[i*H+j]+=d*h1[j];}}
    for(let i=0;i<H;i++){const d=dH1[i]*(1-h1[i]*h1[i]);g.b1[i]+=d;for(let j=0;j<IN;j++)g.W1[i*IN+j]+=d*x[j];}
   }
   const bc1=1-Math.pow(0.9,step),bc2=1-Math.pow(0.999,step);
   for(const k of params)for(let i=0;i<w[k].length;i++){
    let grad=g[k][i]/batch.length+1e-5*w[k][i];
    m[k][i]=0.9*m[k][i]+0.1*grad;v[k][i]=0.999*v[k][i]+0.001*grad*grad;
    w[k][i]-=lr*(m[k][i]/bc1)/(Math.sqrt(v[k][i]/bc2)+1e-8);
   }
  }
  if(ep%50===0||ep===epochs-1)hist.push({epoca:ep+1,loss:+(loss/Math.max(1,nw)).toFixed(5)});
 }
 return hist;
}
function evalLoss(w,data){let l=0,n=0;for(const d of data){const {o}=forward(w,d.x);for(let i=0;i<OUT;i++){l+=d.w*(o[i]-d.y[i])**2/OUT;n+=d.w/OUT;}}return l/Math.max(1,n);}
module.exports={GROUPS,groupOfEp,canon,uncanon,feats,FLIP,IN,H,OUT,initWeights,forward,train,evalLoss,clamp};
