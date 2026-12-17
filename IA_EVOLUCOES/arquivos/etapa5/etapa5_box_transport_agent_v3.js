// Controlador v3 (Frente A Resp24): v2 + UM componente novo: recuperacao angular.
// Apos stuck, empurra em direcao rotacionada +-50deg (sinal p/ lado do alvo)
// ate caixa mover >60px do ponto travado ou 4s; depois retoma eixo normal.
// v2 preservado intacto em etapa5_box_transport_agent.js.
// Estados: aproximar -> alinhar atrás -> empurrar -> corrigir -> anti-travamento.
// Parâmetros são os "pesos" otimizados pelo algoritmo evolutivo.
'use strict';
const {clamp,dist,HUMAN,BOX}=require('./etapa5_box_transport_env.js');

const PARAM_SPEC={
  alignTol:      {min:0.08,max:0.9, def:0.45}, // rad: tolerância p/ começar a empurrar
  approachDist:  {min:46,  max:110, def:78},   // distância do centro da caixa ao ponto de empurrão
  pushSpeed:     {min:0.35,max:1.0, def:0.62}, // fração de Speed 140 ao empurrar
  moveSpeed:     {min:0.5, max:1.0, def:0.85}, // fração ao se posicionar
  correctionGain:{min:0,   max:3.0, def:0.8},  // correção lateral durante empurrão
  repositionDist:{min:20,  max:120, def:55},   // erro lateral que força realinhar
  stuckTime:     {min:0.5, max:4.0, def:2.2},  // s sem progresso da caixa = travado
  orbitGain:     {min:0,   max:2.5, def:0.7},  // desvio tangencial ao contornar a caixa
  backoffTime:   {min:0.1, max:1.5, def:0.6},  // s recuando no anti-travamento
  sideBias:      {min:-1,  max:1,   def:0},    // preferência de lado ao realinhar
  waypointMargin:{min:0,   max:90,  def:25},   // margem no ponto da passagem (nível 3)
  slowNear:      {min:40,  max:220, def:110},  // desacelerar empurrão perto do destino
};
function defaultParams(){const p={};for(const k in PARAM_SPEC)p[k]=PARAM_SPEC[k].def;return p;}
function clampParams(p){const q={};for(const k in PARAM_SPEC)q[k]=clamp(p[k]??PARAM_SPEC[k].def,PARAM_SPEC[k].min,PARAM_SPEC[k].max);return q;}

