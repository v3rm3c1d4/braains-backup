'use strict';
const fs=require('fs'),path=require('path');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GROUPS=[
 {key:'porta1_8_21',door:[544,1376],axis:[1,0],player0:[283.751,1695.564],face0:-1.049,box0:[383.333,1336],boxSize:[58,58]},
 {key:'porta2_23_14',door:[1504,928],axis:[0,1],player0:[1632,672],face0:2.034,box0:[1526.788,832.545],boxSize:[56,56]},
 {key:'porta3_29_42',door:[1888,2720],axis:[0,1],player0:[1760,2528],face0:0.983,box0:[1820.45,2656],boxSize:[56,56]},
 {key:'porta4_12_47',door:[800,3040],axis:[-0.762,-0.648],player0:[993.29,3168.013],face0:-2.432,box0:[927.332,3148.001],boxSize:[56,56]},
 {key:'grande_8_21',door:[544,1376],axis:[1,0],player0:[352,1632],face0:-0.927,box0:[352.363,1699.551],boxSize:[128,56]},
];
const groupOfEp=e=>e.category==='big'?4:e.door-1;
const canon=(v,a)=>[v[0]*a[0]+v[1]*a[1],-v[0]*a[1]+v[1]*a[0]];
const uncanon=(v,a)=>[v[0]*a[0]-v[1]*a[1],v[0]*a[1]+v[1]*a[0]];
function feats(p,b,door,boxSize,axis,prev,obstacles){
 const th=Math.atan2(axis[1],axis[0]);
 const pb=canon([b[0]-p[0],b[1]-p[1]],axis),bd=canon([door[0]-b[0],door[1]-b[1]],axis),pd=canon([door[0]-p[0],door[1]-p[1]],axis);
 const pv=canon([p[2],p[3]],axis),bv=canon([b[2],b[3]],axis),pm=canon([prev[0],prev[1]],axis),pa=canon([prev[2],prev[3]],axis);
 const dPB=Math.hypot(b[0]-p[0],b[1]-p[1]),dBD=Math.hypot(door[0]-b[0],door[1]-b[1]),c=v=>clamp(v,-2,2);
 return [c(pb[0]/300),c(pb[1]/300),c(bd[0]/300),c(bd[1]/300),c(pd[0]/300),c(pd[1]/300),c(pv[0]/180),c(pv[1]/180),c(bv[0]/180),c(bv[1]/180),
 Math.sin(p[4]-th),Math.cos(p[4]-th),Math.sin(b[4]-th),Math.cos(b[4]-th),clamp(b[5],-2,2),clamp(dPB/300,0,2),clamp(dBD/300,0,2),
 boxSize[0]/128,boxSize[1]/128,boxSize[0]>80?1:0,clamp((dPB-(Math.hypot(boxSize[0],boxSize[1])/2+33))/100,-2,2),pm[0],pm[1],pa[0],pa[1],
 // extras relativos: alinhamento centro bot-caixa-porta (geometria, sem controlador)
 c((pb[1]*bd[0]-pb[0]*bd[1])/90000), c((pb[0]*bd[0]+pb[1]*bd[1])/90000)];
}
function obstFeats(p,b,axis,obstacles){
 if(!obstacles||!obstacles.length)return[0,0,2,0,0,2];
 let na=null,da=1e18,nb=null,db=1e18;
 for(const o of obstacles){const d1=Math.hypot(o[0]-p[0],o[1]-p[1]);if(d1<da){da=d1;na=o;}
  const d2=Math.hypot(o[0]-b[0],o[1]-b[1]);if(d2<db){db=d2;nb=o;}}
 const ca=canon([na[0]-p[0],na[1]-p[1]],axis),cb=canon([nb[0]-b[0],nb[1]-b[1]],axis);
 const c=v=>clamp(v,-2,2);
 return[c(ca[0]/300),c(ca[1]/300),clamp(da/300,0,2),c(cb[0]/300),c(cb[1]/300),clamp(db/300,0,2)];}
const IN=27,OUT=4,FLIP=[1,3,5,7,9,10,12,22,24,25];
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function initWeights(seed,H){const r=rng(seed),mk=(n,k)=>Array.from({length:n},()=>(r()*2-1)*Math.sqrt(2/k));
 return {arch:[IN,H,H,OUT],W1:mk(H*IN,IN),b1:new Array(H).fill(0),W2:mk(H*H,H),b2:new Array(H).fill(0),W3:mk(OUT*H,H),b3:new Array(OUT).fill(0)};}
