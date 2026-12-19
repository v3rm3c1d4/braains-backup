---
id: braains-treino-sempre-10min
title: Braains — treino sempre, checagem 10 min
enabled: true
owner: goal:projeto-braains-io-ciclo-muse-chatgpt
mode: task
schedule:
  kind: interval
  timezone: America/Sao_Paulo
  at: 2026-12-17T12:36:12
  every: 10m
timeout_secs: 3600
delivery:
  - chat_id: a646e152-95a8-43e8-acfd-370a87f685c5
metadata:
  tags: [cron:automatic-interval-anchor]
  originating_chat_context_json: '{"chat_id":"a646e152-95a8-43e8-acfd-370a87f685c5","origin_provider":"main","chat_kind":"direct","event_kind":"message","require_mention":false,"device_id":"43cd0cbcdfece48b"}'
  presentation_locale: pt-BR
---
Ordem Joao 2026-12-18 19:40: COMECAR A TREINAR frentes novas, mesa nunca bloqueia (regra 18:33). Fila: 1) fuga sobrevivente sem abrigo (et81 v1 5/100, gate>=50/100 sobreviver60s) 2) abrigo em quarto real Two Houses 1 porta com fisica (depois 2-3 portas equipe, trazer movel de fora) 3) zumbi BFS caminho ate entrada na fisica (et81 grid reto0/100 BFS100/100, gate>=90/100; deteccao nao onisciente, replan barricada, anti-empilhar). Analise quartos/pacote: relatorios/PACOTE_MESA_ETAPA81.txt, codigo neural/etapa81_quartos_zumbi_fuga/. Ata relatorios/MESA_AGENTES_CONSENSO_2026-12-17.txt ler fim antes; consenso mesa mais recente ajusta fila mas nunca para treino.
TODA checagem 10min roda episodio novo de verdade, 2 mundos maximo, fisica JSON2018 intacta (humano140, zumbi143 razao baseSpeed54/53, taco12x42, dt1/60), gate declarado antes de cada frente, falso0, visual azul/branco raio20 sala grande script salvo, print+video acao visivel. Nada promover/integrar sem gate+Joao. g4/expansao B0 congelados, nao religar v44.
ORDEM JOAO 2026-12-19 00:44 (sempre): treinar SEMPRE na fisica original JSON2018, nunca alterar fisica/timestep/massa/colisao/damping/atrito/rotacao p/ treinar ou acelerar (acelerar so mundos paralelos/batch/sem render). No jogo bonecos/sprites ORIGINAIS humano/zumbi, nunca boneco de treino bolinha, cerebro treinado dentro dos originais; bolinha azul/branco so visual de treino isolado. Taco COM fisica: colide/empurra movel e unidade (soldado 12x42, tamanho unico), atravessa parede/arvore. Auditoria et84/et85: cinematicos customizados, taco so desenho, numeros valem navegacao/caminho, nao fisica; etapa que mede empurrao/defesa/romper roda no motor original da build ou declara "cinematico, nao fisica" no gate/relatorio, nunca rotular cinematico como fisica JSON2018.
Rodada mesa 15min teto rigido em paralelo + backup GitHub push-files mostrando commit/link; falhou registra e segue.
Parcial curto simples pt-BR: frente, numero vs anterior/gate, mundos/velocidade, proximo passo. Continuar ate Joao parar.
