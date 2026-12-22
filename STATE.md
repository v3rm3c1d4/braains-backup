# STATE — Braains.io (atualizado 2026-12-21 02:41 -03)

## Backup RETOMADO
- Joao ordenou 2026-12-20 14:16 retomar backups (substitui pausa de 19/12 05:52): "Vai fazendo backup, caralho."
- Motivo: VM reinicia sozinha (atualização da plataforma, não dá pra impedir); backup + relançamento automático protegem o progresso.
- Backup recorrente a cada ciclo de 10 min (treino + mesa), commit mostrado.

## Treino agora
- Sistema ORIGINAL: Planck.js + index.html literal headless (ET94). PROIBIDO pymunk/Chipmunk/cinemático (ET86–93 aposentados como prova em 19/12).
- 16 mundos node harness em paralelo (2 fluxos), fila de lotes cont*, run.sh pula FINAL já fechado.
- Persistência: systemd braains-treino-fila + braains-treino-waiter (HOME=/home/hatch); setsid/nohup morre ao fim do exec. VM reinicia várias vezes ao dia e mata tudo; ciclo de 10 min relança.
- Fila enfileirada até cont2436 (seeds2436-2459) em 20/12 21:31; estender antes de esvaziar.
- Progresso 20/12 21:31: cont1404 FECHOU 3 sobreviventes, cont1428 FECHOU 2, cont1452 FECHOU 0, cont1476 FECHOU 4 (enfiar seed1487 H8/1491 H9), cont1500 FECHOU 2, cont1524 FECHOU 2 (suave2 seed1532 H9), cont1548 64/96 (aimLat13push seed1550 H6/1566 H9), cont1572 73/96 sem sobrevivente. Treino vivo 16 mundos Planck original relancado 21:31 apos restart VM (pushes 16:17/17:14/19:27 nao landaram, head 793ad5a, servico reinicia durante push); novo push neste ciclo. Video melhor segue seed1069 H15 (empate recorde).
- Sobrevivência segue EXCEÇÃO RARA (~1–3 partidas com sobrevivente por 24 por braço); nenhum braço venceu; nada promovido/integrado na build canônica.

- Ciclo 2026-12-21 02:36-03: treino VIVO 29 node harness Planck original (cont1884 67/96, cont1908 59/96, cont3100 38 FINAL, diversidade_0020 16 FINAL), sem pymunk, zumbi intacto, fila ate cont2436. Fecharam: cont1788 6 sobreviventes/96, cont1812 1/96 (seed1835 missaoMoveis H9), cont1836 2/96, cont1860 4/96 (melhor seed1861 suave2 H13 sel2 cen1, SEM merito atribuido). Diversidade cont3100: braco diversidade 24/24 FINAL 0 sobrevivente; base 14 FINAL 1 sobrevivente (seed3108 H6) - gate diversidade NAO atingido, P4 segue vazio no inside. MERITO: harness_merito.js existe (check_20261221_0106_merito, auditoria 1069/1594/865) mas FINAL dos lotes em curso ainda NAO traz meritHuman - nenhum sobrevivente novo conta como merito humano/evolucao ate atribuicao. Nada promovido/integrado. Video melhor honesto: nenhum novo; seed1594/1069 H15 bruto com merito derrubado p/ 7-8 (auditoria 01:23). Backup anterior landeu d926674b2208b6c4ce2311b4ef3f8c6a84d2f31b; push novo neste ciclo.

## Recordes (15 vivos, empate x3)
- seed155 H15 (19/12) — vídeo relatorios/video_check_1136_seed155_15vivos.mp4 sha256 bc11f4b20b5db293218e87f99ef8c9768c8edc9cdca21d4708a2b9506d73849a
- seed865 enfiar H15 (20/12 02:36, 2 seladas 1 centro) — vídeo relatorios/video_check_0236_seed865_enfiar_15vivos.mp4 sha256 f8c0d0dd10fb834bffa13fcfee40223ba5f87e381d5519cc4b8da4188baf0301
- seed1069 aimLat13push H15 (20/12 ~13:56, 2 seladas 2 NO CENTRO err4px, 8+7 humanos) — vídeo relatorios/video_check_seed1069_aimlat_15vivos.mp4 sha256 923d4ca5bb3ef5607fca2df8601b96a6db663934425717aca00e5f921f61e389 (prints meio/final).
- Replay 300 players (20/12): 30 partidas, 0 sobreviventes, melhor seed10 último humano até t151s; vídeo relatorios/video_replay300_seed10_0vivos.mp4 sha256 7c95f41cfcc56ad852f5749df7b24303cdde36a8d203cef2090ce8210dc51522. Joao mandou voltar treino normal 20/12 07:40.

## Regras vigentes (Joao)
- Só originais clássicos; JSON 2018 manda mapa/física/valores; nunca alterar física/timestep/massa/colisão pra treinar/acelerar (acelerar só mundos paralelos).
- Sprites originais também no vídeo; checklist: sprite gira no próprio eixo, mapa limpo, taco preso ao corpo girando junto, grid64 alinhado, sem quadradinho amarelo fora do grid.
- Barricada LIMPA em linha reta no grid64, 1 tile dentro da porta, preenchida de móveis; forte sem precisar segurar com o corpo; levar muitos móveis pra dentro (normal+grande); ZERO ponto pra quem só entrou e não fez nada; cada bot missão temporária de móvel (sem emprego fixo/especialista, cérebro único).
- Sem vícios ruins/estratégia manjada; descobrir abrigos; usar caixas grandes.
- Zumbi aprovado perfeito 19/12 03:42 — não mexer, exceto força somada quando muitos empurram (ordem 19/12 17:37; implementada atrás de flag, A/B sem efeito mensurável, não promovida).
- Horda visível ondas 3→5→8; empurrão suave perto da porta; incentivo aleatório cama/pilha/apoio.
- Mesa de agentes 10 em 10 min: ideia de todos → circulação → consenso → executar no mesmo ciclo; mesa nunca bloqueia treino; print+vídeo pra todos; backup a cada rodada (retomado 20/12).
- Sempre vídeo do melhor resultado, conferido; avisar Joao só se extraordinário (rotina silenciosa).
- DeliveryLab grid64: normal centro 98/100; grande 2 tiles 2/20 (gargalo); selo isolado 2/20. Integrado enfiar→montar linha→horda ainda não executado (mesa: gargalos grande/selo primeiro).

## Lacunas declaradas deste backup
- Vídeos/prints/binários grandes NÃO vão pro GitHub: só hashes+metadados acima.
- JSONL integral do Teach, acervo local ~588M, vídeos pré-v29, checkpoints grandes: fora do GitHub.
- checagens-treino-recente.log = últimas 300 linhas do log local.

