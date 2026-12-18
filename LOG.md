# LOG (append-only, mais recente no topo)
## 2026-12-16 05:13 -03
- Validacao Etapa10A 500 ineditos nivel4: 91.80% vs Etapa6 84.80%. Backup5 cheio; proximo backup6.
- Ordem backup6: implantar BRAAINS CONTROL CENTER neste repo (STATE/LOG/DECISIONS/TASKS/EVIDENCE/BUILDS/dashboard/Pages), sem apagar historico (secoes/21 partes intactas).
## 2026-12-16 05:09
- Resp32 backup5: validar 10A 500 ineditos sem ajustes. Backup5 contexto cheio apos resposta.
## 2026-12-16 05:07
- Joao: basear treino no canal Universo Programado. ChatGPT aprovou GA neural com ajustes (MLP32-16, pop256, fitness decomposta, v2 baseline).
## 2026-12-16 05:06
- Resp31: Etapa10A autorizada. Resultado dev100: 89 vs 84%.
## 2026-12-16 05:03-05:06
- Etapa8: Etapa7 sem vantagem; Etapa6 referencia. Resp30 Etapa9 auditoria 83 falhas: posicionamento inicial.
## 2026-12-16 04:35-05:00
- Backup5 Resp25-29: Etapa6 planejador A*, validacao Resp26, Etapa7 rejeitada nivel3.
## 2026-12-16 03:29-04:35
- Joao antecipou Etapa5 treino caixa; lab evolutivo; nivel1/2 100%, nivel3 ~94.6%; Frente B overfit rejeitada; zumbis 62.5%.
## 2026-12-16 01:43
- Joao validou build celular. 01:54 inteligencia; Etapa3 deterministica; correcoes Resp21 anti-vibracao/barricada topologica.
## 2026-12-16 00:13-01:18
- Arquivo-mestre v1.1/v1.2; Etapas0-1.8; JSON2018 validado; Etapa2A mapa bate perfeitamente; 2B jogavel.

## 2026-12-16 14:33 -03 (correcao definitiva)
- Joao/ChatGPT: treino SOMENTE JSON2018 mapa/quartos/objetos reais; inventados em quarentena (v7_arena/v7_curriculo/v8/seq_eval), preservados nao apagados.
- Auditoria aprovada: mapa35x57 tile64 walls315 trees44 debris53, JSON SHA 24f13d69..., inventario completo neural/v10_auditoria_real/auditoria_2026-12-16T17-33-47-679Z.json SHA 463123f5...
- v6 testado A54 rodou sem travar mas so jogava caixa lugar aberto; v7 barricada/equipe/ajuda; detector gargalo; quartos reais v9 50 vs 28,5 anterior (200 pareado), 2 quartos 100% 2 quartos 0%.
- Chat atual backup 7. GitHub sempre atualizado e enviado, principalmente backup novo. Visual treino sempre preparado antes Joao pedir.

## 2026-12-16 14:55 -03
- v11 motor empurrao: 100% (200/200 + 500/500) vs v9 50% quartos reais; diagnostico loop nav/push/stand/rota. Sem integracao; aguardando decisao backup7 p/ camadas/coop reais.

## 2026-12-16 19:00 -03 backup8
- Joao aprovou build principal, recomecar treino nela ao vivo sem descartar treinado; cenarios reais; consultar ChatGPT sempre.
- ChatGPT backup8: lab/Space arquivados, build principal unica autoridade.
- Inventario 927 arquivos, 9 baselines importados copia identica, hashes em neural/build_principal_retomada/inventario_retomada_2026-12-16.json SHA 18bca842...

## 2026-12-16 22:00 -03 fila unica recuperacao evolutiva
- Etapas 0-2 executadas sem treino novo: inventario gen000-gen010 taco + gen000-gen002 noturno, hashes campeoes, unicos/duplicatas, operadores, lacunas (sem fitness individual/log selecao).
- 100 vs 100 evidenciado; backup local 1180/1180 OK, remoto incompleto, restauracao remota pendente.
- RECUPERACAO_EVOLUTIVA_STATUS_2026-12-16.txt gerado em relatorios/ e repo_backup/.

