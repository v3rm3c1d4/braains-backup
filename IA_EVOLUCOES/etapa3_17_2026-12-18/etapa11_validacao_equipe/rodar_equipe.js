'use strict';const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,twoLayers:1,tipOrbit:3,jamHold:1};
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker_equipe.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);console.log('equipe',res.length+'/'+jobs.length,'bots',m.bots,'seed',m.seed,'selo',m.sealT,'slots',m.slotsOk,'cob',m.jam?m.jam.atras.coberturaPct:null);next();});next();})));
 ws.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
(async()=>{const mode=process.argv[2]||'bench';let jobs=[];
 if(mode==='trace'){const bots=+process.argv[3],seed=+process.argv[4];
  jobs=[{id:0,seed,cfg:{...BASE,teamBots:bots},trace:true}];}
 else{let id=0;for(const bots of[2,3,4])for(let i=0;i<6;i++)
  jobs.push({id:id++,seed:884700000+i,cfg:{...BASE,teamBots:bots}});}
 const{res,segundos}=await rodar(jobs);
 if(mode==='trace'){fs.writeFileSync(path.join(__dirname,'trace_equipe.json'),JSON.stringify({result:res[0],trace:res[0].trace},null,1));
  console.log('trace',res[0].trace.length,res[0]);return;}
 const out={quando:new Date().toISOString(),mundos:2,segundos,base:'v27 grande + v35 jamHold equipe (Etapa8 outras salas separadas)',
  criterio:'selo centro<=22; barricada completa=linhaCompleta slots4/4; cobertura atras jam reportada',porBots:{}};
 for(const bots of[2,3,4]){const a=res.filter(r=>r.bots===bots).sort((x,y)=>x.seed-y.seed);
  const avg=f=>+(a.reduce((s,r)=>s+f(r),0)/a.length).toFixed(1);
  out.porBots[bots]={n:a.length,selou:a.filter(r=>r.sealT!=null).length,
   linhaCompleta:a.filter(r=>r.linhaCompleta).length,slots:a.reduce((s,r)=>s+(r.slotsOk||0),0),
   coberturaAtrasMedia:avg(r=>r.jam?r.jam.atras.coberturaPct:0),
   gapAtrasMedio:avg(r=>r.jam?r.jam.atras.gapPx:0),
   extrasAtras:a.reduce((s,r)=>s+(r.jam?r.jam.extrasAtras:0),0),
   camadasCompletas:a.reduce((s,r)=>s+(r.jam?r.jam.camadasCompletas:0),0),
   falso:a.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
   erros:a.filter(r=>r.error).length,
   porSeed:a.map(r=>({seed:r.seed,sealT:r.sealT,centro:r.centro,slots:r.slotsOk,
    cobertura:r.jam?r.jam.atras.coberturaPct:null,gap:r.jam?r.jam.atras.gapPx:null,
    extras:r.jam?r.jam.extrasAtras:null,camadas:r.jam?r.jam.camadasCompletas:null,error:r.error||null}))};
  console.log(bots,'bots',JSON.stringify(out.porBots[bots]));}
 fs.writeFileSync(path.join(__dirname,'resultado_equipe_etapa11.json'),JSON.stringify(out,null,1));
})();
