'use strict';
// Busca longa offline (prova de existencia): beam search sequencias de
// empurroes servo na engine original clonada, a partir de estados bench
// da caixa grande. Nao muda fisica; so procura sequencia que sela.
const{Engine,verificar,K}=require('../etapa1_programado/engine.js');
const{EngineDuo}=require('../etapa4_programado/engine_duo.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const norm=v=>{const m=Math.hypot(v[0],v[1]);return m>1e-6?[v[0]/m,v[1]/m]:[0,0];};
function snap(eng){const PX=K.px;
 const cp=b=>{const p=b.getPosition(),v=b.getLinearVelocity();
  return[p.x*PX,p.y*PX,b.getAngle(),v.x*PX,v.y*PX,b.getAngularVelocity()];};
 return{agent:cp(eng.agentBody),bat:cp(eng.batBody),face:eng.face,
  agent2:eng.agent2Body?cp(eng.agent2Body):null,
  bat2:eng.bat2Body?cp(eng.bat2Body):null,face2:eng.face2,
  boxes:eng.boxes.map(b=>cp(b.body))};}
function clonar(s,duo){const PX=K.px;
 const eng=duo?new EngineDuo(4,{agentPos:[s.agent[0],s.agent[1]],
   boxPos:[s.boxes[4][0],s.boxes[4][1]],face:s.face,
   agent2Pos:[s.agent2[0],s.agent2[1]],face2:s.face2})
  :new Engine(4,{agentPos:[s.agent[0],s.agent[1]],
   boxPos:[s.boxes[4][0],s.boxes[4][1]],face:s.face});
 const ap=(body,c)=>{body.setTransform(new planck.Vec2(c[0]/PX,c[1]/PX),c[2]);
  body.setLinearVelocity(new planck.Vec2(c[3]/PX,c[4]/PX));
  body.setAngularVelocity(c[5]);body.setAwake(true);};
 ap(eng.agentBody,s.agent);ap(eng.batBody,s.bat);
 if(duo){ap(eng.agent2Body,s.agent2);ap(eng.bat2Body,s.bat2);}
 eng.boxes.forEach((b,i)=>ap(b.body,s.boxes[i]));
 eng.face=s.face;if(duo)eng.face2=s.face2;return eng;}
function servo(s,dir,off,quem){const p=[-dir[1],dir[0]];
 const rel=Math.atan2(dir[1],dir[0])-s.boxAngle;
 const sup=Math.abs(Math.cos(rel))*64+Math.abs(Math.sin(rel))*28;
 const stance=[s.box[0]-dir[0]*(sup+42)+p[0]*off,
               s.box[1]-dir[1]*(sup+42)+p[1]*off];
 const ag=quem===2?s.agent2:s.agent;
 const distSt=Math.hypot(stance[0]-ag[0],stance[1]-ag[1]);
 const contato=Math.hypot(s.box[0]-ag[0],s.box[1]-ag[1])<sup+66;
 if(distSt>34&&!contato)return norm([stance[0]-ag[0],stance[1]-ag[1]]);
 const alvo=[stance[0]+dir[0]*48,stance[1]+dir[1]*48];
 return norm([alvo[0]-ag[0],alvo[1]-ag[1]]);}
function custo(s){const v=verificar(s);
 const dev=Math.asin(Math.min(1,Math.abs(Math.sin(s.boxAngle))))*180/Math.PI;
 return v.centro+dev*2.2-(v.sucesso?600:0);}
function beam(nome,eng0,duo,prof){
 let fronteira=[{snap:snap(eng0),seq:[],custo:custo(eng0.state())}];
 const dirs=[];for(let k=0;k<8;k++){const t=k*Math.PI/4;dirs.push([Math.cos(t),Math.sin(t)]);}
 let melhor=fronteira[0];
 for(let d=0;d<prof;d++){const cand=[];
  for(const no of fronteira){
   const acoes=[];
   for(const dir of dirs)for(const off of[-44,0,44])acoes.push({dir,off,dir2:null});
   if(duo){acoes.push({dir:null,off:0,dir2:[-1,0]});
    for(const dir of dirs)acoes.push({dir,off:44,dir2:[-1,0]});}
   for(const a of acoes){const eng=clonar(no.snap,duo);let minC=1e9,selou=false;
    for(let i=0;i<45;i++){const s=eng.state();minC=Math.min(minC,custo(s));
     if(verificar(s).sucesso)selou=true;
     const c={move:a.dir?servo(s,a.dir,a.off,1):[0,0],aim:a.dir||[1,0]};
     if(duo){c.move2=a.dir2?a.dir2:[0,0];c.aim2=a.dir2||[-1,0];}
     eng.step(c);}
    const sF=eng.state(),cu=custo(sF)*0.7+minC*0.3;
    cand.push({snap:snap(eng),seq:[...no.seq,
     (a.dir?Math.round(Math.atan2(a.dir[1],a.dir[0])*180/Math.PI)+'/'+a.off:'parado')
     +(a.dir2?'+O':'')],custo:cu,selou:selou||verificar(sF).sucesso,
     centro:verificar(sF).centro,
     dev:+(Math.asin(Math.min(1,Math.abs(Math.sin(sF.boxAngle))))*180/Math.PI).toFixed(0),
     box:sF.box.map(Math.round)});}}
  cand.sort((x,y)=>x.custo-y.custo);
  // diversidade: chave caixa arredondada 24px + dev 15deg
  const vistos=new Set();fronteira=[];
  for(const c of cand){const chave=c.box.map(v=>Math.round(v/24)).join(',')+'/'+Math.round(c.dev/15);
   if(vistos.has(chave))continue;vistos.add(chave);fronteira.push(c);
   if(fronteira.length>=20)break;}
  melhor=fronteira[0];
  console.log(nome,'prof',d+1,'melhor custo',melhor.custo.toFixed(0),
   'centro',melhor.centro,'dev',melhor.dev,'box',melhor.box,'selou',!!melhor.selou,
   'seq',melhor.seq.join(' '));
  if(melhor.selou)break;}
 return melhor;}
// bench A: deitada (420,1376) agente oeste -> prova selo existe
let eng=new Engine(4,{agentPos:[320,1376],boxPos:[420,1376],face:0});
eng.chosen.body.setTransform(new planck.Vec2(420/30,1376/30),0);
beam('A_deitada420',eng,false,6);
// bench B: vertical entalada (484,1376) solo agente SW
eng=new Engine(4,{agentPos:[404,1454],boxPos:[484,1376],face:0});
eng.chosen.body.setTransform(new planck.Vec2(484/30,1376/30),Math.PI/2);
beam('B_vertical_solo',eng,false,10);
// bench C: vertical entalada duo bot2 leste
eng=new EngineDuo(4,{agentPos:[404,1454],boxPos:[484,1376],face:0,
 agent2Pos:[648,1376],face2:Math.PI});
eng.chosen.body.setTransform(new planck.Vec2(484/30,1376/30),Math.PI/2);
beam('C_vertical_duo',eng,true,10);
// bench D: vertical centro camara (448,1320) solo agente sul
eng=new Engine(4,{agentPos:[448,1460],boxPos:[448,1320],face:-Math.PI/2});
eng.chosen.body.setTransform(new planck.Vec2(448/30,1320/30),Math.PI/2);
beam('D_camara_vertical',eng,false,12);
