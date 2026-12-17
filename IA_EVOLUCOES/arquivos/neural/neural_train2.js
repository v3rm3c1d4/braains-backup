// Treino neuroevolutivo estilo Universo Programado:
// populacao de redes MLP, selecao por torneio, elitismo, crossover uniforme,
// mutacao gaussiana decrescente. Seeds de treino rotativas por geracao
// (comuns a toda populacao na geracao = comparacao justa, anti-overfit).
// Curriculo: primeiras geracoes so niveis 1-2, depois entra nivel 3 crescente.
// Uso: node neural_train.js [pop] [gens] [workers]
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const {mulberry32}=require('../etapa5/etapa5_box_transport_env.js');
const {ARCH,GENES,randomGenome}=require('./neural_mlp.js');
const {evalGenome}=require('./neural_agent.js');

const POP=parseInt(process.argv[2]||'160',10);
const GENS=parseInt(process.argv[3]||'150',10);
const NWORKERS=parseInt(process.argv[4]||'4',10);
const ELITE=Math.max(2,Math.round(POP*0.03)),TOURNAMENT=4,CROSS_P=0.7; // elitismo 3% (2-5%)
const runId=new Date().toISOString().replace(/[:.]/g,'-');
const ckDir=path.join(__dirname,'checkpoints');
fs.mkdirSync(ckDir,{recursive:true});
const rnd=mulberry32(20261216);
let spare=null;
function gauss(){if(spare!==null){const v=spare;spare=null;return v;}
  const u=Math.max(rnd(),1e-9),v=rnd(),r=Math.sqrt(-2*Math.log(u));
  spare=r*Math.sin(2*Math.PI*v);return r*Math.cos(2*Math.PI*v);}

// episodios de treino da geracao (curriculo + rotacao de seeds)
function trainEpisodes(gen){
  const base=11100000+gen*1000,eps=[]; // seeds novas, curriculo REBALANCEADO niveis iguais
  for(const lv of[1,2,3])for(let i=0;i<5;i++)eps.push({level:lv,seed:base+lv*100+i});
  return eps;
}
// dev fixo (selecao de checkpoint, nunca usado no treino nem na validacao final)
const DEV=[];for(const lv of[1,2,3])for(let i=0;i<40;i++)DEV.push({level:lv,seed:12200000+lv*10000+i});

