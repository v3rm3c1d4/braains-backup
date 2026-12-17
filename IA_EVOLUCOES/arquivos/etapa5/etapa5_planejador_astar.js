// Etapa 6 (Resp25): planejador deterministico A* de transporte da caixa.
// Grade 16px. Estado = celula do centro da caixa. Acao = empurrar p/ celula
// vizinha (4 direcoes); exige: (a) caixa 56x56 cabe na celula destino sem
// sobrepor obstaculo (inflacao 28px); (b) celula atras da caixa (posicao do
// jogador p/ empurrar) livre p/ corpo r=20 (inflacao 20px). Custo = distancia
// + penalidade de troca de direcao (reposicionar custa tempo). Caminho ->
// waypoints por segmento colinear; controlador v2 (params intactos) executa
// cada segmento com alvo=waypoint. Replaneja se: timeout de segmento 14s,
// desvio da caixa >96px do caminho, ou caixa sem progresso 6s no segmento.
// Limitacao documentada: nao planeja caminho do jogador ate a posicao de
// empurrao (v2 align/orbit cuida); obstaculos conhecidos do laboratorio.
'use strict';
const {Agent}=require('./etapa5_box_transport_agent.js');
const {dist,clamp}=require('./etapa5_box_transport_env.js');
// CELL 16px (Resp25) com centros em multiplos de 16: centro da porta (1760) e celula exata;
// sem offset, centros a 8px do centro da porta nao cabem caixa56 em porta64 (inflacao28)
const CELL=16, BOX_HALF=28, PLAYER_R=20, TURN_COST=48;

