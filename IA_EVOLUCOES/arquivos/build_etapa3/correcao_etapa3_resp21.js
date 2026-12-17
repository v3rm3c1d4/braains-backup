// BRAAINS.IO — Correções Etapa 3 autorizadas pela [RESPOSTA DO CHATGPT 21] (backup 4, 2026-12-16 03:15)
// Feedback do João 03:14: zumbis parados vibrando sem rumo; barricada considerada pronta com
// passagem livre; dificuldade de mover móveis com o taco.
// Fatos JSON 2018: zombie Speed=145, corpo 40x40; human Speed=140. Resto = experimental determinístico,
// NÃO é IA histórica (não está no JSON). Build validada NÃO é alterada por este módulo.
'use strict';
const TILE=64,COLS=35,ROWS=57,BODY=40,ZOMBIE_SPEED=145,HUMAN_SPEED=140;
const CELL=16,GCOLS=COLS*TILE/CELL,GROWS=ROWS*TILE/CELL,CLEAR=16; // folga < raio 20: passagem de 64px continua transitável no centro
const cellOf=(x,y)=>[Math.max(0,Math.min(GCOLS-1,Math.floor(x/CELL))),Math.max(0,Math.min(GROWS-1,Math.floor(y/CELL)))];
function distToAABB(px,py,d){const dx=Math.max(d.x-px,0,px-(d.x+d.w)),dy=Math.max(d.y-py,0,py-(d.y+d.h));return Math.hypot(dx,dy);}
// grade de células: parede (tile) ou debris sólido (com folga do corpo) bloqueia
function blockedGrid(world){
  const g=new Uint8Array(GCOLS*GROWS);
  for(let gy=0;gy<GROWS;gy++)for(let gx=0;gx<GCOLS;gx++){
    const px=gx*CELL+CELL/2,py=gy*CELL+CELL/2;
    const tx=Math.floor(px/TILE),ty=Math.floor(py/TILE);
    let b=world.walls[ty*COLS+tx]===1;
    if(!b){ // perto de parede também bloqueia (corpo 40): checa tiles vizinhos
      for(let dy=-1;dy<=1&&!b;dy++)for(let dx=-1;dx<=1;dx++){
        const nx=tx+dx,ny=ty+dy;
        if(nx<0||ny<0||nx>=COLS||ny>=ROWS||world.walls[ny*COLS+nx]!==1)continue;
        if(distToAABB(px,py,{x:nx*TILE,y:ny*TILE,w:TILE,h:TILE})<CLEAR)b=true;
      }
    }
    if(!b)for(const d of world.debris){if(distToAABB(px,py,d)<CLEAR){b=true;break;}}
    g[gy*GCOLS+gx]=b?1:0;
  }
  return g;
}
// cache: grade só recalcula se algum debris se moveu >=8px (viável no celular c/ vários zumbis)
function getGrid(world){
  const sig=world.debris.map(d=>Math.round(d.x/8)+','+Math.round(d.y/8)).join(';');
  if(world._gridSig!==sig){world._grid=blockedGrid(world);world._gridSig=sig;}
  return world._grid;
}
const free=(g,x,y)=>x>=0&&y>=0&&x<GCOLS&&y<GROWS&&g[y*GCOLS+x]===0;
function nearestFree(g,sx,sy){
  if(free(g,sx,sy))return[sx,sy];
  for(let r=1;r<40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
    if(free(g,sx+dx,sy+dy))return[sx+dx,sy+dy];
  return null;
}
// A* 8 direções sem cortar canto; devolve caminho em células ou null
function astar(g,sx,sy,gx,gy){
  const s=nearestFree(g,sx,sy),t=nearestFree(g,gx,gy);if(!s||!t)return null;
  const key=(x,y)=>y*GCOLS+x,open=[[0,s[0],s[1]]],came=new Map(),gs=new Map([[key(s[0],s[1]),0]]);
  const h=(x,y)=>Math.hypot(x-t[0],y-t[1]);
  while(open.length){
    let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;
    const[,x,y]=open.splice(bi,1)[0];
    if(x===t[0]&&y===t[1]){const p=[[x,y]];let k=key(x,y);while(came.has(k)){const[px,py]=came.get(k);p.unshift([px,py]);k=key(px,py);}return p;}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const nx=x+dx,ny=y+dy;if(!free(g,nx,ny))continue;
      if(dx&&dy&&(!free(g,x+dx,y)||!free(g,x,y+dy)))continue;
      const ng=gs.get(key(x,y))+Math.hypot(dx,dy);
      if(ng<(gs.get(key(nx,ny))??Infinity)){gs.set(key(nx,ny),ng);came.set(key(nx,ny),[x,y]);open.push([ng+h(nx,ny),nx,ny]);}
    }
  }
  return null;
}
// célula livre alcançável mais perto do alvo (cerco: chegar o mais perto possível, sem ficar parado longe)
function closestReachable(g,sx,sy,gx,gy){
  const s=nearestFree(g,sx,sy);if(!s)return null;
  const seen=new Uint8Array(GCOLS*GROWS),q=[s];seen[s[1]*GCOLS+s[0]]=1;
  const came=new Map();let best=s,bestD=Infinity;
  while(q.length){const[x,y]=q.shift();const d=Math.hypot(x-gx,y-gy);if(d<bestD){bestD=d;best=[x,y];}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
      if(free(g,nx,ny)&&!seen[ny*GCOLS+nx]){seen[ny*GCOLS+nx]=1;came.set(ny*GCOLS+nx,[x,y]);q.push([nx,ny]);}}}
  const p=[best];let k=best[1]*GCOLS+best[0];
  while(came.has(k)){const[px,py]=came.get(k);p.unshift([px,py]);k=py*GCOLS+px;}
  return{path:p,distCells:bestD};
}
// Barricada funcional: só é COMPLETA se flood/A* fora->dentro não passa (debris sólido).
// Se passa mas debris ocupa a abertura, é PARCIAL; objetos "perto" com passagem livre NÃO protegem.
function barricadeStatus(world,outside,inside,openingTiles=[]){
  const g=getGrid(world);
  const[sx,sy]=cellOf(outside.x,outside.y),[gx,gy]=cellOf(inside.x,inside.y);
  const path=astar(g,sx,sy,gx,gy);
  let openingBlocked=0;
  for(const[tx,ty]of openingTiles){
    let cells=0,blocked=0;
    for(let cy=ty*TILE/CELL;cy<(ty+1)*TILE/CELL;cy++)for(let cx=tx*TILE/CELL;cx<(tx+1)*TILE/CELL;cx++){cells++;if(!free(g,cx,cy))blocked++;}
    if(cells&&blocked/cells>0.5)openingBlocked++;
  }
  if(!path)return{status:'completa',functional:true,pathCells:0,openingBlocked,
    reason:'sem passagem livre fora->dentro com debris sólido (flood/A*)'};
  if(openingBlocked>0)return{status:'parcial',functional:false,pathCells:path.length,openingBlocked,
    reason:'debris na abertura mas ainda existe passagem livre; continuar reposicionando'};
  return{status:'livre',functional:false,pathCells:path.length,openingBlocked:0,
    reason:'passagem totalmente livre; objetos próximos não contam como proteção'};
}
// Alinhamento de empurrão: ficar atrás do debris, alinhado ao eixo alvo; corrigir lateral antes de empurrar.
function pushPlan(npc,debris,goal){
  const cx=debris.x+debris.w/2,cy=debris.y+debris.h/2;
  let dx=goal.x-cx,dy=goal.y-cy;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
  // eixo dominante (empurrão cardinal, como validado); traseira = centro - dir*(meio debris+meio corpo)
  const horiz=Math.abs(dx)>=Math.abs(dy);
  const dir=horiz?{x:Math.sign(dx)||1,y:0}:{x:0,y:Math.sign(dy)||1};
  const rear={x:cx-dir.x*(debris.w/2+BODY/2+2),y:cy-dir.y*(debris.h/2+BODY/2+2)};
  const lateral=horiz?Math.abs(npc.y-cy):Math.abs(npc.x-cx);
  const behind=horiz?(npc.x-cx)*dir.x<0:(npc.y-cy)*dir.y<0;
  const angleErr=Math.atan2(Math.abs(horiz?npc.y-cy:npc.x-cx),Math.abs(horiz?npc.x-cx:npc.y-cy));
  return{dir,rear,lateral,behind,angleErr,
    action:(!behind||lateral>10)?'alinhar_atras':'empurrar',
    reason:!behind?'não está atrás do debris':lateral>10?`desalinhado lateral ${lateral.toFixed(0)}px; corrigir antes de empurrar`:'alinhado atrás; empurrar no eixo'};
}
class ZombieNPC{
  constructor(id,x,y){this.id=id;this.x=x;this.y=y;this.vx=0;this.vy=0;this.state='ocioso';
    this.targetId=null;this.path=null;this.wp=0;this.replanIn=0;this.dwell=0;this.flips=0;this._pvx=0;this._pvy=0;this.log=[];}
  // histerese: só troca de alvo se outro estiver >=96px mais perto E dwell>=1.5s (anti-vibração de alvo)
  pickTarget(humans,dt){
    this.dwell+=dt;
    const sorted=[...humans].map(h=>({h,d:Math.hypot(h.x-this.x,h.y-this.y)})).sort((a,b)=>a.d-b.d);
    if(!sorted.length)return null;
    const cur=sorted.find(s=>s.h.id===this.targetId);
    if(!cur){this.targetId=sorted[0].h.id;this.dwell=0;this.path=null;return sorted[0].h;}
    if(sorted[0].h.id!==this.targetId&&cur.d-sorted[0].d>=96&&this.dwell>=1.5){
      this.log.push(`trocou alvo ${this.targetId}->${sorted[0].h.id} (96px+ mais perto, dwell ok)`);
      this.targetId=sorted[0].h.id;this.dwell=0;this.path=null;return sorted[0].h;
    }
    return cur.h;
  }
  step(world,humans,dt){
    const target=this.pickTarget(humans,dt);
    if(!target){this.state='sem_alvo';this.vx=this.vy=0;return;}
    this.replanIn-=dt;
    const distT=Math.hypot(target.x-this.x,target.y-this.y);
    if(distT<=BODY){this.state='alcancou_alvo';this.vx=this.vy=0;return;}
    if(!this.path||this.replanIn<=0){
      const g=getGrid(world);
      const[sx,sy]=cellOf(this.x,this.y),[gx,gy]=cellOf(target.x,target.y);
      const p=astar(g,sx,sy,gx,gy);
      if(p){this.path=p;this.state='perseguindo';}
      else{const c=closestReachable(g,sx,sy,gx,gy);this.path=c?c.path:null;this.state='cerco';
        this.log.push('sem rota livre (barricada?): cerco no ponto alcançável mais perto, replaneja periódico');}
      this.wp=1;this.replanIn=0.6; // replanejamento contínuo, sem trocar de direção a cada frame
    }
    if(!this.path||this.path.length<2){this.vx=this.vy=0;return;}
    // waypoint à frente (suaviza, evita zig-zag célula a célula)
    let idx=Math.min(this.wp+3,this.path.length-1);
    let tx=this.path[idx][0]*CELL+CELL/2,ty=this.path[idx][1]*CELL+CELL/2;
    if(idx===this.path.length-1&&this.state==='perseguindo'){tx=target.x;ty=target.y;}
    const dx=tx-this.x,dy=ty-this.y,m=Math.hypot(dx,dy);
    if(m<10){this.wp=Math.min(this.wp+1,this.path.length-1);}
    else{
      const dvx=dx/m*ZOMBIE_SPEED,dvy=dy/m*ZOMBIE_SPEED;
      // suavização de velocidade (anti-vibração): não inverte instantaneamente
      const a=Math.min(1,dt*6);this.vx+=(dvx-this.vx)*a;this.vy+=(dvy-this.vy)*a;
      const sp=Math.hypot(this.vx,this.vy);if(sp>ZOMBIE_SPEED){this.vx*=ZOMBIE_SPEED/sp;this.vy*=ZOMBIE_SPEED/sp;}
      this.x+=this.vx*dt;this.y+=this.vy*dt;
      if(Math.sign(this.vx)!==Math.sign(this._pvx)&&Math.abs(this.vx)>20&&Math.abs(this._pvx)>20)this.flips++;
      if(Math.sign(this.vy)!==Math.sign(this._pvy)&&Math.abs(this.vy)>20&&Math.abs(this._pvy)>20)this.flips++;
      this._pvx=this.vx;this._pvy=this.vy;
    }
    this.debug={state:this.state,target:this.targetId,dist:Math.round(distT),
      pathCells:this.path.length,flips:this.flips,speed:Math.round(Math.hypot(this.vx,this.vy))};
  }
}
module.exports={TILE,COLS,ROWS,BODY,ZOMBIE_SPEED,HUMAN_SPEED,CELL,blockedGrid,getGrid,astar,closestReachable,barricadeStatus,pushPlan,ZombieNPC,cellOf};
