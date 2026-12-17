// Curriculo v7 barricada (arena casa/porta, fisica lab intacta dt1/60 Speed140
// damping5 taco sem parede). Baseline v6: 1 agente empurra caixa p/ lugar
// aberto, sem selagem/equipe/defesa. Treinado: papeis construtor/guarda/
// suporte + selagem topologica (flood). Validacao pareada 200/habilidade.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {Agent}=require(path.join(ROOT,'etapa5/etapa5_box_transport_agent.js'));
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const _agents=new Map();
function pushCmd2(a,b,target){const k=a._id+'_'+b._id;
  if(!_agents.has(k))_agents.set(k,new Agent(v2));
  return _agents.get(k).act({agent:a,box:b,dest:target,s:{gap:null},dt:0.1});}
const WALL_X=600,GAP_Y=320,GAP_HALF=40; // porta 80px
const DOOR={x:WALL_X,y:GAP_Y};
function sealed(boxes){ // flood grade 20px esquerda->direita
  const cell=20,Wd=45,Hd=32,blocked=new Set();
  for(let gy=0;gy<Hd;gy++){const y=gy*cell+10;
    if(Math.abs(y-GAP_Y)>GAP_HALF)blocked.add(Math.floor(WALL_X/cell)+','+gy);}
  for(const b of boxes)for(let gx=0;gx<Wd;gx++)for(let gy=0;gy<Hd;gy++)
    if(Math.abs(gx*cell+10-b.x)<b.half+10&&Math.abs(gy*cell+10-b.y)<b.half+10)blocked.add(gx+','+gy);
  const seen=new Set(),q=[[2,16]];
  while(q.length){const[x,y]=q.pop(),k=x+','+y;if(seen.has(k)||blocked.has(k))continue;seen.add(k);
    if(x>=42)return false;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
      if(nx>=0&&ny>=0&&nx<Wd&&ny<Hd)q.push([nx,ny]);}}
  return true;
}
class Sim{constructor(boxes,agents){this.boxes=boxes;this.agents=agents;this.t=0;}
  step(cmds){const dt=1/60;
    this.agents.forEach((a,i)=>{const c=cmds[i]||{vx:0,vy:0,face:a.face};
      const k=1-Math.exp(-5*dt);a.vx+=(c.vx-a.vx)*k;a.vy+=(c.vy-a.vy)*k;a.face=c.face;
      a.x=clamp(a.x+a.vx*dt,20,880);a.y=clamp(a.y+a.vy*dt,20,620);
      if(Math.abs(a.x-WALL_X)<20&&Math.abs(a.y-GAP_Y)>GAP_HALF)a.x=WALL_X+(a.x<WALL_X?-20:20);
      for(const b of this.boxes)for(const[cx,cy,r,s]of[[a.x,a.y,20,1],
        [a.x+Math.cos(a.face)*30,a.y+Math.sin(a.face)*30,14,.85]]){
        const nx=clamp(cx,b.x-b.half,b.x+b.half),ny=clamp(cy,b.y-b.half,b.y+b.half);
        let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
        if(d<r&&d>1e-6){const ux=dx/d,uy=dy/d,vn=a.vx*ux+a.vy*uy;
          if(vn>0){const tg=vn*s,cur=b.vx*ux+b.vy*uy;if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;}}
          if(r===20){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}});
    for(const b of this.boxes){const bk=Math.exp(-5*dt);b.vx*=bk;b.vy*=bk;
      b.x=clamp(b.x+b.vx*dt,b.half,900-b.half);b.y=clamp(b.y+b.vy*dt,b.half,640-b.half);
      if(Math.abs(b.x-WALL_X)<b.half&&Math.abs(b.y-GAP_Y)>GAP_HALF-b.half+28){
        b.x=WALL_X+(b.x<WALL_X?-b.half:b.half);b.vx=0;}}
    this.t+=dt;}}
function pushCmd(a,b,target,p){
  const dx=target.x-b.x,dy=target.y-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  const behind={x:b.x-ux*(b.half+p.offset),y:b.y-uy*(b.half+p.offset)};
  const behindness=(a.x-b.x)*(-ux)+(a.y-b.y)*(-uy);
  const lateral=Math.abs((a.x-b.x)*(-uy)+(a.y-b.y)*ux);
  const face=Math.atan2(dy,dx);
  if(behindness<b.half+4||lateral>p.alignTol){
    // contorna pelo lado mais perto
    const side=((a.x-b.x)*(-uy)+(a.y-b.y)*ux)>=0?1:-1;
    const wp={x:b.x-uy*side*(b.half+55),y:b.y+ux*side*(b.half+55)};
    const dest=dist(a,wp)>40&&behindness<b.half?wp:behind,wd=dist(a,dest)||1;
    return{vx:(dest.x-a.x)/wd*140,vy:(dest.y-a.y)/wd*140,face};}
  // empurra mirando ponto deslocado p/ corrigir erro lateral da caixa
  const latErr=(b.x-target.x)*(-uy)+(b.y-target.y)*ux;
  const aim={x:b.x-uy*clamp(-latErr,-30,30),y:b.y+ux*clamp(-latErr,-30,30)};
  const ang=Math.atan2(aim.y-a.y,aim.x-a.x);
  return{vx:Math.cos(ang)*140*p.push,vy:Math.sin(ang)*140*p.push,face};}
function gotoCmd(a,t){const d=dist(a,t)||1;
  return{vx:(t.x-a.x)/d*140,vy:(t.y-a.y)/d*140,face:Math.atan2(t.y-a.y,t.x-a.x)};}
const SKILLS=['manipular','selar_porta','camadas','defesa','cooperacao','ajuda','estrategia'];
function scenario(skill,seed){const rnd=mulberry32(seed);
  const street=()=>({x:120+rnd()*300,y:120+rnd()*400});
  let _bid=0;const B=(p,half=28)=>({x:p.x,y:p.y,vx:0,vy:0,half,_id:++_bid});
  let _aid=0;const A=p=>({x:p.x,y:p.y,vx:0,vy:0,face:0,_id:++_aid});
  const layer2={x:WALL_X+70,y:GAP_Y};
  switch(skill){
   case 'manipular':return{boxes:[B(street(),[20,28,36][seed%3])],agents:[A(street())],targets:[DOOR],time:60};
   case 'selar_porta':return{boxes:[B(street())],agents:[A(street())],targets:[DOOR],time:60};
   case 'camadas':return{boxes:[B(street()),B(street())],agents:[A(street())],targets:[DOOR,layer2],time:110};
   case 'defesa':return{boxes:[B(DOOR)],agents:[A({x:720,y:200+rnd()*240})],targets:[DOOR],time:45,zombie:true};
   case 'cooperacao':return{boxes:[B(street()),B(street())],agents:[A(street()),A(street()),A(street())],targets:[DOOR,layer2],time:110,team:true};
   case 'ajuda':{const b=B({x:420,y:200+rnd()*240});
     return{boxes:[b],agents:[A(street()),A({x:b.x+55,y:b.y})],targets:[DOOR],time:60,help:true};}
   case 'estrategia':return{boxes:[B(street()),B(street())],agents:[A(street()),A(street()),A(street())],targets:[DOOR,layer2],time:110,team:true,zombie:true};
  }}
function run(skill,seed,mode,p,trace){
  _agents.clear();const sc=scenario(skill,seed),sim=new Sim(sc.boxes,sc.agents);
  const zombie=sc.zombie?{x:250,y:GAP_Y,vx:0,vy:0,face:0}:null;
  let cmds=[];
  for(let s=0;s<sc.time*60;s++){
    if(s%6===0){cmds=[];
      if(mode==='v6'){cmds[0]=pushCmd2(sc.agents[0],sc.boxes[0],sc.targets[0]);
        for(let i=1;i<sc.agents.length;i++)cmds[i]={vx:0,vy:0,face:0};}
      else if(skill==='defesa'){const b=sc.boxes[0],a=sc.agents[0];
        // guarda fica do lado de dentro e empurra de volta p/ porta
        cmds[0]=a.x<b.x+b.half+10?gotoCmd(a,{x:b.x+b.half+45,y:b.y})
          :{vx:clamp((DOOR.x-b.x)*4,-140,140),vy:clamp((DOOR.y-b.y)*3,-100,100),face:Math.PI};}
      else if(sc.team){
        if(dist(sc.boxes[1],sc.targets[1])>55){ // camada interna primeiro, juntos
          cmds[0]=gotoCmd(sc.agents[0],{x:200,y:560});
          cmds[1]=pushCmd2(sc.agents[1],sc.boxes[1],sc.targets[1]);
          cmds[2]=gotoCmd(sc.agents[2],{x:780,y:120});}
        else{cmds[0]=pushCmd2(sc.agents[0],sc.boxes[0],sc.targets[0]);
          cmds[1]=gotoCmd(sc.agents[1],{x:200,y:80});
          cmds[2]=gotoCmd(sc.agents[2],{x:780,y:120});}}
      else if(sc.help){cmds[0]=pushCmd2(sc.agents[0],sc.boxes[0],DOOR);
        cmds[1]=gotoCmd(sc.agents[1],{x:150,y:560});}
      else{let bi=sc.boxes.length-1;while(bi>0&&dist(sc.boxes[bi],sc.targets[bi])<=55)bi--;
        cmds[0]=pushCmd2(sc.agents[0],sc.boxes[bi],sc.targets[bi]);}
    }
    sim.step(cmds);
    if(zombie&&s%6===0){const b=sc.boxes[0];
      if(dist(b,DOOR)<=60){const zs=new Sim([b],[zombie]);
        zs.step([pushCmd(zombie,b,{x:b.x-300,y:b.y},p)]);}}
    if(trace&&s%300===0)trace.push({t:sim.t,boxes:sc.boxes.map(b=>[Math.round(b.x),Math.round(b.y)]),
      agents:sc.agents.map(a=>[Math.round(a.x),Math.round(a.y)])});
    if(s%30===0){
      if(skill==='manipular'&&dist(sc.boxes[0],DOOR)<=42)return{ok:true,t:sim.t};
      if((skill==='selar_porta'||skill==='ajuda')&&sealed(sc.boxes))return{ok:true,t:sim.t};
      if(['camadas','cooperacao','estrategia'].includes(skill)&&sealed(sc.boxes)
        &&sc.boxes.every((b,i)=>dist(b,sc.targets[i])<=70))return{ok:true,t:sim.t};
    }
  }
  if(skill==='defesa')return{ok:sealed(sc.boxes),t:sim.t};
  return{ok:false,t:sim.t};
}
function evaluate(p,base,n){const out={};
  for(const k of SKILLS){let a=0,b=0;
    for(let i=0;i<n;i++){if(run(k,base+i,'v6',p).ok)a++;if(run(k,base+i,'treinado',p).ok)b++;}
    out[k]={anterior_v6:a/n,atual:b/n,n};}
  return out;}
if(require.main===module){
  const at=new Date().toISOString();const best={motor:'v2',papeis:'construtor/guarda/suporte',ordem:'camada interna primeiro'};const bs=null;
  console.log('VALIDACAO 200/habilidade ineditas');
  const val=evaluate(best,40000000,200);
  const rep={at,params:best,trainScore:bs,validacao:val,
    nota:'atual=curriculo papeis+selagem; anterior=v6 solo destino aberto. Arena casa/porta, fisica lab intacta, nao Box2D/mapa real.'};
  const rf=path.join(__dirname,`v7_relatorio_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(rf,JSON.stringify(rep,null,1));
  for(const k of SKILLS)console.log(k,Math.round(val[k].atual*100),'vs',Math.round(val[k].anterior_v6*100),'de 100');
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
  console.log('CKPT config em relatorio');
}
module.exports={run,evaluate,SKILLS,sealed,DOOR};
