'use strict';
// Benchmark honesto + equivalencia v43 x v44 (mesmos jobs/pesos/seeds).
// Cada mundo = 1 individuo no seu quarto real isolado, simultaneos.
const fs=require('fs'),path=require('path'),os=require('os');
const{Pool,summarize}=require('./pool.js');
const combo=JSON.parse(fs.readFileSync(path.join(__dirname,'referencia_combo_v43.json'),'utf8'));
function jobs(per,seedBase){const js=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<per;i++)
  js.push({id:id++,seed:seedBase+g*100000+i,group:g,jitter:20,individuo:'combo_v43_g'+g,weights:combo});
 return js;}
(async()=>{
 // 1) equivalencia: worker v43 vs v44, mesmos 25 jobs (5/grupo)
 const eq=jobs(5,843100000);
 const pOld=new Pool(2,path.join(__dirname,'..','sala_isolada_v43','worker.js'),false);
 const rOld=await pOld.run(eq.map(j=>({...j})));await pOld.close();
 const pNew=new Pool(2);
 const rNew=await pNew.run(eq.map(j=>({...j})));await pNew.close();
 let dif=0;for(let i=0;i<eq.length;i++){
  const a=rOld.results[i],b=rNew.results[i];
  if(a.ok!==b.ok||a.centro!==b.centro||a.minCentro!==b.minCentro){dif++;
   console.log('DIF',i,a.ok,a.centro,a.minCentro,'vs',b.ok,b.centro,b.minCentro);}}
 console.log('EQUIVALENCIA v43xv44 jobs=25 diferencas='+dif,
  'okOld='+summarize(rOld.results).ok,'okNew='+summarize(rNew.results).ok);
 // 2) benchmark progressivo, mesmos 60 jobs (12/grupo) por N, pool persistente
 //    com aquecimento (1 job/mundo) fora da medicao; reporta startup a parte.
 const bench=[];
 for(const n of[2,4,6,8,12,16]){
  const t0=Date.now();const pool=new Pool(n);
  await pool.run(jobs(2,843000000).slice(0,n).map((j,i)=>({...j,id:i})));
  const startupS=+((Date.now()-t0)/1000).toFixed(1);
  const{results,seconds}=await pool.run(jobs(12,843100000));
  const s=summarize(results);
  const rec={mundos:n,eps:results.length,segundos:+seconds.toFixed(1),
   epsPorMin:+(results.length/seconds*60).toFixed(1),ok:s.ok,porGrupo:s.porGrupo,erros:s.erros,
   startupS,rssMB:Math.round(process.memoryUsage().rss/1048576),
   load1:+os.loadavg()[0].toFixed(2)};
  bench.push(rec);console.log('BENCH',JSON.stringify(rec));
  await pool.close();}
 const best=bench.reduce((a,b)=>b.epsPorMin>a.epsPorMin?b:a);
 console.log('MAXIMO_THROUGHPUT',JSON.stringify(best));
 fs.writeFileSync(path.join(__dirname,'bench_v44.json'),
  JSON.stringify({quando:new Date().toISOString(),equivalenciaDiferencas:dif,bench,escolhido:best.mundos},null,1));
})();
