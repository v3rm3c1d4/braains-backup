// worker gen11: motor v15 (falha=0), progresso por episodio p/ log10/checkpoint25
'use strict';
const {parentPort}=require('worker_threads');
const v=require('./v15_motor_taco.js');
let PROG=null;
function ep(seed,room,cfg,forceId){
  const c=Object.assign({},cfg); if(forceId)c.forceId=forceId;
  const r=v.run(seed,room,'atual',c); const m=r.metrics||{};
  if(PROG)parentPort.postMessage({progress:1});
  return {ok:!!r.ok,t:r.t||118,pontos:r.pontos||0,
    centro:(r.centroDist!=null?r.centroDist:(m.centroDist!=null?m.centroDist:999)),
    retirada:!!m.retiradaParede,transporte:!!m.transporte,alinhamento:!!m.alinhamentoFinal,
    bat:m.batContact||0,door:r.door};
}
function evaluate(job){
  const {cfg,base,nPerRoom,fase}=job; PROG=job.progress?1:null;
  let L=[0,0,0,0],N=[0,0,0,0],centroSum=0,tSum=0,okN=0,ptsSum=0,batSum=0;
  const porPorta={};
  for(let room=0;room<4;room++)for(let i=0;i<nPerRoom;i++){
    const r=ep(base+room*100000+i,room,cfg);
    N[0]++; if(r.transporte||r.ok)L[0]++;
    N[1]++; if(r.retirada||r.alinhamento||r.ok)L[1]++;
    N[2]++; if(r.ok)L[2]++;
    centroSum+=Math.min(r.centro,200); ptsSum+=r.pontos; batSum+=r.bat;
    if(r.ok){tSum+=r.t;okN++;}
    const dk=r.door.join(','); porPorta[dk]=porPorta[dk]||{ok:0,n:0};
    porPorta[dk].n++; if(r.ok)porPorta[dk].ok++;
  }
  let grandeOk=0; const nG=nPerRoom;
  for(let i=0;i<nG;i++){const r=ep(base+500000+i,0,cfg,149); if(r.ok)grandeOk++;}
  for(let i=0;i<nPerRoom;i++){
    const a=ep(base+700000+i,i%4,cfg), b=ep(base+800000+i,(i+1)%4,cfg);
    N[3]++; if(a.ok&&b.ok&&(a.t+b.t)<=118)L[3]++;
  }
  const pct=L.map((x,i)=>N[i]?x/N[i]*100:0);
  const ptsMed=ptsSum/N[2];
  // curriculum progressivo: fase0 L0/L1, fase1 L2, fase2 L3+pontos centro
  const W=fase===0?[3,3,1,.5]:fase===1?[1,1,4,1]:[.5,.5,3,3];
  const fitness=pct.reduce((a,p,i)=>a+p*W[i],0)+(grandeOk/nG*100)*1.5
    +ptsMed*0.6-centroSum/N[2]*0.3-(okN?tSum/okN:118)*0.1;
  return {fitness:+fitness.toFixed(2),pct:pct.map(x=>+x.toFixed(1)),counts:L,ns:N,
    grandePct:+(grandeOk/nG*100).toFixed(1),centroMedio:+(centroSum/N[2]).toFixed(1),
    pontosMedio:+ptsMed.toFixed(1),batContatoMedio:Math.round(batSum/N[2]),
    tempoMedio:okN?+(tSum/okN).toFixed(1):null,porPorta};
}
parentPort.on('message',job=>{try{parentPort.postMessage({id:job.id,res:evaluate(job)});}
  catch(e){parentPort.postMessage({id:job.id,error:String(e&&e.stack||e)});}});
