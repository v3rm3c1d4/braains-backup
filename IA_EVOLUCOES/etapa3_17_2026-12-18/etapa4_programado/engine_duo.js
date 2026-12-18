'use strict';
// Engine canonica + 2o humano identico (40x40 speed140 taco weld12x42
// hold33 dt1/60): objetivo equipe Joao. Nada de fisica nova.
const{Engine,K,CAT}=require('../etapa1_programado/engine.js');
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
class EngineDuo extends Engine{
 constructor(group,opt={}){super(group,opt);
  const PX=K.px,ap=opt.agent2Pos||[opt.agentPos?opt.agentPos[0]+90:442,1632];
  this.face2=opt.face2??this.face;
  this.agent2Body=this.world.createBody({type:'dynamic',
   position:new planck.Vec2(ap[0]/PX,ap[1]/PX),angle:this.face2,
   linearDamping:K.agent.linDamp,angularDamping:K.agent.angDamp,
   fixedRotation:false,allowSleep:false});
  this.agent2Body.createFixture(planck.Box(20/PX,20/PX),
   {density:K.agent.density,friction:K.agent.friction,
    restitution:K.agent.restitution,filterCategoryBits:CAT.AGENT,
    filterMaskBits:CAT.WALL|CAT.DEBRIS});
  const bo=[ap[0]+K.bat.offset*Math.cos(this.face2),
            ap[1]+K.bat.offset*Math.sin(this.face2)];
  this.bat2Body=this.world.createBody({type:'dynamic',
   position:new planck.Vec2(bo[0]/PX,bo[1]/PX),angle:this.face2,
   linearDamping:K.bat.linDamp,angularDamping:K.bat.angDamp,
   fixedRotation:false,allowSleep:false});
  this.bat2Body.createFixture(planck.Box(21/PX,6/PX),
   {density:K.bat.density,friction:K.bat.friction,
    restitution:K.bat.restitution,filterCategoryBits:CAT.BAT,
    filterMaskBits:CAT.DEBRIS});
  this.world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},
   this.agent2Body,this.bat2Body,new planck.Vec2(bo[0]/PX,bo[1]/PX)));}
 step(cmd){const PX=K.px;
  const aplica=(body,mv,faceAtual)=>{
   const mm=Math.hypot(mv[0],mv[1]),sp=Math.min(1,mm)*K.speed.human;
   body.setLinearVelocity(new planck.Vec2(
    mm>1e-6?mv[0]/mm*sp/PX:0,mm>1e-6?mv[1]/mm*sp/PX:0));
   body.setAngle(faceAtual);body.setAngularVelocity(0);};
  if(cmd.aim&&Math.hypot(...cmd.aim)>1e-6)
   this.face=Math.atan2(cmd.aim[1],cmd.aim[0]);
  if(cmd.aim2&&Math.hypot(...cmd.aim2)>1e-6)
   this.face2=Math.atan2(cmd.aim2[1],cmd.aim2[0]);
  aplica(this.agentBody,cmd.move||[0,0],this.face);
  aplica(this.agent2Body,cmd.move2||[0,0],this.face2);
  this.world.step(K.dt,K.solver[0],K.solver[1]);this.t+=K.dt;}
 state(){const s=super.state(),PX=K.px,p=this.agent2Body.getPosition();
  s.agent2=[p.x*PX,p.y*PX];s.face2=this.face2;return s;}}
module.exports={EngineDuo};
