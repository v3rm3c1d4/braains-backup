// Etapa 7 (Resp27): A* do jogador ate posicao de empurrao + recuperacao
// de caixa encostada, sobre o planejador Etapa6 congelado (subclasse, sem
// alterar etapa5_planejador_astar.js nem params v2/fisica).
// Maquina: NAVEGAR (A* jogador, grade16 playerFree + caixa como obstaculo)
// -> EMPURRAR (PlannerAgent.act pure-pursuit). Volta a NAVEGAR se alinhamento
// perdido; RECUPERAR se empurrao sem deslocamento da caixa por 3s: escolhe
// direcao alternativa de empurrao (+-45/+-90/180) com celula destino da caixa
// e posicao do jogador livres e maior avanco ao longo do caminho, navega ate
// la e empurra 3s, depois replaneja caminho da caixa.
'use strict';
const {PlannerAgent,CELL,nearestFree}=require('./etapa5_planejador_astar.js');
const {dist,clamp,HUMAN}=require('./etapa5_box_transport_env.js');

function planPlayer(grid,box,start,goal){
  const {gw,gh}=grid;
  const free=new Uint8Array(grid.playerFree);
  // caixa como obstaculo p/ jogador (inflacao r20+half28=48), exceto perto do goal
  const bx0=Math.max(0,Math.floor((box.x-48)/CELL)),bx1=Math.min(gw-1,Math.floor((box.x+48)/CELL));
  const by0=Math.max(0,Math.floor((box.y-48)/CELL)),by1=Math.min(gh-1,Math.floor((box.y+48)/CELL));
  for(let gy=by0;gy<=by1;gy++)for(let gx=bx0;gx<=bx1;gx++){
    const cx=gx*CELL+CELL,cy=gy*CELL+CELL;
    if(Math.abs(cx-box.x)<48&&Math.abs(cy-box.y)<48&&dist({x:cx,y:cy},goal)>24)
      free[gy*gw+gx]=0;
  }
  const s=nearestFree(grid,free,start),g=nearestFree(grid,free,goal);
  if(!s||!g)return null;
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const key=(x,y)=>y*gw+x;
  const open=[{x:s.gx,y:s.gy,g:0,f:0,parent:null}];
  const best=new Map([[key(s.gx,s.gy),0]]);
  const h=(x,y)=>Math.hypot(x-g.gx,y-g.gy)*CELL;
  const push=n=>{open.push(n);let i=open.length-1;while(i>0){const p=(i-1)>>1;
    if(open[p].f<=open[i].f)break;[open[p],open[i]]=[open[i],open[p]];i=p;}};
  const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;
    for(;;){let a=2*i+1,b=a+1,m=i;if(a<open.length&&open[a].f<open[m].f)m=a;
      if(b<open.length&&open[b].f<open[m].f)m=b;if(m===i)break;
      [open[m],open[i]]=[open[i],open[m]];i=m;}}return t;};
  let found=null;
  while(open.length){
    const cur=pop();
    if(cur.x===g.gx&&cur.y===g.gy){found=cur;break;}
    if(cur.g>(best.get(key(cur.x,cur.y))??Infinity))continue;
    for(const [dx,dy] of DIRS){
      const nx=cur.x+dx,ny=cur.y+dy;
      if(nx<0||ny<0||nx>=gw||ny>=gh||!free[ny*gw+nx])continue;
      if(dx&&dy&&(!free[cur.y*gw+nx]||!free[ny*gw+cur.x]))continue; // sem cortar quina
      const ng=cur.g+CELL*Math.hypot(dx,dy),k=key(nx,ny);
      if(ng<(best.get(k)??Infinity)){best.set(k,ng);
        push({x:nx,y:ny,g:ng,f:ng+h(nx,ny),parent:cur});}
    }
  }
  if(!found)return null;
  const pts=[];for(let n=found;n;n=n.parent)pts.push({x:n.x*CELL+CELL,y:n.y*CELL+CELL});
  pts.reverse();pts.push({x:goal.x,y:goal.y});
  return pts;
}
class Etapa7Agent extends PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    super(params,obstacles,bounds,dest);
    this.mode='push' // v2 conservador: so intervem quando empurrao trava;this.playerPath=null;this.navGoal=null;this.navTime=0;
    this.pushBoxRef=null;this.pushNoMove=0;this.recoveryDir=null;this.recoveryTime=0;
    this.navigations=0;this.recoveries=0;this.playerPlanFailures=0;
  }
  desiredDir(env){
    // direcao de empurrao = do caminho da caixa (lookahead) ou destino
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1){
      let bi=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){const d=dist(env.box,this.pathCells[i]);
        if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bi;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}}
    }
    const dx=target.x-env.box.x,dy=target.y-env.box.y,l=Math.hypot(dx,dy)||1;
    return {x:dx/l,y:dy/l,target};
  }
  startNavigate(env,dir){
    this.mode='push' // v2 conservador: so intervem quando empurrao trava;this.navTime=0;this.navigations++;
    this.navGoal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
    this.playerPath=planPlayer(this.grid,env.box,env.agent,this.navGoal);
    if(!this.playerPath)this.playerPlanFailures++;
  }
  startRecovery(env,baseDir){this.pushNoMove=0;
    // v3: recuperacao = A* do jogador ate posicao correta atras da caixa
    // na direcao desejada do caminho + replanejar caixa; sem empurrao lateral
    // (v1/v2 direcao alternativa piorou dev nivel3: registrado)
    this.recoveries++;this.replans++;this.plan(env.box);
    this.startNavigate(env,this.desiredDir(env));
  }
  act(env,_depth=0){
    if(!this.waypoints)this.plan(env.box);
    const dir=this.recoveryDir&&this.mode.startsWith('recover')
      ?this.recoveryDir:this.desiredDir(env);
    if(this.mode==='navigate'||this.mode==='recover-navigate'){
      this.navTime+=env.dt;
      const goal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
      if(!this.playerPath||this.navTime>8){
        if(this.navTime>8&&this.mode==='navigate'){this.mode='push';this.pushNoMove=0;this.pushBoxRef={...env.box};}
        else this.startNavigate(env,dir);
      }
      if(this.mode==='push')return super.act(env);
      if(dist(env.agent,goal)<=30){
        this.mode=this.mode==='recover-navigate'?'recover-push':'push';
        this.pushNoMove=0;this.pushBoxRef={...env.box};
        if(this.mode==='push')return super.act(env);
      }else{
        // pure-pursuit no caminho do jogador (lookahead 64px)
        let target=goal;
        if(this.playerPath){
          let bi=0,bd=1e18;
          for(let i=0;i<this.playerPath.length;i++){
            const d=dist(env.agent,this.playerPath[i]);if(d<bd){bd=d;bi=i;}}
          let acc=0;target=this.playerPath[this.playerPath.length-1];
          for(let i=bi;i<this.playerPath.length-1;i++){
            acc+=dist(this.playerPath[i],this.playerPath[i+1]);
            if(acc>=64){target=this.playerPath[i+1];break;}}
        }
        const dx=target.x-env.agent.x,dy=target.y-env.agent.y,l=Math.hypot(dx,dy)||1;
        const sp=HUMAN.speed*Math.min(1,l/50+0.3);
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*sp,vy:dy/l*sp,face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
      }
    }
    if(this.mode==='recover-push'){
      this.recoveryTime-=env.dt;
      const d=this.recoveryDir;
      const gx=env.box.x-d.x*47,gy=env.box.y-d.y*47; // ponto atras avancando
      const dx=gx-env.agent.x,dy=gy-env.agent.y,l=Math.hypot(dx,dy)||1;
      env.dest=this.dest;env.s={gap:null};
      const cmd={vx:dx/l*HUMAN.speed*0.85,vy:dy/l*HUMAN.speed*0.85,
        face:Math.atan2(d.y,d.x)};
      if(this.recoveryTime<=0){
        this.recoveryDir=null;this.replans++;this.plan(env.box);
        this.startNavigate(env,this.desiredDir(env));
      }
      return cmd;
    }
    // push: delega Etapa6; monitora deslocamento e alinhamento
    // so conta travamento se jogador em contato empurrando (inner push);
    // alinhamento inicial sem mover caixa nao e travamento
    if(this.pushBoxRef&&dist(env.box,this.pushBoxRef)>20){
      this.pushBoxRef={...env.box};this.pushNoMove=0;
    }else if(this.inner.state==='push'&&dist(env.agent,env.box)<90)
      this.pushNoMove+=env.dt;
    else {this.pushNoMove=0;this.pushBoxRef={...env.box};}
    const toAgent={x:env.agent.x-env.box.x,y:env.agent.y-env.box.y};
    const alignErr=Math.abs(Math.atan2(toAgent.y,toAgent.x)-Math.atan2(-dir.y,-dir.x));
    const alignN=Math.min(alignErr,Math.PI*2-alignErr);
    if(this.pushNoMove>3&&dist(env.box,this.dest)>42){
      this.startRecovery(env,dir);
      return _depth<2?this.act(env,_depth+1):super.act(env);
    }
    return super.act(env);
  }
}
module.exports={Etapa7Agent,planPlayer};
