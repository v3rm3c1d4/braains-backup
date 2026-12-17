'use strict';const fs=require('fs');const {Pool}=require('./v29_pool_otimizado.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,genericTeam:1,anyBox:1,singleLine:1,tipOrbit:3,currLoop:35};
const G1={arcAmp:.629,arcRate:.632,arcPush:21.174,tipR:37.505,currFine:62.875};
const G2={arcAmp:.677,arcRate:.465,arcPush:28.412,tipR:41.908,currFine:76.094};
const DEF={arcAmp:.55,arcRate:.7,arcPush:18,tipR:46,currFine:60};
async function run(pool,label,cfg,seeds,traceSeed){
 const jobs=seeds.map((seed,id)=>({id,seed,cfg,trace:seed===traceSeed}));
 const t0=Date.now();const res=await pool.runBatch(jobs);const wall=(Date.now()-t0)/1000;
 const out={label,n:seeds.length,ok:res.filter(r=>r.ok).length,selou:res.filter(r=>r.sealT!=null).length,
  slots:res.reduce((a,r)=>a+(r.slotsOk||0),0),linha:res.filter(r=>r.linhaCompleta).length,
  falso:res.filter(r=>r.error).length,epsMin:+(seeds.length/wall*60).toFixed(1),
  xMundo:+((cfg.teamTime)/(wall/(seeds.length/2))).toFixed(0),
  porSeed:res.sort((a,b)=>a.id-b.id).map(r=>[r.seed,r.ok?1:0,r.sealT,r.slotsOk])};
 const tr=res.find(r=>r.trace);if(tr)fs.writeFileSync('v38_trace_'+label+'.json',JSON.stringify(tr.trace));
 console.log(JSON.stringify(out));return out;}
(async()=>{const pool=new Pool(2,'v38_worker.js');const out={};
 // GATE etapa1: 25 seeds ineditas porta8,21
 out.gateE1_base=await run(pool,'gateE1base',{...BASE,...DEF,teamTime:150,currStage:1,currTarget:1},Array.from({length:25},(_,i)=>780950000+i));
 out.gateE1=await run(pool,'gateE1',{...BASE,...G1,teamTime:150,currStage:1,currTarget:1},Array.from({length:25},(_,i)=>780950000+i),780950000);
 // ETAPA3 corrigida: varios bots + grande
 out.etapa3_base=await run(pool,'e3base',{...BASE,...DEF,teamTime:300,currStage:3,currTarget:4,helpMode:1,meetRoom:1},Array.from({length:16},(_,i)=>780940000+i));
 out.etapa3=await run(pool,'e3',{...BASE,...G2,teamTime:300,currStage:3,currTarget:4,helpMode:1,meetRoom:1},Array.from({length:16},(_,i)=>780940000+i),780940000);
 await pool.close();fs.writeFileSync('v38_gate.json',JSON.stringify(out,null,1));console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1);});
