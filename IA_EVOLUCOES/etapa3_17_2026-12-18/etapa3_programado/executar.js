'use strict';
// Etapa3 mistura mesa: desbloqueio canto + empurrao/selagem.
// Seeds congeladas dev843100000 hold851300000, 25/sala, 2 mundos, 45s/ep.
// Gate Claude: selo+centro<=22 >=15/25 por sala pronta, falso0.
// Gate Perplexity (ambicioso): dev/ined >=105/125 nenhuma sala<18.
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const{Engine}=require('../etapa1_programado/engine.js');
const NOMES=['porta 8,21 (58x58)','porta 23,14 (56x56)','porta 29,42 (56x56)',
 'porta 12,47 (56x56)','caixa grande 128x56 -> porta 8,21'];
function contato(){const out={};
 for(const[size,nome,ref]of[[[58,58],'58x58',{desloc:330,peak:111}],
   [[128,56],'128x56',{desloc:283,peak:96}]]){
  const eng=new Engine(0,{arena:true,boxSize:size,
   agentPos:[-(size[0]/2+46),0],face:0});
  let peak=0;const b0=eng.state().box.slice();
  for(let i=0;i<180;i++){peak=Math.max(peak,Math.hypot(...eng.state().boxVel));
   eng.step({move:[1,0],aim:[1,0]});}
  const s=eng.state(),desloc=Math.hypot(s.box[0]-b0[0],s.box[1]-b0[1]);
  out[nome]={desloc3s:+desloc.toFixed(1),peak:+peak.toFixed(1),ref,
   dentro5pct:Math.abs(desloc-ref.desloc)/ref.desloc<=0.05&&
    Math.abs(peak-ref.peak)/ref.peak<=0.05};}
 out.explicacao96vs111='128x56 area 7168 vs 58x58 3364 (2.13x massa, '+
  'mesma densidade): mesmo taco weld transfere menos velocidade a caixa '+
  'pesada; 96 e o valor original re-medido, nao bug.';
 return out;}
async function lote(seedBase,traceDev){const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:!!traceDev});
 const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa3.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);
  const centros=a.map(r=>r.centroFinal).sort((x,y)=>x-y);
  return{sala:NOMES[g],setor:a.filter(r=>r.setorOk).length+'/25',
   pose:a.filter(r=>r.poseOk).length+'/25',
   selo:a.filter(r=>r.seloOk).length+'/25',seloQualquer:a.filter(r=>r.qualquerOk).length+'/25',
   centroMediano:centros[12],desbloqCiclos:a.reduce((x,r)=>x+(r.desbloqCiclos||0),0),
   erros:a.filter(r=>r.error).length};});
 return{seedBase,mundos:2,segundos:+((Date.now()-t0)/1000).toFixed(1),
  epsPorMin:+(125/((Date.now()-t0)/60000)).toFixed(1),porSala,
  setorTotal:res.filter(r=>r.setorOk).length+'/125',
  poseTotal:res.filter(r=>r.poseOk).length+'/125',
  seloTotal:res.filter(r=>r.seloOk).length+'/125',seloQualquerTotal:res.filter(r=>r.qualquerOk).length+'/125',
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.seloOk).map(r=>({group:r.group,seed:r.seed,
   setorOk:r.setorOk,poseOk:r.poseOk,centroFinal:r.centroFinal,
   minCentro:r.minCentro,desbloqCiclos:r.desbloqCiclos,fases:r.fases})),
  traces:res.filter(r=>r.trace).map(r=>({group:r.group,seed:r.seed,
   setorOk:r.setorOk,poseOk:r.poseOk,seloOk:r.seloOk,trace:r.trace}))};}
(async()=>{const ciclo=process.argv[2]||'1';
 const out={quando:new Date().toISOString(),ciclo:+ciclo,contatoLimpo:contato(),
  etapa2:{poseDev:'72/125',poseSalasDev:'22,25,0,25,0',setorDev:'117/125'}};
 out.dev=await lote(843100000,true);
 out.holdout=await lote(851300000,false);
 const prontas=[0,1,3];
 out.gateClaude={selo15salasProntasDev:prontas.every(g=>
   parseInt(out.dev.porSala[g].selo)>=15),
  selo15salasProntasHold:prontas.every(g=>
   parseInt(out.holdout.porSala[g].selo)>=15),
  falso0:out.dev.falso===0&&out.holdout.falso===0};
 out.gatePerplexity={dev105:parseInt(out.dev.seloTotal)>=105,
  hold105:parseInt(out.holdout.seloTotal)>=105,
  nenhumaSala18:[out.dev,out.holdout].every(l=>
   l.porSala.every(s=>parseInt(s.selo)>=18))};
 for(const k of['dev','holdout']){
  console.log(k,'setor',out[k].setorTotal,'pose',out[k].poseTotal,
   'SELO',out[k].seloTotal,'falso',out[k].falso,out[k].epsPorMin,'eps/min');
  out[k].porSala.forEach(s=>console.log(' ',JSON.stringify(s)));}
 console.log('contato',JSON.stringify(out.contatoLimpo));
 console.log('gateClaude',JSON.stringify(out.gateClaude),
  'gatePerplexity',JSON.stringify(out.gatePerplexity));
 fs.writeFileSync(path.join(__dirname,'resultado_etapa3.json'),
  JSON.stringify(out,null,1));})();
