'use strict';const fs=require('fs');const {Pool}=require('./v29_pool_otimizado.js');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,meetRoom:1,tipOrbit:3,tipR:46,arcAmp:.55,arcRate:.7,arcPush:18,singleLine:1};
(async()=>{const pool=new Pool(2,'v36_worker.js');
 const seeds=[780700007,780700002];
 const res=await pool.runBatch(seeds.map((seed,id)=>({id,seed,cfg:CFG,trace:1})));await pool.close();
 for(const r of res){fs.writeFileSync(`../../prints_v36_reta/trace_${r.seed}.json`,JSON.stringify({result:r,trace:r.trace}));
  console.log(r.seed,'sealT',r.sealT,'slots',r.slotsOk,'linha',r.linhaCompleta,'frames',r.trace?r.trace.length:0);}
})().catch(e=>{console.error(e);process.exit(1);});
