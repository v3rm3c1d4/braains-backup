// Treino máximo frente C — evolutivo pop grande, 2 workers, checkpoints versionados.
// Física/speeds intactos (145/155 vs humano 140, zombie_env.js/agent inalterados em regra).
// Seeds: treino rotativas por geração (100000+), seleção hall-of-fame (300000+),
// validação inédita (400000+, 100/cenário) — nenhuma sobreposição entre conjuntos.
'use strict';
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const {Worker,isMainThread,parentPort}=require('worker_threads');
const {SPEC,defaults,clampP,evaluate}=require('./zombie_agent.js');
const {mulberry32}=require('./zombie_env.js');

const POP=+process.env.POP||80;
const GEN_CAP=+process.env.GEN_CAP||160;
const BUDGET_S=+process.env.BUDGET_S||1680;      // orçamento de treino (s)
const SEEDS_PER_SC=+process.env.SEEDS_PER_SC||5; // por indivíduo/geração
const WORKERS=2;
const OUT_DIR=process.env.OUT_DIR||__dirname;
const fitnessOf=r=>r.overall.reward+600*r.per[1].interceptRate+300*r.per[2].interceptRate-50*r.overall.meanStuck;

if(!isMainThread){
  parentPort.on('message',({id,params,seeds})=>{
    const r=evaluate(params,seeds);
    parentPort.postMessage({id,fitness:fitnessOf(r),overall:r.overall,per:r.per,
      episodes:seeds[1].length+seeds[2].length});});
}else{(async()=>{
  const runId=new Date().toISOString().replace(/[:.]/g,'-');
  const rng=mulberry32(20261216),keys=Object.keys(SPEC);
  const prev=JSON.parse(fs.readFileSync(path.join(__dirname,
    'relatorio_treino_2026-12-16T07-36-14-664Z.json'),'utf8'));
  const prevBest=clampP(prev.bestParams);
  const gauss=()=>(rng()+rng()+rng()-1.5)/1.5;
  const randP=()=>{const p={};for(const k of keys){const[a,b]=SPEC[k];p[k]=a+rng()*(b-a);}return p;};
  const mutate=(base,sigma)=>{const p={};for(const k of keys){const[lo,hi]=SPEC[k];
    p[k]=base[k]+gauss()*sigma*(hi-lo);}return clampP(p);};

  // população inicial: prevBest, defaults, mutações do prevBest (sigmas variados), aleatórios
  let pop=[prevBest,defaults()];
  for(let i=0;i<POP*0.45;i++)pop.push(mutate(prevBest,0.05+0.3*rng()));
  while(pop.length<POP)pop.push(randP());

  const workers=Array.from({length:WORKERS},()=>new Worker(__filename));
  let wid=0;const pending=new Map();
  workers.forEach(w=>w.on('message',m=>{pending.get(m.id)(m);pending.delete(m.id);}));
  const evalAll=async(list,seeds)=>{const res=new Array(list.length);let next=0;
    await Promise.all(workers.map(async w=>{while(next<list.length){const i=next++;
      res[i]=await new Promise(r=>{const id=wid++;pending.set(id,r);
        w.postMessage({id,params:list[i],seeds});});}}));
    return res;};

  const ckDir=path.join(OUT_DIR,'checkpoints');fs.mkdirSync(ckDir,{recursive:true});
  const hall=[];let totalEps=0,gen=0;
  const tStart=Date.now();
  console.log(`run ${runId} pop=${POP} workers=${WORKERS} seeds/ind=${SEEDS_PER_SC*2} budget=${BUDGET_S}s genCap=${GEN_CAP}`);
  for(gen=0;gen<GEN_CAP;gen++){
    const elapsed=(Date.now()-tStart)/1000;
    if(gen>0&&elapsed>BUDGET_S)break;
    // seeds rotativas inéditas por geração (nunca reusadas, nunca validação)
    const seeds={1:[],2:[]};
    for(const sc of[1,2])for(let i=0;i<SEEDS_PER_SC;i++)
      seeds[sc].push(100000+sc*10000+gen*SEEDS_PER_SC+i);
    const tg=Date.now();
    const res=await evalAll(pop,seeds);
    const genEps=res.reduce((s,r)=>s+r.episodes,0);totalEps+=genEps;
    const scored=pop.map((p,i)=>({p,fit:res[i].fitness,overall:res[i].overall,per:res[i].per}))
      .sort((a,b)=>b.fit-a.fit);
    for(const s of scored.slice(0,3))hall.push({params:s.p,fit:s.fit,gen});
    const ck={runId,generation:gen,params:scored[0].p,fitness:+scored[0].fit.toFixed(2),
      trainOverall:scored[0].overall,trainPer:scored[0].per,trainSeeds:seeds,
      pop:POP,workers:WORKERS,createdAt:new Date().toISOString()};
    ck.sha256=crypto.createHash('sha256').update(JSON.stringify(ck)).digest('hex');
    fs.writeFileSync(path.join(ckDir,`zombie_${runId}_gen${String(gen).padStart(3,'0')}.json`),
      JSON.stringify(ck,null,1));
    const gsec=(Date.now()-tg)/1000,el=(Date.now()-tStart)/1000;
    console.log(`gen ${gen} fit ${scored[0].fit.toFixed(0)} intercept ${(scored[0].overall.interceptRate*100).toFixed(0)}% `+
      `(1z ${(scored[0].per[1].interceptRate*100).toFixed(0)}% 3z ${(scored[0].per[2].interceptRate*100).toFixed(0)}%) `+
      `stuck ${scored[0].overall.meanStuck}s | ${genEps} eps ${gsec.toFixed(1)}s ${(genEps/gsec).toFixed(1)} eps/s | total ${totalEps} eps ${(totalEps/el).toFixed(1)} eps/s elapsed ${el.toFixed(0)}s`);
    // próxima geração: elite 8 + crossover/mutação + 4 imigrantes
    const frac=Math.min(1,el/BUDGET_S),sigma=0.22*(1-frac)+0.02;
    const elite=scored.slice(0,8).map(s=>s.p),newPop=[...elite];
    while(newPop.length<POP-4){
      const a=elite[Math.floor(rng()*elite.length)],b=elite[Math.floor(rng()*elite.length)],child={};
      for(const k of keys)child[k]=(rng()<0.5?a[k]:b[k])+gauss()*sigma*(SPEC[k][1]-SPEC[k][0]);
      newPop.push(clampP(child));}
    for(let i=0;i<4;i++)newPop.push(rng()<0.5?randP():mutate(prevBest,0.15+0.25*rng()));
    pop=newPop;
  }
  const trainSec=(Date.now()-tStart)/1000,generations=gen;
  console.log(`treino fim: ${generations} gerações, ${totalEps} eps, ${trainSec.toFixed(0)}s, ${(totalEps/trainSec).toFixed(2)} eps/s`);

  // Seleção final: hall-of-fame (top por fit, dedupe) + prevBest, em 40+40 seeds inéditas
  const seen=new Set(),cands=[];
  for(const h of[...hall].sort((a,b)=>b.fit-a.fit)){
    const k=keys.map(key=>h.params[key].toFixed(3)).join(',');
    if(seen.has(k))continue;seen.add(k);cands.push(h.params);
    if(cands.length>=10)break;}
  cands.push(prevBest);
  const selSeeds={1:[],2:[]};
  for(const sc of[1,2])for(let i=0;i<40;i++)selSeeds[sc].push(300000+sc*10000+i);
  const tSel=Date.now();
  const selRes=await evalAll(cands,selSeeds);
  const selEps=selRes.reduce((s,r)=>s+r.episodes,0);
  let bestIdx=0;selRes.forEach((r,i)=>{if(r.fitness>selRes[bestIdx].fitness)bestIdx=i;});
  const best=cands[bestIdx];
  console.log(`seleção: ${cands.length} candidatos x80 eps=${selEps} em ${((Date.now()-tSel)/1000).toFixed(1)}s `+
    `(${(selEps/((Date.now()-tSel)/1000)).toFixed(1)} eps/s) vencedor idx=${bestIdx} fit=${selRes[bestIdx].fitness.toFixed(0)} `+
    `intercept=${(selRes[bestIdx].overall.interceptRate*100).toFixed(1)}% (prevBest fit=${selRes[selRes.length-1].fitness.toFixed(0)})`);

  // Validação inédita: 100 seeds/cenário, mesmos seeds p/ defaults/prevBest/novoBest
  const valSeeds={1:[],2:[]};
  for(const sc of[1,2])for(let i=0;i<100;i++)valSeeds[sc].push(400000+sc*10000+i);
  const tVal=Date.now();
  const valRes=await evalAll([defaults(),prevBest,best],valSeeds);
  const valEps=valRes.reduce((s,r)=>s+r.episodes,0),valSec=(Date.now()-tVal)/1000;
  workers.forEach(w=>w.terminate());
  const names=['baselineDefaults','prevBest','newBest'];
  const validation={};
  names.forEach((n,i)=>validation[n]={overall:valRes[i].overall,per:valRes[i].per});
  const report={runId,pop:POP,generations,workers:WORKERS,seedsPerIndividual:SEEDS_PER_SC*2,
    episodesTrain:totalEps,trainSeconds:+trainSec.toFixed(1),
    throughputEpsPerSec:+(totalEps/trainSec).toFixed(2),
    selection:{candidates:cands.length,episodes:selEps,winnerIndex:bestIdx,
      winnerFitness:+selRes[bestIdx].fitness.toFixed(1),winnerOverall:selRes[bestIdx].overall,
      prevBestFitness:+selRes[selRes.length-1].fitness.toFixed(1)},
    validationSeedsPerScenario:100,validationEpisodes:valEps,
    validationSeconds:+valSec.toFixed(1),validationEpsPerSec:+(valEps/valSec).toFixed(2),
    validation,bestParams:best,prevBestParams:prevBest,
    speeds:{zombie:145,king:155,human:140},note:'validação inédita 400000+; treino 100000+ rotativo; seleção 300000+'};
  fs.writeFileSync(path.join(OUT_DIR,`relatorio_treino_max_${runId}.json`),JSON.stringify(report,null,1));
  const bestCk={runId,generation:'best',params:best,validation:validation.newBest,
    createdAt:new Date().toISOString()};
  bestCk.sha256=crypto.createHash('sha256').update(JSON.stringify(bestCk)).digest('hex');
  fs.writeFileSync(path.join(ckDir,`zombie_${runId}_best.json`),JSON.stringify(bestCk,null,1));
  console.log('FINAL',JSON.stringify(report,null,1));
})().catch(e=>{console.error(e);process.exit(1);});}
