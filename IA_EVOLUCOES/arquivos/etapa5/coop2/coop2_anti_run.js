// Runner anti-interferência: pool de 2 workers, configs x seeds, checkpoint
// versionado por estágio (nada apagado), throughput eps/s medido em parede.
// Uso: node coop2_anti_run.js <spec.json>
// spec: {stage, spawn, seeds:[inicio,n], configs:[{name,variant,flags}], pairedBaseline:'atual'}
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(!isMainThread){
  const {runEpisodeAnti}=require('./coop2_anti_env.js');
  const out=workerData.tasks.map(t=>({config:t.config,spawn:t.spawn,
    results:t.seeds.map(s=>runEpisodeAnti(s,{variant:t.variant,flags:t.flags,spawn:t.spawn}))}));
  parentPort.postMessage(out);
}else{
  (async()=>{
    const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
    const spawns=spec.spawns||[spec.spawn||'variavel'];
    const seeds=Array.from({length:spec.seeds[1]},(_,i)=>spec.seeds[0]+i);
    const tasks=[];
    for(const spawn of spawns)for(const c of spec.configs)
      tasks.push({config:c.name,variant:c.variant||'atual',flags:c.flags||{},spawn,seeds});
    // 2 workers: divide tarefas em 2 filas balanceadas por nº de episódios
    const queues=[[],[]];let qi=0;
    // quebra configs em blocos de seeds p/ balancear
    const blocks=[];
    for(const t of tasks){const half=Math.ceil(t.seeds.length/2);
      blocks.push({...t,seeds:t.seeds.slice(0,half)},{...t,seeds:t.seeds.slice(half)});}
    blocks.forEach(b=>queues[qi++%2].push(b));
    const totalEps=tasks.reduce((a,t)=>a+t.seeds.length,0);
    const t0=Date.now();
    const parts=await Promise.all(queues.map(q=>new Promise((res,rej)=>{
      const wk=new Worker(__filename,{workerData:{tasks:q}});
      wk.on('message',res);wk.on('error',rej);})));
    const wallS=(Date.now()-t0)/1000;
    const byKey={};
    for(const part of parts)for(const r of part){
      const k=r.spawn+'|'+r.config;
      (byKey[k]=byKey[k]||[]).push(...r.results);}
    const wilson=(succ,n)=>{const p=succ/n,z=1.96,den=1+z*z/n;
      const c=(p+z*z/(2*n))/den,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;
      return [+(c-h).toFixed(4),+(c+h).toFixed(4)];};
    const summary={};
    for(const k of Object.keys(byKey).sort()){
      const rs=byKey[k].sort((a,b)=>a.seed-b.seed),n=rs.length;
      const succ=rs.filter(r=>r.success).length;
      const avg=f=>+(rs.reduce((a,r)=>a+f(r),0)/n).toFixed(2);
      summary[k]={n,successRate:+(succ/n).toFixed(4),ic95:wilson(succ,n),
        deliveredAvg:avg(r=>r.delivered),timeAvg:avg(r=>r.time),
        timeSuccessAvg:succ?+(rs.filter(r=>r.success).reduce((a,r)=>a+r.time,0)/succ).toFixed(2):null,
        collisionsAvg:avg(r=>r.collisions),replansAvg:avg(r=>r.replans),
        takeoversAvg:avg(r=>r.takeovers),
        diagAvg:Object.fromEntries(Object.keys(rs[0].diag).map(dk=>
          [dk,avg(r=>r.diag[dk]||0)])),
        shelters:Object.fromEntries([...new Set(rs.map(r=>r.shelter))]
          .map(s=>[s,rs.filter(r=>r.shelter===s).length]))};
      console.log(k,JSON.stringify(summary[k]));
    }
    // pareado vs baseline (mesmas seeds/spawn): McNemar discordantes
    const paired={};
    const baseName=spec.pairedBaseline||'atual';
    for(const spawn of spawns){
      const base=byKey[spawn+'|'+baseName];if(!base)continue;
      const bm=new Map(base.map(r=>[r.seed,r]));
      for(const c of spec.configs){if(c.name===baseName)continue;
        const rs=byKey[spawn+'|'+c.name];if(!rs)continue;
        let win=0,lose=0,both=0,neither=0,delDiff=0,timeDiff=0;
        for(const r of rs){const b=bm.get(r.seed);
          if(r.success&&!b.success)win++;else if(!r.success&&b.success)lose++;
          else if(r.success)both++;else neither++;
          delDiff+=r.delivered-b.delivered;timeDiff+=r.time-b.time;}
        paired[spawn+'|'+c.name+'_vs_'+baseName]={win,lose,both,neither,
          successDiffPp:+((win-lose)/rs.length*100).toFixed(1),
          deliveredDiffAvg:+(delDiff/rs.length).toFixed(3),
          timeDiffAvg:+(timeDiff/rs.length).toFixed(2)};
        console.log('PAREADO',spawn,c.name,JSON.stringify(paired[spawn+'|'+c.name+'_vs_'+baseName]));
      }
    }
    const out={createdAt:new Date().toISOString(),stage:spec.stage,spawns,
      seeds:[seeds[0],seeds[seeds.length-1]],nSeeds:seeds.length,workers:2,
      configs:spec.configs,totalEpisodes:totalEps,wallS:+wallS.toFixed(1),
      throughputEpsPerS:+(totalEps/wallS).toFixed(2),summary,paired,
      results:Object.fromEntries(Object.entries(byKey).map(([k,v])=>
        [k,v.sort((a,b)=>a.seed-b.seed)]))};
    out.sha256=crypto.createHash('sha256').update(JSON.stringify(out)).digest('hex');
    const dir=path.join(__dirname,'checkpoints');fs.mkdirSync(dir,{recursive:true});
    const file=path.join(dir,`coop2_anti_${spec.stage}_${out.createdAt.replace(/[:.]/g,'-')}.json`);
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log(`THROUGHPUT ${out.throughputEpsPerS} eps/s (${totalEps} eps, ${out.wallS}s parede, 2 workers)`);
    console.log('ARQUIVO',file,'SHA256',out.sha256);
  })().catch(e=>{console.error(e);process.exit(1);});
}
