// MLP flat (genoma = Float32Array de pesos+biases), estilo Universo Programado:
// a rede recebe sensores e devolve comandos; quem aprende e o algoritmo genetico.
'use strict';
// Arquitetura: 27 entradas -> 32 -> 16 -> 4 saidas (tanh em todas as camadas)
const ARCH=[27,32,16,4];
function geneCount(arch=ARCH){let n=0;for(let i=0;i<arch.length-1;i++)n+=arch[i]*arch[i+1]+arch[i+1];return n;}
// offsets pre-computados por camada: {w: inicio pesos, b: inicio biases, in, out}
const LAYERS=[];{let o=0;for(let i=0;i<ARCH.length-1;i++){LAYERS.push({w:o,b:o+ARCH[i]*ARCH[i+1],inn:ARCH[i],out:ARCH[i+1]});o+=ARCH[i]*ARCH[i+1]+ARCH[i+1];}}
const GENES=geneCount();
function forward(genome,input,out){
  let cur=input;
  for(let li=0;li<LAYERS.length;li++){
    const L=LAYERS[li],next=li===LAYERS.length-1?out:new Float32Array(L.out);
    for(let j=0;j<L.out;j++){
      let s=genome[L.b+j];
      const base=L.w+j*L.inn;
      for(let i=0;i<L.inn;i++)s+=genome[base+i]*cur[i];
      next[j]=Math.tanh(s);
    }
    cur=next;
  }
  return out;
}
function randomGenome(rnd,scale=0.7){
  const g=new Float32Array(GENES);
  // Xavier-ish por camada
  for(const L of LAYERS){
    const s=scale*Math.sqrt(2/(L.inn+L.out));
    for(let i=0;i<L.inn*L.out;i++){ // Box-Muller
      const u=Math.max(rnd(),1e-9),v=rnd();
      g[L.w+i]=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)*s*2;
    }
    for(let j=0;j<L.out;j++)g[L.b+j]=(rnd()-0.5)*0.2;
  }
  return g;
}
module.exports={ARCH,GENES,LAYERS,forward,randomGenome};
