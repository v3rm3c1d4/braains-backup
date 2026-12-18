'use strict';
// Etapa49 BARRICADA EMPILHADA (Joao 11:56): cama nao cabe vao64, apoios atras segurando.
// Etapa48 CATALOGO OBJETOS REAIS (fila mesa E46): opts.size=[w,h] tamanhos
// JSON2018 56,58,60,88,108,120x58,128x56,120x180,180x240. Cerebro campeao
// intacto; 58x58 e 128x56 identicos ao anterior (canario confere). Fisica intacta.
// Etapa47 EQUIPE BAGUNCA (copia etapa45): lease de posicao na bagunca via
// clutterTeamSpread>0 (stance separada +-spread atras da caixa, 2 bots mesmo
// alvo, cerebro unico). Sem o parametro/solo = identico. Fisica intacta.
// Etapa44 BAGUNCA (ordem Joao 11:07): copia etapa40 + objetos soltos reais
// como obstaculo (opts.clutterSizes), desvio na navegacao (clutterAvoid).
// Cerebro campeao intacto; sem clutter = comportamento identico. Fisica intacta.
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
  constructor(seed,nBots=1,opts={}){
    const rng=mulberry32(seed);this.seed=seed;this.t=0;this.contacts=0;this.loopPen=0;this.bw=opts.size?opts.size[0]:(opts.large?128:58);this.bh=opts.size?opts.size[1]:(opts.large?56:58);this.large=opts.size?this.bw>=120:!!opts.large;
    this.box={...freePos(rng,[],Math.max(this.bw,this.bh)/2),w:this.bw,h:this.bh,angle:(rng()*(this.bw!==this.bh?36:50)-(this.bw!==this.bh?18:25))*Math.PI/180};
    if(opts.size){const mx=Math.max(0,W-2*T-this.bw-90),my=Math.max(0,H-2*T-this.bh-20);
      this.box.x=T+this.bw/2+10+rng()*mx;this.box.y=T+this.bh/2+10+rng()*my;}
    if(opts.wall){const side=Math.abs(seed)%3; // 0 oeste 1 norte 2 sul, bem encostada
      if(side===0)this.box.x=T+this.bw/2; if(side===1)this.box.y=T+this.bh/2; if(side===2)this.box.y=H-T-this.bh/2;
      this.box.angle=(rng()*10-5)*Math.PI/180;this.wallSide=['oeste','norte','sul'][side];}
    if(opts.corner){const c=Math.abs(seed)%4;
      if(c===0){this.box.x=T+29;this.box.y=T+29;} if(c===1){this.box.x=T+29;this.box.y=H-T-29;}
      if(c===2){this.box.x=W-T-99;this.box.y=T+29;} if(c===3){this.box.x=W-T-99;this.box.y=H-T-29;}
      this.box.angle=(rng()*20-10)*Math.PI/180;this.wallSide=['canto-NO','canto-SO','canto-NE','canto-SE'][c];}
    this.boxes=[this.box];
    if(opts.corner){const c=Math.abs(seed)%4; // dois cantos/paredes
      if(c===0){this.box.x=T+29;this.box.y=T+29;} if(c===1){this.box.x=T+29;this.box.y=H-T-29;}
      if(c===2){this.box.x=W-T-29-70;this.box.y=T+29;} if(c===3){this.box.x=W-T-29-70;this.box.y=H-T-29;}
      this.box.angle=(rng()*20-10)*Math.PI/180;this.wallSide=['canto-NO','canto-SO','canto-NE','canto-SE'][c];}
    if(opts.cornerWest){const c=Math.abs(seed)%2;
      this.box.x=T+this.bw/2;this.box.y=c===0?T+this.bh/2:H-T-this.bh/2;
      this.box.angle=(rng()*20-10)*Math.PI/180;this.wallSide=c===0?'canto-NO':'canto-SO';}
    if(opts.boxes===2){const b2={...freePos(rng,[{x:this.box.x,y:this.box.y,r:80}],29),w:58,h:58,angle:(rng()*50-25)*Math.PI/180};this.boxes.push(b2);}
    this.clutter=!!opts.clutterSizes;
    if(opts.clutterSizes){for(const[w,h]of opts.clutterSizes){
      const half=Math.max(w,h)/2;
      const pos=freePos(rng,this.boxes.map(b=>({x:b.x,y:b.y,r:Math.max(b.w,b.h)/2+30})),half);
      const cb={...pos,w,h,angle:(rng()*(w>100?36:50)-(w>100?18:25))*Math.PI/180,clutter:true};
      cb.sx=cb.x;cb.sy=cb.y;this.boxes.push(cb);}}
    this.barricade=!!opts.barricade;
    if(this.barricade){
      const inset=opts.slotInset||0;
      const slots=opts.shelter51?opts.slots51:[{x:422,y:224,angle:0},
        {x:268+inset,y:150,angle:0},{x:288+inset,y:240,angle:0},
        {x:303+inset,y:330,angle:0},{x:175+inset,y:150,angle:0},
        {x:184+inset,y:270,angle:0}];
      this.boxes.forEach((b,i)=>{b.slot=slots[i];b.role=i===0?'cama-barricada':(i<=3?'apoio-camada1':'apoio-camada2');});
      // spawn espalhado sem sobrepor (AABB aprox), longe dos slots do leste
      const ext=b=>{const c=Math.abs(Math.cos(b.angle)),sn=Math.abs(Math.sin(b.angle));
        return{hx:c*b.w/2+sn*b.h/2,hy:sn*b.w/2+c*b.h/2};};
      const placed=[];
      this.boxes.forEach((b,i)=>{
        let ok=false;
        for(let k=0;k<3000&&!ok;k++){
          b.angle=(rng()*(i===0?24:50)-(i===0?12:25))*Math.PI/180;
          const e=ext(b);
          // etapa1: cama centro, apoios oeste (corredor leste livre p/ cama)
          b.x=i===0?295+rng()*65:T+e.hx+8+rng()*Math.max(10,205-T-e.hx);
          b.y=opts.shelter51?Math.max(T+e.hy+6,Math.min(H-T-e.hy-6,slots[i].y+(rng()*(i===0?70:120)-(i===0?35:60))))
            :T+e.hy+8+rng()*Math.max(10,H-2*T-2*e.hy-16);
          ok=placed.every(o=>{const oe=ext(o);
            return Math.abs(o.x-b.x)>oe.hx+e.hx+8||Math.abs(o.y-b.y)>oe.hy+e.hy+8;});
        }
        if(!ok){const fb=[[230,224],[150,130],[150,300],[250,110],[120,224],[250,340],[180,180],[180,270],[110,150],[110,300],[260,340]][i%11];
          b.x=fb[0];b.y=fb[1];b.angle=0;}
        if(opts.spawnNear70&&(opts.spawnNear70==='NS'?i>0:i===2)){b.x=slots[i].x-40;b.y=slots[i].y;b.angle=0;}
        b.sx=b.x;b.sy=b.y;b.sang=b.angle;placed.push(b);});
    }
    this.bots=[];
    for(let i=0;i<nBots;i++){
      if(this.barricade){let pos={x:110,y:i===0?110:338};
        for(let k=0;k<500;k++){const cand={x:92+rng()*110,y:92+rng()*264};
          if(this.boxes.every(b=>Math.abs(cand.x-b.x)>b.w/2+34||Math.abs(cand.y-b.y)>b.h/2+34)
             &&this.bots.every(b=>Math.hypot(cand.x-b.x,cand.y-b.y)>70)){pos=cand;break;}}
        this.bots.push({...pos,face:0});}
      else this.bots.push({...freePos(rng,[{x:this.box.x,y:this.box.y,r:45},...this.bots.map(b=>({x:b.x,y:b.y,r:35}))],20),face:0});}
    this.spawn={box:{x:Math.round(this.box.x),y:Math.round(this.box.y),deg:Math.round(this.box.angle*180/Math.PI)},
      bots:this.bots.map(b=>({x:Math.round(b.x),y:Math.round(b.y)}))};
    const world=this.world=new planck.World({gravity:new planck.Vec2(0,0)});
    const wb=world.createBody({type:'static'});
    for(const w of WALLS)wb.createFixture(planck.Box(w.w/2/PX,w.h/2/PX,new planck.Vec2(w.x/PX,w.y/PX),0),
      {friction:1,restitution:0,filterCategoryBits:1,filterMaskBits:2|4});
    this.boxBodies=this.boxes.map(box=>{const body=world.createBody({type:'dynamic',position:new planck.Vec2(box.x/PX,box.y/PX),
      angle:box.angle,linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:true});
      body.createFixture(planck.Box(box.w/2/PX,box.h/2/PX),
        {density:3,friction:1,restitution:.1,filterCategoryBits:2,filterMaskBits:1|2|4|8});
      body.setUserData({kind:'box'});return body;});
    this.boxBody=this.boxBodies[0];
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
  sync(){this.boxes.forEach((box,i)=>{const p=this.boxBodies[i].getPosition(),v=this.boxBodies[i].getLinearVelocity();
    box.x=p.x*PX;box.y=p.y*PX;box.vx=v.x*PX;box.vy=v.y*PX;
    box.angle=this.boxBodies[i].getAngle();box.angVel=this.boxBodies[i].getAngularVelocity();});
    this.bots.forEach((b,i)=>{const q=this.botBodies[i].body.getPosition();b.x=q.x*PX;b.y=q.y*PX;});}
  centro(box=this.box){const t=this.targetOf(box);return Math.hypot(box.x-t.x,box.y-t.y);}
  targetOf(box){const i=this.boxes.indexOf(box);if(this.barricade&&box.slot)return box.slot;if(this.doorBox&&box===this.doorBox)return DOOR;if(this.clutter&&i>0)return{x:DOOR.x-82,y:DOOR.y};return i===1?{x:DOOR.x-82,y:DOOR.y}:DOOR;}
  selo(box=this.box){if(this.barricade&&box.slot){let d=box.angle-box.slot.angle;
      d=Math.atan2(Math.sin(d),Math.cos(d));d=Math.min(Math.abs(d),Math.abs(Math.abs(d)-Math.PI));
      return this.centro(box)<=22&&(box.w===box.h?d<0.6:d<0.18);}
    let a=Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle)));
    a=Math.min(a,Math.abs(a-Math.PI/2),Math.abs(a-Math.PI));
    return this.centro(box)<=22&&((this.clutter?box.w>100:box.w!==box.h)?Math.min(Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle))),Math.abs(Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle)))-Math.PI))<0.12:a<0.6);}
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
  if(mem.navT&&sim.t-mem.navT<1&&mem.path&&mem.path.length){while(mem.path.length>1&&Math.hypot(bot.x-mem.path[0].x,bot.y-mem.path[0].y)<28)mem.path.shift();return mem.path[0];}
  const cell=16,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell);
  const blocked=(cx,cy)=>{const x=cx*cell+8,y=cy*cell+8;
    if(x<T+18||x>W-T-18||y<T+18||y>H-T-18)return true;
    if(sim.large||box.w>58||box.h>58){const ca=Math.abs(Math.cos(box.angle)),sa=Math.abs(Math.sin(box.angle));const hx=ca*box.w/2+sa*box.h/2+24,hy=sa*box.w/2+ca*box.h/2+24;if(Math.abs(x-box.x)<hx&&Math.abs(y-box.y)<hy)return true;}else if(Math.abs(x-box.x)<90&&Math.abs(y-box.y)<90)return true;
    if(sim.clutterAvoid>0)for(const b of sim.boxes){if(b===box)continue;
      const ca=Math.abs(Math.cos(b.angle)),sa=Math.abs(Math.sin(b.angle));
      const hx=ca*b.w/2+sa*b.h/2+sim.clutterAvoid,hy=sa*b.w/2+ca*b.h/2+sim.clutterAvoid;
      if(Math.abs(x-b.x)<hx&&Math.abs(y-b.y)<hy)return true;}
    return false;};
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
function approachTarget(sim,bot,box,stance,mem){
  const d=Math.hypot(bot.x-stance.x,bot.y-stance.y);
  if(d<95)return stance;
  const dx=stance.x-box.x,dy=stance.y-box.y,dl=Math.hypot(dx,dy)||1;
  const far={x:clamp(stance.x+dx/dl*70,T+40,W-T-40),y:clamp(stance.y+dy/dl*70,T+40,H-T-40)};
  if(Math.hypot(bot.x-far.x,bot.y-far.y)<36)return stance;
  return navTarget(sim,bot,box,far,mem);}
