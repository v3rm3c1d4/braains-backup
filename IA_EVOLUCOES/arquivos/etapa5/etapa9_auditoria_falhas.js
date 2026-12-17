// Etapa 9 (Resp30): auditoria das 83 falhas persistentes nivel4 (Etapa6 e 7).
// Reproducao deterministica Etapa6 com instrumentacao; sem correcoes.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
const {PlannerAgent,buildGrid,planPath,nearestFree}=require('./etapa5_planejador_astar.js');
const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const etapa8=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa8_validacao_nivel4_2026-12-16T08-01-47-906Z.json'),'utf8'));
const seeds=etapa8.nivel4.transicoes.lists.persistente;
const obstaclesBase=wallAABBs.concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
const grid=buildGrid(obstaclesBase,{w:W*T,h:H*T});
function audit(seed){
  const i=seed-4400000,rnd=mulberry32(seed),dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const boxObj={x:boxC.x-28,y:boxC.y-28,width:56,height:56};
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const plan0=planPath(grid,boxC,dest);
  const spawnCell=nearestFree(grid,grid.boxFree,boxC);
  const destCell=nearestFree(grid,grid.boxFree,dest);
  const env=new EnvB(boxObj,{...dest},agentPos,obstacles);
  const ag=new PlannerAgent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
  let steps=0,minDist=dist(env.box,dest),minAt=0,lastMove={...env.box},lastMoveT=0,maxStagnation=0;
  const success=()=>dist(env.box,dest)<=42;
  while(steps<7200&&!success()){
    env.step(ag.act(env));steps++;
    const d=dist(env.box,dest);
    if(d<minDist){minDist=d;minAt=steps/60;}
    if(dist(env.box,lastMove)>24){lastMove={...env.box};lastMoveT=steps/60;}
    maxStagnation=Math.max(maxStagnation,steps/60-lastMoveT);
  }
  const finalDist=dist(env.box,dest);
  const nearObstacle=obstacles.some(o=>Math.abs(env.box.x-o.x)<28+o.w/2+4&&Math.abs(env.box.y-o.y)<28+o.h/2+4);
  // classificacao causa primaria (regras documentadas, ordem de precedencia)
  let primary,secondary=[];
  if(!plan0)primary='geometria/destino-sem-caminho';
  else if(ag.planFailures>0&&finalDist>200)primary='replanejamento-sem-solucao';
  else if(minDist<=90)primary='execucao-perto-do-destino';
  else if(nearObstacle&&maxStagnation>20)primary='execucao-caixa-encostada';
  else if(maxStagnation>30)primary='execucao-sem-progresso';
  else primary='timeout-progresso-lento';
  if(nearObstacle)secondary.push('caixa-final-encostada-obstaculo');
  if(ag.replans>=5)secondary.push('muitos-replanejamentos');
  if(ag.stuckEvents>=3)secondary.push('travamentos-repetidos');
  if(spawnCell&&dist(spawnCell,boxC)>24)secondary.push('spawn-fora-celula-livre');
  if(destCell&&dist(destCell,dest)>24)secondary.push('destino-fora-celula-livre');
  return {seed,destTile:dest.tile,boxStart:{x:Math.round(boxC.x),y:Math.round(boxC.y)},
    agentStart:{x:Math.round(agentPos.x),y:Math.round(agentPos.y)},
    initDistance:Math.round(dist(boxC,dest)),
    planoInicial:plan0?{custo:plan0.cost,celulas:plan0.cells.length,waypoints:plan0.waypoints}:null,
    success:success(),time:+(steps/60).toFixed(1),
    finalDistance:Math.round(finalDist),minDistance:Math.round(minDist),
    minAtSec:+minAt.toFixed(1),maxStagnationSec:+maxStagnation.toFixed(1),
    boxFinal:{x:Math.round(env.box.x),y:Math.round(env.box.y)},
    agentFinal:{x:Math.round(env.agent.x),y:Math.round(env.agent.y)},
    collisions:env.collisions,stuck:ag.stuckEvents,repositions:ag.repositions,
    replans:ag.replans,planFailures:ag.planFailures,nearObstacle,
    causaPrimaria:primary,causasSecundarias:secondary};
}
const results=seeds.map(audit);
const counts={};for(const r of results)counts[r.causaPrimaria]=(counts[r.causaPrimaria]||0)+1;
console.log('n',results.length,'sucessos-na-reproducao',results.filter(r=>r.success).length);
console.log('causas',JSON.stringify(counts));
console.log('sem-plano-inicial',results.filter(r=>!r.planoInicial).length,
  'minDist<=90',results.filter(r=>r.minDistance<=90).length,
  'encostada-final',results.filter(r=>r.nearObstacle).length);
const hashFile=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,f))).digest('hex');
const out={runAt:new Date().toISOString(),etapa:'9-auditoria-83-falhas-persistentes-nivel4',
  fonte:'etapa8_validacao_nivel4_2026-12-16T08-01-47-906Z.json transicoes.persistente',
  hashes:{planejador:hashFile('etapa5_planejador_astar.js'),agenteV2:hashFile('etapa5_box_transport_agent.js'),
    env:hashFile('etapa5_box_transport_env.js'),frenteB:hashFile('etapa5_frenteB_nivel4.js')},
  regrasClassificacao:'precedencia: sem plano inicial > replanejamento sem solucao longe > perto destino (min<=90) > encostada+estagnacao>20s > estagnacao>30s > timeout lento',
  contagemCausas:counts,falhas:results};
const file=path.join(__dirname,`etapa9_auditoria_falhas_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('FILE',file,fs.statSync(file).size,hashFile(path.basename(file)));
