'use strict';
// v28: varios mundos em paralelo gerando traces (video do melhor). Nunca 1 mundo.
// Uso: node v28_trace_pool.js [workers] [teamTime] [seed1,seed2,...]
const {Worker}=require('worker_threads');
const path=require('path'),fs=require('fs');
const {CFG}=require('./v28_parallel.js');
(async()=>{
  const nW=+(process.argv[2]||8),teamTime=+(process.argv[3]||600);
  const seeds=(process.argv[4]||'780400019').split(',').map(Number);
  const cfg={...CFG,teamTime};
  const outDir=path.join(__dirname,'..','..','prints_v28_equipe','traces');
  fs.mkdirSync(outDir,{recursive:true});
  const results=[];let next=0,done=0;const t0=Date.now();
  await new Promise((resolve,reject)=>{
    const workers=[];
    for(let w=0;w<Math.min(nW,seeds.length);w++){
      const worker=new Worker(path.join(__dirname,'v28_trace_worker.js'));
      workers.push(worker);
      const send=()=>{if(next<seeds.length){const seed=seeds[next++];
        worker.postMessage({seed,cfg,out:path.join(outDir,'trace_'+seed+'.json')});}};
      worker.on('message',msg=>{results.push(msg);done++;
        if(done>=seeds.length){Promise.all(workers.map(x=>x.terminate())).then(resolve);}else send();});
      worker.on('error',reject);
      send();
    }
  });
  const wallS=(Date.now()-t0)/1000;
  results.sort((a,b)=>(b.slotsOk-a.slotsOk)||
    (Object.values(a.slotsDist||{}).reduce((x,y)=>x+y,0)-Object.values(b.slotsDist||{}).reduce((x,y)=>x+y,0)));
  console.log(JSON.stringify({workers:nW,teamTime,wallS:+wallS.toFixed(1),
    epsPorMin:+(seeds.length/wallS*60).toFixed(1),results},null,1));
})().catch(e=>{console.error(e);process.exit(1);});
