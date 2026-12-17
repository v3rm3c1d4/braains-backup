// Etapa 13 — comparação pareada: baseline vs detector (só observa) vs
// detector+exploração válida decrescente. Mesmas seeds/cenários/params v2.
// % sucesso atual vs anterior por nível e geral. Física intacta.
'use strict';
const fs=require('fs'),crypto=require('crypto');
const {makeScenario,Env}=require('./etapa5_box_transport_env.js');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {CFG,ImpasseDetector,Explorer,experimentalFitness}=require('./etapa13_impasse.js');
const MAX_STEPS=60*35;
const PARAMS=JSON.parse(fs.readFileSync(__dirname+
  '/checkpoints/etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json','utf8')).params;

function runEpisode(arm,level,seed){
  const env=new Env(makeScenario(level,seed));
  const agent=new Agent(PARAMS);
  const det=new ImpasseDetector();           // sombra nos 3 braços (contagem comparável)
  const exp=arm==='exploration'?new Explorer(seed*2654435761>>>0):null;
  let steps=0,detectorActions=0;
  while(steps<MAX_STEPS&&!env.success()){
    let cmd=agent.act(env);
    if(exp&&exp.active(env))cmd=exp.cmd;      // exploração substitui comando
    const type=det.observe(env,cmd);
    if(type){
      if(arm==='detector')detectorActions++;  // detector: registra, NÃO age
      if(exp&&!exp.active(env))exp.onTrigger(env,type);
    }
    if(exp)exp.checkRecovery(env);
    env.step(cmd);steps++;
  }
  const success=env.success(),finalDistance=env.boxDist();
  const wasted=Math.max(0,env.pathLen-env.initBoxDist);
  const reward=(success?1000:0)+(env.initBoxDist-finalDistance)*2
    -steps/60*4-env.collisions*1.5-agent.stuckEvents*25-wasted*0.05;
  const r={arm,level,seed,success,time:+(steps/60).toFixed(2),
    collisions:env.collisions,stuck:agent.stuckEvents,
    wasted:Math.round(wasted),finalDistance:Math.round(finalDistance),
    reward:+reward.toFixed(1),
    impasseEvents:det.total(),impasseByType:det.counts,
    wallStuckSec:+det.wallStuckSec.toFixed(2),oscSec:+det.oscSec.toFixed(2),
    exploreTriggers:exp?exp.triggers:0,exploreExecuted:exp?exp.executed:0,
    exploreSkipped:exp?exp.skipped:0,exploreRecoveries:exp?exp.recoveries:0,
    invalidRejected:exp?exp.invalidRejected:0};
  r.fitnessExperimental=experimentalFitness(r);
  return r;
}
const pct=(s,n)=>+(100*s/n).toFixed(2);
function agg(eps){
  const n=eps.length,m=k=>+(eps.reduce((s,e)=>s+e[k],0)/n).toFixed(2);
  const byType={};for(const e of eps)for(const t in e.impasseByType)
    byType[t]=(byType[t]||0)+e.impasseByType[t];
  return {n,successes:eps.filter(e=>e.success).length,
    successPct:pct(eps.filter(e=>e.success).length,n),
    meanTime:m('time'),meanCollisions:m('collisions'),meanStuck:m('stuck'),
    meanFinalDistance:m('finalDistance'),meanReward:m('reward'),
    meanFitnessExperimental:m('fitnessExperimental'),
    impasseEvents:eps.reduce((s,e)=>s+e.impasseEvents,0),impasseByType:byType,
    meanWallStuckSec:m('wallStuckSec'),meanOscSec:m('oscSec'),
    exploreExecuted:eps.reduce((s,e)=>s+e.exploreExecuted,0),
    exploreRecoveries:eps.reduce((s,e)=>s+e.exploreRecoveries,0)};
}
function main(){
  const N=+(process.argv[2]||300),BASE=+(process.argv[3]||7800000);
  const arms=['baseline','detector','exploration'],out={};
  const t0=Date.now();
  for(const arm of arms){
    out[arm]={perLevel:{},episodes:[]};
    for(const level of [1,2,3]){
      const eps=[];
      for(let i=0;i<N;i++)eps.push(runEpisode(arm,level,BASE+level*100000+i));
      out[arm].perLevel[level]=agg(eps);out[arm].episodes.push(...eps);
    }
    out[arm].overall=agg(out[arm].episodes);
    console.log(arm,out[arm].overall.successPct+'%',
      'L1',out[arm].perLevel[1].successPct,'L2',out[arm].perLevel[2].successPct,
      'L3',out[arm].perLevel[3].successPct,'impasses',out[arm].overall.impasseEvents);
  }
  // transições pareadas + % atual vs anterior (pp)
  const key=e=>e.level+':'+e.seed;
  const idx=a=>new Map(out[a].episodes.map(e=>[key(e),e.success]));
  const trans=(a,b)=>{const A=idx(a),B=idx(b);let rec=0,reg=0,per=0;
    for(const[k,v]of A){if(!v&&B.get(k))rec++;else if(v&&!B.get(k))reg++;
      else if(!v&&!B.get(k))per++;}return{recovery:rec,regression:reg,persistentFail:per};};
  const cmp={};
  for(const[atual,anterior]of[['detector','baseline'],['exploration','detector'],['exploration','baseline']]){
    cmp[atual+'_vs_'+anterior]={overall:{
      atualPct:out[atual].overall.successPct,anteriorPct:out[anterior].overall.successPct,
      deltaPp:+(out[atual].overall.successPct-out[anterior].overall.successPct).toFixed(2),
      ...trans(anterior,atual)},perLevel:{}};
    for(const level of [1,2,3])cmp[atual+'_vs_'+anterior].perLevel[level]={
      atualPct:out[atual].perLevel[level].successPct,
      anteriorPct:out[anterior].perLevel[level].successPct,
      deltaPp:+(out[atual].perLevel[level].successPct-out[anterior].perLevel[level].successPct).toFixed(2)};
  }
  const stamp=new Date().toISOString().replace(/[:.]/g,'-');
  const report={etapa:13,geradoEm:new Date().toISOString(),
    regra:'% sucesso atual vs anterior sempre; fisica intacta; checkpoints preservados',
    config:CFG,paramsCheckpoint:'etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json',
    seeds:{base:BASE,porNivel:N,formula:BASE+'+nivel*100000+i (ineditas, pareadas nos 3 bracos; 7700000 foi dev de calibracao)'},
    duracaoSec:+((Date.now()-t0)/1000).toFixed(1),
    arms:Object.fromEntries(arms.map(a=>[a,{overall:out[a].overall,perLevel:out[a].perLevel}])),
    comparacaoAtualVsAnterior:cmp,
    episodios:out.exploration.episodes.filter(e=>!e.success).slice(0,50)};
  const file=__dirname+'/etapa13_impasse_'+stamp+'.json';
  fs.writeFileSync(file,JSON.stringify(report,null,1));
  // checkpoint de config versionado, sem apagar nada
  const ck=__dirname+'/checkpoints/etapa13_config_'+stamp+'.json';
  fs.writeFileSync(ck,JSON.stringify({etapa:13,config:CFG,report:file.split('/').pop()},null,1));
  console.log(JSON.stringify(cmp,null,1));
  console.log('arquivo',file,'sha256',
    crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
  console.log('checkpoint',ck);
}
if(require.main===module)main();
module.exports={runEpisode};
