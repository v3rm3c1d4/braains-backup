'use strict';
// ENGINE CANONICA bot programado (mesa 7 agentes + regra Joao 22:39):
// identica original/primeiros treinamentos (v18), nada calibrar.
// JSON2018: Human 40x40 density3 fric/rest0.01 damp5/1 rotationSpeed2;
// Bat 12x42 density1 fric0 rest1 damp1/1 weld hold33 unitAnchor30;
// personagens baseSpeed JSON human53 zombie54 king62 sick5 (sem escala
// px/s no JSON = lacuna; canonico primeiros treinamentos: 140/145/155/10).
// Debris: JSON sem bodyType (lacuna) -> v18 density3 fric1 rest0.1 damp5/1.
// PX30/dt1/60/solver8/3: v18 (lacuna JSON). Taco sem colisao parede:
// divergencia Joao (JSON walls=true). Face instantanea (v18 setAngle).
const C=require('../a1_mesa/comum_a1.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const K={px:30,dt:1/60,solver:[8,3],speed:{human:140,zombie:145,king:155,sick:10},
 agent:{w:40,h:40,density:3,friction:.01,restitution:.01,linDamp:5,angDamp:1},
 bat:{w:12,h:42,offset:33,density:1,friction:0,restitution:1,linDamp:1,angDamp:1,joint:'weld'},
 debris:{density:3,friction:1,restitution:.1,linDamp:5,angDamp:1}};
const CAT={WALL:1,DEBRIS:2,AGENT:4,BAT:8};
const ROOMS=C.GROUPS.map(g=>{const rb=C.roomBox(g),walls=[];
 for(let ty=0;ty<C.MH;ty++)for(let tx=0;tx<C.MW;tx++){
  if(!C.wallsData[ty*C.MW+tx])continue;const cx=tx*64+32,cy=ty*64+32;
  if(cx<rb.x0||cx>rb.x1||cy<rb.y0||cy>rb.y1)continue;walls.push([cx,cy]);}
 const boxes=C.debrisOrig.filter(d=>d.x>=rb.x0&&d.x<=rb.x1&&d.y>=rb.y0&&d.y<=rb.y1)
  .map(d=>({id:d.id,x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0}));
 let ci=boxes.map((b,i)=>[Math.abs(b.w-g.boxSize[0])<2&&Math.abs(b.h-g.boxSize[1])<2
  ?Math.hypot(b.x-g.box0[0],b.y-g.box0[1]):1e18,i]).sort((a,b)=>a[0]-b[0])[0];
 return{rb,walls,boxes,chosenIdx:ci[0]<1e17?ci[1]:-1};});
