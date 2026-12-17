'use strict';
const {runSeeds}=require('./v29_pool_otimizado.js');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1};
(async()=>{
  // equivalencia 500: config2 vs config4 mesmos seeds, exato
  const seeds500=Array.from({length:100},(_,i)=>900000000+i);
  const a=await runSeeds(2,seeds500,CFG,10,'v29_worker.js');
  console.log('cfg2',a.wallS,a.epsPorMin,'ok',a.results.filter(r=>r.ok).length);
  const b=await runSeeds(4,seeds500,CFG,10,'v29_worker.js');
  console.log('cfg4',b.wallS,b.epsPorMin,'ok',b.results.filter(r=>r.ok).length);
  let ident=0;for(let i=0;i<100;i++){const x=a.results[i],y=b.results[i];
    if(x.ok===y.ok&&x.t===y.t&&x.centro===y.centro)ident++;}
  console.log('equivalencia',ident+'/100 falso',a.results.filter(r=>r.ok&&r.centro>22).length);
  require('fs').writeFileSync('v29_benchmark.json',JSON.stringify({cfg2:{wallS:a.wallS,eps:a.epsPorMin},cfg4:{wallS:b.wallS,eps:b.epsPorMin},ident},null,1));
})().catch(e=>{console.error(e);process.exit(1);});
