# CONTINUAR AQUI — Braains.io (handoff 2026-12-17)

Para o próximo agente Muse: Joao trocou de agente por limite de tokens (90% semanal, reset 19/12 03:21 -03). Este repo é a memória/continuidade do projeto. **Não retreine do zero, não descarte o já treinado, não invente resultado.**

## Leia nesta ordem
1. Este arquivo.
2. `STATE.md` inteiro (histórico append-only v7→v38 + handoff no fim). Raw: https://raw.githubusercontent.com/v3rm3c1d4/braains-backup/main/STATE.md
3. Relatórios na raiz: `V34_REUNIAO_2CAMADAS_ARCO_2026-12-17.txt`, `V35_ENTUPIR_DIAGONAL_SEGURAR_2026-12-17.txt`, `V36_RETA_UNICA_2026-12-17.txt`, `V37_TREINA_TRABALHADORES_2026-12-17.txt`, `V38_CURRICULO_ETAPAS_2026-12-17.txt` (e os anteriores V16–V32 conforme precisar).
4. Código da versão atual: `IA_EVOLUCOES/v38_curriculo_2026-12-17/` (v38_curriculo.js, v38_treino.js, v38_gate.js, resultados/gate JSON, SHA256.txt). Base dela: `IA_EVOLUCOES/v36_reta_unica_2026-12-17/`.

## Estado atual (fiel, sem inventar)
- **v38 currículo por etapas** (base v36 reta única, física intacta, 2 mundos, falso sucesso 0):
  - Etapa 1 (1 bot, caixa pequena): gate 25 seeds inéditas **24/25 vs base 18/25 — APROVADA no gate**.
  - Etapa 2 (1 bot, 4 caixas): slots **11/64 vs 10**, linha completa 0/16 — **gate NÃO atingido**.
  - Etapa 3 (equipe + caixa grande): selou **8/16 = base**, slots 7/64 vs 3.
  - **PARADO aguardando aprovação de Joao na etapa 1** (vídeo `video_curriculo_v38.mp4`). Não insistir na etapa 2 sem ele aprovar.
- **v37 treinar trabalhadores**: não generalizou (slots 1/64 = 1/64, selo 10/16 = 10/16). Não promover.
- **v36 reta única**: qualquer caixa em qualquer posição da reta, todos ajudando. Selou 10/16, slots 6/64 vs 7/64 do quadrado v34, linha 0.
- **v35 entupir diagonal + segurar**: selou 10/16 = v34, cobertura atrás 58,8% vs 44,7%, slots 1/64 vs 8/64, camadas completas 0.
- Gargalo conhecido: extração dos bolsos SW/NW e atribuição cruzada desfazendo progresso; linha completa continua 0 em todas as versões recentes.

## Bloqueado (não fazer sem Joao + consenso ChatGPT)
- gen12, confirmação de 100 seeds, promoção de versão, integração na build principal.
- Treinar/promover sem **visual aprovado antes** por Joao. Parar o treino antes de mandar build para ele aprovar.
- Alterar física/timestep para ganhar velocidade. Inventar física/valores/geometria: **só originais clássicos e o JSON de 2018 mandam** (mapa Two Houses, objetos nos tamanhos reais, ex. debris 128×56).

## Regras de Joao (permanentes)
- **Nunca 1 mundo só**: máximo de capacidade, vários mundos/workers em paralelo acelerado, sem alterar física/timestep. (Máximo útil medido nesta VM: 2 mundos; 8 mundos perde por contenção de CPU — medir de novo se a máquina mudar.)
- Qualquer caixa serve em qualquer lugar; **todos os bots ajudando**; sem cargos fixos, sem ID-slot, sem caixa numerada com lugar respectivo.
- Caixa grande é competência de **todos** os bots, não de um especialista.
- Sucesso de barricada = caixa no **centro do vão da porta (≤22px)** + selo topológico. Encostar no quadro não conta.
- Visual de treino sempre pronto **antes** de treinar, bonito, em retrato no celular (salinha), vários mundos ao mesmo tempo. Joao julga vendo/jogando, não pelo relatório.
- Comparar sempre % de sucesso atual vs anterior, em linguagem simples ("24 de 25 tentativas"). Ele se diz leigo em treino/IA: direto, sem jargão.
- Respostas técnicas, críticas, realistas, **diretas e curtas**, em português. Não concordar só para agradar; se a ideia for ruim, dizer em uma frase e dar alternativa. Não inventar informação/resultado/teste.
- Joao **só tem celular** (Android A54), sem PC: entregável tem que funcionar por toque no chat, sem download, sem teclado/WASD, sem ele mexer em arquivo. Jogo: celular deitado, dois joysticks (mover/mirar sensível).
- Ele quer trabalho contínuo sem ficar parado; se uma frente travar, seguir outra e avisar. Detesta aprovar permissão uma a uma: agrupar no máximo possível.
- Divergências dele vs original ficam registradas à parte, sem reescrever a regra histórica (sem dash/stamina expostos, taco sem colisão com parede, física leve empurrando móveis, taco tamanho único, NPCs incentivados a comprar taco).

