'use strict';
// ET78 RECUAR+REEMPURRAR CAMA TORTA (consenso 17:30-18:26 gate n100 seeds
// novas pareado cama>=80 e >=base+8 segura>=cama-2 disp<=5 falso0/fuga0
// morte ganho<+4; ordem Joao 18:33 rodar JA sem esperar mesa/red).
// base OFF x ext78 ON, n100 seeds novas 107780000+i, tangRef segura4
// forca520, 2 mundos, fisica JSON intacta.
const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const{SLOTS}=require('./plano51');
const{episodio}=require('./sim');
const CH=JSON.parse(fs.readFileSync(path.join(__dirname,'base_etapa27.json'))).melhor.params;
const BASEP={...CH,ext28:0,ext29:0,ext30:0,ext35:0,ext38:0,ext39:1,clutterClear:0,clutterAvoid:14,ext51Layer:0,ext51Order:0,ext51Maintain:0};
async function runJobs(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker.js')));const out=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};w.on('message',m=>{out.push(m);next();});next();})));
 await Promise.all(ws.map(w=>w.terminate()));return{out,seg:(Date.now()-t0)/1000};}
const BRACOS=[['ext78',{ext78:1}],['ext80a',{ext78:1,ext65BraceTx:100,ext65BraceOff:35}],['ext80b',{ext78:1,ext78AngOk:0.05}]];
function job(grupo,seed,extra){return{seed,nBots:4,grupo,maxT:180,trace:false,
 opts:{size:[180,240],barricade:true,shelter51:true,slots51:[SLOTS[0],SLOTS[1],SLOTS[4]],clutterSizes:[[128,56],[128,56]]},
 params:{...BASEP,ext67Tang:1,ext49AssaultForce:520,ext58Brace:4,...extra}};}
(async()=>{
 const N=100,SEED0=107800000;
 const jobs=[];
 for(const[g,ex]of BRACOS)for(let i=0;i<N;i++)jobs.push(job(g,SEED0+i,ex));
 jobs.forEach((j,i)=>j.pi=i);
 const r=await runJobs(jobs);
 const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?+(s[Math.floor(s.length/2)]).toFixed(1):null;};
 const dPre=(x,k)=>{const b=x.barricada.preBoxes[k];return Math.hypot(b.x-b.slot.x,b.y-b.slot.y);};
 const resumo={};
 for(const[g]of BRACOS){const a=r.out.filter(x=>x.grupo===g);
  const apoioOk=x=>dPre(x,1)<=50&&dPre(x,2)<=50;
  const segura=x=>x.barricada.camaOkPre&&x.barricada.assaultDisp<=30;
  resumo[g]={n:a.length,camaOkPre:a.filter(x=>x.barricada.camaOkPre).length,
   ambosOk:a.filter(x=>x.barricada.camaOkPre&&apoioOk(x)).length,
   segura:a.filter(segura).length,
   dispMedOk:med(a.filter(x=>x.barricada.camaOkPre).map(x=>x.barricada.assaultDisp)),
   dispMedTodos:med(a.map(x=>x.barricada.assaultDisp)),
   tMed:med(a.map(x=>x.t)),falso:a.filter(x=>x.falso).length,
   disparos:a.reduce((s,x)=>s+(x.ext78Stats?x.ext78Stats.disparos:0),0),
   epsDisparo:a.filter(x=>x.ext78Stats&&x.ext78Stats.disparos>0).length,
   endireitou:a.reduce((s,x)=>s+(x.ext78Stats?x.ext78Stats.endireitou:0),0)};}
 const ganho=resumo.ext80a.camaOkPre-resumo.ext78.camaOkPre;
 const gate={cama80:resumo.ext80a.camaOkPre>=80,baseMais8:ganho>=8,
  segura:resumo.ext80a.segura>=resumo.ext80a.camaOkPre-2,
  disp:resumo.ext80a.dispMedOk<=5,falso:resumo.ext80a.falso===0,
  morte:ganho<4};
 gate.passou=gate.cama80&&gate.baseMais8&&gate.segura&&gate.disp&&gate.falso;
 const out={resumo,ganho,gate,seed0:SEED0,eps:jobs.length,seg:+r.seg.toFixed(1),
  epsMin:Math.round(jobs.length/r.seg*60),mundos:2,
  porSeed:r.out.map(x=>({grupo:x.grupo,seed:x.seed,camaOkPre:x.barricada.camaOkPre,
   ambosOk:x.barricada.camaOkPre&&dPre(x,1)<=50&&dPre(x,2)<=50,
   disp:x.barricada.assaultDisp,ext78:x.ext78Stats,
   camaPre:{x:Math.round(x.barricada.preBoxes[0].x),y:Math.round(x.barricada.preBoxes[0].y),
    angDeg:Math.round(x.barricada.preBoxes[0].angle*180/Math.PI)}}))};
 console.log(JSON.stringify({resumo,ganho,gate,eps:out.eps,epsMin:out.epsMin},null,1));
 fs.writeFileSync(path.join(__dirname,'resultado_ab80.json'),JSON.stringify(out,null,1));
 // trace p/ video: seed ext78 com disparo e camaOk (preferir base falhou)
 const baseMap=new Map(out.porSeed.filter(x=>x.grupo==='ext78').map(x=>[x.seed,x]));
 const cand=out.porSeed.filter(x=>x.grupo==='ext80a'&&x.ext78.disparos>0&&x.camaOkPre)
   .sort((a,b)=>(baseMap.get(a.seed).camaOkPre?1:0)-(baseMap.get(b.seed).camaOkPre?1:0))[0]
   ||out.porSeed.filter(x=>x.grupo==='ext80a'&&x.ext78.disparos>0)[0]
   ||out.porSeed.find(x=>x.grupo==='ext80a');
 if(cand){const j=job('ext80a',cand.seed,{ext78:1,ext65BraceTx:100,ext65BraceOff:35});
  const tr=episodio(j.seed,j.params,j.nBots,j.maxT,true,j.opts);
  fs.writeFileSync(path.join(__dirname,'trace_video80.json'),
   JSON.stringify({seed:cand.seed,camaOkPre:tr.barricada.camaOkPre,
    ext78:tr.ext78Stats,trace:tr.trace},null,0));
  console.log('trace seed',cand.seed,'camaOk',tr.barricada.camaOkPre,'ext78',JSON.stringify(tr.ext78Stats),'frames',tr.trace.length);}
})();
