'use strict';const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const base={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,centerAlign:1,generic14:1};
const VARIANTS={
 g14:{...base,cardinalDir:1},
 g14ign:{...base,ignoreBlockers:1},
 g14ignFast:{...base,ignoreBlockers:1,pushMax:95,pushGain:1.2,latMax:40,latGain:1.2,replanT:3.5},
 g14nr:{...base,replanT:999},
 g14ignnr:{...base,ignoreBlockers:1,replanT:999},
 g14nrfast:{...base,replanT:999,pushMax:120,pushGain:2,latMax:50,latGain:2,faceRate:1.2},
 g14greedy:{...base,replanT:5,greedy14:1,ignoreBlockers:1,noPivot14:1,pushMax:95,pushGain:1.4,latMax:45,latGain:1.4},
 g14direct:{...base,replanT:999,directDoor:1},
 g14dg:{...base,replanT:999,directDoor:1,greedy14:1,ignoreBlockers:1,noPivot14:1,pushMax:95,pushGain:1.4,latMax:45,latGain:1.4},
 g14dfast:{...base,replanT:999,directDoor:1,pushMax:110,pushGain:1.8,latMax:50,latGain:1.8,faceRate:1.2},
 g14dnp:{...base,replanT:999,directDoor:1,noPivot14:1},
 g14axis:{...base,replanT:999,axisWp:1},
 g14dc:{...base,replanT:999,directDoor:1,centerLat:42,centerLatOut:55,centerAlong:340},
 g14dag:{...base,replanT:999,directDoor:1,axisGrande:1},
 g14fast:{...base,pushMax:95,pushGain:1.2,latMax:40,latGain:1.2,replanT:3.5},
 zona2:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:2},
 zona1:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1},
 zona3:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:3},
 zona2r:{...base,replanT:5,directDoor:1,zona16:1,zonaTiles:2},
 zona2g:{...base,replanT:5,directDoor:1,zona16:1,zonaTiles:2,greedy14:1,ignoreBlockers:1,noPivot14:1,pushMax:95,pushGain:1.4,latMax:45,latGain:1.4},
 zona1ap:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,approach:1},
 zona1so:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standOff:28},
 dirap:{...base,replanT:999,directDoor:1,approach:1},
 zona1ap2:{...base,replanT:5,directDoor:1,zona16:1,zonaTiles:1,approach:1,greedy14:1},
 zona1sf:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1},
 dirsf:{...base,replanT:999,directDoor:1,standFree16:1},
 zona2sf:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:2,standFree16:1},
 zona1sfr:{...base,replanT:5,directDoor:1,zona16:1,zonaTiles:1,standFree16:1},
 zona1sfc:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,cardinalDir:1},
 zona1sfr3:{...base,replanT:3,directDoor:1,zona16:1,zonaTiles:1,standFree16:1},
 zona1sfnp:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,noPivot14:1},
 zona1sffast:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,pushMax:110,pushGain:1.8,latMax:50,latGain:1.8,faceRate:1.2},
 zona1sffnp:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,noPivot14:1,pushMax:110,pushGain:1.8,latMax:50,latGain:1.8,faceRate:1.2},
 zona1sffr3:{...base,replanT:3,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,pushMax:110,pushGain:1.8,latMax:50,latGain:1.8,faceRate:1.2},
 zona1sff140:{...base,replanT:999,directDoor:1,zona16:1,zonaTiles:1,standFree16:1,pushMax:140,pushGain:2.4,latMax:60,latGain:2.4,faceRate:1.6},
};
const variant=process.argv[2]||'g14ign', n=+(process.argv[3]||25), seedOff=+(process.argv[4]||0);
const cfg=VARIANTS[variant]; if(!cfg)throw new Error('variant '+variant);
const LOTES=[
 {nome:'grande_aleatoria',room:0,n,seed:910100000+seedOff,cfg:{...cfg,forceId:149,scatter:1,scatterRot:1}},
 {nome:'normal_821',room:0,n,seed:911100000+seedOff,cfg:{...cfg,forceId:153,scatter:1}},
 {nome:'normal_2314',room:1,n,seed:912100000+seedOff,cfg:{...cfg,forceId:68,scatter:1}},
 {nome:'normal_2942',room:2,n,seed:913100000+seedOff,cfg:{...cfg,forceId:92,scatter:1}},
];
async function rodar(jobs){const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);if(res.length%25===0)console.log(res.length+'/'+jobs.length,Math.round((Date.now()-t0)/1000)+'s');next();});next();})));
 ws.forEach(w=>w.terminate());return{res,segundos:+((Date.now()-t0)/1000).toFixed(1)};}
(async()=>{const jobs=[];let id=0;
 for(const l of LOTES)for(let i=0;i<l.n;i++)jobs.push({id:id++,lote:l.nome,room:l.room,seed:l.seed+i,cfg:l.cfg,trace:true});
 const{res,segundos}=await rodar(jobs);
 const out={quando:new Date().toISOString(),variant,n,seedOff,mundos:2,segundos,
  nota:'Etapa16 transporte zona pre-empurro consenso mesa + linha centro v27, cerebro unico todos iguais: planejador sokoban generico+replan, direcao cardinal, linha centro v27, sem rota decorada grande, sem classes. Fisica original speed140 weld12x42 dt1/60 falso0.',
  lotes:{},tracesSucesso:{}};
 for(const l of LOTES){const a=res.filter(r=>r.lote===l.nome).sort((x,y)=>x.seed-y.seed);
  const cs=a.map(r=>r.centro).sort((x,y)=>x-y);
  out.lotes[l.nome]={n:a.length,seedBase:l.seed,selo:a.filter(r=>r.ok).length,
   centroMediano:cs[Math.floor(cs.length/2)],erros:a.filter(r=>r.error).length,
   eps:a.map(r=>({seed:r.seed,ok:r.ok,centro:r.centro,t:r.t,scatter:r.scatter,error:r.error||null}))};
  out.tracesSucesso[l.nome]=a.filter(r=>r.ok).slice(0,3).map(r=>({seed:r.seed,t:r.t,centro:r.centro,scatter:r.scatter,trace:r.trace}));
  console.log(l.nome,out.lotes[l.nome].selo+'/'+a.length,'centroMed',out.lotes[l.nome].centroMediano);}
 const fn=`resultado_${variant}_${n}_${seedOff}.json`;
 fs.writeFileSync(path.join(__dirname,fn),JSON.stringify(out,null,1));console.log(fn,segundos+'s');
})();