## 2026-12-16 22:02 -03 Etapa1 local
- treino_taco_fisico incluido IA_EVOLUCOES append-only: +17 arquivos, total 1197, sha256sum -c OK. MANIFESTO.json 60aeae4b..., MANIFESTO.sha256 27d48433...

## 2026-12-17 19:36 -03 backup v42/v43/v44
- Joao: sempre backup no GitHub se possivel; relatorio+prints sempre pro ChatGPT (backup150 lotou,
  autorizado novo chat com resumo automatico); obedecer estrategia do Chat; nunca parar; pesquisar
  IAs no GitHub; Muse+Chat comandam, Joao autoridade final.
- v44 g0 3/125, g1 6/125, g2 1/125, g3 treinando (braains-v44.service), 2.375 eps avaliados, 2 mundos
  518,4 eps/min max medido, so 50 humanas Teach 2-51, fisica dt1/60, falso 0, nada promovido.
- Lote: STATE/LOG/DECISIONS/CURRENT + relatorios v42/v43/v44 + IA_EVOLUCOES v42/v43/v44 + manifesto
  snapshot v43. Lacunas: checkpoints individuais v44/snapshot integral so hashes; JSONL Teach no Space.

## 2026-12-17 19:56 -03 checagem v44 (cron 10min)
- Servico braains-v44.service active desde 19:06 -03, 2 mundos (maximo medido, bench 518,4 eps/min), sem duplicar.
- Geracao 3 concluida 19:53 -03: combo dev 4/125 [0,3,1,0,0] (g0 3/125, g1 6/125, g2 1/125; referencia combo_v43 43/125 [0,21,1,21,0]). Episodios avaliados v44: 3.125. Avaliacao g3: 211,4 eps/min (carga paralela na VM).
- Melhores g3/sala: sala0 0/25 (166px), sala1 g3_sala1_ind5 3/25 (185px), sala2 0/25 (85px), sala3 g3_sala3_ind3 1/25 (79px), sala4 0/25 (272px).
- combo_g3.json sha256 48ef6bc2fec327566b95be38435ea6e44978ac62c53525998dc0888bd5a7d94c; geracoes.jsonl sha256 983b15db15e920a94fd54b1dccdd34575f218e857d7ea4c5ec8864ddf187ad93.
- Geracao 4 treinando (30 individuos, init nova, so 50 demos Teach IDs 2-51). Nada promovido/integrado. Relatorio+print g3 ao backup 150 (1) em envio nesta checagem; lote GitHub com este registro pendente de publicacao/verificacao remota.
- Relatorio+print g3 enviados ao backup 150 (1) e resposta recebida 19:59 -03: plano A-E mantido; nao interromper g4, congelar ao fim e NAO iniciar g5 especialista; proxima prioridade B0 generalista 5 salas (max 112 candidatos, init nova, H64, 125 epochs, LR 0,003, moveScale 0,65, lotes 16/32/64/112, corte sem contato util e <10% melhora minCentro, falso sucesso>0 rejeita); fila unica, 2 mundos, sem g5 paralelo ao B0; relatorio pos-g4 com minCentro mediano/medio, distancia da caixa, contatos uteis, comparacao pareada g3xg4 e hashes; B0 reportar por lote de 16.

## 2026-12-17 noite -03 mesa agentes v4 lote backup
- Mesa 3 agentes internos + ChatGPT backup 150 (1) + Gemini + DeepSeek; consenso v4 na ata
  IA_EVOLUCOES/mesa_agentes_v4_2026-12-17/. B0 combo dev 14/125, g3 4/125, A1 pronto pos-B0.
- Lote: ata + A1 HANDOFF + STATE/LOG/DECISIONS/TASKS atualizados, commit unico verificado remoto.

## 2026-12-18 A1 lote32
Combo A1 dev33/125 [0,20,6,7,0] inedita34/125 [0,22,8,4,0] falso0 vs B0 31/32 vs v43 43/32. Salas0/4 zeradas, gate reprovado, nada promovido. Ata/print em IA_EVOLUCOES/mesa_a1_lote32_2026-12-17/.
