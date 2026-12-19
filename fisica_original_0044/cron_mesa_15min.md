---
id: braains-mesa-cobranca-15min
title: Braains — mesa de agentes cobrança 15 min
enabled: true
owner: goal:projeto-braains-io-ciclo-muse-chatgpt
mode: task
schedule:
  kind: interval
  timezone: America/Sao_Paulo
  at: 2026-12-17T20:26:37
  every: 15m
delivery:
  - chat_id: a646e152-95a8-43e8-acfd-370a87f685c5
metadata:
  tags: [cron:automatic-interval-anchor]
  originating_chat_context_json: '{"chat_id":"a646e152-95a8-43e8-acfd-370a87f685c5","origin_provider":"main","chat_kind":"direct","event_kind":"message","require_mention":false,"device_id":"43cd0cbcdfece48b"}'
  presentation_locale: pt-BR
---
Ordem Joao 2026-12-18 19:40 (corrige pausa): rodar mesa AGORA pra decidir o que fazer; analisar quartos por que bots nao constroem abrigo neles, bolar estrategias pra continuar fazendo abrigos, COMECAR treinar zumbis (zumbi detecta pessoa no quarto e anda reto na parede sem tracar caminho ate entrada), fuga dos sobreviventes sem abrigo. Circular o que cada um fala, consenso, COMECAR A TREINAR. Falta muita coisa. Mesa NUNCA bloqueia treino (regra 18:33): teto rigido 15min, relatorio+print+video a TODOS 7 agentes em paralelo (chats relatorios/agentes_mesa.md, ChatGPT backup150(11) https://chatgpt.com/c/6b25a289-decc-83e8-9575-98eb8b77f94c referencia, Gemini, DeepSeek, Perplexity, Qwen, Claude, Kimi; mesmo chat, sem duplicar/pagar, login so Continuar com Google), ideias circuladas, voto com quem respondeu na janela, quem nao respondeu fica pra proxima. Perguntas: (a) por que abrigo falha nos quartos reais Two Houses e estrategia; (b) zumbi pathfinding ate entrada nao reto na parede; (c) fuga sobrevivente sem abrigo; (d) ordem/fila das frentes abrigo quartos + zumbi caminho + fuga, com gate numerico cada. Estado/etapa81 em relatorios/PACOTE_MESA_ETAPA81.txt e print_etapa81_quartos_zumbi_fuga.png (ler antes; se pacote ainda nao existir, usar numeros da ata). Registrar votos/divergencias na ata relatorios/MESA_AGENTES_CONSENSO_2026-12-17.txt e agentes_mesa.md. Backup GitHub material novo via push-files mostrando commit/link; falhou registra e segue. Treino roda em paralelo, nunca espera rodada. Parcial simples pt-BR: o que cada um disse, consenso/fila, resultado treino, backup commit.
ORDEM JOAO 2026-12-19 00:44 (sempre, levar a mesa na proxima rodada com relatorios/PACOTE_MESA_FISICA_ORIGINAL_0044.txt): treinar SEMPRE na fisica original JSON2018, nunca alterar fisica/timestep/massa/colisao p/ treinar (acelerar so mundos paralelos); no jogo bonecos/sprites ORIGINAIS humano/zumbi com cerebro treinado, nunca boneco de treino bolinha na build; taco COM fisica empurrando movel/unidade, atravessa parede. Auditoria et84/et85: cinematicos, taco so desenho, numeros = navegacao/caminho, nao fisica. Mesa vota: portar treino p/ motor original, revalidar et81-85, gate do taco.
