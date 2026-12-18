'use strict';
// Etapa 1B: auditoria geometrica 29,42+grande + avaliacao dev/hold-out
// mesmas seeds congeladas Etapa1 (dev 843100000, hold 851300000), 2 mundos.
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const{Engine,ROOMS,GROUPS}=require('../etapa1_programado/engine.js');
const{poseAlvo,astar}=require('../etapa1_programado/bot_etapa1.js');
const{candidatos}=require('./bot_etapa1b.js');
function auditoria(g){const grp=GROUPS[g],room=ROOMS[g];
 const eng=new Engine(g,{}),s=eng.state();
 const{u,sup,pose}=poseAlvo(s);
 const paredesPerto=room.walls.map(([cx,cy])=>({cx,cy,
   d:+Math.hypot(cx-pose[0],cy-pose[1]).toFixed(0),
   poseDentroTile:Math.abs(pose[0]-cx)<32&&Math.abs(pose[1]-cy)<32}))
  .filter(p=>p.d<90).sort((a,b)=>a.d-b.d);
 const moveis=s.boxes.map(b=>({id:b[0],pos:[Math.round(b[1]),Math.round(b[2])],
   tam:[Math.round(b[4]),Math.round(b[5])],
   dPose:+Math.hypot(b[1]-pose[0],b[2]-pose[1]).toFixed(0),
   dAlvo:+Math.hypot(b[1]-s.box[0],b[2]-s.box[1]).toFixed(0)}))
  .sort((a,b)=>a.dPose-b.dPose);
 const pathAntigo=astar(g,s.agent,pose,s.box,s.boxSize);
 const cands=candidatos(s).map(c=>({ang:c.ang,
   p:c.p.map(Math.round),
   dentroParede:room.walls.some(([cx,cy])=>
     Math.abs(c.p[0]-cx)<32&&Math.abs(c.p[1]-cy)<32)}));
 return{grupo:g,sala:grp.key,porta:grp.door,alvo:s.box.map(Math.round),
  alvoTam:s.boxSize,agente:s.agent.map(Math.round),
  u:u.map(v=>+v.toFixed(3)),sup:+sup.toFixed(1),poseAntiga:pose.map(Math.round),
  paredesPerto,moveis,
  astarAntigo:pathAntigo?pathAntigo.length+' waypoints (detour longo)':'NULL',
  candidatosSetor:cands};}
const NOMES=['porta 8,21 (58x58)','porta 23,14 (56x56)','porta 29,42 (56x56)',
 'porta 12,47 (56x56)','caixa grande 128x56 -> porta 8,21'];
async function lote(seedBase,traceUm){const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:traceUm&&i===0});
 const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa1b.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);
  return{sala:NOMES[g],setor:a.filter(r=>r.setorOk).length+'/25',
   poseEstrita:a.filter(r=>r.poseOk).length+'/25',
   contato:a.filter(r=>r.contato).length+'/25',
   ciclosDesobstrucao:a.reduce((x,r)=>x+(r.ciclos||0),0),
   erros:a.filter(r=>r.error).length};});
 return{seedBase,mundos:2,segundos:+((Date.now()-t0)/1000).toFixed(1),
  epsPorMin:+(125/((Date.now()-t0)/60000)).toFixed(1),porSala,
  setorTotal:res.filter(r=>r.setorOk).length+'/125',
  poseEstritaTotal:res.filter(r=>r.poseOk).length+'/125',
  contatoTotal:res.filter(r=>r.contato).length+'/125',
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  falhas:res.filter(r=>!r.setorOk).map(r=>({group:r.group,seed:r.seed,
   ciclos:r.ciclos,infoFinal:r.infoFinal,fases:r.fases})),
  traces:res.filter(r=>r.trace).map(r=>({group:r.group,setorOk:r.setorOk,
   trace:r.trace}))};}
(async()=>{const out={quando:new Date().toISOString(),
  auditoria:[auditoria(2),auditoria(4)],
  causa:'Pose ponto unico Etapa1 cai dentro/na borda de tile de parede nas 2 salas zeradas (29,42: pose a 30px do centro do tile, dentro dele; grande: pose encostada na parede) e A* antigo tratava movel como custo suave, bot empurrava bloqueador sem plano e entrava em escape. Nao e pose impossivel no setor: arco atras tem candidatos livres.',
  contatoTaco:'Pico caixa 128x56 = 96px/s vs 58x58 = 111px/s: mesma forca do taco weld, massa ~2,1x maior (area 128*56 vs 58*58, mesma density3) => menor pico. Medido canonico, nao bug.'};
 console.log(JSON.stringify(out.auditoria,null,1));
 out.dev=await lote(843100000,true);
 out.holdout=await lote(851300000,false);
 const n=(l,k)=>parseInt(l[k]);
 out.gates={
  qwenSetor115:{dev:n(out.dev,'setorTotal')>=115,
   hold:n(out.holdout,'setorTotal')>=115},
  gemini:{dev:n(out.dev,'setorTotal')>=100&&out.dev.porSala.every(s=>
     parseInt(s.setor)>=10),
   hold:n(out.holdout,'setorTotal')>=95&&out.holdout.porSala.every(s=>
     parseInt(s.setor)>=10)},
  chatgpt20porSala:{dev:out.dev.porSala.every(s=>parseInt(s.setor)>=20),
   hold:out.holdout.porSala.every(s=>parseInt(s.setor)>=20)},
  falso0:out.dev.falso===0&&out.holdout.falso===0};
 out.gate1B=out.gates.qwenSetor115.dev&&out.gates.qwenSetor115.hold&&
  out.gates.chatgpt20porSala.dev&&out.gates.chatgpt20porSala.hold&&
  out.gates.falso0;
 console.log('dev',JSON.stringify({...out.dev,traces:undefined},null,1));
 console.log('hold',JSON.stringify({...out.holdout,traces:undefined},null,1));
 console.log('gates',JSON.stringify(out.gates),'gate1B',out.gate1B);
 fs.writeFileSync(path.join(__dirname,'resultado_etapa1b.json'),
  JSON.stringify(out,null,1));})();
