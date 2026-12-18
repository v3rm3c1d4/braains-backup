'use strict';
// Etapa4: boca diagonal, 29,42, grande duo vs gancho solo.
// Seeds congeladas dev843100000 hold851300000 (mesmas etapa3), 25/sala,
// 2 mundos, 45s/ep. Gate: selo>=15/25 salas prontas, grande>0, falso0.
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const NOMES=['porta 8,21 (58x58)','porta 23,14 (56x56)','porta 29,42 (56x56)',
 'porta 12,47 (56x56)','caixa grande 128x56 -> porta 8,21'];
async function rodar(jobs){const workers=[0,1].map(()=>
  new Worker(path.join(__dirname,'worker_etapa4.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
function resumo(res,seedBase,segundos,trace){
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);
  const centros=a.map(r=>r.centroFinal).sort((x,y)=>x-y);
  return{sala:NOMES[g],setor:a.filter(r=>r.setorOk).length+'/25',
   pose:a.filter(r=>r.poseOk).length+'/25',
   selo:a.filter(r=>r.seloOk).length+'/25',
   centroMediano:centros[12],
   bocaCiclos:a.reduce((x,r)=>x+(r.bocaCiclos||0),0),
   desbloqCiclos:a.reduce((x,r)=>x+(r.desbloqCiclos||0),0),
   erros:a.filter(r=>r.error).length};});
 return{seedBase,mundos:2,segundos,
  epsPorMin:+(res.length/(segundos/60)).toFixed(1),porSala,
  setorTotal:res.filter(r=>r.setorOk).length+'/125',
  poseTotal:res.filter(r=>r.poseOk).length+'/125',
  seloTotal:res.filter(r=>r.seloOk).length+'/125',
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.seloOk).map(r=>({group:r.group,seed:r.seed,
   setorOk:r.setorOk,poseOk:r.poseOk,centroFinal:r.centroFinal,
   minCentro:r.minCentro,desbloqCiclos:r.desbloqCiclos,
   bocaCiclos:r.bocaCiclos,fases:r.fases,error:r.error})),
  traces:trace?res.filter(r=>r.trace).map(r=>({group:r.group,seed:r.seed,
   variant:r.variant,setorOk:r.setorOk,poseOk:r.poseOk,seloOk:r.seloOk,
   trace:r.trace})):[]};}
async function lote(seedBase,variantGrande,trace){
 const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:!!trace,
   variant:g===4?variantGrande:'solo'});
 const{res,segundos}=await rodar(jobs);
 return resumo(res,seedBase,segundos,trace);}
async function comparaGrande(seedBase){
 const out={};
 for(const variant of['solo','duo']){
  const jobs=[];for(let i=0;i<25;i++)
   jobs.push({id:i,group:4,seed:seedBase+400000+i,variant,trace:false});
  const{res,segundos}=await rodar(jobs);
  const centros=res.map(r=>r.centroFinal).sort((a,b)=>a-b);
  out[variant]={selo:res.filter(r=>r.seloOk).length+'/25',
   setor:res.filter(r=>r.setorOk).length+'/25',
   pose:res.filter(r=>r.poseOk).length+'/25',
   centroMediano:centros[12],minCentroMediano:
    res.map(r=>r.minCentro).sort((a,b)=>a-b)[12],
   falso:res.reduce((a,r)=>a+(r.falso||0),0),segundos,
   erros:res.filter(r=>r.error).length};}
 return out;}
(async()=>{const ciclo=process.argv[2]||'1';
 const out={quando:new Date().toISOString(),ciclo:+ciclo,
  etapa3:{seloDev:'54/125',seloSalasDev:'12,24,5,13,0',
   seloHold:'55/125',seloSalasHold:'10,22,9,14,0'}};
 out.comparaGrandeDev=await comparaGrande(843100000);
 console.log('compara grande dev',JSON.stringify(out.comparaGrandeDev));
 const vencedor=parseInt(out.comparaGrandeDev.duo.selo)>
   parseInt(out.comparaGrandeDev.solo.selo)?'duo':
  parseInt(out.comparaGrandeDev.solo.selo)>
   parseInt(out.comparaGrandeDev.duo.selo)?'solo':
  (out.comparaGrandeDev.duo.centroMediano<
   out.comparaGrandeDev.solo.centroMediano?'duo':'solo');
 out.variantGrande=vencedor;
 console.log('variant grande vencedora:',vencedor);
 out.dev=await lote(843100000,vencedor,true);
 out.holdout=await lote(851300000,vencedor,false);
 out.comparaGrandeHold=await comparaGrande(851300000);
 console.log('compara grande hold',JSON.stringify(out.comparaGrandeHold));
 const prontas=[0,1,3];
 out.gate={selo15salasProntasDev:prontas.every(g=>
   parseInt(out.dev.porSala[g].selo)>=15),
  selo15salasProntasHold:prontas.every(g=>
   parseInt(out.holdout.porSala[g].selo)>=15),
  grandeMaiorZeroDev:parseInt(out.dev.porSala[4].selo)>0,
  grandeMaiorZeroHold:parseInt(out.holdout.porSala[4].selo)>0,
  falso0:out.dev.falso===0&&out.holdout.falso===0};
 for(const k of['dev','holdout']){
  console.log(k,'setor',out[k].setorTotal,'pose',out[k].poseTotal,
   'SELO',out[k].seloTotal,'falso',out[k].falso,out[k].epsPorMin,'eps/min');
  out[k].porSala.forEach(s=>console.log(' ',JSON.stringify(s)));}
 console.log('gate',JSON.stringify(out.gate));
 fs.writeFileSync(path.join(__dirname,'resultado_etapa4.json'),
  JSON.stringify(out,null,1));})();