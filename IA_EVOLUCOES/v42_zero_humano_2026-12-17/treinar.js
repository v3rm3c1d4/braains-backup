'use strict';
const fs=require('fs'),crypto=require('crypto'),path=require('path');
const M=require('./modelo.js');
const DATA='/home/hatch/workspace/projects/braains-io/repo_backup/IA_EVOLUCOES/v39_imitacao_teach_2026-12-17/teach_training_stride6.json';
const raw=fs.readFileSync(DATA);const eps=JSON.parse(raw).episodes;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const audit={arquivo:DATA,sha256:sha(raw),episodios:eps.length,framesStride6:eps.reduce((a,e)=>a+e.frames.length,0),grupos:{},finalErrMaior22:[],startsUnicosPorGrupo:{}};
for(const e of eps){const g=M.GROUPS[M.groupOfEp(e)].key;audit.grupos[g]=(audit.grupos[g]||0)+1;
 const last=e.frames[e.frames.length-1];if(last[3]>22)audit.finalErrMaior22.push({id:e.id,err:last[3]});}
for(let gi=0;gi<5;gi++){const s=new Set(eps.filter(e=>M.groupOfEp(e)===gi).map(e=>e.frames[0][0].slice(0,2).join(',')+'|'+e.frames[0][1].slice(0,2).join(',')));
 audit.startsUnicosPorGrupo[M.GROUPS[gi].key]=s.size;}
console.log('AUDITORIA',JSON.stringify(audit));
function dataset(list){
 const out=[];
 for(const e of list){const g=M.GROUPS[M.groupOfEp(e)];
  let first=e.frames.findIndex(f=>Math.hypot(f[2][0],f[2][1])>0.05);if(first<0)first=0;
  let last=e.frames.length-1;while(last>0&&Math.hypot(e.frames[last][2][0],e.frames[last][2][1])<=0.05)last--;
  first=Math.max(0,first-2);last=Math.min(e.frames.length-1,last+2);
  let prev=[0,0,Math.cos(e.frames[first][0][4]),Math.sin(e.frames[first][0][4])];
  for(let i=first;i<=last;i++){const [p,b,inp,err]=e.frames[i];
   const aim=inp[4]?[inp[2],inp[3]]:[Math.cos(p[4]),Math.sin(p[4])];
   const x=M.feats(p,b,e.door_center,e.box_size,g.axis,prev);
   const mv=M.canon([inp[0],inp[1]],g.axis),am=M.canon(aim,g.axis);
   const y=[mv[0],mv[1],am[0],am[1]];
   const dPB=Math.hypot(b[0]-p[0],b[1]-p[1]);
   let w=1;if(Math.hypot(inp[0],inp[1])<0.05)w=0.25;if(dPB<130)w*=2;if(err<60)w*=1.5;
   out.push({x,y,w});
   const xf=x.slice();for(const j of M.FLIP)xf[j]=-xf[j];
   out.push({x:xf,y:[y[0],-y[1],y[2],-y[3]],w});
   prev=[inp[0],inp[1],aim[0],aim[1]];
  }}
 return out;
}
const groups={};for(const e of eps){const k=M.groupOfEp(e);(groups[k]=groups[k]||[]).push(e);}
const trainEps=[],holdEps=[];
for(const k of Object.keys(groups)){const a=groups[k].sort((x,y)=>x.id-y.id);trainEps.push(...a.slice(0,8));holdEps.push(...a.slice(8));}
const EPOCHS=20;
let w=M.initWeights(42017001);
const initSha=sha(JSON.stringify(w));
let hist=M.train(w,dataset(trainEps),EPOCHS,42017002,0.003);
const holdLoss=M.evalLoss(w,dataset(holdEps));
const trainLoss=M.evalLoss(w,dataset(trainEps));
console.log('40/10 20ep hist',JSON.stringify(hist),'trainLoss',trainLoss.toFixed(5),'holdLoss',holdLoss.toFixed(5));
fs.writeFileSync(path.join(__dirname,'pesos_zero_humano.json'),JSON.stringify(w));
const out={audit,epocas:EPOCHS,arquitetura:[M.IN,M.H,M.H,M.OUT],espelhoCanonico:true,trimOcioso:true,filtros:'trim cabeca/tail ocioso, peso contato<130px x2, err<60 x1.5, ocioso 0.25',
 validacao:{treinoIds:trainEps.map(e=>e.id),holdIds:holdEps.map(e=>e.id),holdLoss:+holdLoss.toFixed(5),initSha},
 final:{episodiosTreino:40,holdout:10,trainLoss:+trainLoss.toFixed(5),initSha,pesosSha:sha(JSON.stringify(w))},hist};
fs.writeFileSync(path.join(__dirname,'treino_resultado.json'),JSON.stringify(out,null,1));
console.log(JSON.stringify(out.final));
