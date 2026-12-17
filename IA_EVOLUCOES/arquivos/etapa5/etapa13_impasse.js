// Etapa 13 — detector de impasse + exploração válida decrescente (lab isolado).
// Física intacta: só observa estado/comando e, no braço exploração, substitui
// o comando desejado por ação válida temporária. Env/Agent/params v2 intactos.
'use strict';
const {mulberry32,clamp,dist,ARENA,HUMAN,BOX}=require('./etapa5_box_transport_env.js');

const TYPES=['WALL_STUCK','OSCILLATION','ACTION_LOOP','NO_PROGRESS','OBJECT_STUCK'];
const CFG={
  sampleEvery:3,            // 20 Hz (dt 1/60)
  windowSec:3,
  graceSec:2,
  cooldownSec:2.5,
  wallStuckSec:1.5, wallDispMax:8, cmdSpeedMin:50, wallNear:28,
  oscWindowSec:2, oscFlipsMin:6, oscNetMax:35,
  loopWindowSec:2, loopDominance:0.72,
  noProgressSec:3, noProgressMinGain:5,
  objectStuckSec:2, objectDispMax:4, contactDist:78,
  exploreP0:0.9, exploreDecay:0.82, explorePMin:0.15,
  exploreDurMin:0.35, exploreDurMax:0.9, exploreSpeedFrac:0.85,
  validProbe:48,
};

