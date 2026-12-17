'use strict';
// Pool persistente: N mundos simultaneos, 1 individuo por mundo/quarto.
// Cada job carrega os pesos do proprio individuo (job.weights) — estado
// fisico independente, sem comunicacao entre salas.
const path=require('path');const{Worker}=require('worker_threads');
class Pool{
 constructor(n,workerFile,cacheWeights=true){this.n=n;this.cacheWeights=cacheWeights;this.workerFile=workerFile||path.join(__dirname,'worker.js');
  this.workers=Array.from({length:n},()=>new Worker(this.workerFile));this.sent=new Map(this.workers.map(w=>[w,new Set()]));}
 async run(jobs){
  const results=new Array(jobs.length);let next=0,done=0;const t0=Date.now();
  await new Promise((resolve,reject)=>{
   const handlers=new Map();
   const send=(wk,j)=>{const key=j.individuo+'|'+j.group;const set=this.sent.get(wk);
     if(this.cacheWeights&&j.weights&&set.has(key)){const{weights,...rest}=j;wk.postMessage(rest);}
     else{if(j.weights)set.add(key);wk.postMessage(j);}};
   for(const wk of this.workers){
    const h=r=>{results[r.id]=r;done++;
     if(next<jobs.length)send(wk,jobs[next++]);
     else if(done>=jobs.length){for(const[w2,hh]of handlers)w2.removeListener('message',hh);resolve();}};
    handlers.set(wk,h);wk.on('message',h);wk.once('error',reject);
    if(next<jobs.length)send(wk,jobs[next++]);}
   if(!jobs.length)resolve();});
  return{results,seconds:(Date.now()-t0)/1000};}
 async close(){await Promise.all(this.workers.map(w=>w.terminate()));}}
function summarize(rs){const per=[0,0,0,0,0],tot=[0,0,0,0,0];let ok=0,min=0,erros=0;
 for(const r of rs){tot[r.group]++;if(r.ok){per[r.group]++;ok++;}if(r.error)erros++;min+=r.minCentro||999;}
 return{porGrupo:per,totais:tot,ok,total:rs.length,erros,minCentroMedio:Math.round(min/Math.max(1,rs.length))};}
module.exports={Pool,summarize};
