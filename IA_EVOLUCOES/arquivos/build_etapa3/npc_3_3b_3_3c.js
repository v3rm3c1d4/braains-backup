// BRAAINS.IO Etapa 3.3B/3.3C — núcleo determinístico NPC construtor + compra de taco
// Autorização: [RESPOSTA DO CHATGPT 19]. Implementação NOVA experimental:
// comportamento NPC histórico NÃO está no JSON 2018 (era do motor) — não é reprodução histórica.
// Fatos do JSON usados: mapa 35x57 tiles 64px, walls sólidos, trees NÃO sólidos (bloqueado),
// debris = 53 objetos reais da layer, Human 40x40 Speed=140, loja default baseball_bat=1000 Points,
// reset +500 Points. Física leve de empurrar = a validada manualmente pelo João (divergência
// observacional registrada; massa/força históricas desconhecidas). NPC sem força superior ao jogador:
// mesma velocidade máxima e mesma interação de contato/empurrão. Sem teletransporte.
// Taco: tamanho visual único/fixo (não escala com o personagem) — BAT_VISUAL fixo.
'use strict';
const TILE = 64, COLS = 35, ROWS = 57;
const PLAYER_SPEED = 140;            // attribute Speed do Human no JSON
const NPC_SPEED = PLAYER_SPEED;      // nunca superior ao jogador
const BODY = 40;                     // Human 40x40
const BAT_PRICE_POINTS = 1000;       // itemTypes.baseball_bat.price no JSON
const RESET_POINTS = 500;            // script reset: +500 Points
const BAT_VISUAL = Object.freeze({ w: 12, h: 42 }); // corpo do taco no JSON; fixo, não escala
// Parâmetro experimental da física leve validada pelo João (não é valor histórico):
const PUSH_FACTOR = 0.55;            // debris desloca a <= velocidade do contato * fator

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// walls: Uint8Array COLS*ROWS (1=sólido). debris: [{id,x,y,w,h}] (x,y = canto, como no JSON)
function makeWorld(walls, debris) {
  return { walls, debris: debris.map(d => ({ ...d, claimedBy: null, immovable: !!d.immovable })),
           claims: new Map() };
}
const tileOf = (x, y) => [Math.floor(x / TILE), Math.floor(y / TILE)];
function solidTile(w, tx, ty) { return tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || w.walls[ty * COLS + tx] === 1; }
// AABB (centro cx,cy, lado BODY) colide com wall?
function hitsWall(w, cx, cy, half = BODY / 2) {
  const [x0, y0] = tileOf(cx - half, cy - half), [x1, y1] = tileOf(cx + half - 1, cy + half - 1);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidTile(w, tx, ty)) return true;
  return false;
}
// A* em grade de tiles (walls sólidos; debris não bloqueia rota — é o alvo empurrável)
function findPath(w, sx, sy, gx, gy) {
  const key = (x, y) => y * COLS + x, open = [[0, sx, sy]], came = new Map(), gs = new Map([[key(sx, sy), 0]]);
  const h = (x, y) => Math.abs(x - gx) + Math.abs(y - gy);
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, x, y] = open.splice(bi, 1)[0];
    if (x === gx && y === gy) { const p = [[x, y]]; let k = key(x, y); while (came.has(k)) { const [px, py] = came.get(k); p.unshift([px, py]); k = key(px, py); } return p; }
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (solidTile(w, nx, ny)) continue;
      const ng = gs.get(key(x, y)) + 1;
      if (ng < (gs.get(key(nx, ny)) ?? Infinity)) { gs.set(key(nx, ny), ng); came.set(key(nx, ny), [x, y]); open.push([ng + h(nx, ny), nx, ny]); }
    }
  }
  return null;
}

