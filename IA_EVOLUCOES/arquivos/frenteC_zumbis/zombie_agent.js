// Controlador zumbi parametrizado: perseguição/cerco/anti-vibração. Humano fugitivo fixo (baseline de presa).
'use strict';
const {astar,tileOf,los,move,collides,TILE,mulberry32,randomFree}=require('./zombie_env.js');
const SPEC={ // [min,max,default]
  repath:      [0.2,2.5,0.8],   // s entre replanejar A*
  lookahead:   [1,8,3],         // tiles à frente no caminho
  lead:        [0,2.0,0.5],     // s de previsão da posição do humano
  turnRate:    [1.5,12,5],      // rad/s máx (anti-vibração)
  commit:      [0,4,1.5],       // s de compromisso com entrada/alvo (histerese)
  stuckWin:    [0.5,3,1.2],     // janela p/ detectar sem progresso
  stuckDist:   [5,60,25],       // px mínimos na janela
  sidestep:    [0.2,1.5,0.6],   // s de passo lateral ao travar
  separation:  [0,120,50],      // px de separação entre zumbis (cerco)
  flank:       [0,400,150],     // px de deslocamento de flanco por zumbi
  directDist:  [80,600,300],    // abaixo disso e com LOS, vai direto
};
const defaults=()=>Object.fromEntries(Object.entries(SPEC).map(([k,v])=>[k,v[2]]));
const clampP=p=>{const o={};for(const[k,[a,b]]of Object.entries(SPEC))o[k]=Math.max(a,Math.min(b,p[k]??SPEC[k][2]));return o;};
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};

