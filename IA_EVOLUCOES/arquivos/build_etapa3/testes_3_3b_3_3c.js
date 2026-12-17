// Testes obrigatórios 1-9 da [RESPOSTA DO CHATGPT 19] sobre o mapa/debris REAIS do JSON 2018.
// Destino de empurrão nos testes = tile a 3 tiles do debris na direção livre (fixture de teste,
// não é dado histórico nem "barricada pronta" — falta referência manual do João).
'use strict';
const fs = require('fs'), path = require('path');
const M = require('./npc_3_3b_3_3c.js');
const jsonPath = path.join(__dirname, '..', 'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).data;
const wallsLayer = data.map.layers.find(l => l.name === 'walls');
const walls = Uint8Array.from(wallsLayer.data.map(v => v ? 1 : 0));
const debrisReal = data.map.layers.find(l => l.name === 'debris').objects
  .map(o => ({ id: o.id, x: o.x, y: o.y, w: o.width, h: o.height }));
const shopHasBat = !!data.shops.h7JhXYNhvn.itemTypes.baseball_bat;
console.log(`mapa ${data.map.width}x${data.map.height} tile=${data.map.tilewidth} walls=${walls.reduce((a,b)=>a+b,0)} debris=${debrisReal.length} loja_default_tem_baseball_bat=${shopHasBat} preco=${data.itemTypes.baseball_bat.price.playerAttributes.n5JEoENeGg}`);
let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`); ok ? pass++ : fail++; };

// fixture: primeiro debris com destino livre a 3 tiles (leste) e spawn livre a oeste
function fixture(seed) {
  const w = M.makeWorld(walls, debrisReal);
  for (const d of [...w.debris].sort((a,b)=>a.id-b.id)) {
    const gx = Math.floor((d.x + d.w/2)/64) + 3, gy = Math.floor((d.y + d.h/2)/64);
    const sx = d.x - 3*64, sy = d.y + d.h/2;
    // corredor leste livre p/ o AABB do debris por 3 tiles + spawn livre a oeste
    let clear = gx < 35 && !M.hitsWall(w, sx, sy)
      && !M.hitsWall(w, d.x - 22, d.y + d.h/2); // lado de contato oeste livre
    for (let s = 0; s <= 192 && clear; s += 16)
      if (M.hitsWall(w, d.x + s + d.w/2, d.y + d.h/2, Math.min(d.w, d.h)/2 - 2)) clear = false;
    if (clear) return { w, goal: [gx, gy], spawn: [sx, sy], debrisId: d.id };
  }
  throw new Error('sem fixture');
}
function runBuilder(seed, extra = []) {
  const { w, goal, spawn } = fixture(seed);
  const npc = new M.BuilderNPC('npc1', spawn[0], spawn[1], 'construtor');
  const others = extra.map((role, i) => new M.BuilderNPC('npc' + (i+2), spawn[0], spawn[1] + 90*(i+1), role));
  const assigned = npc.assign(w, goal, M.rng(seed));
  const start = npc.target ? { ...npc.startPos } : null;
  let t = 0; const dt = 1/30;
  while (t < 180 && npc.state !== 'defesa_espera' && npc.state !== 'objeto_nao_move' && npc.state !== 'rota_bloqueada') {
    npc.step(w, dt); others.forEach(o => o.step(w, dt)); t += dt;
  }
  const d = w.debris.find(x => x.id === (npc.target?.id ?? npc.debug.target ?? -1));
  return { w, npc, others, assigned, start, t, goal,
           moved: d && start ? Math.hypot(d.x-start.x, d.y-start.y) : 0, debris: d };
}

// 1. Um NPC construtor sozinho
{ const r = runBuilder(42);
  check('1 construtor sozinho', r.assigned && r.moved > 64 && r.npc.state === 'defesa_espera',
    `debris#${r.debris?.id} deslocou ${r.moved.toFixed(0)}px em ${r.t.toFixed(1)}s estado=${r.npc.state} debug=${JSON.stringify(r.npc.debug)}`); }
// 2. Dois construtores, mesma barricada: reivindicação impede o mesmo debris
{ const { w, goal, spawn } = fixture(7);
  const a = new M.BuilderNPC('a', spawn[0], spawn[1]), b = new M.BuilderNPC('b', spawn[0], spawn[1]+90);
  a.assign(w, goal, M.rng(7)); const first = a.target?.id;
  // força b a tentar o mesmo destino: ele deve pegar outro debris ou nenhum, nunca o mesmo
  b.assign(w, goal, M.rng(7));
  check('2 dois construtores mesma barricada', first !== undefined && b.target?.id !== first,
    `a=debris#${first} b=${b.target ? 'debris#'+b.target.id : 'sem_alvo'} (claim impede duplicar)`); }
// 3. Construtor + guarda
{ const r = runBuilder(11, ['guarda']);
  check('3 construtor+guarda', r.npc.state === 'defesa_espera' && r.others[0].state === 'guardando',
    `construtor=${r.npc.state} guarda=${r.others[0].state} deslocou=${r.moved.toFixed(0)}px`); }
// 4. Construtor + suporte
{ const r = runBuilder(13, ['suporte']);
  check('4 construtor+suporte', r.npc.state === 'defesa_espera' && r.others[0].state === 'suporte_parado',
    `construtor=${r.npc.state} suporte=${r.others[0].state} deslocou=${r.moved.toFixed(0)}px`); }
// 5. Sem saldo (reset +500 < 1000)
{ const d = M.decideBatPurchase({ points: M.RESET_POINTS, shopHasBat, alreadyHasBat: false });
  check('5 sem saldo p/ taco', !d.buy, d.reason); }
// 6. Com saldo e taco disponível
{ const d = M.decideBatPurchase({ points: 1000, shopHasBat, alreadyHasBat: false });
  check('6 com saldo+taco disponível', d.buy && d.cost === 1000 && d.batVisual.w === 12 && d.batVisual.h === 42,
    `${d.reason}; taco visual fixo ${d.batVisual.w}x${d.batVisual.h} (não escala)`); }
// 7. Objeto inacessível / que não se move
{ const w = M.makeWorld(walls, debrisReal.map(d => ({ ...d, immovable: true })));
  const npc = new M.BuilderNPC('x', 1500, 2200);
  const ok = npc.assign(w, [20, 20], M.rng(1));
  check('7 objeto não se move/inacessível', !ok && npc.state === 'sem_alvo_acessivel', npc.log.join('; ')); }
// 8. Barricada concluída (destino atingido): para e não destrói a própria defesa
{ const r = runBuilder(42); const pos = { x: r.debris.x, y: r.debris.y };
  for (let i = 0; i < 300; i++) r.npc.step(r.w, 1/30);
  check('8 destino atingido: para, não desloca a defesa',
    r.npc.state === 'defesa_espera' && r.debris.x === pos.x && r.debris.y === pos.y,
    `estado=${r.npc.state} debris parado em (${pos.x.toFixed(0)},${pos.y.toFixed(0)}) após +10s; critério histórico segue pendente de referência do João`); }
// 9. Seeds pareadas: mesma seed => mesmo resultado
{ const r1 = runBuilder(99), r2 = runBuilder(99);
  check('9 seeds pareadas determinísticas',
    r1.debris?.id === r2.debris?.id && Math.abs(r1.moved - r2.moved) < 0.001 && r1.npc.state === r2.npc.state,
    `seed99 x2: debris#${r1.debris?.id}/${r2.debris?.id} deslocou ${r1.moved.toFixed(1)}/${r2.moved.toFixed(1)}px estado=${r1.npc.state}`); }

console.log(`RESULTADO: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
