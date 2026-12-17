// Validacao final em seeds ineditas: rede neural (checkpoint) vs controlador
// parametrizado atual (melhor checkpoint Etapa 5), mesmos episodios, 35 s.
// Uso: node neural_eval.js <checkpoint.json> [nPorNivel]
'use strict';
const fs=require('fs'),path=require('path');
const {runNeuralEpisode}=require('./neural_agent.js');
const {runEpisode}=require('../etapa5/etapa5_box_transport_eval.js');
const ckFile=process.argv[2];
const N=parseInt(process.argv[3]||'300',10);
if(!ckFile){console.error('uso: node neural_eval.js <checkpoint> [n]');process.exit(1);}
const ck=JSON.parse(fs.readFileSync(ckFile,'utf8'));
const genome=Float32Array.from(ck.genome);
// controlador atual: melhor checkpoint conhecido da Etapa 5 (max2 gen061)
const ctrlPath=path.join(__dirname,'../etapa5/checkpoints/etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json');
const ctrlParams=JSON.parse(fs.readFileSync(ctrlPath,'utf8')).params;
// seeds ineditas: faixa nunca usada em treino (7.1M), dev (8.2M) nem validacoes anteriores
const seeds=lv=>Array.from({length:N},(_,i)=>9300000+lv*100000+i);
function agg(eps){const n=eps.length;return{n,succ:eps.filter(e=>e.success).length,
  rate:+(eps.filter(e=>e.success).length/n).toFixed(4),
  meanTime:+(eps.reduce((s,e)=>s+e.time,0)/n).toFixed(2),
  meanFinal:+(eps.reduce((s,e)=>s+e.finalDistance,0)/n).toFixed(1),
  meanColl:+(eps.reduce((s,e)=>s+e.collisions,0)/n).toFixed(2)};}
const out={checkpoint:path.basename(ckFile),checkpointGen:ck.generation,nPorNivel:N,
  seedBase:'9300000+lv*100000',neural:{},controlador:{}};
for(const lv of[1,2,3]){
  out.neural[lv]=agg(seeds(lv).map(s=>runNeuralEpisode(genome,lv,s,35)));
  out.controlador[lv]=agg(seeds(lv).map(s=>runEpisode(ctrlParams,lv,s)));
  console.log(`nivel ${lv}: neural ${out.neural[lv].rate} (${out.neural[lv].succ}/${N}, ${out.neural[lv].meanTime}s) vs controlador ${out.controlador[lv].rate} (${out.controlador[lv].succ}/${N}, ${out.controlador[lv].meanTime}s)`);
}
const all=k=>[1,2,3].reduce((a,lv)=>({succ:a.succ+out[k][lv].succ,n:a.n+N}),{succ:0,n:0});
for(const k of['neural','controlador']){const a=all(k);out[k].geral={...a,rate:+(a.succ/a.n).toFixed(4)};}
console.log('geral neural',out.neural.geral,'controlador',out.controlador.geral);
const rf=path.join(__dirname,`neural_validacao_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(rf,JSON.stringify(out,null,1));console.log('arquivo',rf);
