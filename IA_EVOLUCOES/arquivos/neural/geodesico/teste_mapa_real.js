// Teste isolado mapa real Two Houses: DAgger (anterior) vs DAgger+geodesico
// (atual) vs controlador Etapa12 (referencia). 200 eps/condicao, mesmas seeds,
// orientacoes = porta norte (11,25) / porta sul (13,42), 100 cada.
// Cenario identico etapa12_validacao: caixa rua central, agente 170px angulo
// aleatorio, destino porta, sucesso centro caixa <=42px, limite 120s.
// Fisica intacta: FastEnvB bit-identico EnvB. Sensores 27 iguais treino,
// apenas bordas do mapa real (2240x3648) em vez arena 900x640 e raios
// limitados a obstaculos proximos (mesmo resultado, ray max 400).
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const BASE=17100000,N=200,MAX=60*120;
const ROOT=path.join(__dirname,'..','..');
if(!isMainThread){
  const {mulberry32,clamp,dist,HUMAN,BOX}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
  const {DOORS,wallAABBs,debris,W,H,T}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
  const {FastEnvB}=require(path.join(ROOT,'etapa5/etapa12_env_fast.js'));
  const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
  const {forward}=require(path.join(ROOT,'neural/neural_mlp.js'));
  const {rayAABB}=require(path.join(ROOT,'neural/neural_sensors.js'));
  const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
  const genomes={
    anterior:JSON.parse(fs.readFileSync(path.join(__dirname,'..','dagger/checkpoints/dagger_r3_2026-12-16T09-02-28-062Z.json'),'utf8')).genome,
    atual:JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints/geodesico_v2_2026-12-16T09-10-15-556Z.json'),'utf8')).genome};
  function senseReal(env,out){
    const a=env.agent,b=env.box,d=env.dest;
    const near=env.near(a,450);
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
    out[11]=clamp(dcx/600,-1,1);out[12]=clamp(dcy/600,-1,1);out[13]=clamp(dd/700,0,1);
    out[14]=clamp((d.x-a.x)/600,-1,1);out[15]=clamp((d.y-a.y)/600,-1,1);
    out[16]=0;out[17]=0;out[18]=0; // sem gap-oraculo no mapa real
    out[19]=clamp(a.vx/140,-1,1);out[20]=clamp(a.vy/140,-1,1);
    out[21]=clamp(b.vx/140,-1,1);out[22]=clamp(b.vy/140,-1,1);
    const relBox=Math.atan2(bcy,bcx)-a.face;
    out[23]=Math.sin(relBox);out[24]=Math.cos(relBox);
    const relPush=Math.atan2(dcy,dcx)-a.face;
    out[25]=Math.sin(relPush);out[26]=Math.cos(relPush);
  }
  function scenario(i){
    const seed=BASE+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
    do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
    const ang=rnd()*Math.PI*2;
    const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
    return {seed,dest,boxC,agentPos,orientacao:i%2===0?'norte':'sul'};
  }
  function ep(i,cond){
    const s=scenario(i);
    const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
    const env=new FastEnvB({x:s.boxC.x-28,y:s.boxC.y-28,width:56,height:56},{...s.dest},s.agentPos,obstacles);
    let steps=0,minD=dist(env.box,s.dest);
    if(cond==='referencia'){
      const ag=new Etapa12Agent(v2,obstacles,{w:W*T,h:H*T},{x:s.dest.x,y:s.dest.y});
      while(steps<MAX&&!env.success()){env.step(ag.act(env));steps++;minD=Math.min(minD,dist(env.box,s.dest));}
    }else{
      const genome=genomes[cond],input=new Float32Array(27),out=new Float32Array(4);
      let cmd={vx:0,vy:0,face:0};
      while(steps<MAX&&!env.success()){
        if(steps%3===0){senseReal(env,input);forward(genome,input,out);
          let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
          const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
          cmd={vx,vy,face:Math.atan2(out[3],out[2])};}
        env.step(cmd);steps++;minD=Math.min(minD,dist(env.box,s.dest));
      }
    }
    return {seed:s.seed,orientacao:s.orientacao,success:env.success(),
      time:+(steps/60).toFixed(1),initDistance:Math.round(env.initBoxDist),
      minDistance:Math.round(minD),finalDistance:Math.round(dist(env.box,s.dest)),
      collisions:env.collisions};
  }
  const out=[];
  for(let i=workerData.from;i<workerData.to;i++)
    out.push({i,anterior:ep(i,'anterior'),atual:ep(i,'atual'),referencia:ep(i,'referencia')});
  parentPort.postMessage(out);
}else{
  const wilson=(k,n)=>{const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));
    return [+(((c-m)/d)*100).toFixed(1),+(((c+m)/d)*100).toFixed(1)];};
  const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const sum=eps=>{const k=eps.filter(e=>e.success).length;
    const ok=eps.filter(e=>e.success);
    return {n:eps.length,acertos:k,taxa:+(100*k/eps.length).toFixed(2),ic95:wilson(k,eps.length),
      tempoMedio:+(eps.reduce((s,e)=>s+e.time,0)/eps.length).toFixed(1),
      tempoMedioSucesso:ok.length?+(ok.reduce((s,e)=>s+e.time,0)/ok.length).toFixed(1):null,
      distFinalMedia:Math.round(eps.reduce((s,e)=>s+e.finalDistance,0)/eps.length)};};
  (async()=>{
    const t0=Date.now();
    const chunks=[0,1].map(w=>new Promise(res=>{
      const wk=new Worker(__filename,{workerData:{from:w*100,to:(w+1)*100}});
      wk.on('message',res);wk.on('error',e=>{console.error(e);process.exit(1);});}));
    const rows=(await Promise.all(chunks)).flat().sort((a,b)=>a.i-b.i);
    const conds={};
    for(const c of ['anterior','atual','referencia']){
      const eps=rows.map(r=>r[c]);
      conds[c]={geral:sum(eps),
        norte:sum(eps.filter(e=>e.orientacao==='norte')),
        sul:sum(eps.filter(e=>e.orientacao==='sul'))};
    }
    const trans={recuperacao:0,regressao:0,preservacao:0,persistente:0};
    rows.forEach(r=>{if(!r.anterior.success&&r.atual.success)trans.recuperacao++;
      else if(r.anterior.success&&!r.atual.success)trans.regressao++;
      else if(r.anterior.success)trans.preservacao++;else trans.persistente++;});
    const a=conds.atual;
    const criterios={geral90:a.geral.taxa>=90,
      norte85:a.norte.taxa>=85,sul85:a.sul.taxa>=85};
    criterios.aprovado=criterios.geral90&&criterios.norte85&&criterios.sul85;
    const out={runAt:new Date().toISOString(),teste:'dagger+geodesico-mapa-real-two-houses-isolado',
      seeds:BASE+'..'+(BASE+N-1)+' ineditas, pareadas entre condicoes',
      cenario:'caixa rua central -> porta casa (norte 11,25 / sul 13,42), 100 eps cada, limite 120s, sucesso <=42px',
      condicoes:{anterior:'neural DAgger r3',atual:'neural DAgger+geodesico v2',referencia:'controlador Etapa12 A*+v2'},
      wallSec:+((Date.now()-t0)/1000).toFixed(1),workers:2,
      resultados:conds,transicoesAtualVsAnterior:trans,criterios,
      hashes:{anterior:hash(path.join(__dirname,'..','dagger/checkpoints/dagger_r3_2026-12-16T09-02-28-062Z.json')),
        atual:hash(path.join(__dirname,'checkpoints/geodesico_v2_2026-12-16T09-10-15-556Z.json')),
        envFast:hash(path.join(ROOT,'etapa5/etapa12_env_fast.js')),
        frenteB:hash(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'))},
      episodios:rows};
    const file=path.join(__dirname,`teste_mapa_real_${out.runAt.replace(/[:.]/g,'-')}.json`);
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log(JSON.stringify({resultados:conds,trans,criterios,wallSec:out.wallSec},null,1));
    console.log('FILE',file,fs.statSync(file).size,hash(file));
  })();
}
