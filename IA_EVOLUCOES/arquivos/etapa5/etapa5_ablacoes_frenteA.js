// Frente A (Resp24): ablações controladas 1 componente/param por vez vs v2.
// Seeds DEV nível3 exclusivas 2100000+ (não são treino 500k, val 700k, nem testes finais 900k/1.1M).
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {runEpisode,aggregate}=require('./etapa5_box_transport_eval.js');
const val=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8'));
const v2=val.params;
const N=300, seeds=Array.from({length:N},(_,i)=>2100000+i);
function run(name,params){
  const eps=seeds.map(s=>runEpisode(params,3,s));
  const a=aggregate(eps);
  const fails=eps.filter(e=>!e.success).map(e=>e.seed);
  console.log(name, JSON.stringify(a), 'fails', fails.length);
  return {name,params,aggregate:a,failSeeds:fails};
}
const variants=[
 ['v2-baseline',{}],
 ['abl-correctionGain=0',{correctionGain:0}],
 ['abl-orbitGain=0',{orbitGain:0}],
 ['abl-waypointMargin=0',{waypointMargin:0}],
 ['abl-slowNear=min40',{slowNear:40}],
 ['abl-repositionDist=max120',{repositionDist:120}],
 ['abl-stuckTime=max4',{stuckTime:4}],
 ['abl-backoffTime=min0.1',{backoffTime:0.1}],
 ['abl-alignTol=min0.08',{alignTol:0.08}],
 ['var-stuckTime=1.2',{stuckTime:1.2}],
 ['var-stuckTime=0.8',{stuckTime:0.8}],
 ['var-repositionDist=60',{repositionDist:60}],
 ['var-correctionGain=1.2',{correctionGain:1.2}],
 ['var-slowNear=180',{slowNear:180}],
 ['var-pushSpeed=0.62',{pushSpeed:0.62}],
 ['var-approachDist=60',{approachDist:60}],
 ['var-approachDist=95',{approachDist:95}],
];
const results=variants.map(([n,d])=>run(n,{...v2,...d}));
const out={runAt:new Date().toISOString(),frente:'A-ablacoes-controladas',level:3,devSeeds:{start:2100000,n:N,note:'dev exclusivo; nao treino/val/teste-final anteriores'},v2Params:v2,results};
out.sha256=crypto.createHash('sha256').update(JSON.stringify(results)).digest('hex');
const file=path.join(__dirname,`etapa5_ablacoes_frenteA_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('FILE',file,fs.statSync(file).size,'sha256(content-results)',out.sha256);
