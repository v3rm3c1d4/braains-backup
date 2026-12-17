// DAgger direto no mapa real Two Houses (lab isolado, fisica intacta).
// Aluno MLP 27-32-16-4 (parte de dagger_r3, anterior 35% mapa real;
// geodesico 14% rejeitado). Professor: Etapa12 A*+v2 (97,5%).
// Aluno visita estados (rollout proprio), professor-sombra rotula cada
// passo; agrega e retreina. Cenario identico teste_mapa_real: caixa rua
// central -> porta norte (11,25)/sul (13,42), agente 170px, sucesso
// centro caixa <=42px, limite avaliacao 120s. Sensores 27 identicos.
// Meta: geral >=90%, norte/sul >=85% em seeds ineditas pareadas.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {mulberry32,clamp,dist,HUMAN,BOX}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {DOORS,wallAABBs,debris,W,H,T}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
const {FastEnvB}=require(path.join(ROOT,'etapa5/etapa12_env_fast.js'));
const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
const {PlannerAgent}=require(path.join(ROOT,'etapa5/etapa5_planejador_astar.js'));
const ARCH=[27,64,64,4];
const GENES=(()=>{let n=0;for(let i=0;i<3;i++)n+=ARCH[i]*ARCH[i+1]+ARCH[i+1];return n;})();
const LAYERS=[];{let o=0;for(let i=0;i<3;i++){LAYERS.push({w:o,b:o+ARCH[i]*ARCH[i+1],inn:ARCH[i],out:ARCH[i+1]});o+=ARCH[i]*ARCH[i+1]+ARCH[i+1];}}
function forward(genome,input,out){
  let cur=input;
  for(let li=0;li<3;li++){const L=LAYERS[li],next=li===2?out:new Float32Array(L.out);
    for(let j=0;j<L.out;j++){let sum=genome[L.b+j];const base=L.w+j*L.inn;
      for(let i=0;i<L.inn;i++)sum+=genome[base+i]*cur[i];
      next[j]=Math.tanh(sum);}
    cur=next;}
  return out;
}
const {forward:forwardOld}=require(path.join(ROOT,'neural/neural_mlp.js'));
const {rayAABB}=require(path.join(ROOT,'neural/neural_sensors.js'));
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const OBSTACLES=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const hashFile=f=>sha(fs.readFileSync(f));

