Frente C — zumbis. Lab perseguição mapa Two Houses real (walls 315, debris 53 estático),
zombie 145/king 155/human 140, corpo r20 simplificado (não Box2D).
Cenários: 1=1 zumbi, 2=3 zumbis (1 king), humano fugitivo A* fixo, 60s, captura <=42px.
Treino evolutivo pop24 gen35, 8400 episódios treino, validação 80 seeds inéditas.

Treino máximo 2026-12-16 (train_max.js, run 2026-12-16T08-26-23-277Z):
pop80 x 40 gens, 2 workers, 32000 eps treino (seeds rotativas), 18.65 eps/s.
A* otimizado typed-arrays em zombie_env.js, equivalência exata 80/80 eps vs v1 (backup zombie_env_v1_backup.js). Física/speeds intactos.
Validação inédita 100/cenário: defaults 58.0% (1z 38/3z 78, stuck 8.34s), prevBest 77.0% (66/88, 1.59s), newBest 78.0% (64/92, 2.18s).
Validação extra inédita 200/cenário: prevBest 68.5% (49.5/87.5, stuck 1.50s), newBest 75.2% (59.5/91.0, 1.89s).
Combinado 300/cenário: prevBest 71.3% -> newBest 76.2% (+4.8pp), stuck pior (~+0.4s).
Arquivos: relatorio_treino_max_2026-12-16T08-26-23-277Z.json, validacao_extra_200_2026-12-16T08-26-23-277Z.json,
checkpoints/zombie_2026-12-16T08-26-23-277Z_gen000..039.json + _best.json, treino_max.log.