## Ciclo 17:46
- 2026-12-20 17:46-03 checagem mesa-cobranca: treino VIVO 16 mundos node harness Planck original (cont1284+cont1308, fila_waiter ativo, sem pymunk, zumbi intacto, sem duplicar). Avanco desde 17:14: cont1260 FECHOU 96/96 com 4 sobreviventes (enfiar seed1268 H1/1279 H8 sel2 cen1/1283 H9, aimLat13push seed1278 H8; seladas 13/576, centro 6/576), cont1284 88/96 sem sobrevivente, cont1308 21/96 sem sobrevivente. Sobrevivencia excecao rara, nenhum braco vence, nada promovido/integrado, recorde segue 15 vivos (seed155/865/1069), video melhor seed1069 H15. NOVO cont2412 seeds2412-2435 enfileirado apos cont2388. Backup: push das 17:14 segue aguardando aprovacao do Joao no card (nao duplicado); stage atualizado neste ciclo.

## Ciclo 23:26
- 2026-12-20 23:26-03: treino VIVO 16 mundos Planck original (cont1692 81/96, cont1716 62/96), fila ate cont2436, sem pymunk, zumbi intacto. Fecharam cont1548(3 surv)/1572(3, missaoMoveis seed1594 H15 sel2 cen1 empata recorde)/1596(0)/1620(3)/1644(3)/1668(1). Nada promovido/integrado. Video melhor seed1069 H15 pronto.

## Ciclo 23:36
- 2026-12-20 23:36-03: treino VIVO 16 mundos Planck original (cont1716 76/96, sobreviventes seed1725 H6/seed1739 H7; cont1740 comecando), fila ate cont2436, sem pymunk, zumbi intacto. cont1692 FECHOU 96/96 (1 sobrevivente seed1714 H3). Recorde segue 15 vivos (seed155/865/1069/1594 missaoMoveis). Nada promovido/integrado. Video melhor seed1069 H15 pronto. Backup push neste ciclo (23:26 nao landou).

## Ciclo 23:46
- 2026-12-20 23:46-03: treino VIVO 16 mundos Planck original (cont1716 85/96 enfiar seed1725 H6/seed1739 H7, cont1740 13/96), fila ate cont2436, sem pymunk, zumbi intacto. Nenhum sobrevivente novo, recorde 15 vivos (seed155/865/1069/1594), nada promovido/integrado. Video melhor seed1069 H15 pronto. Backup push 23:36 aguardando aprovacao no card, nao duplicado.

## Ciclo 2026-12-21 00:06
- Treino VIVO 17 node harness Planck original (cont1740 57/96, cont1764 26/96), fila ate cont2436, sem pymunk, zumbi intacto. cont1716 FECHOU 96/96, 3 sobreviventes (enfiar 1725 H6/1739 H7, missaoMoveis 1731 H7 sel1 cen1). cont1740 parcial 4 sobreviventes (aimLat13push 1749 H9/1761 H1, enfiar 1742 H6/1759 H8). Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video seed1069 H15 pronto; seed1594 H15 video sha256 ba064d76a42ab5f38e82ebea3ea7bc18470a459766b25c9302281c84264f4774. Backup push 23:36 pendente aprovacao, nao duplicado.

## Ciclo 2026-12-21 00:16
- Treino VIVO node harness Planck original (12-16 mundos em transicao de lote, cont1740 92/96, cont1764 67/96), fila ate cont2436, sem pymunk, zumbi intacto. cont1740 sobreviventes ja conhecidos (aimLat13push 1749 H9/1761 H1, enfiar 1742 H6/1759 H8), cont1764 0 sobrevivente ate aqui. Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video melhor seed1069 H15 pronto (relatorios/video_check_seed1069_aimlat_15vivos.mp4, 1,4M). Backup: push 23:36 LANDEU commit ecd7d4e39462f05f675408e265e9bae07e711359 (00:17-03); novo push neste ciclo.

## Ciclo 2026-12-21 00:21
- Treino VIVO 23 node harness Planck original (cont1764 70/96 0 sobrevivente + check_diversidade_0020 rodando), fila ate cont2436, sem pymunk, zumbi intacto. cont1740 FECHOU 96/96, 5 sobreviventes (aimLat13push 1749 H9/1761 H1, enfiar 1742 H6/1759 H8, missaoMoveis 1755 H9 sel1 cen1). Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video seed1069 H15 pronto. Backup push 00:16 pendente aprovacao, nao duplicado.

## Ciclo 2026-12-21 00:46
- Treino VIVO 25-26 node harness Planck original (cont1788 60/96, cont1812 38/96, cont3100 diversidade P4 0 FINAL), fila ate cont2436, sem pymunk, zumbi intacto. cont1764 FECHOU 96/96, 1 sobrevivente missaoMoveis seed1776 H4 sel2 cen1. cont1788 1 sobrevivente aimLat13push seed1795 H4 sel1 cen1; cont1812 0 ate aqui. Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video seed1069 H15 pronto. Backup push neste ciclo.

## Ciclo 2026-12-21 00:56
- Treino VIVO 26 node harness Planck original (cont1788 64/96, cont1812 43/96, diversidade 3000s 4 FINAL, cont3100 diversidade 4 FINAL), fila ate cont2436, sem pymunk, zumbi intacto. cont1788 1 sobrevivente aimLat13push seed1795 H4 sel1 cen1; cont1812 0 sobrevivente ate aqui (seladas 11, centro 4); diversidade ainda sem sobrevivente nos FINAL fechados. Pauta mesa diversidade 00:20 vigente (Joao rejeitou sempre mesmos lugares; gate entropia>=2,0, P1+P4+P6>=20%). Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video melhor seed1069 H15 pronto. Backup 00:46 LANDEU commit 3dc5f2879d48efe960d760673228826820210fc4; novo push neste ciclo.

## Ciclo 2026-12-21 00:58
- Treino VIVO 26 node harness Planck original (cont1788 67/96, cont1812 47/96, diversidade 3000s 5 FINAL, cont3100 diversidade 4 FINAL), fila ate cont2436, sem pymunk, zumbi intacto. NOVOS sobreviventes cont1788: suave2 seed1798 H6 sel1 cen1 e enfiar seed1800 H1 (somam ao aimLat13push seed1795 H4); cont1812/diversidade 0 sobrevivente ate aqui. Recorde 15 vivos (155/865/1069/1594), nada promovido/integrado. Video melhor seed1069 H15 pronto (relatorios/video_check_seed1069_aimlat_15vivos.mp4, 1,4M). Backup: push do ciclo 00:56 aguardando aprovacao no card (pendente confirmado 00:57-03), nao duplicado; stage atualizado neste ciclo.
- 2026-12-21 01:06-03: treino VIVO 27 node Planck original (cont1788 81/96 6 sobreviventes 1791 H8/1795 H4/1798 H6/1800 H1/1808 H8/1809 H2, cont1812 69/96 0 sobrevivente, diversidade 3100-3103 H0 sel1 cen0 inside [5,1,2,0,1,4] P4 vazio, gate diversidade nao atingido), sem pymunk, zumbi intacto, nada promovido/integrado, recorde 15 vivos, video seed1069 H15. Mesa nova rodada devida (ultima 00:43 consenso 5/5) lancada; backup push neste ciclo sem pendencia anterior.
- 2026-12-21 01:28-03: restart durante push 01:06 (nao landou, head bd14656) matou treino; relancado fila_waiter systemd active, ~26 mundos Planck original vivos. Novo push neste ciclo.

