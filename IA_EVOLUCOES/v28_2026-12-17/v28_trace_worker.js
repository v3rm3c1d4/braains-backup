'use strict';
// v28 trace worker: 1 mundo Box2D por worker, grava trace p/ video. Fisica intacta.
const {parentPort}=require('worker_threads');
const fs=require('fs');
const m=require('./v28_equipe_linha.js');
parentPort.on('message',job=>{
  try{
    const trace=[];
    const r=m.run(job.seed,0,'atual',job.cfg,trace);
    const result={ok:!!r.ok,t:r.t,sealT:r.team?r.team.sealT:null,
      slotsOk:r.team?r.team.slotsOk:0,slots:r.team?r.team.slots:{},
      linhaCompleta:!!r.linhaCompleta,centro:r.centroDist!=null?r.centroDist:null};
    fs.writeFileSync(job.out,JSON.stringify({seed:job.seed,result,trace}));
    parentPort.postMessage({seed:job.seed,out:job.out,...result,
      slotsDist:Object.fromEntries(Object.entries(result.slots).map(([k,v])=>[k,v.dist]))});
  }catch(e){parentPort.postMessage({seed:job.seed,error:String(e&&e.stack||e)});}
});
