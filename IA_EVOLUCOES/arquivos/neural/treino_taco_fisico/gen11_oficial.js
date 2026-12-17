'use strict';
// GEN11 OFICIAL 2026-12-16: visual aprovado Joao, backup remoto restauravel
// confirmado (gate), motor v15 falha=0. Niveis aprovados L0-L3, sem L4-L10,
// sem integracao. Pop gen010 -> avalia pais -> elites5+crossover+mutacao ->
// avalia filhos mesmas seeds treino -> campeao filho. Log a cada 10 episodios,
// checkpoint parcial a cada 25 episodios. Validacao inedita pareada campeao
// gen11 vs campeao gen010 (anterior), seeds 460M nunca usadas.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const DIR=__dirname;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const gate=JSON.parse(fs.readFileSync(path.join(DIR,'BACKUP_REMOTO_RESTAURAVEL_CONFIRMADO.json'),'utf8'));
if(gate.confirmado!==true||gate.restauracaoRemota!=='OK'){console.error('GATE FECHADO');process.exit(2);}
if(fs.existsSync(path.join(DIR,'checkpoints/gen011.json'))){console.error('gen011 ja existe');process.exit(2);}
const GENES={sizeW:[-2,3],forceNear:[.08,.8],switchT:[6,30],standOff:[14,44],pushScale:[.5,1.4],corrGain:[0,2.5],batNavDist:[100,260],navBatPeriod:[4,20],recoveryT:[.5,3]};
const mulberry32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rnd=mulberry32(202612162211);
const clampG=c=>{for(const k in GENES)c[k]=Math.min(GENES[k][1],Math.max(GENES[k][0],c[k]));return c;};
const mutate=(c,s)=>{const n={};for(const k in GENES)n[k]=c[k]+(rnd()*2-1)*s*(GENES[k][1]-GENES[k][0]);return clampG(n);};
const cross=(a,b)=>{const n={};for(const k in GENES)n[k]=rnd()<.5?a[k]:b[k];return n;};
const ck10=JSON.parse(fs.readFileSync(path.join(DIR,'checkpoints/gen010.json'),'utf8'));
const logF=path.join(DIR,'logs/gen011.log');
const log=s=>{const l=new Date().toISOString()+' '+s;console.log(l);fs.appendFileSync(logF,l+'\n');};
let eps=0,lastCk=0;
function progress(){
  eps++;
  if(eps%10===0)log('episodios='+eps);
  if(eps-lastCk>=25){lastCk=eps;
    fs.writeFileSync(path.join(DIR,'logs/gen011_checkpoint_parcial.json'),
      JSON.stringify({eps,stamp:new Date().toISOString(),gate},null,1));}
}
const workers=[];let jobId=0;const pending=new Map();
for(let i=0;i<3;i++){const w=new Worker(path.join(DIR,'worker_v15.js'));
  w.on('message',m=>{if(m.progress){progress();return;}
    const p=pending.get(m.id);pending.delete(m.id);
    m.error?p.reject(new Error(m.error)):p.resolve(m.res);});
  workers.push(w);}
let rr=0;
const evalCfg=(cfg,base,nPerRoom,fase)=>new Promise((resolve,reject)=>{
  const id=++jobId;pending.set(id,{resolve,reject});
  workers[rr++%3].postMessage({id,cfg,base,nPerRoom,fase,progress:1});});
const evalPop=(pop,base,nPer,fase)=>Promise.all(pop.map(c=>evalCfg(c,base,nPer,fase)));
(async()=>{
  const t0=Date.now(),stamp=new Date().toISOString();
  log('GEN11 INICIO gate='+gate.commit+' motor=v15 falha=0 niveis=L0-L3 sem L4-L10');
  log('divergencias conhecidas: movel grande 128x56 0/25; porta 14,14 0%');
  const pop=ck10.populacao;
  const resPais=await evalPop(pop,431000000,6,2);
  const rankedPais=pop.map((c,i)=>({c,r:resPais[i]})).sort((a,b)=>b.r.fitness-a.r.fitness);
  log('pais avaliados melhorFitness='+rankedPais[0].r.fitness+' pct='+rankedPais[0].r.pct.join('/'));
  const elites=rankedPais.slice(0,5).map(x=>x.c);
  const filhos=elites.slice();
  while(filhos.length<pop.length){
    const a=elites[Math.floor(rnd()*elites.length)],b=elites[Math.floor(rnd()*elites.length)];
    filhos.push(mutate(cross(a,b),.10));}
  const resFilhos=await evalPop(filhos,431000000,6,2);
  const ranked=filhos.map((c,i)=>({c,r:resFilhos[i]})).sort((a,b)=>b.r.fitness-a.r.fitness);
  const campeao=ranked[0];
  log('filhos avaliados campeaoFitness='+campeao.r.fitness+' pct='+campeao.r.pct.join('/')+' grande='+campeao.r.grandePct);
  // validacao inedita pareada: campeao gen11 vs campeao gen010, seeds 460M, 25/quarto
  const [valNovo,valAnt]=await Promise.all([
    evalCfg(campeao.c,460000000,25,2),evalCfg(ck10.best,460000000,25,2)]);
  log('VALIDACAO gen11 pct='+valNovo.pct.join('/')+' centro='+valNovo.centroMedio+' tempo='+valNovo.tempoMedio+' pontos='+valNovo.pontosMedio);
  log('VALIDACAO gen010 pct='+valAnt.pct.join('/')+' centro='+valAnt.centroMedio+' tempo='+valAnt.tempoMedio+' pontos='+valAnt.pontosMedio);
  const ck={gen:11,fase:2,stamp,fim:new Date().toISOString(),
    duracaoMin:+((Date.now()-t0)/60000).toFixed(1),gate,
    motor:'v15_motor_taco.js falha=0, so selado centro<=22 pontua',
    divergenciasConhecidas:['movel grande 128x56 id149: 0/25 anterior e gen010 (teste mecanica)','porta 14,14: 0% anterior e gen010'],
    best:campeao.c,bestRes:campeao.r,populacao:filhos,
    pais:rankedPais.map(x=>({cfg:x.c,res:x.r})),
    filhos:ranked.map(x=>({cfg:x.c,res:x.r})),
    validacaoInedita:{seeds:'460000000+room*100000+i, 25/quarto=100, pareado',
      gen11:valNovo,gen010Anterior:valAnt,
      deltaPp:valNovo.pct.map((x,i)=>+(x-valAnt.pct[i]).toFixed(1))},
    history:(ck10.history||[]).concat([{gen:11,fase:2,bestFitness:campeao.r.fitness,
      pct:campeao.r.pct,centro:campeao.r.centroMedio,pontos:campeao.r.pontosMedio,
      validacaoPct:valNovo.pct,validacaoAnteriorPct:valAnt.pct}]),
    anterior:ck10.anterior,episodiosTotal:eps,
    hashes:{motorV15:sha(path.join(DIR,'v15_motor_taco.js')),
      workerV15:sha(path.join(DIR,'worker_v15.js')),
      gen010:sha(path.join(DIR,'checkpoints/gen010.json')),
      gate:sha(path.join(DIR,'BACKUP_REMOTO_RESTAURAVEL_CONFIRMADO.json'))},
    nota:'gen11 oficial L0-L3 sem L4-L10 sem integracao; lab dt1/60 AABB nao Box2D'};
  const f=path.join(DIR,'checkpoints/gen011.json');
  fs.writeFileSync(f,JSON.stringify(ck,null,1),{flag:'wx'});
  log('GEN11 OK '+f+' sha256='+sha(f)+' episodios='+eps);
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
