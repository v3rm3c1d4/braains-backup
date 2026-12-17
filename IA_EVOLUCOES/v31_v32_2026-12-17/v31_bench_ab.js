'use strict';
const {Pool}=require('./v29_pool_otimizado.js');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,
  grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1};
async function runCfg(workers,seeds,cfg,workerFile){
  const pool=new Pool(workers,workerFile);const t0=Date.now();
  const res=await pool.runBatch(seeds.map((seed,id)=>({id,seed,cfg})));
  await pool.close();const wallS=(Date.now()-t0)/1000;
  res.sort((a,b)=>a.id-b.id);
  return{workers,n:seeds.length,wallS:+wallS.toFixed(2),
    epsMin:+(seeds.length/wallS*60).toFixed(1),
    xPorMundo:+(300/(wallS/(seeds.length/workers))).toFixed(1),
    selou:res.filter(r=>r.sealT!=null).length,
    slots:res.reduce((a,r)=>a+(r.slotsOk||0),0),
    linha:res.filter(r=>r.linhaCompleta).length,
    falso:res.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
    erros:res.filter(r=>r.error).length,results:res};
}
(async()=>{
  const n=+(process.argv[2]||16),base=+(process.argv[3]||780700000);
  const seeds=Array.from({length:n},(_,i)=>base+i);
  const out={};
  out.v30gen_w2=await runCfg(2,seeds,CFG,'v30_worker.js');
  out.v31any_w2=await runCfg(2,seeds,{...CFG,anyBox:1},'v31_worker.js');
  out.v31anyHelp_w2=await runCfg(2,seeds,{...CFG,anyBox:1,helpMode:1},'v31_worker.js');
  for(const k of Object.keys(out)){const o=out[k];
    o.porSeed=o.results.map(r=>[r.seed,r.sealT,r.slotsOk,r.coord]);delete o.results;}
  console.log(JSON.stringify(out,null,1));
})().catch(e=>{console.error(e);process.exit(1);});
