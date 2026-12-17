'use strict';
const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
class Pool{constructor(n){this.workers=Array.from({length:n},()=>new Worker(path.join(__dirname,'worker.js')));}
 async run(jobs,weights){const results=new Array(jobs.length);let next=0,done=0;const t0=Date.now();
  await new Promise((resolve,reject)=>{for(const wk of this.workers){
   const h=r=>{results[r.id]=r;done++;
    if(next<jobs.length){const j=jobs[next++];wk.postMessage({...j,weights});}
    else if(done>=jobs.length){for(const w2 of this.workers)w2.removeListener('message',h);resolve();}};
   wk.on('message',h);wk.on('error',reject);
   if(next<jobs.length){const j=jobs[next++];wk.postMessage({...j,weights});}}});
  return{results,seconds:(Date.now()-t0)/1000};}
 async close(){await Promise.all(this.workers.map(w=>w.terminate()));}}
function jobsFor(per,seedBase,jitter,traceFirst,maxS){const jobs=[];let id=0;
 const gs=process.env.GROUP!==undefined?[+process.env.GROUP]:[0,1,2,3,4];for(const g of gs)for(let i=0;i<per;i++)
  jobs.push({id:id++,seed:seedBase+g*100000+i,group:g,jitter,maxS,exec:process.env.EXEC?JSON.parse(process.env.EXEC):undefined,trace:!!(traceFirst&&i<2)});
 return jobs;}
function summarize(rs){const per=[0,0,0,0,0],tot=[0,0,0,0,0];let ok=0,min=0;
 for(const r of rs){tot[r.group]++;if(r.ok){per[r.group]++;ok++;}min+=r.minCentro||999;}
 return{porGrupo:per,totais:tot,ok,total:rs.length,minCentroMedio:Math.round(min/rs.length)};}
(async()=>{
 const nomes=process.argv[2].split(',');
 const seedBase=+(process.env.SEEDBASE||843100000),per=+(process.env.PER||25),jitter=+(process.env.JITTER??20);
 // benchmark 2/3/4/6/8/12 uma vez por chamada se BENCH=1
 let mundos=2,bench=null;
 const w0=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints',nomes[0]+'.json'),'utf8'));
 if(process.env.BENCH==='1'){bench=[];
  for(const n of[2,3,4,6,8,12]){const pool=new Pool(n);
   const{results,seconds}=await pool.run(jobsFor(10,843000000,20,false),w0);await pool.close();
   bench.push({mundos:n,epsPorMin:+(50/seconds*60).toFixed(1),ok:summarize(results).ok});
   console.log('BENCH',JSON.stringify(bench[bench.length-1]));}
  mundos=bench.reduce((a,b)=>b.epsPorMin>a.epsPorMin?b:a).mundos;
  console.log('MAXIMO MUNDOS',mundos);
  fs.writeFileSync(path.join(__dirname,'bench.json'),JSON.stringify({bench,mundos},null,1));}
 const pool=new Pool(mundos);let total=0;
 for(const nome of nomes){
  const w=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints',nome+'.json'),'utf8'));
  const dev=await pool.run(jobsFor(per,seedBase,jitter,process.env.TRACE==='1'),w);total+=dev.results.length;
  const s=summarize(dev.results);
  const rec={nome,seedBase,perGrupo:per,jitter,mundos,epsPorMin:+(dev.results.length/dev.seconds*60).toFixed(1),
   velocidadeX:+(45/(dev.seconds/dev.results.length)*mundos).toFixed(1),...s,
   resultados:dev.results.map(({trace,...r})=>r)};
  fs.appendFileSync(path.join(__dirname,'avaliacoes.jsonl'),JSON.stringify(rec)+'\n');
  if(process.env.TRACE==='1')fs.writeFileSync(path.join(__dirname,'traces_'+nome+'.json'),
   JSON.stringify(dev.results.filter(r=>r.trace).map(r=>({group:r.group,ok:r.ok,centro:r.centro,trace:r.trace}))));
  console.log('AVAL',JSON.stringify({nome,ok:s.ok+'/'+s.total,porGrupo:s.porGrupo,minCentro:s.minCentroMedio,
   epsMin:rec.epsPorMin,velX:rec.velocidadeX,mundos}));}
 await pool.close();console.log('totalEpisodios',total);
})();
