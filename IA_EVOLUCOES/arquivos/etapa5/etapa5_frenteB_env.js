// Frente B níveis 4-5: múltiplas caixas sequenciais e buscar em outro cômodo.
// Reusa física/valores do env base (humano 40x40 Speed140, caixa 56, taco sem parede).
'use strict';
const {mulberry32,clamp,dist,ARENA,HUMAN,BOX,BAT}=require('./etapa5_box_transport_env.js');

function makeScenarioB(level,seed){
  const rnd=mulberry32(seed*104729+level*7919);
  const walls=[];let boxes,dest,agent,gap=null;
  if(level===4){ // 2-3 caixas, destino comum, obstáculos leves
    const n=2+Math.floor(rnd()*2);
    dest={x:680+rnd()*140,y:140+rnd()*360};
    boxes=[];for(let i=0;i<n;i++)boxes.push({x:140+rnd()*300,y:110+i*180+rnd()*90});
    walls.push({x:480+rnd()*60,y:120+rnd()*60,w:24,h:180});
    walls.push({x:480+rnd()*60,y:460+rnd()*60,w:24,h:180});
    agent={x:90+rnd()*60,y:300+rnd()*80};
  }else{ // nível 5: abrigo à direita, caixas no cômodo da esquerda, parede c/ passagem
    const gapY=180+rnd()*280,gapH=150;gap={x:450,y:gapY};
    walls.push({x:450,y:(gapY-gapH/2)/2,w:24,h:gapY-gapH/2});
    walls.push({x:450,y:(gapY+gapH/2+ARENA.h)/2,w:24,h:ARENA.h-(gapY+gapH/2)});
    walls.push({x:220,y:110+rnd()*60,w:140,h:24});
    dest={x:700+rnd()*110,y:clamp(gapY+(rnd()-0.5)*200,110,ARENA.h-110)};
    const n=2+Math.floor(rnd()*2);boxes=[];
    for(let i=0;i<n;i++)boxes.push({x:120+rnd()*220,y:110+i*190+rnd()*80});
    agent={x:dest.x-60,y:dest.y+(rnd()-0.5)*120};
  }
  return {level,seed,walls,gap,boxes,dest,agent};
}

class EnvB{
  constructor(s){this.s=s;this.t=0;this.dt=1/60;
    this.agent={x:s.agent.x,y:s.agent.y,vx:0,vy:0,face:0};
    this.boxes=s.boxes.map(b=>({x:b.x,y:b.y,vx:0,vy:0,done:false}));
    this.dest=s.dest;this.walls=s.walls;this.collisions=0;this.pathLen=0;
    this.current=0;this.initDist=this.boxes.reduce((a,b)=>a+dist(b,this.dest),0);}
  get box(){return this.boxes[this.current];} // compat agente v3
  delivered(){return this.boxes.filter(b=>b.done).length;}
  success(){return this.boxes.every(b=>b.done);}
  step(cmd){const dt=this.dt,a=this.agent;
    const k=1-Math.exp(-HUMAN.linearDamping*dt);
    a.vx+=(cmd.vx-a.vx)*k;a.vy+=(cmd.vy-a.vy)*k;a.face=cmd.face;
    const px=a.x,py=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;
    this.pathLen+=Math.hypot(a.x-px,a.y-py);
    a.x=clamp(a.x,HUMAN.r,ARENA.w-HUMAN.r);a.y=clamp(a.y,HUMAN.r,ARENA.h-HUMAN.r);
    for(const w of this.walls)this.collideCircle(a,HUMAN.r,w);
    for(const b of this.boxes){
      const bk=Math.exp(-BOX.linearDamping*dt);b.vx*=bk;b.vy*=bk;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      b.x=clamp(b.x,BOX.half,ARENA.w-BOX.half);b.y=clamp(b.y,BOX.half,ARENA.h-BOX.half);
      for(const w of this.walls)this.collideBox(b,w);
      this.push(a.x,a.y,HUMAN.r,1.0,b);
      const tip={x:a.x+Math.cos(a.face)*BAT.reach,y:a.y+Math.sin(a.face)*BAT.reach};
      this.push(tip.x,tip.y,BAT.r,0.85,b);
      if(!b.done&&dist(b,this.dest)<=52)b.done=true;
    }
    // caixa-caixa simples
    for(let i=0;i<this.boxes.length;i++)for(let j=i+1;j<this.boxes.length;j++){
      const A=this.boxes[i],B=this.boxes[j];
      const ox=56-Math.abs(A.x-B.x),oy=56-Math.abs(A.y-B.y);
      if(ox>0&&oy>0){if(ox<oy){const s=A.x<B.x?-1:1;A.x+=s*ox/2;B.x-=s*ox/2;}else{const s=A.y<B.y?-1:1;A.y+=s*oy/2;B.y-=s*oy/2;}}
    }
    // próxima caixa não entregue (mais próxima do agente)
    if(this.box&&this.box.done){
      let best=-1,bd=1e9;this.boxes.forEach((b,i)=>{if(!b.done){const d=dist(a,b);if(d<bd){bd=d;best=i;}}});
      if(best>=0)this.current=best;
    }
    this.t+=dt;}
  collideCircle(c,r,w){const nx=clamp(c.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(c.y,w.y-w.h/2,w.y+w.h/2);
    let dx=c.x-nx,dy=c.y-ny;const d2=dx*dx+dy*dy;
    if(d2<r*r){if(d2<1e-6){dx=0;dy=-1;}const d=Math.sqrt(d2)||1;
      c.x+=dx/d*(r-d);c.y+=dy/d*(r-d);
      const vn=c.vx*dx/d+c.vy*dy/d;if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d;this.collisions++;}}}
  collideBox(b,w){const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x),oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
    if(ox>0&&oy>0){this.collisions++;
      if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}}
  push(cx,cy,r,strength,b){const a=this.agent;
    const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
    let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
    if(d<r){if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
      const ux=dx/(d||1),uy=dy/(d||1),vn=a.vx*ux+a.vy*uy;
      if(vn>0){const t=vn*strength,cur=b.vx*ux+b.vy*uy;
        if(t>cur){b.vx+=(t-cur)*ux;b.vy+=(t-cur)*uy;}}
      if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}
  boxDist(){return this.box?dist(this.box,this.dest):0;}
}
module.exports={makeScenarioB,EnvB};
