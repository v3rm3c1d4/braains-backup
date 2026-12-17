// Resp26: validacao congelada seeds ineditas.
// Nivel3 1000 seeds 3100000..3100999 pareado; Nivel4 cenario3 300 seeds
// 3400000..3400299 pareado (spawn mesmo metodo cenario3). Sem alterar
// planejador/params v2. IC95 Wilson, percentis tempo, falhas classificadas.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {makeScenario,Env,ARENA,mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {PlannerAgent}=require('./etapa5_planejador_astar.js');
const {Etapa7Agent}=require('./etapa7_execucao_jogador.js');
const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const hashFile=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,f))).digest('hex');
function wilson(k,n){const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),
  m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return [+((c-m)/d).toFixed(4),+((c+m)/d).toFixed(4)];}
function pct(arr,q){const a=[...arr].sort((x,y)=>x-y);return +a[Math.min(a.length-1,Math.floor(q*a.length))].toFixed(2);}
function classify(e){if(e.success)return 'sucesso';
  if(e.planFailures>0)return 'sem-plano-replanejamento';
  if(e.finalDistance<=100)return 'tempo/perto-do-destino';
  if(e.stuck>=3)return 'travamento-repetido';
  return 'geometria/execucao-longe';}
function summary(eps){const k=eps.filter(e=>e.success).length,n=eps.length;
  const times=eps.map(e=>e.time),cls={};
  for(const e of eps)cls[classify(e)]=(cls[classify(e)]||0)+1;
  return {n,successes:k,successRate:+(k/n).toFixed(4),ic95:wilson(k,n),
    tempo:{media:+(times.reduce((s,t)=>s+t,0)/n).toFixed(2),mediana:pct(times,0.5),
      p90:pct(times,0.9),p99:pct(times,0.99)},
    meanFinalDistance:Math.round(eps.reduce((s,e)=>s+e.finalDistance,0)/n),
    classificacao:cls,failSeeds:eps.filter(e=>!e.success).map(e=>e.seed)};}
function ep3(seed,usePlanner){
  const sc=makeScenario(3,seed),env=new Env(sc),dest={...sc.dest};
  const ag=new Etapa7Agent(v2,sc.walls,ARENA,dest);
  let steps=0;const success=()=>dist(env.box,dest)<=42;
  while(steps<2100&&!success()){env.step(ag.act(env));steps++;}
  return {seed,success:success(),time:+(steps/60).toFixed(2),
    finalDistance:Math.round(dist(env.box,dest)),collisions:env.collisions,
    stuck:ag.stuckEvents,repositions:ag.repositions,
    replans:ag.replans,planFailures:ag.planFailures,navigations:ag.navigations,recoveries:ag.recoveries};
}
function ep4(i,usePlanner){
  const seed=3400000+i,rnd=mulberry32(seed),dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const boxObj={x:boxC.x-28,y:boxC.y-28,width:56,height:56};
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB(boxObj,{...dest},agentPos,obstacles);
  const ag=new Etapa7Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
  let steps=0;const success=()=>dist(env.box,dest)<=42;
  while(steps<7200&&!success()){env.step(ag.act(env));steps++;}
  return {seed,destTile:dest.tile,initDistance:Math.round(env.initBoxDist),
    success:success(),time:+(steps/60).toFixed(1),
    finalDistance:Math.round(dist(env.box,dest)),collisions:env.collisions,
    stuck:ag.stuckEvents,repositions:ag.repositions,
    replans:ag.replans,planFailures:ag.planFailures,navigations:ag.navigations,recoveries:ag.recoveries};
}
const ref=JSON.parse(fs.readFileSync(path.join(__dirname,
  'etapa6_validacao_resp26_2026-12-16T07-49-12-790Z.json'),'utf8'));
function transitions(refEps,newEps){
  const m=new Map(refEps.map(e=>[e.seed,e]));const t={recuperacao:0,regressao:0,
    preservacao:0,persistente:0,recuperacaoComIntervencao:0,intervencoes:0,
    episodiosComIntervencao:0};
  const lists={recuperacao:[],regressao:[],persistente:[]};
  for(const e of newEps){const r=m.get(e.seed);
    t.intervencoes+=e.recoveries||0;
    if(e.recoveries>0)t.episodiosComIntervencao++;
    if(!r.success&&e.success){t.recuperacao++;lists.recuperacao.push(e.seed);
      if(e.recoveries>0)t.recuperacaoComIntervencao++;}
    else if(r.success&&!e.success){t.regressao++;lists.regressao.push(e.seed);}
    else if(r.success&&e.success)t.preservacao++;
    else{t.persistente++;lists.persistente.push(e.seed);}
  }
  return {...t,lists};
}
const p3=[],p4=[];
for(let i=0;i<1000;i++)p3.push(ep3(3100000+i,true));
console.log('N3 etapa7',JSON.stringify(summary(p3)));
console.log('N3 transicoes',JSON.stringify(transitions(ref.nivel3.episodiosPlanejador,p3)));
for(let i=0;i<300;i++)p4.push(ep4(i,true));
console.log('N4 etapa7',JSON.stringify(summary(p4)));
console.log('N4 transicoes',JSON.stringify(transitions(ref.nivel4.episodiosPlanejador,p4)));
const out={runAt:new Date().toISOString(),resp:'28-etapa7-vs-etapa6-seeds-resp26',
  hashes:{etapa7:hashFile('etapa7_execucao_jogador.js'),
    planejadorEtapa6:hashFile('etapa5_planejador_astar.js'),
    agenteV2:hashFile('etapa5_box_transport_agent.js'),
    env:hashFile('etapa5_box_transport_env.js'),
    frenteB:hashFile('etapa5_frenteB_nivel4.js'),
    referenciaResp26:'etapa6_validacao_resp26_2026-12-16T07-49-12-790Z.json'},
  nivel3:{seeds:'3100000..3100999',etapa7:summary(p3),
    etapa6:ref.nivel3.planejador,
    transicoes:transitions(ref.nivel3.episodiosPlanejador,p3),episodiosEtapa7:p3},
  nivel4:{seeds:'3400000..3400299',etapa7:summary(p4),
    etapa6:ref.nivel4.planejador,
    transicoes:transitions(ref.nivel4.episodiosPlanejador,p4),episodiosEtapa7:p4}};
const file=path.join(__dirname,`etapa7_comparacao_resp28_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('FILE',file,fs.statSync(file).size,hashFile(path.basename(file)));
