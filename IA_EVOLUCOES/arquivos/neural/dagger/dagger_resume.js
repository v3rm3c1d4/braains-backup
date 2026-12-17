// DAgger Braains — imitacao do controlador v2 (especialista) + 3 rodadas DAgger.
// Fisica intacta: reusa Env/makeScenario Etapa5 e sense() neural sem alterar.
// Especialista: params etapa5 max2 gen061. Aluno: MLP 27-32-16-4 (mesma arch GA),
// treinado por backprop+Adam (MSE sobre [vx/140,vy/140,cos face,sin face]).
// Rotulo DAgger: especialista-sombra chamado a cada passo fisico (estado interno
// fiel: state/stuckTimer/lastBox), comando aplicado e do aluno (20Hz, segurado).
// Augmentacao: flips id/fx/fy/fxy do cenario (corrige especialista-leste L3).
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {makeScenario,Env,HUMAN,ARENA,mulberry32}=require('../../etapa5/etapa5_box_transport_env.js');
const {Agent}=require('../../etapa5/etapa5_box_transport_agent.js');
const {sense}=require('../neural_sensors.js');
const {ARCH,GENES,LAYERS,forward,randomGenome}=require('../neural_mlp.js');
const ROOT=path.join(__dirname,'..','..');
const expertParams=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/checkpoints/etapa5_max2_2026-12-16T07-49-13-172Z_gen061.json'))).params;
const gaGenome=Float32Array.from(JSON.parse(fs.readFileSync(path.join(ROOT,'neural/checkpoints/neural_2026-12-16T08-09-17-356Z_gen099.json'))).genome);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const TRANSFORMS=['id','fx','fy','fxy'];
function transformScenario(s,tr){
  const fx=tr.includes('fx')||tr==='fxy', fy=tr.includes('fy')||tr==='fxy';
  const px=p=>({x:fx?ARENA.w-p.x:p.x,y:fy?ARENA.h-p.y:p.y});
  return {level:s.level,seed:s.seed,walls:s.walls.map(w=>({...px(w),w:w.w,h:w.h})),
    gap:s.gap?px(s.gap):null,box:px(s.box),dest:px(s.dest),agent:px(s.agent)};
}
const scenario=(level,seed,tr)=>transformScenario(makeScenario(level,seed),tr||'id');
// coleta: policy='expert'|'student'; sempre rotula com especialista-sombra
function collectEpisode(level,seed,tr,policy,genome,maxSeconds){
  const env=new Env(scenario(level,seed,tr));
  const expert=new Agent(expertParams);
  const input=new Float32Array(27),out=new Float32Array(4);
  const samples=[];let cmd={vx:0,vy:0,face:0},steps=0;
  const maxSteps=Math.floor(maxSeconds*60);
  while(steps<maxSteps&&!env.success()){
    const expertCmd=expert.act(env); // sombra: todo passo fisico
    if(steps%3===0){
      sense(env,input);
      samples.push(Float32Array.from(input),
        new Float32Array([expertCmd.vx/HUMAN.speed*0.95,expertCmd.vy/HUMAN.speed*0.95,
          Math.cos(expertCmd.face),Math.sin(expertCmd.face)]));
      if(policy==='expert')cmd=expertCmd;
      else{forward(genome,input,out);
        let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
        const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
        cmd={vx,vy,face:Math.atan2(out[3],out[2])};}
    }else if(policy==='expert')cmd=expertCmd;
    env.step(cmd);steps++;
  }
  return {samples,success:env.success(),time:steps/60,finalDistance:env.boxDist()};
}
function collectSet(policy,genome,seedBase,epsPerLevel,maxSeconds){
  const X=[],Y=[];let succ=0,n=0;
  for(const level of[1,2,3])for(let i=0;i<epsPerLevel;i++){
    const r=collectEpisode(level,seedBase+level*100000+i,TRANSFORMS[i%4],policy,genome,maxSeconds);
    for(let j=0;j<r.samples.length;j+=2){X.push(r.samples[j]);Y.push(r.samples[j+1]);}
    succ+=r.success?1:0;n++;
  }
  const x=new Float32Array(X.length*27),y=new Float32Array(Y.length*4);
  X.forEach((v,i)=>x.set(v,i*27));Y.forEach((v,i)=>y.set(v,i*4));
  return {x,y,n:X.length,rolloutSuccess:+(succ/n).toFixed(3),episodes:n};
}
// --- backprop MLP tanh, layout de genoma identico ao neural_mlp ---
function trainSupervised(genome,data,epochs,lr,rnd){
  const g=Float32Array.from(genome);
  const m=new Float32Array(GENES),v=new Float32Array(GENES);
  const B=128,N=data.n,idx=new Uint32Array(N);for(let i=0;i<N;i++)idx[i]=i;
  const acts=ARCH.map(n=>new Float32Array(n)),deltas=ARCH.map(n=>new Float32Array(n));
  const grad=new Float32Array(GENES);let t=0,lastLoss=0;
  for(let ep=0;ep<epochs;ep++){
    for(let i=N-1;i>0;i--){const j=(rnd()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]];}
    let loss=0,batches=0;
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
      batches++;
    }
    lastLoss=loss/(N*4);
    console.log(`  epoch ${ep+1}/${epochs} mse=${lastLoss.toFixed(5)}`);
  }
  return {genome:g,finalMse:+lastLoss.toFixed(6)};
}
function mseOn(genome,data){
  const out=new Float32Array(4);let s=0;
  for(let i=0;i<data.n;i++){forward(genome,data.x.subarray(i*27,i*27+27),out);
    for(let j=0;j<4;j++){const d=out[j]-data.y[i*4+j];s+=d*d;}}
  return +(s/(data.n*4)).toFixed(6);
}
// --- avaliacao ---
function evalArm(arm,genome,seedBase,epsPerLevel){
  const res={};
  for(const tr of['id','fx'])for(const level of[1,2,3]){
    let succ=0,time=0,final=0;const quad={E:[0,0],N:[0,0],W:[0,0],S:[0,0]};
    for(let i=0;i<epsPerLevel;i++){
      const seed=seedBase+level*100000+i;
      const sc=scenario(level,seed,tr);
      const ang=Math.atan2(sc.dest.y-sc.box.y,sc.dest.x-sc.box.x);
      const q=Math.abs(ang)<Math.PI/4?'E':Math.abs(ang)>3*Math.PI/4?'W':ang>0?'S':'N';
      let r;
      if(arm==='controller'){
        const env=new Env(sc),ag=new Agent(expertParams);let steps=0;
        while(steps<35*60&&!env.success()){env.step(ag.act(env));steps++;}
        r={success:env.success(),time:steps/60,finalDistance:env.boxDist()};
      }else{
        r=collectEpisode(level,seed,tr,'student',genome,35);
      }
      succ+=r.success?1:0;time+=r.time;final+=r.finalDistance;
      quad[q][1]++;quad[q][0]+=r.success?1:0;
    }
    res[`${tr}_L${level}`]={n:epsPerLevel,success:succ,rate:+(succ/epsPerLevel*100).toFixed(2),
      meanTime:+(time/epsPerLevel).toFixed(2),meanFinal:+(final/epsPerLevel).toFixed(1),
      quad:Object.fromEntries(Object.entries(quad).map(([k,[s,n]])=>[k,n?+(s/n*100).toFixed(1):null]))};
  }
  const tot=k=>{let s=0,n=0;for(const key in res)if(key.startsWith(k)){s+=res[key].success;n+=res[key].n;}
    return +(s/n*100).toFixed(2);};
  res.geral_id=tot('id');res.geral_fx=tot('fx');
  res.geral=+(((res.geral_id+res.geral_fx)/2)).toFixed(2);
  return res;
}
function saveCheckpoint(name,genome,meta){
  const file=path.join(__dirname,'checkpoints',`${name}_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  const body={name,arch:ARCH,genes:GENES,genome:Array.from(genome),meta,
    sha256:sha(Buffer.from(genome.buffer,genome.byteOffset,genome.byteLength))};
  fs.writeFileSync(file,JSON.stringify(body));
  return {file:path.relative(ROOT,file),sha256:body.sha256};
}
async function main(){
  const t0=Date.now(),rnd=mulberry32(777);
  const ck=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints/dagger_r1_2026-12-16T08-57-56-857Z.json')));
  let genome=Float32Array.from(ck.genome);
  console.log('retomando de dagger_r1',ck.sha256);
  console.log('recoletando dataset especialista (base)...');
  let data=collectSet('expert',null,11000000,220,35);
  console.log('especialista n',data.n,'sucesso',data.rolloutSuccess);
  const dev=collectSet('expert',null,11500000,40,35);
  const stages=[{stage:'retomada_r1',dataset:data.n}];
  const genomes={};
  for(let round=2;round<=3;round++){
    console.log(`DAgger rodada ${round}: coletando aluno...`);
    const agg=collectSet('student',genome,11000000+round*1000000,160,25);
    console.log(' aluno sucesso',agg.rolloutSuccess,'amostras',agg.n);
    const x=new Float32Array(data.x.length+agg.x.length),y=new Float32Array(data.y.length+agg.y.length);
    x.set(data.x);x.set(agg.x,data.x.length);y.set(data.y);y.set(agg.y,data.y.length);
    data={x,y,n:data.n+agg.n};
    const tr=trainSupervised(genome,data,14,0.0012,rnd);genome=tr.genome;
    const st={stage:`D_dagger_r${round}`,trainMse:tr.finalMse,devMse:mseOn(genome,dev),dataset:data.n,added:agg.n,studentRolloutSuccess:agg.rolloutSuccess,checkpoint:saveCheckpoint(`dagger_r${round}`,genome,{dataset:data.n,round,resume:true})};
    stages.push(st);console.log(JSON.stringify(st));
    if(round===3)genomes.D=Float32Array.from(genome);
  }
  const binFile=path.join(__dirname,'dagger_dataset_agregado.bin');
  fs.writeFileSync(binFile,Buffer.concat([Buffer.from(data.x.buffer),Buffer.from(data.y.buffer)]));
  const ckC=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints/dagger_imitacao_2026-12-16T08-53-35-555Z.json')));
  console.log('avaliando A/B/C/D seeds ineditas 15M...');
  const arms={
    A_controlador:evalArm('controller',null,15000000,200),
    B_neural_GA_gen099:evalArm('student',gaGenome,15000000,200),
    C_imitacao:evalArm('student',Float32Array.from(ckC.genome),15000000,200),
    D_dagger_r3:evalArm('student',genomes.D,15000000,200),
  };
  const report={generatedAt:new Date().toISOString(),elapsedS:Math.round((Date.now()-t0)/1000),resumeFrom:'dagger_r1',stages,arms,datasetBin:{samples:data.n,sha256:sha(fs.readFileSync(binFile))}};
  const outFile=path.join(__dirname,`dagger_relatorio_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(outFile,JSON.stringify(report,null,2));
  for(const k in arms)console.log(k,arms[k].geral,'id',arms[k].geral_id,'fx',arms[k].geral_fx,JSON.stringify(Object.fromEntries(Object.entries(arms[k]).filter(([a])=>a.includes('_L')).map(([a,v])=>[a,v.rate]))));
  console.log('relatorio',outFile);
}
main();