class Engine{
 constructor(group,opt={}){this.g=C.GROUPS[group];this.group=group;
  const room=ROOMS[group];this.room=room;this.rb=room.rb;const PX=K.px;
  this.world=new planck.World({gravity:new planck.Vec2(0,0)});
  const wb=this.world.createBody({type:'static'});
  if(!opt.arena){for(const[cx,cy]of room.walls)wb.createFixture(
   planck.Box(32/PX,32/PX,new planck.Vec2(cx/PX,cy/PX),0),
   {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
  const rb=this.rb,fr=[[rb.x0,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],[rb.x1,(rb.y0+rb.y1)/2,16,rb.y1-rb.y0],
   [(rb.x0+rb.x1)/2,rb.y0,rb.x1-rb.x0,16],[(rb.x0+rb.x1)/2,rb.y1,rb.x1-rb.x0,16]];
  for(const[x,y,w,h]of fr)wb.createFixture(planck.Box(w/2/PX,h/2/PX,new planck.Vec2(x/PX,y/PX),0),
   {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});}
  const boxes=opt.arena?[{id:-1,x:0,y:0,w:opt.boxSize[0],h:opt.boxSize[1],rotation:0}]
   :room.boxes.map(b=>({...b}));
  let chosen=opt.arena?boxes[0]:room.chosenIdx>=0?boxes[room.chosenIdx]
   :{id:-1,x:this.g.box0[0],y:this.g.box0[1],w:this.g.boxSize[0],h:this.g.boxSize[1],rotation:0};
  if(!opt.arena&&room.chosenIdx<0)boxes.push(chosen);
  if(opt.boxPos){chosen.x=opt.boxPos[0];chosen.y=opt.boxPos[1];}
  if(opt.boxAngleDeg!=null)chosen.rotation=opt.boxAngleDeg;
  for(const b of boxes){const body=this.world.createBody({type:'dynamic',
    position:new planck.Vec2(b.x/PX,b.y/PX),angle:b.rotation*Math.PI/180,
    linearDamping:K.debris.linDamp,angularDamping:K.debris.angDamp,
    fixedRotation:false,allowSleep:true});
   body.createFixture(planck.Box(b.w/2/PX,b.h/2/PX),{density:K.debris.density,
    friction:K.debris.friction,restitution:K.debris.restitution,
    filterCategoryBits:CAT.DEBRIS,filterMaskBits:CAT.WALL|CAT.DEBRIS|CAT.AGENT|CAT.BAT});
   b.body=body;}
  this.boxes=boxes;this.chosen=chosen;
  const ap=opt.agentPos||this.g.player0;this.face=opt.face??this.g.face0;
  this.agentBody=this.world.createBody({type:'dynamic',
   position:new planck.Vec2(ap[0]/PX,ap[1]/PX),angle:this.face,
   linearDamping:K.agent.linDamp,angularDamping:K.agent.angDamp,
   fixedRotation:false,allowSleep:false});
  this.agentBody.createFixture(planck.Box(20/PX,20/PX),{density:K.agent.density,
   friction:K.agent.friction,restitution:K.agent.restitution,
   filterCategoryBits:CAT.AGENT,filterMaskBits:CAT.WALL|CAT.DEBRIS});
  const bo=[ap[0]+K.bat.offset*Math.cos(this.face),ap[1]+K.bat.offset*Math.sin(this.face)];
  this.batBody=this.world.createBody({type:'dynamic',
   position:new planck.Vec2(bo[0]/PX,bo[1]/PX),angle:this.face,
   linearDamping:K.bat.linDamp,angularDamping:K.bat.angDamp,
   fixedRotation:false,allowSleep:false});
  this.batBody.createFixture(planck.Box(21/PX,6/PX),{density:K.bat.density,
   friction:K.bat.friction,restitution:K.bat.restitution,
   filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
  this.world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},
   this.agentBody,this.batBody,new planck.Vec2(bo[0]/PX,bo[1]/PX)));
  this.t=0;}
 // cmd: {move:[x,y] magnitude<=1, aim:[x,y]} 1 frame dt=1/60
 step(cmd){const PX=K.px,mv=cmd.move||[0,0],mm=Math.hypot(mv[0],mv[1]);
  const sp=Math.min(1,mm)*K.speed.human;
  this.agentBody.setLinearVelocity(new planck.Vec2(
   mm>1e-6?mv[0]/mm*sp/PX:0,mm>1e-6?mv[1]/mm*sp/PX:0));
  if(cmd.aim&&Math.hypot(cmd.aim[0],cmd.aim[1])>1e-6)
   this.face=Math.atan2(cmd.aim[1],cmd.aim[0]);
  this.agentBody.setAngle(this.face);this.agentBody.setAngularVelocity(0);
  this.world.step(K.dt,K.solver[0],K.solver[1]);this.t+=K.dt;}
 state(){const PX=K.px,ap=this.agentBody.getPosition(),av=this.agentBody.getLinearVelocity();
  const cp=this.chosen.body.getPosition(),cv=this.chosen.body.getLinearVelocity();
  return{t:this.t,agent:[ap.x*PX,ap.y*PX],agentVel:[av.x*PX,av.y*PX],face:this.face,
   box:[cp.x*PX,cp.y*PX],boxVel:[cv.x*PX,cv.y*PX],boxAngle:this.chosen.body.getAngle(),
   boxSize:[this.chosen.w,this.chosen.h],door:this.g?this.g.door:null,rb:this.rb,
   boxes:this.boxes.map(b=>{const q=b.body.getPosition();
    return[b.id,q.x*PX,q.y*PX,b.body.getAngle(),b.w,b.h];})};}
}
// verificador independente: so estado fisico final
function verificar(s){const centro=Math.hypot(s.box[0]-s.door[0],s.box[1]-s.door[1]);
 const ca=Math.abs(Math.cos(s.boxAngle)),sa=Math.abs(Math.sin(s.boxAngle));
 const ew=(s.boxSize[0]*ca+s.boxSize[1]*sa)/2,eh=(s.boxSize[0]*sa+s.boxSize[1]*ca)/2;
 const selo=Math.abs(s.box[0]-s.door[0])<ew+16&&Math.abs(s.box[1]-s.door[1])<eh+16;
 return{centro:+centro.toFixed(1),selo,sucesso:selo&&centro<=22};}
module.exports={K,CAT,ROOMS,Engine,verificar,GROUPS:C.GROUPS};
