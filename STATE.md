# STATE — Braains.io (atualizado 2026-12-20 17:46 -03)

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
