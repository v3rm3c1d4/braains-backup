// Etapa 10A (Resp31): A* do jogador ate posicao de empurrao DESDE O INICIO,
// somente nivel4. Depois de alcancar (<=30px), execucao Etapa6 intacta.
// Sem alterar fisica/params v2/Etapa6; nivel3 nao usa esta classe.
'use strict';
const {PlannerAgent}=require('./etapa5_planejador_astar.js');
const {planPlayer}=require('./etapa7_execucao_jogador.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');
class Etapa10AAgent extends PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    super(params,obstacles,bounds,dest);
    this.mode='position';this.playerPath=null;this.navGoal=null;this.navTime=0;
    this.timeToPosition=null;this.positionReached=false;this.playerPlanFailures=0;
  }
  desiredDir(env){
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1){
      let bi=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){const d=dist(env.box,this.pathCells[i]);
        if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bi;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}}
    }
    const dx=target.x-env.box.x,dy=target.y-env.box.y,l=Math.hypot(dx,dy)||1;
    return {x:dx/l,y:dy/l};
  }
  act(env){
    if(!this.waypoints)this.plan(env.box);
    if(this.mode==='position'){
      this.navTime+=env.dt;
      const dir=this.desiredDir(env);
      const goal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
      if(!this.playerPath){
        this.navGoal=goal;
        this.playerPath=planPlayer(this.grid,env.box,env.agent,goal);
        if(!this.playerPath){this.playerPlanFailures++;this.mode='push';return super.act(env);}
      }
      if(dist(env.agent,goal)<=30||this.navTime>20){
        this.positionReached=dist(env.agent,goal)<=30;
        this.timeToPosition=+this.navTime.toFixed(2);
        this.mode='push';return super.act(env);
      }
      let target=goal,bd=1e18,bi=0;
      for(let i=0;i<this.playerPath.length;i++){
        const d=dist(env.agent,this.playerPath[i]);if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.playerPath[this.playerPath.length-1];
      for(let i=bi;i<this.playerPath.length-1;i++){
        acc+=dist(this.playerPath[i],this.playerPath[i+1]);
        if(acc>=64){target=this.playerPath[i+1];break;}}
      const dx=target.x-env.agent.x,dy=target.y-env.agent.y,l=Math.hypot(dx,dy)||1;
      const sp=HUMAN.speed*Math.min(1,l/50+0.3);
      env.dest=this.dest;env.s={gap:null};
      return {vx:dx/l*sp,vy:dy/l*sp,
        face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
    }
    return super.act(env);
  }
}
module.exports={Etapa10AAgent};
