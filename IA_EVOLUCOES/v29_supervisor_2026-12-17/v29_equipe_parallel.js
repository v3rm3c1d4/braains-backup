'use strict';
// v29 equipe paralelo: 8 mundos padrao (maximo medido varios-mundos, nunca 1)
// Uso: node v29_equipe_parallel.js [workers] [nSeeds] [seedBase] [teamTime] [variante v29|v28] [bodyPenalty]
const {Worker}=require('worker_threads');
const path=require('path');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,
  grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1};
async function runPool(nWorkers,seeds,cfg,traceSeeds){
  const workers=[],results=new Map();let next=0,done=0;
  const t0=Date.now();
  await new Promise((resolve,reject)=>{
    for(let w=0;w<nWorkers;w++){
      const worker=new Worker(path.join(__dirname,'v29_equipe_worker.js'));
      workers.push(worker);
      const send=()=>{if(next<seeds.length){const id=next++;
        worker.postMessage({id,seed:seeds[id],cfg,trace:!!(traceSeeds&&traceSeeds.has(seeds[id]))});}};
      worker.on('message',msg=>{results.set(msg.id,msg);done++;
        if(done>=seeds.length)resolve();else send();});
      worker.on('error',reject);
      send();
    }
    if(!seeds.length)resolve();
  });
  await Promise.all(workers.map(w=>w.terminate()));
  const wallS=(Date.now()-t0)/1000;
  const list=seeds.map((s,i)=>results.get(i));
  const med=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;
  const sum=f=>+list.reduce((a,r)=>a+(f(r)||0),0).toFixed(1);
  return{workers:nWorkers,n:seeds.length,wallS:+wallS.toFixed(2),
    epsPorMin:+(seeds.length/wallS*60).toFixed(1),
    erros:list.filter(r=>r.error).length,
    ok:list.filter(r=>r.ok).length,
    selou:list.filter(r=>r.sealT!=null).length,
    slotsOkTotal:list.reduce((a,r)=>a+(r.slotsOk||0),0),
    slotsBeforeSealTotal:list.reduce((a,r)=>a+(r.slotsBeforeSeal||0),0),
    falsoSucesso:list.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
    batTargetSecTotal:sum(r=>r.v29&&r.v29.batTargetSec),
    bodyAnySecTotal:sum(r=>r.v29&&r.v29.bodyAnySec),
    jointSecTotal:sum(r=>r.v29&&r.v29.jointSec),
    rewardMediana:med(list.map(r=>r.v29?r.v29.reward:0)),
    sealTMediana:med(list.filter(r=>r.sealT!=null).map(r=>r.sealT)),
    results:list};
}
if(require.main===module){
  (async()=>{
    const nW=+(process.argv[2]||8),n=+(process.argv[3]||8),
      base=+(process.argv[4]||780500000),teamTime=+(process.argv[5]||360),
      variante=process.argv[6]||'v29',bodyPenalty=+(process.argv[7]||3);
    const cfg={...BASE,teamTime,bodyPenalty,
      ...(variante==='v29'?{teamV29:1}:{})};
    const seeds=Array.from({length:n},(_,i)=>base+i);
    const out=await runPool(nW,seeds,cfg);
    console.log(JSON.stringify({...out,variante,cfg,results:out.results.map(({trace,...r})=>r)},null,1));
  })().catch(e=>{console.error(e);process.exit(1);});
}
module.exports={runPool,BASE};
