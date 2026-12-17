// Worker benchmark: processa jobs (params,level,seed) em lotes de W mundos
// intercalados passo a passo. Fisica identica: Env.step dt=1/60, Agent.act.
'use strict';
const {parentPort,workerData}=require('worker_threads');
const {makeScenario,Env}=require('../etapa5_box_transport_env.js');
const {Agent}=require('../etapa5_box_transport_agent.js');
const MAX_STEPS=60*35;
function finish(env,agent,steps){
  const success=env.success(),finalDistance=env.boxDist();
  const wasted=Math.max(0,env.pathLen-env.initBoxDist);
  const reward=(success?1000:0)+(env.initBoxDist-finalDistance)*2
    -steps/60*4-env.collisions*1.5-agent.stuckEvents*25-wasted*0.05;
  return {success,reward:+reward.toFixed(1),steps};
}
parentPort.on('message',({jobs,worlds})=>{
  const t0=process.hrtime.bigint();
  let idx=0,succ=0,rewardSum=0,stepsSum=0,done=0;
  let active=[];
  const spawn=()=>{ if(idx>=jobs.length)return null;
    const j=jobs[idx++];
    return {env:new Env(makeScenario(j.level,j.seed)),
            agent:new Agent(j.params),steps:0}; };
  for(let i=0;i<worlds;i++){const w=spawn();if(w)active.push(w);}
  while(active.length){
    const next=[];
    for(const w of active){
      if(w.steps<MAX_STEPS && !w.env.success()){
        w.env.step(w.agent.act(w.env)); w.steps++; next.push(w);
      }else{
        const r=finish(w.env,w.agent,w.steps);
        succ+=r.success?1:0; rewardSum+=r.reward; stepsSum+=r.steps; done++;
        const nw=spawn(); if(nw)next.push(nw);
      }
    }
    active=next;
  }
  const ms=Number(process.hrtime.bigint()-t0)/1e6;
  parentPort.postMessage({done,succ,rewardSum:+rewardSum.toFixed(1),stepsSum,ms,
    heapMB:Math.round(process.memoryUsage().heapUsed/1048576)});
});
