'use strict';const{parentPort}=require('worker_threads');
const motor=require('./motor_v27_jitter.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149};
parentPort.on('message',job=>{try{
 const trace=job.trace?[]:null;
 const r=motor.run(job.seed,0,'atual',{...BASE,...job.cfg},trace);
 parentPort.postMessage({id:job.id,lote:job.lote,seed:job.seed,ok:!!r.ok,t:r.t,
  centro:r.centroDist!=null?r.centroDist:(r.metrics?r.metrics.centroDist:r.finalDist),
  posInicial:r.metrics?r.metrics.posInicial:null,posFinal:r.metrics?r.metrics.posFinal:null,
  falso:r.ok&&!(r.centroDist<=22)?1:0,trace});
}catch(e){parentPort.postMessage({id:job.id,lote:job.lote,seed:job.seed,error:String(e.stack||e)});}});
