'use strict';
// v29 equipe worker: 1 mundo Box2D por job, fisica/timestep intactos
const {parentPort}=require('worker_threads');
const m=require('./v29_equipe_taco.js');
parentPort.on('message',job=>{
  try{
    const trace=job.trace?[]:null;
    const r=m.run(job.seed,0,'atual',job.cfg,trace);
    parentPort.postMessage({id:job.id,seed:job.seed,ok:!!r.ok,t:r.t,
      centro:r.centroDist!=null?r.centroDist:(r.metrics?r.metrics.centroDist:null),
      sealT:r.team?r.team.sealT:null,lineFirstT:r.team?r.team.lineFirstT:null,
      slotsBeforeSeal:r.team?r.team.slotsBeforeSeal:null,
      slotsOk:r.team?r.team.slotsOk:0,
      slots:r.team?Object.fromEntries(Object.entries(r.team.slots).map(([k,v])=>[k,v.dist])):{},
      linhaCompleta:!!r.linhaCompleta,v29:r.team?r.team.v29:null,
      trace:trace||undefined});
  }catch(e){parentPort.postMessage({id:job.id,seed:job.seed,error:String(e&&e.stack||e)});}
});