class Agent{
  constructor(params){this.p=clampParams(params);this.reset();}
  reset(){this.state='align';this.stuckTimer=0;this.backoff=0;this.lastBox=null;this.stuckEvents=0;this.side=1;this.repositions=0;this.recovery=0;this.recoveryFrom=null;this.recoverySign=1;}
  // observação: env (arena conhecida do laboratório; percepção real é etapa posterior)
  act(env){
    const p=this.p,a=env.agent,b=env.box;
    // destino intermediário: passagem da parede se o caminho caixa->destino cruza a parede
    let target=env.dest;
    if(env.s.gap && ((b.x<450&&env.dest.x>450)||(b.x>450&&env.dest.x<450))){
      if(Math.abs(b.x-450)>70) target={x:450+(b.x<450?-p.waypointMargin:p.waypointMargin)*0,y:env.s.gap.y};
      else target={x:450+(env.dest.x>450?90:-90),y:env.s.gap.y};
    }
    let dx=target.x-b.x,dy=target.y-b.y;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
    if(this.recovery>0){ this.recovery-=env.dt;
      if(this.recoveryFrom && dist(b,this.recoveryFrom)>60) this.recovery=0;
      else if(this.state!=='backoff'){ const ang=this.recoverySign*0.87, ca=Math.cos(ang),sa=Math.sin(ang);
        const ndx=dx*ca-dy*sa, ndy=dx*sa+dy*ca; dx=ndx; dy=ndy; } }
    const pushPoint={x:b.x-dx*p.approachDist,y:b.y-dy*p.approachDist};
    const toAgent={x:a.x-b.x,y:a.y-b.y};
    const alignErr=Math.abs(Math.atan2(toAgent.y,toAgent.x)-Math.atan2(-dy,-dx));
    const alignErrN=Math.min(alignErr,Math.PI*2-alignErr);
    const lateral=Math.abs((a.x-pushPoint.x)*(-dy)+(a.y-pushPoint.y)*(dx));
    // progresso da caixa p/ anti-travamento
    if(this.lastBox && this.state==='push'){
      if(dist(b,this.lastBox)<0.6) this.stuckTimer+=env.dt; else {this.stuckTimer=0;this.lastBox={x:b.x,y:b.y};}
    } else this.lastBox={x:b.x,y:b.y};
    if(this.stuckTimer>p.stuckTime && this.state==='push'){
      this.state='backoff';this.backoff=p.backoffTime;this.stuckTimer=0;this.stuckEvents++;
      this.side=(p.sideBias>=0?1:-1)*(this.stuckEvents%2?1:-1); this.recovery=4.0; this.recoveryFrom={x:b.x,y:b.y}; this.recoverySign=((target.y-b.y)*(-dx)+(target.x-b.x)*(dy))>=0?1:-1;
    }
    let vx=0,vy=0,face=Math.atan2(dy,dx);
    if(this.state==='backoff'){
      this.backoff-=env.dt;
      const bx=-dx+(-dy)*this.side*0.8, by=-dy+(dx)*this.side*0.8;
      const bl=Math.hypot(bx,by)||1;
      vx=bx/bl*HUMAN.speed*p.moveSpeed; vy=by/bl*HUMAN.speed*p.moveSpeed;
      if(this.backoff<=0){this.state='align';this.repositions++;}
    }else if(this.state==='align'){
      // ir ao ponto de empurrão contornando a caixa
      let tx=pushPoint.x-a.x, ty=pushPoint.y-a.y;
      const td=Math.hypot(tx,ty);
      // desvio tangencial se o caminho passa pela caixa
      const toBox={x:b.x-a.x,y:b.y-a.y},bd=Math.hypot(toBox.x,toBox.y)||1;
      const ahead=(tx*toBox.x+ty*toBox.y)/(bd*(td||1));
      if(ahead>0.55 && bd<170){
        const s=this.side;
        tx+=(-toBox.y/bd)*p.orbitGain*140*s; ty+=(toBox.x/bd)*p.orbitGain*140*s;
      }
      const tl=Math.hypot(tx,ty)||1;
      const sp=HUMAN.speed*p.moveSpeed*Math.min(1,td/60+0.25);
      vx=tx/tl*sp; vy=ty/tl*sp;
      face=Math.atan2(b.y-a.y,b.x-a.x);
      if(td<26 && alignErrN<p.alignTol) this.state='push';
      else if(td<14) this.state='push';
    }else{ // push
      const remaining=dist(b,env.dest);
      const slow=clamp(remaining/p.slowNear,0.35,1);
      // ponto-alvo do agente: atrás da caixa, avançando na direção
      const gx=pushPoint.x+dx*30, gy=pushPoint.y+dy*30;
      let tx=gx-a.x, ty=gy-a.y;
      // correção lateral proporcional ao desvio do eixo
      const lat=(a.x-pushPoint.x)*(-dy)+(a.y-pushPoint.y)*(dx);
      tx+=(-dy)*(-lat)*p.correctionGain*0.4; ty+=(dx)*(-lat)*p.correctionGain*0.4;
      const tl=Math.hypot(tx,ty)||1;
      const sp=HUMAN.speed*p.pushSpeed*slow;
      vx=tx/tl*Math.max(sp,Math.hypot(tx,ty)*2.2); vy=ty/tl*Math.max(sp,Math.hypot(tx,ty)*2.2);
      const cap=HUMAN.speed;const vl=Math.hypot(vx,vy);
      if(vl>cap){vx*=cap/vl;vy*=cap/vl;}
      face=Math.atan2(dy,dx);
      if(lateral>p.repositionDist && alignErrN>p.alignTol){this.state='align';this.repositions++;}
    }
    return {vx,vy,face};
  }
}
module.exports={PARAM_SPEC,defaultParams,clampParams,Agent};
