'use strict';const fs=require('fs');const {Pool}=require('./v29_pool_otimizado.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,meetRoom:1,tipOrbit:3,singleLine:1};
// genes dos trabalhadores 1/2 (e ajuda do 0 na linha): arco + clone fino do trabalhador0
const GENES={arcAmp:[.15,1.0],arcRate:[.3,1.6],arcPush:[0,55],tipR:[34,62],standBack:[30,58],
 fineDist:[40,170],fineSpeed:[24,80],fineGain:[.5,2.2],fineLat:[6,34],fineLatGain:[.8,4]};
const KEYS=Object.keys(GENES);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let rngS=1234567;const rnd=()=>{rngS=(rngS*1103515245+12345)%2147483648;return rngS/2147483648;};
const cfgOf=g=>({...BASE,cloneFine:1,...Object.fromEntries(KEYS.map((k,i)=>[k,+g[i].toFixed(3)]))});
const pool=new Pool(2,'v37_worker.js');
async function evalInd(g,seeds){
 const res=await pool.runBatch(seeds.map((seed,id)=>({id,seed,cfg:cfgOf(g)})));
 const slots=res.reduce((a,r)=>a+(r.slotsOk||0),0),seal=res.filter(r=>r.sealT!=null).length,
  reg=res.reduce((a,r)=>a+(r.linhaRegiao||0),0),dist=res.reduce((a,r)=>a+(r.slotsDist||9999),0),
  linha=res.filter(r=>r.linhaCompleta).length,err=res.filter(r=>r.error).length;
 return{fit:slots*100+linha*500+seal*15+reg*4-dist/60-err*200,slots,seal,reg,dist,linha,err};}
(async()=>{
 const trainSeeds=Array.from({length:6},(_,i)=>780800000+i);
 const start=[.55,.7,18,46,42,90,48,1.1,16,2.2]; // v36 + clone fino padrao
 let pop=[start];
 for(let i=1;i<10;i++)pop.push(KEYS.map((k,j)=>clamp(start[j]+(rnd()-.5)*(GENES[k][1]-GENES[k][0])*.7,GENES[k][0],GENES[k][1])));
 const hist=[];
 for(let gen=0;gen<5;gen++){
  const scored=[];
  for(const g of pop){const e=await evalInd(g,trainSeeds);scored.push({g,...e});}
  scored.sort((a,b)=>b.fit-a.fit);
  hist.push({gen,best:scored[0],medianFit:scored[5].fit});
  console.log('gen',gen,'bestFit',scored[0].fit.toFixed(1),'slots',scored[0].slots+'/24','seal',scored[0].seal+'/6','reg',scored[0].reg,'dist',scored[0].dist,'genes',scored[0].g.map(x=>+x.toFixed(2)).join(','));
  const elite=scored.slice(0,3).map(s=>s.g);pop=[...elite];
  while(pop.length<10){const p=elite[Math.floor(rnd()*3)],q=elite[Math.floor(rnd()*3)];
   pop.push(KEYS.map((k,j)=>clamp((rnd()<.5?p[j]:q[j])+(rnd()-.5)*(GENES[k][1]-GENES[k][0])*.22,GENES[k][0],GENES[k][1])));}
 }
 const best=hist[hist.length-1].best;
 // A/B pareado 16 seeds novas: v36 atual vs v37 treinado
 const abSeeds=Array.from({length:16},(_,i)=>780810000+i);
 async function ab(cfg){const t0=Date.now();
  const res=await pool.runBatch(abSeeds.map((seed,id)=>({id,seed,cfg})));
  const wall=(Date.now()-t0)/1000;
  return{selou:res.filter(r=>r.sealT!=null).length,slots:res.reduce((a,r)=>a+(r.slotsOk||0),0),
   linha:res.filter(r=>r.linhaCompleta).length,reg:res.reduce((a,r)=>a+(r.linhaRegiao||0),0),
   falso:res.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
   erros:res.filter(r=>r.error).length,xPorMundo:+(300/(wall/8)).toFixed(1),epsMin:+(16/wall*60).toFixed(1),
   porSeed:res.map(r=>[r.seed,r.sealT,r.slotsOk])};}
 const A=await ab({...BASE,tipR:46,arcAmp:.55,arcRate:.7,arcPush:18});
 const B=await ab(cfgOf(best.g));
 // trace melhor seed B p/ video
 const tr=await pool.runBatch([{id:0,seed:B.porSeed.slice().sort((a,b)=>(b[2]-a[2])||((a[1]??999)-(b[1]??999)))[0][0],cfg:cfgOf(best.g),trace:1},
  {id:1,seed:B.porSeed.slice().sort((a,b)=>a[2]-b[2])[0][0],cfg:cfgOf(best.g),trace:1}]);
 await pool.close();
 fs.mkdirSync('../../prints_v37_treino',{recursive:true});
 for(const r of tr)fs.writeFileSync(`../../prints_v37_treino/trace_${r.seed}.json`,JSON.stringify({result:r,trace:r.trace}));
 const out={hist,bestGenes:Object.fromEntries(KEYS.map((k,i)=>[k,+best.g[i].toFixed(3)])),A_v36:A,B_v37treinado:B,videoSeeds:tr.map(r=>[r.seed,r.sealT,r.slotsOk])};
 fs.writeFileSync('v37_ab.json',JSON.stringify(out,null,1));
 console.log(JSON.stringify({bestGenes:out.bestGenes,A,B,videoSeeds:out.videoSeeds},null,1));
})().catch(e=>{console.error(e);process.exit(1);});
