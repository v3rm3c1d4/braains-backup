// Avaliação: episódios com seeds, métricas por episódio e agregadas.
'use strict';
const {makeScenario,Env}=require('./etapa5_box_transport_env.js');
const {Agent}=require('./etapa5_box_transport_agent.js');
const MAX_STEPS=60*35; // 35 s por episódio

function runEpisode(params,level,seed){
  const env=new Env(makeScenario(level,seed));
  const agent=new Agent(params);
  let steps=0;
  while(steps<MAX_STEPS && !env.success()){env.step(agent.act(env));steps++;}
  const success=env.success();
  const finalDistance=env.boxDist();
  const wasted=Math.max(0,env.pathLen-env.initBoxDist); // movimento além do mínimo teórico
  const reward=(success?1000:0)
    + (env.initBoxDist-finalDistance)*2
    - steps/60*4 - env.collisions*1.5 - agent.stuckEvents*25 - wasted*0.05;
  return {level,seed,success,time:+(steps/60).toFixed(2),collisions:env.collisions,
    stuck:agent.stuckEvents,repositions:agent.repositions,
    wasted:Math.round(wasted),finalDistance:Math.round(finalDistance),
    reward:+reward.toFixed(1)};
}
function evaluate(params,seedsByLevel){
  const perLevel={},all=[];
  for(const level of [1,2,3]){
    const eps=seedsByLevel[level].map(s=>runEpisode(params,level,s));
    all.push(...eps);
    perLevel[level]=aggregate(eps);
  }
  return {perLevel,overall:aggregate(all),episodes:all};
}
function aggregate(eps){
  const n=eps.length||1;
  const mean=k=>+(eps.reduce((s,e)=>s+e[k],0)/n).toFixed(2);
  return {n,successRate:+(eps.filter(e=>e.success).length/n).toFixed(3),
    meanTime:mean('time'),meanCollisions:mean('collisions'),meanStuck:mean('stuck'),
    meanWasted:mean('wasted'),meanFinalDistance:mean('finalDistance'),meanReward:mean('reward')};
}
module.exports={runEpisode,evaluate,aggregate,MAX_STEPS};
if(require.main===module){
  const {defaultParams}=require('./etapa5_box_transport_agent.js');
  const seeds={1:[1,2,3,4,5],2:[1,2,3,4,5],3:[1,2,3,4,5]};
  console.log(JSON.stringify(evaluate(defaultParams(),seeds).perLevel,null,1));
}
