// Worker treino max3 (frente nível 3): avalia 1 indivíduo, fitness moldado
// por episódio. Mundos intercalados (WORLDS, padrão 4 — config A do bench
// bench_otimizacao/, melhor eps/min entre A-D). Física idêntica: Env.step
// dt=1/60 + Agent.act, mesmos seeds/params => mesmo fitness (verificado).
'use strict';
const {parentPort}=require('worker_threads');
const {makeScenario,Env}=require('./etapa5_box_transport_env.js');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {aggregate,MAX_STEPS}=require('./etapa5_box_transport_eval.js');
const WORLDS=+(process.env.WORLDS||4);
function runBatched(params,seeds){
  const jobs=[];
  for(const lv of [1,2,3])for(const s of seeds[lv])jobs.push({level:lv,seed:s});
  const eps=new Array(jobs.length);
  let idx=0,active=[];
  const spawn=()=>{if(idx>=jobs.length)return null;const i=idx++,j=jobs[i];
    return {i,level:j.level,seed:j.seed,steps:0,
      env:new Env(makeScenario(j.level,j.seed)),agent:new Agent(params)};};
  for(let i=0;i<WORLDS;i++){const w=spawn();if(w)active.push(w);}
  while(active.length){
    const next=[];
    for(const w of active){
      if(w.steps<MAX_STEPS&&!w.env.success()){
        w.env.step(w.agent.act(w.env));w.steps++;next.push(w);
      }else{
        const env=w.env,agent=w.agent,success=env.success();
        const finalDistance=env.boxDist();
        const wasted=Math.max(0,env.pathLen-env.initBoxDist);
        const reward=(success?1000:0)+(env.initBoxDist-finalDistance)*2
          -w.steps/60*4-env.collisions*1.5-agent.stuckEvents*25-wasted*0.05;
        eps[w.i]={level:w.level,seed:w.seed,success,
          time:+(w.steps/60).toFixed(2),collisions:env.collisions,
          stuck:agent.stuckEvents,repositions:agent.repositions,
          wasted:Math.round(wasted),finalDistance:Math.round(finalDistance),
          reward:+reward.toFixed(1)};
        const nw=spawn();if(nw)next.push(nw);
      }
    }
    active=next;
  }
  const perLevel={};
  for(const lv of [1,2,3])perLevel[lv]=aggregate(eps.filter(e=>e.level===lv));
  return {perLevel,overall:aggregate(eps),episodes:eps};
}
parentPort.on('message',({id,params,seeds})=>{
  const r=runBatched(params,seeds);
  const l3=r.episodes.filter(e=>e.level===3);
  const shaped=l3.reduce((s,e)=>s+(e.success?1000:0)
    -Math.min(e.finalDistance,250)*1.2-e.time*1.5-e.stuck*15-e.collisions*2,0)/(l3.length||1);
  const fitness=shaped+250*(r.perLevel[1].successRate+r.perLevel[2].successRate);
  parentPort.postMessage({id,fitness,perLevel:r.perLevel,overall:r.overall,
    failSeeds3:l3.filter(e=>!e.success).map(e=>e.seed)});
});
