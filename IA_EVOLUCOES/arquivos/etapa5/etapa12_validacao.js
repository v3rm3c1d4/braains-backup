// Etapa12 validacao inedita pareada: seeds 6600000..6600499 (fixadas antes
// da rodada, nunca usadas em dev/tuning), Etapa11 vs Etapa12 defaults,
// 2 workers, FastEnvB (bit-identico a EnvB, ver etapa12_dev --equiv).
'use strict';
const fs=require('fs'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const BASE=6600000,N=500;
if(!isMainThread){
  const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
  const {Etapa11Agent}=require('./etapa11_posicionamento.js');
  const {Etapa12Agent}=require('./etapa12_empurrao.js');
  const {DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
  const {FastEnvB}=require('./etapa12_env_fast.js');
  const v2=JSON.parse(fs.readFileSync('etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json','utf8')).params;
  function ep(i,use12){
    const seed=BASE+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
    do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
    const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
    const ang=rnd()*Math.PI*2;
    const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
    const env=new FastEnvB({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
    const ag=use12?new Etapa12Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y})
                   :new Etapa11Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
    let steps=0,minD=dist(env.box,dest);const success=()=>dist(env.box,dest)<=42;
    while(steps<7200&&!success()){env.step(ag.act(env));steps++;minD=Math.min(minD,dist(env.box,dest));}
    return {seed,success:success(),time:+(steps/60).toFixed(1),
      positionReached:ag.positionReached,timeToPosition:ag.timeToPosition,
      interventions:ag.interventions??null,supNavs:ag.supNavs??null,
      supPushes:ag.supPushes??null,supFails:ag.supFails??null,
      minDistance:Math.round(minD),finalDistance:Math.round(dist(env.box,dest))};
  }
  const out=[];
  for(let i=workerData.from;i<workerData.to;i++)out.push({i,a:ep(i,true),b:ep(i,false)});
  parentPort.postMessage(out);
}else{
  const wilson=(k,n)=>{const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));
    return [+((c-m)/d).toFixed(4),+((c+m)/d).toFixed(4)];};
  const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  (async()=>{
    const t0=Date.now();
    const chunks=[0,1].map(w=>new Promise(res=>{
      const wk=new Worker(__filename,{workerData:{from:w*250,to:(w+1)*250}});
      wk.on('message',res);wk.on('error',e=>{console.error(e);process.exit(1);});}));
    const rows=(await Promise.all(chunks)).flat().sort((x,y)=>x.i-y.i);
    const secs=(Date.now()-t0)/1000;
    const A=rows.map(r=>r.a),B=rows.map(r=>r.b);
    const sum=eps=>{const k=eps.filter(e=>e.success).length;
      const t=eps.map(e=>e.time).sort((a,b)=>a-b);
      return {n:eps.length,successes:k,successRate:+(k/eps.length).toFixed(4),
        ic95:wilson(k,eps.length),tempoMedia:+(t.reduce((s,x)=>s+x,0)/t.length).toFixed(2),
        tempoMediana:t[250],failSeeds:eps.filter(e=>!e.success).map(e=>e.seed)};};
    const trans={recuperacao:0,regressao:0,preservacao:0,persistente:0};
    rows.forEach(({a,b})=>{if(!b.success&&a.success)trans.recuperacao++;
      else if(b.success&&!a.success)trans.regressao++;
      else if(b.success)trans.preservacao++;else trans.persistente++;});
    const config={alignTimeout:4.5,stallWindow:6,destStallWindow:10,
      forceExtractAfter:2,maxInterventions:16};
    const out={runAt:new Date().toISOString(),etapa:'12-validacao500-ineditos-pareada',
      seeds:BASE+'..'+(BASE+N-1)+' fixadas antes, nunca usadas em dev',
      workers:2,wallSec:+secs.toFixed(2),throughputEpsSec:+(2*N/secs).toFixed(2),
      config,dev6400000:{etapa11:'463/500 92.6%',etapa12:'490/500 98.0% rec27 reg0'},
      hashes:{etapa12:hash('etapa12_empurrao.js'),etapa11:hash('etapa11_posicionamento.js'),
        envFast:hash('etapa12_env_fast.js'),frenteB:hash('etapa5_frenteB_nivel4.js'),
        planejador:hash('etapa5_planejador_astar.js'),agenteV2:hash('etapa5_box_transport_agent.js')},
      etapa12:sum(A),etapa11:sum(B),transicoes:trans,
      intervencoesTotal:A.reduce((s,e)=>s+(e.interventions||0),0),
      episodiosEtapa12:A,episodiosEtapa11:B};
    const file=`etapa12_validacao_${out.runAt.replace(/[:.]/g,'-')}.json`;
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    const ck=`checkpoints/etapa12_config_${out.runAt.slice(0,10)}_${out.runAt.slice(11,19).replace(/:/g,'')}.json`;
    fs.writeFileSync(ck,JSON.stringify({etapa:12,base:'Etapa11Agent',config,
      dev6400000:out.dev6400000,
      validacaoInedita6600000:{n:N,etapa12:out.etapa12.successRate,
        etapa11:out.etapa11.successRate,transicoes:trans},
      throughputEpsSec:out.throughputEpsSec,workers:2,
      arquivo:'etapa12_empurrao.js',validacao:file,hashes:out.hashes},null,1));
    console.log('etapa12',JSON.stringify(out.etapa12));
    console.log('etapa11',JSON.stringify(out.etapa11));
    console.log('transicoes',JSON.stringify(trans));
    console.log('throughput',out.throughputEpsSec,'eps/s wall',out.wallSec,'intervTotal',out.intervencoesTotal);
    console.log('FILE',file,fs.statSync(file).size,hash(file));
    console.log('CHECKPOINT',ck,fs.statSync(ck).size,hash(ck));
  })();
}
