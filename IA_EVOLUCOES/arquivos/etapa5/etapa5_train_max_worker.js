'use strict';
const {parentPort,workerData}=require('worker_threads');
const {evaluate}=require('./etapa5_box_transport_eval.js');
parentPort.on('message',({id,params,seeds})=>{
  const r=evaluate(params,seeds);
  const minSucc=Math.min(r.perLevel[1].successRate,r.perLevel[2].successRate,r.perLevel[3].successRate);
  const fitness=r.perLevel[3].successRate*4000+r.overall.successRate*1000+minSucc*1000
    +r.perLevel[3].meanReward*0.3-r.perLevel[3].meanStuck*60-r.perLevel[3].meanTime*5;
  parentPort.postMessage({id,fitness,perLevel:r.perLevel,overall:r.overall});
});
