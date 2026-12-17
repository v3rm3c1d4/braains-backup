// Curriculo v7 barricada: habilidades alem de arrastar caixa p/ lugar aberto.
// Mapa real Two Houses 2018, fisica lab intacta (Speed140, dt1/60, damping5,
// caixa 56, taco sem parede). Baseline v6 = 1 agente empurra p/ destino aberto
// (sem objetivo selagem/equipe). Treinado = hierarquico papeis+selagem.
// Validacao pareada 200 eps/habilidade seeds ineditas.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {wallAABBs,debris,W,H,T,DOORS}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
const solid=new Set(wallAABBs.map(w=>Math.round(w.x/T-0.5)+','+Math.round(w.y/T-0.5)));
const isSolid=(x,y)=>x<0||y<0||x>=W||y>=H||solid.has(x+','+y);
// A* tiles
function astar(sx,sy,tx,ty,extra){
  if(isSolid(tx,ty))return null;
  const key=(x,y)=>y*W+x,open=[{x:sx,y:sy,g:0,f:0,p:null}],seen=new Map([[key(sx,sy),0]]);
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
    const c=open.splice(bi,1)[0];
    if(c.x===tx&&c.y===ty){const p=[];let n=c;while(n){p.push({x:n.x*T+32,y:n.y*T+32});n=n.p;}return p.reverse();}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.x+dx,ny=c.y+dy;
      if(isSolid(nx,ny)||(extra&&extra.has(nx+','+ny)))continue;
      const g=c.g+1;if(seen.has(key(nx,ny))&&seen.get(key(nx,ny))<=g)continue;
      seen.set(key(nx,ny),g);open.push({x:nx,y:ny,g,f:g+Math.abs(nx-tx)+Math.abs(ny-ty),p:c});}}
  return null;
}
// selagem topologica: flood exterior nao alcanca interior (porta bloqueada por caixas)
function sealed(boxes,door){
  const blocked=new Set(boxes.map(b=>Math.floor(b.x/T)+','+Math.floor(b.y/T)));
  const seen=new Set(),q=[[17,33]]; // rua central exterior
  while(q.length){const[x,y]=q.pop(),k=x+','+y;if(seen.has(k))continue;seen.add(k);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
      if(!isSolid(nx,ny)&&!blocked.has(nx+','+ny))q.push([nx,ny]);}}
  // interior: tile alem da porta (direcao casa)
  const inside=door.tile[1]<33?[door.tile[0],door.tile[1]-2]:[door.tile[0],door.tile[1]+2];
  return !seen.has(inside[0]+','+inside[1]);
}
const _pc=new Map();function cachedPath(a,tx,ty){const k=Math.floor(a.x/T)+','+Math.floor(a.y/T)+'->'+tx+','+ty;if(_pc.has(k))return _pc.get(k);const p=astar(Math.floor(a.x/T),Math.floor(a.y/T),tx,ty);if(_pc.size>50000)_pc.clear();_pc.set(k,p);return p;}
class Sim{
  constructor(boxes,agents){this.boxes=boxes;this.agents=agents;this.t=0;}
  step(cmds){const dt=1/60;
    this.agents.forEach((a,i)=>{const c=cmds[i]||{vx:0,vy:0,face:a.face};
      const k=1-Math.exp(-5*dt);a.vx+=(c.vx-a.vx)*k;a.vy+=(c.vy-a.vy)*k;a.face=c.face;
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      // parede: volta se tile solido
      if(isSolid(Math.floor(a.x/T),Math.floor(a.y/T))){a.x-=a.vx*dt;a.y-=a.vy*dt;a.vx*=.5;a.vy*=.5;}
      for(const b of this.boxes){ // corpo+taco empurram
        for(const[cx,cy,r,s]of[[a.x,a.y,20,1],[a.x+Math.cos(a.face)*30,a.y+Math.sin(a.face)*30,14,.85]]){
          const nx=clamp(cx,b.x-b.half,b.x+b.half),ny=clamp(cy,b.y-b.half,b.y+b.half);
          let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
          if(d<r&&d>1e-6){const ux=dx/d,uy=dy/d,vn=a.vx*ux+a.vy*uy;
            if(vn>0){const tg=vn*s,cur=b.vx*ux+b.vy*uy;if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;}}
            if(r===20){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}}
    });
    for(const b of this.boxes){const bk=Math.exp(-5*dt);b.vx*=bk;b.vy*=bk;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(isSolid(Math.floor(b.x/T),Math.floor(b.y/T))){b.x-=b.vx*dt;b.y-=b.vy*dt;b.vx=0;b.vy=0;}}
    this.t+=dt;}
}
// controlador empurrar caixa->alvo (posiciona atras, empurra)
function pushCmd(a,b,target,params){
  const bp=cachedPath(b,Math.floor(target.x/T),Math.floor(target.y/T));
  if(bp&&bp.length>3)target=bp[Math.min(3,bp.length-1)];
  const dx=target.x-b.x,dy=target.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  const behind={x:b.x-ux*(b.half+params.offset),y:b.y-uy*(b.half+params.offset)};
  const da=dist(a,behind),face=Math.atan2(dy,dx);
  const behindness=((a.x-b.x)*(-ux)+(a.y-b.y)*(-uy)); // >0 atras
  const lateral=Math.abs((a.x-b.x)*(-uy)+(a.y-b.y)*(ux));
  if(behindness<b.half+6||lateral>params.alignTol+18){
    // navega A* ate atras
    const p=cachedPath(a,Math.floor(behind.x/T),Math.floor(behind.y/T));
    const wp=p&&p.length>2?p[2]:behind,wd=dist(a,wp)||1;
    return{vx:(wp.x-a.x)/wd*140,vy:(wp.y-a.y)/wd*140,face};}
  // empurra: mira centro caixa levemente corrigido
  const px=b.x+(-uy)*clamp(((a.x-behind.x)*(-uy)+(a.y-behind.y)*(ux)),-20,20)*0;
  const ang=Math.atan2(b.y-a.y,b.x-a.x);
  return{vx:Math.cos(ang)*140*params.push,vy:Math.sin(ang)*140*params.push,face};
}
function gotoCmd(a,target){const p=cachedPath(a,Math.floor(target.x/T),Math.floor(target.y/T));
  const wp=p&&p.length>2?p[2]:target,d=dist(a,wp)||1;
  return{vx:(wp.x-a.x)/d*140,vy:(wp.y-a.y)/d*140,face:Math.atan2(target.y-a.y,target.x-a.x)};}
const SKILLS=['manipular','selar_porta','camadas','defesa','cooperacao','ajuda','estrategia'];
function scenario(skill,seed){
  const rnd=mulberry32(seed),door=DOORS[seed%2];
  const street=()=>({x:(10+rnd()*14)*T,y:(30+rnd()*6)*T});
  const mkBox=(p,half=28)=>({x:p.x,y:p.y,vx:0,vy:0,half});
  const mkAgent=p=>({x:p.x,y:p.y,vx:0,vy:0,face:0});
  switch(skill){
    case 'manipular':{const sizes=[20,28,36];const b=mkBox(street(),sizes[seed%3]);
      return{boxes:[b],agents:[mkAgent(street())],targets:[{x:door.x,y:door.y}],door,time:90};}
    case 'selar_porta':return{boxes:[mkBox(street())],agents:[mkAgent(street())],targets:[{x:door.x,y:door.y}],door,time:90};
    case 'camadas':return{boxes:[mkBox(street()),mkBox(street())],agents:[mkAgent(street())],
      targets:[{x:door.x,y:door.y},{x:door.x,y:door.y+(door.tile[1]<33?64:-64)}],door,time:150};
    case 'defesa':return{boxes:[mkBox({x:door.x,y:door.y})],agents:[mkAgent({x:door.x+200,y:door.y+ (door.tile[1]<33?150:-150)})],
      targets:[{x:door.x,y:door.y}],door,time:60,zombie:true};
    case 'cooperacao':return{boxes:[mkBox(street()),mkBox(street())],agents:[mkAgent(street()),mkAgent(street()),mkAgent(street())],
      targets:[{x:door.x,y:door.y},{x:door.x,y:door.y+(door.tile[1]<33?64:-64)}],door,time:150,team:true};
    case 'ajuda':{const b=mkBox({x:door.x+180,y:door.y}); // aliado travado empurrando errado
      return{boxes:[b],agents:[mkAgent(street()),mkAgent({x:b.x+60,y:b.y})],targets:[{x:door.x,y:door.y}],door,time:90,help:true};}
    case 'estrategia':return{boxes:[mkBox(street()),mkBox(street())],agents:[mkAgent(street()),mkAgent(street()),mkAgent(street())],
      targets:[{x:door.x,y:door.y},{x:door.x,y:door.y+(door.tile[1]<33?64:-64)}],door,time:150,team:true,zombie:true};
  }
}
function run(skill,seed,mode,params){
  const sc=scenario(skill,seed),sim=new Sim(sc.boxes,sc.agents);
  const zombie=sc.zombie?{x:sc.door.x+400,y:sc.door.y,vx:0,vy:0,face:Math.PI}:null;
  let stuckT=0,lastPos=sc.boxes.map(b=>({x:b.x,y:b.y}));
  const maxSteps=sc.time*60;
  let cmds=[];for(let s=0;s<maxSteps;s++){
    if(s%6!==0){sim.step(cmds);continue;} cmds=[];
    if(mode==='v6'){ // baseline: so 1 agente, destino aberto (sem selagem/equipe/defesa)
      cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0],params);
      for(let i=1;i<sc.agents.length;i++)cmds[i]={vx:0,vy:0,face:0};
    }else{ // treinado: papeis
      if(skill==='defesa'){ // guarda reposiciona caixa deslocada
        cmds[0]=dist(sc.boxes[0],sc.targets[0])>30?pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0],params)
          :gotoCmd(sc.agents[0],{x:sc.door.x+120,y:sc.door.y+(sc.door.tile[1]<33?100:-100)});}
      else if(sc.team){ // construtor caixa0, suporte caixa1, guarda porta
        cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0],params);
        cmds[1]=pushCmd(sc.agents[1],sc.boxes[1],sc.targets[1],params);
        cmds[2]=gotoCmd(sc.agents[2],{x:sc.door.x+150,y:sc.door.y+(sc.door.tile[1]<33?120:-120)});}
      else if(sc.help){ // ajuda: agente0 assume caixa, aliado sai do caminho
        cmds[0]=pushCmd(sc.agents[0],sc.boxes[0],sc.targets[0],params);
        cmds[1]=gotoCmd(sc.agents[1],{x:sc.boxes[0].x+250,y:sc.boxes[0].y+200});}
      else{ // solo sequencial caixas
        let bi=sc.boxes.findIndex((b,i)=>dist(b,sc.targets[i])>42);if(bi<0)bi=0;
        cmds[0]=pushCmd(sc.agents[0],sc.boxes[bi],sc.targets[bi],params);}
    }
    sim.step(cmds);
    if(zombie){ // zumbi empurra caixa da porta
      const b=sc.boxes[0],c=pushCmd(zombie,b,{x:b.x+(sc.door.tile[1]<33?0:0),y:b.y+(sc.door.tile[1]<33?-300:300)},params);
      const zs=new Sim([b],[zombie]);zs.step([c]);}
    // sucesso
    if(skill==='manipular'&&dist(sc.boxes[0],sc.targets[0])<=42)return{ok:true,t:sim.t};
    if((skill==='selar_porta'||skill==='ajuda')&&sealed(sc.boxes,sc.door))return{ok:true,t:sim.t};
    if((skill==='camadas'||skill==='cooperacao'||skill==='estrategia')&&sealed(sc.boxes,sc.door)
      &&sc.boxes.every((b,i)=>dist(b,sc.targets[i])<=64))return{ok:true,t:sim.t};
    if(skill==='defesa'&&sim.t>=55)return{ok:sealed(sc.boxes,sc.door),t:sim.t};
  }
  if(skill==='defesa')return{ok:sealed(sc.boxes,sc.door),t:sim.t};
  return{ok:false,t:sim.t};
}
function evaluate(params,seedBase,n){
  const out={};
  for(const skill of SKILLS){let v6=0,tr=0;
    for(let i=0;i<n;i++){const seed=seedBase+i;
      if(run(skill,seed,'v6',params).ok)v6++;
      if(run(skill,seed,'treinado',params).ok)tr++;}
    out[skill]={v6:v6/n,treinado:tr/n,n};}
  return out;
}
if(require.main===module){
  // treino: busca parametros (offset/align/push) seeds treino
  let best={offset:26,alignTol:24,push:1},bestScore=-1;
  const hist=[];
  for(const offset of[18,26,34])for(const alignTol of[14,24,36])for(const push of[0.8,1]){
    const p={offset,alignTol,push};const r=evaluate(p,30000000,12);
    const score=SKILLS.reduce((s,k)=>s+r[k].treinado,0)/SKILLS.length;
    hist.push({p,score});console.log('treino',JSON.stringify(p),(score*100).toFixed(1));
    if(score>bestScore){bestScore=score;best=p;}}
  const ck={params:best,trainScore:bestScore,hist,at:new Date().toISOString()};
  const ckFile=path.join(__dirname,'checkpoints',`v7_params_${ck.at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(ckFile,JSON.stringify(ck,null,1));
  console.log('VALIDACAO 200/habilidade seeds ineditas 40000000+');
  const val=evaluate(best,40000000,200);
  const report={at:new Date().toISOString(),params:best,trainScore:bestScore,validacao:val,
    nota:'v6=1 agente destino aberto; treinado=papeis+selagem. Fisica lab intacta.'};
  const rf=path.join(__dirname,`v7_relatorio_${report.at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(rf,JSON.stringify(report,null,1));
  for(const k of SKILLS)console.log(k,Math.round(val[k].treinado*100),'vs',Math.round(val[k].v6*100),'de 100');
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
  console.log('CKPT',ckFile);
}
module.exports={run,evaluate,SKILLS,sealed,scenario,Sim,pushCmd};
