'use strict';const fs=require('fs'),crypto=require('crypto');
const bc=require('./v39_bc.js');
const data=JSON.parse(fs.readFileSync('/tmp/teach_training.json','utf8'));
const eps=data.episodes;
// split 8 treino +2 holdout por grupo (door+category), ordem id
const groups={};for(const e of eps){const k=e.category==='big'?'big':'door'+e.door;(groups[k]=groups[k]||[]).push(e);}
const trainEps=[],holdEps=[];
for(const k of Object.keys(groups).sort()){const a=groups[k].sort((x,y)=>x.id-y.id);trainEps.push(...a.slice(0,8));holdEps.push(...a.slice(8));}
function dataset(list){const out=[];
 for(const e of list)for(const[p,b,inp,err]of e.frames){
  const aim=inp[4]?[inp[2],inp[3]]:[Math.cos(p[4]),Math.sin(p[4])];
  out.push([bc.feats(p,b,e.door_center,e.box_size),[inp[0],inp[1],aim[0],aim[1]]]);}
 return out;}
const train=dataset(trainEps),hold=dataset(holdEps);
let w=bc.initWeights(781200000);
const sha=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
const ckpts=[{epoca:0,sha:sha(w)}];fs.writeFileSync('v39_ckpt_ep0.json',JSON.stringify(w));
const losses=[];
for(let ep=1;ep<=5;ep++){
 // shuffle deterministico
 let s=781200000+ep;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
 const idx=train.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]];}
 const loss=bc.trainEpoch(w,idx.map(i=>train[i]),0.02);
 losses.push(+loss.toFixed(5));ckpts.push({epoca:ep,loss:+loss.toFixed(5),sha:sha(w)});
 fs.writeFileSync('v39_ckpt_ep'+ep+'.json',JSON.stringify(w));
 console.log('epoca',ep,'loss',loss.toFixed(5));}
// holdout loss (so avaliacao final)
let hl=0;for(const[x,y]of hold){const{o}=bc.forward(w,x);hl+=o.reduce((a,v,i)=>a+(v-y[i])**2,0)/4;}
hl/=hold.length;
const out={trainEps:trainEps.map(e=>e.id),holdEps:holdEps.map(e=>e.id),trainFrames:train.length,holdFrames:hold.length,
 losses,holdLoss:+hl.toFixed(5),ckpts,weightsSha:sha(w)};
fs.writeFileSync('v39_treino_resultado.json',JSON.stringify(out,null,1));
fs.writeFileSync('v39_pesos.json',JSON.stringify(w));
console.log(JSON.stringify(out));
