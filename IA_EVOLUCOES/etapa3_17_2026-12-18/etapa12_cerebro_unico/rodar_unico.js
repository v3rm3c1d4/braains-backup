'use strict';const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const CASOS=['porta8,21','porta23,14','porta29,42','porta14,14','grande149'];
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker_cerebro.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{
  if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);
   if(res.length%25===0)console.log(res.length+'/'+jobs.length,
    Math.round((Date.now()-t0)/1000)+'s');next();});next();})));
 ws.forEach(w=>w.terminate());
 return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
function loteJobs(nome,base,n,cfg){const jobs=[];let id=0;
 for(let caso=0;caso<5;caso++)for(let i=0;i<n;i++)
  jobs.push({id:id++,lote:nome,caso,seed:base+caso*100000+i,cfg});
 return jobs;}
function resumo(res,nome){const porCaso=CASOS.map((sala,caso)=>{
  const a=res.filter(r=>r.lote===nome&&r.caso===caso);
  const centros=a.map(r=>r.centro).filter(x=>x!=null).sort((x,y)=>x-y);
  return{sala,n:a.length,selo:a.filter(r=>r.ok).length,
   centroMediano:centros[Math.floor(centros.length/2)],
   falso:a.reduce((s,r)=>s+(r.falso||0),0),
   erros:a.filter(r=>r.error).length};});
 const tot=porCaso.reduce((s,c)=>s+c.selo,0);
 const n=porCaso.reduce((s,c)=>s+c.n,0);
 console.log(nome,tot+'/'+n,porCaso.map(c=>c.sala+'='+c.selo+'/'+c.n).join(' '));
 return{total:tot+'/'+n,porCaso,
  falso:porCaso.reduce((s,c)=>s+c.falso,0)};}
(async()=>{const mode=process.argv[2]||'tudo';
 let out={};try{out=JSON.parse(fs.readFileSync(path.join(__dirname,'resultado_unico.json'),'utf8'));}catch(e){}
 out={...out,quando:new Date().toISOString(),mundos:2,
  regra:'Joao 2026-12-18: nada classes/funcoes fixas, todos bots inteligentes iguais',
  cerebro:'UNICO v27 centerAlign+pivotV2+extracao geometrica, mesmo cfg todas salas/bots; Etapa8 planner MPC nao portado (porte coreografia p/ engine isolada 45s falhou centro261, ver bot_unico.js)',
  fisica:'original speed140 weld12x42 dt1/60 solver8/3 debris3/1/0.1, mapa real JSON2018, prep118s',
  ressalva:'vs119 soma protocolos distintos (Etapa8 isolada jitter20 45s porta12,47 + v27 grande sem jitter); aqui protocolo unico mapa real spawn rua, porta14,14',
  lotes:out.lotes||{}};
 if(mode==='tudo'||mode==='devhold'){
  for(const[nome,base]of[['dev',843100000],['hold',851300000]]){
   const{res,segundos}=await rodar(loteJobs(nome,base,25,{}));
   out.lotes[nome]={...resumo(res,nome),seedBase:base,segundos,
    falhas:res.filter(r=>!r.ok).map(r=>({caso:CASOS[r.caso],seed:r.seed,
     centro:r.centro,error:r.error||null}))};
   fs.writeFileSync(path.join(__dirname,'resultado_unico.json'),
    JSON.stringify(out,null,1));}}
 if(mode==='tudo'||mode==='robustez'){
  const cfg={agentJitter:60,faceJitter:.4,boxJitter:30,jitterInterior:1};
  const{res,segundos}=await rodar(loteJobs('robustez',860100000,20,cfg));
  out.lotes.robustez={...resumo(res,'robustez'),seedBase:860100000,
   cfg,segundos};
  fs.writeFileSync(path.join(__dirname,'resultado_unico.json'),
   JSON.stringify(out,null,1));}
 if(mode==='tudo'||mode==='equipe'){
  const jobs=[];for(let i=0;i<4;i++)jobs.push({id:i,lote:'equipe4',
   caso:4,seed:884700000+i,equipe:true,trace:i===0});
  const{res,segundos}=await rodar(jobs);
  const a=res.sort((x,y)=>x.seed-y.seed);
  out.equipe4={n:a.length,segundos,
   selou:a.filter(r=>r.sealT!=null).length,
   linhaCompleta:a.filter(r=>r.linhaCompleta).length,
   slots:a.reduce((s,r)=>s+(r.slotsOk||0),0),
   coberturaAtrasMedia:+(a.reduce((s,r)=>s+(r.jam?r.jam.atras.coberturaPct:0),0)/a.length).toFixed(1),
   falso:a.reduce((s,r)=>s+(r.falso||0),0),
   porSeed:a.map(r=>({seed:r.seed,sealT:r.sealT,centro:r.centro,
    slots:r.slotsOk,linha:r.linhaCompleta,
    cobertura:r.jam?r.jam.atras.coberturaPct:null,
    gap:r.jam?r.jam.atras.gapPx:null,error:r.error||null}))};
  console.log('equipe4',JSON.stringify(out.equipe4));
  const tr=a.find(r=>r.trace);
  if(tr)fs.writeFileSync(path.join(__dirname,'trace_equipe4.json'),
   JSON.stringify({result:{...tr,trace:undefined},trace:tr.trace},null,1));
  fs.writeFileSync(path.join(__dirname,'resultado_unico.json'),
   JSON.stringify(out,null,1));}
 console.log('FIM',JSON.stringify(out.lotes),JSON.stringify(out.equipe4||{}));
})();
