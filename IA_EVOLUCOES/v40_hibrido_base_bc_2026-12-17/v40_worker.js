'use strict';const {parentPort}=require('worker_threads');
const m=require('./v40_hibrido.js');const W=require('./v39_pesos.json');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1};
parentPort.on('message',job=>{try{
 const cfg={...(job.group===4?{...BASE,forceId:149}:BASE),...(job.kind==='hyb'?{hybridBC:W}:{})};
 const tr=job.trace?[]:null;const r=m.run(job.seed,job.group%4,'atual',cfg,tr);
 parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,kind:job.kind,ok:!!r.ok,t:r.t,
  centro:r.centroDist!=null?r.centroDist:(r.metrics?r.metrics.centroDist:null),door:r.door,
  chosenId:r.chosenId,bcTicks:r.metrics?r.metrics.bcTicks:0,trace:tr});
}catch(e){parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,kind:job.kind,error:String(e&&e.stack||e)});}});
