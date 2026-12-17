// Etapa10A dev pareado nivel4: seeds fixadas ANTES 6400000..6400499 (100)
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
const {PlannerAgent}=require('./etapa5_planejador_astar.js');
const {Etapa10AAgent}=require('./etapa10a_posicionamento.js');
const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const hashFile=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,f))).digest('hex');
function wilson(k,n){const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),
  m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return [+((c-m)/d).toFixed(4),+((c+m)/d).toFixed(4)];}
function ep(i,use10){
  const seed=6400000+i,rnd=mulberry32(seed),dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
  const ag=use10?new Etapa10AAgent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y})
                 :new PlannerAgent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
  let steps=0,minDist=dist(env.box,dest);
  const success=()=>dist(env.box,dest)<=42;
  while(steps<7200&&!success()){env.step(ag.act(env));steps++;
    minDist=Math.min(minDist,dist(env.box,dest));}
  return {seed,destTile:dest.tile,success:success(),time:+(steps/60).toFixed(1),
    initAgentBoxDist:Math.round(dist(agentPos,boxC)),
    finalAgentBoxDist:Math.round(dist(env.agent,env.box)),
    boxDisplacement:Math.round(dist(env.box,boxC)),
    minDistance:Math.round(minDist),finalDistance:Math.round(dist(env.box,dest)),
    replans:ag.replans,planFailures:ag.planFailures,
    timeToPosition:use10?ag.timeToPosition:null,
    positionReached:use10?ag.positionReached:null,
    motivoFalha:success()?null:(use10&&!ag.positionReached?'nao-alcancou-posicao':'execucao/timeout')};
}
function summary(eps){const k=eps.filter(e=>e.success).length,n=eps.length;
  const times=eps.map(e=>e.time).sort((a,b)=>a-b);
  return {n,successes:k,successRate:+(k/n).toFixed(4),ic95:wilson(k,n),
    tempoMedia:+(times.reduce((s,t)=>s+t,0)/n).toFixed(2),
    tempoMediana:times[Math.floor(n/2)],p90:times[Math.floor(0.9*n)],
    failSeeds:eps.filter(e=>!e.success).map(e=>e.seed)};}
const p=[],b=[];
for(let i=0;i<500;i++){p.push(ep(i,true));b.push(ep(i,false));}
console.log('etapa10A',JSON.stringify(summary(p)));
console.log('etapa6',JSON.stringify(summary(b)));
const trans={recuperacao:0,regressao:0,preservacao:0,persistente:0};
p.forEach((e,i)=>{const r=b[i];
  if(!r.success&&e.success)trans.recuperacao++;
  else if(r.success&&!e.success)trans.regressao++;
  else if(r.success)trans.preservacao++;else trans.persistente++;});
const semFallback=p.filter(e=>e.positionReached);
console.log('semFallback n',semFallback.length,'sucessos',semFallback.filter(e=>e.success).length,
 'comFallback n',p.length-semFallback.length,'sucessos',p.filter(e=>!e.positionReached&&e.success).length);
console.log('transicoes',JSON.stringify(trans),
  'posicaoAlcancada',p.filter(e=>e.positionReached).length+'/100');
const out={runAt:new Date().toISOString(),etapa:'10A-validacao500-ineditos-resp32',
  seeds:'6400000..6400499 fixadas antes da execucao',
  hashes:{etapa10a:hashFile('etapa10a_posicionamento.js'),
    etapa7planPlayer:hashFile('etapa7_execucao_jogador.js'),
    planejadorEtapa6:hashFile('etapa5_planejador_astar.js'),
    agenteV2:hashFile('etapa5_box_transport_agent.js')},
  etapa10a:summary(p),etapa6:summary(b),transicoes:trans,
  fallback:{alcancouPosicao:p.filter(e=>e.positionReached).length,
    sucessosSemFallback:p.filter(e=>e.positionReached&&e.success).length,
    fallbackEtapa6:p.filter(e=>!e.positionReached).length,
    sucessosComFallback:p.filter(e=>!e.positionReached&&e.success).length},
  episodiosEtapa10a:p,episodiosEtapa6:b};
const file=path.join(__dirname,`etapa10a_validacao500_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('FILE',file,fs.statSync(file).size,hashFile(path.basename(file)));
