'use strict';
// Validacao inedita pareada gen1 congelada vs baseline cfg-v12 (anterior).
// L0-L2: 200 episodios pareados (50/quarto real). L3: 300 pares (2 quartos, <=118s).
// Seeds 300M+ (treino usou 100M/110M/111M; final planejada 200M nao usada). Sem gen2.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker}=require('worker_threads');
const DIR=__dirname;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ck=JSON.parse(fs.readFileSync(path.join(DIR,'checkpoints/gen001.json'),'utf8'));
const GEN1=ck.best, BASE={sizeW:1,forceNear:.25,switchT:14,finalScale:1};
const workerCode=`
const {parentPort}=require('worker_threads');
const v=require(${JSON.stringify(path.join(DIR,'v13_motor_centro.js'))});
function ep(seed,room,cfg){const r=v.run(seed,room,'atual',Object.assign({},cfg));const m=r.metrics||{};
 return {ok:!!r.ok,t:r.t||118,centro:(r.centroDist!=null?r.centroDist:999),
  retirada:!!m.retiradaParede,transporte:!!m.transporte,alinhamento:!!m.alinhamentoFinal,door:r.door};}
parentPort.on('message',job=>{try{
 const out=job.tasks.map(t=>({cfg:t.cfg,seed:t.seed,room:t.room,...ep(t.seed,t.room,t.cfg==='gen1'?job.gen1:job.base)}));
 parentPort.postMessage({id:job.id,out});}catch(e){parentPort.postMessage({id:job.id,error:String(e&&e.stack||e)});}});`;
const NW=3,workers=[];let jid=0;const pend=new Map();
for(let i=0;i<NW;i++){const w=new Worker(workerCode,{eval:true});
 w.on('message',m=>{const p=pend.get(m.id);pend.delete(m.id);m.error?p.reject(new Error(m.error)):p.resolve(m.out);});
 workers.push(w);}
let rr=0;
const runTasks=tasks=>{const chunks=Array.from({length:NW},()=>[]);
 tasks.forEach((t,i)=>chunks[i%NW].push(t));
 return Promise.all(chunks.map(c=>new Promise((resolve,reject)=>{const id=++jid;
  pend.set(id,{resolve,reject});workers[rr++%NW].postMessage({id,tasks:c,gen1:GEN1,base:BASE});})))
  .then(parts=>parts.flat());};
function wilson(k,n){if(!n)return[0,0];const z=1.959964,p=k/n,d=1+z*z/n;
 const c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
 return [Math.max(0,c-h)*100,Math.min(1,c+h)*100];}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function pairedCI(d){const n=d.length,m=mean(d);if(n<2||d.every(x=>x===d[0]))return[m,m];
 const sd=Math.sqrt(d.reduce((a,x)=>a+(x-m)**2,0)/(n-1));
 return [m-1.96*sd/Math.sqrt(n),m+1.96*sd/Math.sqrt(n)];}
