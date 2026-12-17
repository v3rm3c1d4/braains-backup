// Validação inédita coop2: seeds 900000+ nunca usadas em dev(1000+)/treino(2000+).
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {evaluate}=require('./coop2_env.js');
if(!isMainThread){
  const r=evaluate(workerData.seeds,workerData.weights,workerData.mode);
  parentPort.postMessage(r);
}else{
  (async()=>{
    const weights={wDist:1,wEntr:0.15,wArea:0.1}; // melhor checkpoint treino (gen007)
    const seeds=Array.from({length:100},(_,i)=>900000+i);
    const out={createdAt:new Date().toISOString(),weights,validationSeeds:[seeds[0],seeds[seeds.length-1]],
      n:seeds.length,maxT:150,nBoxes:4,modes:{}};
    for(const mode of ['coop','solo','semcoord']){
      const chunks=[[],[],[],[]];seeds.forEach((s,i)=>chunks[i%4].push(s));
      const parts=await Promise.all(chunks.map(c=>new Promise((res,rej)=>{
        const wk=new Worker(__filename,{workerData:{seeds:c,weights,mode}});
        wk.on('message',res);wk.on('error',rej);})));
      const rs=parts.flatMap(p=>p.results).sort((a,b)=>a.seed-b.seed);
      const succ=rs.filter(r=>r.success).length;
      const shelters={};rs.forEach(r=>shelters[r.shelter]=(shelters[r.shelter]||0)+1);
      // IC95 Wilson
      const p=succ/rs.length,z=1.96,den=1+z*z/rs.length;
      const c=(p+z*z/(2*rs.length))/den,h=z*Math.sqrt(p*(1-p)/rs.length+z*z/(4*rs.length*rs.length))/den;
      out.modes[mode]={successRate:p,ic95:[+(c-h).toFixed(4),+(c+h).toFixed(4)],
        deliveredAvg:+(rs.reduce((a,r)=>a+r.delivered,0)/rs.length).toFixed(3),
        timeAvg:+(rs.reduce((a,r)=>a+r.time,0)/rs.length).toFixed(2),
        timeSuccessAvg:succ?+(rs.filter(r=>r.success).reduce((a,r)=>a+r.time,0)/succ).toFixed(2):null,
        collisionsAvg:+(rs.reduce((a,r)=>a+r.collisions,0)/rs.length).toFixed(1),
        duplicates:rs.reduce((a,r)=>a+r.duplicates,0),
        replansAvg:+(rs.reduce((a,r)=>a+(r.replans||0),0)/rs.length).toFixed(2),
        shelters,results:rs};
      console.log(mode,JSON.stringify({...out.modes[mode],results:undefined}));
    }
    out.sha256=crypto.createHash('sha256').update(JSON.stringify(out)).digest('hex');
    const file=path.join(__dirname,`coop2_validacao_inedita_${out.createdAt.replace(/[:.]/g,'-')}.json`);
    fs.writeFileSync(file,JSON.stringify(out,null,1));
    console.log('ARQUIVO',file,'SHA256',out.sha256);
  })();
}
