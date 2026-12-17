// Coop2 anti-interferência — camada de coordenação apenas.
// Física intacta: CoopEnv.step, HUMAN/BOX/BAT, Etapa10A e BEST reusados sem alteração.
// 'atual' replica runEpisode original (verificado por igualdade em seeds fixas);
// 'anti' liga: exclusão de slot (hold fora da zona final), consolidação pós-entrega
// (centraliza caixa entregue p/ liberar slot vizinho), ocioso sai da área de slots,
// yield entre ajudantes, takeover de caixa estagnada pelo ocioso, slot dinâmico
// re-otimizado a cada atribuição e obstáculos A* só com caixas entregues.
'use strict';
const {mulberry32,clamp,dist,ARENA,HUMAN}=require('../etapa5_box_transport_env.js');
const {Etapa10AAgent}=require('../etapa10a_posicionamento.js');
const {ROOMS,makeScenario,leaderChoose,CoopEnv,BEST}=require('./coop2_env.js');

const ATUAL={consolidateR:0,consolidateMaxT:0,slotExclusionR:0,finalApproachR:0,
  holdMaxT:0,idleExit:false,yieldR:0,obstacles:'all',dynamicSlot:false,
  stallReplanT:20,takeoverStallT:0,slotObstacles:false,deepFirstW:0,
  assistStallT:0,assistMaxSlotDist:1e9,clearBlocker:false,takeoverMaxPerBox:99};
const ANTI={consolidateR:26,consolidateMaxT:10,slotExclusionR:320,finalApproachR:190,
  holdMaxT:15,idleExit:true,yieldR:85,obstacles:'delivered',dynamicSlot:true,
  stallReplanT:12,takeoverStallT:10,slotObstacles:false};

// v2 (abl1 dev): hold largo e stall12 prejudicaram; vencedores idle/takeover,
// obstáculos-só-entregues, slot dinâmico, consolidação neutra c/ off-center menor.
const ANTI_V2={...ANTI,slotExclusionR:0,finalApproachR:0,holdMaxT:0,stallReplanT:20};
// FINAL (abl3-5 dev fixo 60 seeds): so mecanismos com ganho pareado.
// Hold/exclusao larga, yield, dynSlot e takeover foram testados e rejeitados.
const ANTI_FINAL={...ATUAL,obstacles:'delivered',consolidateR:26,consolidateMaxT:10,
  idleExit:true,assistStallT:8};
// FINAL2 (abl6 dev120): assist so perto do slot (<=250) — assist irrestrito
// gerava closeT/colisoes e nao generalizou na validacao 950k (+1.3pp fixo).
const ANTI_FINAL2={...ANTI_FINAL,assistMaxSlotDist:250};
const ROOM_BOUNDS={'esquerda':{x:[60,390],y:[60,580]},
  'direita-cima':{x:[510,840],y:[60,260]},'direita-baixo':{x:[510,840],y:[380,580]}};
const ZONES=[{x:[90,360],y:[80,560]},{x:[540,820],y:[70,250]},{x:[540,820],y:[390,570]}];

// Spawn variável: mesmas paredes/gap da seed (pareado), mas zonas das caixas
// sorteadas por caixa e agentes nascem em cômodos/posições sorteados.
function makeScenarioVar(seed,nBoxes=4,balanced=false){
  const base=makeScenario(seed,nBoxes);
  const rnd=mulberry32((seed^0x9e3779b9)*2654435761>>>0);
  // balanced: contagens por cômodo {2,1,1} permutadas (dificuldade ~fixo);
  // senão zona sorteada por caixa (pode concentrar 3-4 longe do abrigo)
  let zoneIdx=null;
  if(balanced){zoneIdx=[0,0,1,2].slice(0,nBoxes);
    const perm=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(rnd()*(i+1));
      [perm[i],perm[j]]=[perm[j],perm[i]];}
    zoneIdx=zoneIdx.map(z=>perm[z]);
    for(let i=zoneIdx.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));
      [zoneIdx[i],zoneIdx[j]]=[zoneIdx[j],zoneIdx[i]];}}
  const boxes=[];
  for(let i=0;i<nBoxes;i++){const z=ZONES[balanced?zoneIdx[i]:Math.floor(rnd()*3)];
    let p,tries=0;
    do{p={x:z.x[0]+rnd()*(z.x[1]-z.x[0]),y:z.y[0]+rnd()*(z.y[1]-z.y[1])};tries++;}
    while(tries<50&&boxes.some(b=>dist(b,p)<110));
    boxes.push(p);}
  const roomIds=Object.keys(ROOM_BOUNDS),agents=[];
  for(let i=0;i<2;i++){let p,tries=0;
    do{const b=ROOM_BOUNDS[roomIds[Math.floor(rnd()*3)]];
      p={x:b.x[0]+rnd()*(b.x[1]-b.x[0]),y:b.y[0]+rnd()*(b.y[1]-b.y[0])};tries++;}
    while(tries<50&&(agents.some(a=>dist(a,p)<90)||boxes.some(bx=>dist(bx,p)<100)));
    agents.push(p);}
  return {...base,boxes,agents,spawn:'variavel'};}
