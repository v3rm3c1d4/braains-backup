// v8: TODOS moveis SOLTOS no quarto, tamanhos reais debris JSON 2018
// (1x1=56, 2x1=128x56, 2x3=120x180, 3x4=180x240 etc). Nenhum fixo/travado:
// todo movel colide, pode ser empurrado, sair da frente ou virar barricada.
// Atual: escolhe qualquer movel solto adequado, troca se travar, forca cai
// perto da porta. Anterior: empurra so a primeira caixa, ignora as outras.
// Fisica lab intacta dt1/60 Speed140 damping5 taco sem parede.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {wallAABBs,debris,W,H,T,DOORS}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const solid=new Set(wallAABBs.map(w=>Math.round(w.x/T-.5)+','+Math.round(w.y/T-.5)));
const isSolid=(x,y)=>x<0||y<0||x>=W||y>=H||solid.has(x+','+y);
// tamanhos REAIS unicos do debris, rotulo em tiles (64px)
const SIZES=debris.map(d=>({w:Math.round(d.width),h:Math.round(d.height)}))
  .filter(s=>s.w<=190&&s.h<=250); // frequencia real: maioria 1x1, alguns 2x1/2x3/3x4
const label=s=>Math.max(1,Math.round(s.w/64))+'x'+Math.max(1,Math.round(s.h/64));
class Sim{constructor(boxes,agents){this.boxes=boxes;this.agents=agents;this.t=0;this.moved=new Set();}
 step(cmds){const dt=1/60;
  this.agents.forEach((a,i)=>{const c=cmds[i]||{vx:0,vy:0,face:a.face};
   const k=1-Math.exp(-5*dt);a.vx+=(c.vx-a.vx)*k;a.vy+=(c.vy-a.vy)*k;a.face=c.face;
   a.x+=a.vx*dt;a.y+=a.vy*dt;
   for(let ty=Math.floor(a.y/T)-1;ty<=Math.floor(a.y/T)+1;ty++)
   for(let tx=Math.floor(a.x/T)-1;tx<=Math.floor(a.x/T)+1;tx++){
    if(!isSolid(tx,ty))continue;const w={x:tx*T+32,y:ty*T+32};
    const nx=clamp(a.x,w.x-32,w.x+32),ny=clamp(a.y,w.y-32,w.y+32);
    let dx=a.x-nx,dy=a.y-ny;const d=Math.hypot(dx,dy);
    if(d<20&&d>1e-6){a.x+=dx/d*(20-d);a.y+=dy/d*(20-d);}}
   for(const b of this.boxes)for(const[cx,cy,r,s]of[[a.x,a.y,20,1],
     [a.x+Math.cos(a.face)*30,a.y+Math.sin(a.face)*30,14,.85]]){
    const nx=clamp(cx,b.x-b.w/2,b.x+b.w/2),ny=clamp(cy,b.y-b.h/2,b.y+b.h/2);
    let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
    if(d<r&&d>1e-6){const ux=dx/d,uy=dy/d,vn=a.vx*ux+a.vy*uy;
     if(vn>0){const tg=vn*s,cur=b.vx*ux+b.vy*uy;
      if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;this.moved.add(b._id);}}
     if(r===20){a.x-=ux*(r-d);a.y-=uy*(r-d);}}}});
  for(const b of this.boxes){const bk=Math.exp(-5*dt);b.vx*=bk;b.vy*=bk;
   const ox0=b.x,oy0=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(Math.hypot(b.x-ox0,b.y-oy0)>0.01)this.moved.add(b._id);
   for(let ty=Math.floor(b.y/T)-2;ty<=Math.floor(b.y/T)+2;ty++)
   for(let tx=Math.floor(b.x/T)-2;tx<=Math.floor(b.x/T)+2;tx++){
    if(!isSolid(tx,ty))continue;const w={x:tx*T+32,y:ty*T+32};
    const ox=(b.w/2+32)-Math.abs(b.x-w.x),oy=(b.h/2+32)-Math.abs(b.y-w.y);
    if(ox>0&&oy>0){if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}}
   for(const o of this.boxes){if(o===b)continue;
    const ox=(b.w/2+o.w/2)-Math.abs(b.x-o.x),oy=(b.h/2+o.h/2)-Math.abs(b.y-o.y);
    if(ox>0&&oy>0){ // empurra o outro: solto tambem
     if(ox<oy){const s=b.x<o.x?1:-1;o.x+=s*ox/2;b.x-=s*ox/2;o.vx+=s*20;this.moved.add(o._id);}
     else{const s=b.y<o.y?1:-1;o.y+=s*oy/2;b.y-=s*oy/2;o.vy+=s*20;this.moved.add(o._id);}}}}
  this.t+=dt;}}
