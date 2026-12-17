'use strict';
const fs=require('fs'),path=require('path');const C=require('./comum.js');
const eps=JSON.parse(fs.readFileSync(path.join(__dirname,'teach_stride2.json'),'utf8')).episodes;
function rows(list){const out=[];
 for(const e of list){const g=C.GROUPS[C.groupOfEp(e)];
  let first=e.frames.findIndex(f=>Math.hypot(f[2][0],f[2][1])>0.05);if(first<0)first=0;
  let last=e.frames.length-1;
  for(let i=first;i<e.frames.length;i++){if(e.frames[i][3]<=22){last=Math.min(e.frames.length-1,i+10);break;}}
  first=Math.max(0,first-2);
  let prev=[0,0,Math.cos(e.frames[first][0][4]),Math.sin(e.frames[first][0][4])];
  for(let i=first;i<=last;i++){const[p,b,inp,err]=e.frames[i];
   const aim=inp[4]?[inp[2],inp[3]]:[Math.cos(p[4]),Math.sin(p[4])];
   const rb=C.roomBox(g);
   const obst=C.debrisOrig.filter(o=>o.x>=rb.x0&&o.x<=rb.x1&&o.y>=rb.y0&&o.y<=rb.y1&&Math.hypot(o.x-g.box0[0],o.y-g.box0[1])>10).map(o=>[o.x,o.y]);
   const x=C.feats(p,b,e.door_center,e.box_size,g.axis,prev,obst);
   const mv=C.canon([inp[0],inp[1]],g.axis),am=C.canon(aim,g.axis);
   const dPB=Math.hypot(b[0]-p[0],b[1]-p[1]);
   let w=1;if(Math.hypot(inp[0],inp[1])<0.05)w=0.2;if(dPB<140)w*=2.5;if(err<80)w*=2;if(err<30)w*=1.5;
   out.push([...x,mv[0],mv[1],am[0],am[1],w,C.groupOfEp(e)]);
   const xf=x.slice();for(const j of C.FLIP)xf[j]=-xf[j];
   out.push([...xf,mv[0],-mv[1],am[0],-am[1],w,C.groupOfEp(e)]);
   prev=[inp[0],inp[1],aim[0],aim[1]];}}
 return out;}
const groups={};for(const e of eps){const k=C.groupOfEp(e);(groups[k]=groups[k]||[]).push(e);}
const tr=[],ho=[];
for(const k of Object.keys(groups)){const a=groups[k].sort((x,y)=>x.id-y.id);tr.push(...a.slice(0,8));ho.push(...a.slice(8));}
fs.writeFileSync(path.join(__dirname,'dataset_treino.csv'),rows(tr).map(r=>r.join(',')).join('\n'));
fs.writeFileSync(path.join(__dirname,'dataset_holdout.csv'),rows(ho).map(r=>r.join(',')).join('\n'));
console.log('treino rows',rows(tr).length,'holdout',rows(ho).length);
