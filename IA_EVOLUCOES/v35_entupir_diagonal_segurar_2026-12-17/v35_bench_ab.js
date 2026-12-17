'use strict';const {Pool}=require('./v29_pool_otimizado.js');const fs=require('fs');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,twoLayers:1,tipOrbit:3};
async function runCfg(w,seeds,cfg){const pool=new Pool(w,'v35_worker.js');const t0=Date.now();
 const res=await pool.runBatch(seeds.map((seed,id)=>({id,seed,cfg})));await pool.close();
 const wallS=(Date.now()-t0)/1000;res.sort((a,b)=>a.id-b.id);
 const avg=f=>+(res.reduce((a,r)=>a+f(r),0)/res.length).toFixed(1);
 return{workers:w,n:seeds.length,wallS:+wallS.toFixed(1),
  xPorMundo:+(300/(wallS/(seeds.length/w))).toFixed(1),
  selou:res.filter(r=>r.sealT!=null).length,
  seloFinal:res.reduce((a,r)=>a+(r.jam?r.jam.seloFinal:0),0),
  slots:res.reduce((a,r)=>a+(r.slotsOk||0),0),
  camadasCompletas:res.reduce((a,r)=>a+(r.jam?r.jam.camadasCompletas:0),0),
  falso:res.filter(r=>r.ok&&!(r.linhaCompleta&&r.slotsOk===4&&r.centro<=22)).length,
  erros:res.filter(r=>r.error).length,
  coberturaPortaMedia:avg(r=>r.jam?r.jam.porta.coberturaPct:0),
  gapPortaMedio:avg(r=>r.jam?r.jam.porta.gapPx:0),
  coberturaAtrasMedia:avg(r=>r.jam?r.jam.atras.coberturaPct:0),
  gapAtrasMedio:avg(r=>r.jam?r.jam.atras.gapPx:0),
  extrasAtrasTotal:res.reduce((a,r)=>a+(r.jam?r.jam.extrasAtras:0),0),
  diagonal:res.reduce((a,r)=>a+(r.jam?r.jam.diagonal:0),0),
  botsSegurandoMedia:avg(r=>r.jam?r.jam.botsSegurando:0),
  sealLostTotal:res.reduce((a,r)=>a+(r.sealLost||0),0),
  sealTMedioSelados:(()=>{const s=res.filter(r=>r.sealT!=null);return s.length?+(s.reduce((a,r)=>a+r.sealT,0)/s.length).toFixed(1):null;})(),
  porSeed:res.map(r=>({seed:r.seed,sealT:r.sealT,slots:r.slotsOk,jam:r.jam,sealLost:r.sealLost,error:r.error||null}))};}
(async()=>{const n=+(process.argv[2]||16),base=+(process.argv[3]||780700000);
 const seeds=Array.from({length:n},(_,i)=>base+i);const out={seeds,teamTime:300};
 out.v34_reuniao_2camadas_arco=await runCfg(2,seeds,{...CFG,meetRoom:1});
 out.v35_entupir_diagonal_segurar=await runCfg(2,seeds,{...CFG,jamHold:1});
 fs.writeFileSync('v35_ab.json',JSON.stringify(out,null,1));
 console.log(JSON.stringify(out,null,1));})().catch(e=>{console.error(e);process.exit(1);});
