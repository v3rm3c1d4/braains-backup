'use strict';
// v28 paralelo: max mundos medido, fisica intacta. Uso: node v28_parallel.js [workers] [nSeeds] [seedBase] [teamTime]
const {Worker}=require('worker_threads');
const path=require('path');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,
  grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300};
async function runPool(nWorkers,seeds,cfg){
  const workers=[],results=new Map();let next=0,done=0;
  const t0=Date.now();
  await new Promise((resolve,reject)=>{
    for(let w=0;w<nWorkers;w++){
      const worker=new Worker(path.join(__dirname,'v28_worker.js'));
      workers.push(worker);
      const send=()=>{if(next<seeds.length){const id=next++;worker.postMessage({id,seed:seeds[id],cfg});}};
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
  return{workers:nWorkers,n:seeds.length,wallS:+wallS.toFixed(2),
    epsPorMin:+(seeds.length/wallS*60).toFixed(1),
    ok:list.filter(r=>r.ok).length,
    selou:list.filter(r=>r.sealT!=null).length,
    slotsOkTotal:list.reduce((a,r)=>a+(r.slotsOk||0),0),
    falsoSucesso:list.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
    results:list};
}
if(require.main===module){
  (async()=>{
    const nW=+(process.argv[2]||8) // padrao 8 mundos: maximo medido entre 8/16/32, nunca 1,n=+(process.argv[3]||8),
      base=+(process.argv[4]||780400000),teamTime=+(process.argv[5]||300);
    const cfg={...CFG,teamTime};
    const seeds=Array.from({length:n},(_,i)=>base+i);
    const out=await runPool(nW,seeds,cfg);
    console.log(JSON.stringify(out,null,1));
  })().catch(e=>{console.error(e);process.exit(1);});
}
module.exports={runPool,CFG};
