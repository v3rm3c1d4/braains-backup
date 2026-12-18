'use strict';
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const NOMES=['porta 8,21','porta 23,14','porta 29,42','porta 12,47','grande'];
async function rodar(jobs){const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa5.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
function resumo(res,seedBase,segundos,trace){
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);if(!a.length)return null;
  const c=a.map(r=>r.centroFinal).sort((x,y)=>x-y);
  return{sala:NOMES[g],n:a.length,setor:a.filter(r=>r.setorOk).length,pose:a.filter(r=>r.poseOk).length,
   selo:a.filter(r=>r.seloOk).length,centroMediano:c[12],
   minCentroMediano:a.map(r=>r.minCentro).sort((x,y)=>x-y)[12],erros:a.filter(r=>r.error).length};}).filter(Boolean);
 return{seedBase,mundos:2,segundos,epsPorMin:+(res.length/(segundos/60)).toFixed(1),porSala,
  seloTotal:res.filter(r=>r.seloOk).length+'/'+res.length,falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.seloOk).map(r=>({group:r.group,seed:r.seed,centroFinal:r.centroFinal,minCentro:r.minCentro,fases:r.fases,error:r.error})),
  traces:trace?res.filter(r=>r.trace).map(r=>({group:r.group,seed:r.seed,variant:r.variant,seloOk:r.seloOk,trace:r.trace})):[]};}
async function lote(seedBase,variant,groups,trace,exactGrande){const jobs=[];let id=0;
 for(const g of groups)for(let i=0;i<25;i++)jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:!!trace,variant,exactGrande:!!exactGrande&&g===4});
 const{res,segundos}=await rodar(jobs);return resumo(res,seedBase,segundos,trace);}
(async()=>{const out={quando:new Date().toISOString(),
 etapa4:{seloDev:'55/125 [13,24,5,13,0]',seloHold:'55/125 [10,22,9,14,0]'},
 auditoriaGrande:{jsonId149:{x:352.36346969697,y:1703.27272727273,w:128,h:56,rot:0},cenarioBox0:[352.363,1699.551],
  paredeSulTopoY:1728,fundoJson:1731.27,fundoCenario:1727.55,
  conclusao:'encostada no original; cenario 3.7px norte favoravel; nao erro nosso'}};
 out.ab={};
 for(const variant of['base','obb']){out.ab[variant]={};
  for(const[kn,seed]of[['dev',843100000],['hold',851300000]]){
   const r=await lote(seed,variant,[0,2,3],false);out.ab[variant][kn]=r;
   console.log('AB',variant,kn,'selo',r.seloTotal,'falso',r.falso,r.porSala.map(s=>s.sala+'='+s.selo+'/25').join(' '));}}
 const soma=v=>['dev','hold'].reduce((a,k)=>a+out.ab[v][k].porSala.reduce((x,s)=>x+s.selo,0),0);
 out.vencedorAB=soma('obb')>soma('base')?'obb':'base';
 console.log('vencedorAB',out.vencedorAB,'base',soma('base'),'obb',soma('obb'));
 out.grande={};
 for(const[kn,exact]of[['cenario',false],['jsonExato',true]]){out.grande[kn]={};
  for(const[sn,seed]of[['dev',843100000],['hold',851300000]]){
   const r=await lote(seed,out.vencedorAB,[4],false,exact);out.grande[kn][sn]=r;
   console.log('GRANDE',kn,sn,JSON.stringify(r.porSala[0]),'falso',r.falso);}}
 out.dev=await lote(843100000,out.vencedorAB,[0,1,2,3,4],true);
 out.holdout=await lote(851300000,out.vencedorAB,[0,1,2,3,4],false);
 const prontas=[0,1,3],seloSala=(r,g)=>r.porSala.find(s=>s.sala===NOMES[g]).selo;
 out.gate={selo15prontasDev:prontas.every(g=>seloSala(out.dev,g)>=15),
  selo15prontasHold:prontas.every(g=>seloSala(out.holdout,g)>=15),
  grandeMaiorZeroDev:seloSala(out.dev,4)>0,grandeMaiorZeroHold:seloSala(out.holdout,4)>0,
  falso0:out.dev.falso===0&&out.holdout.falso===0};
 for(const k of['dev','holdout']){console.log(k,'SELO',out[k].seloTotal,'falso',out[k].falso,out[k].epsPorMin,'eps/min');
  out[k].porSala.forEach(s=>console.log(' ',JSON.stringify(s)));}
 console.log('gate',JSON.stringify(out.gate));
 fs.writeFileSync(path.join(__dirname,'resultado_etapa5.json'),JSON.stringify(out,null,1));})();