// Controlador generico (mesmo cerebro todos bots): linha de centro v27 +
// contorno p/ tras da caixa + realinhamento + anti-loop. Params treinaveis.
function control(sim,i,p,mem,target=null){
  const bot=sim.bots[i],box=target||sim.box;
  // fase final: primeiro alinha no eixo da porta (staging oeste), depois leste reto
  const TGT=sim.targetOf(box);
  const staging={x:TGT.x-150,y:TGT.y};
  const _ba=Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle)));const _ae=Math.min(_ba,Math.abs(_ba-Math.PI/2),Math.abs(_ba-Math.PI));
  const _aN=Math.atan2(Math.sin(box.angle),Math.cos(box.angle));const _aeL=Math.min(Math.abs(_aN),Math.abs(Math.abs(_aN)-Math.PI));
  const finalPhase=box.x>TGT.x-170&&(box.w!==box.h?Math.abs(box.y-TGT.y)<=(p.mouthLatLarge??6)&&_aeL<=(p.mouthAngLarge??.06):Math.abs(box.y-TGT.y)<=(p.mouthLat??7)&&_ae<=(p.mouthAng??.09)); // mesa: so entra deitada/alinhada
  const goal=(sim.barricade||p.v27)?{x:TGT.x+40,y:TGT.y}:(finalPhase?{x:TGT.x+40,y:TGT.y}:staging); // v27 linha centro bot-caixa-porta
  const dx=goal.x-box.x,dy=goal.y-box.y,dlen=Math.hypot(dx,dy)||1;
  let ux=dx/dlen,uy=dy/dlen; // direcao caixa->porta
  // DOIS CANTOS: empurra tangencial/diagonal p/ descolar (angulo treinavel)
  const nearW=box.x<T+42,nearE=box.x>W-T-112,nearN=box.y<T+42,nearS=box.y>H-T-42;
  const inCorner=(nearW||nearE)&&(nearN||nearS);
  if(inCorner){const ca=p.cornerAng??.7,ct=p.cornerTan??.8;
    ux=(nearW?ct:-ct); uy=(nearN?ca:-ca); const l=Math.hypot(ux,uy);ux/=l;uy/=l;}
  // caixa bem encostada: desliza pela parede ate descolar (pivo de canto)
  else if(box.x<T+38){ux=p.wallIn??-.5;uy=(TGT.y>=box.y?1:-1)*(p.wallTan??.6);}
  else if(box.y<T+38){ux=p.wallTan??.6;uy=p.wallIn??-.5;}
  else if(box.y>H-T-38){ux=p.wallTan??.6;uy=-(p.wallIn??-.5);}
  // BOCA mesa: perto da porta e desalinhado, empurra vertical p/ eixo
  // (staging oeste inalcancavel quando caixa ja esta na boca)
  if(box.x>TGT.x-110&&Math.abs(box.y-TGT.y)>(p.mouthLat2??10)&&sim.centro(box)>24){
    ux=p.mouthUx??.25;uy=Math.sign(TGT.y-box.y);const l=Math.hypot(ux,uy);ux/=l;uy/=l;}
  // direcao de empurrao: a mais perto do objetivo com ponto atras LIVRE
  const _ca0=Math.abs(Math.cos(box.angle)),_sa0=Math.abs(Math.sin(box.angle));
  const _hx=_ca0*box.w/2+_sa0*box.h/2,_hy=_sa0*box.w/2+_ca0*box.h/2;
  // normal: offsets/bd identicos Etapa21/22 (nao quebrar canto 24/25);
  // grande: leque maior + suporte real da caixa deitada/diagonal.
  for(const off of(box.w>=120?[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.75,-1.75,2.1,-2.1]:[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4])){
    const c=Math.cos(off),sn=Math.sin(off),vx=ux*c-uy*sn,vy=ux*sn+uy*c;
    const bd=(box.w===58&&box.h===58)?78:Math.abs(vx)*_hx+Math.abs(vy)*_hy+(box.w>=120?(p.standOff??46):49);const bx=box.x-vx*bd,by=box.y-vy*bd;
    let livre=bx>T+24&&bx<W-T-24&&by>T+24&&by<H-T-24;
    if(livre&&p.clutterStance&&sim.clutter)for(const cb of sim.boxes){if(cb===box)continue;
      const ca=Math.abs(Math.cos(cb.angle)),sa=Math.abs(Math.sin(cb.angle));
      if(Math.abs(bx-cb.x)<ca*cb.w/2+sa*cb.h/2+34&&Math.abs(by-cb.y)<sa*cb.w/2+ca*cb.h/2+34){livre=false;break;}}
    if(livre){ux=vx;uy=vy;break;}}
  const px=-uy,py=ux; // perpendicular
  // ponto atras da caixa na linha de centro
  const spread=(sim.bots.length>1&&(sim.boxes.length===1||p.clutterTeamSpread>0))?(i===0?-1:1)*((p.clutterTeamSpread>0?p.clutterTeamSpread:p.teamSpread)??28):0;
  const support=(box.w===58&&box.h===58)?29:Math.abs(ux)*_hx+Math.abs(uy)*_hy;const back={x:box.x-ux*(support+p.standOff)+px*spread,y:box.y-uy*(support+p.standOff)+py*spread};
  const relX=bot.x-box.x,relY=bot.y-box.y;
  const along=relX*ux+relY*uy, lat=relX*px+relY*py; // bot em coords da caixa
  let tx,ty,face=Math.atan2(uy,ux),speed=140,mode;
  const boxAng=Math.abs(Math.atan2(Math.sin(box.angle),Math.cos(box.angle)));
  const angErr=Math.min(boxAng,Math.abs(boxAng-Math.PI/2),Math.abs(boxAng-Math.PI));
  // ETAPA29 LEASE LIBERAR SEM PROGRESSO (consenso mesa 08:35 6/6, 20-90f):
  // so grande+2bots+1caixa. Sem melhora centro>=6px por ext29StallT (1,5s=90f)
  // e centro>35: libera lease ext27 (cooldown readquirir), troca teamPusher,
  // limpa rescue. Roda 1x por frame (guarda por sim.t). Normal/solo intactos.
  if(p.ext29&&sim.large&&sim.bots.length>1&&sim.boxes.length===1&&sim.ext29T!==sim.t){
    sim.ext29T=sim.t;const c29=sim.centro(box);
    if(sim.ext29Best===undefined){sim.ext29Best=c29;sim.ext29ProgT=sim.t;sim.ext29CdUntil=0;sim.leaseLib=0;}
    if(c29<sim.ext29Best-(p.ext29ProgPx??6)){sim.ext29Best=c29;sim.ext29ProgT=sim.t;}
    else if(c29>35&&sim.t-sim.ext29ProgT>=(p.ext29StallT??1.5)&&sim.t>=sim.ext29CdUntil){
      sim.ext27=undefined;sim.ext27CdUntil=sim.t+(p.ext29CdT??3);
      if(sim.teamPusher!==undefined)sim.teamPusher=1-sim.teamPusher;
      sim.rescueUntil=0;sim.leaseLib++;sim.ext29Best=c29;sim.ext29ProgT=sim.t;
      sim.ext29CdUntil=sim.t+(p.ext29CdT??3);}}
  // EQUIPE v21: lease estavel do empurrador; outro so resgata se caixa
  // travar, senao guarda staging longe da caixa (nao atrapalha selo final).
  if(sim.bots.length>1&&sim.boxes.length===1&&p.teamRescue&&!(sim.ext27&&sim.t<sim.ext27.until)){
    if(sim.teamPusher===undefined){const bp={x:box.x-ux*75,y:box.y-uy*75};
      sim.teamPusher=p.teamPusher0?0:(Math.hypot(sim.bots[0].x-bp.x,sim.bots[0].y-bp.y)<=Math.hypot(sim.bots[1].x-bp.x,sim.bots[1].y-bp.y)?0:1);
      sim.teamBest=sim.centro(box);sim.teamProgressT=sim.t;sim.rescueUntil=0;sim.rescueCd=0;}
    if(sim.centro(box)<sim.teamBest-(p.teamProgressPx??8)){sim.teamBest=sim.centro(box);sim.teamProgressT=sim.t;}
    const stalled=sim.t-sim.teamProgressT>(p.rescueStall??3.5)&&sim.centro(box)>35;
    if(stalled&&sim.t>sim.rescueCd){sim.rescueCd=sim.t+(p.rescueCdT??8);sim.teamProgressT=sim.t;sim.teamBest=sim.centro(box);
      if(p.teamSwap)sim.teamPusher=1-sim.teamPusher; else if(!p.teamGuardOnly)sim.rescueUntil=sim.t+(p.rescueDur??3);}
    if(i!==sim.teamPusher){
      let fx,fy,fmode;
      if(sim.t<sim.rescueUntil){fmode='resgate-flanco';const side=lat>=0?1:-1;
        fx=box.x-ux*(p.rescueBack??55)+px*side*(p.rescueSide??52);
        fy=box.y-uy*(p.rescueBack??55)+py*side*(p.rescueSide??52);}
      else{fmode='guarda-flanco';const side=box.y<=TGT.y?1:-1;
        if(box.x>TGT.x-190){fx=TGT.x-(p.guardBack??55);fy=TGT.y+side*(p.guardSide??135);}
        else{fx=box.x-(p.guardBack??40);fy=box.y+side*(p.guardSide??125);}}
      fx=clamp(fx+Math.cos(sim.t*1.7+i*3)*26,T+45,W-T-45);fy=clamp(fy+Math.sin(sim.t*1.7+i*3)*26,T+45,H-T-45);
      const ddx=fx-bot.x,ddy=fy-bot.y,dl=Math.hypot(ddx,ddy)||1;
      mem.mode=fmode;return{vx:ddx/dl*Math.min(140,dl*3),vy:ddy/dl*Math.min(140,dl*3),
        face:Math.atan2(box.y-bot.y,box.x-bot.x),mode:fmode};}}


  // ETAPA27 CANTO/PAREDE-OESTE GRANDE 2 BOTS: cunha + empurrao anti-giro.
  // Sonda 2 bots (51.880 primitivas): cunha sozinha gira caixa 1,14rad e
  // trava diagonal; 2o bot ao sul empurrando p/ parede (vy-50, taco varre
  // 0,2->2,4) segura giro em 0,37rad e caixa desce 47px. Lease dinamico:
  // perto da ancora cunha = cunha (cai p/ ext26), outro = empurrao.
  // So large+2bots+chaves ext27*: normal/compartilhados intactos.
  if(sim.large&&sim.bots.length>1&&sim.boxes.length===1&&p.ext27!==0&&sim.centro(box)>30){
    const _ca=Math.abs(Math.cos(box.angle)),_sa=Math.abs(Math.sin(box.angle));
    const _hx=_ca*64+_sa*28,_hy=_sa*64+_ca*28;
    const gapW=box.x-_hx-T,gapN=box.y-_hy-T,gapS=H-T-(box.y+_hy);
    const sy=gapN<=gapS?1:-1;
    const canto=gapW<(p.ext27GapW??60)&&Math.min(gapN,gapS)<(p.ext27GapNS??60);
    const paredeW=gapW<12&&Math.min(gapN,gapS)>=(p.ext27GapNS??60);
    if(!sim.ext27&&(canto||paredeW)&&sim.t>=(sim.ext27CdUntil??0)){
      const wa={x:box.x+93,y:box.y};
      const wedge=Math.hypot(sim.bots[0].x-wa.x,sim.bots[0].y-wa.y)<=Math.hypot(sim.bots[1].x-wa.x,sim.bots[1].y-wa.y)?0:1;
      sim.ext27={wedge,until:sim.t+(p.ext27LeaseT??26),sy,t0:sim.t,pusherReady:0};}
    if(sim.ext27&&sim.t>=sim.ext27.until)sim.ext27=undefined;
    if(sim.ext27&&gapW>25&&Math.min(gapN,gapS)>45)sim.ext27=undefined; // descolou: equipe normal
    if(sim.ext27&&i===sim.ext27.wedge){
      const aN=Math.atan2(Math.sin(box.angle),Math.cos(box.angle));
      let aRel=aN;if(aRel>Math.PI/2)aRel-=Math.PI;if(aRel<-Math.PI/2)aRel+=Math.PI;
      if(!sim.ext27.pusherReady&&sim.t-sim.ext27.t0<(p.ext27SyncT??9)){
        const wa={x:clamp(box.x+(p.ext26Dx??93),T+45,W-T-45),y:clamp(box.y+sim.ext27.sy*(p.ext26Dy??0),T+45,H-T-45)};
        const vx=wa.x-bot.x,vy=wa.y-bot.y,vl=Math.hypot(vx,vy)||1;
        mem.mode='cunha27-aguarda-empurrao';
        return{vx:vx/vl*Math.min(140,vl*3),vy:vy/vl*Math.min(140,vl*3),
          face:-sim.ext27.sy*(p.ext26F0??.3),mode:mem.mode};}
      if(Math.abs(aRel)>(p.ext27AngPause??.4)){mem.mode='cunha27-pausa-giro';
        if(!sim.ext27.pausaT0)sim.ext27.pausaT0=sim.t;
        if(sim.t-sim.ext27.pausaT0>(p.ext27PausaMaxT??6))sim.ext27.until=sim.t; // solta p/ deitar
        const rp={x:clamp(box.x+185,T+45,W-T-45),y:clamp(box.y+sim.ext27.sy*80,T+45,H-T-45)};
        const vx=rp.x-bot.x,vy=rp.y-bot.y,vl=Math.hypot(vx,vy)||1;
        return{vx:vx/vl*Math.min(140,vl*3),vy:vy/vl*Math.min(140,vl*3),
          face:-sim.ext27.sy*(p.ext26F0??.3),mode:mem.mode};} else sim.ext27.pausaT0=0;
    }
    if(sim.ext27&&i!==sim.ext27.wedge){
      const s2=sim.ext27.sy;
      if(mem.ext27Attempt===undefined){mem.ext27Attempt=0;mem.ext27Phase='aproxima';mem.ext27T=sim.t;}
      const anchor={x:clamp(box.x+(p.ext27Dx??70),T+45,W-T-45),
                    y:clamp(box.y+s2*(p.ext27Dy??110),T+45,H-T-45)};
      const f0=s2*(p.ext27F0??.2),f1=s2*(p.ext27F1??2.4);
      let ph=sim.t-mem.ext27T;
      if(mem.ext27Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<(p.ext27Reach??20)||ph>(p.ext27ApproachT??7)){
          mem.ext27Phase='empurra';mem.ext27T=sim.t;ph=0;sim.ext27.pusherReady=1;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='empurrao27-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?f0:Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext27Phase==='empurra'){const dur=p.ext27Dur??1.8;
        const k=Math.abs(((ph/dur)%2)-1); // varredura vai-e-volta continua
        mem.mode='empurrao27-anti-giro';
        const hx=clamp((anchor.x-bot.x)*3,-140,140),hy=clamp((anchor.y-bot.y)*3,-140,140);
        return{vx:clamp(hx+(p.ext27Vx??0),-140,140),vy:clamp(hy-s2*(p.ext27Vy??50),-140,140),
          face:f0+(f1-f0)*(1-k),mode:mem.mode};}
      if(mem.ext27Phase==='recua'){
        if(ph>.6){mem.ext27Attempt++;mem.ext27Phase='aproxima';mem.ext27T=sim.t;}
        else{mem.mode='empurrao27-recua';return{vx:90,vy:s2*70,face:f0,mode:mem.mode};}}
    }
  }

  // ETAPA23 GRANDE: extracao parede/canto + deitar-antes-da-boca.
  if(sim.large&&!sim.barricade&&sim.centro(box)>30){
    const aN=Math.atan2(Math.sin(box.angle),Math.cos(box.angle));
    let aRel=aN; if(aRel>Math.PI/2)aRel-=Math.PI; if(aRel<-Math.PI/2)aRel+=Math.PI;
    const ca=Math.abs(Math.cos(box.angle)),sa=Math.abs(Math.sin(box.angle));
    const hx=ca*64+sa*28,hy=sa*64+ca*28;
    const gapW=box.x-hx-T,gapN=box.y-hy-T,gapS=H-T-(box.y+hy);
    const encostada=Math.min(gapW,gapN,gapS)<(p.wallGap??10);
    // ETAPA28 ALAVANCA ESTAGIO2 (sonda: descola diagonal travada dx47/gapW46;
    // morta como primitiva unica do canto inicial). So large+ext28*, apos
    // cunha ext26 girar a caixa: ancora face livre, empurra p/ parede
    // horizontal varrendo taco -3,1->-1,1 (espelhado sy). Normal intacto.
    if(p.ext28===1&&(mem.ext28Attempt??0)<(p.ext28Max??14) // default OFF: confirmatorio falhou 0/50 vs 0/50
       &&(mem.ext28Phase?!(gapW>=25&&Math.abs(aRel)<.35) // latch: giro encolhe hx, gapW sozinho nao descola
         :(gapW<(p.ext28GapW??15)&&Math.min(gapN,gapS)<(p.ext28GapNS??45)
       &&(gapN<=gapS?1:-1)*aRel>(p.ext28AngMin??.3)&&Math.abs(aRel)<1.1))){
      const sy=gapN<=gapS?1:-1;
      if(mem.ext28Attempt===undefined){mem.ext28Attempt=0;mem.ext28Phase='aproxima';mem.ext28T=sim.t;}
      const anchor={x:clamp(box.x+(p.ext28Dx??-20),T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext28Dy??70),T+45,H-T-45)};
      let ph=sim.t-mem.ext28T;
      if(mem.ext28Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<30||ph>4){mem.ext28Phase='varre';mem.ext28T=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='alavanca28-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?sy*(p.ext28F0??-3.1):Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext28Phase==='varre'){const dur=p.ext28Dur??1.8,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext28Phase='recua';mem.ext28T=sim.t;ph=0;}
        else{mem.mode='alavanca28-varre';
          return{vx:p.ext28Vx??-60,vy:-sy*(p.ext28Vy??120),
            face:sy*((p.ext28F0??-3.1)+(p.ext28Df??2)*k),mode:mem.mode};}}
      if(mem.ext28Phase==='recua'){
        if(ph>.6){mem.ext28Attempt++;mem.ext28Phase='aproxima';mem.ext28T=sim.t;}
        else{mem.mode='alavanca28-recua';return{vx:90,vy:sy*70,face:sy*(p.ext28F0??-3.1),mode:mem.mode};}}
    } else if(gapW>=25&&Math.abs(aRel)<.35){mem.ext28Attempt=undefined;mem.ext28Phase=undefined;}
    // ETAPA30 DEITAR/ALINHAR POS-ALAVANCA (sonda 72.576 primitivas: T-topple
    // viva 4/4, ang0,40->0,045 dx+31 gapW81; E-leste morta 0/4). So large+
    // ext30*, caixa diagonal ja descolada do oeste perto de parede N/S:
    // ancora ponta livre (dx-40,dy55sy), avanca (60,-120sy) varrendo taco
    // sy(-3,1->-1,1) 1,8s. Normal/compartilhados intactos.
    if(p.ext30===1&&!mem.ext30Done&&(mem.ext30Attempt??0)<(p.ext30Max??8)
       &&(mem.ext30Phase?!(Math.abs(aRel)<.12||gapW<15)
         :(gapW>=(p.ext30GapW??20)&&Math.min(gapN,gapS)>=(p.ext30GapNSMin??0)&&Math.min(gapN,gapS)<(p.ext30GapNS??50)
       &&(gapN<=gapS?1:-1)*aRel>(p.ext30AngMin??.18)&&Math.abs(aRel)<.9))){
      const sy=gapN<=gapS?1:-1;
      if(mem.ext30Attempt===undefined){mem.ext30Attempt=0;mem.ext30Phase='aproxima';mem.ext30T=sim.t;}
      const anchor={x:clamp(box.x+(p.ext30Dx??-40),T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext30Dy??55),T+45,H-T-45)};
      let ph=sim.t-mem.ext30T;
      if(mem.ext30Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<30||ph>4){mem.ext30Phase='varre';mem.ext30T=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='deitar30-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?sy*(p.ext30F0??-3.1):Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext30Phase==='varre'){const dur=p.ext30Dur??1.8,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext30Phase='recua';mem.ext30T=sim.t;ph=0;}
        else{mem.mode='deitar30-varre';
          return{vx:p.ext30Vx??60,vy:-sy*(p.ext30Vy??120),
            face:sy*((p.ext30F0??-3.1)+(p.ext30Df??2)*k),mode:mem.mode};}}
      if(mem.ext30Phase==='recua'){
        if(ph>.6){mem.ext30Attempt++;mem.ext30Phase='aproxima';mem.ext30T=sim.t;mem.ext30TravaAte=sim.t+(p.ext30TravaT??0);if(mem.ext30Attempt>=(p.ext30Max??8))mem.ext30Done=1;}
        else{mem.mode='deitar30-recua';return{vx:90,vy:sy*70,face:sy*(p.ext30F0??-3.1),mode:mem.mode};}}
    } else if(Math.abs(aRel)<.12){if(mem.ext30Attempt!==undefined){mem.ext30Done=1;mem.ext30TravaAte=sim.t+(p.ext30TravaT??0);}mem.ext30Attempt=undefined;mem.ext30Phase=undefined;}
    // ETAPA39 TRIGGER ESTREITO (sonda: ext38 mecanica, so campeao travado:
    // t>=12 e sem melhora centro>=15px em 8s; libera se melhorar>=30px).
    if(p.ext39===1){
      const c39=sim.centro(box);
      if(mem.ext39Best===undefined||c39<mem.ext39Best-15){mem.ext39Best=c39;mem.ext39ProgT=sim.t;}
      if(mem.ext39Phase&&c39<=(mem.ext39TrigCentro??1e9)-30){
        mem.ext39Phase=undefined;mem.ext39Attempt=undefined;mem.ext39Sy=undefined;
        mem.ext39Best=c39;mem.ext39ProgT=sim.t;}
      const travado=sim.t>=12&&sim.t-(mem.ext39ProgT??0)>=8;
      if((mem.ext39Attempt??0)<(p.ext39Max??6)
         &&(mem.ext39Phase?!(box.x>=430||gapW<10)
           :(travado&&gapW>=(p.ext39GapW??18)&&box.x<430&&Math.abs(aRel)<=1.35))){
        if(mem.ext39Sy===undefined)mem.ext39Sy=Math.abs(aRel)>=.05?(aRel>0?1:-1):(box.y<=224?1:-1);const sy=mem.ext39Sy;
        if(mem.ext39Attempt===undefined){mem.ext39Attempt=0;mem.ext39Phase='aproxima';mem.ext39T=sim.t;mem.ext39TrigCentro=c39;}
        const anchor={x:clamp(box.x-85,T+45,W-T-45),y:clamp(box.y+sy*20,T+45,H-T-45)};
        let ph=sim.t-mem.ext39T;
        if(mem.ext39Phase==='aproxima'){
          if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<30||ph>4){mem.ext39Phase='varre';mem.ext39T=sim.t;ph=0;}
          else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='transporte39-aproxima';
            const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
            return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?sy*1.8:Math.atan2(vy,vx),mode:mem.mode};}}
        if(mem.ext39Phase==='varre'){const dur=1.8,k=Math.min(1,ph/dur);
          if(ph>dur){mem.ext39Phase='recua';mem.ext39T=sim.t;ph=0;}
          else{mem.mode='transporte39-varre';
            return{vx:120,vy:-sy*60,face:sy*(1.8-k),mode:mem.mode};}}
        if(mem.ext39Phase==='recua'){
          if(ph>.6){mem.ext39Attempt++;mem.ext39Phase='aproxima';mem.ext39T=sim.t;}
          else{mem.mode='transporte39-recua';return{vx:-90,vy:sy*70,face:sy*1.8,mode:mem.mode};}}
      } else if(box.x>=430){mem.ext39Attempt=undefined;mem.ext39Phase=undefined;mem.ext39Sy=undefined;}
    }
    // ETAPA38 ext37 EM EPISODIO (consenso 10:04 sy fixo re-ancora andando
    // sem |aRel|>=0,18; sonda C df=-1 trava angulo/dy). So large+ext38*,
    // caixa descolada oeste gapW>=18 box.x<430: sy TRAVADO no 1o disparo,
    // ancora (dx-85,dy20sy), avanca (120,-60sy) taco sy(1,8->0,8) 1,8s,
    // repete ate 12x. Normal intacto.
    if(p.ext38===1&&(mem.ext38Attempt??0)<(p.ext38Max??12)
       &&(mem.ext38Phase?!(box.x>=430||gapW<10)
         :(gapW>=(p.ext38GapW??18)&&box.x<430&&Math.abs(aRel)<=1.35))){
      if(mem.ext38Sy===undefined)mem.ext38Sy=Math.abs(aRel)>=.05?(aRel>0?1:-1):(box.y<=224?1:-1);const sy=mem.ext38Sy;
      if(mem.ext38Attempt===undefined){mem.ext38Attempt=0;mem.ext38Phase='aproxima';mem.ext38T=sim.t;}
      const anchor={x:clamp(box.x+(p.ext38Dx??-85),T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext38Dy??20),T+45,H-T-45)};
      let ph=sim.t-mem.ext38T;
      if(mem.ext38Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<30||ph>4){mem.ext38Phase='varre';mem.ext38T=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='transporte38-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?sy*(p.ext38F0??1.8):Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext38Phase==='varre'){const dur=p.ext38Dur??1.8,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext38Phase='recua';mem.ext38T=sim.t;ph=0;}
        else{mem.mode='transporte38-varre';
          return{vx:p.ext38Vx??120,vy:-sy*(p.ext38Vy??60),
            face:sy*((p.ext38F0??1.8)+(p.ext38Df??-1)*k),mode:mem.mode};}}
      if(mem.ext38Phase==='recua'){
        if(ph>.6){mem.ext38Attempt++;mem.ext38Phase='aproxima';mem.ext38T=sim.t;}
        else{mem.mode='transporte38-recua';return{vx:-90,vy:sy*70,face:sy*(p.ext38F0??1.8),mode:mem.mode};}}
    } else if(box.x>=430){mem.ext38Attempt=undefined;mem.ext38Phase=undefined;mem.ext38Sy=undefined;}
    // ETAPA35 TRANSPORTE POS-DESCOLAR (sonda 72.576: W-push viva 4/4
    // dx41-48 ang<=0,29; LAT morta 0/4). So large+ext35*, caixa descolada
    // do oeste (gapW>=18) metade oeste diagonal: ancora oeste (dx-85,
    // dy20sy=sign(aRel)), avanca (120,-60sy) varrendo taco sy(1,8->-0,2)
    // 1,8s. Normal/compartilhados intactos.
    if(p.ext35===1&&(mem.ext35Attempt??0)<(p.ext35Max??8)
       &&(mem.ext35Phase?!(box.x>=340||gapW<10)
         :(gapW>=(p.ext35GapW??18)&&box.x<340&&Math.abs(aRel)>=(p.ext35AngMin??.18)&&Math.abs(aRel)<=1.1))){
      const sy=aRel>=0?1:-1;
      if(mem.ext35Attempt===undefined){mem.ext35Attempt=0;mem.ext35Phase='aproxima';mem.ext35T=sim.t;}
      const anchor={x:clamp(box.x+(p.ext35Dx??-85),T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext35Dy??20),T+45,H-T-45)};
      let ph=sim.t-mem.ext35T;
      if(mem.ext35Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<30||ph>4){mem.ext35Phase='varre';mem.ext35T=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='transporte35-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<85?sy*(p.ext35F0??1.8):Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext35Phase==='varre'){const dur=p.ext35Dur??1.8,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext35Phase='recua';mem.ext35T=sim.t;ph=0;}
        else{mem.mode='transporte35-varre';
          return{vx:p.ext35Vx??120,vy:-sy*(p.ext35Vy??60),
            face:sy*((p.ext35F0??1.8)+(p.ext35Df??-2)*k),mode:mem.mode};}}
      if(mem.ext35Phase==='recua'){
        if(ph>.6){mem.ext35Attempt++;mem.ext35Phase='aproxima';mem.ext35T=sim.t;}
        else{mem.mode='transporte35-recua';return{vx:-90,vy:sy*70,face:sy*(p.ext35F0??1.8),mode:mem.mode};}}
    } else if(box.x>=340){mem.ext35Attempt=undefined;mem.ext35Phase=undefined;}
    // ETAPA26 CUNHA (sonda fisica 28k primitivas): taco entre caixa e parede
    // horizontal expulsa a caixa p/ fora (+15..23px/ciclo, canto e parede N/S).
    // Ancora leste da caixa, taco p/ oeste ao longo da face encostada, avanca
    // p/ dentro da parede; penetracao taco-caixa (taco ignora parede) descola.
    // So ramo large + chaves ext26*: normal/compartilhados intactos.
    if(p.ext26!==0&&sim.t>=(mem.ext30TravaAte??0)&&Math.min(gapN,gapS)<(p.ext26Gap??30)&&Math.abs(aRel)<(p.ext26AngMax??9)&&(mem.ext26Attempt??0)<(p.ext26Max??14)){
      const sy=gapN<=gapS?1:-1; // direcao p/ fora da parede horizontal
      if(mem.ext26Attempt===undefined){mem.ext26Attempt=0;mem.ext26Phase='aproxima';mem.ext26T=sim.t;mem.ext26Wp=0;}
      const vary=[0,-6,6,-12,12][mem.ext26Attempt%5];
      const anchor={x:clamp(box.x+(p.ext26Dx??120)+vary,T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext26Dy??37),T+45,H-T-45)};
      const f0=-sy*(p.ext26F0??.5),f1=-sy*(p.ext26F1??3.24);
      let ph=sim.t-mem.ext26T;
      if(mem.ext26Phase==='aproxima'){
        const wp={x:clamp(box.x+155,T+45,W-T-45),y:clamp(box.y+sy*95,T+45,H-T-45)};
        if(Math.hypot(bot.x-wp.x,bot.y-wp.y)<=45||bot.x>box.x+80)mem.ext26Wp=1;
        const needWp=!mem.ext26Wp&&sy*(bot.y-box.y)<40&&bot.x<box.x+105;
        const t=needWp?wp:anchor;
        if(!needWp&&Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<(p.ext26Reach??16)||ph>(p.ext26ApproachT??5)){
          mem.ext26Phase='varre';mem.ext26T=sim.t;ph=0;}
        else{mem.mode='cunha26-aproxima';const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          const perto=Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<75;
          return{vx:vx/vl*140,vy:vy/vl*140,face:perto?f0:Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext26Phase==='varre'){const dur=p.ext26Dur??1.76,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext26Phase='recua';mem.ext26T=sim.t;ph=0;}
        else{mem.mode='cunha26-varre';
          return{vx:-(p.ext26Vx??44),vy:-sy*(p.ext26Vy??49),face:f0+(f1-f0)*k,mode:mem.mode};}}
      if(mem.ext26Phase==='recua'){
        if(ph>(p.ext26RetreatT??.6)){mem.ext26Attempt++;mem.ext26Phase='aproxima';mem.ext26T=sim.t;mem.ext26Wp=0;}
        else{mem.mode='cunha26-recua';return{vx:p.ext26RetreatVx??115,vy:sy*(p.ext26RetreatVy??75),face:f1,mode:mem.mode};}}
    } else if(Math.min(gapN,gapS)>=(p.ext26Gap??30)){mem.ext26Attempt=undefined;mem.ext26Phase=undefined;}
    // ETAPA26 parede OESTE isolada: primitiva girar/descolar pela ponta SE/NE
    if(p.ext26!==0&&gapW<12&&Math.min(gapN,gapS)>=(p.ext26Gap??30)&&(mem.ext26wAttempt??0)<(p.ext26Max??14)){
      const sy=box.y<H/2?1:-1;
      if(mem.ext26wAttempt===undefined){mem.ext26wAttempt=0;mem.ext26wPhase='aproxima';mem.ext26wT=sim.t;}
      const anchor={x:clamp(box.x+(p.ext26wDx??62),T+45,W-T-45),
                    y:clamp(box.y+sy*(p.ext26wDy??75),T+45,H-T-45)};
      const f0=sy*(p.ext26wF0??2.15),f1=sy*(p.ext26wF1??4.92);
      let ph=sim.t-mem.ext26wT;
      if(mem.ext26wPhase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<18||ph>8){mem.ext26wPhase='varre';mem.ext26wT=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='cunha26w-aproxima';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.ext26wPhase==='varre'){const dur=p.ext26wDur??2.31,k=Math.min(1,ph/dur);
        if(ph>dur){mem.ext26wPhase='recua';mem.ext26wT=sim.t;ph=0;}
        else{mem.mode='cunha26w-varre';
          return{vx:-(p.ext26wVx??101),vy:-sy*(p.ext26wVy??98),face:f0+(f1-f0)*k,mode:mem.mode};}}
      if(mem.ext26wPhase==='recua'){
        if(ph>.6){mem.ext26wAttempt++;mem.ext26wPhase='aproxima';mem.ext26wT=sim.t;}
        else{mem.mode='cunha26w-recua';return{vx:115,vy:sy*60,face:f0,mode:mem.mode};}}
    } else if(gapW>=12){mem.ext26wAttempt=undefined;mem.ext26wPhase=undefined;}
    // CONSENSO ETAPA24: descolar quina livre 40-50px ANTES de girar/deitar.
    // Gancho tangencial na quina livre (taco atravessa parede, empurra caixa),
    // ciclos aproxima->varre->recua ate gap>=detachGap. Cerebro unico.
    if(encostada&&gapW<12&&Math.min(gapW,gapN,gapS)<(p.detachGap??45)&&p.detach!==0){
      const sy=gapN<=gapS?1:-1; // lado livre vertical
      const oeste=gapW<12;
      if(mem.detAttempt===undefined){mem.detAttempt=0;mem.detPhase='aproxima';mem.detT=sim.t;}
      const vary=[0,-14,14,-28,28][mem.detAttempt%5];
      // ancora na quina livre: leste+lado livre; parede N/S: sudeste/nordeste
      const anchor={x:clamp(box.x+(p.detachDx??105)+vary*.4,T+45,W-T-45),
                    y:clamp(box.y+sy*(p.detachDy??38)+vary*.3,T+45,H-T-45)};
      let ph=sim.t-mem.detT;
      if(mem.detPhase==='aproxima'){
        const wp={x:clamp(box.x+150,T+45,W-T-45),y:clamp(box.y+sy*115,T+45,H-T-45)};
        if(Math.hypot(bot.x-wp.x,bot.y-wp.y)<=42)mem.detWp=1;
        const needWp=!mem.detWp&&anchor.x>box.x+60&&sy*(bot.y-box.y)<55;
        const t=needWp?wp:anchor;
        if(!needWp&&Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<20||ph>8){mem.detPhase='varre';mem.detT=sim.t;ph=0;}
        else{mem.mode='descola-aproxima';const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<95?sy*(p.detachFace0??3.1):Math.atan2(vy,vx),mode:mem.mode};}}
      if(mem.detPhase==='varre'){const dur=p.detachDur??1.7,k=Math.min(1,ph/dur);
        if(ph>dur+.25){mem.detPhase='recua';mem.detT=sim.t;ph=0;}
        else{mem.mode='descola-varre-tangencial';
          const f0=sy*(p.detachFace0??3.0),f1=sy*(p.detachFace1??.65);
          return{vx:-(p.detachVx??120),vy:sy*(p.detachVy??115),face:f0+(f1-f0)*k,mode:mem.mode};}}
      if(mem.detPhase==='recua'){
        if(ph>.7){mem.detAttempt++;mem.detPhase='aproxima';mem.detT=sim.t;mem.detWp=0;}
        else{mem.mode='descola-recua';return{vx:125,vy:sy*45,face:sy*3.0,mode:mem.mode};}}
    } else if(!encostada||Math.min(gapW,gapN,gapS)>=(p.detachGap??45)){mem.detAttempt=undefined;mem.detPhase=undefined;}

    // DEITAR: angulo fora de deitada -> empurra ponta tangencial p/ girar de volta.
    // (tambem e a extracao quando encostada e diagonal/em pe: andar girando)
    if((encostada||box.x>TGT.x-230)&&Math.abs(aRel)>(p.deitarAng??.14)){
      const e={x:Math.cos(box.angle),y:Math.sin(box.angle)},tg={x:-e.y,y:e.x};
      const omegas=Math.abs(aRel)>1.15?[1,-1]:[-Math.sign(aRel)];
      let best=null;
      for(const om of omegas)for(const sd of[1,-1]){
        const F={x:om*sd*tg.x,y:om*sd*tg.y};
        const contact={x:box.x+sd*58*e.x-F.x*26,y:box.y+sd*58*e.y-F.y*26};
        const stance={x:contact.x-F.x*52,y:contact.y-F.y*52};
        const livre=stance.x>T+24&&stance.x<W-T-24&&stance.y>T+24&&stance.y<H-T-24;
        const custo=(livre?0:10000)+Math.hypot(bot.x-stance.x,bot.y-stance.y)+(encostada&&om!==omegas[0]?40:0);
        if(!best||custo<best.custo)best={F,contact,stance,custo,livre};}
      if(best&&best.livre){
        const dSt=Math.hypot(bot.x-best.stance.x,bot.y-best.stance.y);
        const alinhado=(bot.x-box.x)*best.F.x+(bot.y-box.y)*best.F.y<10;
        if(mem.deitarPush&&(sim.t-mem.deitarPushT>2.2||Math.hypot(bot.x-box.x,bot.y-box.y)>155))mem.deitarPush=0;
        if(dSt>30&&!mem.deitarPush){const t=approachTarget(sim,bot,box,best.stance,mem);
          mem.mode='deitar-aproxima';const _vx=t.x-bot.x,_vy=t.y-bot.y,_vl=Math.hypot(_vx,_vy)||1;return{vx:_vx/_vl*140,vy:_vy/_vl*140,face:Math.atan2(_vy,_vx),mode:mem.mode};}
        if(!mem.deitarPush)mem.deitarPushT=sim.t;mem.deitarPush=1;mem.mode='deitar-empurra-ponta';
        const tx=best.contact.x+best.F.x*80,ty=best.contact.y+best.F.y*80;
        const vx=tx-bot.x,vy=ty-bot.y,vl=Math.hypot(vx,vy)||1,sp=Math.min(p.deitarSpeed??125,70+Math.abs(aRel)*90);
        return{vx:vx/vl*sp,vy:vy/vl*sp,face:Math.atan2(best.F.y,best.F.x),mode:mem.mode};}
    } else mem.deitarPush=0;
    // EXTRACAO v3 (prim3): ancora leste deslocada p/ parede, varre tangencial
    if(encostada&&Math.abs(aRel)<=(p.deitarAng??.14)&&p.ext3){
      if(mem.ext3Attempt===undefined){mem.ext3Attempt=0;mem.ext3Phase='aproxima';mem.ext3T=sim.t;}
      let anchor,sweep,face0,face1;
      if(gapN<12&&gapW>=12){anchor={x:clamp(box.x+92,T+46,W-T-30),y:84};sweep={x:-95,y:95};face0=3.25;face1=.7;}
      else if(gapS<12&&gapW>=12){anchor={x:clamp(box.x+92,T+46,W-T-30),y:H-84};sweep={x:-95,y:-95};face0=-3.25;face1=-.7;}
      else{const sy=box.y<H/2?1:-1;anchor={x:box.x+100,y:clamp(box.y-sy*36,84,H-84)};
        sweep={x:-70,y:sy*120};face0=sy*3.2;face1=sy*.6;}
      let ph=sim.t-mem.ext3T;
      if(mem.ext3Phase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<22||ph>7){mem.ext3Phase='varre';mem.ext3T=sim.t;ph=0;}
        else{const t=approachTarget(sim,bot,box,anchor,mem);mem.mode='extrai3-aproxima';
          const _vx=t.x-bot.x,_vy=t.y-bot.y,_vl=Math.hypot(_vx,_vy)||1;
          return{vx:_vx/_vl*140,vy:_vy/_vl*140,face:Math.atan2(_vy,_vx),mode:mem.mode};}}
      if(mem.ext3Phase==='varre'){const dur=p.ext3Dur??2.2;
        if(ph>dur){mem.ext3Phase='recua';mem.ext3T=sim.t;ph=0;}
        else{mem.mode='extrai3-varre';const k=Math.min(1,ph/dur);
          return{vx:sweep.x,vy:sweep.y,face:face0+(face1-face0)*k,mode:mem.mode};}}
      if(mem.ext3Phase==='recua'){
        if(ph>.6){mem.ext3Attempt++;mem.ext3Phase='aproxima';mem.ext3T=sim.t;}
        else{mem.mode='extrai3-recua';return{vx:-sweep.x*.7,vy:-sweep.y*.5,face:face0,mode:mem.mode};}}
    } else if(!encostada){mem.ext3Attempt=undefined;mem.ext3Phase=undefined;}
    // EXTRACAO v2 (probe fisica): desliza leste encostada empurrando ponta
    // oeste pela face livre com taco p/ parede; depois empurra de oeste
    // p/ dentro da sala. Ciclo repete ate descolar.
    if(encostada&&Math.abs(aRel)<=(p.deitarAng??.14)&&p.extracao!==0){
      if(mem.extAttempt===undefined){mem.extAttempt=0;mem.extPhase='aproxima';mem.extT=sim.t;}
      const sy=gapN<=gapS?1:-1; // lado livre: 1=sul da caixa, -1=norte
      const oeste=gapW<12;const desliza=!oeste&&(mem.extAttempt<2||gapW<35);
      const anchor=oeste?{x:box.x+(p.ext2Cx??70),y:box.y+sy*(p.ext2Cy??55)}:desliza?{x:box.x+(p.ext2Ax??-40),y:box.y+sy*(p.ext2Ay??85)}
                          :{x:box.x-(p.ext2Bx??95),y:box.y};
      const sweep=oeste?{x:-(p.ext2Cvx??60),y:-sy*(p.ext2Cvy??120)}:desliza?{x:p.ext2Vx??70,y:-sy*(p.ext2Press??50)}
                         :{x:p.ext2Vx2??120,y:sy*(p.ext2Vy2??70)};
      const face=oeste?sy*2.6:desliza?-sy*Math.PI/2:sy*.5;
      let ph=sim.t-mem.extT;
      if(mem.extPhase==='aproxima'){
        if(Math.hypot(bot.x-anchor.x,bot.y-anchor.y)<22||ph>(p.ext2ApproachT??7)){mem.extPhase='varre';mem.extT=sim.t;ph=0;}
        else{const wp={x:box.x+130,y:box.y+sy*115};const t=(sy*(bot.y-box.y)<45&&Math.hypot(bot.x-wp.x,bot.y-wp.y)>40)?wp:anchor;mem.mode='extrai-aproxima';
          const _vx=t.x-bot.x,_vy=t.y-bot.y,_vl=Math.hypot(_vx,_vy)||1;return{vx:_vx/_vl*140,vy:_vy/_vl*140,face:Math.atan2(_vy,_vx),mode:mem.mode};}}
      if(mem.extPhase==='varre'){const dur=p.ext2Dur??1.8;
        if(ph>dur){mem.extPhase='recua';mem.extT=sim.t;ph=0;}
        else{mem.mode='extrai-varre';const k=Math.min(1,ph/dur);const f=oeste?face-sy*1.0*k:desliza?face+(sy*2.17)*k:face;return{vx:sweep.x,vy:sweep.y,face:f,mode:mem.mode};}}
      if(mem.extPhase==='recua'){
        if(ph>.6){mem.extAttempt++;mem.extPhase='aproxima';mem.extT=sim.t;}
        else{mem.mode='extrai-recua';return{vx:-sweep.x*.7,vy:sy*60,face,mode:mem.mode};}}
    } else if(!encostada){mem.extAttempt=undefined;mem.extPhase=undefined;}
    // ALINHA EIXO antes da boca: deitada mas fora do eixo perto da porta
    if(box.x>TGT.x-210&&Math.abs(box.y-TGT.y)>(p.mouthLatLarge??6)&&Math.abs(aRel)<=(p.deitarAng??.14)){
      const sy=Math.sign(TGT.y-box.y);
      const stance={x:box.x-30,y:box.y-sy*78};
      if(stance.y>T+24&&stance.y<H-T-24){
        if(mem.alignPush&&(sim.t-mem.alignPushT>2.2||Math.hypot(bot.x-box.x,bot.y-box.y)>155))mem.alignPush=0;
        if(Math.hypot(bot.x-stance.x,bot.y-stance.y)>30&&!mem.alignPush){
          const t=approachTarget(sim,bot,box,stance,mem);mem.mode='alinha-eixo-aproxima';
          const _vx=t.x-bot.x,_vy=t.y-bot.y,_vl=Math.hypot(_vx,_vy)||1;return{vx:_vx/_vl*140,vy:_vy/_vl*140,face:Math.atan2(_vy,_vx),mode:mem.mode};}
        if(!mem.alignPush)mem.alignPushT=sim.t;mem.alignPush=1;mem.mode='alinha-eixo-empurra';
        return{vx:35,vy:sy*(p.alignSpeedY??95),face:Math.atan2(sy,0.35),mode:mem.mode};}}
    else mem.alignPush=0;
  }
  // EXTRACAO CANTO OESTE v21: gancho tangencial com GIRO do taco.
  // Bot a nordeste/sudeste da caixa, taco apontando p/ parede oeste e
  // varrendo ate sudeste/nordeste enquanto avanca p/ dentro+fora do canto:
  // a varredura prensada na quina gira/descola a caixa (busca de primitivas).
  const westCorner=box.x<T+(box.w>=120?98:(p.cornerTouchX??58))&&(box.y<T+(p.cornerTouchY??58)||box.y>H-T-(p.cornerTouchY??58));
  const detached=box.x>T+(box.w>=120?145:(p.detachX??82))||(box.y>T+(p.detachY??86)&&box.y<H-T-(p.detachY??86));
  if(box.w<120&&westCorner&&!detached&&p.hook!==0&&sim.centro(box)>60){
    const sy=box.y<H/2?1:-1;
    if(mem.hookAttempt===undefined){mem.hookAttempt=0;mem.hookPhase='aproxima';mem.hookT=sim.t;}
    const vary=[0,-12,12,-24,24][mem.hookAttempt%5];
    const ax=box.x+(p.hookDx??55)+vary*.4, ay=box.y-sy*((p.hookDy??12)+vary*.3);
    let ph=sim.t-mem.hookT;
    const f0=sy*(p.hookFace0??3.07),f1=sy*(p.hookFace1??.56);
    if(mem.hookPhase==='aproxima'){
      // waypoint aberto antes da ancora p/ nao cruzar a caixa
      const wx=box.x+118,wy=box.y+sy*98;
      if(Math.hypot(bot.x-wx,bot.y-wy)<=42)mem.hookWpDone=1;
      const needWp=!mem.hookWpDone&&sy*(bot.y-box.y)>55;
      const tx=needWp?wx:ax,ty=needWp?wy:ay;
      if(!needWp&&Math.hypot(bot.x-ax,bot.y-ay)<(p.hookReach??18)||ph>(p.hookApproachT??8)){
        mem.hookPhase='varre';mem.hookT=sim.t;ph=0;mem.hookBoxY=box.y;mem.hookBoxX=box.x;}
      else{mem.mode='gancho-aproxima';const vx=tx-bot.x,vy=ty-bot.y,vl=Math.hypot(vx,vy)||1;
        return{vx:vx/vl*140,vy:vy/vl*140,face:Math.atan2(vy,vx),mode:mem.mode};}}
    if(mem.hookPhase==='varre'){
      const dur=p.hookDur??1.6,k=Math.min(1,ph/dur);
      if(ph>dur+(p.hookHold??.25)){mem.hookPhase='recua';mem.hookT=sim.t;ph=0;}
      else{mem.mode='gancho-varre';return{vx:-(p.hookVx??125),vy:sy*(p.hookVy??82),
        face:f0+(f1-f0)*k,mode:mem.mode};}}
    if(mem.hookPhase==='recua'){
      if(ph>(p.hookRetreatT??.7)){mem.hookAttempt++;mem.hookPhase='aproxima';mem.hookT=sim.t;mem.hookWpDone=0;ph=0;}
      else{mem.mode='gancho-recua';return{vx:p.hookRetreatVx??125,vy:sy*(p.hookRetreatVy??30),
        face:f0,mode:mem.mode};}}
  } else if(!westCorner){mem.hookAttempt=undefined;mem.hookPhase=undefined;}
  // anti-loop: caixa parada com contato por muito tempo -> recua e troca lado
  // ANTI-LOOP Etapa19: historico quantizado posicao bot+caixa+angulo e
  // progresso ao centro; repeticao/sem progresso -> recua, contorna, troca lado
  if(!mem.hist)mem.hist=new Map();
  if(mem.bestCentro===undefined){mem.bestCentro=sim.centro(box);mem.lastProgress=sim.t;}
  if(sim.centro(box)<mem.bestCentro-12){mem.bestCentro=sim.centro(box);mem.lastProgress=sim.t;}
  if(sim.t-(mem.lastCheck||0)>1){mem.lastCheck=sim.t;
    const key=[Math.round(bot.x/36),Math.round(bot.y/36),Math.round(box.x/36),Math.round(box.y/36),
      Math.round(box.angle*4)].join(',');
    const reps=(mem.hist.get(key)||0)+1;mem.hist.set(key,reps);
    const moved=mem.lastBox?Math.hypot(box.x-mem.lastBox.x,box.y-mem.lastBox.y):99;
    const stuck=sim.t-mem.lastProgress>(p.stuckT??4)&&moved<35;
    if(sim.centro(box)>30&&mem.pushed&&(reps>=(p.loopReps??10)&&moved<20||stuck)){
      mem.escapeUntil=sim.t+p.escapeT;mem.side=(mem.side||1)*-1;sim.loopPen++;
      mem.hist.clear();mem.lastProgress=sim.t;mem.bestCentro=sim.centro(box);}
    mem.lastBox={x:box.x,y:box.y};}
  if(sim.t<(mem.escapeUntil||0)){mode='escape';
    const ed=p.escapeDist??150;tx=box.x-ux*ed+px*(mem.side||1)*(ed*.8);ty=box.y-uy*ed+py*(mem.side||1)*(ed*.8);tx=clamp(tx,T+45,W-T-45);ty=clamp(ty,T+45,H-T-45);
    face=Math.atan2(ty-bot.y,tx-bot.x);}
  else if(along>-(support+26)||Math.abs(lat)>p.alignTol){mode=along>-(support+26)?'contorno':'alinha';
    const t=navTarget(sim,bot,box,back,mem);tx=t.x;ty=t.y;
    face=Math.atan2(ty-bot.y,tx-bot.x);speed=140;
    if(Math.hypot(bot.x-back.x,bot.y-back.y)<34)face=Math.atan2(uy,ux);}
  else{mode='empurra';
    // mira alem da porta, correcao lateral proporcional (linha de centro)
    const corr=clamp(-lat*p.latGain,-p.latMax,p.latMax);
    tx=goal.x+px*corr;ty=goal.y+py*corr;
    face=Math.atan2(uy+py*corr/200,ux+px*corr/200);
    speed=clamp(dlen*p.pushGain,p.pushMin,p.pushMax);
    if(angErr>(p.v27?.07:p.angTol)&&dlen<(p.v27?420:180)){mode=p.v27?'v27-endireita-deitada':'endireita'; // empurra canto p/ girar de volta
      const s=Math.sin(box.angle)>0?1:-1;
      tx=box.x-ux*60+px*s*45;ty=box.y-uy*60+py*s*45;face=Math.atan2(uy,ux);speed=90;}}
  // equipe: bot 2 espera fora do corredor se bot1 empurrando (anti-atrapalho)
  if(i>0&&p.teamWait&&sim.boxes.length===1&&!(p.teamSame)){const b0=sim.bots[0];
    const d0=Math.hypot(b0.x-box.x,b0.y-box.y);
    if(d0<130&&sim.centro()>40){mode='espera';tx=T+70;ty=H-T-70;face=Math.atan2(box.y-bot.y,box.x-bot.x);}}
  if(sim.bots.length>1&&p.teamYield){const other=sim.bots[1-i];
    if(Math.hypot(other.x-bot.x,other.y-bot.y)<(p.yieldDist??62)&&i===1){mode='cede';tx=bot.x-(other.x-bot.x);ty=bot.y-(other.y-bot.y);}}
  const vx0=tx-bot.x,vy0=ty-bot.y,vl=Math.hypot(vx0,vy0)||1;
  const sp=Math.min(speed,vl*3);
  mem.mode=mode;if(mode==='empurra')mem.pushed=true;
  return{vx:vx0/vl*sp,vy:vy0/vl*sp,face,mode};
}
// ETAPA49 habilidade barricada (mesmo cerebro): empurra movel p/ slot atras
// da cama. Stance atras na linha caixa->slot, lado livre, anti-trava troca lado.
function controlBarricade(sim,i,p,mem,box){
  const bot=sim.bots[i],slot=box.slot;
  const dx=slot.x-box.x,dy=slot.y-box.y,dl=Math.hypot(dx,dy)||1;
  let ux=dx/dl,uy=dy/dl;
  if(p.ext51Align&&box.w>=180&&Math.abs(dy)>20&&box.x<400){ux=0.05;uy=Math.sign(dy)*0.999;} // desliza lateral encostado
  else if(ux<0.25){ux=0.25;uy=Math.sign(dy||1)*Math.sqrt(1-ux*ux);} // sempre componente leste
  const px=-uy,py=ux;
  const ca=Math.abs(Math.cos(box.angle)),sa=Math.abs(Math.sin(box.angle));
  const support=Math.abs(ux)*(ca*box.w/2+sa*box.h/2)+Math.abs(uy)*(sa*box.w/2+ca*box.h/2);
  let dAng=box.angle-slot.angle;dAng=Math.atan2(Math.sin(dAng),Math.cos(dAng));
  if(dAng>Math.PI/2)dAng-=Math.PI;if(dAng<-Math.PI/2)dAng+=Math.PI;
  const rotOff=(box.w!==box.h&&Math.abs(dAng)>(p.ext49AngTol??.3))?Math.sign(dAng)*(p.ext49RotOff??42):0;
  // ET67 alinhamento final apoios: tangencial inv et59 adaptado 128x56 —
  // perto do slot (dl 22..80) e torta >=ext67TangAng, stance deslocada
  // p/ ponta (torque anti-giro) em vez de empurrar o centro.
  const tangOff=(p.ext67Tang&&box.w<180&&dl>(p.ext67TangDlMin??22)&&dl<(p.ext67TangDlMax??80)&&Math.abs(dAng)>=(p.ext67TangAng??.15))
    ?Math.sign(dAng)*(p.ext67TangOff??42)*(p.ext67TangInv?-1:1):0;
  const side=mem.side49||1;
  const offsets=(p.ext51Spread&&box.w>=180)?[(i-1.5)*55,0,side*34,-side*34]:(tangOff?[tangOff,rotOff,0,side*34,-side*34]:[rotOff,0,side*34,-side*34,side*68,-side*68]);
  let stance=null;
  for(const off of offsets){
    const st={x:box.x-ux*(support+(p.ext49Stance??38))+px*off,
              y:box.y-uy*(support+(p.ext49Stance??38))+py*off};
    if(st.x<T+26||st.x>W-T-26||st.y<T+26||st.y>H-T-26)continue;
    const livre=sim.boxes.every(b=>b===box||
      Math.abs(st.x-b.x)>b.w/2+26||Math.abs(st.y-b.y)>b.h/2+26);
    if(livre){stance=st;break;}
  }
  if(!stance)stance={x:clamp(box.x-ux*(support+38),T+30,W-T-30),
                     y:clamp(box.y-uy*(support+38),T+30,H-T-30)};
  const relX=bot.x-box.x,relY=bot.y-box.y;
  const along=relX*ux+relY*uy,lat=relX*px+relY*py;
  // ET78 RECUAR+REEMPURRAR CAMA TORTA (consenso 17:30-18:26, ordem Joao
  // 18:33 rodar sem esperar mesa): so cama 180x240, gatilho theta>=11deg
  // direto (pre-teste 19/27 falhas, 0/73 boas) OU theta>=8deg + travamento
  // dx<2px em T=1,0s; cama x<410 (ainda nao fechou) e x>300 (perto parede
  // leste, canto travado). Bot da cama desengaja/recua p/ stance do canto
  // oeste do lado da torcao, empurra o canto devagar (torque anti-giro)
  // ate |theta|<=4deg, solta p/ empurrao normal alinhado. Max 3 tentativas,
  // cooldown 4s. Fisica intacta, so controlador.
  if(p.ext78&&box.w>=180){
    if(!sim.ext78)sim.ext78={phase:null,attempts:0,cdUntil:0,hist:[],lastSample:-1,disparos:0,endireitou:0,sign:1,t0:0};
    const E=sim.ext78;
    if(sim.t-E.lastSample>=0.1){E.lastSample=sim.t;E.hist.push({t:sim.t,x:box.x});
      while(E.hist.length&&sim.t-E.hist[0].t>1.05)E.hist.shift();}
    const dx1s=E.hist.length?box.x-E.hist[0].x:99;
    const travado=E.hist.length>5&&Math.abs(dx1s)<2;
    if(!E.phase&&E.attempts<(p.ext78Max??3)&&sim.t>=E.cdUntil&&box.x<410&&box.x>300
       &&(Math.abs(dAng)>=(p.ext78AngDireto??0.192)||(Math.abs(dAng)>=(p.ext78Ang??0.14)&&travado))){
      E.phase='recua';E.t0=sim.t;E.sign=Math.sign(dAng)||1;E.disparos++;E.attempts++;}
    if(E.phase){
      const sgn=E.sign;
      const stance={x:clamp(box.x-150,T+30,W-T-30),y:clamp(box.y+sgn*85,T+30,H-T-30)};
      if(E.phase==='recua'){
        if(Math.hypot(bot.x-stance.x,bot.y-stance.y)<34||sim.t-E.t0>3){E.phase='endireita';E.t0=sim.t;}
        else{const t=approachTarget(sim,bot,box,stance,mem);mem.mode='et78-recua';
          const vx=t.x-bot.x,vy=t.y-bot.y,vl=Math.hypot(vx,vy)||1;
          return{vx:vx/vl*140,vy:vy/vl*140,face:0,mode:mem.mode};}}
      if(E.phase==='endireita'){
        if(Math.abs(dAng)<=(p.ext78AngOk??0.07)){E.phase=null;E.cdUntil=sim.t+4;E.endireitou++;}
        else if(sim.t-E.t0>7||box.x>=410){E.phase=null;E.cdUntil=sim.t+4;}
        else{mem.mode='et78-endireita-canto';
          // empurra canto oeste do lado da torcao p/ leste, devagar:
          // torque gira a cama de volta sem prensar o canto leste na parede
          const tx=box.x+30,ty=box.y+sgn*55;
          const vx=tx-bot.x,vy=ty-bot.y,vl=Math.hypot(vx,vy)||1;
          const sp=Math.min(p.ext78Speed??75,vl*3);
          return{vx:vx/vl*sp,vy:vy/vl*sp,face:0,mode:mem.mode};}}
    }
  }
  // anti-trava: caixa nao move 4s empurrando -> recua e troca lado
  if(mem.b49T===undefined){mem.b49T=sim.t;mem.b49Pos={x:box.x,y:box.y};mem.side49=1;}
  if(Math.hypot(box.x-mem.b49Pos.x,box.y-mem.b49Pos.y)>16){mem.b49Pos={x:box.x,y:box.y};mem.b49T=sim.t;}
  else if(sim.t-mem.b49T>(p.ext49StuckT??4)&&dl>24){
    mem.side49=(mem.side49||1)*-1;mem.b49T=sim.t;mem.escape49Until=sim.t+1.2;}
  let tx,ty,mode,face=Math.atan2(uy,ux);
  if(sim.t<(mem.escape49Until||0)){mode='barricada-recua';
    tx=stance.x+px*(mem.side49||1)*80;ty=stance.y+py*(mem.side49||1)*80;
    face=Math.atan2(ty-bot.y,tx-bot.x);}
  else if(along<-(support-6)&&Math.abs(lat)<(box.w>=180?76:(p.ext49AlignTol??46))){mode='barricada-empurra';
    tx=slot.x+ux*70;ty=slot.y+uy*70;}
  else{mode='barricada-contorna';
    const t=approachTarget(sim,bot,box,stance,mem);tx=t.x;ty=t.y;
    face=Math.hypot(bot.x-stance.x,bot.y-stance.y)<40?Math.atan2(uy,ux):Math.atan2(ty-bot.y,tx-bot.x);}
  tx=clamp(tx,T+24,W-T-24);ty=clamp(ty,T+24,H-T-24);
  const vx=tx-bot.x,vy=ty-bot.y,vl=Math.hypot(vx,vy)||1;
  // ET67 fino: perto do slot empurra devagar (sem overshoot/travamento)
  const cap=(p.ext67Fine&&mode==='barricada-empurra'&&dl<(p.ext67FineDist??80))?(p.ext67FineSpeed??55):140;
  const sp=Math.min(cap,dl<55?Math.max(45,dl*2):140,vl*3);
  mem.mode=mode;
  return{vx:vx/vl*sp,vy:vy/vl*sp,face,mode};
}
const BASE={standOff:46,latTol:55,alignTol:14,alignSpeed:110,contour:115,
  latGain:1.0,latMax:45,pushGain:1.2,pushMin:70,pushMax:140,angTol:0.2,
  loopMove:8,escapeT:1.6,teamWait:1};
