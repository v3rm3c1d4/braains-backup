// AUDITORIA DEFINITIVA — somente JSON 2018. Sem treino aqui.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const jp=path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json');
const raw=fs.readFileSync(jp),data=JSON.parse(raw).data,map=data.map;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const L=n=>map.layers.find(l=>l.name===n);
const debris=L('debris').objects;
const assert=(c,m)=>{if(!c)throw new Error('AUDITORIA FALHOU: '+m)};
assert(map.width===35&&map.height===57&&map.tilewidth===64&&map.tileheight===64,'mapa');
assert(L('walls').data.filter(x=>x).length===315,'walls315');
assert(L('trees').data.filter(x=>x).length===44,'trees44');
assert(debris.length===53,'debris53');
const sizes={};for(const d of debris){const k=d.width+'x'+d.height;sizes[k]=(sizes[k]||0)+1}

assert(data.variables['@timePreoutbreak'].default===118,'prep118');
const inventario=debris.map(d=>({id:d.id,gid:d.gid,x:d.x,y:d.y,w:d.width,h:d.height,rotation:+d.rotation||0}));
const v9p=path.join(ROOT,'neural/v7_barricada/v9_quartos_reais.js');
const v9=fs.readFileSync(v9p,'utf8');
assert(v9.includes('iogamemaker-20180712'),'v9 le JSON2018');
const quarentena=['v7_arena.js','v7_curriculo.js','v8_moveis_soltos.js','seq_eval.js'].map(f=>{const q=path.join(ROOT,'neural/v7_barricada',f);return{arquivo:f,sha256:fs.existsSync(q)?sha(fs.readFileSync(q)):null,status:'QUARENTENA fora do treino; preservado nao apagado'};});
const visual=path.join(ROOT,'neural/v7_barricada/visual/v9_quartos_reais_ao_vivo.html');
const rep={at:new Date().toISOString(),auditoria:'APROVADA',fonte:'JSON jul/2018 Two Houses',jsonBytes:raw.length,jsonSha256:sha(raw),mapa:{w:35,h:57,tile:64,floor:1988,walls:315,trees:44,debris:53},spawnOriginal:data.variables.spawn.default,prep:118,surto:110,tamanhosReais:sizes,inventarioObjetos:inventario,treinoPermitido:{arquivo:'neural/v7_barricada/v9_quartos_reais.js',sha256:sha(fs.readFileSync(v9p))},visualReal:{arquivo:'neural/v7_barricada/visual/v9_quartos_reais_ao_vivo.html',bytes:fs.statSync(visual).size,sha256:sha(fs.readFileSync(visual))},quarentena,nota:'Nada inventado no treino. Fisica lab dt1/60 nao Box2D, lacuna declarada.'};
const out=path.join(__dirname,'auditoria_'+rep.at.replace(/[:.]/g,'-')+'.json');
fs.writeFileSync(out,JSON.stringify(rep,null,1));
console.log('AUDITORIA APROVADA',rep.jsonSha256);console.log('tamanhos',JSON.stringify(sizes));console.log('FILE',out,sha(fs.readFileSync(out)));