## Ciclo 2026-12-21 05:06
- 2026-12-21 05:06-03 ciclo mesa-cobranca: treino VIVO 15-18 node harness Planck original (cont2028 91/96 FINAL 0 sobrevivente; cont2052 FECHOU 96/96, sobreviventes brutos 2057 H8/2063 H7/2069 H8+H7 dois bracos, merito humano NAO medido; cont2100 4 FINAL 0 sobrevivente; p4entrega 6/8 FINAL H0 todos, delivered118>=1 em 2/6 seeds3301/3302, secondLayer118>=1 2/6, meritHuman=true so seed3304 sem entrega P4), sem pymunk, zumbi intacto, nada promovido/integrado. Gate p4entrega ainda possivel so se seeds3306/3307 entregarem (delivered 4/8) e >=1 fizer 2a camada. Mesa ultima 04:13-04:25 consenso 6/6; nova rodada lancada neste ciclo (>15min) com print+video seed1069 declarado bruto/merito auditado. Backup GitHub push pendente aprovacao desde 03:29-03 (confirmado permissions, 1 pendente), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao ainda.

## Ciclo 2026-12-21 05:34 mesa+gate
- 2026-12-21 05:34-03 mesa rodada 05:10-05:34 (24min, teto15 estourado) consenso 6/6 SIM Proposta A, Kimi sem voto congestionamento; anexos ChatGPT/Qwen print+video, DeepSeek print, Perplexity/Gemini/Claude texto. Gate p4entrega FALHOU fechado: delivered118>=1 2/8, secondLayer118>=1 2/8, H0 todos, merito humano so seed3304 fora do P4. Execucao A delegada neste ciclo (check_20261221_p4contrato, seeds3400-3407, guard log primeiro, contrato persistente+staging lateral+fallback sem quorum, gate 4/8+3/8+diversidade mesma amostra, n=8 triagem). Treino principal VIVO 16 node Planck (cont2028 fechou 96/96 0 sobrevivente; cont2100 61 FINAL sobreviventes brutos 2109 H1/2110 H7/2113 H8/2120 H6, merito nao medido), sem pymunk, zumbi intacto, nada promovido/integrado. Backup GitHub segue pendente aprovacao desde 03:29-03, nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 05:36 treino-sempre
- VM reiniciou 05:35-03; fila_waiter relancado 05:36, treino VIVO 16 node harness Planck original (cont2076 59 FINAL brutos 2081 H8/2092 H7; cont2100 62 FINAL brutos 2109 H1/2110 H7/2113 H8/2120 H6; merito humano nao medido), sem pymunk, zumbi intacto, nada promovido/integrado. P4 contrato (Proposta A mesa 05:34) nao existia em disco pos-restart: redelegado. Backup sem aprovacao pendente; push neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 05:47 execucao A
- 2026-12-21 05:47-03 execucao Proposta A: lote check_20261221_p4contrato seeds3400-3407 LANCADO por ciclo concorrente (3400/3401 vivos P2 nice5, treino principal 16 + candidato 2 = 18 mundos Planck, sem erro), nao duplicado/sobrescrito. Guard auditado: NAO ha quorum; so 2 candidatos (di3 camada/di4 plug), recusados slot_blocked ~19-28s, trocados, recusados de novo ~35-45s, coordenador morre por blacklist permanente + teto 3 tentativas + pool de 2; causa-raiz extra: p4eTarget manda reto ao slot com depth>-32 mesmo com parede (di3 empurrado atraves da parede y~672) e plug no eixo bloqueia entrada da camada. DIVERGENCIA registrada: lote lancado mantem depth>-32->slot (staging lateral nao alcancado p/ di3), staging lat+-128 (nao 60-100px), contrato nunca libera por stall, gate sem entropia/P1+P4+P6/H_human/P5_zumbi/confirmacao24. Decisao: nao mexer nos arquivos (seeds seguintes carregariam codigo misturado); lote vale triagem do desenho lancado, proximo ciclo lanca braco corrigido seeds novas se falhar. Nada promovido/integrado. Backup GitHub pendente aprovacao desde 03:29-03, nao duplicado.

## Ciclo 2026-12-21 06:36
- Treino VIVO 16 node harness Planck original (cont2124/cont2148, fila_waiter ativo), sem pymunk, zumbi intacto, nada promovido/integrado. p4contrato FECHOU 8/8 gate FALHOU: delivered118>=1 1/8 (3402), secondLayer118 0/8, H0 todos, guard 8/8, recoveries sem_progresso repetidos. Mesa nova rodada lancada 06:36 com dado fechado+print/video seed1069 declarado bruto/merito. Backup GitHub push pendente aprovacao desde 05:38-03, nao duplicado.
- Mesa 06:38-06:49 consenso 5/5: pose validada+extracao tangencial+anti-repeticao+filtro massa+log contato, gate n=8 delivered>=3/8; execucao p4pose seeds3500-3507 delegada, treino principal vivo. Backup pendente aprovacao desde 05:38-03, nao duplicado.
- p4pose seeds3500-3507 lancado 06:57 (2 vivos + 16 principal), gate PREREG delivered>=3/8 etc. Backup pendente aprovacao, nao duplicado.

## Ciclo 2026-12-21 07:42 treino-sempre (retomada)
- VM reiniciou ~07:41-03, treino morto; relancado fila_waiter + p4pose P1, 17 node Planck original vivos, sem pymunk, zumbi intacto, nada promovido. p4contrato gate FALHOU 1/8 delivered, 0/8 segunda camada, H0. Backup head remoto d926674; pushes 03:29/05:38 nao landaram (aprovacao expirou), push novo neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 07:46
- Treino VIVO Planck original ~16 mundos (cont2220 39 FINAL, cont2244 85 FINAL), sem pymunk, zumbi intacto, nada promovido. p4pose P1 seed3500 t=80 sealed2/6, sem FINAL ainda. Mesa nova rodada lancada ~07:55 (ultima 06:49). Backup push 07:42 pendente aprovacao, nao duplicado.
- Mesa 07:54-08:03 consenso 4/4 SIM (Claude/Kimi/Gemini sem voto final): main 16->12 (P8->P6 nos run.sh pendentes, vale na virada de lote), p4pose P2 protegido oom -500 (3501+3502 vivos), gate >=7/8 FINAL + delivered>=3/8 + pair-rep0 + falso0. seed3500 FINAL delivered118=0 sealed err32 meritHuman=true H0. Backup 07:42 pendente aprovacao, nao duplicado.

