'use strict';const{parentPort}=require('worker_threads');
// CEREBRO UNICO: mesmo cfg p/ todas salas e todos bots. forceId so
// define a TAREFA grande149 (qual movel selar), nao muda inteligencia.
const CEREBRO={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,
 pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1};
parentPort.on('message',job=>{try{
 const motor=require(job.equipe?'./motor_equipe_unico.js':'./motor_unico.js');
 const trace=job.trace?[]:null;
 const cfg={...CEREBRO,...(job.cfg||{})};
 if(job.caso===4)cfg.forceId=149;
 if(job.equipe)Object.assign(cfg,{forceId:149,teamLine:1,teamTime:300,
  genericTeam:1,anyBox:1,helpMode:1,twoLayers:1,tipOrbit:3,jamHold:1,
  teamBots:4});
 const r=motor.run(job.seed,job.caso===4?0:job.caso,'atual',cfg,trace);
 parentPort.postMessage({id:job.id,lote:job.lote,caso:job.caso,seed:job.seed,
  ok:!!r.ok,t:r.t,centro:r.centroDist!=null?r.centroDist:
   (r.metrics?r.metrics.centroDist:r.finalDist),
  chosenId:r.chosenId,linhaCompleta:!!r.linhaCompleta,
  sealT:r.team?r.team.sealT:null,slotsOk:r.team?r.team.slotsOk:null,
  jam:r.team?r.team.jam:null,
  falso:r.ok&&!(r.centroDist<=22)?1:0,trace});
}catch(e){parentPort.postMessage({id:job.id,lote:job.lote,caso:job.caso,
 seed:job.seed,error:String(e.stack||e)});}});