function makeScenarioVarAgents(seed){
  const base=makeScenario(seed),scen=makeScenarioVar(seed);
  return {...base,agents:scen.agents,spawn:'variavel3'};
}

function regionOf(p){return p.x<450?'L':(p.y<320?'RT':'RB');}
function gapXOf(scen){
  const seg=scen.walls.filter(w=>Math.abs(w.y-320)<1)
    .map(w=>[w.x-w.w/2,w.x+w.w/2]).sort((a,b)=>a[0]-b[0]);
  let lo=450;for(const [a,b] of seg){if(a>lo+10)return (lo+a)/2;lo=Math.max(lo,b);}
  return (lo+900)/2;
}
// Waypoints entre cômodos (portas conhecidas); dentro do cômodo, linha reta.
function routeWaypoints(scen,from,to){
  const rf=regionOf(from),rt=regionOf(to),gx=gapXOf(scen),gy=scen.gap.y;
  if(rf===rt)return [to];
  const pts=[];
  if(rf==='L'){pts.push({x:450,y:gy});
    if(rt!==(gy<320?'RT':'RB'))pts.push({x:gx,y:320});}
  else if(rt==='L'){if(rf!==(gy<320?'RT':'RB'))pts.push({x:gx,y:320});
    pts.push({x:450,y:gy});}
  else pts.push({x:gx,y:320});
  pts.push(to);return pts;
}
function moveToward(scen,agent,target){
  const wp=routeWaypoints(scen,agent,target)[0];
  const dx=wp.x-agent.x,dy=wp.y-agent.y,l=Math.hypot(dx,dy);
  if(l<12)return {vx:0,vy:0,face:agent.face,arrived:dist(agent,target)<24};
  const sp=HUMAN.speed*Math.min(1,l/60+0.35);
  return {vx:dx/l*sp,vy:dy/l*sp,face:Math.atan2(dy,dx),arrived:false};
}
// Ponto de espera: canto/borda do abrigo longe dos slots e da caixa ativa.
function stagingPoint(room,agent,activeBox){
  const b=ROOM_BOUNDS[room.id],slots=room.slots.map(s=>({x:s[0],y:s[1]}));
  const cands=[];
  for(const x of [b.x[0],(b.x[0]+b.x[1])/2,b.x[1]])
    for(const y of [b.y[0],(b.y[0]+b.y[1])/2,b.y[1]])cands.push({x,y});
  let best=null,bs=-1e18;
  for(const c of cands){
    const dSlot=Math.min(...slots.map(s=>dist(c,s)));
    if(dSlot<110)continue;
    const dBox=activeBox?dist(c,activeBox):300;
    const score=Math.min(dSlot,260)+0.3*Math.min(dBox,320)-0.25*dist(agent,c);
    if(score>bs){bs=score;best=c;}
  }
  return best||{x:room.cx,y:room.cy};
}