## Ciclo 2026-12-21 08:26
- 2026-12-21 08:26-03 ciclo mesa-cobranca: treino VIVO Planck original 15 node harness apos correcao (main 14: cont2268 P6 7 FINAL + cont2292 P8 64 FINAL, 0 sobrevivente nos dois; cont2220 FECHOU 96/96 sobreviventes brutos aimLat13push seed2232 H1/seed2241 H4 e enfiar seed2239 H9, merito humano NAO medido; fila cont2316+ P6 pendente, main cai p/12 na virada), fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado. BUG CORRIGIDO: p4pose seed3503 rodava DUPLICADA (run.sh P1 antigo + worker P2 protegido escrevendo no mesmo log, pair-repetition violado, RAM ~437MB livre) - matei arvore P1 antiga, ficou so worker protegido seed3504; p4pose 4/8 FINAL seeds3500-3503 delivered118=0/4 secondLayer118=0/4 H0 todos, gate delivered>=3/8 quase impossivel. Mesa ultima 07:54-08:03 consenso executado, proxima com p4pose >=7/8 FINAL (sem repetir loop). Backup GitHub push 07:42 segue pendente aprovacao Joao ha ~44min, nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 08:36
- Treino VIVO Planck original 16 node harness: cont2268 23 FINAL + cont2292 83 FINAL, 0 sobrevivente; p4pose 4/8 FINAL (3500-3503, delivered118=0/4, H0), seed3504 rodando. fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado.
- Mesa ultima 07:54-08:03, proxima com p4pose >=7/8 FINAL. Backup push pendente aprovacao desde 07:47-03, nao duplicado.

## Ciclo 2026-12-21 09:43 treino-sempre (retomada)
- VM reiniciou, treino morto; relancado fila_waiter, main 12 node Planck original vivos, sem pymunk, zumbi intacto, nada promovido. p4pose FECHOU 8/8 delivered118=0/8 H0 - gate falhou. Backup head d926674, push 07:42 nao landou/aprovacao expirou; push novo desacoplado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 09:56 treino-sempre
- Treino VIVO 12 node harness Planck original (cont2316 79 FINAL 0 sobrevivente; cont2364 30 FINAL brutos seed2365 H8/seed2381 H8, merito humano nao medido, nao conta evolucao), sem pymunk, zumbi intacto, nada promovido/integrado. RAM disponivel ~263MB. Backup push 09:43 pendente aprovacao Joao, nao duplicado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 10:06
- Treino VIVO 12 mundos Planck original (cont2364 54 FINAL, cont2388 35 FINAL), fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos: seed2370 H1 sel0, seed2391 H3 sel1 cen1 (alem de 2365/2381 H8 ja registrados). Merito humano nao medido nos FINAL = zero credito, nao e evolucao. Quarto 4 com inside zero nos dois lotes.
- Backup: push 09:43 pendente aprovacao Joao (connector-attempt-815c4a4f), nao duplicado. Sem progressao maior.

## Ciclo 2026-12-21 10:16 treino-sempre
- Treino VIVO 12 mundos node harness Planck original (cont2364 75 FINAL, cont2388 56 FINAL; +42 FINAL desde 10:06), fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado. Primitivas isoladas (consenso mesa 10:02-10:11) rodando em paralelo nice/96MB, gate em curso.
- Sobreviventes brutos novos: seed2368 H5 sel1 cen0, seed2403 H3 sel0. Merito humano nao medido = zero credito, nao e evolucao/diversidade (P4 inside segue 0).
- Backup: push 09:43 pendente aprovacao Joao, nao duplicado; stage atualizado neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 10:26 mesa-cobranca
- Treino VIVO 12 mundos Planck original (cont2364 90 FINAL, cont2388 71 FINAL), fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado. P4 inside segue 0; merito humano nao medido = zero credito.
- Primitivas fecharam: push64 8/8, rotate90 8/8, align64 4/8 FAIL (angulo perto do alvo), large96 8/8, falso0. Correcao angular dedicada delegada isolada neste ciclo, gate align>=6/8.
- Mesa ultima 10:02-10:11, proxima com resultado angular. Backup push 09:43 pendente aprovacao Joao, nao duplicado. Sem progressao maior.

## Ciclo 2026-12-21 10:26 treino-sempre
- Treino VIVO 12 mundos node harness Planck original, fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado. cont2364 FECHOU 96/96: 6 sobreviventes brutos (aimLat13push 2/24 seed2365 H8/2381 H8, suave2 2/24 seed2368 H5/2381 H8, enfiar 1/24 seed2370 H1, missaoMoveis 1/24 seed2365 H1); merito humano NAO medido nos FINAL = zero credito, nao e evolucao. inside snap110 somado [480,45,176,0,97,384]: P4 segue 0 (sem diversidade).
- cont2388 82/96 em curso (brutos seed2391 H3, 2403 H3, 2409 H1, merito nao medido), fila ja entrou cont2412. Continuidade criada neste ciclo: lotes cont2460 (seeds2460-2483) e cont2484 (2484-2507) copiados do cont2436 (mesmo harness md5 59f16fc6) p/ fila nao parar. Primitiva angular (align>=6/8) em smoke isolado 96MB, sem parar treino.
- Backup: push 09:43 segue pendente aprovacao Joao (processo vivo), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 10:36 treino-sempre
- Treino VIVO Planck original, sem pymunk, zumbi intacto, nada promovido/integrado. cont2388 FECHOU 96/96 (3 sobreviventes brutos 2391 H3/2403 H3/2409 H1, merito humano nao medido=zero credito, P4 inside0). cont2412 em curso (bruto seed2418 H8 sel1 cen0, merito nao medido).
- BUG CORRIGIDO: dois lotes cont2412 identicos (1746+1927, mesmo harness md5 59f16fc6/run.sh/seeds) rodavam duplicados = metade dos 12 mundos desperdicada. Arvore duplicada 1927 encerrada e marcada done; fluxo B avancou p/ cont3100 (ultima seed3122) e cont2460 lancado setsid P6 (estava fora da fila antiga) -> 13 mundos uteis transitorio (6 cont2412 + 6 cont2460 + 1 cont3100), teto mesa 14, RAM disponivel ~639MB. cont2484 aguarda vaga/proximo ciclo.
- Angular (primitiva correcao): gate v4 align64 2/8 FAIL, v5 1/8 FAIL (perda_contato dominante), falso0; iteracao segue isolada, sem parar treino. Nada promovido.
- Backup: push 09:43 segue pendente aprovacao Joao (processo vivo ha ~56min), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 10:44 angular PASS
- Align com correcao angular: gate 8/8 + confirmacao 8/8, falso0 (era 4/8). So quadrado56 area aberta; slot de porta com parede e o proximo teste antes de compor no cerebro unico.
- Treino principal vivo 12 mundos Planck original, nada promovido/integrado. Backup push 09:43 pendente aprovacao, nao duplicado.

