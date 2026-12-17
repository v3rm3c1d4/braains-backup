'use strict';const {parentPort}=require('worker_threads');
const m=require('./v34_reuniao_2camadas_arco.js');
parentPort.on('message',job=>{
  try{const r=m.run(job.seed,0,'atual',job.cfg,job.trace?[]:null);
    parentPort.postMessage({id:job.id,seed:job.seed,ok:!!r.ok,t:r.t,
      centro:r.centroDist!=null?r.centroDist:null,
      sealT:r.team?r.team.sealT:null,slotsOk:r.team?r.team.slotsOk:0,
      tip:r.team?r.team.tipStats:null,
      linhaCompleta:!!r.linhaCompleta});
  }catch(e){parentPort.postMessage({id:job.id,seed:job.seed,error:String(e&&e.stack||e)});}
});
