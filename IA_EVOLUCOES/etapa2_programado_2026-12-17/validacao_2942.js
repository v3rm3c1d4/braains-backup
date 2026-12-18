'use strict';
// Validacao porta 29,42 SEM mudar codigo: worker Etapa1B intacto,
// +25 dev (seeds 843300025..049) +25 hold (851500025..049), 2 mundos.
// Corte ChatGPT: acumulado >=40/50 (reporta novo /50 e acumulado /100).
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
async function lote(seedBase,n){const jobs=[];let id=0;
 for(let i=0;i<n;i++)jobs.push({id:id++,group:2,seed:seedBase+25+i,trace:false});
 const workers=[0,1].map(()=>new Worker(path.join(__dirname,
  '../etapa1b_programado/worker_etapa1b.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 return{seedBase:seedBase+25,n,setor:res.filter(r=>r.setorOk).length,
  poseEstritaAntiga:res.filter(r=>r.poseOk).length,
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  erros:res.filter(r=>r.error).length,
  segundos:+((Date.now()-t0)/1000).toFixed(1),
  falhas:res.filter(r=>!r.setorOk).map(r=>r.seed)};}
(async()=>{const dev=await lote(843300000,25),hold=await lote(851500000,25);
 const novo=dev.setor+hold.setor,acum=19+23+novo;
 const out={quando:new Date().toISOString(),sala:'porta 29,42 (56x56)',
  codigo:'Etapa1B intacto, sem mudanca',dev,hold,
  novoTotal:novo+'/50',corte40_50:novo>=40,
  acumuladoCom1B:acum+'/100 (1B dev19+hold23 + novo '+novo+')',
  acumuladoCorteEquiv80_100:acum>=80};
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync(path.join(__dirname,'validacao_2942.json'),
  JSON.stringify(out,null,1));})();
