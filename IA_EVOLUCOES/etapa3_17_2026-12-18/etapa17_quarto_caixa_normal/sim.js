'use strict';
// Etapa17 (ordem Joao 2026-12-18 03:41): quarto personalizado pequeno,
// 1 bot, caixa NORMAL 58x58 em lugar aleatorio -> porta. Depois 2 bots equipe.
// Tamanhos/fisica originais: humano 40x40 speed140 damp5, taco 12x42 weld
// centro+33 colide so debris, caixa 58x58 density3 fric1 rest.1 damp5/1
// fixedRotation=false, tile parede 64, dt1/60, escala 30px=1m.
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const PX=30,T=64,COLS=9,ROWS=7,W=COLS*T,H=ROWS*T;
const DOOR={x:W-T/2,y:3*T+T/2}; // vao na parede leste, tile (8,3)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function walls(){const r=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  if(x>0&&x<COLS-1&&y>0&&y<ROWS-1)continue;
  if(x===COLS-1&&y===3)continue; // porta
  r.push({x:x*T+32,y:y*T+32,w:T,h:T});}return r;}
const WALLS=walls();
function freePos(rng,others,half){
  for(let i=0;i<500;i++){const x=T+half+10+rng()*(W-2*T-2*half-20-70); // nao nasce colado na porta
    const y=T+half+10+rng()*(H-2*T-2*half-20);
    if(others.every(o=>Math.hypot(o.x-x,o.y-y)>o.r+half+25))return{x,y};}
  return{x:160,y:160};}
class Sim{
  constructor(seed,nBots=1){
    const rng=mulberry32(seed);this.seed=seed;this.t=0;this.contacts=0;this.loopPen=0;
    this.box={...freePos(rng,[],29),w:58,h:58,angle:(rng()*50-25)*Math.PI/180};
    this.bots=[];
    for(let i=0;i<nBots;i++)this.bots.push({...freePos(rng,[{x:this.box.x,y:this.box.y,r:45},...this.bots.map(b=>({x:b.x,y:b.y,r:35}))],20),face:0});
    this.spawn={box:{x:Math.round(this.box.x),y:Math.round(this.box.y),deg:Math.round(this.box.angle*180/Math.PI)},
      bots:this.bots.map(b=>({x:Math.round(b.x),y:Math.round(b.y)}))};
    const world=this.world=new planck.World({gravity:new planck.Vec2(0,0)});
    const wb=world.createBody({type:'static'});
    for(const w of WALLS)wb.createFixture(planck.Box(w.w/2/PX,w.h/2/PX,new planck.Vec2(w.x/PX,w.y/PX),0),
      {friction:1,restitution:0,filterCategoryBits:1,filterMaskBits:2|4});
    this.boxBody=world.createBody({type:'dynamic',position:new planck.Vec2(this.box.x/PX,this.box.y/PX),
      angle:this.box.angle,linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:true});
    this.boxBody.createFixture(planck.Box(29/PX,29/PX),
      {density:3,friction:1,restitution:.1,filterCategoryBits:2,filterMaskBits:1|2|4|8});
    this.boxBody.setUserData({kind:'box'});
    this.botBodies=this.bots.map(b=>{
      const body=world.createBody({type:'dynamic',position:new planck.Vec2(b.x/PX,b.y/PX),
        linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:false});
      body.createFixture(planck.Box(20/PX,20/PX),
        {density:3,friction:.01,restitution:.01,filterCategoryBits:4,filterMaskBits:1|2|4});
      body.setUserData({kind:'agent'});
      const bat=world.createBody({type:'dynamic',position:new planck.Vec2((b.x+33)/PX,b.y/PX),
        linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
      bat.createFixture(planck.Box(21/PX,6/PX),
        {density:1,friction:0,restitution:1,filterCategoryBits:8,filterMaskBits:2});
      bat.setUserData({kind:'bat'});
      world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},body,bat,
        new planck.Vec2((b.x+33)/PX,b.y/PX)));
      return{body,bat};});
    world.on('begin-contact',c=>{
      const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();
      if(a&&b&&[a.kind,b.kind].includes('bat')&&[a.kind,b.kind].includes('box'))this.contacts++;});
    this.sync();
  }
  sync(){const p=this.boxBody.getPosition(),v=this.boxBody.getLinearVelocity();
    this.box.x=p.x*PX;this.box.y=p.y*PX;this.box.vx=v.x*PX;this.box.vy=v.y*PX;
    this.box.angle=this.boxBody.getAngle();this.box.angVel=this.boxBody.getAngularVelocity();
    this.bots.forEach((b,i)=>{const q=this.botBodies[i].body.getPosition();b.x=q.x*PX;b.y=q.y*PX;});}
  centro(){return Math.hypot(this.box.x-DOOR.x,this.box.y-DOOR.y);}
  selo(){ // caixa cobre o vao: centro<=22 e caixa encostada nas jambas (58 vs vao64: centro basta c/ angulo baixo)
    let a=Math.abs(Math.atan2(Math.sin(this.box.angle),Math.cos(this.box.angle)));
    a=Math.min(a,Math.abs(a-Math.PI/2),Math.abs(a-Math.PI));
    return this.centro()<=22&&a<0.6;}
  step(cmds){const dt=1/60;
    cmds.forEach((cmd,i)=>{const{body}=this.botBodies[i];this.bots[i].face=cmd.face;
      const vel=body.getLinearVelocity(),m=body.getMass(),k=8;
      body.applyForceToCenter(new planck.Vec2(m*k*(cmd.vx/PX-vel.x),m*k*(cmd.vy/PX-vel.y)),true);
      let da=cmd.face-body.getAngle();da=Math.atan2(Math.sin(da),Math.cos(da));
      body.setAngularVelocity(clamp(da*10,-7,7));});
    this.world.step(dt,8,3);this.t+=dt;this.sync();}
}

