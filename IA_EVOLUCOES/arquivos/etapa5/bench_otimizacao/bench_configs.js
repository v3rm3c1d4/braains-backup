// Benchmark configs treino (ordem ChatGPT): A 2w4mundos B 2w8 C 2w12 D 3w12
// Mesmos seeds/params em todas, 3 reps ordem rotativa, fisica intacta,
// resourceLimits RAM por worker. Metrica: episodios uteis/min (resultado
// identico entre configs = determinismo verificado).
'use strict';
const fs=require('fs'),path=require('path');
const {Worker}=require('worker_threads');
const {mulberry32}=require('../etapa5_box_transport_env.js');
const {PARAM_SPEC,clampParams}=require('../etapa5_box_transport_agent.js');
const champ=JSON.parse(fs.readFileSync(path.join(__dirname,
  '../checkpoints/etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json'))).params;
// 24 individuos deterministicos (campeao + mutacoes seed fixa)
const rnd=mulberry32(777);
const inds=[champ];
while(inds.length<24){const q={...champ};
  for(const k in PARAM_SPEC){const s=PARAM_SPEC[k];
    q[k]=champ[k]+(rnd()*2-1)*(s.max-s.min)*0.05;}
  inds.push(clampParams(q));}
// seeds identicos p/ todas configs (faixa bench 51M, fora treino/dev/val)
const seeds={1:[],2:[],3:[]};
for(let i=0;i<6;i++){seeds[1].push(51000000+i);seeds[2].push(51100000+i);}
for(let i=0;i<64;i++)seeds[3].push(51200000+i);
const jobs=[];
for(const p of inds)for(const lv of [1,2,3])for(const s of seeds[lv])
  jobs.push({params:p,level:lv,seed:s});
const CONFIGS=process.env.CONFIGS?JSON.parse(process.env.CONFIGS)
  :[{id:'A',workers:2,worlds:4},{id:'B',workers:2,worlds:8},
    {id:'C',workers:2,worlds:12},{id:'D',workers:3,worlds:12}];
const RAM_MB=256;
async function runConfig(cfg){
  const chunks=Array.from({length:cfg.workers},()=>[]);
  jobs.forEach((j,i)=>chunks[i%cfg.workers].push(j));
  let peakRSS=0;
  const sampler=setInterval(()=>{peakRSS=Math.max(peakRSS,process.memoryUsage().rss);},20);
  const t0=Date.now();
  const parts=await Promise.all(chunks.map(chunk=>new Promise((res,rej)=>{
    const w=new Worker(path.join(__dirname,'bench_worker.js'),
      {resourceLimits:{maxOldGenerationSizeMb:RAM_MB,maxYoungGenerationSizeMb:32}});
    w.on('message',m=>{w.terminate();res(m);});
    w.on('error',rej);
    w.postMessage({jobs:chunk,worlds:cfg.worlds});
  })));
  clearInterval(sampler);
  const wallMs=Date.now()-t0;
  const done=parts.reduce((s,p)=>s+p.done,0);
  const succ=parts.reduce((s,p)=>s+p.succ,0);
  const rewardSum=+parts.reduce((s,p)=>s+p.rewardSum,0).toFixed(1);
  const stepsSum=parts.reduce((s,p)=>s+p.stepsSum,0);
  return {config:cfg.id,workers:cfg.workers,worlds:cfg.worlds,wallMs,done,succ,
    rewardSum,stepsSum,epsPerMin:+(done/(wallMs/60000)).toFixed(1),
    stepsPerSec:Math.round(stepsSum/(wallMs/1000)),
    peakRSSMB:Math.round(peakRSS/1048576),
    workerHeapMB:parts.map(p=>p.heapMB)};
}
(async()=>{
  console.log(`jobs/rep=${jobs.length} (24 ind x 76 eps) RAM/worker=${RAM_MB}MB`);
  const results=[];
  for(let rep=0;rep<3;rep++){
    const order=CONFIGS.slice(rep).concat(CONFIGS.slice(0,rep));
    for(const cfg of order){
      const r=await runConfig(cfg); r.rep=rep+1; results.push(r);
      console.log(`rep${rep+1} ${r.config} ${r.workers}w x ${r.worlds}mundos: `+
        `${r.wallMs}ms ${r.epsPerMin} eps/min succ=${r.succ}/${r.done} `+
        `reward=${r.rewardSum} peakRSS=${r.peakRSSMB}MB heapW=${r.workerHeapMB}`);
    }
  }
  // determinismo: succ/reward/steps identicos em todas
  const ref=results[0];
  const deterministic=results.every(r=>r.succ===ref.succ&&
    r.rewardSum===ref.rewardSum&&r.stepsSum===ref.stepsSum&&r.done===ref.done);
  const summary=CONFIGS.map(cfg=>{
    const rs=results.filter(r=>r.config===cfg.id);
    const mean=k=>+(rs.reduce((s,r)=>s+r[k],0)/rs.length).toFixed(1);
    return {config:cfg.id,workers:cfg.workers,worlds:cfg.worlds,
      meanWallMs:mean('wallMs'),meanEpsPerMin:mean('epsPerMin'),
      minEpsPerMin:Math.min(...rs.map(r=>r.epsPerMin)),
      maxEpsPerMin:Math.max(...rs.map(r=>r.epsPerMin)),
      meanPeakRSSMB:mean('peakRSSMB')};
  }).sort((a,b)=>b.meanEpsPerMin-a.meanEpsPerMin);
  console.log('deterministico:',deterministic);
  console.log(JSON.stringify(summary,null,1));
  const out={createdAt:new Date().toISOString(),jobsPerRep:jobs.length,
    ramLimitMBperWorker:RAM_MB,deterministic,summary,results,
    note:'VM sob contencao de outras frentes paralelas durante o bench'};
  const file=path.join(__dirname,
    `bench_resultado_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(file,JSON.stringify(out,null,1));
  console.log('salvo',file);
})();
