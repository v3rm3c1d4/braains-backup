'use strict';
const {parentPort}=require('worker_threads');
const m=require('./v27_motor_box2d.js');
parentPort.on('message',job=>{
  try{const r=m.run(job.seed,job.room||0,'atual',job.cfg);
    parentPort.postMessage({id:job.id,seed:job.seed,ok:!!r.ok,t:r.t,centro:r.centroDist});
  }catch(e){parentPort.postMessage({id:job.id,seed:job.seed,error:String(e&&e.stack||e)});}
});
