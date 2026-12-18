'use strict';const{parentPort}=require('worker_threads');const m=require('./motor.js');
parentPort.on('message',job=>{try{const trace=job.trace?[]:null;
 const r=m.run(job.seed,0,'atual',job.cfg,trace);
 parentPort.postMessage({id:job.id,bots:job.cfg.teamBots,seed:job.seed,ok:!!r.ok,t:r.t,
  sealT:r.team?r.team.sealT:null,slotsOk:r.team?r.team.slotsOk:null,jam:r.team?r.team.jam:null,
  coord:r.team?r.team.coord:null,linhaCompleta:!!r.linhaCompleta,
  falso:r.ok&&!(r.centroDist<=22)?1:0,trace});
}catch(e){parentPort.postMessage({id:job.id,bots:job.cfg.teamBots,seed:job.seed,error:String(e.stack||e)});}});
