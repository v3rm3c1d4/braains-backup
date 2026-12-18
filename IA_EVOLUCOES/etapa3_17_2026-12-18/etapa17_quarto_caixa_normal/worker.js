'use strict';
const{parentPort}=require('worker_threads');
const{episodio}=require('./sim');
parentPort.on('message',j=>{
  const r=episodio(j.seed,j.params,j.nBots||1,j.maxT||45,!!j.trace);
  parentPort.postMessage({pi:j.pi,...r});
});
