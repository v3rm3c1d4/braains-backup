// node sweep_v24.js <chunk> <n> <seedBase> <tag>; env MOTOR, CONFIGS, CASES, WORKERS
const fs=require('fs'),path=require('path');
const motor=require(process.env.MOTOR||'./v27_motor_box2d.js');
const CASES=JSON.parse(process.env.CASES||'[{"nome":"porta8,21","room":0},{"nome":"porta23,14","room":1},{"nome":"porta29,42","room":2},{"nome":"porta14,14","room":3},{"nome":"grande149","room":0,"forceId":149}]');
const chunk=+process.argv[2]||0,N=+process.argv[3]||25,seedBase=+process.argv[4]||640000000,tag=process.argv[5]||'v24ab';
const CONFIGS=JSON.parse(process.env.CONFIGS||'[{"nome":"v24","cfg":{"sizeW":1,"forceNear":.25,"switchT":14,"standOff":46,"hybridServo":1,"pivotV2":1,"grandeV24":1}}]');
const jobs=[];
CASES.forEach((c,ci)=>{for(const cc of CONFIGS)for(let i=0;i<N;i++)
  jobs.push({caso:c.nome,room:c.room,cfgName:cc.nome,seed:seedBase+ci*100000+i,
    cfg:c.forceId?{...cc.cfg,forceId:c.forceId}:cc.cfg});});
const W=+process.env.WORKERS||4;
const mine=jobs.filter((_,i)=>i%W===chunk),out=[];
for(const j of mine){const r=motor.run(j.seed,j.room,'atual',j.cfg);
  out.push({caso:j.caso,cfg:j.cfgName,seed:j.seed,ok:r.ok,pontos:r.pontos||0,t:r.t,
    centroDist:r.metrics?r.metrics.centroDist:r.finalDist,anguloDeg:r.metrics?r.metrics.anguloDeg:null,
    posFinal:r.metrics?r.metrics.posFinal:null,minY:r.metrics?r.metrics.minY:null,
    chosenId:r.chosenId,batContact:r.metrics?r.metrics.batContact:0,alignLatMed:r.metrics?r.metrics.alignLatMed:null,alignMaxLat:r.metrics?r.metrics.alignMaxLat:null,alignRealigns:r.metrics?r.metrics.alignRealigns:0,alignPushTicks:r.metrics?r.metrics.alignPushTicks:0,moved:r.moved,pivots:r.metrics?r.metrics.pivots:0,
    falsoSucesso:!!(r.ok&&((r.pontos||0)<=0||(r.metrics&&r.metrics.centroDist>22)||r.sealedButOutside)),
    falhaComPontos:!!(!r.ok&&(r.pontos||0)!==0)});}
fs.writeFileSync(path.join(__dirname,tag+'_chunk'+chunk+'.json'),JSON.stringify(out));
console.log(tag,'chunk',chunk,'eps',out.length,'ok',out.filter(e=>e.ok).length);
