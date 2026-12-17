# Coop2 anti-interferência (2026-12-16)

Física intacta: `CoopEnv.step`, HUMAN/BOX/BAT, Etapa10A e BEST reusados;
`coop2_env.js` não foi alterado. Variante `atual` em `coop2_anti_env.js`
replica `runEpisode` original exatamente (8/8 seeds: sucesso/entregues/tempo/colisões).

## ANTI_FINAL2 (config vencedora)
- Obstáculos A* só com caixas **entregues** (+paredes): caixa em movimento do
  parceiro não vira parede permanente no grid.
- Consolidação pós-entrega: caixa entregue fora do centro (>26px do slot)
  continua sendo centralizada (máx 10s) — libera slot vizinho
  (off-center 48→37px, slotBlocked 4.5→1.7s/ep na validação fixo).
- Ocioso sai da área de slots p/ staging (canto longe dos slots) e, se a caixa
  do parceiro estagnar >8s **perto do slot (≤250px)**, assiste o empurrão.

## Testados e rejeitados (ablação dev)
Hold/exclusão de slot larga (hold 28s/ep, -entregues) e estreita (neutro),
yield (neutro/-), slot dinâmico re-otimizado (neutro), takeover pelo ocioso
(churn 5.4/ep, -10pp em combo), stallReplan 12s (-), deep-first (+ em dev,
sem ganho sobre combo), clearBlocker (=consolidação, sem ganho extra),
assist irrestrito (dev60 +11.7pp mas validação 950k só +1.3pp; closeT/colisões altos).

## Spawn variável
- `variavel3`: agentes em cômodos/posições sorteados, caixas originais — viável,
  dificuldade ~fixo. `variavel2`: + contagens de caixas {2,1,1} permutadas entre
  cômodos — sucesso cai p/ ~10% (líder sempre escolhe esquerda; caixas longe
  dominam). `variavel`: zona sorteada por caixa — ~8% dev. Gargalo do spawn
  variável é distância caixa→abrigo, não interferência.

## Validação inédita pareada (150 seeds/arm, 2 workers)
Seeds 960000-960149, nunca usadas em dev/treino:
- fixo: atual 51.3% → antiFinal2 **58.0%** (+6.7pp, 15W/5L, entregues 3.37→3.46, tempo -4.3s)
- variavel3: 56.0% → **60.7%** (+4.7pp, 17W/10L)
- variavel2: 11.3% → 10.0% (-1.3pp, 4W/6L, entregues +0.07)
Throughput: 5.23 eps/s (900 eps, 172s parede, 2 workers).

Checkpoints versionados em `checkpoints/coop2_anti_*.json` (abl1-abl6,
validacao_inedita_950k, validacao_inedita2_960k), cada um com sha256.
Runner: `node coop2_anti_run.js <spec.json>` (pool fixo de 2 workers).
