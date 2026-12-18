'use strict';
// uso: node executar.js variante grupos(0,2,3,4) [dev|hold|ambos] [final]
// variante pode ser lista separada por + p/ A/B pareado mesmas seeds
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const NOMES=['porta 8,21','porta 23,14','porta 29,42','porta 12,47','grande'];
async function rodar(jobs){const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa9.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
function resumo(res,seedBase,segundos,trace){
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);if(!a.length)return null;
  const c=a.map(r=>r.centroFinal).sort((x,y)=>x-y);
  return{sala:NOMES[g],n:a.length,setor:a.filter(r=>r.setorOk).length,pose:a.filter(r=>r.poseOk).length,
   selo:a.filter(r=>r.seloOk).length,centroMediano:c[Math.floor(c.length/2)],
   minCentroMediano:a.map(r=>r.minCentro).sort((x,y)=>x-y)[Math.floor(a.length/2)],
   erros:a.filter(r=>r.error).length};}).filter(Boolean);
 return{seedBase,mundos:2,segundos,epsPorMin:+(res.length/(segundos/60)).toFixed(1),porSala,
  seloTotal:res.filter(r=>r.seloOk).length+'/'+res.length,falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.seloOk).map(r=>({group:r.group,seed:r.seed,centroFinal:r.centroFinal,minCentro:r.minCentro,fases:r.fases,error:r.error})),
  traces:trace?res.filter(r=>r.trace).map(r=>({group:r.group,seed:r.seed,variant:r.variant,seloOk:r.seloOk,trace:r.trace})):[]};}
async function lote(seedBase,variant,groups,trace){const jobs=[];let id=0;
 for(const g of groups)for(let i=0;i<(process.env.EPS?+process.env.EPS:25);i++)jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:!!trace,variant,jitter:process.env.JITTER?+process.env.JITTER:20,boxJitter:process.env.BOXJITTER?+process.env.BOXJITTER:0.5});
 const{res,segundos}=await rodar(jobs);return resumo(res,seedBase,segundos,trace);}
(async()=>{const variants=(process.argv[2]||'norepeat').split('+');
 const groups=(process.argv[3]||'0,1,2,3,4').split(',').map(Number);
 const conj=process.argv[4]||'ambos';const final=process.argv[5]==='final';
 const out={quando:new Date().toISOString(),
  etapa8:{seloDev:'96/125 [23,25,24,24,0]',seloHold:'96/125 [24,25,25,22,0]',grandeCentroMed:121,robustez:'296/500 [65,92,62,77,0]'},
  gateDeclarado:'grande>=5/25 total>=96/125 falso0 robustez>296/500 (Etapa8 96/96)',
  resultados:{}};
 for(const variant of variants){out.resultados[variant]={};
  for(const[kn,seed]of[['dev',process.env.SEEDDEV?+process.env.SEEDDEV:843100000],['hold',process.env.SEEDHOLD?+process.env.SEEDHOLD:851300000]]){
   if(conj!=='ambos'&&conj!==kn)continue;
   const r=await lote(seed,variant,groups,final&&kn==='dev');
   out.resultados[variant][kn]=r;
   console.log(variant,kn,'SELO',r.seloTotal,'falso',r.falso,r.epsPorMin,'eps/min',
    r.porSala.map(s=>s.sala+'='+s.selo+'/25(c'+s.centroMediano+')').join(' '));}}
 if(final&&conj!=='ambos'){fs.writeFileSync(path.join(__dirname,'resultado_etapa9.json'),JSON.stringify(out,null,1));}
 else if(final){const v=variants[0];
  const seloSala=(r,g)=>r.porSala.find(s=>s.sala===NOMES[g]).selo;
  const tot=k=>out.resultados[v][k].porSala.reduce((a,s)=>a+s.selo,0);
  out.gate={variante:v,dev96:tot('dev')>=96,hold96:tot('hold')>=96,
   pisosDev:seloSala(out.resultados[v].dev,0)>=15&&seloSala(out.resultados[v].dev,1)>=15
    &&seloSala(out.resultados[v].dev,2)>=10&&seloSala(out.resultados[v].dev,3)>=15
    &&seloSala(out.resultados[v].dev,4)>=5,
   pisosHold:seloSala(out.resultados[v].hold,0)>=15&&seloSala(out.resultados[v].hold,1)>=15
    &&seloSala(out.resultados[v].hold,2)>=10&&seloSala(out.resultados[v].hold,3)>=15
    &&seloSala(out.resultados[v].hold,4)>=5,
   falso0:out.resultados[v].dev.falso===0&&out.resultados[v].hold.falso===0};
  console.log('gate',JSON.stringify(out.gate));
  fs.writeFileSync(path.join(__dirname,'resultado_etapa9.json'),JSON.stringify(out,null,1));}
 else fs.writeFileSync(path.join(__dirname,'ab_etapa9.json'),JSON.stringify(out,null,1));
})();
