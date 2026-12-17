// Treino capacidade máxima Frente A: pop grande, muitas gerações, foco nível 3,
// paralelizado em worker_threads. Parte do melhor checkpoint, seeds novas,
// validação inédita separada (1002 episódios), checkpoints versionados.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const {mulberry32}=require('./etapa5_box_transport_env.js');
const {PARAM_SPEC,defaultParams,clampParams}=require('./etapa5_box_transport_agent.js');
const {evaluate}=require('./etapa5_box_transport_eval.js');

const KEYS=Object.keys(PARAM_SPEC);
const POP=96,GENS=60,ELITE=6,NW=4;
const TRAIN_SEEDS={1:[],2:[],3:[]},VAL_SEEDS={1:[],2:[],3:[]};
for(let i=0;i<120;i++)TRAIN_SEEDS[3].push(5500000+i);
for(const l of[1,2])for(let i=0;i<15;i++)TRAIN_SEEDS[l].push(5500000+l*1000+i);
for(const l of[1,2,3])for(let i=0;i<334;i++)VAL_SEEDS[l].push(4400000+l*10000+i);
const runId=new Date().toISOString().replace(/[:.]/g,'-');
const rnd=mulberry32(987654321);
const gauss=()=>(rnd()+rnd()+rnd()-1.5)*2;
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');

function mutate(p,scale){const q={...p};
  for(const k of KEYS){const s=PARAM_SPEC[k];
    if(rnd()<0.75)q[k]=p[k]+gauss()*(s.max-s.min)*scale;}
  return clampParams(q);}
function crossover(a,b){const q={};for(const k of KEYS)q[k]=rnd()<0.5?a[k]:b[k];return clampParams(q);}
function checkpoint(gen,best,fit,extra){
  const dir=path.join(__dirname,'checkpoints');fs.mkdirSync(dir,{recursive:true});
  const data={runId,generation:gen,params:best,fitness:+fit.toFixed(2),
    trainSeeds:TRAIN_SEEDS,createdAt:new Date().toISOString(),...extra};
  data.sha256=hash({params:best,generation:gen,runId});
  const file=path.join(dir,`etapa5_max2_${runId}_gen${String(gen).padStart(3,'0')}.json`);
  fs.writeFileSync(file,JSON.stringify(data,null,1));return file;}

const workers=Array.from({length:NW},()=>new Worker(path.join(__dirname,'etapa5_train_max_worker.js')));
let msgId=0;const pending=new Map();
workers.forEach(w=>w.on('message',m=>{pending.get(m.id)(m);pending.delete(m.id);}));
function evalParallel(pop){
  return Promise.all(pop.map((p,i)=>new Promise(res=>{
    const id=++msgId;pending.set(id,m=>res({p,f:m.fitness,perLevel:m.perLevel,overall:m.overall}));
    workers[i%NW].postMessage({id,params:p,seeds:TRAIN_SEEDS});})));}

(async()=>{
  const seedParams=JSON.parse(fs.readFileSync(process.env.ETAPA5_SEED_PARAMS,'utf8'));
  console.log('ANTES validação inédita 1002 eps (melhor checkpoint):');
  const before=evaluate(seedParams,VAL_SEEDS);
  console.log(JSON.stringify({perLevel:before.perLevel,overall:before.overall}));
  checkpoint(0,seedParams,0,{kind:'max-seed-best',validation:before.perLevel,validationOverall:before.overall});
  let pop=[seedParams];
  while(pop.length<POP*0.6)pop.push(mutate(seedParams,0.05));
  while(pop.length<POP*0.85)pop.push(mutate(seedParams,0.12));
  while(pop.length<POP)pop.push(mutate(defaultParams(),0.22));
  let bestEver=seedParams,bestFit=-Infinity;
  const t0=Date.now();
  for(let gen=1;gen<=GENS;gen++){
    TRAIN_SEEDS[3]=Array.from({length:120},(_,i)=>5500000+gen*1000+i); const scored=(await evalParallel(pop)).sort((a,b)=>b.f-a.f);
    if(scored[0].f>bestFit){bestFit=scored[0].f;bestEver=scored[0].p;}
    const scale=Math.max(0.008,0.07*Math.pow(0.965,gen));
    console.log(`gen ${gen}/${GENS} bestFit=${scored[0].f.toFixed(1)} nivel3=${scored[0].perLevel[3].successRate} median=${scored[POP>>1].f.toFixed(1)} mut=${scale.toFixed(3)} ${((Date.now()-t0)/1000).toFixed(0)}s`);
    checkpoint(gen,scored[0].p,scored[0].f,{kind:'max-generation-best',trainPerLevel:scored[0].perLevel});
    const next=scored.slice(0,ELITE).map(s=>s.p);
    while(next.length<POP){
      const pick=()=>{let b=null;for(let i=0;i<3;i++){const c=scored[Math.floor(rnd()*POP)];if(!b||c.f>b.f)b=c;}return b.p;};
      next.push(mutate(crossover(pick(),pick()),scale));}
    pop=next;
  }
  const after=evaluate(bestEver,VAL_SEEDS);
  const train=evaluate(bestEver,TRAIN_SEEDS);
  const ck=checkpoint(GENS+1,bestEver,bestFit,{kind:'max-final-best',
    validation:after.perLevel,validationOverall:after.overall,train:train.perLevel,
    beforeValidation:before.perLevel,beforeOverall:before.overall});
  const report={runId,pop:POP,generations:GENS,workers:NW,trainSeeds:TRAIN_SEEDS,
    validationSeeds:VAL_SEEDS,seedParams,
    before:{validation:before.perLevel,overall:before.overall},
    after:{params:bestEver,validation:after.perLevel,overall:after.overall,train:train.perLevel},
    checkpointFinal:ck,durationSec:+((Date.now()-t0)/1000).toFixed(1)};
  const rf=path.join(__dirname,`etapa5_relatorio_treino_max2_${runId}.json`);
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  console.log('DEPOIS validação:',JSON.stringify({perLevel:after.perLevel,overall:after.overall}));
  console.log('RELATORIO',rf);console.log('CHECKPOINT',ck);
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
