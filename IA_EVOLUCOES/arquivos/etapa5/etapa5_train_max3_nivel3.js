// Treino máximo frente nível 3 (max3): pop 128, 2 workers, seeds rotativas
// nunca repetidas por geração, sigma auto-adaptativo, hall-of-fame reavaliado
// em dev comum (anti winner's-curse), seleção final em dev2 1000 eps nível3,
// validação inédita final 1000 eps nível3 + 250/250 níveis 1/2.
// Env/agente/física originais intactos; só parâmetros do controlador evoluem.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const {mulberry32}=require('./etapa5_box_transport_env.js');
const {PARAM_SPEC,defaultParams,clampParams}=require('./etapa5_box_transport_agent.js');

const KEYS=Object.keys(PARAM_SPEC);
const POP=+(process.env.POP||128), GENS=+(process.env.GENS||90), ELITE=8;
// Config A bench_otimizacao (2 workers x 4 mundos, melhor eps/min A-D);
// RAM/worker limitada (heap real ~10-14MB no bench).
const NW=+(process.env.WORKERS||2), WORLDS=+(process.env.WORLDS||4);
const MAX_MIN=+(process.env.MAX_MIN||28);
const L3_PER=64, L12_PER=6; // episódios/indivíduo/geração
const SEED_FILE=path.join(__dirname,'checkpoints/etapa5_2026-12-16T06-55-48-801Z_gen061.json');
const OTHER_CK=['etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json',
  'etapa5_max_2026-12-16T07-31-42-280Z_gen101.json',
  'etapa5_2026-12-16T07-26-31-196Z_gen081.json',
  'etapa5_2026-12-16T06-32-51-081Z_gen046.json']
  .map(f=>JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints',f))).params);
const seedParams=JSON.parse(fs.readFileSync(SEED_FILE)).params;
// faixas de seeds (verificadas sem uso anterior nos .js da etapa5):
// treino 21.000.000+gen*10000 (rotativo, sem repetição) | dev 33.200.000+
// dev2/seleção 34.200.000+ | validação inédita final 41.200.000+ (smoke usou 31M/40M)
const DEV={1:rng(33000000,50),2:rng(33100000,50),3:rng(33200000,400)};
const DEV2={1:rng(34000000,100),2:rng(34100000,100),3:rng(34200000,1000)};
const VAL={1:rng(41000000,250),2:rng(41100000,250),3:rng(41200000,1000)};
function rng(base,n){return Array.from({length:n},(_,i)=>base+i);}
function trainSeeds(gen){const b=21000000+gen*10000;
  return {1:rng(b,L12_PER),2:rng(b+1000,L12_PER),3:rng(b+2000,L3_PER)};}

const runId=new Date().toISOString().replace(/[:.]/g,'-');
const rnd=mulberry32(20261216);
const gauss=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.4142; // ~N(0,1)
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
const keyOf=p=>KEYS.map(k=>p[k].toFixed(4)).join(',');

function mutate(ind){
  const sigma=Math.max(0.002,Math.min(0.15,ind.sigma*Math.exp(0.15*gauss())));
  const q={...ind.p};
  for(const k of KEYS){const s=PARAM_SPEC[k];
    if(rnd()<0.7)q[k]=ind.p[k]+gauss()*(s.max-s.min)*sigma;}
  return {p:clampParams(q),sigma};
}
function crossover(a,b){const q={};
  for(const k of KEYS){const u=-0.25+rnd()*1.5;q[k]=a.p[k]+u*(b.p[k]-a.p[k]);}
  return {p:clampParams(q),sigma:(a.sigma+b.sigma)/2};}

function checkpoint(gen,params,extra,tag=''){
  const dir=path.join(__dirname,'checkpoints');fs.mkdirSync(dir,{recursive:true});
  const data={runId,generation:gen,params,createdAt:new Date().toISOString(),
    seedCheckpoint:SEED_FILE,...extra};
  data.sha256=hash({params,generation:gen,runId});
  const file=path.join(dir,`etapa5_max3_${runId}_gen${String(gen).padStart(3,'0')}${tag}.json`);
  if(fs.existsSync(file))throw new Error('checkpoint já existe: '+file);
  fs.writeFileSync(file,JSON.stringify(data,null,1));return file;
}

const workers=Array.from({length:NW},()=>new Worker(path.join(__dirname,'etapa5_train_max3_worker.js'),
  {resourceLimits:{maxOldGenerationSizeMb:256,maxYoungGenerationSizeMb:32},
   env:{...process.env,WORLDS:String(WORLDS)}}));
let msgId=0;const pending=new Map();
workers.forEach(w=>w.on('message',m=>{pending.get(m.id)(m);pending.delete(m.id);}));
let totalEps=0;
function evalParallel(inds,seeds){
  const per=seeds[1].length+seeds[2].length+seeds[3].length;
  totalEps+=inds.length*per;
  return Promise.all(inds.map((ind,i)=>new Promise(res=>{
    const id=++msgId;
    pending.set(id,m=>res({ind,f:m.fitness,perLevel:m.perLevel,overall:m.overall,failSeeds3:m.failSeeds3}));
    workers[i%NW].postMessage({id,params:ind.p,seeds});})));
}
const byFit=(a,b)=>b.f-a.f;
const devScore=r=>r.perLevel[3].successRate*10000-r.perLevel[3].meanTime*10
  -r.perLevel[3].meanFinalDistance+(r.perLevel[1].successRate+r.perLevel[2].successRate)*500;

(async()=>{
  const t0=Date.now();
  console.log(`max3 runId=${runId} pop=${POP} gens=${GENS} workers=${NW} eps/ind/gen=${L3_PER+2*L12_PER}`);
  console.log('seed:',SEED_FILE);
  // população inicial: checkpoints conhecidos + mutações em várias escalas
  let pop=[{p:seedParams,sigma:0.03},...OTHER_CK.map(p=>({p,sigma:0.03}))];
  while(pop.length<POP*0.55)pop.push(mutate({p:seedParams,sigma:[0.01,0.02,0.04][pop.length%3]}));
  while(pop.length<POP*0.8)pop.push(mutate({p:OTHER_CK[pop.length%OTHER_CK.length],sigma:0.05}));
  while(pop.length<POP)pop.push(mutate({p:defaultParams(),sigma:0.18}));
  pop=pop.slice(0,POP);

  const archive=new Map(); // key -> {p,sigma,genFit,gen}
  const history=[];const devRanked=[];let trainEps=0,trainMs=0,devBest=null,gensDone=0;
  for(let gen=1;gen<=GENS;gen++){
    const seeds=trainSeeds(gen);const tg=Date.now();
    const scored=(await evalParallel(pop,seeds)).sort(byFit);
    trainMs+=Date.now()-tg;trainEps+=POP*(L3_PER+2*L12_PER);gensDone=gen;
    for(const s of scored.slice(0,4)){
      const k=keyOf(s.ind.p);
      if(!archive.has(k))archive.set(k,{p:s.ind.p,sigma:s.ind.sigma,genFit:s.f,gen});
    }
    const med=scored[POP>>1];
    history.push({gen,bestFit:+scored[0].f.toFixed(1),bestL3:scored[0].perLevel[3].successRate,
      medianFit:+med.f.toFixed(1),medianL3:med.perLevel[3].successRate,
      elapsedSec:+((Date.now()-t0)/1000).toFixed(0)});
    console.log(`gen ${gen}/${GENS} bestFit=${scored[0].f.toFixed(1)} L3=${scored[0].perLevel[3].successRate} `+
      `medL3=${med.perLevel[3].successRate} sigma=${scored[0].ind.sigma.toFixed(3)} `+
      `${((Date.now()-t0)/1000).toFixed(0)}s trainEps/s=${Math.round(trainEps/(trainMs/1000))}`);
    checkpoint(gen,scored[0].ind.p,{kind:'max3-generation-best',fitness:+scored[0].f.toFixed(2),
      trainSeedBase:21000000+gen*10000,trainPerLevel:scored[0].perLevel,sigma:scored[0].ind.sigma});

    // reavaliação do hall-of-fame em dev comum a cada 15 gens
    if(gen%15===0||gen===GENS){
      const cands=[...archive.values()].slice(-28);
      const dev=(await evalParallel(cands.map(c=>({p:c.p,sigma:c.sigma})),DEV))
        .sort((a,b)=>devScore(b)-devScore(a));
      devBest={p:dev[0].ind.p,sigma:dev[0].ind.sigma,perLevel:dev[0].perLevel,gen};
      for(const r of dev.slice(0,6))devRanked.push({p:r.ind.p,sigma:r.ind.sigma,score:devScore(r),gen});
      console.log(`  dev400 L3: melhor=${dev[0].perLevel[3].successRate} (arquivo ${cands.length} cands) `+
        `2o=${dev[1]?dev[1].perLevel[3].successRate:'-'}`);
      checkpoint(gen,devBest.p,{kind:'max3-dev-best',devPerLevel:devBest.perLevel},'_devbest');
      // injeta dev-best na população (substitui piores na reprodução abaixo)
      scored[POP-1].ind={p:devBest.p,sigma:devBest.sigma};
      scored[POP-2].ind=mutate({p:devBest.p,sigma:0.015});
    }
    if((Date.now()-t0)/60000>MAX_MIN){console.log('limite de tempo atingido');break;}
    if(gen===GENS)break;
    const next=scored.slice(0,ELITE).map(s=>s.ind);
    while(next.length<POP-6){
      const pick=()=>{let b=null;for(let i=0;i<3;i++){const c=scored[Math.floor(rnd()*POP)];
        if(!b||c.f>b.f)b=c;}return b.ind;};
      const a=pick(),b=pick();
      next.push(mutate(rnd()<0.5?crossover(a,b):a));
    }
    while(next.length<POP)next.push(mutate({p:seedParams,sigma:0.06+rnd()*0.06})); // imigrantes
    pop=next;
  }

  // seleção final: top do arquivo em dev2 (1000 eps nível3), incluindo o seed
  const finalists=[{p:seedParams,sigma:0.03,origem:'seed-v2-gen061'}];
  const seen=new Set([keyOf(seedParams)]);
  for(const c of [...devRanked.sort((a,b)=>b.score-a.score),...[...archive.values()].reverse()]){
    if(finalists.length>=10)break;
    const k=keyOf(c.p);if(seen.has(k))continue;seen.add(k);
    finalists.push({p:c.p,sigma:c.sigma,origem:'arquivo-gen'+c.gen});
  }
  if(devBest&&!seen.has(keyOf(devBest.p)))finalists.push({p:devBest.p,sigma:devBest.sigma,origem:'dev-best'});
  console.log(`seleção final dev2: ${finalists.length} finalistas x 1200 eps`);
  const dev2=(await evalParallel(finalists,DEV2)).sort((a,b)=>devScore(b)-devScore(a));
  dev2.forEach((r,i)=>console.log(`  dev2 #${i} ${finalists[finalists.indexOf(r.ind)].origem} `+
    `L3=${r.perLevel[3].successRate} t=${r.perLevel[3].meanTime} L1=${r.perLevel[1].successRate} L2=${r.perLevel[2].successRate}`));
  const winner=dev2[0].ind;
  const winnerOrigem=finalists[finalists.indexOf(winner)].origem;

  // validação inédita final: antes (seed) vs depois (vencedor), mesmo conjunto
  const [before,after]=await Promise.all([
    evalParallel([{p:seedParams,sigma:0}],VAL).then(r=>r[0]),
    evalParallel([{p:winner.p,sigma:0}],VAL).then(r=>r[0])]);
  const durationSec=+((Date.now()-t0)/1000).toFixed(1);
  const ck=checkpoint(gensDone+1,winner.p,{kind:'max3-final-best',origem:winnerOrigem,
    dev2PerLevel:dev2[0].perLevel,validationPerLevel:after.perLevel,
    beforeValidationPerLevel:before.perLevel});
  const report={runId,pop:POP,generations:gensDone,workers:NW,seedCheckpoint:SEED_FILE,
    epsPerIndPerGen:L3_PER+2*L12_PER,trainEpisodes:trainEps,totalEpisodes:totalEps,
    trainThroughputEpsPerSec:Math.round(trainEps/(trainMs/1000)),
    overallThroughputEpsPerSec:Math.round(totalEps/durationSec),durationSec,
    seedRanges:{train:'21000000+gen*10000 (rotativo)',dev:'33200000..33200399',
      dev2:'34200000..34200999',validation:'41200000..41200999 (nivel3), 41000000+/41100000+ (niveis1/2)'},
    history,
    dev2Ranking:dev2.map(r=>({origem:finalists[finalists.indexOf(r.ind)].origem,perLevel:r.perLevel})),
    winner:{origem:winnerOrigem,params:winner.p,dev2:dev2[0].perLevel},
    before:{params:seedParams,validation:before.perLevel,overall:before.overall,failSeeds3:before.failSeeds3},
    after:{validation:after.perLevel,overall:after.overall,failSeeds3:after.failSeeds3},
    checkpointFinal:ck};
  const rf=path.join(__dirname,`etapa5_relatorio_treino_max3_${runId}.json`);
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  console.log('ANTES inédita:',JSON.stringify(before.perLevel));
  console.log('DEPOIS inédita:',JSON.stringify(after.perLevel));
  console.log(`vencedor=${winnerOrigem} trainEps=${trainEps} totalEps=${totalEps} `+
    `throughputTreino=${report.trainThroughputEpsPerSec} eps/s duracao=${durationSec}s`);
  console.log('RELATORIO',rf);console.log('CHECKPOINT',ck);
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
