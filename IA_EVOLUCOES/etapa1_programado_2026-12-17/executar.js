'use strict';
// Teste canonico + Gate0B + Etapa1. Tudo MEDIDO nesta execucao, janela
// declarada, nenhum numero derivado/multiplicado.
const fs=require('fs'),path=require('path');
const{Worker}=require('worker_threads');
const{K,Engine,verificar,GROUPS}=require('./engine.js');
const json=JSON.parse(fs.readFileSync(path.join(__dirname,
 '../../recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'),'utf8')).data;
const H=json.unitTypes.human.body,B=json.itemTypes.baseball_bat.body;
const diff=[
 ['human 40x40',[H.width,H.height],[K.agent.w,K.agent.h]],
 ['human density',H.fixtures[0].density,K.agent.density],
 ['human friction',H.fixtures[0].friction,K.agent.friction],
 ['human restitution',H.fixtures[0].restitution,K.agent.restitution],
 ['human linDamp',H.linearDamping,K.agent.linDamp],
 ['human angDamp',H.angularDamping,K.agent.angDamp],
 ['bat 12x42',[B.width,B.height],[K.bat.w,K.bat.h]],
 ['bat density',B.density,K.bat.density],['bat friction',B.friction,K.bat.friction],
 ['bat restitution',B.restitution,K.bat.restitution],
 ['bat linDamp',B.linearDamping,K.bat.linDamp],['bat angDamp',B.angularDamping,K.bat.angDamp],
 ['bat joint',B.jointType,K.bat.joint==='weld'?'weldJoint':K.bat.joint],['bat hold',B.holdPosition.y,K.bat.offset],
].map(([nome,j,e])=>({nome,json:j,engine:e,diff:JSON.stringify(j)===JSON.stringify(e)?0:'DIFERE'}));
const lacunas=[
 'speed: JSON baseSpeed human53 zombie54 king62 sick5 SEM escala px/s; canonico primeiros treinamentos/v18 =140/145/155/10 (declarado, nao JSON)',
 'debris bodyType/density/friction/restitution/damping: AUSENTE no JSON; canonico v18 density3 fric1 rest0.1 damp5/1',
 'PX30, dt1/60, solver8/3, face instantanea setAngle: v18, ausentes no JSON (rotationSpeed2 sem unidade)',
 'taco colide parede: JSON walls=true, engine NAO (divergencia Joao registrada)',
 'unitAnchor30 vs hold33: engine usa hold33 (v18)'];
// mesma sequencia de teclas, 2 instancias, trajetoria por frame
function teclas(){const seq=[];
 for(let s=0;s<600;s++){const fase=Math.floor(s/120);
  seq.push({move:[[1,0],[.7,-.7],[0,-1],[-.7,-.7],[0,1]][fase],
   aim:[Math.cos(s/90),Math.sin(s/90)]});}return seq;}
function trajetoria(){const eng=new Engine(0,{}),out=[];
 for(const c of teclas()){eng.step(c);const s=eng.state();
  out.push([...s.agent,...s.box,s.boxAngle]);}return out;}
const t1=trajetoria(),t2=trajetoria();let maxDiff=0;
for(let i=0;i<600;i++)for(let k=0;k<5;k++)
 maxDiff=Math.max(maxDiff,Math.abs(t1[i][k]-t2[i][k]));
// bench medido: reto 180 frames=3,0s; giro 120 frames=2,0s (face -45->+45 em 30f)
function bench(boxSize,teste){const gap=boxSize[0]/2+(teste==='giro'?40:54);
 const eng=new Engine(0,{arena:true,boxSize,agentPos:[-gap,0],
  face:teste==='giro'?-Math.PI/4:0});
 let pico=0;const steps=teste==='giro'?120:180;
 for(let s=0;s<steps;s++){let cmd;
  if(teste==='giro'){const alvo=s<30?-Math.PI/4+(Math.PI/2)*(s/30):Math.PI/4;
   cmd={move:[0,0],aim:[Math.cos(alvo),Math.sin(alvo)]};}
  else cmd={move:[1,0],aim:[1,0]};
  eng.step(cmd);const v=eng.state().boxVel;
  pico=Math.max(pico,Math.hypot(v[0],v[1]));}
 const s=eng.state();
 return{janelaS:steps/60,frames:steps,deslocPx:+Math.hypot(s.box[0],s.box[1]).toFixed(1),
  picoVelPxS:+pico.toFixed(1),rotRad:+s.boxAngle.toFixed(3)};}
const benchMedido={};for(const bs of[[58,58],[128,56]])for(const t of['giro','reto'])
 benchMedido[bs.join('x')+'_'+t]=bench(bs,t);
// referencia original medida (bench_forca_taco.js reexecutado nesta sessao)
const ref={'58x58_giro':{deslocPx:4,picoVelPxS:0},'58x58_reto':{deslocPx:330,picoVelPxS:111},
 '128x56_giro':{deslocPx:2,picoVelPxS:0},'128x56_reto':{deslocPx:283,picoVelPxS:96}};
const benchGate=Object.entries(benchMedido).map(([k,v])=>({teste:k,medido:v,ref:ref[k],
 dentro5pct:Math.abs(v.deslocPx-ref[k].deslocPx)<=Math.max(2,ref[k].deslocPx*.05)&&
  Math.abs(v.picoVelPxS-ref[k].picoVelPxS)<=Math.max(2,ref[k].picoVelPxS*.05)}));
