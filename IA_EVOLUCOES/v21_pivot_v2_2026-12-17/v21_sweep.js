// sweep v21: node v20_sweep.js <chunk> <n> <seedBase> <tag> ; configs via env CONFIGS json
const fs=require('fs'),path=require('path');
const motor=require(process.env.MOTOR||'./v21_motor_box2d.js');
const CASES=[{nome:'porta8,21',room:0},{nome:'porta23,14',room:1},{nome:'porta29,42',room:2},
 {nome:'porta14,14',room:3},{nome:'grande149',room:0,forceId:149}];
const chunk=+process.argv[2]||0,N=+process.argv[3]||10,seedBase=+process.argv[4]||490000000,tag=process.argv[5]||'v20sweep';
const CONFIGS=JSON.parse(process.env.CONFIGS||'[{"nome":"base","cfg":{"sizeW":1,"forceNear":.25,"switchT":14,"standOff":52}}]');
const jobs=[];
CASES.forEach((c,ci)=>{for(const cc of CONFIGS)for(let i=0;i<N;i++)
  jobs.push({caso:c.nome,room:c.room,cfgName:cc.nome,seed:seedBase+ci*100000+i,
    cfg:c.forceId?{...cc.cfg,forceId:c.forceId}:cc.cfg});});
const W=+process.env.WORKERS||4;
const mine=jobs.filter((_,i)=>i%W===chunk),out=[];
for(const j of mine){const r=motor.run(j.seed,j.room,'atual',j.cfg);
  out.push({caso:j.caso,cfg:j.cfgName,seed:j.seed,ok:r.ok,pontos:r.pontos||0,t:r.t,
    centroDist:r.metrics?r.metrics.centroDist:r.finalDist,anguloDeg:r.metrics?r.metrics.anguloDeg:null,
    chosenId:r.chosenId,batContact:r.metrics?r.metrics.batContact:0,moved:r.moved,pivots:r.metrics?r.metrics.pivots:0,pivotGateRejected:r.metrics?r.metrics.pivotGateRejected:0,
    falsoSucesso:!!(r.ok&&((r.pontos||0)<=0||(r.metrics&&r.metrics.centroDist>22)||r.sealedButOutside)),
    falhaComPontos:!!(!r.ok&&(r.pontos||0)!==0)});}
fs.writeFileSync(path.join(__dirname,tag+'_chunk'+chunk+'.json'),JSON.stringify(out));
console.log(tag,'chunk',chunk,'eps',out.length,'ok',out.filter(e=>e.ok).length);