// A* grade 16px p/ ponto atras da caixa (evita parede+caixa)
function navTarget(sim,bot,box,back,mem){
  if(mem.navT&&sim.t-mem.navT<0.5&&mem.path&&mem.path.length)return mem.path[0];
  const cell=16,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell);
  const blocked=(cx,cy)=>{const x=cx*cell+8,y=cy*cell+8;
    if(x<T+18||x>W-T-18||y<T+18||y>H-T-18)return true;
    if(Math.abs(x-box.x)<90&&Math.abs(y-box.y)<90)return true;return false;};
  const start=[clamp(Math.floor(bot.x/cell),0,nx-1),clamp(Math.floor(bot.y/cell),0,ny-1)];
  let goal=[clamp(Math.floor(back.x/cell),0,nx-1),clamp(Math.floor(back.y/cell),0,ny-1)];
  const key=(x,y)=>y*nx+x,prev=new Map(),dist=new Map([[key(...start),0]]),open=[start];
  const h=(x,y)=>Math.hypot(x-goal[0],y-goal[1]);
  let found=null,guard=0;
  while(open.length&&guard++<4000){
    let bi=0;for(let i=1;i<open.length;i++)if(dist.get(key(...open[i]))+h(...open[i])<dist.get(key(...open[bi]))+h(...open[bi]))bi=i;
    const cur=open.splice(bi,1)[0];
    if(cur[0]===goal[0]&&cur[1]===goal[1]){found=cur;break;}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const x=cur[0]+dx,y=cur[1]+dy;if(x<0||y<0||x>=nx||y>=ny)continue;
      const isGoal=x===goal[0]&&y===goal[1];
      if(blocked(x,y)&&!isGoal)continue;
      const nd=dist.get(key(...cur))+Math.hypot(dx,dy);
      if(nd<(dist.get(key(x,y))??1e9)){dist.set(key(x,y),nd);prev.set(key(x,y),cur);open.push([x,y]);}}}
  mem.navT=sim.t;
  if(!found){mem.path=[back];return back;}
  const path=[];let cur=found;
  while(cur){path.unshift({x:cur[0]*cell+8,y:cur[1]*cell+8});cur=prev.get(key(...cur));}
  mem.path=path.filter((pt,i)=>i%2===0||i===path.length-1);
  // avanca pontos ja alcancados
  while(mem.path.length>1&&Math.hypot(bot.x-mem.path[0].x,bot.y-mem.path[0].y)<24)mem.path.shift();
  return mem.path[0]||back;
}
// Controlador generico (mesmo cerebro todos bots): linha de centro v27 +
// contorno p/ tras da caixa + realinhamento + anti-loop. Params treinaveis.
function control(sim,i,p,mem){
  const bot=sim.bots[i],box=sim.box;
  // fase final: primeiro alinha no eixo da porta (staging oeste), depois leste reto
  const staging={x:DOOR.x-150,y:DOOR.y};
  const finalPhase=box.x>DOOR.x-170&&Math.abs(box.y-DOOR.y)<=7;
  const goal=finalPhase?{x:DOOR.x+40,y:DOOR.y}:staging;
  const dx=goal.x-box.x,dy=goal.y-box.y,dlen=Math.hypot(dx,dy)||1;
  let ux=dx/dlen,uy=dy/dlen; // direcao caixa->porta
  // direcao de empurrao: a mais perto do objetivo com ponto atras LIVRE
  for(const off of[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4]){
    const c=Math.cos(off),sn=Math.sin(off),vx=ux*c-uy*sn,vy=ux*sn+uy*c;
    const bx=box.x-vx*78,by=box.y-vy*78;
    if(bx>T+24&&bx<W-T-24&&by>T+24&&by<H-T-24){ux=vx;uy=vy;break;}}
  const px=-uy,py=ux; // perpendicular
  // ponto atras da caixa na linha de centro
  const back={x:box.x-ux*(29+p.standOff),y:box.y-uy*(29+p.standOff)};
  const relX=bot.x-box.x,relY=bot.y-box.y;
  const along=relX*ux+relY*uy, lat=relX*px+relY*py; // bot em coords da caixa
  let tx,ty,face=Math.atan2(uy,ux),speed=140,mode;
  const boxAng=Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle)));
  const angErr=Math.min(boxAng,Math.abs(boxAng-Math.PI/2),Math.abs(boxAng-Math.PI));
  // anti-loop: caixa parada com contato por muito tempo -> recua e troca lado
  if(!mem.hist)mem.hist=[];
  if(sim.t-(mem.lastCheck||0)>2){mem.lastCheck=sim.t;
    const moved=mem.lastBox?Math.hypot(box.x-mem.lastBox.x,box.y-mem.lastBox.y):99;
    if(moved<p.loopMove&&sim.centro()>30&&sim.contacts>0&&mem.pushed){mem.escapeUntil=sim.t+p.escapeT;mem.side=(mem.side||1)*-1;sim.loopPen++;}
    mem.lastBox={x:box.x,y:box.y};}
  if(sim.t<(mem.escapeUntil||0)){mode='escape';
    tx=box.x-ux*130+px*(mem.side||1)*110;ty=box.y-uy*130+py*(mem.side||1)*110;
    face=Math.atan2(ty-bot.y,tx-bot.x);}
  else if(along>-55||Math.abs(lat)>p.alignTol){mode=along>-55?'contorno':'alinha';
    const t=navTarget(sim,bot,box,back,mem);tx=t.x;ty=t.y;
    face=Math.atan2(ty-bot.y,tx-bot.x);speed=140;
    if(Math.hypot(bot.x-back.x,bot.y-back.y)<34)face=Math.atan2(uy,ux);}
  else{mode='empurra';
    // mira alem da porta, correcao lateral proporcional (linha de centro)
    const corr=clamp(-lat*p.latGain,-p.latMax,p.latMax);
    tx=goal.x+px*corr;ty=goal.y+py*corr;
    face=Math.atan2(uy+py*corr/200,ux+px*corr/200);
    speed=clamp(dlen*p.pushGain,p.pushMin,p.pushMax);
    if(angErr>p.angTol&&dlen<180){mode='endireita'; // empurra canto p/ girar de volta
      const s=Math.sin(box.angle)>0?1:-1;
      tx=box.x-ux*60+px*s*45;ty=box.y-uy*60+py*s*45;face=Math.atan2(uy,ux);speed=90;}}
  // equipe: bot 2 espera fora do corredor se bot1 empurrando (anti-atrapalho)
  if(i>0&&p.teamWait){const b0=sim.bots[0];
    const d0=Math.hypot(b0.x-box.x,b0.y-box.y);
    if(d0<130&&sim.centro()>40){mode='espera';tx=T+70;ty=H-T-70;face=Math.atan2(box.y-bot.y,box.x-bot.x);}}
  const vx0=tx-bot.x,vy0=ty-bot.y,vl=Math.hypot(vx0,vy0)||1;
  const sp=Math.min(speed,vl*3);
  mem.mode=mode;if(mode==='empurra')mem.pushed=true;
  return{vx:vx0/vl*sp,vy:vy0/vl*sp,face,mode};
}
const BASE={standOff:46,latTol:55,alignTol:14,alignSpeed:110,contour:115,
  latGain:1.0,latMax:45,pushGain:1.2,pushMin:70,pushMax:140,angTol:0.2,
  loopMove:8,escapeT:1.6,teamWait:1};
