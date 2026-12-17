// Etapa11: Etapa10A + deteccao de estagnacao no posicionamento.
// Causa das falhas 10A: agente nasce dentro de parede/debris ou trava
// contra obstaculo; esperava 20s. Aqui: sem progresso 1.5s -> tenta
// escapar p/ celula livre mais proxima; persistindo -> fallback Etapa6 cedo.
'use strict';
const {Etapa10AAgent}=require('./etapa10a_posicionamento.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');
class Etapa11Agent extends Etapa10AAgent{
  constructor(p,o,b,d,opts={}){super(p,o,b,d);
    this.stagWindow=opts.stagWindow??1.5;this.navCap=opts.navCap??8;
    this.escape=opts.escape??true;
    this.refPos=null;this.refTime=0;this.escapes=0;this.escaping=0;this.stagnations=0;}
  act(env){
    if(this.mode==='position'){
      if(!this.refPos){this.refPos={...env.agent};this.refTime=0;}
      this.refTime+=env.dt;
      if(this.refTime>=this.stagWindow){
        const moved=dist(env.agent,this.refPos);
        this.refPos={...env.agent};this.refTime=0;
        if(moved<12){
          this.stagnations++;
          if(this.escape&&this.escapes<2&&this.playerPath&&this.playerPath.length){
            this.escapes++;this.escaping=2;
          }else{
            this.positionReached=false;this.timeToPosition=+this.navTime.toFixed(2);
            this.mode='push';return super.act(env);
          }
        }
      }
      if(this.navTime>this.navCap){
        this.positionReached=false;this.timeToPosition=+this.navTime.toFixed(2);
        this.mode='push';return super.act(env);
      }
      if(this.escaping>0){
        this.escaping-=env.dt;this.navTime+=env.dt;
        const t=this.playerPath[0];
        const dx=t.x-env.agent.x,dy=t.y-env.agent.y,l=Math.hypot(dx,dy)||1;
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*HUMAN.speed,vy:dy/l*HUMAN.speed,
          face:Math.atan2(dy,dx)};
      }
    }
    return super.act(env);
  }
}
module.exports={Etapa11Agent};
