'use strict';
const {parentPort}=require('worker_threads');
const v=require('./v13_motor_centro.js');
function ep(seed,room,cfg,forceId){
  const c=Object.assign({},cfg); if(forceId)c.forceId=forceId;
  const r=v.run(seed,room,'atual',c);
  const m=r.metrics||{};
  return {ok:!!r.ok,t:r.t||118,centro:(r.centroDist!=null?r.centroDist:(m.centroDist!=null?m.centroDist:999)),
    retirada:!!m.retiradaParede,transporte:!!m.transporte,alinhamento:!!m.alinhamentoFinal,
    moved:r.moved||0,door:r.door};
}
function evaluate(job){
  const {cfg,base,nPerRoom}=job; let L=[0,0,0,0],N=[0,0,0,0],centroSum=0,tSum=0,okN=0;
  // L0 percepcao/movimento: transporte do movel ate linha da porta
  // L1 interacao: retirada da parede + alinhamento
  // L2 barricada: selo topologico + centro <=22, 4 quartos reais
  // L3 equipe sequencial: 2 quartos selados no centro somando <=118s (proxy, nao 2 agentes simultaneos)
  for(let room=0;room<4;room++)for(let i=0;i<nPerRoom;i++){
    const r=ep(base+room*100000+i,room,cfg);
    N[0]++; if(r.transporte||r.ok)L[0]++;
    N[1]++; if(r.retirada||r.alinhamento||r.ok)L[1]++;
    N[2]++; if(r.ok)L[2]++;
    centroSum+=Math.min(r.centro,200); if(r.ok){tSum+=r.t;okN++;}
  }
  // movel grande real 128x56 id149 entra no L2 extra
  let grandeOk=0; const nG=nPerRoom;
  for(let i=0;i<nG;i++){const r=ep(base+500000+i,0,cfg,149); if(r.ok)grandeOk++;}
  for(let i=0;i<nPerRoom;i++){
    const a=ep(base+700000+i,i%4,cfg), b=ep(base+800000+i,(i+1)%4,cfg);
    N[3]++; if(a.ok&&b.ok&&(a.t+b.t)<=118)L[3]++;
  }
  const pct=L.map((x,i)=>N[i]?x/N[i]*100:0);
  const fitness=pct[2]*3+pct[3]*2+pct[1]+pct[0]+(grandeOk/nG*100)*2
    -centroSum/(N[2])*0.5-(okN?tSum/okN:118)*0.2;
  return {fitness:+fitness.toFixed(2),pct:pct.map(x=>+x.toFixed(1)),counts:L,ns:N,
    grandePct:+(grandeOk/nG*100).toFixed(1),centroMedio:+(centroSum/N[2]).toFixed(1),
    tempoMedio:okN?+(tSum/okN).toFixed(1):null};
}
parentPort.on('message',job=>{try{parentPort.postMessage({id:job.id,res:evaluate(job)});}
  catch(e){parentPort.postMessage({id:job.id,error:String(e&&e.stack||e)});}});
