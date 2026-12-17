// Rebaseline v18 Box2D rotacao: 5 casos x100 seeds pareadas referencia(base)+gen10.
// Uso: node v18_teste.js <chunk 0..3> <nPorCaso> <tag>
const fs=require('fs'),path=require('path');
const motor=require(process.env.MOTOR||'./v18_motor_box2d.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:+process.env.STANDOFF||26,pushScale:1,corrGain:1,batNavDist:160,navBatPeriod:6,recoveryT:1.6,torqueGain:+(process.env.TORQUE||0)};
const GEN10=require('./checkpoints/gen010.json').best;
const CASES=[{nome:'porta8,21',room:0},{nome:'porta23,14',room:1},{nome:'porta29,42',room:2},
 {nome:'porta14,14',room:3},{nome:'grande149',room:0,forceId:149}];
const chunk=+process.argv[2]||0,N=+process.argv[3]||100,tag=process.argv[4]||'v18';
const jobs=[];
CASES.forEach((c,ci)=>{for(const[cfgName,cfg]of[['base',BASE],['gen10',GEN10]])
  for(let i=0;i<N;i++)jobs.push({caso:c.nome,room:c.room,cfgName,seed:480000000+ci*100000+i,
    cfg:c.forceId?{...cfg,forceId:c.forceId}:cfg});});
const mine=jobs.filter((_,i)=>i%4===chunk),out=[];
for(const j of mine){
  const r=motor.run(j.seed,j.room,'atual',j.cfg);
  out.push({caso:j.caso,cfg:j.cfgName,seed:j.seed,ok:r.ok,pontos:r.pontos||0,t:r.t,
    centroDist:r.metrics?r.metrics.centroDist:r.finalDist,
    anguloDeg:r.metrics?r.metrics.anguloDeg:null,chosenId:r.chosenId,
    batContact:r.metrics?r.metrics.batContact:0,
    falsoSucesso:!!(r.ok&&((r.pontos||0)<=0||(r.metrics&&r.metrics.centroDist>22)||r.sealedButOutside)),
    falhaComPontos:!!(!r.ok&&(r.pontos||0)!==0)});
}
fs.writeFileSync(path.join(__dirname,tag+'_teste_chunk'+chunk+'.json'),JSON.stringify(out));
console.log(tag,'chunk',chunk,'eps',out.length,'ok',out.filter(e=>e.ok).length);
