// Treino evolutivo Etapa 5: população, gerações, seeds de treino separadas
// das seeds de validação inéditas. Checkpoints versionados, nunca apagados.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {mulberry32}=require('./etapa5_box_transport_env.js');
const {PARAM_SPEC,defaultParams,clampParams}=require('./etapa5_box_transport_agent.js');
const {evaluate}=require('./etapa5_box_transport_eval.js');

const KEYS=Object.keys(PARAM_SPEC);
const TRAIN_SEEDS={1:[],2:[],3:[]}, VAL_SEEDS={1:[],2:[],3:[]};
for(const l of [1,2,3]){for(let i=0;i<(l===3?80:10);i++)TRAIN_SEEDS[l].push(2200000+l*10000+i); // treino novo Frente A
                       for(let i=0;i<50;i++)VAL_SEEDS[l].push(2100000+i);}
const POP=40, GENS=80, ELITE=4;
const runId=new Date().toISOString().replace(/[:.]/g,'-');
const rnd=mulberry32(20261216);
const gauss=()=>(rnd()+rnd()+rnd()-1.5)*2;

function fitness(p){const r=evaluate(p,TRAIN_SEEDS);
  const minSucc=Math.min(r.perLevel[1].successRate,r.perLevel[2].successRate,r.perLevel[3].successRate);
  return r.overall.meanReward*0.5 + r.overall.successRate*900 + minSucc*900
    + r.perLevel[3].successRate*700 - r.overall.meanStuck*40;}
function mutate(p,scale){const q={...p};
  for(const k of KEYS){const s=PARAM_SPEC[k];
    if(rnd()<0.75) q[k]=p[k]+gauss()*(s.max-s.min)*scale;}
  return clampParams(q);}
function crossover(a,b){const q={};for(const k of KEYS)q[k]=rnd()<0.5?a[k]:b[k];return clampParams(q);}
function hash(o){return crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');}
function checkpoint(gen,best,fit,extra){
  const dir=path.join(__dirname,'checkpoints');fs.mkdirSync(dir,{recursive:true});
  const data={runId,generation:gen,params:best,fitness:+fit.toFixed(2),
    trainSeeds:TRAIN_SEEDS,createdAt:new Date().toISOString(),...extra};
  data.sha256=hash({params:best,generation:gen,runId});
  const file=path.join(dir,`etapa5_${runId}_gen${String(gen).padStart(3,'0')}.json`);
  fs.writeFileSync(file,JSON.stringify(data,null,1));
  return file;
}

// baseline (parâmetros padrão) em validação inédita
const baseline=defaultParams();
const baseVal=evaluate(baseline,VAL_SEEDS);
console.log('BASELINE validação:',JSON.stringify(baseVal.perLevel));
checkpoint(0,baseline,fitness(baseline),{kind:'baseline',validation:baseVal.perLevel});

let pop=[baseline];
try{const prev=JSON.parse(fs.readFileSync(process.env.ETAPA5_SEED_PARAMS,'utf8'));
  pop.push(prev); while(pop.length<POP*0.7) pop.push(mutate(prev,0.07));}catch(e){}
while(pop.length<POP) pop.push(mutate(baseline,0.22));
let bestEver=null,bestFit=-Infinity;
for(let gen=1;gen<=GENS;gen++){
  const scored=pop.map(p=>({p,f:fitness(p)})).sort((a,b)=>b.f-a.f);
  if(scored[0].f>bestFit){bestFit=scored[0].f;bestEver=scored[0].p;}
  const scale=Math.max(0.012,0.09*Math.pow(0.95,gen));
  console.log(`gen ${gen} bestFit=${scored[0].f.toFixed(1)} median=${scored[POP>>1].f.toFixed(1)} mutScale=${scale.toFixed(3)}`);
  checkpoint(gen,scored[0].p,scored[0].f,{kind:'generation-best'});
  const next=scored.slice(0,ELITE).map(s=>s.p);
  while(next.length<POP){
    const pick=()=>{let b=null;for(let i=0;i<3;i++){const c=scored[Math.floor(rnd()*POP)];if(!b||c.f>b.f)b=c;}return b.p;};
    next.push(mutate(crossover(pick(),pick()),scale));
  }
  pop=next;
}
const finalVal=evaluate(bestEver,VAL_SEEDS);
const finalTrain=evaluate(bestEver,TRAIN_SEEDS);
const ck=checkpoint(GENS+1,bestEver,bestFit,{kind:'final-best',
  validation:finalVal.perLevel,validationOverall:finalVal.overall,
  train:finalTrain.perLevel,baselineValidation:baseVal.perLevel});
const report={runId,pop:POP,generations:GENS,trainSeeds:TRAIN_SEEDS,validationSeeds:VAL_SEEDS,
  baseline:{params:baseline,validation:baseVal.perLevel,overall:baseVal.overall},
  trained:{params:bestEver,validation:finalVal.perLevel,overall:finalVal.overall,train:finalTrain.perLevel},
  checkpointFinal:ck};
fs.writeFileSync(path.join(__dirname,`etapa5_relatorio_treino_${runId}.json`),JSON.stringify(report,null,1));
console.log('TREINADO validação:',JSON.stringify(finalVal.perLevel));
console.log('TREINADO geral:',JSON.stringify(finalVal.overall));
console.log('BASELINE geral:',JSON.stringify(baseVal.overall));
console.log('params:',JSON.stringify(bestEver));