class Zombie{
  constructor(x,y,speed,idx,p){Object.assign(this,{x,y,speed,idx,p,ang:0,path:null,pi:0,tRepath:0,
    hist:[],sideT:0,sideDir:1,osc:0,lastAng:0,stuckTime:0,commitT:0,goal:null});}
  step(dt,human,others,t){
    const p=this.p;
    const hx=human.x+human.vx*p.lead,hy=human.y+human.vy*p.lead;
    const distH=Math.hypot(human.x-this.x,human.y-this.y);
    this.tRepath-=dt;this.commitT-=dt;
    const goalMoved=!this.goal||Math.hypot(hx-this.goal[0],hy-this.goal[1])>TILE*2;
    if(this.tRepath<=0&&(goalMoved||this.commitT<=0||!this.path)){
      const flankAng=this.idx===0?0:(this.idx%2?1:-1)*Math.PI/2;
      const gx=hx+Math.cos(flankAng)*p.flank*(this.idx>0?1:0)*Math.min(1,distH/600);
      const gy=hy+Math.sin(flankAng)*p.flank*(this.idx>0?1:0)*Math.min(1,distH/600);
      const[sx,sy]=tileOf(this.x,this.y),[tx,ty]=tileOf(gx,gy);
      this.path=astar(sx,sy,tx,ty);this.pi=0;this.goal=[hx,hy];
      this.tRepath=p.repath;this.commitT=p.commit;
    }
    let tx=hx,ty=hy;
    const direct=distH<p.directDist&&los(this.x,this.y,human.x,human.y);
    if(!direct&&this.path&&this.path.length){
      while(this.pi<this.path.length-1){
        const[px,py]=this.path[this.pi];
        if(Math.hypot(px*TILE+32-this.x,py*TILE+32-this.y)<40)this.pi++;else break;}
      const li=Math.min(this.path.length-1,this.pi+Math.round(p.lookahead));
      tx=this.path[li][0]*TILE+32;ty=this.path[li][1]*TILE+32;
    }
    // separação (cerco sem empilhar)
    let sx=0,sy=0;
    for(const o of others){if(o===this)continue;const d=Math.hypot(this.x-o.x,this.y-o.y);
      if(d>0&&d<p.separation){sx+=(this.x-o.x)/d*(p.separation-d);sy+=(this.y-o.y)/d*(p.separation-d);}}
    let desired=Math.atan2(ty-this.y+sy,tx-this.x+sx);
    // anti-travamento: sem progresso -> passo lateral determinístico
    this.hist.push([t,this.x,this.y]);
    while(this.hist.length&&t-this.hist[0][0]>p.stuckWin)this.hist.shift();
    if(this.sideT>0){this.sideT-=dt;desired=this.ang+this.sideDir*Math.PI/2;}
    else if(this.hist.length>5){const[,,]=this.hist[0];const[ht,hx0,hy0]=this.hist[0];
      if(t-ht>=p.stuckWin*0.9&&Math.hypot(this.x-hx0,this.y-hy0)<p.stuckDist&&distH>60){
        this.sideT=p.sidestep;this.sideDir=(this.idx%2?1:-1);this.hist.length=0;this.tRepath=0;}}
    // giro limitado (anti-vibração)
    const d=angDiff(desired,this.ang),maxTurn=p.turnRate*dt;
    if(Math.abs(d)>2.2&&Math.abs(angDiff(this.ang,this.lastAng))>2.2)this.osc++;
    this.lastAng=this.ang;
    this.ang+=Math.max(-maxTurn,Math.min(maxTurn,d));
    const ox=this.x,oy=this.y;
    move(this,this.ang,this.speed,dt);
    if(Math.hypot(this.x-ox,this.y-oy)<this.speed*dt*0.15&&distH>60)this.stuckTime+=dt;
  }
}
// Presa: foge do zumbi mais próximo via A* para ponto longe, replaneja 1s. Fixa p/ todos.
class Human{
  constructor(x,y){Object.assign(this,{x,y,vx:0,vy:0,path:null,pi:0,t:0});}
  step(dt,zombies){
    this.t-=dt;
    let nz=null,nd=1e9;for(const z of zombies){const d=Math.hypot(z.x-this.x,z.y-this.y);if(d<nd){nd=d;nz=z;}}
    if(this.t<=0||!this.path){this.t=2;
      let best=null,bs=-1;
      for(let i=0;i<24;i++){const a=i/24*2*Math.PI,gx=this.x+Math.cos(a)*640,gy=this.y+Math.sin(a)*640;
        if(gx<80||gy<80||gx>2160||gy>3568||collides(gx,gy))continue;
        let md=1e9;for(const z of zombies)md=Math.min(md,Math.hypot(z.x-gx,z.y-gy));
        if(md>bs){bs=md;best=[gx,gy];}}
      if(best){const[sx,sy]=tileOf(this.x,this.y),[tx,ty]=tileOf(best[0],best[1]);
        this.path=astar(sx,sy,tx,ty);this.pi=0;}}
    let tx=this.x,ty=this.y;
    if(this.path&&this.path.length){
      while(this.pi<this.path.length-1){const[px,py]=this.path[this.pi];
        if(Math.hypot(px*TILE+32-this.x,py*TILE+32-this.y)<40)this.pi++;else break;}
      const li=Math.min(this.path.length-1,this.pi+3);
      tx=this.path[li][0]*TILE+32;ty=this.path[li][1]*TILE+32;}
    if(nd<200&&nz){tx=this.x+(this.x-nz.x);ty=this.y+(this.y-nz.y);}
    const ang=Math.atan2(ty-this.y,tx-this.x),ox=this.x,oy=this.y;
    move(this,ang,140,dt);
    this.vx=(this.x-ox)/dt;this.vy=(this.y-oy)/dt;
  }
}
function runEpisode(params,scenario,seed){
  const p=clampP(params),rng=mulberry32(seed),dt=1/10,MAX=60;
  const hp=randomFree(rng),human=new Human(hp.x,hp.y);
  const n=scenario===1?1:3,zombies=[];
  for(let i=0;i<n;i++){let zp,tries=0;
    do{zp=randomFree(rng);tries++;}while(Math.hypot(zp.x-hp.x,zp.y-hp.y)<700&&tries<200);
    zombies.push(new Zombie(zp.x,zp.y,i===0&&scenario===2?155:145,i,p));}
  let t=0,caught=false;
  while(t<MAX){human.step(dt,zombies);
    for(const z of zombies)z.step(dt,human,zombies,t);
    t+=dt;
    if(zombies.some(z=>Math.hypot(z.x-human.x,z.y-human.y)<=42)){caught=true;break;}}
  const osc=zombies.reduce((s,z)=>s+z.osc,0),stuck=zombies.reduce((s,z)=>s+z.stuckTime,0);
  const reward=(caught?1000+(MAX-t)*10:0)-stuck*20-osc*5-(caught?0:Math.min(...zombies.map(z=>Math.hypot(z.x-human.x,z.y-human.y))));
  return{scenario,seed,caught,time:+t.toFixed(2),osc,stuck:+stuck.toFixed(2),reward:+reward.toFixed(1)};
}
function evaluate(params,seedsByScenario){
  const per={},all=[];
  for(const sc of[1,2]){const eps=seedsByScenario[sc].map(s=>runEpisode(params,sc,s));all.push(...eps);
    per[sc]={interceptRate:+(eps.filter(e=>e.caught).length/eps.length).toFixed(3),
      meanTime:+(eps.reduce((s,e)=>s+e.time,0)/eps.length).toFixed(2),
      meanStuck:+(eps.reduce((s,e)=>s+e.stuck,0)/eps.length).toFixed(2),
      meanOsc:+(eps.reduce((s,e)=>s+e.osc,0)/eps.length).toFixed(2)};}
  return{per,overall:{interceptRate:+(all.filter(e=>e.caught).length/all.length).toFixed(3),
    meanTime:+(all.reduce((s,e)=>s+e.time,0)/all.length).toFixed(2),
    meanStuck:+(all.reduce((s,e)=>s+e.stuck,0)/all.length).toFixed(2),
    meanOsc:+(all.reduce((s,e)=>s+e.osc,0)/all.length).toFixed(2),
    reward:+(all.reduce((s,e)=>s+e.reward,0)/all.length).toFixed(1)},episodes:all};
}
module.exports={SPEC,defaults,clampP,Zombie,Human,runEpisode,evaluate};
