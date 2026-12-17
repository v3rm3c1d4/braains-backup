// Teste v16: 100 tentativas/objeto (5 blocos x20 seeds), meta 95/100,
// falso sucesso=0, IC95 (Wilson). + 25/cfg vs v15 + regressao 100 pareada.
// Uso: node v16_teste.js <chunk 0..3>  (4 chunks paralelos)
const fs=require('fs'),path=require('path');
const v16=require('./v16_motor_taco.js'),v15=require('./v15_motor_taco.js');
const BASE={sizeW:1,forceNear:.25,switchT:14,standOff:26,pushScale:1,corrGain:1,batNavDist:160,navBatPeriod:6,recoveryT:1.6};
const GEN10=require('./checkpoints/gen010.json').best;
const chunk=+process.argv[2]||0,NCH=4;
const jobs=[];
for(const[cfgName,cfg]of[['base',BASE],['gen10',GEN10]]){
  for(let i=0;i<100;i++)jobs.push({grupo:'obj149',motor:'v16',cfgName,seed:450000000+i,room:0,cfg:{...cfg,forceId:149}});
  for(let i=0;i<100;i++)jobs.push({grupo:'porta1414',motor:'v16',cfgName,seed:440300000+i,room:3,cfg});
  for(let i=0;i<25;i++)jobs.push({grupo:'obj149',motor:'v15',cfgName,seed:450000000+i,room:0,cfg:{...cfg,forceId:149}});
  for(let i=0;i<25;i++)jobs.push({grupo:'porta1414',motor:'v15',cfgName,seed:440300000+i,room:3,cfg});
  for(let room=0;room<4;room++)for(let i=0;i<25;i++){
    jobs.push({grupo:'regressao',motor:'v16',cfgName,seed:440000000+room*100000+i,room,cfg});
    jobs.push({grupo:'regressao',motor:'v15',cfgName,seed:440000000+room*100000+i,room,cfg});}
}
const mine=jobs.filter((_,i)=>i%NCH===chunk);
const out=[];
for(const j of mine){
  const m=j.motor==='v16'?v16:v15;
  const r=m.run(j.seed,j.room,'atual',j.cfg);
  out.push({grupo:j.grupo,motor:j.motor,cfg:j.cfgName,seed:j.seed,room:j.room,
    ok:r.ok,pontos:r.pontos||0,t:r.t,centroDist:r.centroDist!=null?r.centroDist:r.finalDist,
    chosenId:r.chosenId,batContact:r.metrics?r.metrics.batContact:0,
    falsoSucesso:!!(r.ok&&((r.pontos||0)<=0||(r.centroDist!=null&&r.centroDist>22)||r.sealedButOutside)),
    falhaComPontos:!!(!r.ok&&(r.pontos||0)!==0)});
}
fs.writeFileSync(path.join(__dirname,'v16_teste_chunk'+chunk+'.json'),JSON.stringify(out));
console.log('chunk',chunk,'eps',out.length,'ok',out.filter(e=>e.ok).length);