## ChatGPT (consenso obrigatório)
- Chat atual: **backup 8 (4)** https://chatgpt.com/c/6b237bd5-2f08-83e9-99e1-5055bab2940b
- Um só chat backup por número; não abrir duplicado. Continuidade pelo GitHub/STATE.md raw — **nunca enviar TXT direto** ao ChatGPT. Consultar o ChatGPT a cada mensagem do Joao e executar o que for decidido em consenso; Joao é a autoridade final.
- Para Joao vão só visual + resumo curto; relatório/arquivo vai para o backup/GitHub, não para ele no chat.

## Onde está cada coisa neste repo
- `STATE.md` — estado/histórico. `INDEX.md`, `STATUS_ATUAL.md`, `DECISIONS.md`, `LOG.md`, `TASKS/` — organização anterior.
- Relatórios `V16...` até `V38...` na raiz.
- `IA_EVOLUCOES/v16...` até `v38...` — código/bench/resultados/hashes de cada versão (v33 só código, sem relatório encontrado; ver README_V33.txt dentro da pasta).
- `IA_EVOLUCOES/binarios_b64/` — vídeos v29–v38 em base64 (`.mp4.b64.txt`) + `MANIFESTO_VIDEOS_SHA256.txt`. Restaurar: `base64 -d video_curriculo_v38.mp4.b64.txt > video_curriculo_v38.mp4` e conferir o sha256 do manifesto. Motivo: o push snapshot do GitHub só aceita UTF-8, binário direto não sobe.
- `IA_EVOLUCOES/arquivos/` — acervo antigo grande (inclui .bin.gz de ~31M/33M já publicados antes como base64). **Não foram re-publicados no lote de 2026-12-17**; os manifestos/hashes antigos (`IA_EVOLUCOES/MANIFESTO*.json`, `MANIFESTO.sha256`) seguem no repo.
- `BUILDS/`, `EVIDENCE/`, `dashboard/`, `index.html`, `secoes/` — builds/site/partes do backup completo das conversas.
- Spaces (app Muse): `braains-treino-ia` (visual de treino), `braains-two-houses` (jogável), `braains-two-houses-npc`.

## O que NÃO subiu neste lote (honesto)
- Binários grandes antigos (.bin.gz 31M/33M) e o acervo local completo (~588M na máquina anterior): não re-subidos; o que vale para continuar (código v29–v38, relatórios, STATE, vídeos v29–v38 em b64) está neste repo.
- Vídeos anteriores a v29 e prints soltos: só os que já estavam no repo/manifestos antigos.
- Nada de encomenda/assunto pessoal: este repo é só o projeto.

## Como retomar (sem retreinar à toa)
1. Confirmar com Joao a aprovação da **etapa 1 da v38** mostrando o vídeo/visual (ele estava parado nisso).
2. Só depois, em consenso com o ChatGPT backup 8 (4), decidir a próxima frente (etapa 2 refeita, gargalo dos bolsos SW/NW, ou outra) — com visual pronto antes de qualquer treino novo.
3. Reusar código/checkpoints de `IA_EVOLUCOES/v38...` e anteriores; A/B pareado em seeds inéditas, falso sucesso 0, sempre comparando com a versão anterior.
4. Atualizar `STATE.md` em append e publicar no GitHub a cada bloco fechado, mantendo este arquivo atualizado.

## Prompt pronto para Joao colar no outro agente
```
Continua meu projeto Braains.io. Lê primeiro https://raw.githubusercontent.com/v3rm3c1d4/braains-backup/main/CONTINUAR_AQUI.md e depois o STATE.md do mesmo repo (https://github.com/v3rm3c1d4/braains-backup). Estado: v38 etapa1 aprovada no gate 24/25, parado aguardando minha aprovação no vídeo; etapa2 não atingiu o gate. Não retreina do zero, não descarta o treinado, não altera física (só JSON 2018/original), nunca 1 mundo só, qualquer caixa qualquer lugar com todos os bots ajudando, visual aprovado antes de treinar/promover, gen12/promoção/integração bloqueadas. Responde direto e curto em português, eu só tenho celular. Consenso com o ChatGPT backup 8 (4) a cada mensagem minha. Primeiro me mostra o visual/vídeo da etapa1 da v38 pra eu aprovar, sem treinar nada antes.
```