function nearWall(env){
  const a=env.agent;
  if(a.x<HUMAN.r+CFG.wallNear||a.x>ARENA.w-HUMAN.r-CFG.wallNear||
     a.y<HUMAN.r+CFG.wallNear||a.y>ARENA.h-HUMAN.r-CFG.wallNear)return true;
  for(const w of env.walls){
    const nx=clamp(a.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(a.y,w.y-w.h/2,w.y+w.h/2);
    if(Math.hypot(a.x-nx,a.y-ny)<HUMAN.r+8)return true;
  }
  return false;
}
// Ação válida: ponto sondado à frente livre de parede/arena (caixa permitida:
// empurrar é ação legítima). Taco sem colisão com parede permanece regra do env.
function actionValid(env,ang){
  const x=env.agent.x+Math.cos(ang)*CFG.validProbe;
  const y=env.agent.y+Math.sin(ang)*CFG.validProbe;
  if(x<HUMAN.r||x>ARENA.w-HUMAN.r||y<HUMAN.r||y>ARENA.h-HUMAN.r)return false;
  for(const w of env.walls){
    const nx=clamp(x,w.x-w.w/2,w.x+w.w/2),ny=clamp(y,w.y-w.h/2,w.y+w.h/2);
    if(Math.hypot(x-nx,y-ny)<HUMAN.r)return false;
  }
  return true;
}
const qAction=c=>{
  const sp=Math.hypot(c.vx,c.vy);
  if(sp<15)return 'stop';
  const d=Math.round(((Math.atan2(c.vy,c.vx)+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8;
  const f=Math.round(((c.face+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8;
  return d+'/'+f+'/'+(sp>100?2:sp>50?1:0);
};

class ImpasseDetector{
  constructor(){this.reset();}
  reset(){
    this.hist=[];this.step=0;this.events=[];this.counts={};
    for(const t of TYPES)this.counts[t]=0;
    this.lastFire={};this.wallStuckSec=0;this.oscSec=0;
  }
  // Retorna tipo disparado neste passo ou null. cmd = comando pretendido.
  observe(env,cmd){
    this.step++;
    if(this.step%CFG.sampleEvery)return null;
    const t=env.t,a=env.agent,b=env.box;
    this.hist.push({t,x:a.x,y:a.y,bx:b.x,by:b.y,boxDist:env.boxDist(),
      cmdSp:Math.hypot(cmd.vx,cmd.vy),act:qAction(cmd),
      vx:a.vx,vy:a.vy,face:a.face,nearWall:nearWall(env),
      agentBox:dist(a,b)});
    const keep=t-CFG.windowSec-0.1;
    while(this.hist.length&&this.hist[0].t<keep)this.hist.shift();
    if(t<CFG.graceSec)return null;
    const H=this.hist,now=H[H.length-1];
    const ago=s=>{for(let i=H.length-1;i>=0;i--)if(H[i].t<=t-s+1e-9)return H[i];return null;};
    const win=s=>H.filter(h=>h.t>t-s);
    const fired=[];
    // WALL_STUCK: comando forte, quase sem deslocamento, junto a parede
    let h=ago(CFG.wallStuckSec);
    if(h&&now.nearWall&&now.cmdSp>CFG.cmdSpeedMin&&
       Math.hypot(now.x-h.x,now.y-h.y)<CFG.wallDispMax)fired.push('WALL_STUCK');
    // OSCILLATION: reversões de direção da velocidade + pouco deslocamento líquido
    let W=win(CFG.oscWindowSec);
    if(W.length>10){
      let flips=0,prev=0;
      for(const s of W){const sp=Math.hypot(s.vx,s.vy);if(sp<20)continue;
        const d=Math.round(((Math.atan2(s.vy,s.vx)+Math.PI*2)%(Math.PI*2))/(Math.PI/2))%4;
        if(prev&&Math.abs(d-prev)===2)flips++;prev=d||prev;}
      const net=Math.hypot(now.x-W[0].x,now.y-W[0].y);
      if(flips>=CFG.oscFlipsMin&&net<CFG.oscNetMax)fired.push('OSCILLATION');
    }
    // ACTION_LOOP: mesma ação quantizada domina a janela sem ganho de caixa
    W=win(CFG.loopWindowSec);
    if(W.length>10){
      const freq={};for(const s of W)freq[s.act]=(freq[s.act]||0)+1;
      const dom=Math.max(...Object.values(freq))/W.length;
      if(dom>=CFG.loopDominance&&(W[0].boxDist-now.boxDist)<CFG.noProgressMinGain&&Math.hypot(now.x-W[0].x,now.y-W[0].y)<40)
        fired.push('ACTION_LOOP');
    }
    // NO_PROGRESS: distância caixa->destino não melhora
    h=ago(CFG.noProgressSec);
    if(h&&(h.boxDist-now.boxDist)<CFG.noProgressMinGain&&Math.hypot(now.x-h.x,now.y-h.y)<60)fired.push('NO_PROGRESS');
    // OBJECT_STUCK: caixa imóvel com agente em contato/proximidade empurrando
    h=ago(CFG.objectStuckSec);
    if(h&&now.agentBox<CFG.contactDist&&now.cmdSp>CFG.cmdSpeedMin&&
       Math.hypot(now.bx-h.bx,now.by-h.by)<CFG.objectDispMax&&Math.hypot(now.x-h.x,now.y-h.y)<25&&(h.boxDist-now.boxDist)<3)fired.push('OBJECT_STUCK');
    // prioridade + cooldown por tipo; tempo em impasse p/ fitness experimental
    if(fired.includes('WALL_STUCK'))this.wallStuckSec+=CFG.sampleEvery/60;
    if(fired.includes('OSCILLATION'))this.oscSec+=CFG.sampleEvery/60;
    for(const type of TYPES){
      if(!fired.includes(type))continue;
      if(this.lastFire[type]!=null&&t-this.lastFire[type]<CFG.cooldownSec)continue;
      this.lastFire[type]=t;this.counts[type]++;
      const ev={type,t:+t.toFixed(2),x:Math.round(a.x),y:Math.round(a.y),
        boxDist:Math.round(now.boxDist)};
      this.events.push(ev);return type;
    }
    return null;
  }
  total(){return this.events.length;}
}

// Exploração: ao disparar, com prob. decrescente executa ação aleatória VÁLIDA
// por duração decrescente; depois devolve controle ao controlador baseline.
class Explorer{
  constructor(seed){this.rnd=mulberry32(seed);this.until=-1;this.cmd=null;
    this.triggers=0;this.executed=0;this.skipped=0;this.invalidRejected=0;
    this.recoveries=0;this.pending=null;}
  p(){return Math.max(CFG.explorePMin,CFG.exploreP0*Math.pow(CFG.exploreDecay,this.triggers));}
  active(env){return env.t<this.until&&this.cmd;}
  onTrigger(env,type){
    this.triggers++;
    const p=this.p();
    if(this.rnd()>p){this.skipped++;return false;}
    let ang=null;
    for(let i=0;i<24;i++){const c=this.rnd()*Math.PI*2;
      if(actionValid(env,c)){ang=c;break;}this.invalidRejected++;}
    if(ang==null){this.skipped++;return false;}
    const dur=CFG.exploreDurMin+(CFG.exploreDurMax-CFG.exploreDurMin)*p;
    const sp=HUMAN.speed*CFG.exploreSpeedFrac;
    this.cmd={vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,face:ang};
    this.until=env.t+dur;this.executed++;
    this.pending={t:env.t,boxDist:env.boxDist(),x:env.agent.x,y:env.agent.y,type};
    return true;
  }
  // recuperação: em até 3s caixa aproxima >=15px ou agente sai >=40px do impasse
  checkRecovery(env){
    if(!this.pending)return;
    const q=this.pending;
    if(env.boxDist()<=q.boxDist-15||Math.hypot(env.agent.x-q.x,env.agent.y-q.y)>=40){
      this.recoveries++;this.pending=null;
    }else if(env.t-q.t>3)this.pending=null;
  }
}
// Fitness experimental SEPARADA (nunca substitui reward original na seleção):
function experimentalFitness(r){
  return +(r.reward - r.impasseEvents*8 - r.wallStuckSec*15
    - r.oscSec*10 - r.exploreExecuted*2).toFixed(1);
}
module.exports={CFG,TYPES,ImpasseDetector,Explorer,actionValid,nearWall,experimentalFitness};