function episodio(seed,params,nBots=1,maxT=45,trace=false,opts={}){
  const sim=new Sim(seed,nBots,opts),mems=sim.bots.map(()=>({}));
  sim.clutterAvoid=params.clutterAvoid??0;
  const tr=[];let tFuncional=null;let minCentro=sim.centro(),giroMax=0,modes={},tSaiCanto=null,maxGapW=-1e9,maxDx=0,angMin=1e9,angMax=-1e9;const spawnX=sim.box.x;
  let cunhaAcion=0,cunhaFrames=0,cunhaModos={},prevModes=sim.bots.map(()=>null),ext28Acion=0,ext30Acion=0,ext35Acion=0,ext38Acion=0,ext39Acion=0;
  // IDLE (ordem Joao 2026-12-18 06:25): penalidade forte por ficar parado
  // enquanto ha acao (caixa nao selada), por bot, equipe incluida; e por
  // caixa sem progresso alem da graca. So pontuacao/selecao, fisica intacta.
  const IDLE_PTS_S=params.idlePtsS??150,STALL_PTS_S=params.stallPtsS??90;
  const IDLE_VEL=params.idleVel??8,STALL_GRACE=params.stallGrace??2; // <8px/s = parado (speed140)
  let idleSegs=sim.bots.map(()=>0),stallSegs=0;
  let progBest=sim.centro(),progAnchor={x:sim.box.x,y:sim.box.y,a:sim.box.angle},progT=0;
  while(sim.t<maxT){
    const preBots=sim.bots.map(b=>({x:b.x,y:b.y})),preCentro=sim.centro(),preT=sim.t;
    if(opts.clutterSizes&&params.clutterPick){
      // qualquer caixa serve: escolhe menor custo centro+dist, trava 10s
      if(!sim.doorBox||sim.t-(sim.pickT||0)>10){
        let best=null,bc=1e9;
        for(const b of sim.boxes){if(b.w>100&&opts.large!==true&&b!==sim.box)continue;
          const c=Math.hypot(b.x-544,b.y-224)+0.4*Math.hypot(sim.bots[0].x-b.x,sim.bots[0].y-b.y);
          if(c<bc){bc=c;best=b;}}
        if(best&&best!==sim.doorBox){sim.doorBox=best;sim.pickT=sim.t;mems.forEach((m,i)=>mems[i]={});}
        else if(best){sim.pickT=sim.t;}
      }
    }
    // ETAPA45 LIMPAR: bloqueador no corredor caixa->porta e empurrado
    // perpendicular p/ fora (max 6s, max 2x/ep, cooldown 8s). So clutter.
    let clearCmd=null;
    if(opts.clutterSizes&&params.clutterClear&&sim.centro(sim.box)>60){
      const seg={x:DOOR.x-sim.box.x,y:DOOR.y-sim.box.y},sl=Math.hypot(seg.x,seg.y)||1;
      const ux=seg.x/sl,uy=seg.y/sl,px=-uy,py=ux;
      const distSeg=b=>{const rx=b.x-sim.box.x,ry=b.y-sim.box.y;const pr=rx*ux+ry*uy;
        return{pr,lat:rx*px+ry*py,d:Math.abs(rx*px+ry*py)};};
      if(sim.clearBox){
        const b=sim.clearBox,ds=distSeg(b);
        if(sim.t>sim.clearUntil||ds.d>115||!sim.boxes.includes(b)){sim.clearCd=sim.t+8;sim.clearBox=null;}
      }
      if(!sim.clearBox&&sim.t>=(sim.clearCd||0)&&(sim.clearCount||0)<2){
        let best=null,bd=1e9;
        for(const b of sim.boxes.slice(1)){const ds=distSeg(b);
          const lim=Math.max(b.w,b.h)/2+42;
          if(ds.pr>40&&ds.pr<sl-30&&ds.d<lim&&ds.d<bd){bd=ds.d;best=b;}}
        if(best){sim.clearBox=best;sim.clearUntil=sim.t+6;sim.clearCount=(sim.clearCount||0)+1;
          const ds=distSeg(best);sim.clearSide=ds.lat>=0?1:-1;mems[0]={};}}
      if(sim.clearBox){
        const b=sim.clearBox,bot=sim.bots[0];
        // direcao de empurrao: perpendicular p/ fora do corredor
        let dx=px*sim.clearSide,dy=py*sim.clearSide;
        // se empurraria p/ parede perto, inverte p/ outro lado
        if((b.y<T+90&&dy<0)||(b.y>H-T-90&&dy>0)){dx=-dx;dy=-dy;}
        const support=Math.abs(dx)*b.w/2+Math.abs(dy)*b.h/2;
        const stance={x:clamp(b.x-dx*(support+46),T+30,W-T-30),y:clamp(b.y-dy*(support+46),T+30,H-T-30)};
        const relX=bot.x-b.x,relY=bot.y-b.y;
        const along=relX*dx+relY*dy,lat=relX*(-dy)+relY*dx;
        let tx,ty,mode;
        if(along<-25&&Math.abs(lat)<42){mode='limpa-empurra';tx=b.x+dx*90;ty=b.y+dy*90;}
        else{mode='limpa-contorna';const pt=approachTarget(sim,bot,b,stance,mems[0]);tx=pt.x;ty=pt.y;}
        const vx0=tx-bot.x,vy0=ty-bot.y,vl=Math.hypot(vx0,vy0)||1;
        const sp=Math.min(140,vl*3);
        clearCmd={vx:vx0/vl*sp,vy:vy0/vl*sp,face:Math.atan2(dy,dx),mode};
      }
    }
    const cmds=sim.bots.map((_,i)=>{if(i===0&&clearCmd)return clearCmd;let target=sim.doorBox||sim.box;
if(opts.boxes===2){target=sim.boxes[i];
        if(sim.selo(target)&&!sim.selo(sim.boxes[1-i]))target=sim.boxes[1-i];}
      if(opts.barricade){ // mesmo cerebro, tarefas distintas, sem classe fixa
        let order=opts.shelter51?sim.boxes.map((_,k)=>k):(params.ext49Order===2?[1,2,3,4,5,0]:[0,1,2,3,4,5]);
        if(opts.shelter51&&params.ext51Layer){const G=params.ext51Order===2?[[1,2,3,4],[5,6,7,8],[9,10,11],[0]]:[[0],[1,2,3,4],[5,6,7,8],[9,10,11]];
          for(const g of G){const done=g.every(k=>sim.selo(sim.boxes[k])||sim.centro(sim.boxes[k])<=(k===0?25:50))
            ||(g.length>1&&g.filter(k=>sim.selo(sim.boxes[k])).length>=g.length-1);
            if(!done){order=g;break;}order=g;}}
        const pend=order.filter(k=>k<sim.boxes.length&&!sim.selo(sim.boxes[k]));
        if(params.ext49Order===1&&pend.includes(0))target=sim.box; // os dois na cama
        else if(params.ext69Assign==='apoiosDuoRef'&&sim.boxes.length>=3&&
          [1,2].some(k=>!sim.selo(sim.boxes[k])&&sim.centro(sim.boxes[k])>50))
          target=sim.boxes[[1,1,2,2][i]??2]; // et69: apoios em duo primeiro, depois ref
        else if(params.ext69Assign==='cama2Tang'&&pend.length>=3&&pend[0]===0)
          target=sim.boxes[[0,0,1,2][i]??2]; // et69: cama2 et66 agora com tang
        else if(params.ext69Assign==='duoN'&&pend.length>=3&&pend[0]===0)
          target=sim.boxes[[0,2,1,1][i]??1]; // et69: duo no apoioN em vez do S
        else if(params.ext66Assign==='cama2'&&pend.length>=3&&pend[0]===0)target=sim.boxes[[0,0,1,2][i]??2]; // et66: 2 na cama, 1+1 apoios
        else target=sim.boxes[pend[Math.min(i,Math.max(0,pend.length-1))]]||sim.box;
        if(mems[i].alvoIdx!==sim.boxes.indexOf(target)){mems[i]={alvoIdx:sim.boxes.indexOf(target)};}
        return controlBarricade(sim,i,params,mems[i],target);}
      return control(sim,i,params,mems[i],target);});
    modes[cmds[0].mode]=(modes[cmds[0].mode]||0)+1;
    cmds.forEach((c,i)=>{if(/^cunha26/.test(c.mode)){cunhaFrames++;cunhaModos[c.mode]=(cunhaModos[c.mode]||0)+1;
      if(/varre$/.test(c.mode)&&prevModes[i]!==c.mode)cunhaAcion++;}
      if(c.mode==='alavanca28-varre'&&prevModes[i]!==c.mode)ext28Acion++;
      if(c.mode==='deitar30-varre'&&prevModes[i]!==c.mode)ext30Acion++;
      if(c.mode==='transporte35-varre'&&prevModes[i]!==c.mode)ext35Acion++;
      if(c.mode==='transporte38-varre'&&prevModes[i]!==c.mode)ext38Acion++;
      if(c.mode==='transporte39-varre'&&prevModes[i]!==c.mode)ext39Acion++;prevModes[i]=c.mode;});
    sim.step(cmds);
    {const dt=sim.t-preT;
     if(preCentro>22&&preT>=0.5){ // ha acao pendente
       sim.bots.forEach((b,i)=>{const v=Math.hypot(b.x-preBots[i].x,b.y-preBots[i].y)/dt;
         const guarda=cmds[i].mode==='guarda-flanco'; // lease: guarda isento
         if(v<IDLE_VEL&&!guarda)idleSegs[i]+=dt;});
       const cNow=sim.centro();
       const progrediu=cNow<progBest-6||Math.hypot(sim.box.x-progAnchor.x,sim.box.y-progAnchor.y)>14
         ||Math.abs(sim.box.angle-progAnchor.a)>0.12;
       if(progrediu){progBest=Math.min(progBest,cNow);progAnchor={x:sim.box.x,y:sim.box.y,a:sim.box.angle};progT=sim.t;}
       else if(sim.t-progT>STALL_GRACE)stallSegs+=dt;
     }}
    minCentro=Math.min(minCentro,sim.centro());
    {const hx=Math.abs(Math.cos(sim.box.angle))*64+Math.abs(Math.sin(sim.box.angle))*28;
     maxGapW=Math.max(maxGapW,sim.box.x-hx-64);maxDx=Math.max(maxDx,sim.box.x-spawnX);
     angMin=Math.min(angMin,sim.box.angle);angMax=Math.max(angMax,sim.box.angle);}
    if(tSaiCanto===null&&(sim.box.x>155||(sim.box.y>165&&sim.box.y<283)))tSaiCanto=+sim.t.toFixed(2);
    giroMax=Math.max(giroMax,Math.abs(sim.box.angVel));
    if(trace&&Math.round(sim.t*60)%3===0)tr.push({t:+sim.t.toFixed(2),
      box:[Math.round(sim.box.x),Math.round(sim.box.y),+sim.box.angle.toFixed(3)],boxes:sim.boxes.map(b=>[Math.round(b.x),Math.round(b.y),+b.angle.toFixed(3)]),sizes:sim.boxes.map(b=>[b.w,b.h]),
      bots:sim.bots.map(b=>[Math.round(b.x),Math.round(b.y),+b.face.toFixed(2)]),
      mode:cmds[0].mode,centro:Math.round(sim.centro())});
    if(opts.shelter51){const seg=sim.boxes.slice(1).filter(b=>{const ee=b.x+Math.abs(Math.cos(b.angle))*b.w/2+Math.abs(Math.sin(b.angle))*b.h/2;return ee>=sim.box.x-165&&b.x<sim.box.x-60&&Math.abs(b.y-224)<170;}).length;
      if(tFuncional===null&&sim.box.x+90>=500&&Math.abs(sim.box.y-224)<=45&&seg>=4)tFuncional=+sim.t.toFixed(1);
      if(sim.box.x+90>=500&&Math.abs(sim.box.y-224)<=45&&seg>=7)break;}
    if(opts.barricade?sim.boxes.every(b=>sim.selo(b)):(opts.clutterSizes?(params.clutterPick?sim.boxes.some(b=>b===sim.doorBox&&sim.selo(b)):sim.selo(sim.box)):sim.boxes.every(b=>sim.selo(b))))break;
  }
  // TESTE DE EMPURRAO: zumbi fora da porta empurra a cama p/ oeste 6s;
  // bots saem do caminho, so os moveis atras seguram.
  let barricada=null;
  if(opts.barricade){
    const completa=sim.boxes.every(b=>sim.selo(b));
    const apoios=sim.boxes.slice(1).filter(b=>sim.selo(b)).length;
    const camaOk=(opts.shelter51?(sim.box.x+90>=500&&Math.abs(sim.box.y-224)<=45):Math.hypot(sim.box.x-422,sim.box.y-224)<=22)||sim.selo(sim.box);
    const segurando=sim.boxes.slice(1).filter(b=>{
      const eastEdge=b.x+Math.abs(Math.cos(b.angle))*b.w/2+Math.abs(Math.sin(b.angle))*b.h/2;
      return eastEdge>=sim.box.x-90-75&&b.x<sim.box.x-60&&Math.abs(b.y-224)<(opts.shelter51?170:135);}).length;
    const funcional=camaOk&&segurando>=(opts.shelter51?4:3);
    const pre={x:sim.box.x,y:sim.box.y,angle:sim.box.angle};
    const preBoxes=sim.boxes.map(b=>({x:b.x,y:b.y,angle:b.angle,w:b.w,h:b.h,slot:b.slot,selo:sim.selo(b)}));
    const F=params.ext49AssaultForce??180;const braceFrames=[0,0,0,0];
    for(let f=0;f<(opts.shelter51?720:360);f++){
      const cmds=sim.bots.map((b,i)=>{
        if(params.ext58Brace&&i<params.ext58Brace){ // EXEMPLO JOAO: corpo+taco segurando atras da cama
          const bo=params.ext65BraceOff??50;const offs=params.ext58Brace===2?[-bo,bo]:params.ext58Brace===1?[0]:[-75,-25,25,75];const tx=sim.box.x-(params.ext65BraceTx??112),ty=sim.box.y+offs[i%offs.length];
          const vx=tx-b.x,vy=ty-b.y,vl=Math.hypot(vx,vy)||1;
          const push=vl<25?{vx:140,vy:vy*4}:{vx:vx/vl*Math.min(140,vl*3),vy:vy/vl*Math.min(140,vl*3)};
          return{...push,face:0,mode:'segura-corpo-taco'};}
        if(opts.shelter51&&params.ext51Maintain){const pend=sim.boxes.map((bb,k)=>k).filter(k=>!sim.selo(sim.boxes[k]));
          if(pend.length){const tgt=sim.boxes[pend[Math.min(i,pend.length-1)]];
            if(mems[i].alvoIdx!==sim.boxes.indexOf(tgt))mems[i]={alvoIdx:sim.boxes.indexOf(tgt)};
            return controlBarricade(sim,i,params,mems[i],tgt);}}
        const tx=T+55,ty=i%2===0?T+55:H-T-55;
        const vx=tx-b.x,vy=ty-b.y,vl=Math.hypot(vx,vy)||1;
        return{vx:vx/vl*Math.min(140,vl*3),vy:vy/vl*Math.min(140,vl*3),
          face:Math.atan2(sim.box.y-b.y,sim.box.x-b.x),mode:'zumbi-empurra'};});
      sim.bots.forEach((b,i)=>{if(params.ext58Brace&&i<params.ext58Brace&&b.x<sim.box.x&&sim.box.x-b.x<=sim.box.w/2+65&&Math.abs(b.y-sim.box.y)<=sim.box.h/2+28)braceFrames[i]++;});
      sim.boxBody.applyForce(new planck.Vec2(-F,0),
        new planck.Vec2(512/PX,224/PX),true);
      sim.step(cmds);
      if(trace&&f%3===0)tr.push({t:+sim.t.toFixed(2),
        box:[Math.round(sim.box.x),Math.round(sim.box.y),+sim.box.angle.toFixed(3)],
        boxes:sim.boxes.map(b=>[Math.round(b.x),Math.round(b.y),+b.angle.toFixed(3)]),
        sizes:sim.boxes.map(b=>[b.w,b.h]),
        bots:sim.bots.map(b=>[Math.round(b.x),Math.round(b.y),+b.face.toFixed(2)]),
        mode:'zumbi-empurra',centro:Math.round(sim.centro())});
    }
    const disp=Math.hypot(sim.box.x-pre.x,sim.box.y-pre.y);
    barricada={completa,funcional,segurando,apoios,nApoios:sim.boxes.length-1,
      camaSlot:sim.selo(sim.box)||Math.hypot(pre.x-422,pre.y-224)<=22,
      preCentroSlot:Math.round(Math.hypot(pre.x-422,pre.y-224)),
      assaultForce:F,assaultDisp:+disp.toFixed(1),
      assaultAngleDeg:+Math.abs((sim.box.angle-pre.angle)*180/Math.PI).toFixed(1),
      finalCentroSlot:Math.round(Math.hypot(sim.box.x-422,sim.box.y-224)),
      preBoxes,spawnBoxes:sim.boxes.map(b=>({x:b.sx,y:b.sy,angle:b.sang})),tFuncional,camaOkPre:camaOk,braceFrames,braceContato:braceFrames.filter(f=>f>60).length,dispOeste:+(pre.x-sim.box.x).toFixed(1),postBoxes:sim.boxes.map(b=>({x:b.x,y:b.y,angle:b.angle,w:b.w,h:b.h,slot:b.slot,selo:sim.selo(b)})),segura:funcional&&disp<=30};
  }
  const selos=sim.boxes.filter(b=>sim.selo(b)).length;const ok=opts.barricade?!!(barricada&&barricada.segura):(opts.clutterSizes?(params.clutterPick?!!(sim.doorBox&&sim.selo(sim.doorBox)):sim.selo(sim.box)):selos===sim.boxes.length),centro=opts.barricade?barricada.finalCentroSlot:(opts.clutterSizes?sim.centro(sim.doorBox||sim.box):Math.max(...sim.boxes.map(b=>sim.centro(b))));
  const clutterDisp=Math.round(sim.boxes.slice(1).reduce((a,b)=>a+(b.sx!==undefined?Math.hypot(b.x-b.sx,b.y-b.sy):0),0));
  // pontuacao criterios +/-
  const idleTotal=idleSegs.reduce((a,b)=>a+b,0);
  const pontos={
    seloRapidez:selos*(1000+Math.round(Math.max(0,45-sim.t)*50)), // + selo + bonus rapidez
    centro:Math.max(0,400-centro*2),                              // + perto do centro
    tempo:-Math.round(sim.t*30),                                  // - tempo forte
    giro:-Math.round(giroMax*15),                                 // - giro descontrolado
    contato:Math.min(60,sim.contacts*2),                          // + contato util (teto)
    loop:-sim.loopPen*110,                                        // - loop/travado
    canto:(opts.cornerWest||opts.corner)?(tSaiCanto===null?-800:Math.round(Math.max(0,25-tSaiCanto)*140)):0,
    longe:(!ok&&centro>200)?-150:0,                              // - nem chegou perto
    idle:-Math.min(450,Math.round(idleTotal*IDLE_PTS_S)),                       // - PARADO c/ acao: -200/s por bot
    stall:-Math.min(360,Math.round(stallSegs*STALL_PTS_S))};                    // - caixa sem progresso: -90/s apos 2,5s
  const score=Object.values(pontos).reduce((a,b)=>a+b,0);
  return{seed,ok,selos,centro:Math.round(centro),minCentro:Math.round(minCentro),
    t:+sim.t.toFixed(1),score,pontos,idleSegs:idleSegs.map(v=>+v.toFixed(2)),
    idleTotal:+idleTotal.toFixed(2),stallSegs:+stallSegs.toFixed(2),
    contacts:sim.contacts,loops:sim.loopPen,
    giroMax:+giroMax.toFixed(2),tSaiCanto,spawn:sim.spawn,wallSide:sim.wallSide||null,modes,
    falso:false,barricada,boxesFinal:sim.boxes.map(b=>({x:b.x,y:b.y,angle:b.angle,w:b.w,h:b.h,slot:b.slot||null})),
    clutterDisp,ext78Stats:sim.ext78?{disparos:sim.ext78.disparos,endireitou:sim.ext78.endireitou,attempts:sim.ext78.attempts}:{disparos:0,endireitou:0,attempts:0},clearCount:sim.clearCount||0,nBoxes:sim.boxes.length,cunhaAcion,ext28Acion,ext30Acion,ext35Acion,ext38Acion,ext39Acion,leaseLib:sim.leaseLib??0,maxGapW:+maxGapW.toFixed(1),maxDx:Math.round(maxDx),angFaixaDeg:Math.round((angMax-angMin)*180/Math.PI),finalGapW:+(sim.box.x-(Math.abs(Math.cos(sim.box.angle))*64+Math.abs(Math.sin(sim.box.angle))*28)-64).toFixed(1),cunhaFrames,cunhaModos,final:{x:Math.round((sim.doorBox||sim.box).x),y:Math.round((sim.doorBox||sim.box).y),angle:+(sim.doorBox||sim.box).angle.toFixed(3)},finalRaw:{x:(sim.doorBox||sim.box).x,y:(sim.doorBox||sim.box).y,angle:(sim.doorBox||sim.box).angle},trace:trace?tr:undefined};}
module.exports={Sim,control,episodio,BASE,DOOR,W,H,T,WALLS,mulberry32,clamp};