// Gate 0B cego: agente atras no eixo caixa->vao, forca continua fixa 30s
function gate0b(group){const g=GROUPS[group];
 const u=[g.door[0]-g.box0[0],g.door[1]-g.box0[1]],m=Math.hypot(...u);
 const un=[u[0]/m,u[1]/m],sup=Math.abs(un[0])*g.boxSize[0]/2+Math.abs(un[1])*g.boxSize[1]/2;
 const eng=new Engine(group,{agentPos:[g.box0[0]-un[0]*(sup+54),g.box0[1]-un[1]*(sup+54)],
  face:Math.atan2(un[1],un[0])});
 let minCentro=1e9,maxRot=0,cruzou=false,tCruzou=null;const trace=[];
 for(let s=0;s<30*60;s++){eng.step({move:un,aim:un});const st=eng.state();
  const v=verificar(st);minCentro=Math.min(minCentro,v.centro);
  let da=Math.atan2(Math.sin(st.boxAngle),Math.cos(st.boxAngle));
  maxRot=Math.max(maxRot,Math.abs(da)*180/Math.PI);
  if(s%10===0)trace.push({t:+(s/60).toFixed(2),agent:st.agent.map(Math.round),
   face:+st.face.toFixed(3),door:st.door,centro:Math.round(v.centro),rb:st.rb,
   boxes:st.boxes.map(b=>[b[0],Math.round(b[1]),Math.round(b[2]),+b[3].toFixed(3),b[4],b[5]])});
  if(v.sucesso&&!cruzou){cruzou=true;tCruzou=+(s/60).toFixed(1);}}
 const v=verificar(eng.state());
 return{grupo:group,porta:g.key,cruzou,tCruzou,minCentro:Math.round(minCentro),
  centroFinal:v.centro,maxRotGraus:+maxRot.toFixed(1),tombarOk:maxRot<=15,trace};}
async function lote(seedBase,traceUm){const jobs=[];let id=0;
 for(let g=0;g<5;g++)for(let i=0;i<25;i++)
  jobs.push({id:id++,group:g,seed:seedBase+g*100000+i,trace:traceUm&&i===0});
 const workers=[0,1].map(()=>new Worker(path.join(__dirname,'worker_etapa1.js')));
 const res=[];let idx=0;const t0=Date.now();
 await Promise.all(workers.map(w=>new Promise(done=>{
  const next=()=>{if(idx>=jobs.length)return done();w.postMessage(jobs[idx++]);};
  w.on('message',m=>{res.push(m);next();});next();})));
 workers.forEach(w=>w.terminate());
 const porSala=[0,1,2,3,4].map(g=>{const a=res.filter(r=>r.group===g);
  return{porta:GROUPS[g].key,pose:a.filter(r=>r.poseOk).length+'/25',
   contato:a.filter(r=>r.contato).length+'/25',
   erros:a.filter(r=>r.error).length};});
 return{seedBase,mundos:2,segundos:+((Date.now()-t0)/1000).toFixed(1),
  epsPorMin:+(125/((Date.now()-t0)/60000)).toFixed(1),porSala,
  poseTotal:res.filter(r=>r.poseOk).length+'/125',
  contatoTotal:res.filter(r=>r.contato).length+'/125',
  falso:res.reduce((a,r)=>a+(r.falso||0),0),
  traces:res.filter(r=>r.trace).map(r=>({group:r.group,poseOk:r.poseOk,trace:r.trace}))};}
(async()=>{const out={quando:new Date().toISOString(),diff,lacunas,
  trajetoriaMesmasTeclas:{frames:600,maxDiffFrame:maxDiff},
  benchMedido,benchGate,gate0b:[0,1,2,3,4].map(gate0b)};
 out.canonicoOk=diff.every(d=>d.diff===0)&&maxDiff===0&&benchGate.every(b=>b.dentro5pct);
 out.gate0bOk=out.gate0b[4].cruzou&&out.gate0b.every(r=>r.tombarOk);
 console.log('diff',JSON.stringify(diff));console.log('maxDiffTrajetoria',maxDiff);
 console.log('bench',JSON.stringify(benchGate,null,1));
 console.log('gate0b',JSON.stringify(out.gate0b.map(({trace,...r})=>r),null,1));
 console.log('canonicoOk',out.canonicoOk,'gate0bOk',out.gate0bOk);
 // Etapa1 = so navegacao/pre-contato (sem empurrao): roda com canonico ok;
 // Gate0B reprovado bloqueia etapa de empurrao, nao a navegacao votada.
 if(out.canonicoOk){
  out.dev=await lote(843100000,true);out.holdout=await lote(851300000,false);
  console.log('dev',JSON.stringify({...out.dev,traces:undefined},null,1));
  console.log('holdout',JSON.stringify({...out.holdout,traces:undefined},null,1));
  out.etapa1Gate=[out.dev,out.holdout].every(l=>l.porSala.every(s=>
   parseInt(s.pose)>=20)&&l.falso===0);
  console.log('etapa1Gate>=80%porSala',out.etapa1Gate);}
 fs.writeFileSync(path.join(__dirname,'resultado_etapa1.json'),JSON.stringify(out,null,1));
})();
