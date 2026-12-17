'use strict';
const fs=require('fs'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const BASE=6500000,N=500;
if(!isMainThread){
  const {mulberry32,clamp,dist}=require('./etapa5_box_transport_env.js');
  const {Etapa10AAgent}=require('./etapa10a_posicionamento.js');
  const {Etapa11Agent}=require('./etapa11_posicionamento.js');
  const {EnvB,DOORS,wallAABBs,debris,W,H,T}=require('./etapa5_frenteB_nivel4.js');
  const v2=JSON.parse(fs.readFileSync('etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json','utf8')).params;
  function ep(i,use11){
    const seed=BASE+i,rnd=mulberry32(seed),dest=DOORS[i%2];let boxC;
    do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
    const obstacles=wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
    const ang=rnd()*Math.PI*2;
    const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
    const env=new EnvB({x:boxC.x-28,y:boxC.y-28,width:56,height:56},{...dest},agentPos,obstacles);
    const ag=use11?new Etapa11Agent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y})
                   :new Etapa10AAgent(v2,obstacles,{w:W*T,h:H*T},{x:dest.x,y:dest.y});
    let steps=0,minD=dist(env.box,dest);const success=()=>dist(env.box,dest)<=42;
    while(steps<7200&&!success()){env.step(ag.act(env));steps++;minD=Math.min(minD,dist(env.box,dest));}
    return {seed,success:success(),time:+(steps/60).toFixed(1),
      positionReached:ag.positionReached,timeToPosition:ag.timeToPosition,
      stagnations:ag.stagnations??null,escapes:ag.escapes??null,
      minDistance:Math.round(minD),finalDistance:Math.round(dist(env.box,dest))};
  }
  const out=[];
  for(let i=workerData.from;i<workerData.to;i++)out.push({i,a:ep(i,true),b:ep(i,false)});
  parentPort.postMessage(out);
}else{
  const wilson=(k,n)=>{const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));
    return [+((c-m)/d).toFixed(4),+((c+m)/d).toFixed(4)];};
  const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  (async()=>{
    const chunks=[];for(let w=0;w<4;w++)chunks.push(new Promise(res=>{
      const wk=new Worker(__filename,{workerData:{from:w*125,to:(w+1)*125}});
      wk.on('message',res);}));
    const rows=(await Promise.all(chunks)).flat().sort((x,y)=>x.i-y.i);
    const A=rows.map(r=>r.a),B=rows.map(r=>r.b);
    const sum=eps=>{const k=eps.filter(e=>e.success).length;
      const t=eps.map(e=>e.time).sort((a,b)=>a-b);
      return {n:eps.length,successes:k,successRate:+(k/eps.length).toFixed(4),
        ic95:wilson(k,eps.length),tempoMedia:+(t.reduce((s,x)=>s+x,0)/t.length).toFixed(2),
        tempoMediana:t[250],failSeeds:eps.filter(e=>!e.success).map(e=>e.seed)};};
    const trans={recuperacao:0,regressao:0,preservacao:0,persistente:0};
    rows.forEach(({a,b})=>{if(!b.success&&a.success)trans.recuperacao++;
      else if(b.success&&!a.success)trans.regressao++;
      else if(b.success)trans.preservacao++;else trans.persistente++;});
    const out={runAt:new Date().toISOString(),etapa:'11-validacao500-ineditos',
      seeds:BASE+'..'+(BASE+N-1)+' fixadas antes',
      config:{stagWindow:1.5,navCap:8,escape:true},
      dev6400000:{base10A:'459/500 91.8%',etapa11:'463/500 92.6%'},
      hashes:{etapa11:hash('etapa11_posicionamento.js'),etapa10a:hash('etapa10a_posicionamento.js')},
      etapa11:sum(A),etapa10a:sum(B),transicoes:trans,
      episodiosEtapa11:A,episodiosEtapa10a:B};
    const file=`etapa11_validacao_${out.runAt.replace(/[:.]/g,'-')}.json`;
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log('etapa11',JSON.stringify(out.etapa11));
    console.log('etapa10a',JSON.stringify(out.etapa10a));
    console.log('transicoes',JSON.stringify(trans));
    console.log('FILE',file,fs.statSync(file).size,hash(file));
  })();
}
