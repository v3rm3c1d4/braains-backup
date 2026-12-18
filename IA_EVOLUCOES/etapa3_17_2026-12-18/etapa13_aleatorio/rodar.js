'use strict';const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const base={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,centerAlign:1};
const grandeStages={grandeV24:1,grandeV25:1,grandeV26:1};
const LOTES=[
 {nome:'grande_aleatoria_v27completa',room:0,n:25,seed:910100000,cfg:{...base,...grandeStages,forceId:149,scatter:1,scatterRot:1}},
 {nome:'grande_aleatoria_generica',room:0,n:25,seed:910100000,cfg:{...base,forceId:149,scatter:1,scatterRot:1}},
 {nome:'normal_aleatoria_821',room:0,n:25,seed:911100000,cfg:{...base,forceId:153,scatter:1}},
 {nome:'normal_aleatoria_2314',room:1,n:25,seed:912100000,cfg:{...base,forceId:68,scatter:1}},
 {nome:'normal_aleatoria_2942',room:2,n:25,seed:913100000,cfg:{...base,forceId:92,scatter:1}},
];
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);if(res.length%25===0)console.log(res.length+'/'+jobs.length,Math.round((Date.now()-t0)/1000)+'s');next();});next();})));
 ws.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
(async()=>{const jobs=[];let id=0;
 for(const l of LOTES)for(let i=0;i<l.n;i++)jobs.push({id:id++,lote:l.nome,room:l.room,seed:l.seed+i,cfg:l.cfg,trace:true});
 const{res,segundos}=await rodar(jobs);
 const out={quando:new Date().toISOString(),mundos:2,segundos,
  nota:'Etapa13 pedido Joao: objetos espalhados aleatoriamente no quarto real, alvo fora da porta >110px, sem parede/sobreposicao. Cerebro unico v27 centerAlign, sem classes. Fisica original speed140 weld12x42 dt1/60, falso0=selo+centro<=22+agente dentro.',
  lotes:{},tracesSucesso:{}};
 for(const l of LOTES){const a=res.filter(r=>r.lote===l.nome).sort((x,y)=>x.seed-y.seed);
  out.lotes[l.nome]={n:a.length,seedBase:l.seed,selo:a.filter(r=>r.ok).length,
   erros:a.filter(r=>r.error).length,
   eps:a.map(r=>({seed:r.seed,ok:r.ok,centro:r.centro,t:r.t,scatter:r.scatter,error:r.error||null}))};
  out.tracesSucesso[l.nome]=a.filter(r=>r.ok).slice(0,3).map(r=>({seed:r.seed,t:r.t,centro:r.centro,scatter:r.scatter,trace:r.trace}));
  console.log(l.nome,out.lotes[l.nome].selo+'/'+a.length);}
 fs.writeFileSync(path.join(__dirname,'resultado_etapa13.json'),JSON.stringify(out,null,1));
})();
