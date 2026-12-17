// Fitness geodesico nivel 3 (ordem ChatGPT pos-DAgger).
// Dois bracos, mesmo orcamento/seeds/pop inicial, a partir do DAgger r3:
//  A euclidiano: progresso da caixa = distancia em linha reta (fitness atual)
//  B geodesico : progresso da caixa = distancia de caminho (Dijkstra em grade
//                 20px, paredes infladas pela meia-caixa 28px) ate o destino
// Unica variavel trocada: a metrica de progresso/final da caixa. Fisica intacta
// (Env/sense/forward reusados sem alteracao). Selecao: ES truncado, mutacao
// gaussiana, sem crossover. Avaliacao final: seeds ineditas pareadas id+fx.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {makeScenario,Env,HUMAN,ARENA,BOX,mulberry32}=require('../../etapa5/etapa5_box_transport_env.js');
const {sense}=require('../neural_sensors.js');
const {ARCH,GENES,forward}=require('../neural_mlp.js');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const POP=32,ELITE=8,GENS=30,EPS=24,MAXS=30;
function transformScenario(s,tr){
  const fx=tr==='fx';
  const px=p=>({x:fx?ARENA.w-p.x:p.x,y:p.y});
  return {level:s.level,seed:s.seed,walls:s.walls.map(w=>({...px(w),w:w.w,h:w.h})),
    gap:s.gap?px(s.gap):null,box:px(s.box),dest:px(s.dest),agent:px(s.agent)};
}
const scenario=(seed,tr)=>transformScenario(makeScenario(3,seed),tr);
// --- campo de distancia geodesica da caixa (Dijkstra 8 direcoes, celula 20px) ---
const CELL=20,NX=Math.ceil(ARENA.w/CELL),NY=Math.ceil(ARENA.h/CELL);
function geoField(sc){
  const blocked=new Uint8Array(NX*NY);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const cx=i*CELL+CELL/2,cy=j*CELL+CELL/2;
    if(cx<BOX.half||cx>ARENA.w-BOX.half||cy<BOX.half||cy>ARENA.h-BOX.half){blocked[j*NX+i]=1;continue;}
    for(const w of sc.walls)
      if(Math.abs(cx-w.x)<w.w/2+BOX.half&&Math.abs(cy-w.y)<w.h/2+BOX.half){blocked[j*NX+i]=1;break;}
  }
  const dist=new Float32Array(NX*NY).fill(Infinity);
  let si=Math.min(NX-1,Math.max(0,(sc.dest.x/CELL)|0)),sj=Math.min(NY-1,Math.max(0,(sc.dest.y/CELL)|0));
  if(blocked[sj*NX+si]){ // destino encostado: celula livre mais proxima
    let best=1e9;
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(!blocked[j*NX+i]){
      const d=(i-si)**2+(j-sj)**2;if(d<best){best=d;si=i;sj=j;}}
  }
  dist[sj*NX+si]=0;
  const heap=[[0,sj*NX+si]];
  const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];
  while(heap.length){
    let mi=0;for(let k=1;k<heap.length;k++)if(heap[k][0]<heap[mi][0])mi=k;
    const [d,idx]=heap.splice(mi,1)[0];
    if(d>dist[idx])continue;
    const i=idx%NX,j=(idx/NX)|0;
    for(const [di,dj,c] of DIRS){
      const ni=i+di,nj=j+dj;
      if(ni<0||nj<0||ni>=NX||nj>=NY||blocked[nj*NX+ni])continue;
      const nd=d+c*CELL;
      if(nd<dist[nj*NX+ni]){dist[nj*NX+ni]=nd;heap.push([nd,nj*NX+ni]);}
    }
  }
  return dist;
}
function geoDist(field,p){
  const i=Math.min(NX-1,Math.max(0,(p.x/CELL)|0)),j=Math.min(NY-1,Math.max(0,(p.y/CELL)|0));
  let d=field[j*NX+i];
  if(!isFinite(d)){ // dentro de celula bloqueada (caixa encostada): vizinho livre
    d=2000;
    for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){
      const ni=i+di,nj=j+dj;
      if(ni<0||nj<0||ni>=NX||nj>=NY)continue;
      if(isFinite(field[nj*NX+ni]))d=Math.min(d,field[nj*NX+ni]+Math.hypot(di,dj)*CELL);
    }
  }
  return d;
}
// --- episodio nivel 3, metrica 'euc'|'geo' ---
function episode(genome,sc,field,metric,maxSeconds){
  const env=new Env(sc);
  const input=new Float32Array(27),out=new Float32Array(4);
  let cmd={vx:0,vy:0,face:0},steps=0,minAB=Infinity,contact=0;
  const d0raw=metric==='geo'?geoDist(field,env.box):env.boxDist();
  const d0=metric==='geo'?env.initBoxDist:d0raw;
  const maxSteps=Math.floor(maxSeconds*60);
  while(steps<maxSteps&&!env.success()){
    if(steps%3===0){
      sense(env,input);forward(genome,input,out);
      let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
      const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
      cmd={vx,vy,face:Math.atan2(out[3],out[2])};
    }
    env.step(cmd);steps++;
    const ab=Math.hypot(env.agent.x-env.box.x,env.agent.y-env.box.y);
    if(ab<minAB)minAB=ab;
    if(ab<62)contact++;
  }
  const success=env.success();
  let dF=metric==='geo'?geoDist(field,env.box):env.boxDist();
  if(metric==='geo'){const scale=env.initBoxDist/Math.max(d0raw,1);dF*=scale;} // normaliza magnitude inicial = euclidiana
  const comp={
    entrega:success?1500:0,
    progresso:+(((d0-dF)*2-dF*0.25)).toFixed(1),
    aproximacao:+(-Math.min(minAB,300)*0.8).toFixed(1),
    contato:+(Math.min(contact/60,10)*3).toFixed(1),
    penalidades:+(-(steps/60)*6-env.collisions*2-env.pathLen*0.02).toFixed(1),
  };
  return {success,time:steps/60,finalEuc:env.boxDist(),finalGeo:geoDist(field,env.box),
    fitness:comp.entrega+comp.progresso+comp.aproximacao+comp.contato+comp.penalidades,comp};
}
function makeSet(seedBase,n){ // n episodios: metade id, metade fx
  const set=[];
  for(let i=0;i<n;i++){
    const tr=i%2?'fx':'id',seed=seedBase+i;
    const sc=scenario(seed,tr);
    set.push({seed,tr,sc,field:geoField(sc)});
  }
  return set;
}
function evalOn(genome,set,metric,maxSeconds=35){
  let fit=0,succ=0,time=0;
  const byTr={id:[0,0],fx:[0,0]};
  for(const e of set){
    const r=episode(genome,e.sc,e.field,metric,maxSeconds);
    fit+=r.fitness;succ+=r.success?1:0;time+=r.time;
    byTr[e.tr][1]++;byTr[e.tr][0]+=r.success?1:0;
  }
  return {fitness:fit/set.length,rate:+(succ/set.length*100).toFixed(2),succ,n:set.length,
    meanTime:+(time/set.length).toFixed(2),
    id:+(byTr.id[0]/byTr.id[1]*100).toFixed(2),fx:+(byTr.fx[0]/byTr.fx[1]*100).toFixed(2)};
}
function gauss(rnd){const u=Math.max(rnd(),1e-9),v=rnd();
  return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function mutate(g,rnd,sigma){
  const c=Float32Array.from(g);
  for(let i=0;i<GENES;i++)c[i]+=gauss(rnd)*sigma;
  return c;
}
function trainArm(metric,baseGenome){
  const rnd=mulberry32(4242); // mesma pop inicial nos dois bracos
  let pop=[Float32Array.from(baseGenome)];
  for(let i=1;i<POP;i++)pop.push(mutate(baseGenome,rnd,i%3===0?0.03:0.012));
  const hist=[];
  for(let gen=0;gen<GENS;gen++){
    const set=makeSet(21000000+gen*1000,EPS); // seeds rotativas, iguais nos bracos
    const scored=pop.map(g=>({g,...evalOn(g,set,metric,MAXS)}))
      .sort((a,b)=>b.fitness-a.fitness);
    hist.push({gen,bestFit:+scored[0].fitness.toFixed(1),bestRate:scored[0].rate,
      meanRate:+(scored.reduce((s,x)=>s+x.rate,0)/POP).toFixed(2)});
    if(gen%5===0||gen===GENS-1)
      console.log(metric,'gen',gen,'bestFit',hist[gen].bestFit,'best%',scored[0].rate,'mean%',hist[gen].meanRate);
    const elites=scored.slice(0,ELITE).map(x=>x.g);
    const sigma=0.02*(1-gen/GENS)+0.008;
    pop=[...elites];
    while(pop.length<POP){
      const parent=elites[(rnd()*ELITE)|0];
      pop.push(mutate(parent,rnd,rnd()<0.25?sigma*2:sigma));
    }
    if(gen===GENS-1)trainArm.finalElites=elites;
  }
  return {hist,elites:trainArm.finalElites};
}
function saveCk(name,genome,meta){
  const file=path.join(__dirname,'checkpoints',`${name}_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  const body={name,arch:ARCH,genes:GENES,genome:Array.from(genome),meta,
    sha256:sha(Buffer.from(genome.buffer,genome.byteOffset,genome.byteLength))};
  fs.writeFileSync(file,JSON.stringify(body));
  return {file:path.relative(path.join(__dirname,'..','..'),file),sha256:body.sha256};
}
function main(){
  const t0=Date.now();
  const ckFile=fs.readdirSync(path.join(__dirname,'..','dagger','checkpoints'))
    .filter(f=>f.startsWith('dagger_r3_')).sort().pop();
  const base=Float32Array.from(JSON.parse(
    fs.readFileSync(path.join(__dirname,'..','dagger','checkpoints',ckFile))).genome);
  console.log('base',ckFile);
  const devSet=makeSet(26000000,200);       // escolha entre elites
  const testSet=makeSet(27000000,600);      // inedito, pareado
  const arms={};
  const anterior=evalOn(base,testSet,'geo');
  console.log('ANTERIOR dagger_r3 nivel3 %',anterior.rate,'id',anterior.id,'fx',anterior.fx);
  for(const metric of ['euc','geo']){
    const {hist,elites}=trainArm(metric,base);
    // melhor elite no dev (nao no treino, nao no teste)
    let best=null;
    for(const g of elites){
      const d=evalOn(g,devSet,metric);
      if(!best||d.rate>best.dev.rate||(d.rate===best.dev.rate&&d.fitness>best.dev.fitness))
        best={g,dev:d};
    }
    const test=evalOn(best.g,testSet,'geo');
    const ck=saveCk(metric==='geo'?'geodesico_v2':'euclidiano_v2',best.g,
      {metric,pop:POP,gens:GENS,epsPerGen:EPS,dev:best.dev,test});
    arms[metric]={hist,dev:best.dev,test,checkpoint:ck};
    console.log(metric.toUpperCase(),'dev%',best.dev.rate,'TESTE inedito %',test.rate,
      'id',test.id,'fx',test.fx,'vs anterior',anterior.rate,
      'delta',+(test.rate-anterior.rate).toFixed(2),'pp');
  }
  const report={generatedAt:new Date().toISOString(),elapsedS:Math.round((Date.now()-t0)/1000),
    nivel:3,base:ckFile,config:{pop:POP,elite:ELITE,gens:GENS,epsPerGen:EPS,maxSecondsTreino:MAXS,
      selecao:'ES truncado mutacao gaussiana sem crossover',
      unicaVariavel:'metrica de progresso da caixa: euclidiana vs geodesica (Dijkstra 20px, parede inflada 28px)'},
    anterior_dagger_r3:anterior,
    euclidiano:{dev:arms.euc.dev,test:arms.euc.test,checkpoint:arms.euc.checkpoint,hist:arms.euc.hist},
    geodesico:{dev:arms.geo.dev,test:arms.geo.test,checkpoint:arms.geo.checkpoint,hist:arms.geo.hist},
    delta_pp:{geo_vs_anterior:+(arms.geo.test.rate-anterior.rate).toFixed(2),
      euc_vs_anterior:+(arms.euc.test.rate-anterior.rate).toFixed(2),
      geo_vs_euc:+(arms.geo.test.rate-arms.euc.test.rate).toFixed(2)}};
  const file=path.join(__dirname,`geodesico_v2_relatorio_${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(file,JSON.stringify(report,null,2));
  console.log('relatorio',file);
  console.log(JSON.stringify(report.delta_pp));
}
main();
