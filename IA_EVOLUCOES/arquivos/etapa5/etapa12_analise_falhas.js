// Etapa12 analise: 38 falhas Etapa11 (37 persistentes +1 regressao) vs sucessos.
// Instrumentacao externa, fisica/agente intactos. 2 workers.
'use strict';
const fs=require('fs');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(!isMainThread){
  const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
  const {Etapa11Agent}=require('./etapa11_posicionamento.js');
  const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
  const v2=JSON.parse(fs.readFileSync('etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json','utf8')).params;
  const overlap=(p,half,obs)=>obs.some(w=>Math.abs(p.x-w.x)<half+w.w/2&&Math.abs(p.y-w.y)<half+w.h/2);
  function ep(i){
    const seed=6500000+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
    do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
    const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
    const ang=rnd()*Math.PI*2;
    const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
    const env=new EnvB({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
    const ag=new Etapa11Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
    const spawn={agentInObs:overlap(agentPos,20,obstacles),boxInObs:overlap(boxC,28,obstacles),
      agentBoxDist:Math.round(dist(agentPos,boxC)),initDist:Math.round(dist(boxC,dest))};
    let steps=0,minD=dist(env.box,dest);const success=()=>dist(env.box,dest)<=42;
    const states={},timeline=[];let agentTravel=0,prevA={...env.agent},boxTravel=0,prevB={...env.box};
    let firstPushStep=null,contactSteps=0;
    while(steps<7200&&!success()){
      const cmd=ag.act(env);
      const st=ag.mode==='position'?'position':('inner:'+ag.inner.state);
      states[st]=(states[st]||0)+1;
      if(ag.inner.state==='push'&&firstPushStep===null&&ag.mode!=='position')firstPushStep=steps;
      if(dist(env.agent,env.box)<75)contactSteps++;
      env.step(cmd);steps++;
      agentTravel+=dist(env.agent,prevA);prevA={...env.agent};
      boxTravel+=dist(env.box,prevB);prevB={...env.box};
      minD=Math.min(minD,dist(env.box,dest));
      if(steps%600===0)timeline.push({t:steps/60,boxDist:Math.round(dist(env.box,dest)),
        agentBox:Math.round(dist(env.agent,env.box)),mode:ag.mode,inner:ag.inner.state});
    }
    // goal de empurrao inicial esta livre?
    return {seed,i,success:success(),time:+(steps/60).toFixed(1),spawn,
      boxStart:{x:Math.round(boxC.x),y:Math.round(boxC.y)},agentStart:{x:Math.round(agentPos.x),y:Math.round(agentPos.y)},
      destTile:dest.tile,positionReached:ag.positionReached,timeToPosition:ag.timeToPosition,
      stagnations:ag.stagnations,escapes:ag.escapes,playerPlanFailures:ag.playerPlanFailures,
      replans:ag.replans,planFailures:ag.planFailures,stuck:ag.inner.stuckEvents,
      repositions:ag.inner.repositions,states,firstPushSec:firstPushStep===null?null:+(firstPushStep/60).toFixed(1),
      contactSec:+(contactSteps/60).toFixed(1),agentTravel:Math.round(agentTravel),boxTravel:Math.round(boxTravel),
      boxDisplacement:Math.round(dist(env.box,boxC)),agentDisplacement:Math.round(dist(env.agent,agentPos)),
      minDistance:Math.round(minD),finalDistance:Math.round(dist(env.box,dest)),
      boxFinal:{x:Math.round(env.box.x),y:Math.round(env.box.y)},agentFinal:{x:Math.round(env.agent.x),y:Math.round(env.agent.y)},
      boxFinalInObs:overlap(env.box,28,obstacles),agentFinalInObs:overlap(env.agent,20,obstacles),
      collisions:env.collisions,timeline};
  }
  parentPort.postMessage(workerData.idx.map(ep));
}else{
  const v=JSON.parse(fs.readFileSync('etapa11_validacao_2026-12-16T08-23-08-866Z.json','utf8'));
  const failIdx=v.etapa11.failSeeds.map(s=>s-6500000);
  const succIdx=v.episodiosEtapa11.filter(e=>e.success).slice(0,62).map(e=>e.seed-6500000);
  const all=[...failIdx,...succIdx]; // 100 eps, 2 workers
  const t0=Date.now();
  const chunks=[all.filter((_,k)=>k%2===0),all.filter((_,k)=>k%2===1)];
  Promise.all(chunks.map(idx=>new Promise(res=>{const wk=new Worker(__filename,{workerData:{idx}});wk.on('message',res);})))
  .then(parts=>{
    const rows=parts.flat().sort((a,b)=>a.i-b.i),secs=(Date.now()-t0)/1000;
    const fails=rows.filter(r=>!r.success),succ=rows.filter(r=>r.success);
    const agg=g=>({n:g.length,agentSpawnInObs:g.filter(r=>r.spawn.agentInObs).length,
      boxSpawnInObs:g.filter(r=>r.spawn.boxInObs).length,posReached:g.filter(r=>r.positionReached).length,
      nuncaPush:g.filter(r=>r.firstPushSec===null).length,
      boxDispMediana:g.map(r=>r.boxDisplacement).sort((a,b)=>a-b)[g.length>>1],
      agentTravelMediana:g.map(r=>r.agentTravel).sort((a,b)=>a-b)[g.length>>1],
      contactSecMediana:g.map(r=>r.contactSec).sort((a,b)=>a-b)[g.length>>1],
      replansMediana:g.map(r=>r.replans).sort((a,b)=>a-b)[g.length>>1],
      stuckMediana:g.map(r=>r.stuck).sort((a,b)=>a-b)[g.length>>1]});
    const out={runAt:new Date().toISOString(),etapa:'12-analise-falhas-etapa11',workers:2,
      throughputEpsSec:+(rows.length/secs).toFixed(2),wallSec:+secs.toFixed(2),
      falhas:agg(fails),sucessosAmostra:agg(succ),episodios:rows};
    const file=`etapa12_analise_falhas_${out.runAt.replace(/[:.]/g,'-')}.json`;
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log('FALHAS',JSON.stringify(out.falhas));
    console.log('SUCC',JSON.stringify(out.sucessosAmostra));
    console.log('throughput',out.throughputEpsSec,'eps/s wall',out.wallSec);
    for(const r of fails)console.log(r.seed,'spawnAinObs',r.spawn.agentInObs,'spawnBinObs',r.spawn.boxInObs,
      'pos',r.positionReached,'firstPush',r.firstPushSec,'boxDisp',r.boxDisplacement,'boxTravel',r.boxTravel,
      'agentTravel',r.agentTravel,'contact',r.contactSec,'replans',r.replans,'stuck',r.stuck,'repos',r.repositions,
      'states',JSON.stringify(r.states));
    console.log('FILE',file);
  });
}
