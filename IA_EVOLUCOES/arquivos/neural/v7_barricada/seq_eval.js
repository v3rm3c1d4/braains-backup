const m=require('./v7_real.js');const base=+process.argv[2],n=+process.argv[3];
let a=0,b=0;const st={};
for(let i=0;i<n;i++){const r=m.run('sequencia',base+i,'treinado');a+=r.ok;
 for(const k in r.stages)st[k]=(st[k]||0)+1;
 b+=m.run('sequencia',base+i,'v6').ok;}
console.log(JSON.stringify({a,b,st,n}));