const r2=x=>+x.toFixed(2);
(async()=>{
 const t0=Date.now(),B=300000000,tasks=[];
 // L0-L2: 200 episodios pareados
 for(const cfg of['gen1','base'])for(let room=0;room<4;room++)for(let i=0;i<50;i++)
  tasks.push({cfg,seed:B+room*100000+i,room,kind:'L012'});
 // L3: 300 pares x 2 quartos
 for(const cfg of['gen1','base'])for(let i=0;i<300;i++){
  tasks.push({cfg,seed:B+700000+i,room:i%4,kind:'L3a',pair:i});
  tasks.push({cfg,seed:B+800000+i,room:(i+1)%4,kind:'L3b',pair:i});}
 // reanexar kind/pair (worker nao devolve): ordem preservada por chunk round-robin -> reconstruir por chave
 const key=t=>t.cfg+'|'+t.seed+'|'+t.room;
 const meta=new Map(tasks.map(t=>[key(t),t]));
 const out=await runTasks(tasks);
 out.forEach(o=>Object.assign(o,meta.get(key(o))));
 const get=(cfg,kind)=>out.filter(o=>o.cfg===cfg&&o.kind===kind)
  .sort((x,y)=>x.room-y.room||x.seed-y.seed);
 const levels={};
 const defs={L0:o=>o.transporte||o.ok,L1:o=>o.retirada||o.alinhamento||o.ok,L2:o=>o.ok};
 for(const L of['L0','L1','L2']){
  const g=get('gen1','L012'),b=get('base','L012');
  const gk=g.filter(defs[L]).length,bk=b.filter(defs[L]).length,n=g.length;
  const diff=g.map((o,i)=>(defs[L](o)?100:0)-(defs[L](b[i])?100:0));
  levels[L]={n,gen1:{ok:gk,pct:r2(gk/n*100),ic95:wilson(gk,n).map(r2)},
   anterior:{ok:bk,pct:r2(bk/n*100),ic95:wilson(bk,n).map(r2)},
   deltaPp:r2(gk/n*100-bk/n*100),deltaIc95:pairedCI(diff).map(r2),
   discordantes:diff.filter(x=>x!==0).length};}
 // L3 pares
 const pairs=cfg=>{const a=get(cfg,'L3a').sort((x,y)=>x.pair-y.pair),
  b=get(cfg,'L3b').sort((x,y)=>x.pair-y.pair);
  return a.map((o,i)=>({ok:o.ok&&b[i].ok&&(o.t+b[i].t)<=118,t:o.t+b[i].t,
   centro:(o.centro+b[i].centro)/2}));};
 const pg=pairs('gen1'),pb=pairs('base'),n3=pg.length;
 const gk3=pg.filter(x=>x.ok).length,bk3=pb.filter(x=>x.ok).length;
 const diff3=pg.map((o,i)=>(o.ok?100:0)-(pb[i].ok?100:0));
 levels.L3={n:n3,gen1:{ok:gk3,pct:r2(gk3/n3*100),ic95:wilson(gk3,n3).map(r2)},
  anterior:{ok:bk3,pct:r2(bk3/n3*100),ic95:wilson(bk3,n3).map(r2)},
  deltaPp:r2(gk3/n3*100-bk3/n3*100),deltaIc95:pairedCI(diff3).map(r2),
  discordantes:diff3.filter(x=>x!==0).length,
  nota:'equipe sequencial 2 quartos <=118s (proxy, nao 2 agentes simultaneos)'};
 // centro/tempo nos 200 L2 + por quarto
 const g=get('gen1','L012'),b=get('base','L012');
 const centro={gen1:r2(mean(g.map(o=>Math.min(o.centro,200)))),
  anterior:r2(mean(b.map(o=>Math.min(o.centro,200)))),
  deltaPareadoIc95:pairedCI(g.map((o,i)=>o.centro-b[i].centro)).map(r2)};
 const tempo={gen1:r2(mean(g.filter(o=>o.ok).map(o=>o.t))),
  anterior:r2(mean(b.filter(o=>o.ok).map(o=>o.t))),
  deltaPareadoIc95:pairedCI(g.map((o,i)=>o.t-b[i].t)).map(r2)};
 const porQuarto=[0,1,2,3].map(room=>{const gr=g.filter(o=>o.room===room);
  return {room,door:gr[0].door,n:gr.length,ok:gr.filter(o=>o.ok).length,
   pct:r2(gr.filter(o=>o.ok).length/gr.length*100),
   centro:r2(mean(gr.map(o=>o.centro))),tempo:r2(mean(gr.map(o=>o.t)))};});
 const report={stamp:new Date().toISOString(),duracaoMin:r2((Date.now()-t0)/60000),
  tarefa:'auditoria gen1 pos-restart VM + congelamento + validacao inedita pareada (sem gen2)',
  cenario:'quartos reais Two Houses JSON2018 (35x57 tile64, walls315, debris53 objetos reais), motor v13 centro<=22px, fisica lab dt1/60 AABB sem rotacao (nao Box2D); raios no visual aprovado, nao no motor headless',
  seeds:{base:B,uso:'ineditas; treino 100M/110M/111M, gen2 112M nao usada aqui'},
  cfgGen1:GEN1,cfgAnterior:BASE,
  cfgIdentica:JSON.stringify(GEN1)===JSON.stringify(BASE),
  niveis:levels,centroVaoPx:centro,tempoS:tempo,porQuarto,
  hashes:{gen001:sha(path.join(DIR,'checkpoints/gen001.json')),
   gen000:sha(path.join(DIR,'checkpoints/gen000.json')),
   motorV13:sha(path.join(DIR,'v13_motor_centro.js')),
   worker:sha(path.join(DIR,'worker.js')),
   logOriginal:sha(path.join(DIR,'logs/treino_noturno.log')),
   json2018:sha(path.join(DIR,'../../recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))}};
 const rf=path.join(DIR,'validacao_gen1_'+report.stamp.replace(/[:.]/g,'-')+'.json');
 fs.writeFileSync(rf,JSON.stringify(report,null,1));
 console.log(JSON.stringify(report,null,1));console.log('FILE',rf,sha(rf));
 workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
