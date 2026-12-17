'use strict';
const fs=require('fs');
const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
const {Etapa10AAgent}=require('./etapa10a_posicionamento.js');
const {Etapa11Agent}=require('./etapa11_posicionamento.js');
const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
const v2=JSON.parse(fs.readFileSync('etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json','utf8')).params;
function ep(i,make){
  const seed=6400000+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
  do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
  const ag=make(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
  let steps=0;const success=()=>dist(env.box,dest)<=42;
  while(steps<7200&&!success()){env.step(ag.act(env));steps++;}
  return {success:success(),time:steps/60};
}
const variants={
 '10A-base':(p,o,b,d)=>new Etapa10AAgent(p,o,b,d),
 '11-cap8-esc':(p,o,b,d)=>new Etapa11Agent(p,o,b,d,{}),
 '11-cap5-esc':(p,o,b,d)=>new Etapa11Agent(p,o,b,d,{navCap:5}),
 '11-cap8-noesc':(p,o,b,d)=>new Etapa11Agent(p,o,b,d,{escape:false}),
 '11-stag1-cap6':(p,o,b,d)=>new Etapa11Agent(p,o,b,d,{stagWindow:1,navCap:6}),
};
for(const [name,make] of Object.entries(variants)){
  let k=0,t=0;for(let i=0;i<500;i++){const r=ep(i,make);k+=r.success;t+=r.time;}
  console.log(name,k+'/500',(k/5).toFixed(1)+'%','tempoMed',(t/500).toFixed(1));
}
