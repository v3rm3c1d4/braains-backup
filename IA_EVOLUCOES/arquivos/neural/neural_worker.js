// Worker: avalia um lote de genomas nos mesmos episodios (seeds comuns da geracao).
'use strict';
const {parentPort}=require('worker_threads');
const {evalGenome}=require('./neural_agent.js');
parentPort.on('message',({genomes,episodes,maxSeconds})=>{
  const results=genomes.map(g=>evalGenome(Float32Array.from(g),episodes,maxSeconds));
  parentPort.postMessage(results);
});