function senseReal(env,out,wp){
  const a=env.agent,b=env.box,d=wp||env.dest,near=env.near(a,450);
  for(let i=0;i<8;i++){
    const ang=a.face+i*Math.PI/4,dx=Math.cos(ang),dy=Math.sin(ang);
    let t=Infinity;
    if(dx>1e-9)t=Math.min(t,(W*T-a.x)/dx);else if(dx<-1e-9)t=Math.min(t,-a.x/dx);
    if(dy>1e-9)t=Math.min(t,(H*T-a.y)/dy);else if(dy<-1e-9)t=Math.min(t,-a.y/dy);
    for(const w of near)t=Math.min(t,rayAABB(a.x,a.y,dx,dy,w.x,w.y,w.w/2,w.h/2));
    t=Math.min(t,rayAABB(a.x,a.y,dx,dy,b.x,b.y,BOX.half,BOX.half));
    out[i]=clamp(t/400,0,1);
  }
  const bcx=b.x-a.x,bcy=b.y-a.y,bd=Math.hypot(bcx,bcy)||1;
  out[8]=clamp(bcx/600,-1,1);out[9]=clamp(bcy/600,-1,1);out[10]=clamp(bd/700,0,1);
  const dcx=d.x-b.x,dcy=d.y-b.y,dd=Math.hypot(dcx,dcy)||1;
  out[11]=clamp(dcx/1200,-1,1);out[12]=clamp(dcy/1200,-1,1);out[13]=clamp(dd/1500,0,1);
  out[14]=clamp((d.x-a.x)/1200,-1,1);out[15]=clamp((d.y-a.y)/1200,-1,1);
  const wpx=wp?wp.x:d.x,wpy=wp?wp.y:d.y;
  out[16]=clamp((wpx-b.x)/300,-1,1);out[17]=clamp((wpy-b.y)/300,-1,1);
  out[18]=clamp(Math.hypot(wpx-b.x,wpy-b.y)/400,0,1);
  out[19]=clamp(a.vx/140,-1,1);out[20]=clamp(a.vy/140,-1,1);
  out[21]=clamp(b.vx/140,-1,1);out[22]=clamp(b.vy/140,-1,1);
  const relBox=Math.atan2(bcy,bcx)-a.face;
  out[23]=Math.sin(relBox);out[24]=Math.cos(relBox);
  const relPush=Math.atan2(dcy,dcx)-a.face;
  out[25]=Math.sin(relPush);out[26]=Math.cos(relPush);
}
function targetFromPath(pathCells,box,dest){
  let target=dest;
  if(pathCells&&pathCells.length>1){
    let bi=0,bd=1e18;
    for(let i=0;i<pathCells.length;i++){const d=dist(box,pathCells[i]);
      if(d<bd){bd=d;bi=i;}}
    let acc=0;target=pathCells[pathCells.length-1];
    for(let i=bi;i<pathCells.length-1;i++){
      acc+=dist(pathCells[i],pathCells[i+1]);
      if(acc>=160){target=pathCells[i+1];break;}}
  }
  return target;
}
function scenario(seed){
  const rnd=mulberry32(seed),dest=DOORS[seed%2];let boxC;
  do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),
                  y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  return {seed,dest,boxC,agentPos,orientacao:seed%2===0?'norte':'sul'};
}
function makeEnv(s){
  return new FastEnvB({x:s.boxC.x-28,y:s.boxC.y-28,width:56,height:56},
    {...s.dest},s.agentPos,OBSTACLES);
}
function studentCmd(genome,env,input,out,wp){
  senseReal(env,input,wp);forward(genome,input,out);
  let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
  const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
  return {vx,vy,face:Math.atan2(out[3],out[2])};
}
class NeuralInner{
  constructor(genome){this.genome=genome;this.state='align';this.stuckTimer=0;
    this.input=new Float32Array(27);this.out=new Float32Array(4);this.lastBox=null;}
  act(env){
    senseReal(env,this.input,env.dest);
    forward(this.genome,this.input,this.out);
    let vx=this.out[0]*HUMAN.speed,vy=this.out[1]*HUMAN.speed;
    const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
    const d=dist(env.agent,env.box);
    this.state=d<110?'push':'align';
    return {vx,vy,face:Math.atan2(this.out[3],this.out[2])};
  }
}
class StudentAgent extends Etapa12Agent{
  constructor(genome,dest){
    super(v2,OBSTACLES,{w:W*T,h:H*T},dest);
    this.inner=new NeuralInner(genome);
  }
}
// coleta hierarquica: posicionamento/supervisor deterministicos (iguais
// professor), rede = motor inner. Amostras so fase inner (mode push, sem sup).
// coleta: policy expert|student; professor-sombra rotula sempre
function collectEp(seed,policy,genome,maxSec,beta,rnd){
  const s=scenario(seed),env=makeEnv(s);
  const teacher=new Etapa12Agent(v2,OBSTACLES,{w:W*T,h:H*T},{x:s.dest.x,y:s.dest.y});
  const student=policy==='student'?new StudentAgent(genome,{x:s.dest.x,y:s.dest.y}):null;
  const input=new Float32Array(27),samples=[];
  let steps=0;const MAX=maxSec*60;
  while(steps<MAX&&dist(env.box,s.dest)>42){
    const tCmd=teacher.act(env);env.dest={...s.dest};
    let cmd=tCmd;
    if(student){
      const sCmd=student.act(env);env.dest={...s.dest};
      cmd=(beta>0&&rnd()<beta)?tCmd:sCmd;
      if(steps%3===0&&student.mode==='push'&&!student.sup&&teacher.mode==='push'&&!teacher.sup){
        const wp=targetFromPath(student.pathCells,env.box,s.dest);
        senseReal(env,input,wp);
        samples.push(Float32Array.from(input),new Float32Array([
          tCmd.vx/HUMAN.speed*0.95,tCmd.vy/HUMAN.speed*0.95,
          Math.cos(tCmd.face),Math.sin(tCmd.face)]));
      }
    }else if(steps%3===0&&teacher.mode==='push'&&!teacher.sup){
      const wp=targetFromPath(teacher.pathCells,env.box,s.dest);
      senseReal(env,input,wp);
      samples.push(Float32Array.from(input),new Float32Array([
        tCmd.vx/HUMAN.speed*0.95,tCmd.vy/HUMAN.speed*0.95,
        Math.cos(tCmd.face),Math.sin(tCmd.face)]));
    }
    env.step(cmd);steps++;
  }
  return {samples,success:dist(env.box,s.dest)<=42,orientacao:s.orientacao,time:steps/60};
}
// augmentacao espelho fy (mundo espelhado, sensores/acao consistentes)
function flipY(x,y){
  const nx=new Float32Array(27),ny=new Float32Array(4);
  for(let i=0;i<8;i++)nx[(8-i)%8]=x[i];
  nx.set(x.subarray(8));for(const i of[9,12,15,17,20,22,23,25])nx[i]=-x[i];
  ny[0]=y[0];ny[1]=-y[1];ny[2]=y[2];ny[3]=-y[3];
  return [nx,ny];
}
function collectSet(policy,genome,seedBase,n,maxSec,beta){
  const rnd=mulberry32(seedBase^0x9e37),X=[],Y=[];let succ=0;
  const porOri={norte:[0,0],sul:[0,0]};
  for(let i=0;i<n;i++){
    const r=collectEp(seedBase+i,policy,genome,maxSec,beta||0,rnd);
    succ+=r.success?1:0;porOri[r.orientacao][1]++;porOri[r.orientacao][0]+=r.success?1:0;
    for(let j=0;j<r.samples.length;j+=2){
      X.push(r.samples[j]);Y.push(r.samples[j+1]);
      const [fx,fy]=flipY(r.samples[j],r.samples[j+1]);X.push(fx);Y.push(fy);
    }
  }
  const x=new Float32Array(X.length*27),y=new Float32Array(Y.length*4);
  X.forEach((v,i)=>x.set(v,i*27));Y.forEach((v,i)=>y.set(v,i*4));
  return {x,y,n:X.length,rolloutSuccess:+(100*succ/n).toFixed(1),
    norte:+(100*porOri.norte[0]/porOri.norte[1]).toFixed(1),
    sul:+(100*porOri.sul[0]/porOri.sul[1]).toFixed(1),episodes:n};
}
function concatData(a,b){
  const x=new Float32Array(a.x.length+b.x.length),y=new Float32Array(a.y.length+b.y.length);
  x.set(a.x);x.set(b.x,a.x.length);y.set(a.y);y.set(b.y,a.y.length);
  return {x,y,n:a.n+b.n};
}
function subsample(data,cap,rnd){
  if(data.n<=cap)return data;
  const x=new Float32Array(cap*27),y=new Float32Array(cap*4);
  for(let i=0;i<cap;i++){const s=(rnd()*data.n)|0;
    x.set(data.x.subarray(s*27,s*27+27),i*27);y.set(data.y.subarray(s*4,s*4+4),i*4);}
  return {x,y,n:cap};
}
// backprop Adam identico dagger_resume
function trainSupervised(genome,data,epochs,lr,rnd){
  const g=Float32Array.from(genome),m=new Float32Array(GENES),v=new Float32Array(GENES);
  const B=128,N=data.n,idx=new Uint32Array(N);for(let i=0;i<N;i++)idx[i]=i;
  const acts=ARCH.map(n=>new Float32Array(n)),deltas=ARCH.map(n=>new Float32Array(n));
  const grad=new Float32Array(GENES);let t=0,lastLoss=0;
  for(let ep=0;ep<epochs;ep++){
    for(let i=N-1;i>0;i--){const j=(rnd()*(i+1))|0;const tmp=idx[i];idx[i]=idx[j];idx[j]=tmp;}
    let loss=0;
    for(let b0=0;b0<N;b0+=B){
      grad.fill(0);const bn=Math.min(B,N-b0);
      for(let bi=0;bi<bn;bi++){
        const s=idx[b0+bi];
        acts[0].set(data.x.subarray(s*27,s*27+27));
        for(let li=0;li<3;li++){const L=LAYERS[li];
          for(let j=0;j<L.out;j++){let sum=g[L.b+j];const base=L.w+j*L.inn;
            for(let i=0;i<L.inn;i++)sum+=g[base+i]*acts[li][i];
            acts[li+1][j]=Math.tanh(sum);}}
        for(let j=0;j<4;j++){const d=acts[3][j]-data.y[s*4+j];
          loss+=d*d;deltas[3][j]=2*d/bn*(1-acts[3][j]*acts[3][j]);}
        for(let li=2;li>=0;li--){const L=LAYERS[li];
          if(li>0)deltas[li].fill(0);
          for(let j=0;j<L.out;j++){const base=L.w+j*L.inn,dj=deltas[li+1][j];
            grad[L.b+j]+=dj;
            for(let i=0;i<L.inn;i++){grad[base+i]+=dj*acts[li][i];
              if(li>0)deltas[li][i]+=dj*g[base+i];}}
          if(li>0)for(let i=0;i<L.inn;i++)deltas[li][i]*=(1-acts[li][i]*acts[li][i]);
        }
      }
      t++;const lrNow=lr*(1-0.7*ep/epochs);
      for(let i=0;i<GENES;i++){m[i]=0.9*m[i]+0.1*grad[i];v[i]=0.999*v[i]+0.001*grad[i]*grad[i];
        const mh=m[i]/(1-Math.pow(0.9,t)),vh=v[i]/(1-Math.pow(0.999,t));
        g[i]-=lrNow*mh/(Math.sqrt(vh)+1e-8);}
    }
    lastLoss=loss/(N*4);
    console.log(`  epoch ${ep+1}/${epochs} mse=${lastLoss.toFixed(5)}`);
  }
  return {genome:g,finalMse:+lastLoss.toFixed(6)};
}
function evaluate(genome,seedBase,n,maxSec){
  const eps=[];
  for(let i=0;i<n;i++){
    const s=scenario(seedBase+i),env=makeEnv(s);
    const student=new StudentAgent(genome,{x:s.dest.x,y:s.dest.y});
    let steps=0;const MAX=(maxSec||120)*60;
    while(steps<MAX&&dist(env.box,s.dest)>42){
      const cmd=student.act(env);env.dest={...s.dest};
      env.step(cmd);steps++;
    }
    eps.push({seed:s.seed,orientacao:s.orientacao,success:dist(env.box,s.dest)<=42,time:+(steps/60).toFixed(1)});
  }
  const sum=list=>{const k=list.filter(e=>e.success).length;
    return {n:list.length,acertos:k,taxa:+(100*k/list.length).toFixed(2)};};
  return {geral:sum(eps),norte:sum(eps.filter(e=>e.orientacao==='norte')),
    sul:sum(eps.filter(e=>e.orientacao==='sul')),eps};
}
function evaluateOld(genome,seedBase,n){
  const input=new Float32Array(27),out=new Float32Array(4),eps=[];
  for(let i=0;i<n;i++){
    const s=scenario(seedBase+i),env=makeEnv(s);
    let cmd={vx:0,vy:0,face:0},steps=0;
    while(steps<120*60&&dist(env.box,s.dest)>42){
      if(steps%3===0){
        senseReal(env,input,null);
        input[11]=clamp(input[11]*2,-1,1);input[12]=clamp(input[12]*2,-1,1);
        input[13]=clamp(input[13]*1500/700,0,1);
        input[14]=clamp(input[14]*2,-1,1);input[15]=clamp(input[15]*2,-1,1);
        input[16]=0;input[17]=0;input[18]=0;
        forwardOld(genome,input,out);
        let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
        const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
        cmd={vx,vy,face:Math.atan2(out[3],out[2])};}
      env.step(cmd);steps++;
    }
    eps.push({seed:s.seed,orientacao:s.orientacao,success:dist(env.box,s.dest)<=42,time:+(steps/60).toFixed(1)});
  }
  const sum=list=>{const k=list.filter(e=>e.success).length;
    return {n:list.length,acertos:k,taxa:+(100*k/list.length).toFixed(2)};};
  return {geral:sum(eps),norte:sum(eps.filter(e=>e.orientacao==='norte')),
    sul:sum(eps.filter(e=>e.orientacao==='sul')),eps};
}
// ===== V7 (Resp. ChatGPT backup 6, 2026-12-16 07:27 -03): validacao de
// generalizacao da DAgger v6. SOMENTE avaliacao, sem treino, sem alterar
// pesos/checkpoints/fisica. Categorias separadas, seeds novas registradas,
// comparacao pareada v6 vs professor Etapa12 vs DAgger r3 nos mesmos cenarios.
function scenBase(seed){return scenario(seed);}
function scenMirror(seed){ // spawn espelhado no eixo horizontal da rua + porta trocada
  const s=scenario(seed),cy=33*T;
  const dest=DOORS[1-(seed%2)];
  return {seed,dest,boxC:{x:s.boxC.x,y:2*cy-s.boxC.y},
    agentPos:{x:s.agentPos.x,y:2*cy-s.agentPos.y},
    orientacao:seed%2===0?'sul':'norte'};
}
function scenAlt(seed){ // posicoes iniciais alternativas: caixa faixa larga, agente 320px
  const rnd=mulberry32(seed),dest=DOORS[seed%2];let boxC;
  do{boxC={x:(4+rnd()*26)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const ang=rnd()*Math.PI*2;
  return {seed,dest,boxC,orientacao:seed%2===0?'norte':'sul',
    agentPos:{x:clamp(boxC.x+Math.cos(ang)*320,30,W*T-30),
              y:clamp(boxC.y+Math.sin(ang)*320,30,H*T-30)}};
}
function scenHard(seed){ // dificil: caixa perto de obstaculo, agente do lado oposto ao destino
  const rnd=mulberry32(seed),dest=DOORS[seed%2];
  let boxC,tries=0;
  do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};tries++;}
  while(tries<200&&(dist(boxC,dest)<600||
    !OBSTACLES.some(w=>Math.abs(w.x-boxC.x)<160&&Math.abs(w.y-boxC.y)<160)));
  const dx=dest.x-boxC.x,dy=dest.y-boxC.y,dl=Math.hypot(dx,dy)||1;
  return {seed,dest,boxC,orientacao:seed%2===0?'norte':'sul',
    agentPos:{x:clamp(boxC.x+dx/dl*170,30,W*T-30),
              y:clamp(boxC.y+dy/dl*170,30,H*T-30)}};
}
function runEp(s,kind,genome){
  const env=makeEnv(s);let steps=0,coll=0,lastBox={...env.box},stall=0,maxStall=0;
  let agent=null,cmd={vx:0,vy:0,face:0};
  const input=new Float32Array(27),out=new Float32Array(4);
  if(kind==='v6')agent=new StudentAgent(genome,{x:s.dest.x,y:s.dest.y});
  else if(kind==='prof')agent=new Etapa12Agent(v2,OBSTACLES,{w:W*T,h:H*T},{x:s.dest.x,y:s.dest.y});
  while(steps<120*60&&dist(env.box,s.dest)>42){
    if(kind==='r3'){
      if(steps%3===0){
        senseReal(env,input,null);
        input[11]=clamp(input[11]*2,-1,1);input[12]=clamp(input[12]*2,-1,1);
        input[13]=clamp(input[13]*1500/700,0,1);
        input[14]=clamp(input[14]*2,-1,1);input[15]=clamp(input[15]*2,-1,1);
        input[16]=0;input[17]=0;input[18]=0;
        forwardOld(genome,input,out);
        let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
        const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
        cmd={vx,vy,face:Math.atan2(out[3],out[2])};}
    }else{cmd=agent.act(env);env.dest={...s.dest};}
    const px=env.agent.x,py=env.agent.y;
    env.step(cmd);steps++;
    if(Math.hypot(env.agent.x-px,env.agent.y-py)<0.01&&Math.hypot(cmd.vx,cmd.vy)>20)coll++;
    if(steps%60===0){const moved=dist(env.box,lastBox);lastBox={...env.box};
      if(moved<2){stall++;maxStall=Math.max(maxStall,stall);}else stall=0;}
  }
  return {seed:s.seed,orientacao:s.orientacao,success:dist(env.box,s.dest)<=42,
    time:+(steps/60).toFixed(1),collSteps:coll,maxStallSec:maxStall,
    finalDist:+dist(env.box,s.dest).toFixed(1)};
}
function wilson(k,n){if(!n)return[0,0];const z=1.96,p=k/n,d=1+z*z/n;
  const c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
  return [+(100*Math.max(0,c-h)).toFixed(2),+(100*Math.min(1,c+h)).toFixed(2)];}