function forward(w,x){const H=w.arch[1],h1=new Float64Array(H),h2=new Float64Array(H),o=new Float64Array(OUT);
 for(let i=0;i<H;i++){let s=w.b1[i];for(let j=0;j<IN;j++)s+=w.W1[i*IN+j]*x[j];h1[i]=Math.tanh(s);}
 for(let i=0;i<H;i++){let s=w.b2[i];for(let j=0;j<H;j++)s+=w.W2[i*H+j]*h1[j];h2[i]=Math.tanh(s);}
 for(let i=0;i<OUT;i++){let s=w.b3[i];for(let j=0;j<H;j++)s+=w.W3[i*H+j]*h2[j];o[i]=Math.tanh(s);}
 return{h1,h2,o};}
function train(w,data,epochs,seed,lr0,wd){
 const H=w.arch[1],params=['W1','b1','W2','b2','W3','b3'],m={},v={};
 for(const k of params){m[k]=new Float64Array(w[k].length);v[k]=new Float64Array(w[k].length);}
 const rnd=rng(seed),B=256;let step=0;const hist=[];
 for(let ep=0;ep<epochs;ep++){
  const idx=data.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]];}
  const lr=lr0*(0.5*(1+Math.cos(Math.PI*ep/epochs)))+lr0*0.01;let loss=0,nw=0;
  for(let bs=0;bs<idx.length;bs+=B){const batch=idx.slice(bs,bs+B);step++;
   const g={};for(const k of params)g[k]=new Float64Array(w[k].length);
   for(const ii of batch){const{x,y,w:sw}=data[ii],{h1,h2,o}=forward(w,x),dO=new Float64Array(OUT);
    for(let i=0;i<OUT;i++){const d=o[i]-y[i];loss+=sw*d*d/OUT;nw+=sw/OUT;dO[i]=sw*2*d*(1-o[i]*o[i])/OUT;}
    const dH2=new Float64Array(H);
    for(let i=0;i<OUT;i++){g.b3[i]+=dO[i];for(let j=0;j<H;j++){dH2[j]+=dO[i]*w.W3[i*H+j];g.W3[i*H+j]+=dO[i]*h2[j];}}
    const dH1=new Float64Array(H);
    for(let i=0;i<H;i++){const d=dH2[i]*(1-h2[i]*h2[i]);g.b2[i]+=d;for(let j=0;j<H;j++){dH1[j]+=d*w.W2[i*H+j];g.W2[i*H+j]+=d*h1[j];}}
    for(let i=0;i<H;i++){const d=dH1[i]*(1-h1[i]*h1[i]);g.b1[i]+=d;for(let j=0;j<IN;j++)g.W1[i*IN+j]+=d*x[j];}}
   const bc1=1-Math.pow(.9,step),bc2=1-Math.pow(.999,step);
   for(const k of params)for(let i=0;i<w[k].length;i++){const grad=g[k][i]/batch.length+(wd||1e-5)*w[k][i];
    m[k][i]=.9*m[k][i]+.1*grad;v[k][i]=.999*v[k][i]+.001*grad*grad;
    w[k][i]-=lr*(m[k][i]/bc1)/(Math.sqrt(v[k][i]/bc2)+1e-8);}}
  if(ep%100===0||ep===epochs-1)hist.push({epoca:ep+1,loss:+(loss/Math.max(1,nw)).toFixed(5)});}
 return hist;}
function evalLoss(w,data){let l=0,n=0;for(const d of data){const{o}=forward(w,d.x);for(let i=0;i<OUT;i++){l+=d.w*(o[i]-d.y[i])**2/OUT;n+=d.w/OUT;}}return l/Math.max(1,n);}
// mapa original: so paredes/moveis da sala (bbox), nada conectado
const ROOT=path.join(__dirname,'..','..');
const mapData=JSON.parse(fs.readFileSync(path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'),'utf8')).data;
const MW=mapData.map.width,MH=mapData.map.height,T=64;
const wallsData=mapData.map.layers.find(l=>l.name==='walls').data;
const debrisOrig=mapData.map.layers.find(l=>l.name==='debris').objects;
function roomBox(g){const xs=[g.door[0],g.player0[0],g.box0[0]],ys=[g.door[1],g.player0[1],g.box0[1]];
 return{x0:Math.min(...xs)-384,x1:Math.max(...xs)+384,y0:Math.min(...ys)-384,y1:Math.max(...ys)+384};}
module.exports={clamp,GROUPS,groupOfEp,canon,uncanon,feats,FLIP,IN,OUT,rng,initWeights,forward,train,evalLoss,MW,MH,T,wallsData,debrisOrig,roomBox};
