'use strict';
const fs=require('fs'),path=require('path');
const {Worker}=require('worker_threads');
const M=require('./modelo.js');
const weights=JSON.parse(fs.readFileSync(path.join(__dirname,'pesos_zero_humano.json'),'utf8'));
async function runPool(jobs,nWorkers){
 const workers=Array.from({length:nWorkers},()=>new Worker(path.join(__dirname,'worker.js')));
 const results=new Array(jobs.length);let next=0,done=0;const t0=Date.now();
 await new Promise((resolve,reject)=>{
  for(const wk of workers){
   wk.on('message',r=>{results[r.id]=r;done++;
     if(next<jobs.length){const j=jobs[next++];wk.postMessage({...j,weights});}
     else if(done>=jobs.length)resolve();});
   wk.on('error',reject);
   if(next<jobs.length){const j=jobs[next++];wk.postMessage({...j,weights});}
  }
 });
 await Promise.all(workers.map(w=>w.terminate()));
 return {results,seconds:(Date.now()-t0)/1000};
}
function jobsFor(mode,perGroup,seedBase,jitter,traceFirst){
 const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<perGroup;i++)
  jobs.push({id:id++,seed:seedBase+g*10000+i,group:g,mode,jitter,trace:!!(traceFirst&&i===0)});
 return jobs;
}
function summarize(results){
 const per=[0,0,0,0,0],tot=[0,0,0,0,0];let ok=0;
 for(const r of results){tot[r.group]++;if(r.ok){per[r.group]++;ok++;}}
 return {porGrupo:per.map((v,i)=>v+'/'+tot[i]),total:ok+'/'+results.length,ok};
}
(async()=>{
 // benchmark maximo mundos: mesma carga, resultados devem ser identicos
 const benchJobs=jobsFor('teach',10,842100000,20,false);
 const bench=[];
 for(const n of [2,3,4,6,8]){
   const {results,seconds}=await runPool(benchJobs,n);
   const s=summarize(results);
   bench.push({mundos:n,epsPorMin:+(benchJobs.length/seconds*60).toFixed(1),ok:s.ok,total:s.total});
   console.log('BENCH',JSON.stringify(bench[bench.length-1]));
 }
 const best=bench.reduce((a,b)=>b.epsPorMin>a.epsPorMin?b:a);
 console.log('MAXIMO MUNDOS MEDIDO',JSON.stringify(best));
 // avaliacao principal: comeco Teach com jitter inedito, 25/grupo
 const main=await runPool(jobsFor('teach',25,842200000,20,true),best.mundos);
 console.log('TEACH-JITTER',JSON.stringify(summarize(main.results)),(125/main.seconds*60).toFixed(1),'eps/min');
 // comeco exato Teach 10/grupo
 const exact=await runPool(jobsFor('teach',10,842300000,0,false),best.mundos);
 console.log('TEACH-EXATO',JSON.stringify(summarize(exact.results)));
 // spawn longe (sem dados humanos de navegacao) 25/grupo
 const spawn=await runPool(jobsFor('spawn',25,842400000,0,true),best.mundos);
 console.log('SPAWN',JSON.stringify(summarize(spawn.results)),(125/spawn.seconds*60).toFixed(1),'eps/min');
 const strip=rs=>rs.map(({trace,...r})=>r);
 const out={bench,maxMundos:best,
  teachJitter:{...summarize(main.results),epsPorMin:+(125/main.seconds*60).toFixed(1),resultados:strip(main.results)},
  teachExato:{...summarize(exact.results),resultados:strip(exact.results)},
  spawn:{...summarize(spawn.results),epsPorMin:+(125/spawn.seconds*60).toFixed(1),resultados:strip(spawn.results)}};
 fs.writeFileSync(path.join(__dirname,'avaliacao_resultado.json'),JSON.stringify(out,null,1));
 fs.writeFileSync(path.join(__dirname,'traces_teach.json'),JSON.stringify(main.results.filter(r=>r.trace).map(r=>({group:r.group,ok:r.ok,centro:r.centro,trace:r.trace}))));
 fs.writeFileSync(path.join(__dirname,'traces_spawn.json'),JSON.stringify(spawn.results.filter(r=>r.trace).map(r=>({group:r.group,ok:r.ok,centro:r.centro,trace:r.trace}))));
})();
