'use strict';
// Treino noturno 2026-12-16 (Joao aprovou visual, velocidade maxima, varios paralelo).
// Arenas separadas = recortes/quartos reais Two Houses JSON2018, objetos reais,
// raios no visual aprovado; motor v13 (copia v12 intacta + centro do vao <=22px).
// Fisica dt1/60 inalterada. Reaproveita cfg v12 como semente, nada descartado.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const DIR=__dirname;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const mulberry32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rnd=mulberry32(20261217); // resume: estado RNG original nao estava no checkpoint
const GENES={sizeW:[-2,3],forceNear:[.08,.8],switchT:[6,30],finalScale:[.4,2.2]};
const BASE={sizeW:1,forceNear:.25,switchT:14,finalScale:1};
const clampG=c=>{for(const k in GENES)c[k]=Math.min(GENES[k][1],Math.max(GENES[k][0],c[k]));return c;};
const mutate=(c,sigma)=>{const n={};for(const k in GENES){const span=GENES[k][1]-GENES[k][0];
  n[k]=c[k]+(rnd()*2-1)*sigma*span;}return clampG(n);};
const cross=(a,b)=>{const n={};for(const k in GENES)n[k]=rnd()<.5?a[k]:b[k];return n;};

const WORKERS=3,POP=36,GENS=30,NPER=12;
const workers=[];let jobId=0;const pending=new Map();
for(let i=0;i<WORKERS;i++){const w=new Worker(path.join(DIR,'worker.js'));
  w.on('message',m=>{const p=pending.get(m.id);pending.delete(m.id);
    m.error?p.reject(new Error(m.error)):p.resolve(m.res);});
  workers.push(w);}
let rr=0;
const evalCfg=(cfg,base,nPerRoom)=>new Promise((resolve,reject)=>{
  const id=++jobId;pending.set(id,{resolve,reject});
  workers[rr++%WORKERS].postMessage({id,cfg,base,nPerRoom});});
const evalPop=(pop,base,nPer)=>Promise.all(pop.map(c=>evalCfg(c,base,nPer)));

(async()=>{
  const t0=Date.now();
  // RESUME 2026-12-16: processo original morreu (VM reiniciou ~23:00Z) apos gen2, sem relatorio.
  // Retoma da populacao/best/history do checkpoint gen002, sem apagar nem sobrescrever
  // checkpoints gen000-002 nem o log original. Baseline = valor ja medido no log original.
  const ck0=JSON.parse(fs.readFileSync(path.join(DIR,'checkpoints','gen002.json'),'utf8'));
  const stamp=ck0.stamp;
  console.log('resume',new Date().toISOString(),'de gen',ck0.gen,'stamp original',stamp,'workers',WORKERS,'pop',POP,'gens',GENS);
  const baseRes={fitness:888.44,pct:[100,100,100,100],counts:[200,200,200,50],ns:[200,200,200,50],grandePct:100,centroMedio:13.4,tempoMedio:24.3};
  console.log('BASELINE cfg-v12 centro<=22 (log original)',JSON.stringify(baseRes));
  let pop=ck0.populacao;
  let best=ck0.best,bestRes=ck0.bestRes;const history=ck0.history.slice();
  for(let g=ck0.gen+1;g<GENS;g++){
    const base=110000000+g*1000000; // seeds rotativas anti-overfit
    const res=await evalPop(pop,base,NPER);
    const ranked=pop.map((c,i)=>({c,r:res[i]})).sort((a,b)=>b.r.fitness-a.r.fitness);
    if(!bestRes||ranked[0].r.fitness>bestRes.fitness){best=ranked[0].c;bestRes=ranked[0].r;}
    const line={gen:g,bestFitness:ranked[0].r.fitness,pct:ranked[0].r.pct,
      grande:ranked[0].r.grandePct,centro:ranked[0].r.centroMedio,
      tempo:ranked[0].r.tempoMedio,cfg:ranked[0].c,
      mediaFitness:+(res.reduce((a,r)=>a+r.fitness,0)/res.length).toFixed(1),
      decorridoMin:+((Date.now()-t0)/60000).toFixed(1)};
    history.push(line);console.log(JSON.stringify(line));
    const ck={gen:g,stamp,best,bestRes,populacao:pop,history};
    fs.writeFileSync(path.join(DIR,'checkpoints',`gen${String(g).padStart(3,'0')}.json`),JSON.stringify(ck,null,1));
    const elites=ranked.slice(0,6).map(x=>x.c);
    const next=elites.slice();
    while(next.length<POP){
      const a=elites[Math.floor(rnd()*elites.length)],b=elites[Math.floor(rnd()*elites.length)];
      next.push(mutate(cross(a,b),g<20?.18:g<40?.1:.05));}
    pop=next;
  }
  // validacao final inedita pareada: campeao vs baseline, 125/quarto=500 L2
  const valBase=200000000;
  const [valBest,valBaseRes]=await Promise.all([evalCfg(best,valBase,125),evalCfg(BASE,valBase,125)]);
  console.log('VALIDACAO campeao',JSON.stringify(valBest));
  console.log('VALIDACAO baseline',JSON.stringify(valBaseRes));
  const report={stamp,resume:{deCheckpoint:'gen002.json',motivo:'processo original morreu apos gen2 (VM reiniciou ~23:00Z), sem relatorio; retomado da populacao do checkpoint, checkpoints/log originais preservados'},fim:new Date().toISOString(),duracaoResumeMin:+((Date.now()-t0)/60000).toFixed(1),
    ambiente:'arenas quartos reais Two Houses JSON2018, objetos reais, motor v13 centro<=22, fisica dt1/60 inalterada',
    niveis:{L0:'transporte ate linha porta',L1:'retirada parede/alinhamento',L2:'selo+centro 4 quartos',L3:'equipe sequencial 2 quartos <=118s (proxy, nao 2 agentes simultaneos)'},
    workers:WORKERS,pop:POP,gens:GENS,episodiosTreinoAprox:POP*GENS*(NPER*4+NPER+NPER*2),
    baselineCfgV12:baseRes,campeaoCfg:best,campeaoTreino:bestRes,
    validacaoInedita:{campeao:valBest,baseline:valBaseRes,
      deltaPp:valBest.pct.map((x,i)=>+(x-valBaseRes.pct[i]).toFixed(1))},
    history,
    hashes:{motorV13:sha(path.join(DIR,'v13_motor_centro.js')),
      json2018:sha(path.join(DIR,'../../recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))},
    nota:'Lab dt1/60 AABB sem rotacao, nao Box2D. Raios no visual aprovado, nao neste motor headless.'};
  const rf=path.join(DIR,'relatorio_noturno_resume_'+stamp.replace(/[:.]/g,'-')+'.json');
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  console.log('FILE',rf,sha(rf));
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
