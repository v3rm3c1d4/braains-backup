ETAPA 5 — Laboratório de transporte de caixa (autorizada Joao + ChatGPT Resp. 23)
Arquivos: etapa5_box_transport_env.js (arena/física simplificada documentada,
valores JSON 2018: humano 40x40 Speed 140 damping 5, taco frontal sem parede,
caixa 56x56), etapa5_box_transport_agent.js (controlador parametrizado
aproximar/alinhar/empurrar/corrigir/anti-travamento), etapa5_box_transport_eval.js
(seeds + métricas), etapa5_train.js (evolutivo: pop 36, 45 gerações/rodada,
2 rodadas; treino seeds 1000+, validação inédita separada).
Cenários: 1 caixa caminho livre; 2 ângulos/distâncias variados; 3 parede com
passagem + obstáculos. Sucesso = centro da caixa a <=42px do destino, até 35s.
Checkpoints versionados em checkpoints/ com params, seed, métricas e SHA-256;
nenhum apagado. Relatórios etapa5_relatorio_treino_*.json.
Limites: física simplificada de laboratório (não Box2D), arena conhecida pelo
controlador, sucesso 100% aqui NÃO prova desempenho no jogo — validar no game.
