'use strict';const{parentPort}=require('worker_threads');
const m=require('./motor_equipe.js');
parentPort.on('message',job=>{try{const trace=job.trace?[]:null;
 const r=m.run(job.seed,0,'atual',job.cfg,trace);
 parentPort.postMessage({id:job.id,bots:job.cfg.teamBots,seed:job.seed,ok:!!r.ok,t:r.t,
  centro:r.centroDist!=null?r.centroDist:null,sealT:r.team?r.team.sealT:null,
  sealLost:r.team?r.team.sealLost:0,slotsOk:r.team?r.team.slotsOk:0,
  jam:r.team?r.team.jam:null,linhaCompleta:!!r.linhaCompleta,trace});
}catch(e){parentPort.postMessage({id:job.id,bots:job.cfg.teamBots,seed:job.seed,error:String(e.stack||e)});}});
