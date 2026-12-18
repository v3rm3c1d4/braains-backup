'use strict';
// Treino por pontuacao (criterios +/- em sim.js): evolucao de parametros do
// controlador generico, 2 mundos (workers), caixa normal aleatoria.
const fs=require('fs'),path=require('path');const{Worker}=require('worker_threads');
const{BASE,mulberry32}=require('./sim');
const KEYS=['standOff','alignTol','contour','latGain','latMax','pushGain','pushMin','pushMax','angTol','loopMove','escapeT'];
const RANGE={standOff:[30,70],alignTol:[6,30],contour:[80,150],latGain:[0,2.5],latMax:[0,80],
 pushGain:[.5,2.5],pushMin:[40,120],pushMax:[80,140],angTol:[.05,.6],loopMove:[3,25],escapeT:[.5,3]};
async function avaliar(pop,seeds){
  const jobs=[];pop.forEach((p,pi)=>seeds.forEach(seed=>jobs.push({pi,seed,params:p})));
  const ws=[0,1].map(()=>new Worker(path.join(__dirname,'worker.js')));
  const res=[];let idx=0;
  await Promise.all(ws.map(w=>new Promise(done=>{const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
    w.on('message',m=>{res.push(m);next();});next();})));
  ws.forEach(w=>w.terminate());
  return pop.map((p,pi)=>{const a=res.filter(r=>r.pi===pi);
    return{params:p,selo:a.filter(r=>r.ok).length,n:a.length,
      scoreMed:Math.round(a.reduce((s,r)=>s+r.score,0)/a.length),
      centroMed:Math.round(a.reduce((s,r)=>s+r.centro,0)/a.length),
      tempoMed:+(a.reduce((s,r)=>s+r.t,0)/a.length).toFixed(1)};});
}
(async()=>{
  const rng=mulberry32(777),GEN=+(process.argv[2]||14),POP=+(process.argv[3]||16);
  const seeds=Array.from({length:25},(_,i)=>920100000+i);
  let pop=[{...BASE}];
  while(pop.length<POP){const p={...BASE};
    for(const k of KEYS){const[a,b]=RANGE[k];p[k]=a+rng()*(b-a);}pop.push(p);}
  const historico=[];let melhor=null;
  for(let g=0;g<GEN;g++){
    const t0=Date.now(),aval=await avaliar(pop,seeds);
    aval.sort((a,b)=>(b.selo-a.selo)||(b.scoreMed-a.scoreMed));
    historico.push({gen:g,melhor:aval[0],segundos:+((Date.now()-t0)/1000).toFixed(1)});
    console.log('gen',g,'selo',aval[0].selo+'/25 score',aval[0].scoreMed,'centro',aval[0].centroMed,
      historico[g].segundos+'s');
    melhor=aval[0];
    const elite=aval.slice(0,5).map(a=>a.params);
    pop=[...elite];
    while(pop.length<POP){const pai=elite[Math.floor(rng()*elite.length)],p={...pai};
      for(const k of KEYS)if(rng()<.5){const[a,b]=RANGE[k];
        p[k]=Math.max(a,Math.min(b,p[k]+(rng()-.5)*.45*(b-a)));}
      pop.push(p);}
  }
  // validacao seeds ineditas + equipe 2 bots
  const hold=Array.from({length:50},(_,i)=>921100000+i);
  const val=(await avaliar([melhor.params,BASE],hold));
  console.log('HOLD50 melhor selo',val[0].selo,'score',val[0].scoreMed,'| base selo',val[1].selo,'score',val[1].scoreMed);
  const out={quando:new Date().toISOString(),geracoes:GEN,populacao:POP,mundos:2,
    nota:'Quarto personalizado 9x7 tiles, caixa normal 58x58 aleatoria, fisica original. Pontos: +1000 selo, +perto centro, +contato teto; -tempo, -giro, -loop, -longe.',
    historico,melhor,validacaoHold50:{melhor:val[0],base:val[1]}};
  fs.writeFileSync(path.join(__dirname,'resultado_treino.json'),JSON.stringify(out,null,1));
  console.log('resultado_treino.json');
})();
