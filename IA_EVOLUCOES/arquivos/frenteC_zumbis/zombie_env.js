// Frente C — laboratório de perseguição zumbi no mapa Two Houses real (JSON 2018).
// Fatos: zombie Speed 145, king 155, human 140, corpo 40x40, mapa 35x57 tile 64, walls 315, debris 53.
// Simplificação documentada: círculo r=20 vs tiles/debris AABB (não Box2D); debris estático aqui.
'use strict';
const MAP=require('./mapa_two_houses.json');
const {cols:COLS,rows:ROWS,tile:TILE,walls:WALLS,debris:DEBRIS}=MAP;
const W=COLS*TILE,H=ROWS*TILE,R=20;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const BUCKETS=new Map();
for(const d of DEBRIS){const k=Math.floor((d.x+d.w/2)/256)*64+Math.floor((d.y+d.h/2)/256);
  if(!BUCKETS.has(k))BUCKETS.set(k,[]);BUCKETS.get(k).push(d);}
const solidTile=(tx,ty)=>tx<0||ty<0||tx>=COLS||ty>=ROWS||WALLS[ty*COLS+tx]===1;
function collides(x,y){
  const x0=Math.floor((x-R)/TILE),x1=Math.floor((x+R)/TILE),y0=Math.floor((y-R)/TILE),y1=Math.floor((y+R)/TILE);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(!solidTile(tx,ty))continue;
    const cx=Math.max(tx*TILE,Math.min(x,tx*TILE+TILE)),cy=Math.max(ty*TILE,Math.min(y,ty*TILE+TILE));
    if((x-cx)**2+(y-cy)**2<R*R)return true;}
  const bx=Math.floor(x/256),by=Math.floor(y/256);
  for(let j=by-1;j<=by+1;j++)for(let i=bx-1;i<=bx+1;i++){const arr=BUCKETS.get(i*64+j);if(!arr)continue;
    for(const d of arr){const cx=Math.max(d.x,Math.min(x,d.x+d.w)),cy=Math.max(d.y,Math.min(y,d.y+d.h));
    if((x-cx)**2+(y-cy)**2<R*R)return true;}}
  return false;
}
// grade de navegação por tile: livre se centro não colide
const NAV=new Uint8Array(COLS*ROWS);
for(let ty=0;ty<ROWS;ty++)for(let tx=0;tx<COLS;tx++)
  NAV[ty*COLS+tx]=collides(tx*TILE+32,ty*TILE+32)?1:0;
const freeT=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS&&NAV[y*COLS+x]===0;
function nearestFree(sx,sy){if(freeT(sx,sy))return[sx,sy];
  for(let r=1;r<20;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(freeT(sx+dx,sy+dy))return[sx+dx,sy+dy];
  return null;}
// A* otimizado (typed arrays) — semântica idêntica à v1: mesma ordem de vizinhos,
// mesmo heap (comparação só por f, mesmos swaps), mesmo h e critério ng<gs.
// Equivalência verificada episódio a episódio contra zombie_env_v1_backup.js.
const _gs=new Float64Array(COLS*ROWS),_came=new Int32Array(COLS*ROWS),
      _stamp=new Int32Array(COLS*ROWS);let _gen=0;
const _hf=[],_hx=[],_hy=[];
const DIRS=[1,0,-1,0,0,1,0,-1,1,1,1,-1,-1,1,-1,-1];
function astar(sx,sy,gx,gy){
  const s=nearestFree(sx,sy),t=nearestFree(gx,gy);if(!s||!t)return null;
  _gen++;const tx=t[0],ty=t[1];
  _hf.length=0;_hx.length=0;_hy.length=0;
  _hf.push(0);_hx.push(s[0]);_hy.push(s[1]);
  const sk=s[1]*COLS+s[0];_gs[sk]=0;_stamp[sk]=_gen;_came[sk]=-1;
  while(_hf.length){
    const x=_hx[0],y=_hy[0],lf=_hf.pop(),lx=_hx.pop(),ly=_hy.pop();
    if(_hf.length){_hf[0]=lf;_hx[0]=lx;_hy[0]=ly;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;
      if(l<_hf.length&&_hf[l]<_hf[m])m=l;if(r<_hf.length&&_hf[r]<_hf[m])m=r;if(m===i)break;
      let tmp=_hf[m];_hf[m]=_hf[i];_hf[i]=tmp;tmp=_hx[m];_hx[m]=_hx[i];_hx[i]=tmp;
      tmp=_hy[m];_hy[m]=_hy[i];_hy[i]=tmp;i=m;}}
    if(x===tx&&y===ty){const p=[];let k=y*COLS+x;
      while(k!==-1){p.unshift([k%COLS,Math.floor(k/COLS)]);k=_came[k];}return p;}
    const gxy=_gs[y*COLS+x];
    for(let d=0;d<16;d+=2){const dx=DIRS[d],dy=DIRS[d+1],nx=x+dx,ny=y+dy;
      if(!freeT(nx,ny))continue;
      if(dx&&dy&&(!freeT(x+dx,y)||!freeT(x,y+dy)))continue;
      const ng=gxy+Math.hypot(dx,dy),nk=ny*COLS+nx;
      if(_stamp[nk]!==_gen||ng<_gs[nk]){_stamp[nk]=_gen;_gs[nk]=ng;_came[nk]=y*COLS+x;
        _hf.push(ng+Math.hypot(nx-tx,ny-ty));_hx.push(nx);_hy.push(ny);
        let i=_hf.length-1;while(i>0){const p=(i-1)>>1;if(_hf[p]<=_hf[i])break;
          let tmp=_hf[p];_hf[p]=_hf[i];_hf[i]=tmp;tmp=_hx[p];_hx[p]=_hx[i];_hx[i]=tmp;
          tmp=_hy[p];_hy[p]=_hy[i];_hy[i]=tmp;i=p;}}}}
  return null;
}
const tileOf=(x,y)=>[Math.floor(x/TILE),Math.floor(y/TILE)];
function los(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/16);
  for(let i=1;i<n;i++){const t=i/n;if(collides(x1+(x2-x1)*t,y1+(y2-y1)*t))return false;}return true;}
function move(e,ang,speed,dt){
  const vx=Math.cos(ang)*speed*dt,vy=Math.sin(ang)*speed*dt;
  if(!collides(e.x+vx,e.y))e.x+=vx;
  if(!collides(e.x,e.y+vy))e.y+=vy;
  e.x=Math.max(R,Math.min(W-R,e.x));e.y=Math.max(R,Math.min(H-R,e.y));
}
function randomFree(rng){for(let i=0;i<500;i++){const x=100+rng()*(W-200),y=100+rng()*(H-200);
  if(!collides(x,y))return{x,y};}return{x:1022,y:2036};}
module.exports={MAP,COLS,ROWS,TILE,W,H,R,NAV,collides,astar,tileOf,los,move,mulberry32,randomFree,nearestFree,freeT};