// 3.3C — decisão de compra: só prioridade baseball_bat, saldo real, item na loja default.
function decideBatPurchase({ points, shopHasBat, alreadyHasBat }) {
  if (alreadyHasBat) return { buy: false, reason: 'já tem baseball_bat' };
  if (!shopHasBat) return { buy: false, reason: 'baseball_bat indisponível na loja default' };
  if (points < BAT_PRICE_POINTS) return { buy: false, reason: `saldo ${points} < ${BAT_PRICE_POINTS} Points (preço JSON); não compra, sem inventar renda` };
  return { buy: true, reason: `saldo ${points} >= ${BAT_PRICE_POINTS} Points; prioriza baseball_bat`, cost: BAT_PRICE_POINTS, batVisual: BAT_VISUAL };
}

class BuilderNPC {
  constructor(id, x, y, role = 'construtor') {
    this.id = id; this.x = x; this.y = y; this.role = role;
    this.state = 'ocioso'; this.target = null; this.path = null; this.side = null;
    this.noProgressTime = 0; this.replans = 0; this.log = []; this.points = RESET_POINTS;
    this.hasBat = false; this.debug = {};
  }
  // Escolhe debris real acessível e não reivindicado; entrada/abrigo = destino (tile) dado pelo chamador.
  assign(w, goalTile, rand) {
    const cands = w.debris.filter(d => !d.claimedBy && !d.immovable)
      .map(d => ({ d, dist: Math.hypot(d.x + d.w / 2 - this.x, d.y + d.h / 2 - this.y) + rand() * 8 }))
      .sort((a, b) => a.dist - b.dist);
    for (const { d } of cands) {
      const side = this.pickSide(w, d, goalTile);
      if (side) {
        d.claimedBy = this.id; w.claims.set(d.id, this.id);
        this.target = d; this.side = side; this.goalTile = goalTile;
        this.state = 'indo_ao_debris'; this.startPos = { x: d.x, y: d.y };
        this.log.push(`alvo debris#${d.id} lado=${side.name} rota=${this.path.length} tiles`);
        return true;
      }
    }
    this.state = 'sem_alvo_acessivel'; this.log.push('nenhum debris acessível/não reivindicado');
    return false;
  }
  // Lado de contato válido: NPC fica no lado oposto ao destino e empurra em direção a ele.
  pickSide(w, d, goalTile) {
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
    const gx = goalTile[0] * TILE + TILE / 2, gy = goalTile[1] * TILE + TILE / 2;
    // Só o eixo dominante: empurrar no eixo menor desvia do destino (visto em teste).
    // Se esse lado estiver bloqueado, o debris não é atribuível agora — tentar outro.
    const dirs = Math.abs(gx - cx) > Math.abs(gy - cy)
      ? [{ name: gx > cx ? 'oeste' : 'leste', dx: gx > cx ? -1 : 1, dy: 0 }]
      : [{ name: gy > cy ? 'norte' : 'sul', dx: 0, dy: gy > cy ? -1 : 1 }];
    for (const s of dirs) {
      const px = cx + s.dx * (d.w / 2 + BODY / 2 + 2), py = cy + s.dy * (d.h / 2 + BODY / 2 + 2);
      if (hitsWall(w, px, py)) continue;
      const [stx, sty] = tileOf(this.x, this.y), [ptx, pty] = tileOf(px, py);
      const path = findPath(w, stx, sty, ptx, pty);
      if (path) { this.path = path; return { ...s, px, py }; }
    }
    return null;
  }
  // Um passo de simulação (dt s). Movimento contínuo, colisão com walls, empurrão por contato.
  step(w, dt) {
    if (this.role !== 'construtor') { this.state = this.role === 'guarda' ? 'guardando' : 'suporte_parado'; return; }
    if (!this.target) return;
    const d = this.target, dcx = d.x + d.w / 2, dcy = d.y + d.h / 2;
    const pushDir = { x: -this.side.dx, y: -this.side.dy };
    const goalCx = this.goalTile[0] * TILE + TILE / 2, goalCy = this.goalTile[1] * TILE + TILE / 2;
    // Conclusão SOMENTE em relação ao destino dado (sem declarar "barricada pronta" histórica:
    // falta referência manual do João — registrado no relatório).
    if (Math.hypot(dcx - goalCx, dcy - goalCy) <= TILE * 0.75) {
      this.state = 'defesa_espera'; this.debug = { ...this.debug, state: this.state, target: d.id,
        barricade: 'debris no destino; aguardando referência manual do João p/ critério histórico' };
      return;
    }
    const contactX = dcx + this.side.dx * (d.w / 2 + BODY / 2), contactY = dcy + this.side.dy * (d.h / 2 + BODY / 2);
    const distContact = Math.hypot(contactX - this.x, contactY - this.y);
    const before = { x: d.x, y: d.y };
    if (distContact > 6) {
      // segue rota A* até o lado de contato (recalcula se o debris se moveu)
      const [stx, sty] = tileOf(this.x, this.y), [ptx, pty] = tileOf(contactX, contactY);
      if (!this.path || this.path.length < 2 || this._lastGoal !== ptx + ',' + pty) {
        this.path = findPath(w, stx, sty, ptx, pty); this._lastGoal = ptx + ',' + pty;
        if (!this.path) { this.state = 'rota_bloqueada'; this.log.push('sem rota até o lado de contato'); return; }
      }
      const wp = this.path.length > 1 ? [this.path[1][0] * TILE + TILE / 2, this.path[1][1] * TILE + TILE / 2] : [contactX, contactY];
      const tx = this.path.length > 2 ? wp[0] : contactX, ty = this.path.length > 2 ? wp[1] : contactY;
      this.moveToward(w, tx, ty, dt);
      if (Math.hypot(tx - this.x, ty - this.y) < 8 && this.path.length > 1) this.path.shift();
      this.state = 'indo_ao_debris';
    } else {
      // contato: empurra com a mesma interação do jogador (velocidade <= NPC_SPEED)
      this.state = 'empurrando';
      const stepLen = NPC_SPEED * PUSH_FACTOR * dt;
      const nx = d.x + pushDir.x * stepLen, ny = d.y + pushDir.y * stepLen;
      if (!hitsWall(w, nx + d.w / 2, ny + d.h / 2, Math.min(d.w, d.h) / 2 - 2) && !d.immovable) {
        d.x = nx; d.y = ny; this.x += pushDir.x * stepLen; this.y += pushDir.y * stepLen;
      }
    }
    const moved = Math.hypot(d.x - before.x, d.y - before.y);
    if (this.state === 'empurrando' && moved < 0.01) {
      this.noProgressTime += dt;
      if (this.noProgressTime > 2) { // sem progresso: replaneja outro lado ou desiste do objeto
        this.replans++; this.noProgressTime = 0;
        const alt = this.pickSide(w, d, this.goalTile);
        if (alt && alt.name !== this.side.name) { this.side = alt; this.log.push(`replanejou lado=${alt.name} (sem progresso)`); }
        else { this.state = 'objeto_nao_move'; this.log.push(`debris#${d.id} não se move; tentativa interrompida`); d.claimedBy = null; w.claims.delete(d.id); this.target = null; }
      }
    } else if (moved >= 0.01) this.noProgressTime = 0;
    this.debug = { role: this.role, state: this.state, target: d.id, side: this.side.name,
      routeTiles: this.path ? this.path.length : 0, replans: this.replans,
      noProgressTime: +this.noProgressTime.toFixed(2), points: this.points, hasBat: this.hasBat,
      debrisFrom: this.startPos, debrisNow: { x: Math.round(d.x), y: Math.round(d.y) } };
  }
  moveToward(w, tx, ty, dt) {
    const dx = tx - this.x, dy = ty - this.y, dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const step = Math.min(NPC_SPEED * dt, dist), nx = this.x + dx / dist * step, ny = this.y + dy / dist * step;
    if (!hitsWall(w, nx, ny)) { this.x = nx; this.y = ny; }
    else if (!hitsWall(w, nx, this.y)) this.x = nx;
    else if (!hitsWall(w, this.x, ny)) this.y = ny;
  }
}
module.exports = { TILE, COLS, ROWS, PLAYER_SPEED, NPC_SPEED, BODY, BAT_PRICE_POINTS, RESET_POINTS, BAT_VISUAL, PUSH_FACTOR, rng, makeWorld, findPath, hitsWall, decideBatPurchase, BuilderNPC };
