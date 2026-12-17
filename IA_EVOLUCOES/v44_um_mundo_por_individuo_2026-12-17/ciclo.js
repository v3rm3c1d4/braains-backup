'use strict';
// V44 continuo: geracoes de individuos, UM MUNDO POR INDIVIDUO, cada um no
// seu quarto real isolado. Init nova por individuo, so 50 humanas Teach 2-51.
// Sem promocao automatica. Logs/checkpoints append-only, retomada sem reset.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const{execFileSync}=require('child_process');
const{Pool,summarize}=require('./pool.js');
const MUNDOS=+(process.env.MUNDOS||2); // max throughput medido (bench_v44.json)
const POR_GRUPO=6, PER_EVAL=25;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const log=(f,o)=>fs.appendFileSync(path.join(__dirname,f),JSON.stringify(o)+'\n');
const linhas=f=>{try{return fs.readFileSync(path.join(__dirname,f),'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l));}catch{return[];}};
function status(o){const s={quando:new Date().toISOString(),mundos:MUNDOS,regime:'um mundo por individuo, cada um no seu quarto real isolado',
 referenciaAnterior:'combo_v43 43/125 [0,21,1,21,0]',...o};
 fs.writeFileSync(path.join(__dirname,'status.json'),JSON.stringify(s,null,1));
 try{fs.writeFileSync(path.join(__dirname,'..','sala_isolada_v43','v44_status.json'),JSON.stringify(s,null,1));}catch{}
 console.log('STATUS',JSON.stringify(s));}
const VARIANTES=[
 {H:64,epochs:800,lr:0.001,noise:0,wd:1e-5,moveScale:1},
 {H:96,epochs:800,lr:0.001,noise:0.02,wd:2e-4,moveScale:0.85},
 {H:128,epochs:600,lr:0.0005,noise:0,wd:1e-5,moveScale:0.65},
 {H:64,epochs:1200,lr:0.002,noise:0.05,wd:1e-3,moveScale:0.85},
 {H:96,epochs:400,lr:0.001,noise:0,wd:2e-4,moveScale:0.65},
 {H:128,epochs:1000,lr:0.001,noise:0.02,wd:1e-5,moveScale:1}];
function configs(gen){const out=[];
 for(let g=0;g<5;g++)for(let i=0;i<POR_GRUPO;i++){const v=VARIANTES[(i+gen)%VARIANTES.length];
  out.push({nome:`g${gen}_sala${g}_ind${i}`,group:g,seed:60000+gen*1000+g*100+i*7,
   H:v.H,epochs:v.epochs,lr:v.lr,noise:v.noise,wd:v.wd,moveScale:v.moveScale});}
 return out;}
(async()=>{
 const pool=new Pool(MUNDOS);
 let gen=linhas('geracoes.jsonl').length;
 let epsTotal=linhas('avaliacoes_v44.jsonl').reduce((a,r)=>a+(r.total||0),0);
 status({fase:'inicio',geracao:gen,epsAvaliadosV44:epsTotal});
 for(;;gen++){
  const cfgs=configs(gen),t0=Date.now();
  status({fase:'treinando individuos (init nova, so 50 humanas)',geracao:gen,individuos:cfgs.length,epsAvaliadosV44:epsTotal});
  execFileSync('python3',['treinar_par.py',JSON.stringify(cfgs),String(MUNDOS)],
   {cwd:__dirname,stdio:'inherit',env:{...process.env,OMP_NUM_THREADS:'1',OPENBLAS_NUM_THREADS:'1'}});
  // avaliacao: cada individuo no seu quarto, MUNDOS mundos simultaneos
  const jobs=[];let id=0;const pesos={};
  for(const c of cfgs){pesos[c.nome]=JSON.parse(fs.readFileSync(path.join(__dirname,'checkpoints',c.nome+'.json'),'utf8'));
   for(let i=0;i<PER_EVAL;i++)jobs.push({id:id++,seed:844100000+gen*1000000+c.group*100000+i,
    group:c.group,jitter:20,individuo:c.nome,weights:pesos[c.nome],exec:{moveScale:c.moveScale}});}
  status({fase:'avaliando: um mundo por individuo/quarto',geracao:gen,individuos:cfgs.length,epsAvaliadosV44:epsTotal});
  const{results,seconds}=await pool.run(jobs);epsTotal+=results.length;
  const epsMin=+(results.length/seconds*60).toFixed(1);
  const porInd={};
  for(const c of cfgs){const rs=results.filter(r=>r.individuo===c.nome);const s=summarize(rs);
   porInd[c.nome]={...c,ok:s.ok,total:s.total,porGrupo:s.porGrupo,minCentroMedio:s.minCentroMedio,erros:s.erros,
    pesosSha:sha(fs.readFileSync(path.join(__dirname,'checkpoints',c.nome+'.json')))};
   log('avaliacoes_v44.jsonl',{nome:c.nome,geracao:gen,group:c.group,seedBase:844100000+gen*1000000,
    perGrupo:PER_EVAL,jitter:20,mundos:MUNDOS,epsPorMin:epsMin,moveScale:c.moveScale,...s,
    resultados:rs.map(({trace,...r})=>r)});}
  // melhor por sala nesta geracao (nao esconder ruins: tabela completa no log)
  const melhores=[];
  for(let g=0;g<5;g++){const cand=Object.values(porInd).filter(x=>x.group===g)
    .sort((a,b)=>b.ok-a.ok||a.minCentroMedio-b.minCentroMedio)[0];melhores.push(cand);}
  // combo da geracao no dev padrao 25/grupo (comparavel ao 43/125)
  const combo={specialists:melhores.map(m=>pesos[m.nome]),
   origem:{geracao:gen,individuos:melhores.map(m=>m.nome),moveScales:melhores.map(m=>m.moveScale),
    regra:'melhor por sala na geracao; init nova; so 50 humanas Teach 2-51'}};
  const comboPath=path.join(__dirname,'checkpoints',`combo_g${gen}.json`);
  if(!fs.existsSync(comboPath))fs.writeFileSync(comboPath,JSON.stringify(combo));
  const cjobs=[];id=0;
  for(let g=0;g<5;g++)for(let i=0;i<25;i++)cjobs.push({id:id++,seed:843100000+g*100000+i,group:g,
   jitter:20,individuo:`combo_g${gen}`,weights:combo,exec:{moveScale:melhores[g].moveScale}});
  const cres=await pool.run(cjobs);epsTotal+=cres.results.length;
  const cs=summarize(cres.results);
  let inedito=null;
  if(cs.ok>43){const ijobs=[];id=0;
   for(let g=0;g<5;g++)for(let i=0;i<50;i++)ijobs.push({id:id++,seed:845000000+gen*1000000+g*100000+i,
    group:g,jitter:20,individuo:`combo_g${gen}`,weights:combo,exec:{moveScale:melhores[g].moveScale}});
   const ires=await pool.run(ijobs);epsTotal+=ires.results.length;inedito=summarize(ires.results);}
  const rec={geracao:gen,quando:new Date().toISOString(),mundos:MUNDOS,epsPorMinAvaliacao:epsMin,
   segundosGeracao:Math.round((Date.now()-t0)/1000),epsAvaliadosV44:epsTotal,
   individuos:Object.values(porInd).map(({nome,group,ok,total,minCentroMedio,moveScale,H,epochs,seed})=>({nome,group,ok,total,minCentroMedio,moveScale,H,epochs,seed})),
   melhoresPorSala:melhores.map(m=>({sala:m.group,nome:m.nome,ok:m.ok+'/'+m.total,minCentroMedio:m.minCentroMedio})),
   comboDev125:{ok:cs.ok,porGrupo:cs.porGrupo,minCentroMedio:cs.minCentroMedio,erros:cs.erros},
   comboInedito250:inedito,referenciaAnterior:'43/125',promovido:false};
  log('geracoes.jsonl',rec);
  status({fase:'geracao concluida',geracao:gen,epsAvaliadosV44:epsTotal,epsPorMinAvaliacao:epsMin,
   comboDev125:cs.ok+'/125',porGrupo:cs.porGrupo,melhoresPorSala:rec.melhoresPorSala,
   comboInedito250:inedito?inedito.ok+'/250':null});
  console.log('GERACAO',JSON.stringify({gen,combo:cs.ok+'/125',porGrupo:cs.porGrupo,epsMin,epsTotal}));
 }
})().catch(e=>{console.error('ERRO_CICLO',e);process.exit(1);});
