// Evolutivo dos pesos do líder (wDist,wEntr,wArea) — checkpoints versionados, nada apagado.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {evaluate}=require('./coop2_env.js');
const {mulberry32,clamp}=require('../etapa5_box_transport_env.js');
const BOUNDS={wDist:[0,2],wEntr:[-0.5,1],wArea:[-0.5,1]};
const TRAIN_SEEDS=Array.from({length:12},(_,i)=>2000+i); // treino; validação separada
function fitness(w){
  const r=evaluate(TRAIN_SEEDS,w,'coop');
  return {score:r.successRate*1000+r.deliveredAvg*150-r.timeAvg*1.5,summary:r};
}
if(!isMainThread){
  const out=workerData.pop.map(w=>{const f=fitness(w);delete f.summary.results;return f;});
  parentPort.postMessage(out);
}else{
  (async()=>{
    const rnd=mulberry32(424242);
    const runId=new Date().toISOString().replace(/[:.]/g,'-');
    const ckDir=path.join(__dirname,'checkpoints');fs.mkdirSync(ckDir,{recursive:true});
    let pop=[{wDist:1,wEntr:0.15,wArea:0.1}];
    while(pop.length<12){const w={};for(const k in BOUNDS)w[k]=BOUNDS[k][0]+rnd()*(BOUNDS[k][1]-BOUNDS[k][0]);pop.push(w);}
    let best=null;
    for(let gen=0;gen<8;gen++){
      const chunks=[[],[],[],[]];pop.forEach((w,i)=>chunks[i%4].push(w));
      const parts=await Promise.all(chunks.map(c=>new Promise((res,rej)=>{
        const wk=new Worker(__filename,{workerData:{pop:c}});
        wk.on('message',res);wk.on('error',rej);})));
      const scored=[];
      parts.forEach((part,ci)=>part.forEach((f,j)=>scored.push({w:chunks[ci][j],...f})));
      scored.sort((a,b)=>b.score-a.score);
      best=scored[0];
      const ck={runId,generation:gen,weights:best.w,fitness:+best.score.toFixed(2),
        trainSeeds:TRAIN_SEEDS,trainSummary:best.summary,createdAt:new Date().toISOString(),
        kind:'coop2_lider_pesos'};
      ck.sha256=crypto.createHash('sha256').update(JSON.stringify(ck)).digest('hex');
      const file=path.join(ckDir,`coop2_${runId}_gen${String(gen).padStart(3,'0')}.json`);
      fs.writeFileSync(file,JSON.stringify(ck,null,1));
      console.log(`gen${gen} fitness=${ck.fitness} sucessoTreino=${best.summary.successRate} pesos=${JSON.stringify(best.w)} abrigos=${JSON.stringify(best.summary.shelters)}`);
      // elitismo 3 + torneio + crossover média + mutação gaussiana decrescente
      const next=scored.slice(0,3).map(s=>({...s.w}));
      const sigma=0.25*(1-gen/10);
      while(next.length<12){
        const pick=()=>scored[Math.floor(Math.pow(rnd(),2)*scored.length)].w;
        const a=pick(),b=pick(),child={};
        for(const k in BOUNDS){
          let v=(a[k]+b[k])/2+(rnd()+rnd()+rnd()-1.5)*sigma;
          child[k]=clamp(v,BOUNDS[k][0],BOUNDS[k][1]);}
        next.push(child);
      }
      pop=next;
    }
    console.log('MELHOR',JSON.stringify(best.w),best.score);
  })();
}
