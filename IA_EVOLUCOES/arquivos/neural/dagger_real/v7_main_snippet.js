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
