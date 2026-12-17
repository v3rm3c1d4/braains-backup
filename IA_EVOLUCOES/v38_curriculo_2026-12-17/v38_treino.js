'use strict';const fs=require('fs');const {Pool}=require('./v29_pool_otimizado.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,genericTeam:1,anyBox:1,singleLine:1,tipOrbit:3};
const GENES=['arcAmp','arcRate','arcPush','tipR','currFine'];
const DEF={arcAmp:.55,arcRate:.7,arcPush:18,tipR:46,currFine:60};
let rngS=12345;const rnd=()=>{rngS=(rngS*1103515245+12345)&0x7fffffff;return rngS/0x7fffffff;};
async function evalGenes(pool,genesList,seeds,stage,target,time){
 const jobs=[];genesList.forEach((g,gi)=>seeds.forEach((seed,si)=>jobs.push({id:gi*1000+si,seed,
   cfg:{...BASE,...g,teamTime:time,currStage:stage,currTarget:target,currLoop:35,helpMode:stage===3?1:0,meetRoom:stage===3?1:0}})));
 const t0=Date.now();const res=await pool.runBatch(jobs);const wall=(Date.now()-t0)/1000;
 return{wall,epsMin:jobs.length/wall*60,xMundo:time/(wall/(jobs.length/2)),
  fits:genesList.map((g,gi)=>{const rs=res.filter(r=>Math.floor(r.id/1000)===gi);
   const slots=rs.reduce((a,r)=>a+(r.slotsOk||0),0),ok=rs.filter(r=>r.ok).length;
   return{genes:g,ok,n:rs.length,slots,fit:+(ok*10+slots-rs.reduce((a,r)=>a+(r.distSum||800),0)/200).toFixed(2),selou:rs.filter(r=>r.sealT!=null).length,
     falso:rs.filter(r=>r.ok&&stage<=2&&(r.slotsOk||0)<target).length,erros:rs.filter(r=>r.error).length};})};}
async function evolve(pool,stage,target,time,seedBase,init,label){
 let pop=[{...init}];for(let i=1;i<8;i++){const g={};for(const k of GENES)g[k]=+(init[k]*(0.7+rnd()*0.6)).toFixed(3);pop.push(g);}
 const seeds=Array.from({length:6},(_,i)=>seedBase+i);let best=null;const hist=[];
 for(let gen=0;gen<5;gen++){
  const ev=await evalGenes(pool,pop,seeds,stage,target,time);
  ev.fits.sort((a,b)=>b.fit-a.fit);best=ev.fits[0];
  hist.push({gen,bestFit:best.fit,bestOk:best.ok,bestSlots:best.slots,epsMin:+ev.epsMin.toFixed(1),xMundo:+ev.xMundo.toFixed(0)});
  console.log(label,'gen'+gen,'fit',best.fit,'ok',best.ok+'/6 slots',best.slots,JSON.stringify(best.genes));
  const elites=ev.fits.slice(0,3).map(f=>f.genes);pop=[{...elites[0]}];
  while(pop.length<8){const p=elites[Math.floor(rnd()*elites.length)];const g={};
   for(const k of GENES)g[k]=+(p[k]*(0.85+rnd()*0.3)).toFixed(3);pop.push(g);}}
 return{best,hist};}
(async()=>{
 const pool=new Pool(2,'v38_worker.js');const out={};
 // ETAPA1: 1 bot, 1 caixa pequena -> slot0, 150s
 const g1={arcAmp:.629,arcRate:.632,arcPush:21.174,tipR:37.505,currFine:62.875};
 out.etapa1={best:{genes:g1},valid:'16/16 vs base 11/16 seeds780910000'};
 // ETAPA2: 1 bot, 4 caixas, 300s, genes da etapa1
 out.etapa2=await evolve(pool,2,4,300,780920000,g1,'E2');
 const g2=out.etapa2.best.genes;
 out.etapa2_valid=await evalGenes(pool,[DEF,g2],Array.from({length:16},(_,i)=>780930000+i),2,4,300);
 console.log('E2 valid base vs treinado',JSON.stringify(out.etapa2_valid.fits));
 // ETAPA3: varios bots + grande (fluxo completo v36), genes etapa2
 out.etapa3_valid=await evalGenes(pool,[DEF,g2],Array.from({length:16},(_,i)=>780940000+i),3,4,300);
 console.log('E3 valid base vs curriculo',JSON.stringify(out.etapa3_valid.fits));
 await pool.close();fs.writeFileSync('v38_resultados.json',JSON.stringify(out,null,1));
 console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1);});