function summ(eps){const k=eps.filter(e=>e.success).length;
  return {n:eps.length,acertos:k,taxa:eps.length?+(100*k/eps.length).toFixed(2):0,
    ic95:wilson(k,eps.length),
    tempoMedioSucesso:(()=>{const t=eps.filter(e=>e.success).map(e=>e.time);
      return t.length?+(t.reduce((a,b)=>a+b,0)/t.length).toFixed(1):null;})(),
    collStepsMedio:+(eps.reduce((a,e)=>a+e.collSteps,0)/eps.length).toFixed(1),
    impasseMaxMedio:+(eps.reduce((a,e)=>a+e.maxStallSec,0)/eps.length).toFixed(1)};}
async function mainV7(){
  const t0=Date.now();
  const ckFile=path.join(ROOT,'neural/dagger_real/checkpoints/dagger_real_v6_r2_2026-12-16T09-47-42-807Z.json');
  const ck=JSON.parse(fs.readFileSync(ckFile,'utf8'));
  const genome=Float32Array.from(ck.genome);
  const genomeSha=sha(Buffer.from(genome.buffer,genome.byteOffset,genome.byteLength));
  const r3File=path.join(ROOT,'neural/dagger/checkpoints/dagger_r3_2026-12-16T09-02-28-062Z.json');
  const r3=Float32Array.from(JSON.parse(fs.readFileSync(r3File,'utf8')).genome);
  const cats=[
    {nome:'ineditas_norte_sul',base:21000000,n:400,fn:scenBase},
    {nome:'espelhados',base:22000000,n:200,fn:scenMirror},
    {nome:'posicoes_alternativas',base:23000000,n:200,fn:scenAlt},
    {nome:'dificeis',base:24000000,n:200,fn:scenHard}];
  const resultado={generatedAt:new Date().toISOString(),
    ordem:'ChatGPT backup 6 2026-12-16 07:27 -03: V7 validacao generalizacao, so avaliacao',
    checkpoint:{file:path.relative(ROOT,ckFile),bytes:fs.statSync(ckFile).size,
      fileSha256:hashFile(ckFile),declaredSha256:ck.sha256,genomeBufferSha256:genomeSha,
      divergenciaResolvida:'declared = SHA-256 do buffer Float32 do genoma; fileSha = SHA-256 do arquivo JSON inteiro. Escopos diferentes, mesmo checkpoint.',
      arch:ck.arch,genes:ck.genes,meta:ck.meta},
    anteriorV6Validacao:'93,5% geral (norte 95,5 sul 91,5) 400 seeds 20000000..20000399 vs r3 38,0%',
    categorias:{},seeds:{}};
  const all={v6:[],prof:[],r3:[]};
  for(const c of cats){
    const scens=[];for(let i=0;i<c.n;i++)scens.push(c.fn(c.base+i));
    resultado.seeds[c.nome]=scens.map(s=>s.seed);
    const eps={v6:scens.map(s=>runEp(s,'v6',genome)),
               prof:scens.map(s=>runEp(s,'prof',null)),
               r3:scens.map(s=>runEp(s,'r3',r3))};
    for(const k of['v6','prof','r3'])all[k].push(...eps[k]);
    resultado.categorias[c.nome]={
      v6:{...summ(eps.v6),norte:summ(eps.v6.filter(e=>e.orientacao==='norte')),
          sul:summ(eps.v6.filter(e=>e.orientacao==='sul'))},
      professor:summ(eps.prof),daggerR3:summ(eps.r3),
      falhasV6:eps.v6.filter(e=>!e.success)};
    console.log(c.nome,'v6',resultado.categorias[c.nome].v6.taxa,
      'prof',resultado.categorias[c.nome].professor.taxa,
      'r3',resultado.categorias[c.nome].daggerR3.taxa);
  }
  resultado.geral={v6:summ(all.v6),professor:summ(all.prof),daggerR3:summ(all.r3),
    norte:summ(all.v6.filter(e=>e.orientacao==='norte')),
    sul:summ(all.v6.filter(e=>e.orientacao==='sul'))};
  const catTaxas=Object.values(resultado.categorias).map(c=>c.v6.taxa);
  resultado.criterios={geral90:resultado.geral.v6.taxa>=90,
    cadaCategoria85:catTaxas.every(t=>t>=85),
    norte85:resultado.geral.norte.taxa>=85,sul85:resultado.geral.sul.taxa>=85,
    checkpointIdentificado:genomeSha===ck.sha256};
  resultado.criterios.aprovado=Object.values(resultado.criterios).every(Boolean);
  resultado.elapsedS=Math.round((Date.now()-t0)/1000);
  resultado.memoriaMB=+(process.memoryUsage().rss/1048576).toFixed(1);
  resultado.hashes={script:hashFile(__filename),
    relatorioV6:hashFile(path.join(ROOT,'neural/dagger_real/dagger_real_v6_relatorio_2026-12-16T09-49-16-482Z.json')),
    r3File:hashFile(r3File),envFast:hashFile(path.join(ROOT,'etapa5/etapa12_env_fast.js'))};
  const out=path.join(__dirname,`v7_generalizacao_relatorio_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(out,JSON.stringify(resultado,null,2));
  console.log(JSON.stringify({geral:resultado.geral,criterios:resultado.criterios,
    categorias:Object.fromEntries(Object.entries(resultado.categorias).map(([k,v])=>
      [k,{v6:v.v6.taxa,prof:v.professor.taxa,r3:v.daggerR3.taxa}]))},null,1));
  console.log('relatorio',out,hashFile(out),'elapsedS',resultado.elapsedS);
}
mainV7();
