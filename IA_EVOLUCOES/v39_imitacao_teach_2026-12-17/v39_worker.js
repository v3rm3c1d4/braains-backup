'use strict';const {parentPort}=require('worker_threads');
const m=require('./v38_curriculo.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1};
parentPort.on('message',job=>{
 try{
  let r;
  if(job.kind==='bc'){const bc=require('./v39_bc.js');r=bc.runBC(job.seed,job.group,job.weights,job.trace?[]:null);}
  else{const cfg=job.group===4?{...BASE,forceId:149}:BASE;const tr=job.trace?[]:null;
   r=m.run(job.seed,job.group%4,'atual',cfg,tr);r={ok:!!r.ok,t:r.t,centro:r.centroDist!=null?r.centroDist:null,door:r.door,chosenId:r.chosenId,trace:tr};}
  parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,...r});
 }catch(e){parentPort.postMessage({id:job.id,seed:job.seed,group:job.group,error:String(e&&e.stack||e)});}
});