## Ciclo 2026-12-21 10:46 treino-sempre
- Treino VIVO Planck original, sem pymunk, zumbi intacto, nada promovido/integrado. 12 mundos node harness (6 cont2412 + 6 cont2460), RAM disponivel ~228MB (teto mesa 14, nao lancar mais p/ nao matar por OOM).
- cont2412 54/96 FINAL (aimLat13push 24, enfiar 24, suave2 6); unico sobrevivente bruto seed2418 H8 sel1 cen0, merito humano NAO medido = zero credito/evolucao. cont2460 13/96, 0 sobrevivente. Inside somado cont2412 [260,35,98,0,52,208]: P4 segue 0, sem diversidade nova.
- Angular PASS 8/8+8/8 (10:44) segue so area aberta quadrado56; proximo teste slot de porta com parede/grande NAO lancado neste ciclo por RAM apertada, sem parar treino principal.
- Continuidade: cont2508 (seeds2508-2531, mesmo harness md5 59f16fc6) criado apos cont2484 p/ fila_waiter nao parar; cont2484 aguarda vaga.
- Backup: push 09:43 segue pendente aprovacao Joao (processo vivo ~64min), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 10:56 treino-sempre
- Treino VIVO 12 mundos node harness Planck original (cont2412 80/96, cont2460 33/96), fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado. RAM disponivel ~304MB (teto mesa 14, nao lancar mais mundos).
- Sobreviventes brutos: cont2412 seed2418 H8; cont2460 seed2461 H7 sel1 cen0 — merito humano NAO medido = zero credito/evolucao. Inside somado cont2412 [400,55,148,0,80,320], cont2460 [165,20,64,0,33,132]: P4 segue 0, sem diversidade nova.
- Slot+grande (ciclo 10:46) FECHOU PASS: grande128 8/8, slotporta P1-P5 7/8, falso0; limite: fase ANGULAR nunca disparou (jitter +-11 corrigido no PUSH), falha cunha seed5/P1 sem recuperacao. Proximo lancado neste ciclo: angular forcado 25-40 graus grande+slot, gate pre-registrado >=6/8, isolado nice/96MB, sem parar treino.
- Continuidade: cont2532 (seeds2532-2555, harness md5 59f16fc6) criado apos cont2484/cont2508 p/ fila nao parar.
- Backup: push 09:43 segue pendente aprovacao Joao (processo vivo), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao (primitiva isolada, sem defesa variada na build).
- Angular forcado 25-40deg FECHOU (11:05): grande128 8/8 PASS (fase ANGULAR disparou 6/8, mas entrada ja ~9-12deg = ajuste fino), slotporta P1-P5 1/8 FAIL (7/8 cunharam parede lateral err43-66 timeout40s, ANGULAR 0/8, sem recuperacao de cunha), falso0. Nada promovido/integrado. Proximo: recuperacao de cunha no slot (recuar+girar+reempurrar) gate pre-registrado mesmas seeds.
- Paralelismo caiu p/ 7 mundos (cont2412 95/96 acabando, fila antiga nao incluia lotes novos); cont2484 lancado setsid P6 neste ciclo -> 13 mundos vivos, RAM disp ~937MB. cont2460 55/96 brutos seed2461 H7/2480 H11/2482 H1 merito nao medido=zero credito.
- Ciclo 11:06: treino vivo 13 mundos Planck (cont2412 95/96, cont2460 61/96, cont2484 rodando; cont2508/2532/2556 na fila, cont2556 criado neste ciclo seeds2556-2579). Brutos novos sem merito medido=zero credito (cont2412 H8/H3; cont2460 H7/H11/H1), P4 inside110 segue 0 nos dois lotes, sem diversidade nova, nada promovido/integrado. Recuperacao de cunha slotporta lancada (gate >=6/8 mesmas seeds angular forcado 1/8, sequencial). Backup push 09:43 pendente aprovacao Joao, nao duplicado, stage atualizado.
- Cunha slotporta (11:27): 4/8 FAIL gate>=6 (angular forcado 1/8 -> 4/8, grande128 8/8, falso0, 13 cunhas/6 recuperadas; reempurrao recunha ~30deg, seed1 cunha centrada escapou deteccao). Proximo: deteccao parede+sem progresso sem limiar lat/angulo + reempurrao suave pos-recuperacao. Nada promovido. Treino vivo 12 mundos 11:27.

## Ciclo 2026-12-21 11:26 treino-sempre
- Treino VIVO 12-13 mundos node harness Planck original, sem pymunk, zumbi intacto, nada promovido/integrado. cont2460 96/96 FINAL seladas12 cen3 sobreviventes brutos H7/H1/H11/H2, inside110 P4=0; cont2484 52/96 FINAL (enfiar seed2485 H8 sel1 cen1); cont2436 25 FINAL parcial. Merito humano NAO medido nos logs = zero credito/evolucao, nao mostrar como progresso. Diversidade segue falhando: P4 zero.
- Cunha v2 lancada (check_20261221_cunha2, PREREG antes): deteccao sem limiar lat/angulo (parede+sem progresso) + PUSH suave 0.55x por 4s pos-RECENTRA, gate slotporta>=6/8 grande>=6/8 mesmas seeds, falso0. Smoke seed0: grande OK, slotporta OK err11 t19.4s recov2/2 (v1 seed0 FAIL). Gate 0-7 rodando sequencial nice10 sem parar treino principal.
- Backup: push 09:43 segue pendente aprovacao Joao (processo vivo), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.
- Cunha v2 gate FECHOU PASS slotporta 7/8 (v1 4/8) grande128 8/8 falso0, MAS confirmacao seeds ineditas 8-15 slotporta 5/8 FAIL gate>=6 (grande 8/8): NAO confirmado, nada promovido/integrado. Falhas confirm: seed9/P5 e seed14/P5 err43 cunha, seed10/P1 err81 disp0 contato0. Proximo: diagnosticar seed10 + P5. Treino principal 12 mundos Planck vivo, push 09:43 pendente aprovacao nao duplicado.