function episodio(seed,params,nBots=1,maxT=45,trace=false){
  const sim=new Sim(seed,nBots),mems=sim.bots.map(()=>({}));
  const tr=[];let minCentro=sim.centro(),giroMax=0,modes={};
  while(sim.t<maxT){
    const cmds=sim.bots.map((_,i)=>control(sim,i,params,mems[i]));
    modes[cmds[0].mode]=(modes[cmds[0].mode]||0)+1;
    sim.step(cmds);
    minCentro=Math.min(minCentro,sim.centro());
    giroMax=Math.max(giroMax,Math.abs(sim.box.angVel));
    if(trace&&Math.round(sim.t*60)%3===0)tr.push({t:+sim.t.toFixed(2),
      box:[Math.round(sim.box.x),Math.round(sim.box.y),+sim.box.angle.toFixed(3)],
      bots:sim.bots.map(b=>[Math.round(b.x),Math.round(b.y),+b.face.toFixed(2)]),
      mode:cmds[0].mode,centro:Math.round(sim.centro())});
    if(sim.selo())break;
  }
  const ok=sim.selo(),centro=sim.centro();
  // pontuacao criterios +/-
  let score=0;
  if(ok)score+=1000;                       // + selo
  score+=Math.max(0,400-centro*2);         // + perto do centro
  score-=Math.round(sim.t*4);              // - tempo
  score-=Math.round(giroMax*15);           // - giro descontrolado
  score+=Math.min(120,sim.contacts*2);     // + contato util (teto)
  score-=sim.loopPen*60;                   // - loop/travado
  if(!ok&&centro>200)score-=150;          // - nem chegou perto
  return{seed,ok,centro:Math.round(centro),minCentro:Math.round(minCentro),
    t:+sim.t.toFixed(1),score,contacts:sim.contacts,loops:sim.loopPen,
    giroMax:+giroMax.toFixed(2),spawn:sim.spawn,modes,
    falso:false,trace:trace?tr:undefined};}
module.exports={Sim,control,episodio,BASE,DOOR,W,H,T,WALLS,mulberry32,clamp};