function runEpisodeAnti(seed,opts={}){
  const weights=opts.weights||{wDist:1,wEntr:0.15,wArea:0.1};
  const cfg={...(opts.variant==='anti'?ANTI:opts.variant==='anti2'?ANTI_V2:opts.variant==='antiFinal'?ANTI_FINAL:opts.variant==='antiFinal2'?ANTI_FINAL2:ATUAL),
    ...(opts.flags||{})};
  const maxT=opts.maxT||150;
  const scen=opts.spawn==='variavel'?makeScenarioVar(seed)
    :opts.spawn==='variavel2'?makeScenarioVar(seed,4,true)
    :opts.spawn==='variavel3'?makeScenarioVarAgents(seed):makeScenario(seed);
  const room=leaderChoose(scen,weights).room;
  const env=new CoopEnv(scen,2);
  const slots=room.slots.map(s=>({x:s[0],y:s[1]}));
  if(!cfg.dynamicSlot){ // permutação fixa original
    let bestPerm=null,bestCost=1e18;
    const perm=(arr,l)=>{if(l===arr.length){
        const c=arr.reduce((a,si,i)=>a+dist(env.boxes[i],slots[si]),0);
        if(c<bestCost){bestCost=c;bestPerm=[...arr];}return;}
      for(let i=l;i<arr.length;i++){[arr[l],arr[i]]=[arr[i],arr[l]];
        perm(arr,l+1);[arr[l],arr[i]]=[arr[i],arr[l]];}};
    perm(slots.map((_,i)=>i),0);
    env.boxes.forEach((b,i)=>b.slot=slots[bestPerm[i]]);
  }
  // Slot dinâmico: a cada atribuição, permutação ótima caixas restantes -> slots
  // livres (entregues reservam o seu), com penalidade p/ slot bloqueado por
  // caixa entregue fora do centro. Só o slot da caixa atribuída é fixado.
  const freeSlots=()=>slots.filter(s=>!env.boxes.some(b=>b.done&&b.slot===s)
    &&!env.boxes.some(b=>!b.done&&b.claimedBy>=0&&b.slot===s));
  const chooseSlot=(boxIdx)=>{
    const rest=env.boxes.map((b,i)=>i).filter(i=>!env.boxes[i].done&&
      (i===boxIdx||env.boxes[i].claimedBy<0));
    const free=freeSlots().concat(env.boxes[boxIdx].slot?[env.boxes[boxIdx].slot]:[])
      .filter((s,i,a)=>a.indexOf(s)===i);
    if(!free.length)return slots[0];
    const blocked=s=>env.boxes.some(b=>b.done&&b.slot!==s&&dist(b,s)<78)?260:0;
    let best=null,bestCost=1e18;
    const idx=free.map((_,i)=>i);
    const perm=(arr,l)=>{if(l===Math.min(arr.length,rest.length)){
        let c=0;for(let k=0;k<Math.min(arr.length,rest.length);k++)
          c+=dist(env.boxes[rest[k]],free[arr[k]])+blocked(free[arr[k]]);
        if(c<bestCost){bestCost=c;best=[...arr];}return;}
      for(let i=l;i<arr.length;i++){[arr[l],arr[i]]=[arr[i],arr[l]];
        perm(arr,l+1);[arr[l],arr[i]]=[arr[i],arr[l]];}};
    perm(idx,0);
    return free[best[rest.indexOf(boxIdx)]];
  };
  const helpers=env.agents.map(()=>({ctrl:null,boxIdx:-1,stallT:0,lastBoxPos:null,
    phase:'work',phaseT:0,stage:null,stageT:0}));
  let replans=0,assignments=0,takeovers=0;
  const diag={idleInShelterT:0,bothInShelterT:0,closeT:0,holdT:0,yieldT:0,
    consolidateT:0,slotBlockedT:0,deliveredOffCenter:[]};
  const obstaclesFor=(idx)=>{
    let obs=env.walls.slice();
    env.boxes.forEach((b,i)=>{if(i===idx)return;
      if(cfg.obstacles==='all'||b.done)obs.push({x:b.x,y:b.y,w:56,h:56});});
    if(cfg.slotObstacles)env.boxes.forEach((b,i)=>{
      if(i!==idx&&b.slot&&!b.done&&b.claimedBy>=0)
        obs.push({x:b.slot.x,y:b.slot.y,w:56,h:56});});
    return obs;
  };
  const newCtrl=(hi,idx)=>new Etapa10AAgent(BEST,obstaclesFor(idx),ARENA,env.boxes[idx].slot);
  const assign=(hi)=>{
    const a=env.agents[hi];let best=-1,bd=1e18;
    env.boxes.forEach((b,i)=>{
      if(b.done||(b.claimedBy>=0&&b.claimedBy!==hi))return;
      const slotEst=b.slot||slots.reduce((m,s)=>dist(b,s)<dist(b,m)?s:m,slots[0]);
      const d=dist(a,b)+0.5*dist(b,slotEst)-(cfg.deepFirstW||0)*dist(slotEst,scen.gap);
      if(d<bd){bd=d;best=i;}
    });
    const h=helpers[hi];
    if(best<0){h.boxIdx=-1;h.ctrl=null;h.phase='idle';h.stage=null;return;}
    env.boxes[best].claimedBy=hi;assignments++;
    if(cfg.dynamicSlot)env.boxes[best].slot=chooseSlot(best);
    h.boxIdx=best;h.phase='work';h.phaseT=0;h.ctrl=newCtrl(hi,best);
    h.lastBoxPos={x:env.boxes[best].x,y:env.boxes[best].y};h.stallT=0;
  };
  helpers.forEach((_,hi)=>assign(hi));
  const inShelter=p=>{const b=ROOM_BOUNDS[room.id];
    return p.x>=b.x[0]-40&&p.x<=b.x[1]+40&&p.y>=b.y[0]-40&&p.y<=b.y[1]+40;};
  while(env.t<maxT&&!env.success()){
    // quem está em aproximação final (prioridade de slot): caixa mais perto do slot
    let placer=-1,pd=1e18;
    if(cfg.slotExclusionR>0)helpers.forEach((h,hi)=>{
      if(h.boxIdx<0)return;const b=env.boxes[h.boxIdx];
      if(b.done&&h.phase!=='consolidate')return;
      const d=dist(b,b.slot);
      if(d<=cfg.finalApproachR&&d<pd){pd=d;placer=hi;}
    });
    // takeover: ocioso assume caixa estagnada do outro (que sai da área)
    if(cfg.takeoverStallT>0){
      const idle=helpers.findIndex(h=>h.boxIdx<0);
      if(idle>=0){const other=1-idle,oh=helpers[other];
        if(oh.boxIdx>=0&&oh.stallT>cfg.takeoverStallT&&!env.boxes[oh.boxIdx].done&&
           (env.boxes[oh.boxIdx].takeovers||0)<(cfg.takeoverMaxPerBox??99)&&
           dist(env.agents[idle],env.boxes[oh.boxIdx])<dist(env.agents[other],env.boxes[oh.boxIdx])+160){
          env.boxes[oh.boxIdx].takeovers=(env.boxes[oh.boxIdx].takeovers||0)+1;
          const idx=oh.boxIdx;env.boxes[idx].claimedBy=idle;takeovers++;
          helpers[idle].boxIdx=idx;helpers[idle].phase='work';helpers[idle].phaseT=0;
          helpers[idle].ctrl=newCtrl(idle,idx);
          helpers[idle].lastBoxPos={x:env.boxes[idx].x,y:env.boxes[idx].y};
          helpers[idle].stallT=0;
          oh.boxIdx=-1;oh.ctrl=null;oh.phase='idle';oh.stage=null;oh.stallT=0;
        }}
    }
    // ocioso util: limpa caixa entregue bloqueando slot restante, ou assiste
    // caixa estagnada do outro (so tarde, quando nao ha caixa livre p/ ele)
    if(cfg.clearBlocker||cfg.assistStallT>0){
      const idle=helpers.findIndex(h=>h.boxIdx<0);
      if(idle>=0){const ih=helpers[idle],oh2=helpers[1-idle];
        let target=-1,phase=null;
        if(cfg.clearBlocker){
          let bd=-1;
          env.boxes.forEach((b,i)=>{if(!b.done||!b.slot)return;
            const blocks=env.boxes.some(o=>!o.done&&o.slot&&o.slot!==b.slot&&dist(b,o.slot)<92);
            if(blocks&&dist(b,b.slot)>26&&dist(b,b.slot)>bd){bd=dist(b,b.slot);target=i;}});
          if(target>=0)phase='clear';
        }
        if(target<0&&cfg.assistStallT>0&&oh2.boxIdx>=0&&
           oh2.stallT>cfg.assistStallT&&!env.boxes[oh2.boxIdx].done&&
           dist(env.boxes[oh2.boxIdx],env.boxes[oh2.boxIdx].slot)<=(cfg.assistMaxSlotDist??1e9)){
          target=oh2.boxIdx;phase='assist';}
        if(target>=0){ih.boxIdx=target;ih.phase=phase;ih.phaseT=0;ih.aux=true;
          ih.ctrl=newCtrl(idle,target);
          ih.auxStart={x:env.boxes[target].x,y:env.boxes[target].y};}
      }
    }
    const cmds=helpers.map((h,hi)=>{
      const me=env.agents[hi],other=env.agents[1-hi],oh=helpers[1-hi];
      if(h.aux&&h.boxIdx>=0){
        const b=env.boxes[h.boxIdx];h.phaseT+=env.dt;
        const freeBox=env.boxes.some(x=>!x.done&&x.claimedBy<0);
        const doneAux=freeBox||h.phaseT>12||
          (h.phase==='clear'&&dist(b,b.slot)<=26)||
          (h.phase==='assist'&&(b.done||dist(b,h.auxStart)>60));
        if(doneAux){h.aux=false;h.boxIdx=-1;h.ctrl=null;h.phase='idle';h.stage=null;
          assign(hi);
          if(h.boxIdx<0)return cfg.idleExit&&h.stage?moveToward(scen,me,h.stage)
            :{vx:0,vy:0,face:me.face};}
        else{diag[h.phase==='clear'?'consolidateT':'yieldT']+=env.dt;
          const shim={agent:me,box:b,dest:b.slot,dt:env.dt,s:{gap:null}};
          return h.ctrl.act(shim);}
      }
      // consolidação: caixa entregue fora do centro continua sendo centralizada
      if(h.boxIdx>=0&&env.boxes[h.boxIdx].done){
        const b=env.boxes[h.boxIdx];
        if(cfg.consolidateR>0&&h.phase!=='consolidate'&&dist(b,b.slot)>cfg.consolidateR){
          h.phase='consolidate';h.phaseT=0;
          diag.deliveredOffCenter.push(Math.round(dist(b,b.slot)));
        }
        if(h.phase==='consolidate'){
          h.phaseT+=env.dt;diag.consolidateT+=env.dt;
          if(dist(b,b.slot)<=cfg.consolidateR||h.phaseT>cfg.consolidateMaxT){
            h.phase='work';assign(hi);
          }else{
            const shim={agent:me,box:b,dest:b.slot,dt:env.dt,s:{gap:null}};
            return h.ctrl.act(shim);
          }
        }else assign(hi);
      }
      if(h.boxIdx<0){ // ocioso
        if(inShelter(me))diag.idleInShelterT+=env.dt;
        if(!cfg.idleExit)return {vx:0,vy:0,face:me.face};
        h.stageT-=env.dt;
        if(!h.stage||h.stageT<=0){
          const ab=oh.boxIdx>=0?env.boxes[oh.boxIdx]:null;
          h.stage=stagingPoint(room,me,ab);h.stageT=3;}
        if(dist(me,h.stage)<24)return {vx:0,vy:0,face:me.face};
        return moveToward(scen,me,h.stage);
      }
      const box=env.boxes[h.boxIdx];
      if(h.lastBoxPos&&dist(box,h.lastBoxPos)>20){
        h.lastBoxPos={x:box.x,y:box.y};h.stallT=0;}
      else{h.stallT+=env.dt;
        if(h.stallT>cfg.stallReplanT){replans++;h.stallT=0;
          h.ctrl=newCtrl(hi,h.boxIdx);
          h.lastBoxPos={x:box.x,y:box.y};}}
      // exclusão de slot: outro em aproximação final e eu ainda fora da zona
      // final -> seguro fora (recuo p/ staging), sem entrar no abrigo/slot dele
      if(placer>=0&&placer!==hi&&oh.boxIdx>=0&&env.boxes[oh.boxIdx].slot&&
         dist(box,box.slot)>140&&
         dist(box,env.boxes[oh.boxIdx].slot)<cfg.slotExclusionR){
        if(h.phase!=='hold'){h.phase='hold';h.phaseT=0;h.stage=null;}
        h.phaseT+=env.dt;diag.holdT+=env.dt;
        if(h.phaseT<=cfg.holdMaxT){
          if(!h.stage)h.stage=stagingPoint(room,me,env.boxes[oh.boxIdx]);
          // recua só se estiver perto da caixa/slot alheio; senão fica parado
          if(dist(me,env.boxes[oh.boxIdx].slot)<cfg.slotExclusionR&&
             dist(me,h.stage)>=24)return moveToward(scen,me,h.stage);
          return {vx:0,vy:0,face:Math.atan2(box.y-me.y,box.x-me.x)};
        }
        h.phase='work'; // timeout anti-deadlock: prossegue
      }else if(h.phase==='hold')h.phase='work';
      // yield: perto do outro, quem não está empurrando sai da frente;
      // ambos empurrando e muito perto -> menor prioridade para
      if(cfg.yieldR>0&&dist(me,other)<cfg.yieldR&&oh.boxIdx>=0&&!oh.aux&&oh.boxIdx!==h.boxIdx){
        const iPush=dist(me,box)<95,oPush=dist(other,env.boxes[oh.boxIdx])<95;
        if(oPush&&!iPush){
          diag.yieldT+=env.dt;
          const dx=me.x-other.x,dy=me.y-other.y,l=Math.hypot(dx,dy)||1;
          const target={x:clamp(me.x+dx/l*110,40,860),y:clamp(me.y+dy/l*110,40,600)};
          return moveToward(scen,me,target);
        }
        if(iPush&&oPush&&dist(me,other)<58&&
           dist(box,box.slot)>dist(env.boxes[oh.boxIdx],env.boxes[oh.boxIdx].slot)){
          diag.yieldT+=env.dt;return {vx:0,vy:0,face:me.face};
        }
      }
      const shim={agent:me,box,dest:box.slot,dt:env.dt,s:{gap:null}};
      return h.ctrl.act(shim);
    });
    // diagnósticos de interferência
    if(env.agents.every(inShelter))diag.bothInShelterT+=env.dt;
    if(dist(env.agents[0],env.agents[1])<70)diag.closeT+=env.dt;
    if(env.boxes.some(b=>!b.done&&b.slot&&env.boxes.some(o=>o.done&&o.slot!==b.slot&&dist(o,b.slot)<78)))
      diag.slotBlockedT+=env.dt;
    env.step(cmds);
  }
  const off=env.boxes.filter(b=>b.done&&b.slot).map(b=>dist(b,b.slot));
  return {seed,variant:opts.variant||'atual',spawn:opts.spawn||'fixo',shelter:room.id,
    success:env.success(),delivered:env.delivered(),nBoxes:env.boxes.length,
    time:+env.t.toFixed(2),collisions:env.collisions,
    pathLen:Math.round(env.agents.reduce((a,x)=>a+x.pathLen,0)),
    assignments,replans,takeovers,
    diag:{idleInShelterT:+diag.idleInShelterT.toFixed(1),
      bothInShelterT:+diag.bothInShelterT.toFixed(1),closeT:+diag.closeT.toFixed(1),
      holdT:+diag.holdT.toFixed(1),yieldT:+diag.yieldT.toFixed(1),
      consolidateT:+diag.consolidateT.toFixed(1),
      slotBlockedT:+diag.slotBlockedT.toFixed(1),
      deliveredOffCenterAvg:off.length?+(off.reduce((a,x)=>a+x,0)/off.length).toFixed(1):null}};
}
module.exports={ATUAL,ANTI,ANTI_V2,ANTI_FINAL,ANTI_FINAL2,makeScenarioVar,makeScenarioVarAgents,runEpisodeAnti,stagingPoint,routeWaypoints};
if(require.main===module){
  const {runEpisode}=require('./coop2_env.js');
  // replicação 'atual' == original (spawn fixo)
  let ok=true;
  for(let i=0;i<8;i++){const s=310000+i;
    const a=runEpisode(s,undefined,'coop'),b=runEpisodeAnti(s,{variant:'atual'});
    const eq=a.success===b.success&&a.delivered===b.delivered&&a.time===b.time&&a.collisions===b.collisions;
    console.log(s,'orig',a.success,a.delivered,a.time,a.collisions,'| atual',b.success,b.delivered,b.time,b.collisions,eq?'EQ':'DIFF');
    if(!eq)ok=false;}
  console.log('REPLICACAO',ok?'OK':'FALHOU');
  for(const spawn of ['fixo','variavel'])for(const variant of ['atual','anti']){
    const t=Date.now();let succ=0,del=0;
    for(let i=0;i<10;i++){const r=runEpisodeAnti(310000+i,{variant,spawn});
      succ+=r.success;del+=r.delivered;}
    console.log(spawn,variant,'succ',succ+'/10 del',del,'eps/s',(10/((Date.now()-t)/1000)).toFixed(2));}
}
