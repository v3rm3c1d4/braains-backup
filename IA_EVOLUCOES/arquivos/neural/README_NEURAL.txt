Laboratorio neural estilo Universo Programado — Braains.io (empurrar caixa)
=========================================================================
Inspiracao: canal Universo Programado (redes neurais + algoritmo genetico
aprendendo a jogar). Ajustes aprovados pelo ChatGPT aplicados em 2026-12-16.

Arquitetura: MLP 27-32-16-4 (tanh), 1492 genes (pesos+biases).
Sensores (27, relativos e normalizados, SEM coordenadas absolutas):
  8 raios relativos ao face (parede/obstaculo/caixa), vetores relativos
  agente->caixa, caixa->destino, agente->destino, agente->passagem (gap,
  mesma info do controlador v2), velocidades, sin/cos de angulos relativos.
Saidas: [vx,vy] mover (tanh*140) e [cos,sin] mirar (face=atan2). Decisao 20Hz.
Ambiente: reusa Env/makeScenario da Etapa 5 (fisica simplificada documentada
la; nao e Box2D nem alegado original). Sucesso: centro da caixa <=42px.

Algoritmo genetico: populacao piloto 256, 100 geracoes, torneio 4,
elitismo 3%, crossover blend (BLX alpha -0.25..1.25), mutacao gaussiana
adaptativa (decai com progresso, sobe apos 8 gens sem melhora), mutacao
grande rara. Curriculo: gens 0-14 niveis 1-2, nivel 3 entra progressivo
(4 eps/ind gens 15-39, 8 eps/ind da gen 40). Seeds de treino rotativas por
geracao, comuns a populacao (comparacao justa, anti-overfit).
Fitness decomposta: entrega 1500 dominante + progresso caixa*2 - distFinal
*0.25 + aproximacao/contato (shaping limitado) - tempo/colisao/caminho.
Componentes reportados separados (compMeanBest no relatorio).
Treino: episodio ate 20s com corte de estagnacao; dev/validacao 35s igual
ao controlador.

Conjuntos de seeds (separados): treino 7.1M rotativo, dev 8.2M (escolha de
checkpoint a cada 10 gens), validacao final inedita 9.3M (neural_eval.js,
300/nivel) contra controlador v2 preservado (etapa5 max2 gen061, baseline
nivel3 94,6% em validacao anterior de 1002 eps).

Arquivos: neural_mlp.js, neural_sensors.js, neural_agent.js,
neural_worker.js, neural_train.js, neural_eval.js, checkpoints/ (1 por
geracao, versionados por runId, nunca sobrescritos), relatorios JSON.
Piloto anterior 64x30 com MLP 27-24-12-4 preservado nos checkpoints.
Nada da Etapa 5 foi apagado ou alterado.

RESULTADO PILOTO 256x100 (run 2026-12-16T08-09-17-356Z, 641s, 354480 eps treino+dev):
Dev (120 eps): gen9 2,5% -> gen79 11,7% -> gen99 18,3% (L1 2,5% L2 2,5% L3 50%).
Validacao final inedita 300/nivel (seeds 9.3M), neural gen099 vs controlador v2:
  L1: 2,0% (6/300) vs 100% | L2: 1,3% (4/300) vs 100%
  L3: 44,3% (133/300) vs 96,0% (288/300) | geral 15,9% vs 98,7%.
Diagnostico: rede virou especialista em empurrar p/ leste (nivel 3 sempre
caixa a oeste/destino a leste e 8/16 eps de treino); nao generalizou direcao
arbitraria dos niveis 1-2. Curva ainda subindo no fim => ampliar populacao/
geracoes se justifica, mas antes rebalancear curriculo (niveis iguais) e
retomar da populacao/best (warm start), senao repete o especialista.
