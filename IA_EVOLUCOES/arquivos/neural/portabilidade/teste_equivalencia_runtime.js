// Equivalencia inferencia original (forward extraido do dagger_mapa_real_v6.js)
// vs portada (core_v6.js da build) em observacoes reais de rollouts + runtime 200 eps.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const core=require('./core_v6.js');
// forward ORIGINAL: extrai texto verbatim do arquivo de treino e avalia isolado
const v6src=fs.readFileSync(path.join(ROOT,'neural/dagger_real/dagger_mapa_real_v6.js'),'utf8');
const archSrc=v6src.slice(v6src.indexOf('const ARCH='),v6src.indexOf('const {forward:forwardOld}'));
const origForward=new Function(archSrc+';return forward;')();
const ck=JSON.parse(fs.readFileSync(path.join(ROOT,'neural/dagger_real/checkpoints/dagger_real_v6_r2_2026-12-16T09-47-42-807Z.json'),'utf8'));
const genomeOrig=Float32Array.from(ck.genome);
// genoma portado identico bit a bit?
let genomeDiff=0;for(let i=0;i<genomeOrig.length;i++)if(genomeOrig[i]!==core.GENOME[i])genomeDiff++;
// coleta observacoes reais rodando episodios da build; compara saidas
let obs=0,maxDiff=0,actionMismatch=0;const t0=Date.now();
const eps=[];
for(let e=0;e<200;e++){
  const seed=31000000+e,{env,agent,s}=core.makeEpisode(seed);
  let steps=0;const MAX=120*60;
  while(steps<MAX&&core.dist(env.box,s.dest)>42){
    if(obs<5000&&steps%3===0){
      const input=new Float32Array(27);
      core.senseReal(env,input,env.dest);
      const o1=new Float32Array(4),o2=new Float32Array(4);
      origForward(genomeOrig,input,o1);core.forward(core.GENOME,input,o2);
      for(let j=0;j<4;j++)maxDiff=Math.max(maxDiff,Math.abs(o1[j]-o2[j]));
      const act=o=>{let vx=o[0]*140,vy=o[1]*140;const l=Math.hypot(vx,vy);
        if(l>140){vx*=140/l;vy*=140/l;}return [vx,vy,Math.atan2(o[3],o[2])];};
      const a1=act(o1),a2=act(o2);
      if(a1.some((v,j)=>Math.abs(v-a2[j])>1e-6))actionMismatch++;
      obs++;
    }
    env.step(agent.act(env));env.dest={...s.dest};steps++;
  }
  eps.push({seed,orientacao:s.orientacao,success:core.dist(env.box,s.dest)<=42,
    time:+(steps/60).toFixed(1),finalDist:Math.round(core.dist(env.box,s.dest)),collisions:env.collisions});
}
const succ=eps.filter(e=>e.success).length;
const porOri={};for(const o of['norte','sul']){const a=eps.filter(e=>e.orientacao===o);
  porOri[o]={n:a.length,success:a.filter(e=>e.success).length,taxa:+(100*a.filter(e=>e.success).length/a.length).toFixed(1)};}
const report={generatedAt:new Date().toISOString(),
  equivalencia:{observacoesReais:obs,tolerancia:0,maxDiffSaidas:maxDiff,acoesDivergentes:actionMismatch,
    genesDivergentes:genomeDiff,arch:core.ARCH},
  runtimeBuild:{seeds:'31000000..31000199',n:200,successes:succ,taxa:+(100*succ/200).toFixed(1),porOrientacao:porOri,
    tempoMedioSucessoS:+(eps.filter(e=>e.success).reduce((a,e)=>a+e.time,0)/Math.max(1,succ)).toFixed(1),
    comparacaoAnterior:'V7 simulador 93,8% (1000 eps, seeds 21-24M); amostra runtime distinta, nao pareada'},
  elapsedS:+((Date.now()-t0)/1000).toFixed(1),episodes:eps};
const file=path.join(__dirname,`equivalencia_runtime_${report.generatedAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(report,null,1));
console.log(JSON.stringify({equivalencia:report.equivalencia,runtimeBuild:report.runtimeBuild,elapsedS:report.elapsedS},null,1));
console.log('FILE',file,fs.statSync(file).size,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