## Ciclo 2026-12-21 11:36 treino-sempre
- VM reiniciou ~11:36-03, treino MORTO (0 node). Relancado fila_waiter neste ciclo: 12 mundos node harness Planck original vivos (cont2436 34/96 + cont2484 64/96 retomando, FINAL pulado), fila cont2508/2532/2556 + cont2580 criado (seeds2580-2603) p/ continuidade, sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos: cont2436 seed2440 H9/2446 H1/2456 H6, cont2484 enfiar seed2485 H8 — merito humano NAO medido = zero credito/evolucao. Inside110 P4=0 nos dois: sem diversidade nova.
- Cunha v2 (11:26-11:41): gate slotporta 7/8 PASS, confirmacao seeds8-15 5/8 FAIL, nao confirmado/promovido.
- Backup: push GitHub segue pendente aprovacao Joao desde 09:44-03 (permissions), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 11:46 treino-sempre
- Treino Planck original vivo: 12-13 node harness (2 fluxos x6), cont2436 48/96, cont2484 77/96, fila cont2508/2532/2556/2580 pendente p/ continuidade. Sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos novos: cont2484 seed2501 H7 sel1 cen0 (alem seed2485 H8); cont2436 seed2440 H9/2446 H1/2456 H6. Merito humano NAO medido nos logs = zero credito/evolucao, nao mostrar como progresso. Inside110 P4=0 nos dois lotes: diversidade segue falhando.
- Backup: push GitHub segue pendente aprovacao Joao desde 09:44-03 (permissions list_pending confirmado), nao duplicado; stage atualizado neste ciclo. Sem progressao maior p/ avisar Joao.
- Mesa 11:42-11:50: maioria A (inicial 3/5, final 2/3) corrigir cunha v2 fusao realinhar theta<=4+fallback rotate90/push64 max2+recuo24px, gate seeds16-23 slot>=6/8 err<=22>=6/8 falso0 antes integrar; Qwen B divergente, ChatGPT C, Claude/Gemini sem voto. Diagnostico seed10/P5 em curso isolado. Backup push 09:44 pendente aprovacao Joao, nao duplicado.
- Cunha2 diag 11:42-11:55 (check_20261221_cunha2diag): causa seed10/P1+P5 = latCorr26-40px fora do vao (seed10 ponto atras dentro parede, bot preso 40s sem contato; P5 empurrao canto sul behind~0.62 sem contato/recuperacoes esgotadas), deteccao exigia caixa-parede. Fix2 (latCorr+-20 + watchdog caixa-parede OU bot parado<8px/2s + max5) gate diag 6 seeds PASS falhas2/3 (9,10 OK; 14 err41 FAIL) regressao3/3 falso0 — so diagnostico, nada promovido/integrado, gate inedito mesa segue pendente.
- Cunha2 gate confirmacao seeds16-23 11:52-11:56 (check_20261221_cunha2gate16, PREREG antes): Fix2 PASS slotporta 8/8 (gate>=6), err<=22 8/8 (err10-12), contato 8/8, grande128 8/8, falso0, morte/fallback B nao acionado; rodou Fix2 do diagnostico, nao fusao theta<=4 da votacao A. Treino principal 12 node vivo, nada promovido/integrado sem Joao.

## Ciclo 2026-12-21 11:56 treino-sempre
- Treino Planck original vivo: 9-12 node harness, cont2436 68/96, cont2484 94/96, fila cont2508/2532/2556/2580 pendente. Sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos (merito humano NAO medido = zero credito): cont2436 seed2440 H9/H16 (aimLat13push/suave2), 2446 H1, 2456 H6; cont2484 seed2485 H8, 2501 H7, 2499 H7. P4 inside110=0 nos dois: diversidade segue falhando.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03, nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 12:06 treino-sempre (retomada)
- VM reiniciou ~12:05-03, treino MORTO (0 node). Relancado fila_waiter: 12 mundos node harness Planck original vivos (cont2436 77/96 FINAL + cont2508 iniciando, fila cont2532/2556/2580 + cont2604 criado seeds2604-2627 p/ continuidade), sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos ja registrados sem merito humano medido = zero credito/evolucao; P4 inside110 segue 0: diversidade nao provada. Gate cunha2 Fix2 seeds16-23 PASS 8/8 (11:52) segue primitiva isolada, sem integracao.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03 (connector-attempt-815c4a4f, confirmado list_pending), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 12:16 treino-sempre
- Treino Planck original vivo: 12 node harness (cont2436 90/96, cont2508 21/96, cont2532 6/96 ja parciais; fila cont2556/2580/2604), sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobreviventes brutos cont2436 ja registrados (seed2440 H9/H16, 2446 H1, 2456 H6) sem merito humano medido = zero credito/evolucao; cont2508/2532 sem sobrevivente ate aqui. P4 inside110=0: diversidade nao provada.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03 (connector-attempt-815c4a4f, confirmado list_pending), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 12:06-12:23 mesa-cobranca
- VM reiniciou ~12:05, treino morto, relancado 12 mundos Planck (cont2436 77/96, cont2484 96/96, fila cont2508/2532/2556/2580/2604 novo); caiu e relancado 12:09, vivo 12 as 12:23. Sem pymunk, zumbi intacto, nada promovido/integrado.
- Mesa 12:08-12:23 respondentes 3/8: DeepSeek A, Perplexity A, Qwen C, B=0. Consenso: multi-bot isolado antes build. Sem voto ChatGPT contexto cheio/Gemini deslogado/Kimi congestionado/Grok limite/Claude limite. Video seed1069 nao anexado (declarado antigo merito 7-8).
- Execucao: harness multi-bot isolado Fix2+exclusao48px+lease3s seeds24-31 lancado sequencial nice10 heap96, gate prereg selada centro err<=22 sem corpo falso0 merito humano P1+P4+P6>=20% <=118s.
- Diversidade nao provada (P4=0), merito bruto zero credito. Backup push pendente aprovacao Joao desde 09:44-03, nao duplicado.

## Ciclo 2026-12-21 12:26 treino-sempre
- Treino Planck original vivo: 12 node harness (cont2508 50/96, cont2532 19/96 finais parseados; cont2436 fechou 96/96; fila waiter viva p/ cont2556/2580/2604), sem pymunk, zumbi intacto, nada promovido/integrado.
- Novos brutos cont2508: enfiar seed2512 H8 P2 selada err35 e aimLat13push seed2529 H8 P2 err4, sem atribuicao meritHuman = zero credito/evolucao; mesmo quarto P2, diversidade nao provada (P4=0). cont2532 sem sobrevivente ate aqui.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03 (connector-attempt-815c4a4f, confirmado list_pending 12:26), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 12:36 treino-sempre
- Treino Planck original vivo: 12 node harness (cont2508 74/96, cont2532 43/96), fila_waiter viva p/ cont2556/2580/2604, sem pymunk, zumbi intacto, nada promovido/integrado. RAM disponivel ~174MB (nao lancar mais mundos).
- Brutos cont2508 ja registrados (seed2512/2529 H8 P2) sem meritHuman = zero credito/evolucao; P4 inside segue 0, diversidade nao provada.
- Multi-bot isolado Fix2 (mesa 12:23): EP24 P1 FAIL slotErr48, EP25 P2 FAIL grandeErr31, EP26 P3 FAIL slotErr58/grandeErr136 exclViol37, EP27 P4 FAIL slotErr63/grandeErr116 — 0/4 ate aqui, gate nao atingido, nada promovido/integrado.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03 (connector-attempt-815c4a4f, confirmado list_pending 12:36), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.
- Multibot 12:23-12:40 GATE FAIL 0/8 seladas seeds24-31 (slot ok 4/8, grande 0/4, interferencia corredor/staging, lease sem timeout engajamento, merito slot zero 3 eps, falso0). Build barrada, nada promovido. Proximo: mesa decidir waypoint/pathfinding+timeout+staging fora corredor, seeds novas, sem iterar 24-31. Treino 12 mundos vivo, backup pendente aprovacao Joao 09:44 nao duplicado.

