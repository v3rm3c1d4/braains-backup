// Etapa12 dev pareado, 2 workers. Uso: node etapa12_dev.js [base] [n] [variantesCsv]
// variantes: base11,e12,e12a2,e12cons  (dev padrao 6400000, conhecido)
'use strict';
const fs=require('fs');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const BASE=+(process.argv[2]||6400000),N=+(process.argv[3]||500);
const VARIANTS=(process.argv[4]||'base11,e12,e12a2,e12cons').split(',');
if(!isMainThread){
  const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
  const {Etapa11Agent}=require('./etapa11_posicionamento.js');
  const {Etapa12Agent}=require('./etapa12_empurrao.js');
  const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
  const {FastEnvB}=require('./etapa12_env_fast.js');
  const v2=JSON.parse(fs.readFileSync('etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json','utf8')).params;
  const makers={
    base11:(p,o,b,d)=>new Etapa11Agent(p,o,b,d),
    e12:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{}),
    e12a2:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:2}),
    e12cons:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:4.5,stallWindow:6}),
    e12a15:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:1.5}),
    e12v2:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:4.5,stallWindow:6,destStallWindow:15,forceExtractAfter:2}),
    e12v2b:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:4.5,stallWindow:6,destStallWindow:10,forceExtractAfter:2}),
    e12v2c:(p,o,b,d)=>new Etapa12Agent(p,o,b,d,{alignTimeout:6,stallWindow:6,destStallWindow:15,forceExtractAfter:2}),
  };
  function ep(i,variant,EnvCls){
    const seed=workerData.base+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
    do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
    const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
    const ang=rnd()*Math.PI*2;
    const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
    const env=new EnvCls({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
    const ag=makers[variant](v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
    let steps=0,minD=dist(env.box,dest);const success=()=>dist(env.box,dest)<=42;
    while(steps<7200&&!success()){env.step(ag.act(env));steps++;minD=Math.min(minD,dist(env.box,dest));}
    return {seed,success:success(),time:+(steps/60).toFixed(1),
      minDistance:Math.round(minD),finalDistance:Math.round(dist(env.box,dest)),
      interventions:ag.interventions??null,supNavs:ag.supNavs??null,
      supPushes:ag.supPushes??null,supFails:ag.supFails??null,
      boxFinal:[env.box.x,env.box.y],agentFinal:[env.agent.x,env.agent.y],steps};
  }
  if(workerData.equiv){
    const rows=workerData.idx.map(i=>({i,slow:ep(i,'base11',EnvB),fast:ep(i,'base11',FastEnvB)}));
    parentPort.postMessage(rows);
  }else{
    const rows=workerData.idx.map(i=>{const r={i};
      for(const v of workerData.variants)r[v]=ep(i,v,FastEnvB);return r;});
    parentPort.postMessage(rows);
  }
}else{
  const run=(idx,extra)=>Promise.all([0,1].map(w=>new Promise(res=>{
    const wk=new Worker(__filename,{workerData:{base:BASE,variants:VARIANTS,
      idx:idx.filter((_,k)=>k%2===w),...extra}});
    wk.on('message',res);wk.on('error',e=>{console.error(e);process.exit(1);});})))
    .then(p=>p.flat().sort((a,b)=>a.i-b.i));
  (async()=>{
    // equivalencia bit-identica FastEnvB vs EnvB (20 eps dev)
    const eq=await run([...Array(20).keys()],{equiv:true});
    const eqOk=eq.every(r=>JSON.stringify(r.slow)===JSON.stringify(r.fast));
    console.log('EQUIV FastEnvB==EnvB 20eps:',eqOk);
    if(!eqOk){console.log(JSON.stringify(eq.filter(r=>JSON.stringify(r.slow)!==JSON.stringify(r.fast)),null,1));process.exit(1);}
    const t0=Date.now();
    const rows=await run([...Array(N).keys()],{});
    const secs=(Date.now()-t0)/1000,total=N*VARIANTS.length;
    const out={runAt:new Date().toISOString(),etapa:'12-dev-pareado',base:BASE,n:N,
      variants:VARIANTS,workers:2,wallSec:+secs.toFixed(2),
      throughputEpsSec:+(total/secs).toFixed(2),equivFastEnvB:eqOk,resumo:{},rows};
    for(const v of VARIANTS){
      const eps=rows.map(r=>r[v]),k=eps.filter(e=>e.success).length;
      out.resumo[v]={successes:k,n:N,rate:+(k/N).toFixed(4),
        tempoMedia:+(eps.reduce((s,e)=>s+e.time,0)/N).toFixed(2),
        intervencoesTotal:eps.reduce((s,e)=>s+(e.interventions||0),0),
        epsComIntervencao:eps.filter(e=>e.interventions>0).length};
      console.log(v,k+'/'+N,(100*k/N).toFixed(1)+'%','tempoMed',out.resumo[v].tempoMedia,
        'interv',out.resumo[v].intervencoesTotal,'epsComInterv',out.resumo[v].epsComIntervencao);
    }
    if(VARIANTS.includes('base11'))for(const v of VARIANTS.slice(1)){
      const tr={recuperacao:0,regressao:0,preservacao:0,persistente:0};
      rows.forEach(r=>{const a=r[v].success,b=r.base11.success;
        if(!b&&a)tr.recuperacao++;else if(b&&!a)tr.regressao++;
        else if(b)tr.preservacao++;else tr.persistente++;});
      out.resumo[v].transicoesVsBase11=tr;
      console.log(v,'vs base11',JSON.stringify(tr));
    }
    console.log('throughput',out.throughputEpsSec,'eps/s wall',out.wallSec,'s totalEps',total);
    const file=`etapa12_dev_${BASE}_${out.runAt.replace(/[:.]/g,'-')}.json`;
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log('FILE',file,fs.statSync(file).size);
  })();
}
