'use strict';
// Etapa 2 alinhamento fino: mesmas seeds congeladas dev843100000
// hold851300000, 25/sala, 2 mundos, 25s/ep. Gate pose estrita
// (ang<=10, offset<=15, contato face) >=20/25 sala, nenhuma zerada, falso0.
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const NOMES=['porta 8,21 (58x58)','porta 23,14 (56x56)','porta 29,42 (56x56)',
 'porta 12,47 (56x56)','caixa grande 128x56 -> porta 8,21'];
async function lote(seedBase,traceDev){const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:!!traceDev});
 const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa2.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);
  return{sala:NOMES[g],setor:a.filter(r=>r.setorOk).length+'/25',
   poseEstrita:a.filter(r=>r.poseOk).length+'/25',
   contatoFace:a.filter(r=>r.contato).length+'/25',
   rajadasAbrir:a.reduce((x,r)=>x+(r.rajadas||0),0),
   erros:a.filter(r=>r.error).length};});
 return{seedBase,mundos:2,segundos:+((Date.now()-t0)/1000).toFixed(1),
  epsPorMin:+(125/((Date.now()-t0)/60000)).toFixed(1),porSala,
  setorTotal:res.filter(r=>r.setorOk).length+'/125',
  poseEstritaTotal:res.filter(r=>r.poseOk).length+'/125',
  contatoTotal:res.filter(r=>r.contato).length+'/125',
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.poseOk).map(r=>({group:r.group,seed:r.seed,
   setorOk:r.setorOk,rajadas:r.rajadas,infoFinal:r.infoFinal,fases:r.fases})),
  traces:res.filter(r=>r.trace).map(r=>({group:r.group,seed:r.seed,
   setorOk:r.setorOk,poseOk:r.poseOk,trace:r.trace}))};}
(async()=>{const ciclo=process.argv[2]||'1';
 const validacao=JSON.parse(fs.readFileSync(
  path.join(__dirname,'validacao_2942.json'),'utf8'));
 const out={quando:new Date().toISOString(),ciclo:+ciclo,validacao2942:validacao,
  definicaoPose:'ang<=10deg, offset<=15px, contato taco face correta '+
   '(extra atras-sup 20..56), streak 0.5s, verificador externo estado fisico',
  etapa1B:{setorDev:'117/125',setorHold:'123/125',
   poseEstritaAntigaDev:'22/125',poseEstritaAntigaHold:'23/125'}};
 out.dev=await lote(843100000,true);
 out.holdout=await lote(851300000,false);
 const salaOk=l=>l.porSala.every(s=>parseInt(s.poseEstrita)>=20);
 out.gate={pose20porSalaDev:salaOk(out.dev),pose20porSalaHold:salaOk(out.holdout),
  nenhumaZerada:[out.dev,out.holdout].every(l=>
   l.porSala.every(s=>parseInt(s.poseEstrita)>0)),
  falso0:out.dev.falso===0&&out.holdout.falso===0};
 out.gateEtapa2=out.gate.pose20porSalaDev&&out.gate.pose20porSalaHold&&
  out.gate.nenhumaZerada&&out.gate.falso0;
 for(const k of['dev','holdout']){
  console.log(k,out[k].setorTotal,'setor',out[k].poseEstritaTotal,
   'pose','falso',out[k].falso,out[k].epsPorMin,'eps/min');
  out[k].porSala.forEach(s=>console.log(' ',JSON.stringify(s)));
  console.log(' falhas pose',out[k].falhas.map(f=>[f.group,f.seed,
   f.infoFinal]));}
 console.log('gate',JSON.stringify(out.gate),'ETAPA2',out.gateEtapa2);
 fs.writeFileSync(path.join(__dirname,'resultado_etapa2.json'),
  JSON.stringify(out,null,1));})();