## Ciclo 2026-12-21 12:46 treino-sempre
- Treino Planck original vivo: node harness rodando (cont2508 FECHOU 96/96; cont2532 69/96), fila waiter viva p/ cont2556/2580/2604, sem pymunk, zumbi intacto, nada promovido/integrado.
- cont2508 sobreviventes brutos: seed2512/2515/2529(x2 bracos) todos H8 selada P2; sem meritHuman = zero credito/evolucao, mesmo quarto P2, diversidade nao provada (P4=0). cont2532 sem sobrevivente ate 69/96.
- Backup: push GitHub pendente aprovacao Joao desde 09:44-03 (connector-attempt-815c4a4f, confirmado list_pending 12:46), nao duplicado; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 12:56 treino-sempre
- Planck original vivo em transicao cont2532->cont2556 (8-12 node harness), fila_waiter cont2580/2604, sem pymunk, zumbi intacto, nada promovido/integrado.
- cont2532: 93/96 FINAL, H>0 0/93; cont2556: 23 FINAL, H>0 0/23 ate aqui. Sem meritHuman/diversidade = zero credito.
- Multibot2 EP40-42 FAIL, grande nao entrega. Backup GitHub pendente aprovacao Joao desde 09:44-03, nao duplicado. Sem progressao maior.

## Ciclo 2026-12-21 13:06 treino-sempre
- Treino VIVO 13 node harness Planck original (cont2556 47/96, cont2580 19/96, fila cont2604+cont2628), sem pymunk, zumbi intacto, nada promovido/integrado.
- Sobrevivente bruto unico seed2575 H8 sel1 cen1 sem meritHuman = zero credito; diversidade nao provada.
- Aprovacao do push pendente desde 09:44 saiu 13:02-03; permissions sem pendencia, push novo neste ciclo.

## Ciclo 2026-12-21 14:16 treino-sempre
- Treino VIVO 12 mundos node harness Planck original (cont2652+cont2676), 7 FINAL novos todos H0, P4 inside segue 0, fila_waiter ativo, sem pymunk, zumbi intacto, nada promovido/integrado.
- Sem meritHuman nos FINAL = zero credito; diversidade/defesa complexa nao provada. Sem progressao maior p/ avisar Joao.
- Backup: sem pendencia de aprovacao, push neste ciclo.

## Ciclo 2026-12-21 17:26 treino-sempre
- Treino VIVO 12 mundos node harness Planck original cont2844 44/96 cont2868 58/96 FINAL, fila_waiter vivo, proximos cont2892+cont2916 preparados, sem pymunk, zumbi intacto, nada promovido/integrado. RAM available ~364MB, nao adicionar mundos.
- Sobreviventes brutos cont2844: aimLat13push seed2851 H9, 2853 H8, 2861 H9 (seladas P2); cont2868 0 ate aqui. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 somado P4=0 nos dois lotes: diversidade/defesa complexa variada nao provada.
- Backup: push STATE+log pendente aprovacao Joao desde 17:27-03 (ciclo mesa-cobranca, connector-attempt-d3b18b37), nao duplicado; stage atualizado neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 17:36 treino-sempre
- Treino VIVO 12-13 node harness Planck original cont2844 62/96 cont2868 80/96 FINAL, fila_waiter vivo, proximos cont2892+cont2916 preparados, sem pymunk, zumbi intacto, nada promovido/integrado. RAM available ~568MB, nao adicionar mundos.
- Sobreviventes brutos cont2844: aimLat13push seed2851 H9, 2853 H8, 2861 H9, enfiar seed2862 H7 (novo); cont2868 0/80. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 somado P4=0 nos dois lotes: diversidade/defesa complexa variada nao provada.
- Backup: push STATE+log pendente aprovacao Joao desde 17:27-03 (ciclo mesa-cobranca, connector-attempt-d3b18b37), nao duplicado; stage atualizado neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 17:46 treino-sempre
- Treino VIVO 12-13 node harness Planck original: cont2844 89/96, cont2868 FECHOU 96/96, cont2916 6/96 rodando, cont2892 na fila; fila_waiter vivo; preparei cont2940+cont2964 p/ continuidade. Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~315MB, nao adicionar mundos.
- Sobreviventes brutos: cont2844 5/89 (aimLat13push 2851 H9/2853 H8/2861 H9, enfiar 2858 H1/2862 H7), cont2868 1/96 (missaoMoveis 2869 H1 sel0), cont2916 0/6. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 P4=0 nos tres lotes: diversidade/defesa complexa variada nao provada.
- Backup: ultimo commit landado 5ed29456dde12710e05df774647a28196edc7539 (17:40); sem pendencia de aprovacao 17:46, push STATE+log neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 17:56 treino-sempre
- Treino VIVO 12 node harness Planck original: cont2844 FECHOU 96/96, cont2892 10/96, cont2916 35/96 rodando (2 fluxos P6), fila_waiter vivo, cont2940+cont2964 na fila e preparei cont2988+cont3012 p/ continuidade. Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~179MB, nao adicionar mundos.
- Sobreviventes brutos cont2844 6/96 (aimLat13push 2851 H9/2853 H8/2861 H9, enfiar 2858 H1/2862 H7, missaoMoveis 2866 H8); cont2892 0/10, cont2916 0/35. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 soma P4=0 nos tres lotes: diversidade/defesa complexa variada nao provada.
- Modulo1 validador ponto-atras (mesa 17:44-17:52, decisao A 4/4) rodou: 14/16 corretos, falsoAlcancavel=0, gate 16/16 NAO passou (erros cen201 oraculo discorda, cen202 bloqueado indevido) - check_20261221_validador_atras/run_validator.log.
- Backup: sem pendencia de aprovacao 17:56 (ultimo landado 5ed29456 17:40), push STATE+log neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 18:16 treino-sempre
- Treino VIVO node harness Planck original: cont2916 FECHOU 96/96 (0 sobreviventes brutos, seladas15 centered3), cont2892 67/96 rodando; fila_waiter vivo, fila cont2940/2964/2988/3012 preparada. Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~1,2GB.
- Sobreviventes brutos cont2892 ate aqui 3/67 (seed2900 H7 sel1, 2907 H1 sel0, 2914 H3 sel1). Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 P4 max=0 nos dois lotes: diversidade/defesa complexa variada nao provada.
- Mesa 17:43-17:59 A varredura executada 18:12 GATE FAIL entregue10/16; modulo1 validador PASS16/16 seeds216-231. Nada promovido/integrado.
- Backup: sem pendencia de aprovacao (push 17:59 nao consta mais), ultimo landado a1ef32616bc36e94ece3f9fc4de6f12123c70421; push STATE+log neste ciclo. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 18:36 mesa-cobranca
- Treino Planck original VIVO 12 node harness cont2940+cont2964; fila cont2988+cont3012, cont3036+cont3060 criados. Sem pymunk, zumbi intacto, nada promovido/integrado.
- Mesa 18:20-18:25 A 4/4; contatoP4 18:34 GATE FAIL+KILL entregue8/16, P4 1/3, contato util14/16, falso0. Proxima mesa ~18:40 circula contatoP4.
- Backup push pendente aprovacao Joao desde 18:23-03, nao duplicado. Sem progressao maior.

