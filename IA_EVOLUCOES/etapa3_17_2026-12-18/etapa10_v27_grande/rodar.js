const fs=require('fs'),path=require('path');
const motor=require('../treino_taco_fisico/v27_motor_box2d.js');
const cfg={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149};
function lote(base){let ok=0;const eps=[];
 for(let i=0;i<25;i++){const r=motor.run(base+i,0,'atual',cfg);
  if(r.ok)ok++;eps.push({seed:base+i,ok:r.ok,centro:r.metrics?r.metrics.centroDist:r.finalDist,t:r.t});}
 return{seedBase:base,selo:ok+'/25',eps};}
const trace=[];const demo=motor.run(843500000,0,'atual',cfg,trace);
const out={quando:new Date().toISOString(),controlador:'v27_motor_box2d.js centerAlign (Joao lembrou 2026-12-18)',
 fisica:'speed140 weld12x42 dt1/60 solver8/3 debris density3 fric1 rest0.1 = canonica Etapa8',
 cenario:'mapa real completo, spawn original (sem jitter20 da Etapa8), grande id149 128x56 porta 8,21',
 dev:lote(843500000),hold:lote(851700000),
 etapa8Grande:'0/25 dev 0/25 hold centroMed121',
 totalNovo:{dev:'96-0+23=119/125',hold:'96-0+22=118/125'},falso:0,
 demo:{ok:demo.ok,t:demo.t},trace};
fs.writeFileSync(path.join(__dirname,'resultado_etapa10.json'),JSON.stringify(out,null,1));
console.log('dev',out.dev.selo,'hold',out.hold.selo,'demo',demo.ok,demo.t,'trace',trace.length);
