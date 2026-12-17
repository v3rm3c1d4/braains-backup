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
function saveCk(name,genome,meta){
  const file=path.join(__dirname,'checkpoints',
    `${name}_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  const body={name,arch:ARCH,genes:GENES,genome:Array.from(genome),meta,
    sha256:sha(Buffer.from(genome.buffer,genome.byteOffset,genome.byteLength))};
  fs.writeFileSync(file,JSON.stringify(body));
  return {file:path.relative(ROOT,file),sha256:body.sha256};
}
function trainPython(genome,data,epochs,lr,seed,init){
  const {execFileSync}=require('child_process');
  const dir=path.join(__dirname,'work');fs.mkdirSync(dir,{recursive:true});
  const df=path.join(dir,'data.bin'),inf=path.join(dir,'init.bin'),outf=path.join(dir,'out.bin');
  fs.writeFileSync(df,Buffer.concat([Buffer.from(data.x.buffer,data.x.byteOffset,data.x.byteLength),
    Buffer.from(data.y.buffer,data.y.byteOffset,data.y.byteLength)]));
  let initArg='none';
  if(init){fs.writeFileSync(inf,Buffer.from(genome.buffer,genome.byteOffset,genome.byteLength));initArg=inf;}
  execFileSync('python3',[path.join(__dirname,'train_mlp.py'),df,String(data.n),ARCH.join(','),
    String(epochs),String(lr),initArg,outf,String(seed)],{stdio:'inherit'});
  const buf=fs.readFileSync(outf);
  return {genome:new Float32Array(buf.buffer,buf.byteOffset,GENES),finalMse:null};
}
async function main(){
  const t0=Date.now(),rnd=mulberry32(4242);
  const startFile=path.join(ROOT,'neural/dagger/checkpoints/dagger_r3_2026-12-16T09-02-28-062Z.json');
  let genome=new Float32Array(GENES);let bestGenome=null,bestDev=-1;
  console.log('inicio dagger_r3 (anterior mapa real 35%, norte62 sul8)');
  console.log('rede nova 27-96-64-4, entradas sem saturacao');
  console.log('coletando professor mapa real 400 eps...');
  let data=collectSet('expert',null,18000000,500,60,0);
  console.log('professor rollout',data.rolloutSuccess,'norte',data.norte,'sul',data.sul,'amostras',data.n);
  const stages=[];
  const betas=[0.5,0.4,0.3,0.2,0.1,0,0,0];
  for(let round=1;round<=8;round++){
    let tr=trainPython(genome,subsample(data,700000,rnd),round===1?10:6,round===1?0.0012:0.0006,1000+round,round>1);genome=tr.genome;
    const dev=evaluate(genome,19000000,200);
    const ck=saveCk(`dagger_real_v6_r${round}`,genome,{round,dataset:data.n,dev:dev.geral.taxa});
    const st={round,trainMse:tr.finalMse,dataset:data.n,devGeral:dev.geral.taxa,
      devNorte:dev.norte.taxa,devSul:dev.sul.taxa,checkpoint:ck};
    stages.push(st);console.log(JSON.stringify(st));
    if(dev.geral.taxa>bestDev){bestDev=dev.geral.taxa;bestGenome=Float32Array.from(genome);}
    else if(bestGenome){genome=Float32Array.from(bestGenome);console.log(' regressao, restart do melhor dev',bestDev);}
    if(dev.geral.taxa>=93&&dev.norte.taxa>=88&&dev.sul.taxa>=88){
      console.log('meta dev com margem atingida, parando rodadas');break;}
    if(round===8)break;
    const beta=betas[round-1];
    console.log(`DAgger rodada ${round+1}: aluno visita estados (beta professor=${beta})...`);
    const agg=collectSet('student',genome,18000000+round*100000,400,40,beta);
    console.log(' aluno rollout',agg.rolloutSuccess,'norte',agg.norte,'sul',agg.sul,'amostras+',agg.n);
    data=concatData(data,agg);
  }
  // validacao final inedita pareada 400 eps (200/porta)
  const geoFile=path.join(ROOT,'neural/geodesico/checkpoints/geodesico_v2_2026-12-16T09-10-15-556Z.json');
  const anterior=Float32Array.from(JSON.parse(fs.readFileSync(startFile)).genome);
  const geo=Float32Array.from(JSON.parse(fs.readFileSync(geoFile)).genome);
  console.log('validacao inedita 20M, 400 eps, atual vs anterior vs geodesico...');
  const atual=evaluate(bestGenome||genome,20000000,400);
  const ant=evaluateOld(anterior,20000000,400);
  const geoEv=evaluateOld(geo,20000000,400);
  const trans={recuperacao:0,regressao:0,preservacao:0,persistente:0};
  atual.eps.forEach((e,i)=>{const a=ant.eps[i].success;
    if(!a&&e.success)trans.recuperacao++;else if(a&&!e.success)trans.regressao++;
    else if(a)trans.preservacao++;else trans.pendente=(trans.pendente||0)+1,trans.persistente++;});
  const criterios={geral90:atual.geral.taxa>=90,norte85:atual.norte.taxa>=85,sul85:atual.sul.taxa>=85};
  criterios.aprovado=criterios.geral90&&criterios.norte85&&criterios.sul85;
  const report={generatedAt:new Date().toISOString(),elapsedS:Math.round((Date.now()-t0)/1000),
    metodo:'DAgger mapa real v6 hierarquico: A* posicionamento/supervisor Etapa12 + rede motor inner 27-64-64-4: rede 27-96-64-4, waypoint A* slots16-18, entradas sem saturacao, professor Etapa12',
    anteriorMapaReal:{dagger_r3:'35% (norte62 sul8) seeds17,1M',geodesico:'14% (norte22 sul6)'},
    meta:'geral>=90 norte>=85 sul>=85',stages,
    validacaoInedita:{seeds:'20000000..20000399 pareadas',n:400,
      atual:{geral:atual.geral,norte:atual.norte,sul:atual.sul},
      anteriorDaggerR3:{geral:ant.geral,norte:ant.norte,sul:ant.sul},
      geodesico:{geral:geoEv.geral,norte:geoEv.norte,sul:geoEv.sul},
      transicoesAtualVsAnterior:trans,criterios},
    hashes:{inicio:hashFile(startFile),geodesico:hashFile(geoFile),
      envFast:hashFile(path.join(ROOT,'etapa5/etapa12_env_fast.js'))}};
  const outFile=path.join(__dirname,`dagger_real_v6_relatorio_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(outFile,JSON.stringify(report,null,2));
  console.log(JSON.stringify(report.validacaoInedita,null,1));
  console.log('relatorio',outFile,hashFile(outFile));
}
main();
