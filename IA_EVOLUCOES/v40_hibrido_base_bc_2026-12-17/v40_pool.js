'use strict';const {Worker}=require('worker_threads');
async function runJobs(jobs,nw){const t0=Date.now();const res=new Array(jobs.length);let next=0;
 await Promise.all(Array.from({length:nw},()=>new Promise((resolve,reject)=>{
  const w=new Worker(__dirname+'/v40_worker.js');
  const send=()=>{if(next>=jobs.length){w.terminate();resolve();return;}
   const i=next++;w.postMessage({...jobs[i],id:i});};
  w.on('message',r=>{res[r.id]=r;send();});w.on('error',reject);send();})));
 const sec=(Date.now()-t0)/1000;
 return{res,sec:+sec.toFixed(2),epsMin:+(jobs.length/sec*60).toFixed(1)};}
module.exports={runJobs};
