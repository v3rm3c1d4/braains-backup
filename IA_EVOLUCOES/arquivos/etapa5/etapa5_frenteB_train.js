// Frente B: treino evolutivo capacidade máxima (pop 64, 80 gerações, 4 workers).
'use strict';
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {makeScenarioB,EnvB}=require('./etapa5_frenteB_env.js');
const {PARAM_SPEC,defaultParams,clampParams,Agent}=require('./etapa5_box_transport_agent_v3.js');
const {mulberry32}=require('./etapa5_box_transport_env.js');
const MAX=60*75;
function runEp(params,level,seed){const env=new EnvB(makeScenarioB(level,seed));const ag=new Agent(params);
  let steps=0,lastCurrent=0;
  while(steps<MAX&&!env.success()){if(env.current!==lastCurrent){ag.reset();lastCurrent=env.current;}
    let cmd=ag.act(env);
    if(env.s.gap&&(env.agent.x-450)*(env.box.x-450)<0&&Math.abs(env.agent.x-450)>40){
      const gx=450,gy=env.s.gap.y,dx=gx-env.agent.x,dy=gy-env.agent.y,l=Math.hypot(dx,dy)||1;
      cmd={vx:dx/l*140,vy:dy/l*140,face:Math.atan2(dy,dx)};}
    env.step(cmd);steps++;}
  const rem=env.boxes.filter(b=>!b.done).reduce((a,b)=>a+Math.hypot(b.x-env.dest.x,b.y-env.dest.y),0);
  return {level,seed,success:env.success(),delivered:env.delivered(),total:env.boxes.length,
    time:+(steps/60).toFixed(1),stuck:ag.stuckEvents,remaining:Math.round(rem),
    reward:env.delivered()*1500+(env.success()?2000:0)-rem*1.2-steps/60*6-ag.stuckEvents*30};}
function evaluate(params,seeds){const eps=[];
  for(const l of[4,5])for(const s of seeds[l])eps.push(runEp(params,l,s));
  const per={};for(const l of[4,5]){const e=eps.filter(x=>x.level===l);
    per[l]={n:e.length,successRate:+(e.filter(x=>x.success).length/e.length).toFixed(3),
      deliveredRate:+(e.reduce((a,x)=>a+x.delivered,0)/e.reduce((a,x)=>a+x.total,0)).toFixed(3),
      avgTime:+(e.reduce((a,x)=>a+x.time,0)/e.length).toFixed(1)};}
  return {per,fitness:eps.reduce((a,x)=>a+x.reward,0),
    successRate:+(eps.filter(x=>x.success).length/eps.length).toFixed(3)};}

if(!isMainThread){parentPort.on('message',m=>{parentPort.postMessage({id:m.id,r:evaluate(m.params,m.seeds)});});}
else{(async()=>{
  const TRAIN={4:[],5:[]},VAL={4:[],5:[]};
  for(const l of[4,5]){for(let i=0;i<16;i++)TRAIN[l].push(440000+l*1000+i);
    for(let i=0;i<40;i++)VAL[l].push(880000+l*1000+i);}
  // seed inicial: melhor checkpoint existente
  const cks=fs.readdirSync('checkpoints').filter(f=>f.endsWith('.json')).sort();
  let seedParams=defaultParams(),bestFit=-1e18;
  for(const f of cks.slice(-30)){const d=JSON.parse(fs.readFileSync('checkpoints/'+f));
    if(d.fitness>bestFit){bestFit=d.fitness;seedParams=d.params;}}
  const base=evaluate(seedParams,VAL);
  console.log('BASELINE validação inédita',JSON.stringify(base));
  const rnd=mulberry32(424242);const POP=48,GENS=50,keys=Object.keys(PARAM_SPEC);
  let pop=[seedParams];
  while(pop.length<POP){const p={};for(const k of keys){const s=PARAM_SPEC[k];
    p[k]=seedParams[k]+(rnd()*2-1)*(s.max-s.min)*0.25;}pop.push(clampParams(p));}
  const workers=[0,1,2,3].map(()=>{const w=new Worker(__filename);w.setMaxListeners(100);return w;});
  let wid=0;const evalAsync=(params)=>new Promise(res=>{const id=wid++;const w=workers[id%4];
    const h=m=>{if(m.id===id){w.off('message',h);res(m.r);}};w.on('message',h);
    w.postMessage({id,params,seeds:TRAIN});});
  const runId=new Date().toISOString().replace(/[:.]/g,'-');
  let bestEver=null,bestEverFit=-1e18;
  for(let g=0;g<GENS;g++){
    const scored=await Promise.all(pop.map(async p=>({p,r:await evalAsync(p)})));
    scored.sort((a,b)=>b.r.fitness-a.r.fitness);
    const best=scored[0];
    if(best.r.fitness>bestEverFit){bestEverFit=best.r.fitness;bestEver=best.p;}
    const ck={runId,front:'B',generation:g,params:best.p,fitness:best.r.fitness,
      trainSuccess:best.r.successRate,createdAt:new Date().toISOString()};
    ck.sha256=crypto.createHash('sha256').update(JSON.stringify(ck)).digest('hex');
    fs.writeFileSync(`checkpoints/etapa5_frenteB_${runId}_gen${String(g).padStart(3,'0')}.json`,JSON.stringify(ck,null,1));
    if(g%10===0||g===GENS-1)console.log('gen',g,'fit',Math.round(best.r.fitness),'trainSuccess',best.r.successRate,JSON.stringify(best.r.per));
    const elite=scored.slice(0,8).map(s=>s.p);pop=[...elite];
    const mut=0.16*(1-g/GENS)+0.02;
    while(pop.length<POP){const a=elite[Math.floor(rnd()*elite.length)],b=elite[Math.floor(rnd()*elite.length)];
      const p={};for(const k of keys){const s=PARAM_SPEC[k];
        p[k]=(rnd()<0.5?a[k]:b[k])+(rnd()*2-1)*(s.max-s.min)*mut;}pop.push(clampParams(p));}
  }
  workers.forEach(w=>w.terminate());
  const fin=evaluate(bestEver,VAL);
  const report={runId,front:'B',pop:POP,gens:GENS,baselineVal:base,finalVal:fin,bestParams:bestEver};
  fs.writeFileSync(`etapa5_frenteB_relatorio_${runId}.json`,JSON.stringify(report,null,1));
  console.log('FINAL validação inédita',JSON.stringify(fin));
})();}
