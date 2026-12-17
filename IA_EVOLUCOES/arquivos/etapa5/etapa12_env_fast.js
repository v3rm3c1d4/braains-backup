// Etapa12 harness: EnvB com indice espacial p/ near(). Fisica identica:
// mesmo conjunto, mesma ordem (indice original) de obstaculos retornados;
// verificado bit-identico contra EnvB em etapa12_dev.js --equiv.
'use strict';
const {EnvB}=require('./etapa5_frenteB_nivel4.js');
const CELLB=128;
class FastEnvB extends EnvB{
  constructor(boxObj,dest,agentPos,obstacles){
    super(boxObj,dest,agentPos,obstacles);
    this.buckets=new Map();this.stamp=new Int32Array(obstacles.length);
    this.queryId=0;
    obstacles.forEach((w,i)=>{
      const x0=Math.floor((w.x-w.w/2)/CELLB),x1=Math.floor((w.x+w.w/2)/CELLB);
      const y0=Math.floor((w.y-w.h/2)/CELLB),y1=Math.floor((w.y+w.h/2)/CELLB);
      for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
        const k=gx+','+gy;
        if(!this.buckets.has(k))this.buckets.set(k,[]);
        this.buckets.get(k).push(i);
      }
    });
  }
  near(p,r){
    this.queryId++;
    const x0=Math.floor((p.x-r)/CELLB),x1=Math.floor((p.x+r)/CELLB);
    const y0=Math.floor((p.y-r)/CELLB),y1=Math.floor((p.y+r)/CELLB);
    const idx=[];
    for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
      const b=this.buckets.get(gx+','+gy);if(!b)continue;
      for(const i of b){
        if(this.stamp[i]===this.queryId)continue;
        this.stamp[i]=this.queryId;
        const w=this.walls[i];
        if(Math.abs(w.x-p.x)<r+w.w/2&&Math.abs(w.y-p.y)<r+w.h/2)idx.push(i);
      }
    }
    idx.sort((a,b)=>a-b);
    return idx.map(i=>this.walls[i]);
  }
}
module.exports={FastEnvB};