function buildGrid(obstacles,bounds){
  const gw=Math.ceil(bounds.w/CELL), gh=Math.ceil(bounds.h/CELL);
  const boxFree=new Uint8Array(gw*gh).fill(1), playerFree=new Uint8Array(gw*gh).fill(1);
  const mark=(free,infl)=>{
    for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
      const cx=gx*CELL+CELL, cy=gy*CELL+CELL;
      if(cx<infl||cy<infl||cx>bounds.w-infl||cy>bounds.h-infl)free[gy*gw+gx]=0;
    }
    for(const o of obstacles){
      const x0=Math.max(0,Math.floor((o.x-infl-o.w/2)/CELL)), x1=Math.min(gw-1,Math.floor((o.x+infl+o.w/2)/CELL));
      const y0=Math.max(0,Math.floor((o.y-infl-o.h/2)/CELL)), y1=Math.min(gh-1,Math.floor((o.y+infl+o.h/2)/CELL));
      for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
        const cx=gx*CELL+CELL, cy=gy*CELL+CELL;
        if(Math.abs(cx-o.x)<infl+o.w/2&&Math.abs(cy-o.y)<infl+o.h/2)free[gy*gw+gx]=0;
      }
    }
  };
  mark(boxFree,BOX_HALF); mark(playerFree,PLAYER_R);
  return {gw,gh,boxFree,playerFree,bounds};
}
function nearestFree(grid,free,p){
  let best=null,bd=1e18;
  const gx0=clamp(Math.floor(p.x/CELL),0,grid.gw-1), gy0=clamp(Math.floor(p.y/CELL),0,grid.gh-1);
  for(let r=0;r<Math.max(grid.gw,grid.gh);r++){
    for(let gy=Math.max(0,gy0-r);gy<=Math.min(grid.gh-1,gy0+r);gy++)
    for(let gx=Math.max(0,gx0-r);gx<=Math.min(grid.gw-1,gx0+r);gx++){
      if(!free[gy*grid.gw+gx])continue;
      const c={x:gx*CELL+CELL,y:gy*CELL+CELL},d=dist(c,p);
      if(d<bd){bd=d;best={gx,gy,...c};}
    }
    if(best&&bd<=r*CELL)break;
  }
  return best;
}
// A* com estado (celula, direcao de chegada 0..3, 4=inicio)
function planPath(grid,start,goal){
  const {gw,gh,boxFree,playerFree}=grid;
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
  const s=nearestFree(grid,boxFree,start), g=nearestFree(grid,boxFree,goal);
  if(!s||!g)return null;
  const key=(x,y,d)=>(y*gw+x)*5+d;
  const open=[{x:s.gx,y:s.gy,d:4,g:0,f:0,parent:null}];
  const heapPush=n=>{open.push(n);let i=open.length-1;while(i>0){const par=(i-1)>>1;
    if(open[par].f<=open[i].f)break;[open[par],open[i]]=[open[i],open[par]];i=par;}};
  const heapPop=()=>{const top=open[0],last=open.pop();
    if(open.length){open[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;
      if(l<open.length&&open[l].f<open[m].f)m=l;
      if(r<open.length&&open[r].f<open[m].f)m=r;
      if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m;}}
    return top;};
  const best=new Map([[key(s.gx,s.gy,4),0]]);
  const h=(x,y)=>(Math.abs(x-g.gx)+Math.abs(y-g.gy))*CELL;
  let found=null,expansions=0;
  while(open.length){
    const cur=heapPop();expansions++;
    if(cur.x===g.gx&&cur.y===g.gy){found=cur;break;}
    if(cur.g>(best.get(key(cur.x,cur.y,cur.d))??Infinity))continue;
    for(let d=0;d<4;d++){
      const [dx,dy]=DIRS[d], nx=cur.x+dx, ny=cur.y+dy;
      if(nx<0||ny<0||nx>=gw||ny>=gh||!boxFree[ny*gw+nx])continue;
      // jogador atras da caixa: celula central ou deslocada +-1 perpendicular
      // (posicionamento real nao exige centro exato da celula)
      let standOk=false;
      for(const off of [0,-1,1]){
        const px=cur.x-dx+(dy!==0?off:0), py=cur.y-dy+(dx!==0?off:0);
        if(px>=0&&py>=0&&px<gw&&py<gh&&playerFree[py*gw+px]){standOk=true;break;}
      }
      if(!standOk)continue;
      const ng=cur.g+CELL+(cur.d!==4&&cur.d!==d?TURN_COST:0);
      const k=key(nx,ny,d);
      if(ng<(best.get(k)??Infinity)){best.set(k,ng);
        heapPush({x:nx,y:ny,d,g:ng,f:ng+h(nx,ny),parent:cur});}
    }
  }
  if(!found)return null;
  const cells=[];for(let n=found;n;n=n.parent)cells.push({gx:n.gx??n.x,gy:n.gy??n.y,
    x:n.x*CELL+CELL,y:n.y*CELL+CELL,d:n.d});
  cells.reverse();
  // waypoints: fim de cada segmento colinear; ultimo = destino exato
  const waypoints=[];
  for(let i=1;i<cells.length;i++){
    if(i===cells.length-1||cells[i+1].d!==cells[i].d)
      waypoints.push({x:cells[i].x,y:cells[i].y});
  }
  if(waypoints.length)waypoints[waypoints.length-1]={x:goal.x,y:goal.y};
  else waypoints.push({x:goal.x,y:goal.y});
  return {cells,waypoints,cost:found.g,expansions,startCell:s,goalCell:g};
}
class PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    this.inner=new Agent(params);
    const sig=bounds.w+'x'+bounds.h+':'+obstacles.length+':'+(obstacles[0]?obstacles[0].x+','+obstacles[0].y:'');
    if(PlannerAgent._cache&&PlannerAgent._cache.sig===sig&&obstacles.length>100)this.grid=PlannerAgent._cache.grid;
    else{this.grid=buildGrid(obstacles,bounds);
      if(obstacles.length>100)PlannerAgent._cache={sig,grid:this.grid};}
    this.dest=dest;this.waypoints=null;this.wpIndex=0;this.replans=0;
    this.segTime=0;this.lastProgressBox=null;this.noProgress=0;this.planFailures=0;
    this.pathCells=null;
  }
  get stuckEvents(){return this.inner.stuckEvents;}
  get repositions(){return this.inner.repositions;}
  plan(box){
    const p=planPath(this.grid,box,this.dest);
    if(!p){this.planFailures++;this.waypoints=[this.dest];this.pathCells=null;}
    else{this.waypoints=p.waypoints;this.pathCells=p.cells;this.lastPlan=p;}
    this.wpIndex=0;this.segTime=0;this.noProgress=0;this.lastProgressBox={...box};
  }
  act(env){
    if(!this.waypoints)this.plan(env.box);
    this.segTime+=env.dt;
    if(this.lastProgressBox&&dist(env.box,this.lastProgressBox)>24){
      this.lastProgressBox={...env.box};this.noProgress=0;
    }else this.noProgress+=env.dt;
    if((this.segTime>20||this.noProgress>6)&&dist(env.box,this.dest)>42){
      this.replans++;this.plan(env.box);
      if(this.replans>40)this.waypoints=[this.dest];
    }
    // pure-pursuit: alvo = ponto do caminho 160px a frente da projecao da caixa;
    // perto do fim, alvo = destino exato. Evita parar/desacelerar em cada segmento.
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1&&dist(env.box,this.dest)>120){
      let bestI=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){
        const d=dist(env.box,this.pathCells[i]);if(d<bd){bd=d;bestI=i;}
      }
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bestI;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}
      }
    }
    env.dest={x:target.x,y:target.y};
    env.s={gap:null};
    return this.inner.act(env);
  }
}
module.exports={CELL,buildGrid,nearestFree,planPath,PlannerAgent};
