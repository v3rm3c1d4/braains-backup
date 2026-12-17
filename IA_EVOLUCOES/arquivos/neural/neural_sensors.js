// Sensores da rede (27 entradas), todos normalizados ~[-1,1]:
//  0-7   raios em 8 direcoes RELATIVAS ao face (0=frente), sem coordenadas absolutas (dist. ate parede/obstaculo/caixa, /400, teto 1)
//  8-10  vetor agente->caixa (/600) + distancia (/700)
// 11-13  vetor caixa->destino (/600) + distancia (/700)
// 14-15  vetor agente->destino (/600)
// 16-18  vetor agente->passagem (gap nivel 3, /600) + flag temGap (mesma info que o
//        controlador parametrizado usa; sem gap = 0,0,0)
// 19-20  velocidade agente (/140)   21-22 velocidade caixa (/140)
// 23-24  sin/cos do angulo agente->caixa relativo ao face
// 25-26  sin/cos do angulo de empurrao desejado (caixa->destino) relativo ao face
'use strict';
const {ARENA,BOX,clamp}=require('../etapa5/etapa5_box_transport_env.js');
const RAY_MAX=400;
// distancia do raio (ox,oy,dx,dy) ate AABB centrada; Infinity se nao acerta
function rayAABB(ox,oy,dx,dy,cx,cy,hw,hh){
  let tmin=0,tmax=Infinity;
  if(Math.abs(dx)<1e-9){if(ox<cx-hw||ox>cx+hw)return Infinity;}
  else{let t1=(cx-hw-ox)/dx,t2=(cx+hw-ox)/dx;if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return Infinity;}
  if(Math.abs(dy)<1e-9){if(oy<cy-hh||oy>cy+hh)return Infinity;}
  else{let t1=(cy-hh-oy)/dy,t2=(cy+hh-oy)/dy;if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return Infinity;}
  return tmin;
}
function sense(env,out){
  const a=env.agent,b=env.box,d=env.dest;
  for(let i=0;i<8;i++){
    const ang=a.face+i*Math.PI/4,dx=Math.cos(ang),dy=Math.sin(ang);
    // bordas da arena
    let t=Infinity;
    if(dx>1e-9)t=Math.min(t,(ARENA.w-a.x)/dx);else if(dx<-1e-9)t=Math.min(t,-a.x/dx);
    if(dy>1e-9)t=Math.min(t,(ARENA.h-a.y)/dy);else if(dy<-1e-9)t=Math.min(t,-a.y/dy);
    for(const w of env.walls)t=Math.min(t,rayAABB(a.x,a.y,dx,dy,w.x,w.y,w.w/2,w.h/2));
    t=Math.min(t,rayAABB(a.x,a.y,dx,dy,b.x,b.y,BOX.half,BOX.half));
    out[i]=clamp(t/RAY_MAX,0,1);
  }
  const bcx=b.x-a.x,bcy=b.y-a.y,bd=Math.hypot(bcx,bcy)||1;
  out[8]=clamp(bcx/600,-1,1);out[9]=clamp(bcy/600,-1,1);out[10]=clamp(bd/700,0,1);
  const dcx=d.x-b.x,dcy=d.y-b.y,dd=Math.hypot(dcx,dcy)||1;
  out[11]=clamp(dcx/600,-1,1);out[12]=clamp(dcy/600,-1,1);out[13]=clamp(dd/700,0,1);
  out[14]=clamp((d.x-a.x)/600,-1,1);out[15]=clamp((d.y-a.y)/600,-1,1);
  if(env.s.gap){out[16]=clamp((env.s.gap.x-a.x)/600,-1,1);out[17]=clamp((env.s.gap.y-a.y)/600,-1,1);out[18]=1;}
  else{out[16]=0;out[17]=0;out[18]=0;}
  out[19]=clamp(a.vx/140,-1,1);out[20]=clamp(a.vy/140,-1,1);
  out[21]=clamp(b.vx/140,-1,1);out[22]=clamp(b.vy/140,-1,1);
  const relBox=Math.atan2(bcy,bcx)-a.face;
  out[23]=Math.sin(relBox);out[24]=Math.cos(relBox);
  const relPush=Math.atan2(dcy,dcx)-a.face;
  out[25]=Math.sin(relPush);out[26]=Math.cos(relPush);
  return out;
}
module.exports={sense,rayAABB,RAY_MAX};
