// Teste v17 porta 14,14: validacao 100 seeds INEDITAS (440400000+i, nunca
// usadas em v16/dev), regressao geral 100 (441000000+room*100000+i) e movel
// grande 100 (451000000+i), v17 vs v16 mesmas seeds, base+gen10, falso=0.
// Uso: node v17_teste.js <chunk 0..3>
const fs=require('fs'),path=require('path');
const v17=require('./v17_motor_taco.js'),v16=require('./v16_motor_taco.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:26,pushScale:1,corrGain:1,batNavDist:160,navBatPeriod:6,recoveryT:1.6};
const GEN10=require('./checkpoints/gen010.json').best;
const chunk=+process.argv[2]||0,NCH=4,jobs=[];
for(const[cfgName,cfg]of[['base',BASE],['gen10',GEN10]]){
  for(const[motorName,motor]of[['v17',v17],['v16',v16]]){
    for(let i=0;i<100;i++)jobs.push({grupo:'porta1414',motorName,motor,cfgName,seed:440400000+i,room:3,cfg});
    for(let room=0;room<4;room++)for(let i=0;i<25;i++)
      jobs.push({grupo:'regressao',motorName,motor,cfgName,seed:441000000+room*100000+i,room,cfg});
    for(let i=0;i<100;i++)jobs.push({grupo:'obj149',motorName,motor,cfgName,seed:451000000+i,room:0,cfg:{...cfg,forceId:149}});
  }
}
const mine=jobs.filter((_,i)=>i%NCH===chunk),out=[];
for(const j of mine){
  const r=j.motor.run(j.seed,j.room,'atual',j.cfg);
  out.push({grupo:j.grupo,motor:j.motorName,cfg:j.cfgName,seed:j.seed,room:j.room,
    ok:r.ok,pontos:r.pontos||0,t:r.t,centroDist:r.metrics?r.metrics.centroDist:r.finalDist,
    chosenId:r.chosenId,batContact:r.metrics?r.metrics.batContact:0,
    falsoSucesso:!!(r.ok&&((r.pontos||0)<=0||(r.metrics&&r.metrics.centroDist>22)||r.sealedButOutside)),
    falhaComPontos:!!(!r.ok&&(r.pontos||0)!==0)});
}
fs.writeFileSync(path.join(__dirname,'v17_teste_chunk'+chunk+'.json'),JSON.stringify(out));
console.log('chunk',chunk,'eps',out.length,'ok',out.filter(e=>e.ok).length);
