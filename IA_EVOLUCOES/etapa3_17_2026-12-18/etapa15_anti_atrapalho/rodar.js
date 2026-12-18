'use strict';const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,twoLayers:1,tipOrbit:3,jamHold:1,antiTrap:1};
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker.js')));const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);console.log(res.length+'/'+jobs.length,'bots',m.bots,'seed',m.seed,'selo',m.sealT,'slots',m.slotsOk,'cob',m.jam?m.jam.atras.coberturaPct:null,m.error||'');next();});next();})));
 ws.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
(async()=>{const jobs=[];let id=0;
 for(const bots of[3,4])for(let i=0;i<6;i++)jobs.push({id:id++,seed:884700000+i,cfg:{...BASE,teamBots:bots},trace:bots===4&&i===0});
 const{res,segundos}=await rodar(jobs);const out={quando:new Date().toISOString(),mundos:2,segundos,
  sistema:'anti-atrapalho: reserva temporaria caixa+slot/porta, preferencia de quem empurra, corredor livre/evacuacao p/ bolsao, 1 dono por caixa sem ajudante no corredor, anti-loop 10s libera+tabu20 revezamento. Cerebro unico todos iguais, sem classe/funcao fixa.',
  fisica:'original speed140 weld12x42 dt1/60, mapa real JSON2018, selo centro<=22 falso0',
  antes:{'3':{selou:'5/6'},'4':{selou:'0/6'}},porBots:{}};
 for(const bots of[3,4]){const a=res.filter(r=>r.bots===bots).sort((x,y)=>x.seed-y.seed);
  out.porBots[bots]={n:a.length,selou:a.filter(r=>r.sealT!=null).length,linhaCompleta:a.filter(r=>r.linhaCompleta).length,
   slots:a.reduce((s,r)=>s+(r.slotsOk||0),0),
   coberturaAtrasMedia:+(a.reduce((s,r)=>s+(r.jam?r.jam.atras.coberturaPct:0),0)/a.length).toFixed(1),
   falso:a.reduce((s,r)=>s+(r.falso||0),0),erros:a.filter(r=>r.error).length,
   porSeed:a.map(r=>({seed:r.seed,sealT:r.sealT,slots:r.slotsOk,cobertura:r.jam?r.jam.atras.coberturaPct:null,gap:r.jam?r.jam.atras.gapPx:null,coord:r.coord,error:r.error||null}))};}
 const tr=res.find(r=>r.trace);
 if(tr)fs.writeFileSync(path.join(__dirname,'trace_depois4.json'),JSON.stringify({result:{...tr,trace:undefined},trace:tr.trace},null,1));
 fs.writeFileSync(path.join(__dirname,'resultado_anti_atrapalho.json'),JSON.stringify(out,null,1));
 console.log('FIM',JSON.stringify(out.porBots));})();