function scenario(seed){
 const rnd=mulberry32(seed),door=DOORS[seed%2],north=door.tile[1]<33,dirY=north?-1:1;
 const boxes=[];let id=0;
 // tiles livres REAIS do lado de dentro (flood, sem atravessar parede)
 const start=[door.tile[0],door.tile[1]+dirY*2],seen=new Set(),q=[start],free=[];
 while(q.length){const[x,y]=q.pop(),k=x+','+y;
  if(seen.has(k)||isSolid(x,y))continue;seen.add(k);
  if(Math.abs(x-door.tile[0])<=4&&(y-door.tile[1])*dirY>=2&&(y-door.tile[1])*dirY<=5)
   free.push({x:x*T+32,y:y*T+32});
  q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
 const hitsWall=(p,s)=>{for(let ty=Math.floor((p.y-s.h/2)/T);ty<=Math.floor((p.y+s.h/2)/T);ty++)
  for(let tx=Math.floor((p.x-s.w/2)/T);tx<=Math.floor((p.x+s.w/2)/T);tx++)
   if(isSolid(tx,ty)&&Math.abs(tx*T+32-p.x)<s.w/2+32&&Math.abs(ty*T+32-p.y)<s.h/2+32)return true;
  return false;};
 // 7 moveis soltos espalhados/colados parede dentro do quarto real
 for(let i=0;i<6;i++){
  for(let tr=0;tr<80;tr++){
   const s=SIZES[Math.floor(rnd()*SIZES.length)];
   const p=free[Math.floor(rnd()*free.length)];
   if(!p||hitsWall(p,s))continue;
   if(boxes.some(b=>Math.abs(b.x-p.x)<(b.w+s.w)/2+20&&Math.abs(b.y-p.y)<(b.h+s.h)/2+20))continue;
   boxes.push({x:p.x,y:p.y,vx:0,vy:0,w:s.w,h:s.h,_id:++id,label:label(s)});break;}}
 const ap=free[Math.floor(rnd()*free.length)]||{x:door.x,y:door.y+dirY*200};
 const ap2=free[Math.floor(rnd()*free.length)]||ap;
 const agent={x:ap.x,y:ap.y,vx:0,vy:0,face:0,_id:1};
 const helper={x:ap2.x,y:ap2.y,vx:0,vy:0,face:0,_id:2};
 return{boxes,agent,helper,door,north};}
const _ag=new Map();
function pushCmd(a,b,target,forceNear){
 const k=a._id+'_'+b._id+'_'+Math.round(target.x)+'_'+Math.round(target.y);
 if(!_ag.has(k))_ag.set(k,new Etapa12Agent(v2,wallAABBs,{w:W*T,h:H*T},{x:target.x,y:target.y}));
 const cmd=_ag.get(k).act({agent:a,box:b,dest:target,dt:.1,s:{gap:null}});
 const d=dist(b,target),scale=d<180?Math.max(forceNear,d/180):1;
 return{vx:cmd.vx*scale,vy:cmd.vy*scale,face:cmd.face};}
function run(seed,mode,cfg={sizeW:0.6,forceNear:0.25,switchT:14}){
 _ag.clear();const sc=scenario(seed),sim=new Sim(sc.boxes,mode==='anterior'?[sc.agent]:[sc.agent,sc.helper]);
 const door=sc.door;
 // anterior: primeira caixa da lista, ignora resto
 let chosen=mode==='anterior'?sc.boxes[0]:null,lastD=1e9,lastT=0,tried=new Set();
 const pick=()=>{let best=null,bs=1e18;
  for(const b of sc.boxes){if(tried.has(b._id))continue;
   const cover=Math.min(b.w,180)/64; // largura tampa porta
   const score=dist(b,door)-cfg.sizeW*cover*60+Math.max(0,b.h-180)*0.5;
   if(score<bs){bs=score;best=b;}}
  return best||sc.boxes[0];};
 if(mode!=='anterior')chosen=pick();
 for(let s=0;s<140*60;s++){
  let cmd;
  if(s%6===0){
   if(mode!=='anterior'){
    const d=dist(chosen,door);
    if(d<lastD-8){lastD=d;lastT=sim.t;}
    if(sim.t-lastT>cfg.switchT&&d>60){tried.add(chosen._id);chosen=pick();lastD=dist(chosen,door);lastT=sim.t;}}
   let target=door,pushB=chosen;
   if(mode!=='anterior'){
    const dirY=sc.north?-1:1;
    // movel solto na frente: empurra ele pro lado primeiro
    for(const b of sc.boxes){if(b===chosen)continue;
     const vx=door.x-chosen.x,vy=door.y-chosen.y,L=Math.hypot(vx,vy)||1;
     const t=Math.max(0,Math.min(1,((b.x-chosen.x)*vx+(b.y-chosen.y)*vy)/(L*L)));
     const px=chosen.x+vx*t,py=chosen.y+vy*t;
     if(t>0.15&&t<0.9&&Math.hypot(b.x-px,b.y-py)<70&&dist(b,door)>90){
      pushB=b;target={x:b.x+(b.x<px?-220:220),y:b.y+dirY*120};break;}}
   }
   cmd=pushCmd(sc.agent,pushB,target,cfg.forceNear);}
  let cmd2=null;
  if(mode!=='anterior'&&cmd){
   // ajudante: tira movel da frente ou empurra junto o escolhido
   let ob=null;
   for(const b of sc.boxes){if(b===chosen)continue;
    if(dist(b,door)<260&&dist(b,chosen)<260){ob=b;break;}}
   cmd2=ob?pushCmd(sc.helper,ob,{x:ob.x+(ob.x<door.x?-240:240),y:ob.y},cfg.forceNear)
          :pushCmd(sc.helper,chosen,door,cfg.forceNear);}
  sim.step(cmd2?[cmd,cmd2]:[cmd]);
  if(s%30===0&&sc.boxes.some(b=>Math.abs(b.x-door.x)<b.w/2+12&&Math.abs(b.y-door.y)<b.h/2+12&&b.w>=50))
   return{ok:true,t:sim.t,moved:sim.moved.size,total:sc.boxes.length,
     chosenLabel:chosen.label,labels:sc.boxes.map(b=>b.label)};}
 return{ok:false,t:sim.t,moved:sim.moved.size,total:sc.boxes.length,
   chosenLabel:chosen.label,labels:sc.boxes.map(b=>b.label)};}
function evalSet(base,n,mode,cfg){let ok=0,moved=0,total=0;const used={};
 for(let i=0;i<n;i++){const r=run(base+i,mode,cfg);if(r.ok){ok++;used[r.chosenLabel]=(used[r.chosenLabel]||0)+1;}
  moved+=r.moved;total+=r.total;}
 return{ok,n,pct:+(ok/n*100).toFixed(1),moveisMexidosPorEp:+(moved/n).toFixed(2),
   totalMoveisPorEp:+(total/n).toFixed(2),tamanhosQueSelaram:used};}
if(require.main===module){
 const at=new Date().toISOString();
 // treino: escolher cfg em seeds dev, validar ineditas
 const cfgs=[{sizeW:0,forceNear:.25,switchT:14},{sizeW:.6,forceNear:.25,switchT:14},
  {sizeW:1.2,forceNear:.15,switchT:10},{sizeW:.6,forceNear:.4,switchT:18}];
 let best=null;
 for(const c of cfgs){const r=evalSet(60000000,60,'atual',c);console.log('dev',c,r.pct);
  if(!best||r.pct>best.r.pct)best={c,r};}
 console.log('cfg escolhida',best.c);
 const anterior=evalSet(61000000,200,'anterior',best.c);
 const atual=evalSet(61000000,200,'atual',best.c);
 console.log('VALIDACAO inedita 200 pareado: atual',atual.pct,'vs anterior',anterior.pct);
 const rep={at,cfg:best.c,dev:best.r,validacao:{atual,anterior},
  nota:'todos moveis soltos tamanhos reais debris; nenhum fixo; atual escolhe qualquer movel/troca se travar/forca cai perto porta; anterior so primeira caixa. Fisica lab, nao Box2D.'};
 const rf=path.join(__dirname,`v8_moveis_soltos_relatorio_${at.replace(/[:.]/g,'-')}.json`);
 fs.writeFileSync(rf,JSON.stringify(rep,null,1));
 const ck=path.join(__dirname,'checkpoints',`v8_moveis_soltos_config_${at.replace(/[:.]/g,'-')}.json`);
 fs.writeFileSync(ck,JSON.stringify({cfg:best.c,at},null,1));
 console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
 console.log(JSON.stringify(rep,null,1));}
module.exports={run,evalSet,scenario,SIZES,label};
