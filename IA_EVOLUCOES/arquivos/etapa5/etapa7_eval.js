// Etapa 6 (Resp25): avaliacao planejador A* + v2 executor, seeds pareadas.
// Nivel3 dev 2100000..2100299 (300) vs v2; Nivel4 cenario2 seeds
// 2400000..2400049 (50) vs baseline v2 8%. IC95% Wilson. Determinismo:
// repetir 10 eps nivel3 e conferir identico.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {makeScenario,Env,ARENA,mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {PlannerAgent}=require('./etapa5_planejador_astar.js');
const {Etapa7Agent}=require('./etapa7_execucao_jogador.js');
const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
function wilson(k,n){const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),
  m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return [+((c-m)/d).toFixed(4),+((c+m)/d).toFixed(4)];}
function epNivel3(seed,usePlanner){
  const sc=makeScenario(3,seed),env=new Env(sc),dest={...sc.dest};
  const ag=usePlanner?new Etapa7Agent(v2,sc.walls,ARENA,dest):new PlannerAgent(v2,sc.walls,ARENA,dest);
  let steps=0;const MAX=60*35;
  const success=()=>dist(env.box,dest)<=42;
  while(steps<MAX&&!success()){env.step(ag.act(env));steps++;}
  return {seed,success:success(),time:+(steps/60).toFixed(2),
    finalDistance:Math.round(dist(env.box,dest)),collisions:env.collisions,
    stuck:ag.stuckEvents,repositions:ag.repositions,
    replans:ag.replans||0,planFailures:ag.planFailures||0,navigations:ag.navigations||0,recoveries:ag.recoveries||0};
}
function epNivel4(i,usePlanner){
  const seed=2400000+i,rnd=mulberry32(seed),dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const boxObj={id:'rua-spawn',x:boxC.x-28,y:boxC.y-28,width:56,height:56};
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB(boxObj,{...dest},agentPos,obstacles);
  const ag=usePlanner?new Etapa7Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y}):new PlannerAgent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
  let steps=0;const MAX=60*120;
  const success=()=>dist(env.box,dest)<=42;
  while(steps<MAX&&!success()){env.step(ag.act(env));steps++;}
  return {seed,destTile:dest.tile,initDistance:Math.round(env.initBoxDist),
    success:success(),time:+(steps/60).toFixed(1),
    finalDistance:Math.round(dist(env.box,dest)),collisions:env.collisions,
    stuck:ag.stuckEvents,repositions:ag.repositions,
    replans:ag.replans||0,planFailures:ag.planFailures||0,navigations:ag.navigations||0,recoveries:ag.recoveries||0};
}
function summary(eps){const k=eps.filter(e=>e.success).length,n=eps.length;
  return {n,successes:k,successRate:+(k/n).toFixed(4),ic95:wilson(k,n),
    meanTime:+(eps.reduce((s,e)=>s+e.time,0)/n).toFixed(2),
    meanFinalDistance:Math.round(eps.reduce((s,e)=>s+e.finalDistance,0)/n),
    meanReplans:+(eps.reduce((s,e)=>s+(e.replans||0),0)/n).toFixed(2),
    planFailures:eps.reduce((s,e)=>s+(e.planFailures||0),0),
    failSeeds:eps.filter(e=>!e.success).map(e=>e.seed)};}
const N3=parseInt(process.env.N3||'300'),N4=parseInt(process.env.N4||'50');
const p3=Array.from({length:N3},(_,i)=>epNivel3(2100000+i,true));
const b3=Array.from({length:N3},(_,i)=>epNivel3(2100000+i,false));
console.log('NIVEL3 etapa7',JSON.stringify(summary(p3)));
console.log('NIVEL3 etapa6',JSON.stringify(summary(b3)));
const p4=Array.from({length:N4},(_,i)=>epNivel4(i,true));
const b4=Array.from({length:N4},(_,i)=>epNivel4(i,false));
console.log('NIVEL4 etapa6 cenario3',JSON.stringify(summary(b4)));
console.log('NIVEL4 etapa7',JSON.stringify(summary(p4)));
// determinismo: repetir 10 nivel3 planejador
const rep=Array.from({length:10},(_,i)=>epNivel3(2100000+i,true));
const deterministic=JSON.stringify(rep)===JSON.stringify(p3.slice(0,10));
console.log('determinismo 10eps:',deterministic);
const out={runAt:new Date().toISOString(),etapa:'7-execucao-jogador-resp27-dev',
  algoritmo:'A* grade16px estado=celula caixa, acao empurrar 4-dir, caixa56 inflacao28, jogador atras r20 inflacao20, custo dist+48/troca direcao, waypoints colineares, v2 executor params intactos, replaneja timeout14s/sem-progresso6s',
  nivel3:{seeds:`2100000..${2100000+N3-1}`,etapa7:summary(p3),etapa6:summary(b3),episodiosPlanejador:p3},
  nivel4:{seeds:`2400000..${2400000+N4-1}`,etapa7:summary(p4),
    etapa6Cenario3:summary(b4),baselineV2Cenario2Invalidado:{n:50,successes:4,successRate:0.08,nota:'destino slot corredor, nao entrada da rua'},
    episodiosPlanejador:p4},
  determinismo10eps:deterministic};
const file=path.join(__dirname,`etapa7_eval_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('FILE',file,fs.statSync(file).size,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
