// Treino evolutivo frente C — 4 workers, checkpoints versionados, validação inédita.
'use strict';
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {SPEC,defaults,clampP,evaluate}=require('./zombie_agent.js');
const {mulberry32}=require('./zombie_env.js');
const TRAIN={1:[],2:[]},VAL={1:[],2:[]};
for(const s of[1,2]){for(let i=0;i<5;i++)TRAIN[s].push(5000+s*1000+i);
  for(let i=0;i<40;i++)VAL[s].push(90000+s*1000+i);}
if(!isMainThread){
  parentPort.on('message',({id,params})=>{
    const r=evaluate(params,TRAIN);
    parentPort.postMessage({id,fitness:r.overall.reward+ r.overall.interceptRate*500,overall:r.overall});});
}else{(async()=>{
  const POP=24,GEN=35,runId=new Date().toISOString().replace(/[:.]/g,'-');
  const rng=mulberry32(4242),keys=Object.keys(SPEC);
  const randP=()=>{const p={};for(const k of keys){const[a,b]=SPEC[k];p[k]=a+rng()*(b-a);}return p;};
  let pop=[defaults(),...Array.from({length:POP-1},randP)];
  const workers=Array.from({length:4},()=>new Worker(__filename));
  let wid=0;const pending=new Map();
  workers.forEach(w=>w.on('message',m=>{pending.get(m.id)(m);pending.delete(m.id);}));
  const evalAll=async list=>{const res=new Array(list.length);let next=0;
    await Promise.all(workers.map(async w=>{while(next<list.length){const i=next++;
      res[i]=await new Promise(res2=>{const id=wid++;pending.set(id,res2);w.postMessage({id,params:list[i]});});}}));
    return res;};
  const baseVal=evaluate(defaults(),VAL);
  console.log('baseline val',JSON.stringify(baseVal.overall));
  let bestEver=null,bestFit=-Infinity;
  for(let g=0;g<GEN;g++){
    const res=await evalAll(pop);
    const scored=pop.map((p,i)=>({p,fit:res[i].fitness,overall:res[i].overall})).sort((a,b)=>b.fit-a.fit);
    if(scored[0].fit>bestFit){bestFit=scored[0].fit;bestEver=scored[0].p;}
    const ck={runId,generation:g,params:scored[0].p,fitness:+scored[0].fit.toFixed(2),
      trainOverall:scored[0].overall,trainSeeds:TRAIN,createdAt:new Date().toISOString()};
    ck.sha256=crypto.createHash('sha256').update(JSON.stringify(ck)).digest('hex');
    fs.writeFileSync(path.join(__dirname,'checkpoints',`zombie_${runId}_gen${String(g).padStart(3,'0')}.json`),JSON.stringify(ck,null,1));
    console.log(`gen ${g} fit ${scored[0].fit.toFixed(0)} intercept ${(scored[0].overall.interceptRate*100).toFixed(0)}% stuck ${scored[0].overall.meanStuck}s`);
    const elite=scored.slice(0,6).map(s=>s.p),sigma=0.25*(1-g/GEN)+0.03,newPop=[...elite];
    const gauss=()=>(rng()+rng()+rng()-1.5)/1.5;
    while(newPop.length<POP){
      const a=elite[Math.floor(rng()*elite.length)],b=elite[Math.floor(rng()*elite.length)],child={};
      for(const k of keys){const[lo,hi]=SPEC[k];child[k]=(rng()<0.5?a[k]:b[k])+gauss()*sigma*(hi-lo);}
      newPop.push(clampP(child));}
    pop=newPop;
  }
  workers.forEach(w=>w.terminate());
  const finalVal=evaluate(bestEver,VAL);
  const report={runId,pop:POP,generations:GEN,episodesTrain:POP*GEN*10,
    baselineVal:baseVal.overall,baselinePer:baseVal.per,
    trainedVal:finalVal.overall,trainedPer:finalVal.per,bestParams:bestEver};
  fs.writeFileSync(path.join(__dirname,`relatorio_treino_${runId}.json`),JSON.stringify(report,null,1));
  console.log('FINAL',JSON.stringify(report,null,1));
})();}
