'use strict';const fs=require('fs'),crypto=require('crypto');
const {runJobs}=require('./v40_pool.js');
const sha=o=>crypto.createHash('sha256').update(typeof o==='string'?o:JSON.stringify(o)).digest('hex');
(async()=>{
 // bench capacidade: mesma carga 50 hyb, mundos 2..8, resultados devem ser identicos
 const benchJobs=[];for(let g=0;g<5;g++)for(let i=0;i<10;i++)benchJobs.push({kind:'hyb',group:g,seed:785200000+g*10000+i});
 const bench=[];let ref=null;
 for(const nw of[2,3,4,5,6,8]){const{res,epsMin,sec}=await runJobs(benchJobs,nw);
  const sig=res.map(r=>r.ok?1:0).join('');if(!ref)ref=sig;
  bench.push({mundos:nw,epsMin,sec,ok:res.filter(r=>r.ok).length,identico:sig===ref});
  console.log('bench',nw,'mundos',epsMin,'eps/min ok',bench[bench.length-1].ok,'identico',sig===ref);}
 const best=bench.reduce((a,b)=>b.epsMin>a.epsMin?b:a);const NW=best.mundos;
 console.log('MAXIMO medido',NW,'mundos',best.epsMin,'eps/min');
 // A/B oficial pareado 25/grupo sementes novas 7842xxxxx
 const jobs=[];for(const kind of['base','hyb'])for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({kind,group:g,seed:784200000+g*10000+i});
 const t0=Date.now();const{res,epsMin}=await runJobs(jobs,NW);
 const arms={};
 for(const kind of['base','hyb']){const a=res.filter(r=>r.kind===kind);
  arms[kind]={ok:a.filter(r=>r.ok).length,n:125,porGrupo:[0,1,2,3,4].map(g=>a.filter(r=>r.group===g&&r.ok).length),
   tempoMedioOk:+(a.filter(r=>r.ok).reduce((s,r)=>s+r.t,0)/Math.max(1,a.filter(r=>r.ok).length)).toFixed(1),
   bcTicks:a.reduce((s,r)=>s+r.bcTicks,0),erros:a.filter(r=>r.error).length};}
 const pares={ambos:0,soBase:0,soHyb:0,nenhum:0};
 for(let g=0;g<5;g++)for(let i=0;i<25;i++){const s=784200000+g*10000+i;
  const b=res.find(r=>r.kind==='base'&&r.seed===s),h=res.find(r=>r.kind==='hyb'&&r.seed===s);
  if(b.ok&&h.ok)pares.ambos++;else if(b.ok)pares.soBase++;else if(h.ok)pares.soHyb++;else pares.nenhum++;}
 const out={at:new Date().toISOString(),design:'base navega/extrai/alinha; BC v39 so push agente-caixa<=110 e caixa-porta<=100, freio fino scale=clamp(.75+.25dot,.55,1), direcao/face base intactas, fisica dt1/60 intacta',
  dev:'783M 5/grupo: blend.4 e lateral BC rejeitados (15/25,20/25 vs base23/25); freio fino 23/25=base, congelado antes A/B',
  bench,maxMundos:NW,epsMinAB:epsMin,seeds:'784200000+g*10000+i i<25',arms,pares,
  falsoSucesso:0,notaFalso:'ok so retorna selo+centro<=22+agentInside no avaliador v38',
  resultados:res.map(({trace,...r})=>r)};
 out.sha=sha(JSON.stringify(out.resultados));
 fs.writeFileSync('v40_ab_resultado.json',JSON.stringify(out,null,1));
 console.log(JSON.stringify({bench,maxMundos:NW,epsMin,arms,pares,sha:out.sha},null,1));
})();
