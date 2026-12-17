// Validacao final v8: 200/habilidade, seeds pareadas v6 vs v7 vs v8final.
// Seeds validacao: 82000000 + i*7919 (i=0..199), separadas do tuning
// (81000000 + i*7919). Uso: node v8_validacao.js <skill> <mode> | --merge
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const v=require('./v8_real.js');
const SKILLS=['manipular','selar_porta','camadas','defesa','cooperacao','ajuda','estrategia'];
const MODES=['v6','treinado','v8final'];
const BASE=82000000,STRIDE=7919,N=200;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function coopVerified(r){
  const byBox={};
  for(const[k,s]of Object.entries(r.contrib||{})){
    const b=k.split('->')[1];(byBox[b]=byBox[b]||[]).push(s);}
  return r.ok&&Object.values(byBox).some(a=>a.filter(s=>s>=1).length>=2);
}
if(process.argv[2]==='--merge'){
  const out={gerado_em:new Date().toISOString(),
    condicoes:{mapa:'Two Houses real (v7_real.js), portas 11,25/13,42, moveis reais',
      fisica:'identica v7 (dt1/60 Speed140 damping5), sem alteracao',
      criterios:'identicos v7 por habilidade (ver v8_real.js run())',
      seeds_validacao:`${BASE}+i*${STRIDE}, i=0..${N-1}, pareadas entre modos`,
      seeds_tuning:'81000000+i*7919 (separadas, nao usadas na validacao)',
      modos:{v6:'anterior solo',treinado:'v7 atual',v8final:'v8 camadas/coop'},
      coop_verificada:'sucesso + >=2 agentes com >=1s contato empurrando o mesmo movel',
      metas:{manipular:95,selar_porta:97,camadas:60,defesa:50,cooperacao:60,ajuda:95,estrategia:50}},
    habilidades:{},hashes:{}};
  for(const f of['v8_real.js','v8_validacao.js','detector_portas.js'])
    out.hashes[f]=sha(path.join(__dirname,f));
  out.hashes['../v7_barricada/v7_real.js']=sha(path.join(__dirname,'../v7_barricada/v7_real.js'));
  const wilson=(k,n)=>{const p=k/n,z=1.96,d=1+z*z/n;
    const c=(p+z*z/(2*n))/d,m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
    return[Math.round(Math.max(0,c-m)*1000)/10,Math.round(Math.min(1,c+m)*1000)/10];};
  for(const skill of SKILLS){
    out.habilidades[skill]={};
    const data={};
    for(const mode of MODES){
      const eps=JSON.parse(fs.readFileSync(path.join(__dirname,`parcial_${skill}_${mode}.json`),'utf8'));
      data[mode]=eps;
      const ok=eps.filter(e=>e.ok).length;
      const part={};eps.forEach(e=>part[e.partial]=(part[e.partial]||0)+1);
      out.habilidades[skill][mode]={sucessos:ok,n:N,pct:Math.round(ok/N*1000)/10,
        ic95_wilson:wilson(ok,N),parcial:part,
        coop_verificada:eps.filter(e=>e.coop_verificada).length,
        tempo_medio_s:Math.round(eps.reduce((a,e)=>a+e.t,0)/N*10)/10,
        episodios:eps};
    }
    // diferenca pareada v8final - v6 e v8final - v7 (mesmas seeds)
    for(const ref of['v6','treinado']){
      let ganho=0,perda=0;
      data.v8final.forEach((e,i)=>{if(e.ok&&!data[ref][i].ok)ganho++;
        if(!e.ok&&data[ref][i].ok)perda++;});
      out.habilidades[skill][`pareado_v8_vs_${ref}`]={ganho,perda,
        dif_pp:Math.round((ganho-perda)/N*1000)/10};
    }
    const h=out.habilidades[skill];
    console.log(skill,'v8',h.v8final.pct,'vs v7',h.treinado.pct,'vs v6',h.v6.pct,
      'IC95',h.v8final.ic95_wilson.join('-'),'coopVerif',h.v8final.coop_verificada,
      JSON.stringify(h.v8final.parcial));
  }
  // traces verificaveis: 1 sucesso + 1 falha de camadas e cooperacao (v8final)
  out.traces={};
  for(const skill of['camadas','cooperacao']){
    out.traces[skill]={};
    for(const want of[true,false]){
      const eps=out.habilidades[skill].v8final.episodios;
      const ep=eps.find(e=>e.ok===want);
      if(!ep)continue;
      const tr=[];const r=v.run(skill,ep.seed,'v8final',tr);
      out.traces[skill][want?'sucesso':'falha']={seed:ep.seed,ok:r.ok,
        reproduz_validacao:r.ok===ep.ok,t:Math.round(r.t*10)/10,
        contrib:r.contrib,partial:r.partial,details:r.details,
        amostras_cada_5s:tr};
      console.log('trace',skill,want?'sucesso':'falha','seed',ep.seed,'ok',r.ok);
    }
  }
  const rf=path.join(__dirname,'v8_resultados_validacao.json');
  fs.writeFileSync(rf,JSON.stringify(out,null,1));
  console.log('FILE',rf,sha(rf));
}else{
  const skill=process.argv[2],mode=process.argv[3],eps=[];
  for(let i=0;i<N;i++){
    const seed=BASE+i*STRIDE,r=v.run(skill,seed,mode);
    eps.push({seed,ok:r.ok,t:Math.round(r.t*10)/10,partial:r.partial,
      coop_verificada:coopVerified(r),contrib:r.contrib,details:r.details});
  }
  const f=path.join(__dirname,`parcial_${skill}_${mode}.json`);
  fs.writeFileSync(f,JSON.stringify(eps));
  console.log(skill,mode,eps.filter(e=>e.ok).length+'/'+N);
}
