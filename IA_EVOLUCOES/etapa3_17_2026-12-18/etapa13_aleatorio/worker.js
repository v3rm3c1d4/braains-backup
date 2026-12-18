const{parentPort}=require('worker_threads');
const motor=require('./motor_aleatorio.js');
parentPort.on('message',j=>{
 try{const trace=j.trace?[]:null;
  const r=motor.run(j.seed,j.room,'atual',j.cfg,trace);
  parentPort.postMessage({id:j.id,lote:j.lote,seed:j.seed,ok:r.ok,t:r.t,
   centro:r.metrics?r.metrics.centroDist:r.finalDist,
   scatter:r.metrics?r.metrics.scatter:null,trace});
 }catch(e){parentPort.postMessage({id:j.id,lote:j.lote,seed:j.seed,ok:false,error:String(e&&e.stack||e)});}
});
