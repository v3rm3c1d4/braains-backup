// Etapa 5 — Laboratório de transporte de caixa (Braains.io Two Houses clássico)
// Física simplificada e documentada, consistente com valores do JSON 2018:
//  - Humano: corpo 40x40 (aprox. círculo r=20), Speed=140, linearDamping=5,
//    density=3, friction=0.01, restitution=0.01, gravidade 0.
//  - Taco: corpo 12x42 soldado na frente (unitAnchor y=30); aqui modelado como
//    ponta de empurrão a 30px à frente do centro, raio 6. Sem colisão com parede
//    (walls=false no body selected; experiência clássica do usuário).
//  - Caixa/debris: 56x56 (tamanho dos debris do mapa), empurrável, damping alto.
//    bodyType exato dos debris é lacuna do JSON — valor aqui é do laboratório,
//    não alegado como original.
// Integração: dt=1/60, velocidade do agente converge p/ desejada com
// fator 1-exp(-linearDamping*dt). Colisão agente-caixa: resolução de
// penetração + transferência de velocidade ao longo da normal.
'use strict';

function mulberry32(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const ARENA={w:900,h:640};
const HUMAN={r:20,speed:140,linearDamping:5,density:3};
const BOX={half:28,linearDamping:4.5};
const BAT={reach:30,r:6};

function makeScenario(level,seed){
  const rnd=mulberry32(seed*7919+level*104729);
  const walls=[]; // {x,y,w,h} AABB, centro
  let box,dest,agent;
  if(level===1){ // 1 caixa, caminho livre, destino próximo
    box={x:380+rnd()*140,y:260+rnd()*120};
    const ang=rnd()*Math.PI*2,d=190+rnd()*90;
    dest={x:clamp(box.x+Math.cos(ang)*d,80,ARENA.w-80),y:clamp(box.y+Math.sin(ang)*d,80,ARENA.h-80)};
    const aa=rnd()*Math.PI*2;
    agent={x:clamp(box.x+Math.cos(aa)*170,50,ARENA.w-50),y:clamp(box.y+Math.sin(aa)*170,50,ARENA.h-50)};
  }else if(level===2){ // ângulos variados, destino mais longe
    box={x:250+rnd()*400,y:170+rnd()*300};
    const ang=rnd()*Math.PI*2,d=320+rnd()*160;
    dest={x:clamp(box.x+Math.cos(ang)*d,80,ARENA.w-80),y:clamp(box.y+Math.sin(ang)*d,80,ARENA.h-80)};
    const aa=rnd()*Math.PI*2,ad=140+rnd()*160;
    agent={x:clamp(box.x+Math.cos(aa)*ad,50,ARENA.w-50),y:clamp(box.y+Math.sin(aa)*ad,50,ARENA.h-50)};
  }else{ // nível 3: parede com passagem (corredor), caixa de um lado, destino do outro
    const gapY=170+rnd()*300,gapH=150;
    walls.push({x:450,y:(gapY-gapH/2)/2,w:24,h:gapY-gapH/2});
    walls.push({x:450,y:(gapY+gapH/2+ARENA.h)/2,w:24,h:ARENA.h-(gapY+gapH/2)});
    walls.push({x:250+rnd()*80,y:120+rnd()*80,w:90,h:24});
    walls.push({x:600+rnd()*80,y:440+rnd()*80,w:90,h:24});
    box={x:190+rnd()*130,y:220+rnd()*200};
    dest={x:640+rnd()*150,y:clamp(gapY+(rnd()-0.5)*260,90,ARENA.h-90)};
    agent={x:90+rnd()*80,y:clamp(box.y+(rnd()-0.5)*220,60,ARENA.h-60)};
    return {level,seed,walls,gap:{x:450,y:gapY},box,dest,agent};
  }
  return {level,seed,walls,gap:null,box,dest,agent};
}

class Env{
  constructor(scenario){
    this.s=scenario;this.t=0;this.dt=1/60;
    this.agent={x:scenario.agent.x,y:scenario.agent.y,vx:0,vy:0,face:0};
    this.box={x:scenario.box.x,y:scenario.box.y,vx:0,vy:0};
    this.dest=scenario.dest;this.walls=scenario.walls;
    this.collisions=0;this.pathLen=0;this.boxPathLen=0;
    this.initBoxDist=dist(this.box,this.dest);
  }
  // comando: {vx,vy} velocidade desejada (px/s), face = ângulo encarado
  step(cmd){
    const dt=this.dt,a=this.agent,b=this.box;
    const k=1-Math.exp(-HUMAN.linearDamping*dt);
    a.vx+=(cmd.vx-a.vx)*k; a.vy+=(cmd.vy-a.vy)*k;
    a.face=cmd.face;
    const px=a.x,py=a.y;
    a.x+=a.vx*dt; a.y+=a.vy*dt;
    this.pathLen+=Math.hypot(a.x-px,a.y-py);
    // paredes da arena + obstáculos (só corpo do agente; taco atravessa)
    a.x=clamp(a.x,HUMAN.r,ARENA.w-HUMAN.r); a.y=clamp(a.y,HUMAN.r,ARENA.h-HUMAN.r);
    for(const w of this.walls) this.collideCircleAABB(a,HUMAN.r,w,true);
    // caixa: damping + integração
    const bk=Math.exp(-BOX.linearDamping*dt);
    b.vx*=bk;b.vy*=bk;
    const bx=b.x,by=b.y;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    this.boxPathLen+=Math.hypot(b.x-bx,b.y-by);
    b.x=clamp(b.x,BOX.half,ARENA.w-BOX.half); b.y=clamp(b.y,BOX.half,ARENA.h-BOX.half);
    for(const w of this.walls) this.collideBoxAABB(w);
    // empurrão: corpo e ponta do taco
    this.pushContact(a.x,a.y,HUMAN.r,1.0);
    const tip={x:a.x+Math.cos(a.face)*BAT.reach,y:a.y+Math.sin(a.face)*BAT.reach};
    this.pushContact(tip.x,tip.y,BAT.r,0.85);
    this.t+=dt;
  }
  collideCircleAABB(c,r,w,count){
    const nx=clamp(c.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(c.y,w.y-w.h/2,w.y+w.h/2);
    let dx=c.x-nx,dy=c.y-ny;const d2=dx*dx+dy*dy;
    if(d2<r*r){
      if(count&&!w._touch){this.collisions++;w._touch=true;} if(d2>=r*r)w._touch=false;
      if(d2<1e-6){dx=0;dy=-1;}
      const d=Math.sqrt(d2)||1,pen=r-d;
      c.x+=dx/d*pen;c.y+=dy/d*pen;
      const vn=c.vx*dx/d+c.vy*dy/d;
      if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d;}
    }
  }
  collideBoxAABB(w){ if(!((BOX.half+w.w/2)-Math.abs(this.box.x-w.x)>0&&(BOX.half+w.h/2)-Math.abs(this.box.y-w.y)>0))w._btouch=false;
    const b=this.box;
    const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x), oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
    if(ox>0&&oy>0){
      if(!w._btouch){this.collisions++;w._btouch=true;}
      if(ox<oy){b.x+= (b.x<w.x?-ox:ox); if((b.x<w.x&&b.vx>0)||(b.x>=w.x&&b.vx<0))b.vx=0;}
      else{b.y+=(b.y<w.y?-oy:oy); if((b.y<w.y&&b.vy>0)||(b.y>=w.y&&b.vy<0))b.vy=0;}
    }
  }
  pushContact(cx,cy,r,strength){
    const b=this.box,a=this.agent;
    const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
    let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
    if(d<r){
      if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
      const ux=dx/(d||1),uy=dy/(d||1);
      // velocidade do agente ao longo da normal empurra a caixa
      const vn=a.vx*ux+a.vy*uy;
      if(vn>0){
        const target=vn*strength;
        const cur=b.vx*ux+b.vy*uy;
        if(target>cur){b.vx+=(target-cur)*ux;b.vy+=(target-cur)*uy;}
      }
      // agente não atravessa a caixa pelo corpo
      if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}
    }
  }
  boxDist(){return dist(this.box,this.dest);}
  success(){return this.boxDist()<=42;} // centro da caixa dentro do raio do destino
}
module.exports={mulberry32,clamp,dist,ARENA,HUMAN,BOX,BAT,makeScenario,Env};
