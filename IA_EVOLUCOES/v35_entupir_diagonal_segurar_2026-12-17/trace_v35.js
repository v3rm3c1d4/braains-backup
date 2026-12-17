'use strict';const fs=require('fs');
const m=require('../neural/treino_taco_fisico/v35_entupir_diagonal_segurar.js');
const CFG={sizeW:1,forceNear:.25,switchT:14,standOff:46,hybridServo:1,pivotV2:1,grandeV24:1,grandeV25:1,grandeV26:1,centerAlign:1,forceId:149,teamLine:1,teamTime:300,genericTeam:1,anyBox:1,helpMode:1,twoLayers:1,tipOrbit:3,jamHold:1};
for(const seed of [780700008,780700010]){
  const trace=[];const r=m.run(seed,0,'atual',CFG,trace);
  const result={seed,ok:!!r.ok,sealT:r.team?r.team.sealT:null,slotsOk:r.team?r.team.slotsOk:0,jam:r.team?r.team.jam:null};
  fs.writeFileSync(__dirname+'/trace_'+seed+'.json',JSON.stringify({trace,result}));
  console.log(seed,JSON.stringify(result),'frames',trace.length);
}
