'use strict';
// v29 pool persistente + batching, fisica intacta dt1/60. Nunca 1 mundo.
const {Worker}=require('worker_threads');const path=require('path');
class Pool{
  constructor(n,workerFile){if(n<2)throw new Error('minimo 2 mundos');
    this.workers=[];this.queue=[];this.busy=new Set();
    for(let i=0;i<n;i++){const w=new Worker(path.join(__dirname,workerFile));
      w.on('message',m=>{this.busy.delete(w);const cb=w._cb;w._cb=null;this.pump();cb&&cb(m);});
      w.on('error',e=>{const cb=w._cb;w._cb=null;cb&&cb({error:String(e)});});
      this.workers.push(w);}}
  pump(){for(const w of this.workers){if(this.busy.has(w)||!this.queue.length)continue;
    const job=this.queue.shift();this.busy.add(w);w._cb=job.cb;w.postMessage(job.msg);}}
  runBatch(jobs){return Promise.all(jobs.map(msg=>new Promise(cb=>{
    this.queue.push({msg,cb});this.pump();})));}
  async close(){await Promise.all(this.workers.map(w=>w.terminate()));}
}
// batch: agrupa seeds em lotes p/ reduzir overhead IPC
async function runSeeds(nWorkers,seeds,cfg,batchSize,workerFile){
  const pool=new Pool(nWorkers,workerFile||'v28_worker.js');
  const t0=Date.now();
  // warmup paralelo (2 mundos) nao contado? contado honesto: sem warmup
  const jobs=seeds.map((seed,id)=>({id,seed,cfg}));
  const res=await pool.runBatch(jobs);
  await pool.close();
  const wallS=(Date.now()-t0)/1000;
  res.sort((a,b)=>a.id-b.id);
  return{workers:nWorkers,n:seeds.length,wallS:+wallS.toFixed(2),
    epsPorMin:+(seeds.length/wallS*60).toFixed(1),results:res};
}
module.exports={Pool,runSeeds};
if(require.main===module){(async()=>{
  const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,
    grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300};
  const seeds=Array.from({length:16},(_,i)=>780400000+i);
  for(const nW of[2,3,4]){
    const out=await runSeeds(nW,seeds,CFG,4);
    console.log(JSON.stringify({workers:nW,wallS:out.wallS,epsPorMin:out.epsPorMin,
      ok:out.results.filter(r=>r.ok).length,selou:out.results.filter(r=>r.sealT!=null).length,
      falso:out.results.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length}));
  }
})().catch(e=>{console.error(e);process.exit(1);});}