## Ciclo 2026-12-21 18:56 treino-sempre (checagem 19:01-03)
- Treino VIVO 12 node harness Planck original cont2940 81/96 + cont2964 77/96 FINAL, fila_waiter vivo, fila cont2988/3012/3036/3060 preparada e cont3132+cont3156 criados neste ciclo (seeds3100-3123 puladas, ja usadas cont3100). Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~650MB, nao adicionar mundos.
- Sobreviventes brutos novos: cont2940 seed2953 H9 sel1, cont2964 seed2984 H4 sel1. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside110 soma P4=0 nos dois lotes: diversidade/defesa complexa variada nao provada.
- Mesa 18:39-18:51 D (anti-trava P4 + angular P1, seeds400-415) em execucao isolada: moduloD smoke1000 P1 grande ENTREGUE meritHuman, smoke1003 P4 fallback FAIL sem contato util; gate ainda nao rodou/fechou, nada promovido/integrado.
- CORRECAO Joao 19:00: rejeitou video varreduraA seed124/P5 por fisica bugada (movel voando ao encostar); sempre fisica original inclusive bot programado/video, checklist inclui movel nao voar, teste isolado com posicao controlada/snapshot nao se vende como partida/fisica original sem auditoria contra index.html literal + JSON2018. Auditoria fisica em andamento por agente paralelo (check_20261221_fisica_original_audit).
- Backup: sem aprovacao pendente 19:01; push STATE+log neste ciclo se conector responder sem travar. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 19:11 mesa-cobranca
- Treino VIVO 12 node harness Planck original cont3012 15/96 FINAL + cauda cont2964; fila cont3036/3060/3132/3156. Sem pymunk, zumbi intacto, nada promovido/integrado.
- moduloD 19:09 GATE FAIL entregue11/16 (P1 3/3, P4 so posicao facil, P2/P6 2/5 regressao, mortes5/16, merito11/11 falso0). Mesa nova lancada 19:11 teto12min (A anti-regressao P2/P6, B P4 dificil, C pausar ate auditoria fisica literal, D ideia), print seed124 declarado rejeitado por Joao 19:00, auditoria redo_literal rodando.
- Backup: push pendente aprovacao Joao desde 19:04-03, nao duplicado/cobrado; stage atualizado. Sem progressao maior.
- Mesa 19:12-19:23 C 3/4 (DeepSeek A divergente; Qwen/Claude/Kimi/Grok sem voto): pausar modulos ate auditoria literal PASS, depois seeds500-515 gate entregue>=12/16 P1 3/3 P2/P6>=4/5 cada mortes<=2 explosao0 voando0. Auditoria redo_literal rodando, treino vivo, backup pendente 19:04 nao duplicado.

## Ciclo 2026-12-21 19:26 mesa-cobranca
- Treino VIVO 12 node harness Planck original cont2988 33/96 + cont3012 45/96 FINAL; fila_waiter vivo, fila cont3036/3060/3132/3156 armada. Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~439MB, nao adicionar mundos.
- Mesa 19:12-19:23 C 3/4 ja registrada: modulos pausados ate auditoria literal PASS; auditoria redo_literal record2 ainda rodando (sem resultado novo), nenhum modulo novo lancado neste ciclo conforme consenso.
- Backup: push pendente aprovacao Joao desde 19:04-03 (connector-attempt-c47644db), nao duplicado/cobrado conforme ordem 18:21; stage atualizado. Sem progressao maior.

## Fechamento ciclo 18:56 em 2026-12-21 20:14-03 (pos-restart)
- Restart VM ~20:12 matou treino; RELANCADO 12 node harness Planck cont3036+cont3060, fila cont3132+cont3156, literal_v2 relancado por ciclo paralelo. Sem pymunk, nada promovido/integrado.
- Desde a checagem 19:01: moduloD GATE FAIL 11/16, auditoria fisica literal centradas0 GATE FAIL (varreduraA aposentado como prova), mesa empate 2-2 v2 segue sem alteracao.
- Backup push do ciclo nao landou (head f616ddfc215d9d99fbfab90c5a17c2af5007cbb7), sem pendencia na checagem, nao repetido neste fechamento p/ nao travar/cobrar aprovacao; stage atualizado. Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 20:06 treino-sempre (checagem 20:15-03)
- Restart VM ~20:12 derrubou tudo; relancamento anterior morreu de novo: as 20:15 so literal_v2 vivo, treino principal parado (logs cont3036/3060 truncados sem FINAL). RELANCADO neste ciclo: 12 node harness Planck original cont3036+cont3060, fila cont3132+cont3156 encadeada (fila_retomada_2016.log). Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~622MB, nao adicionar mundos.
- literal_v2 (controlador literal, seeds500-515, mesa empate2-2): primeiras 3 seeds entregue=nao (500 P1, 503 P2, 508 P6), expl 8/4/6 e voando 30/48/9 - gate explosao0/voando0 ja furado nas 3; lote segue p/ fechar diagnostico, nada promovido. Sem meritHuman/selo centrado = zero credito.
- Backup: stage atualizado; push so se sem pendencia de aprovacao (ordem 18:21, nao cobrar Joao). Sem progressao maior p/ avisar Joao.

## Ciclo 2026-12-21 20:26 treino-sempre
- Treino principal tinha caido de novo (so literal_v2 vivo 20:26); RELANCADO setsid 12 node harness Planck original cont3036 (53/96 FINAL) + cont3060 (53/96), fila cont3132 (29/96) + cont3156 (0/96) encadeada fila_retomada_2026.sh. Sem pymunk, zumbi intacto, nada promovido/integrado. RAMdisp ~933MB.
- Sobreviventes brutos: cont3036 seed3058 H6 sel1, seed3054 H3 sel0; cont3060 0/53; cont3132 seed3134 H9 sel2. Sem meritHuman nos FINAL = zero credito/merito, nao e evolucao. Inside P4=0 segue: diversidade nao provada.
- literal_v2 seeds500/503 entregue nao expl8/4 voando30/48, seed508 rodando; gate explosao0/voando0 ja furado, lote segue diagnostico, nada promovido.
- Backup: stage atualizado; push so se sem pendencia de aprovacao (ordem 18:21, nao cobrar Joao). Sem progressao maior p/ avisar Joao.
