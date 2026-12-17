'use strict';
// Traces reais p/ visual: 1 episodio por individuo da ultima geracao,
// cada um no seu quarto. Replay rotulado, nada encenado.
const fs=require('fs'),path=require('path');
const{Pool,summarize}=require('./pool.js');
(async()=>{
 const gens=fs.readFileSync(path.join(__dirname,'geracoes.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l));
 const gen=gens[gens.length-1];
 const pool=new Pool(2);const jobs=[];let id=0;
 for(const ind of gen.individuos){
  const w=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints',ind.nome+'.json'),'utf8'));
  jobs.push({id:id++,seed:846000000+ind.group*100000+id,group:ind.group,jitter:20,
   individuo:ind.nome,weights:w,exec:{moveScale:ind.moveScale},trace:true});}
 const{results,seconds}=await pool.run(jobs);await pool.close();
 const out=results.map((r,i)=>({individuo:gen.individuos[i].nome,group:r.group,ok:r.ok,
  centro:r.centro,scoreGeracao:gen.individuos[i].ok+'/'+gen.individuos[i].total,trace:r.trace}));
 fs.writeFileSync(path.join(__dirname,'traces_v44.json'),JSON.stringify({geracao:gen.geracao,
  comboDev125:gen.comboDev125,melhoresPorSala:gen.melhoresPorSala,traces:out}));
 console.log('TRACES',out.length,'ok',summarize(results).ok,'epsMin',+(results.length/seconds*60).toFixed(1));
})();
