'use strict';
// Treino autorizado Joao 2026-12-16 21:30 visual aprovado: taco fisico 12x42
// empurrando objeto/tirando da parede, pontos centro ate 1000.
// L0-L3 progressivo, 3 workers paralelo, cenarios/objetos reais JSON2018.
// Gen contaminada sem taco NAO usada; semente = cfg anterior no motor novo.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const DIR=__dirname;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const mulberry32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const rnd=mulberry32(202612162130);
const GENES={sizeW:[-2,3],forceNear:[.08,.8],switchT:[6,30],standOff:[14,44],pushScale:[.5,1.4],corrGain:[0,2.5],batNavDist:[100,260],navBatPeriod:[4,20],recoveryT:[.5,3]};
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:26,pushScale:1,corrGain:1,batNavDist:160,navBatPeriod:6,recoveryT:1.6};
const clampG=c=>{for(const k in GENES)c[k]=Math.min(GENES[k][1],Math.max(GENES[k][0],c[k]));return c;};
const mutate=(c,sigma)=>{const n={};for(const k in GENES){const span=GENES[k][1]-GENES[k][0];
  n[k]=c[k]+(rnd()*2-1)*sigma*span;}return clampG(n);};
const cross=(a,b)=>{const n={};for(const k in GENES)n[k]=rnd()<.5?a[k]:b[k];return n;};
const WORKERS=3,POP=12,GENS=12,NPER=4;
const workers=[];let jobId=0;const pending=new Map();
for(let i=0;i<WORKERS;i++){const w=new Worker(path.join(DIR,'worker.js'));
  w.on('message',m=>{const p=pending.get(m.id);pending.delete(m.id);
    m.error?p.reject(new Error(m.error)):p.resolve(m.res);});
  workers.push(w);}
let rr=0;
const evalCfg=(cfg,base,nPerRoom,fase)=>new Promise((resolve,reject)=>{
  const id=++jobId;pending.set(id,{resolve,reject});
  workers[rr++%WORKERS].postMessage({id,cfg,base,nPerRoom,fase});});
const evalPop=(pop,base,nPer,fase)=>Promise.all(pop.map(c=>evalCfg(c,base,nPer,fase)));
const faseDe=g=>g<5?0:g<10?1:2;
(async()=>{
  const t0=Date.now(),stamp=new Date().toISOString();
  console.log('inicio',stamp,'workers',WORKERS,'pop',POP,'gens',GENS);
  const anterior=await evalCfg(BASE,410000000,25,2);
  console.log('ANTERIOR cfg-base taco-fisico',JSON.stringify(anterior));
  let pop=[BASE]; while(pop.length<POP)pop.push(mutate(BASE,.4));
  let best=null,bestRes=null;const history=[];
  for(let g=0;g<GENS;g++){
    const fase=faseDe(g),base=420000000+g*1000000;
    const res=await evalPop(pop,base,NPER,fase);
    const ranked=pop.map((c,i)=>({c,r:res[i]})).sort((a,b)=>b.r.fitness-a.r.fitness);
    best=ranked[0].c;bestRes=ranked[0].r;
    const line={gen:g,fase,bestFitness:ranked[0].r.fitness,pct:ranked[0].r.pct,
      grande:ranked[0].r.grandePct,centro:ranked[0].r.centroMedio,
      pontos:ranked[0].r.pontosMedio,tempo:ranked[0].r.tempoMedio,
      bat:ranked[0].r.batContatoMedio,cfg:ranked[0].c,
      mediaFitness:+(res.reduce((a,r)=>a+r.fitness,0)/res.length).toFixed(1),
      decorridoMin:+((Date.now()-t0)/60000).toFixed(1)};
    history.push(line);console.log(JSON.stringify(line));
    const ck={gen:g,fase,stamp,best,bestRes,populacao:pop,history,anterior};
    fs.writeFileSync(path.join(DIR,'checkpoints',`gen${String(g).padStart(3,'0')}.json`),JSON.stringify(ck,null,1));
    const elites=ranked.slice(0,5).map(x=>x.c);
    const next=elites.slice();
    while(next.length<POP){
      const a=elites[Math.floor(rnd()*elites.length)],b=elites[Math.floor(rnd()*elites.length)];
      next.push(mutate(cross(a,b),g<8?.22:.1));}
    pop=next;
  }
  // validacao inedita pareada campeao vs anterior: 50/quarto=200 L2, 50 L3
  const valBase=430000000;
  const [valBest,valAnt]=await Promise.all([evalCfg(best,valBase,50,2),evalCfg(BASE,valBase,50,2)]);
  console.log('VALIDACAO campeao',JSON.stringify(valBest));
  console.log('VALIDACAO anterior',JSON.stringify(valAnt));
  const report={stamp,fim:new Date().toISOString(),duracaoMin:+((Date.now()-t0)/60000).toFixed(1),
    ambiente:'quartos reais Two Houses JSON2018, objetos reais, taco fisico 12x42 frente/centro sem colisao parede, so contato taco empurra/arrasta da parede, pontos centro ate1000 (700-14*desvio+300 selo centro)',
    niveis:{L0:'transporte ate linha porta',L1:'retirada parede/alinhamento',L2:'selo+centro<=22 4 quartos',L3:'equipe sequencial 2 quartos <=118s (proxy, nao simultaneo)'},
    curriculum:'gen0-4 peso L0/L1, gen5-9 L2, gen10-11 L3+pontos',
    workers:WORKERS,pop:POP,gens:GENS,
    anteriorCfg:BASE,anterior,anteriorNota:'cfg anterior no motor taco-fisico; numeros contaminados sem taco (100vs100) invalidos, nao comparaveis',
    campeaoCfg:best,campeaoTreino:bestRes,
    validacaoInedita:{campeao:valBest,anterior:valAnt,
      deltaPp:valBest.pct.map((x,i)=>+(x-valAnt.pct[i]).toFixed(1))},
    history,
    hashes:{motorV14:sha(path.join(DIR,'v14_motor_taco.js')),
      json2018:sha(path.join(DIR,'../../recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))},
    nota:'Lab dt1/60 AABB sem rotacao, nao Box2D. Raios no visual aprovado, nao neste motor headless.'};
  const rf=path.join(DIR,'relatorio_taco_'+stamp.replace(/[:.]/g,'-')+'.json');
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  console.log('FILE',rf,sha(rf));
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
