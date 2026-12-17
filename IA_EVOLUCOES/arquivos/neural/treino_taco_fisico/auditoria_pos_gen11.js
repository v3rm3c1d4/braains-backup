'use strict';
// Auditoria isolada pos-gen11 (candidate_diagnostic, SEM promocao, SEM gen12):
// fitness falha=0, finalScale, movel grande 128x56, porta 14,14, revalidacao pareada.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const v=require('./v15_motor_taco.js');
const {Worker}=require('worker_threads');
const DIR=__dirname;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ck11=JSON.parse(fs.readFileSync(path.join(DIR,'checkpoints/gen011.json'),'utf8'));
const ck10=JSON.parse(fs.readFileSync(path.join(DIR,'checkpoints/gen010.json'),'utf8'));
function agg(nome,cfg,room,forceId,base,n){
  let ok=0,semPlano=0,desl=0,fd=0,bat=0,ptsFalha=0,ptsOk=0,ret=0;
  const escolhidos={};
  for(let i=0;i<n;i++){
    const c=Object.assign({},cfg); if(forceId)c.forceId=forceId;
    const r=v.run(base+i,room,'atual',c),m=r.metrics||{};
    if(r.ok){ok++;ptsOk+=r.pontos||0;}else ptsFalha+=r.pontos||0;
    if(r.semPlano)semPlano++;
    desl+=m.deslocamentoMax||0; fd+=r.finalDist||m.centroDist||0; bat+=m.batContact||0;
    if(m.retiradaParede)ret++;
    const k=r.chosenId+' '+(r.chosenSize||[]).join('x'); escolhidos[k]=(escolhidos[k]||0)+1;
  }
  return{nome,n,ok,sucessoPct:ok/n*100,semPlano,deslocamentoMedioPx:+(desl/n).toFixed(1),
    distFinalMediaPx:+(fd/n).toFixed(1),batContatoMedio:Math.round(bat/n),
    retiradaParede:ret,pontosFalhaTotal:ptsFalha,pontosSucessoTotal:ptsOk,escolhidos};
}
const workers=[];let jobId=0;const pending=new Map();
for(let i=0;i<3;i++){const w=new Worker(path.join(DIR,'worker_v15.js'));
  w.on('message',m=>{if(m.progress)return;const p=pending.get(m.id);pending.delete(m.id);
    m.error?p.reject(new Error(m.error)):p.resolve(m.res);});workers.push(w);}
let rr=0;
const evalCfg=(cfg,base,nPerRoom)=>new Promise((resolve,reject)=>{const id=++jobId;
  pending.set(id,{resolve,reject});
  workers[rr++%3].postMessage({id,cfg,base,nPerRoom,fase:2,progress:1});});
(async()=>{
  const grande11=agg('gen11 movel grande 128x56 id149 quarto8,21',ck11.best,0,149,480000000,25);
  const grande10=agg('gen010 movel grande 128x56 id149 quarto8,21',ck10.best,0,149,480000000,25);
  const porta11=agg('gen11 porta 14,14',ck11.best,3,null,481000000,25);
  const porta10=agg('gen010 porta 14,14',ck10.best,3,null,481000000,25);
  const [reval11,reval10]=await Promise.all([
    evalCfg(ck11.best,470000000,25),evalCfg(ck10.best,470000000,25)]);
  const out={stamp:new Date().toISOString(),
    status:'gen11 candidate_diagnostic CONGELADA, nao promovida; gen12/L4-L10/integracao bloqueadas',
    fitnessFalhaZero:{motor:'v15_motor_taco.js',regra:'falha pontos=0; so selado+centro<=22 pontua 700-14*desvio+300',
      pontosFalhaTotalTestes:grande11.pontosFalhaTotal+grande10.pontosFalhaTotal+porta11.pontosFalhaTotal+porta10.pontosFalhaTotal},
    finalScale:{presenteEm:'treino_noturno contaminado (GENES/BASE)',presenteMotorV15:false,
      presenteGenesTaco:false,efeitoGen11:'nenhum, gene nao lido pelo motor v15 nem evoluido no taco'},
    grande:{gen11:grande11,gen010:grande10},
    porta1414:{gen11:porta11,gen010:porta10},
    revalidacaoPareada:{seeds:'470000000+room*100000+i 25/quarto ineditas',
      gen11:reval11,gen010Anterior:reval10,
      deltaPp:reval11.pct.map((x,i)=>+(x-reval10.pct[i]).toFixed(1))},
    validacaoOriginal460M:ck11.validacaoInedita,
    hashes:{gen011:sha(path.join(DIR,'checkpoints/gen011.json')),
      gen010:sha(path.join(DIR,'checkpoints/gen010.json')),
      motorV15:sha(path.join(DIR,'v15_motor_taco.js')),
      gate:sha(path.join(DIR,'BACKUP_REMOTO_RESTAURAVEL_CONFIRMADO.json'))}};
  const f=path.join(DIR,'auditoria_pos_gen11_resultado.json');
  fs.writeFileSync(f,JSON.stringify(out,null,1));
  console.log(JSON.stringify(out,null,1));
  console.log('FILE',f,sha(f));
  workers.forEach(w=>w.terminate());
})().catch(e=>{console.error(e);process.exit(1);});
