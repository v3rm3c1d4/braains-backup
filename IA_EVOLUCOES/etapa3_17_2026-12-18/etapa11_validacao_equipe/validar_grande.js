'use strict';const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const LOTES=[
 {nome:'hold2_grande',n:25,seed:880500000,cfg:{}},
 {nome:'jitter20',n:25,seed:881500000,cfg:{agentJitter:20,boxJitter:10,faceJitter:.2}},
 {nome:'robustez100_spawn',n:100,seed:882500000,cfg:{}},
 {nome:'stress_jitter60',n:50,seed:883500000,cfg:{agentJitter:60,boxJitter:30,boxRotJitter:5,faceJitter:.4}},
];
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker_grande.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);if(res.length%25===0)console.log(res.length+'/'+jobs.length,Math.round((Date.now()-t0)/1000)+'s');next();});next();})));
 ws.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
(async()=>{const jobs=[];let id=0;
 for(const l of LOTES)for(let i=0;i<l.n;i++)jobs.push({id:id++,lote:l.nome,seed:l.seed+i,cfg:l.cfg,trace:l.nome==='hold2_grande'&&i===0});
 const{res,segundos}=await rodar(jobs);const out={quando:new Date().toISOString(),mundos:2,segundos,
  controlador:'v27 centerAlign',fisica:'speed140 weld12x42 dt1/60 solver8/3 debris3/1/0.1',
  nota:'spawn agente sempre sorteado na regiao original JSON; jitter adiciona offset agente/caixa149',lotes:{}};
 for(const l of LOTES){const a=res.filter(r=>r.lote===l.nome).sort((x,y)=>x.seed-y.seed);
  const centros=a.map(r=>r.centro).filter(x=>x!=null).sort((x,y)=>x-y);
  out.lotes[l.nome]={n:a.length,seedBase:l.seed,cfg:l.cfg,selo:a.filter(r=>r.ok).length,
   falso:a.reduce((s,r)=>s+(r.falso||0),0),erros:a.filter(r=>r.error).length,
   centroMediano:centros[Math.floor(centros.length/2)],
   falhas:a.filter(r=>!r.ok).map(r=>({seed:r.seed,centro:r.centro,t:r.t,error:r.error||null}))};
  console.log(l.nome,out.lotes[l.nome].selo+'/'+a.length,'falso',out.lotes[l.nome].falso,'centroMed',out.lotes[l.nome].centroMediano);}
 out.traceHold2=(res.find(r=>r.trace)||{}).trace||[];
 fs.writeFileSync(path.join(__dirname,'resultado_grande_etapa11.json'),JSON.stringify(out,null,1));
})();