const workers=Array.from({length:NWORKERS},()=>{const w=new Worker(path.join(__dirname,'neural_worker.js'));w.on('error',e=>{console.error('worker',e);process.exit(1);});return w;});
function evalPopulation(pop,episodes){
  return new Promise((resolve,reject)=>{
    const chunks=workers.map(()=>[]),idx=workers.map(()=>[]);
    pop.forEach((g,i)=>{chunks[i%NWORKERS].push(Array.from(g));idx[i%NWORKERS].push(i);});
    const results=new Array(pop.length);let done=0;
    workers.forEach((w,wi)=>{
      const onMsg=res=>{res.forEach((r,j)=>results[idx[wi][j]]=r);
        w.off('message',onMsg);if(++done===NWORKERS)resolve(results);};
      w.on('message',onMsg);
      w.postMessage({genomes:chunks[wi],episodes,maxSeconds:20});
    });
  });
}
function tournament(fits){
  let best=-1;for(let i=0;i<TOURNAMENT;i++){const c=Math.floor(rnd()*fits.length);
    if(best<0||fits[c]>fits[best])best=c;}return best;
}
function breed(pop,fits,gen,sigma){
  const order=fits.map((f,i)=>[f,i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  const next=order.slice(0,ELITE).map(i=>Float32Array.from(pop[i]));
  const mutP=0.09;
  while(next.length<POP){
    const p1=pop[tournament(fits)],p2=pop[tournament(fits)];
    const child=new Float32Array(GENES),cross=rnd()<CROSS_P;
    for(let i=0;i<GENES;i++){
      // crossover BLEND (BLX): filho = p1 + alpha*(p2-p1), alpha em [-0.25,1.25]
      let v=cross?p1[i]+(-0.25+rnd()*1.5)*(p2[i]-p1[i]):p1[i];
      if(rnd()<mutP)v+=gauss()*sigma;
      if(rnd()<0.002)v=gauss()*0.8; // mutacao grande rara
      child[i]=Math.max(-6,Math.min(6,v));
    }
    next.push(child);
  }
  return {next,bestIdx:order[0]};
}
function saveCheckpoint(gen,genome,stats,extra={}){
  const file=path.join(ckDir,`neural_${runId}_gen${String(gen).padStart(3,'0')}.json`);
  if(fs.existsSync(file))throw new Error('checkpoint ja existe: '+file);
  const data={runId,generation:gen,arch:ARCH,genes:GENES,
    genome:Array.from(genome).map(v=>+v.toFixed(6)),stats,...extra,
    sha256:crypto.createHash('sha256').update(Buffer.from(genome.buffer)).digest('hex')};
  fs.writeFileSync(file,JSON.stringify(data));
  return file;
}
(async()=>{
  console.log(`run ${runId} pop=${POP} gens=${GENS} workers=${NWORKERS} genes=${GENES} arch=${ARCH.join('-')}`);
  const warm=JSON.parse(fs.readFileSync(path.join(ckDir,'neural_2026-12-16T08-09-17-356Z_gen099.json'),'utf8')).genome;
  let pop=Array.from({length:POP},(_,i)=>{if(i===0)return Float32Array.from(warm);
    if(i<POP*0.7){const g=Float32Array.from(warm);for(let j=0;j<GENES;j++)if(rnd()<0.12)g[j]=Math.max(-6,Math.min(6,g[j]+gauss()*(0.08+rnd()*0.35)));return g;}
    return randomGenome(rnd);}); // warm start 70% mutacoes do melhor + 30% aleatorios
  const history=[];let totalEpisodes=0;const t0=Date.now();
  let bestDev={rate:-1,gen:-1,file:null};
  let sigma=0.30,bestFitEver=-Infinity,gensSemMelhora=0;
  for(let gen=0;gen<GENS;gen++){
    const eps=trainEpisodes(gen);
    const results=await evalPopulation(pop,eps);
    totalEpisodes+=POP*eps.length;
    const fits=results.map(r=>r.fitness);
    const bi=fits.indexOf(Math.max(...fits));
    const meanFit=fits.reduce((a,b)=>a+b,0)/POP;
    const meanSucc=results.reduce((a,r)=>a+r.successRate,0)/POP;
    const rec={gen,epsPerInd:eps.length,bestFit:fits[bi],meanFit:+meanFit.toFixed(1),
      bestSucc:results[bi].successRate,meanSucc:+meanSucc.toFixed(3),
      bestPerLevel:results[bi].perLevel,elapsedS:Math.round((Date.now()-t0)/1000)};
    // dev a cada 10 gens (e na ultima) p/ escolher checkpoint sem tocar validacao final
    if(gen%10===9||gen===GENS-1){
      const dev=evalGenome(pop[bi],DEV,35);totalEpisodes+=DEV.length;
      rec.dev=dev;
      const file=saveCheckpoint(gen,pop[bi],rec,{dev});
      rec.checkpoint=path.basename(file);
      if(dev.successRate>bestDev.rate)bestDev={rate:dev.successRate,gen,file};
      console.log(`gen ${gen} bestFit=${fits[bi]} succ=${results[bi].successRate} dev=${dev.successRate} (L1 ${dev.perLevel[1].rate} L2 ${dev.perLevel[2].rate} L3 ${dev.perLevel[3].rate}) ${rec.elapsedS}s`);
    }else{
      saveCheckpoint(gen,pop[bi],rec);
      if(gen%5===0)console.log(`gen ${gen} bestFit=${fits[bi]} meanFit=${rec.meanFit} bestSucc=${results[bi].successRate} meanSucc=${rec.meanSucc} ${rec.elapsedS}s`);
    }
    // mutacao gaussiana ADAPTATIVA: decai com progresso, sobe se estagnar
    if(fits[bi]>bestFitEver+1){bestFitEver=fits[bi];gensSemMelhora=0;sigma=Math.max(0.06,sigma*0.97);}
    else if(++gensSemMelhora>=8){sigma=Math.min(0.5,sigma*1.6);gensSemMelhora=0;}
    rec.sigma=+sigma.toFixed(3);rec.compMeanBest=results[bi].compMean;
    history.push(rec);
    if(gen<GENS-1)pop=breed(pop,fits,gen,sigma).next;
  }
  workers.forEach(w=>w.terminate());
  const report={runId,arch:ARCH,genes:GENES,pop:POP,gens:GENS,workers:NWORKERS,
    elite:ELITE,tournament:TOURNAMENT,crossP:CROSS_P,totalTrainEpisodes:totalEpisodes,
    durationS:Math.round((Date.now()-t0)/1000),bestDev,history};
  const rf=path.join(__dirname,`neural_relatorio_treino_${runId}.json`);
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  console.log('RELATORIO',rf);console.log('BESTDEV',JSON.stringify(bestDev));
  console.log('EPISODIOS_TREINO',totalEpisodes,'DURACAO_S',report.durationS);
})().catch(e=>{console.error(e);process.exit(1);});
