// Testes das correções Resposta 21: sintético (porta) + mapa/debris reais JSON 2018. Seeds pareadas.
'use strict';
const fs=require('fs'),path=require('path');
const M=require('./correcao_etapa3_resp21.js');
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'..','recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'),'utf8')).data;
const walls=Uint8Array.from(data.map.layers.find(l=>l.name==='walls').data.map(v=>v?1:0));
const debrisReal=data.map.layers.find(l=>l.name==='debris').objects.map(o=>({id:o.id,x:o.x,y:o.y,w:o.width,h:o.height}));
let pass=0,fail=0;const check=(n,ok,d)=>{console.log(`${ok?'PASS':'FAIL'} ${n} — ${d}`);ok?pass++:fail++;};
// mundo sintético: parede vertical x=17 com porta em y=28
function synth(debris){const w=new Uint8Array(35*57);for(let y=0;y<57;y++)if(y!==28)w[y*35+17]=1;return{walls:w,debris};}
const outside={x:10*64+32,y:28*64+32},inside={x:24*64+32,y:28*64+32};
// 1 barricada completa: debris 64x64 na porta
{const r=M.barricadeStatus(synth([{id:1,x:17*64,y:28*64,w:64,h:64}]),outside,inside,[[17,28]]);
 check('1 barricada completa bloqueia passagem',r.status==='completa'&&r.functional,JSON.stringify(r));}
// 2 objetos perto, passagem livre: NÃO protege (queixa do João)
{const r=M.barricadeStatus(synth([{id:1,x:20*64,y:24*64,w:64,h:64},{id:2,x:20*64,y:32*64,w:64,h:64}]),outside,inside,[[17,28]]);
 check('2 objetos perto + passagem livre = livre',r.status==='livre'&&!r.functional,JSON.stringify(r));}
// 3 parcial: debris estreito na porta, vao > corpo 40px, ainda passa (32px de vao seria completa p/ corpo 40)
{const r=M.barricadeStatus(synth([{id:1,x:17*64,y:28*64,w:64,h:16}]),outside,inside,[[17,28]]);
 check('3 parcial continua não-funcional',r.status!=='completa'&&!r.functional,JSON.stringify(r));}
// 4 zumbi atravessa porta livre, rota contínua, sem vibração (flips baixos), alcança alvo
function runZombie(world,from,to,secs=60){const z=new M.ZombieNPC('z1',from.x,from.y);let t=0,moved=0,px=z.x,py=z.y;
 while(t<secs&&z.state!=='alcancou_alvo'){z.step(world,[{id:'h1',x:to.x,y:to.y}],1/30);moved+=Math.hypot(z.x-px,z.y-py);px=z.x;py=z.y;t+=1/30;}
 return{z,t,moved};}
{const r=runZombie(synth([]),outside,inside);
 check('4 zumbi persegue pela porta sem vibrar',r.z.state==='alcancou_alvo'&&r.z.flips<=4,
  `estado=${r.z.state} tempo=${r.t.toFixed(1)}s flips=${r.z.flips} dist=${Math.hypot(r.z.x-inside.x,r.z.y-inside.y).toFixed(0)}px`);}
// 5 cerco: porta barricada => zumbi chega perto da barricada, não fica parado longe/vibrando
{const r=runZombie(synth([{id:1,x:17*64,y:28*64,w:64,h:64}]),outside,inside,40);
 const dDoor=Math.hypot(r.z.x-(17*64+32),r.z.y-(28*64+32));
 check('5 cerco junto à barricada',r.z.state==='cerco'&&dDoor<220&&r.z.flips<=6,
  `estado=${r.z.state} dist_porta=${dDoor.toFixed(0)}px flips=${r.z.flips} pos=(${r.z.x.toFixed(0)},${r.z.y.toFixed(0)})`);}
// 6 histerese: alvo alternativo 50px mais perto não rouba; 150px mais perto após dwell rouba
{const z=new M.ZombieNPC('z',0,0);z.pickTarget([{id:'a',x:500,y:0}],0);
 const keep=z.pickTarget([{id:'a',x:500,y:0},{id:'b',x:450,y:0}],0.1);
 const steal=z.pickTarget([{id:'a',x:500,y:0},{id:'b',x:300,y:0}],2);
 check('6 histerese de alvo',keep.id==='a'&&steal.id==='b',`manteve=${keep.id} trocou=${steal.id}`);}
// 7 alinhamento empurrão: lateral grande => alinhar; alinhado atrás => empurrar
{const d={id:1,x:1000,y:1000,w:64,h:64},goal={x:1400,y:1032};
 const off=M.pushPlan({x:900,y:1150},d,goal),on=M.pushPlan({x:1000-22,y:1032},d,goal);
 check('7 alinhamento traseiro+correção lateral',off.action==='alinhar_atras'&&on.action==='empurrar',
  `desalinhado=${off.action}(${off.reason}) alinhado=${on.action}`);}
// 8 mapa real: zumbi rota longa no Two Houses real (spawn conhecido livre -> ponto livre distante)
{const world={walls,debris:debrisReal};
 // procura dois pontos livres distantes na grade
 const g=M.blockedGrid(world);let pts=[];
 for(let y=0;y<57;y++)for(let x=0;x<35;x++){const cx=x*4+2,cy=y*4+2;
   if(cx<140&&cy<228&&g[cy*140+cx]===0)pts.push({x:x*64+32,y:y*64+32});}
 let a=pts[0],b=pts[pts.length-1],best=0;
 for(const p of pts)for(const q of pts){const d=Math.hypot(p.x-q.x,p.y-q.y);if(d>best){best=d;a=p;b=q;}}
 const r=runZombie(world,a,b,180);
 check('8 zumbi no mapa real chega ou cerca perto',r.z.state==='alcancou_alvo'||r.z.state==='cerco',
  `de(${a.x},${a.y}) p/(${b.x},${b.y}) estado=${r.z.state} tempo=${r.t.toFixed(1)}s flips=${r.z.flips} pos=(${r.z.x.toFixed(0)},${r.z.y.toFixed(0)})`);}
// 9 seeds pareadas/determinismo: mesma corrida 2x = mesmo resultado
{const r1=runZombie(synth([]),outside,inside),r2=runZombie(synth([]),outside,inside);
 check('9 determinístico (seeds pareadas)',r1.z.x===r2.z.x&&r1.z.y===r2.z.y&&r1.z.flips===r2.z.flips,
  `pos1=(${r1.z.x.toFixed(1)},${r1.z.y.toFixed(1)}) pos2=(${r2.z.x.toFixed(1)},${r2.z.y.toFixed(1)})`);}
console.log(`RESULTADO: ${pass} PASS, ${fail} FAIL`);process.exit(fail?1:0);
