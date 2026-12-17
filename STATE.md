# BRAAINS CONTROL CENTER — STATE
Atualizado: 2026-12-16T14:33-03:00 · Repo: v3rm3c1d4/braains-backup · Chat atual: backup 7

## Como usar (novo chat ChatGPT)
1. Ler este STATE.md (raw). 2. Ler TASKS/CURRENT.md. 3. Se precisar de detalhe, abrir INDEX.md -> secoes/parte_XX.txt (backup completo 5.031.158 caracteres, 21 partes) ou EVIDENCE/manifest.json.
Regra: resumo nao substitui backup completo; nao inventar dado; Joao decisao final; ChatGPT decide etapa; Muse executa e relata com hash.

## Objetivo
Reconstruir com fidelidade historica a build classica Two Houses do Braains.io (~2016-2018) e desenvolver IA avancada (humanos cooperativos que barricam, zumbis inteligentes). Uso pessoal/local, orcamento zero, entregas jogaveis no celular (Joao so tem celular): jogo paisagem 2 joysticks mover/mirar, sala de treino retrato.

## Regras duras do Joao
- So arquivos originais do classico; nao reconstruir mapa nem inventar dados/fisica/valores. JSON 2018 manda; divergencia so onde experiencia classica dele manda, registrada.
- Proibido: Braains novo m0dE (modd.io/g/braainsio), APK, clones; old-braains so pista. Nao executar JS historico, nao conectar servidores antigos, nao publicar/redistribuir assets (licenca nao resolvida).
- Nunca apagar checkpoints/pesos/logs/seeds/metricas; nunca resetar treino sem autorizacao; backups versionados SHA-256; seeds/config/versao registrados.
- Taco: centro-frente, tamanho fixo, nao bate/gira, fisica leve empurra moveis/unidades, SEM colisao com parede/arvore, pode clipar movel rapido. Sem dash/stamina expostos (JSON tem, divergencia registrada). Mira muito sensivel. NPC compra taco. Barricada so vale fechando topologicamente (parcial != protegido). Zumbi nao para vibrando.
- Economia experimento: 2500 pts rotulado (original 100); nao mudar preco/efeito/fisica item.
- Ciclo Muse<->ChatGPT 30min, chats backup 1,2,3..., nunca ocioso: se travar, outra abordagem. Backup completo sempre acessivel ao ChatGPT sem lotar contexto: GitHub Raw confirmado legivel no backup 5 (chat temporario nao le links).

## Fontes originais validadas
- JSON jul/2018 Two Houses 35x57: web.archive.org/web/20180712204516id_/http://www.iogamemaker.com/api/game-client/5a7fd59b1014dc000eeec3dd ; 170346 B SHA-256 24f13d695d67d2d30904fd7b778032ae15eafd17f63d673e753bc9946d5e362e. Mapa 35x57 tile64, prep118s surto110s sick23s gameover26s outbreakRatio0.2. Camadas floor1988 floor2 vazia walls315 trees44 debris53.
- Cliente dez/2016 provavel: github.com/braainsio/braainsio.github.io game.js 261376B, Isogenic 1.6.0, net.io/WebSocket, Box2D. Sem licenca, uso privado.
- 28 sprites PNG das URLs S3 do JSON (man, zombie, king, shop, bat etc).
- map.js two_houses-0.16 jan/2017 61x57: 404 Wayback, nao recuperado, nao bloqueia.
- Criador: m0dE/Jaeyun Noh.

## JSON 2018 valores-chave
Unidades: Human Speed140, Zombie145, King155, Sick10. Corpos 40x40 dens3 fric/rest0.01 damp5/1. Itens: pill200(+75 Immunity) stick500 crowbar400 bat1000 katana1400 potato2000 shotgun2000/d50 glock1000/d15 AK1000/d20 minigun10000 drumstick500 coin10000. Loja: Shotgun,coin,Potato,Bat,Pill,Stick. Infecao toque instantanea sem HP: infector +300+0.3*pts vitima, vitima 30%. Tiro reduz Speed. Humano +zombieCount^2/humanCount pts/s; zumbi -1%/s. Reset +500. Lacunas: semantica engine, solidez gid, bodyType debris, netcode/IA, licenca.

## Estado atual (2026-12-16 05:13)
- Build principal braains-two-houses validada Joao ("ta funcionando bem. gostei" 01:43): mapa original, 2 joysticks, ciclo118/110, NPC papeis construtor/guarda/suporte, zumbis anti-vibracao/cerco, debug IA. Limite: sela 2-3/4 comodos, nao 4/4 sempre.
- Caixa lab Etapa5: nivel1 100%, nivel2 100%, nivel3 94.6% validacao inedita 1002 eps (meta >=99% NAO atingida). Controlador v2 campeao; v3/overfits rejeitados.
- Etapa6 planejador A* caixa + v2: nivel3 95.20% (1000 ineditos) vs v2 94.30%; nivel4 mapa real 80.67% (300) vs v2 46.33%.
- Etapa7 recuperacao jogador: rejeitada nivel3, sem vantagem nivel4 (Etapa8: 83.00 vs 82.80, 500 ineditos). Etapa6 referencia.
- Etapa9 auditoria 83 falhas nivel4: causa posicionamento inicial (align nao assume empurrao), nao geometria.
- Etapa10A A* posicionamento inicial nivel4: dev100 89 vs 84%; VALIDACAO 500 ineditos 91.80% vs Etapa6 84.80% (+7pp, recuperacao53 regressao18 persistente23; sem fallback 284/288=98.6%).
- Zumbis lab mapa real: interceptacao 48.7->62.5%, travado 8.57->1.25s/ep (80 seeds ineditas).
- Neural estilo Universo Programado (pedido Joao, aprovado ChatGPT com ajustes): MLP27-32-16-4 sensores relativos sem coord absolutas, GA pop piloto256/100 gens, fitness decomposta entrega dominante, v2 baseline. Piloto 64x30 preservado (dev 5%, so piloto). Linha experimental isolada, nao substitui v2.
- Backup completo: GitHub v3rm3c1d4/braains-backup INDEX+STATUS+secoes/21 partes; Drive BRAAINS_IO_BACKUP_COMPLETO.txt id 1pRKEZ_OpoSGWUeC0x8LzxRVoSc6cytZB (ChatGPT nao le Drive).

## Proxima acao
Ver TASKS/CURRENT.md. Aguardando decisao ChatGPT backup6 sobre promocao 10A / proxima etapa; neural GA piloto256 rodando linha isolada.

## Atualizacao v7 2026-12-16 tarde
- v6 A54 rodou sem travar, mas caixa lugar aberto nao selava porta. Regra: arrastar ja sabe; treino fechar porta de verdade, caixa lugar aleatorio nao conta.
- SOMENTE cenarios/quartos/objetos reais Two Houses JSON2018, nada inventado/pequeno. Moveis soltos dentro quarto colados parede -> centro -> detector gargalo parede-nada-parede -> alinhar -> fechar forca cai perto objetivo. Sem parede fixa dentro quarto, sem objeto fixo impedindo.
- Auditoria definitiva APROVADA 14:33: inventario neural/v10_auditoria_real/ SHA auditoria 463123f5..., JSON 24f13d69... Inventados quarentena preservados.
- Quartos reais v9: 50 vs 28,5 anterior 200 pareado; portas (8,21)/(23,14) 100%, (29,42)/(14,14) 0%. Camadas/cooperacao fracas. Nada integrado principal.
- GitHub sempre atualizado/enviado ChatGPT, principalmente backup novo. Visual sempre preparado.

## Atualizacao v11 2026-12-16 14:55
- Motor de empurrao isolado (autorizado ChatGPT backup7 14:42) sobre v9 quartos reais: v11 100% (200/200 pareado, 500/500 ineditas) vs v9 50%; 4 portas reais 50/50 (antes 100/100/0/0). So controle; cenario/fisica/criterio verbatim; principal/v6/v7/v8/v9 intactos; sem integracao.
- Ressalva: variacao so spawn+quarto, movel real 56x56/58x58; camadas/cooperacao/ajuda/movel grande NAO provados. Proxima decisao ChatGPT backup7.
- Arquivos: neural/v11_motor_empurrao/ (v11_motor.js a9156541..., visual_v11_ao_vivo.html), relatorios/BRAAINS_IO_RELATORIO_V11_MOTOR_EMPURRAO_2026-12-16.txt 287306 B 29143406...
- ChatGPT backup7 14:54 aprovou v11 baseline motor; autorizou só Etapa 12A móveis grandes reais (128x56 quarto 8,21 primeiro). Backup7 contexto cheio: próximo chat = backup 8 declarado por limite.

## Atualizacao backup8 2026-12-16 19:00
- Chat atual: backup 8. Decisao ChatGPT: UMA BUILD. Treino/validacao SOMENTE build principal braains-two-houses (mapa/objetos/fisica/raios dela). Laboratorio e Space braains-treino-ia ARQUIVADOS historico, resultados lab nao sao validacao jogo real. Cenarios reais JSON2018 somente.
- Joao 18:59 APROVOU build principal e mandou recomecar treinamentos nela, acompanhar ao vivo, SEM descartar ja treinado. Regra: sempre consultar ChatGPT a cada mensagem Joao e executar decisao dele. Caixa so conta centro do vao. Parar treino antes mandar build aprovacao.
- Inventario retomada: 927 arquivos checkpoints/controladores (v2 565, neural GA 209, zumbis 77, v6 dagger_real 14, coop2 16, dagger 4, geodesico 3, v7/v9 3, v8 26, v11 4, v12 6). Baselines importados por copia identica sem sobrescrever: neural/build_principal_retomada/importados/ (9 arquivos, hashes conferidos). Inventario SHA 18bca842...
- Historico rotulado (lab, nao build principal): v11 100 vs 50 v9; v12 movel grande 100 vs 0 v11; v6 93.5-94.5. Build principal teste construtor: 50 vs 41.7 anterior, amostra pequena.
- Proximo: verificacao 10 episodios ao vivo build principal portas reais (8,21)(23,14)(29,42)(14,14), criterio selo topologico + centro vao <=22px; depois 200 pareado.

## Atualizacao 2026-12-16 22:00 -03 fila unica (ChatGPT backup 8 (1))
- Joao: desorganizado, sem evolucao; ChatGPT assumiu organizacao, FILA UNICA etapas 0-8, sem frentes paralelas.
- Treino oficial PAUSADO (ordem Joao 21:44); gen2 noturno e gen11 taco BLOQUEADAS ate auditoria+autorizacao expressa.
- Noturno gen000-gen002 CONTAMINADO sem taco fisico; campeao identico anterior; validacao 100 vs 100 todos niveis, centro 13.05=13.05px.
- Taco fisico gen000-gen010 CANDIDATO INCOMPLETO: campeao mudou/repetiu, sem validacao inedita (parou gen10/12).
- IA_EVOLUCOES local 1180 arquivos hashes OK; GitHub commit 1ceb5c5 so README+MANIFESTO.sha256; artefatos/MANIFESTO.json nao remotos; taco fora do manifesto local.
- Relatorio: RECUPERACAO_EVOLUTIVA_STATUS_2026-12-16.txt (relatorios/ e repo_backup/).
- Proxima tarefa: fechar Etapa1 backup remoto restauravel (incluir taco), publicar STATE/LOG/CURRENT+relatorio, enviar raw ChatGPT.
- Etapa1 local 22:02: treino_taco_fisico incluido append-only no IA_EVOLUCOES (17 arq; total 1197, hashes 1197/1197 OK; manifesto 2131 preservado). Publicacao git pendente credencial (ver LOG).

## Atualizacao 2026-12-16 22:51 -03 gen11/fitness/v16 (ChatGPT backup 8 (2))
- Backup remoto restauravel CONFIRMADO 22:21: head 345fbd28, 1205/1205 arquivos, MANIFESTO.json 60aeae4b, gen010 e3fdff3b, restore remoto amostra OK (binarios via binarios_b64/).
- Gen11 rodou e foi CONGELADA candidate_diagnostic (ordem ChatGPT): sem promocao/descarte/sobrescrita. Gen12+ BLOQUEADA, L4-L10 so plano, integracao Two Houses proibida.
- Fitness corrigida v15/v16: FALHA=0 pontos; so selado+centro vao<=22px pontua. Teste mecanica isolado anterior (base 62 vs gen010 69/100) NAO prova evolucao (pontuacao premiava falha).
- Auditoria evolutiva: genetica funciona, fitness saturada, gene finalScale morto, campeao protegido por empate. Relatorio em IA_EVOLUCOES/auditoria_evolutiva_2026-12-16/.
- V16 correcoes isoladas sem gen nova (relatorio V16_MOVEL_GRANDE_PORTA1414_2026-12-16.txt, IA_EVOLUCOES/v16_2026-12-16/):
  - Movel grande 128x56 id149: 99/100 base e gen10 (meta95 OK) vs v15 0/25. IC95[94,6-99,8], falso sucesso 0.
  - Porta 14,14: gen10 93/100 IC95[86,3-96,6], base 70/100, vs v15 0/25. Meta95 NAO atingida.
  - Regressao 100 pareada: gen10 v16 95 vs v15 69; base 65 vs 62 (regressao base porta 29,42: 11 vs 25).
  - 900 eps: falso sucesso 0, falha com pontos 0. Lab AABB dt1/60, nao Box2D.
  - Visual demo v16_demo_visual.html preparado (replay real), NAO treinar; aprovacao Joao pendente.
- Proximo: apresentar Joao/ChatGPT, correcao isolada 14,14 base + 29,42 base, revalidar 100/objeto. Sem treino/gen12 sem autorizacao expressa.

## Atualizacao 2026-12-16 23:05 -03 v17 porta 14,14 (ChatGPT backup 8 (2))
- V17 copia experimental v16, SEM gen nova/treino (relatorio V17_PORTA1414_2026-12-16.txt, IA_EVOLUCOES/v17_2026-12-16/, motor ffc263d8...):
  - Causas 7 falhas gen10 v16: 5 agente preso spawn leste (side/recovery nao valia fora/stage99, batContact 0); 2 canto por sinal correcao lateral invertido no empurrao do plano.
  - Correcoes: side/recovery movel pequeno longe porta (>560px, gate w/h<=80 exclui grande); sinal correcao corrigido. Sem geometria inventada.
  - Porta 14,14 seeds INEDITAS 440400000+i: gen10 98/100 IC95[93,0-99,4] vs v16 96/100; base 99/100 vs v16 63/100. META 95 ATINGIDA base+gen10.
  - Movel grande id149 ineditas: 99/100 base+gen10 IDENTICO v16 (discordantes 0/0), aprovado nao alterado.
  - Regressao geral ineditas: gen10 100/100 vs v16 99; base 88/100 vs v16 76 (base fraco 23,14/29,42 pendente).
  - 1200 eps falso sucesso 0, falha pontos 0. Lab AABB, nao Box2D.
- Gen12 segue BLOQUEADA ate decisao ChatGPT+Joao; comportamento mudou => visual novo aprovacao Joao antes qualquer treino. Sem L4-L10/integracao/promocao automatica.

## Atualizacao 2026-12-16 23:57 -03 v18/v19 Box2D rotacao (Joao aprovou visual)
- Caixa original gira no eixo (planck1.5.1, density3 friction1 rest0.1 damp5/1). Numeros v17 sem rotacao INVALIDOS.
- Rebaseline v18 100/caso pareado: base 8,21 20, 23,14 1, 29,42 32, 14,14 0, grande 0 (53/500); gen10 2/21/2/0/0 (25/500). Meta95 nao atingida. Falso sucesso 0/1250.
- v19 servo rotacao triagem 25/caso base adaptada: 1/25, 25/25, 0/25, 25/25, 0/25 (52/125 vs 10.6% anterior). Triagem 80%/caso nao atingida.
- Gen12 oficial BLOQUEADA ate triagem>=80% cada + confirmacao 95/100 cada (ChatGPT). Relatorio V18_ROTATED_BOX2D_REBASELINE_REPORT.txt, IA_EVOLUCOES/v18_box2d_2026-12-16/.
- Escala 4 workers v19 200 eps/min, equivalencia serial 10/10. Visual angulo graus/arena.

## Atualizacao 2026-12-17 v20 hybrid+pivot (Box2D)
- Triagem pareada 25/caso seeds490M: v20 hybrid+pivot29 88/125 (70.4%) vs v19 51/125 (40.8%); 8,21 15 vs1, 23,14 25=25, 29,42 23 vs0 (corner_pivot sinal+), 14,14 25=25, grande149 0=0. Falso sucesso0.
- Meta95/100 cada NAO atingida; gen12 bloqueada. Proximo: 8,21 (60%) e grande (0%, encunha vertical id15/17), A/B25, visual Joao antes100. Grupo2bots so inventario/telemetria, sem treinar.
- Relatorio V20_HYBRID_PIVOT_2026-12-17.txt, IA_EVOLUCOES/v20_box2d_2026-12-17/.

## Atualizacao 2026-12-17 v21 pivot v2 gate parede (Joao)
- Pivo SO canto encostado parede (<=8px), SO travado apos empurrao normal falhar; taco lento canto livre oposto gira em torno do pivo.
- A/B 25/caso ineditas 520M v21 vs v20: 8,21 11 vs9, 23,14 25=25, 29,42 21 vs25, 14,14 24=24, grande 0=0; total 81/125 vs 83/125. Falso sucesso 0.
- Meta95 NAO atingida: confirmacao/gen12 bloqueadas. Grupo so preparacao. Relatorio V21_PIVOT_V2_GATE_PAREDE_2026-12-17.txt, IA_EVOLUCOES/v21_pivot_v2_2026-12-17/.

## Atualizacao 2026-12-17 v22 grande/8,21 (sem permissao, ordem Joao)
- Pivo so canto parede+travado+agente perto (<220px); falso pivo nav longe removido.
- Porta8,21 standOff34 isolado. Grande rota corredor tiles6,7+girar horizontal (ainda 0).
- A/B 25/caso ineditas540M: v22 84/125 vs v21 71/125; 8,21 21 vs8, 23,14 25=25, 29,42 16=16, 14,14 22=22, grande 0=0. Falso0.
- Meta95 nao atingida, gen12 bloqueada. Relatorio V22_GRANDE_821_2026-12-17.txt, IA_EVOLUCOES/v22_2026-12-17/.
- ChatGPT atual backup8(3): https://chatgpt.com/c/6b235901-5970-83e9-b711-4d9f055edc37

## Atualizacao 2026-12-17 v23 portas/grande (sem permissao, ordem Joao)
- Grande149 diagnostico: diagonal encunha oeste; primitiva face SW vel NW extrai dy-50 gira-76 no Sim, nav real varre taco; grandeServo nao confiavel, segue 0/25.
- Sweep dev610M: standOff38 porta29,42 22 vs17, 14,14 25=25. V23 standOff38 so 29,42.
- A/B 25/caso ineditas620M: v23 89/125 vs v22 85/125; 8,21 17=17, 23,14 25=25, 29,42 23 vs19, 14,14 24=24, grande 0=0. Falso0.
- Meta95 nao atingida, gen12/confirmacao100 bloqueadas, visual Joao antes100. Relatorio V23_PORTAS_GRANDE_2026-12-17.txt, IA_EVOLUCOES/v23_2026-12-17/.

## Atualizacao 2026-12-17 v24 grande extracao+prints (sem permissao, ordem Joao)
- Extracao SEM varredura provada: corredor norte face W fixa -> taco oeste -> deslize LESTE parcial x391 -> staging SE -> stroke NW face W: grande vertical -67 descolado. Prints reais prints_grande149/ (6 estados + contato) p/ ChatGPT consenso.
- A/B 25/caso ineditas660M: v24 92/125 = v23 92/125; 8,21 19=19, 23,14 25=25, 29,42 23=23, 14,14 25=25, grande 0=0. Falso0.
- Grande extracao 25/25 pos~(343,1662) ang~-89 vs v23 encostado sul ang0; TRANSPORTE pos-extracao nao resolvido (abertura leste 64px exige vertical x~480). Meta95 nao atingida, gen12 bloqueada.
- Relatorio V24_GRANDE_EXTRACAO_PRINTS_2026-12-17.txt, IA_EVOLUCOES/v24_2026-12-17/.

## Atualizacao 2026-12-17 v25 grande consenso (sem permissao, ordem Joao)
- Gate: collider128x56, abertura64 (margem8), contato COM oeste stand276,1646 bloqueado id17+row22; gate direto NAO passou.
- Rota sul->diagonal NE->stand oeste->COM leste->norte diagonal->final leste/diagonal NE.
- A/B 25 grande ineditas720M: v25 0/25 = v24 0/25, meta>=20 NAO atingida, falso0/50.
- Progresso: centroDist mediana242 vs349, posFinal(471,1573) vs(343,1662), bat19 vs2.
- Prints/replay prints_grande149_v25/. Relatorio V25_GRANDE_CONSENSO_2026-12-17.txt, IA_EVOLUCOES/v25_2026-12-17/.
- Gen12/confirmacao100 bloqueadas, visual Joao antes100.

## Atualizacao 2026-12-17 v26 grande consenso B (sem permissao, ordem Joao)
- Staging oeste sem exigir mover id17/row22 (row22 intacta; contato incidental id17 ~34px norte registrado). Limpa id153 oeste, vertical leste/norte, rotacao ponta sul p/ oeste (gates contato x>=488/forca/trajetoria -12deg), stand norte, sul horizontal, staging oeste acesso norte, final leste COM.
- A/B 25 grande ineditas740M: v26 23/25 vs v25 0/25. Meta>=20 ATINGIDA, falso0/50, centro mediana19 vs116, t mediano sucesso75.5s.
- Falhas 2/25 extracao (320,1687 ang0). Meta95/100 nao provada; gen12/confirmacao100 bloqueadas ate visual Joao+decisao.
- Prints prints_grande149_v26/. Relatorio V26_GRANDE_CONSENSO_B_2026-12-17.txt, IA_EVOLUCOES/v26_2026-12-17/.

## Atualizacao 2026-12-17 v27 alinhamento centro (ideia Joao, sem permissao)
- Invariante: centro bot+COM movel+centro porta colineares eixo porta, contato centro movel forca pelo COM; so empurra erro lateral<=12px, sai se movel derivar>18px/8s. Auditoria v26 erro lateral mediano 38-44px reta final.
- A/B 25/caso ineditas780M: v27 117/125 (93,6%) vs v26 114/125 (91,2%); 8,21 21vs20, 23,14 25=25, 29,42 25vs23, 14,14 25=25, grande21=21. Falso0/250.
- Meta95/100 nao provada; gen12/confirmacao100 bloqueadas ate visual Joao. Prints prints_v27_centro/ linhas centro.
- Grupo 2 bots mesmo lugar: so preparacao (GRUPO_2BOTS_PREPARACAO.json), 1 movel sem zumbis, A/B vs 1 bot apos visual. Relatorio V27_ALINHAMENTO_CENTRO_2026-12-17.txt, IA_EVOLUCOES/v27_2026-12-17/.

## Atualizacao 2026-12-17 v28 equipe linha (Joao, demo antes A/B)
- 3 bots porta8,21: selador grande149 v27 (+ajuda154), transportador 17/15, posicionador153. Linha atras selo ate parede oeste slots153(442,1376) 17(388,1366) 15(334,1386) 154(280,1376), moveis reais Box2D, selo mantido.
- Demo seeds780400000-7 300s: selou6/8, linha completa0/8, slots2/32, falso0. Video seed780400001 selo82s, 17 dist18, demais nao fecharam. Linha completa NAO provada; gargalo bolso SW/canto NW ratchet leste.
- Paralelo maximo medido fisica intacta: 1 worker29,0 eps/min, 2=28,5, 4=21,5 (1,5CPU); equivalencia identica8/8. v28_parallel.js.
- Video video_equipe_v28_linha.mp4 14s. Relatorio V28_EQUIPE_LINHA_2026-12-17.txt, IA_EVOLUCOES/v28_2026-12-17/. Joao aprova visual antes A/B; gen12 bloqueada.

## Atualizacao 2026-12-17 v28 paralelo 8/16/32 + video melhor (Joao: nunca 1 mundo)
- Benchmark 32 seeds episodios300s fisica intacta: 8 mundos18,9 eps/min, 16=15,6, 32=9,7. Resultados identicos: selou22/32, linha0/32, slots10/128, falso0.
- Padrao operacional 8 mundos (maximo medido entre varios-mundos); nunca 1 mundo. v28_parallel.js padrao8, v28_trace_pool.js 8 mundos traces.
- Video melhor video_equipe_v28_melhor.mp4 12,9s seed780400004: selo77,5s, linha1/4 incompleta, falso0.

## Atualizacao 2026-12-17 v29 otimizacao pool (regra Joao nunca 1 mundo)
- Pool persistente+batching v29_pool_otimizado.js, minimo2 mundos enforced, fisica dt1/60 intacta.
- Benchmark v27 100eps: 2 workers58,9 eps/min, 4 workers66,4 eps/min (+12,7% sobre2; equipe28,5 era cenario300s nao comparavel direto).
- Equivalencia cfg2 vs cfg4 100/100 identica, falso0. 500 nao fechou sob contencao CPU (timeout280s), nao inventado.

## Atualizacao 2026-12-17 v29 supervisor anti-loop (Joao: parar treino antigo, novo sistema)
- Supervisor cerebro equipe: fila 1 caixa/vez, detector loop/parado sem progresso22s troca executor + tabu caixa:executor + pula caixa, yield sair frente, taco credito corpo zero (penalidade x3), alinhar linha primeiro (deadline90s) selar depois, 8 mundos maximo, fisica intacta.
- A/B 16 seeds780500000 360s 8 mundos: v29 selou0/16 slots0/64 linha0/16 falso0 17.9eps/min loops48 yields522 vs v28 selou11/16 slots4/64 linha0/16 falso0. PIOROU selo, nao promover.
- Video video_equipe_v29_supervisor.mp4 seed780500007 centro76 sem selo. Relatorio V29_SUPERVISOR_ANTI_LOOP_2026-12-17.txt, IA_EVOLUCOES/v29_supervisor_2026-12-17/.

## Atualizacao 2026-12-17 v29 anti-loop/cerebro equipe (Joao: pausar resto)
- Treinamento parado, checkpoints preservados IA_EVOLUCOES/v29_equipe_2026-12-17/checkpoints/ SHA256.txt (pre c542c344, antiloop 8a10d213).
- Coordenador 1 caixa/vez 3 papeis (executor/estabilizador/yield), conjunto encaixe final, alinhar staging sul primeiro selar depois, taco credito corpo zero/penalidade, detector loop/progresso+bot parado, yield prioridade, troca executor/pula caixa, watchdog selo retry.
- 8 mundos 8 seeds420s: selou0/8 slots0/32 falso0; corpo391s vs1669 antes, taco alvo561 vs450, conjunto63 vs53, loops~12/ep. Linha/selo NAO provados.
- PAUSADO: video/A/B/GitHub publish/treino/gen12. Relatorio V29_ANTILOOP_CEREBRO_EQUIPE_2026-12-17.txt.

## Atualizacao 2026-12-17 v30 velocidade + equipe generica
- Velocidade equipe 300s/16 seeds: v28 3 mundos 45,9x/mundo; v30opt 57,5x/mundo (+25% eps/min); v30 generico 2 mundos 93,3x/mundo, 186,5x agregado, 37,3 eps/min. 32x/mundo superado com 2-4 mundos; 8 mundos ~12x/mundo (contencao). Maximo util=2 mundos, nunca 1.
- Otimizacao: componentsFast, soft pre-computado, sync dormindo, Vec2 scratch. Equivalencia estrita diverge (slots 6 vs 7/64, selo 13=13).
- Equipe generica (todos mesma funcao, coordenador so anti-loop/colisao, selar primeiro): selou 13/16 igual, slots 0/64 vs v28 7/64, linha 0, falso 0. NAO promover.
- Video video_equipe_v30_generica.mp4; relatorio V30_VELOCIDADE_EQUIPE_GENERICA_2026-12-17.txt; backup IA_EVOLUCOES/v30_generica_2026-12-17/. GitHub publicar 1 lote pendente parent.

## Atualizacao 2026-12-17 v31 qualquer caixa + v32 orbital livre
- Joao/consenso: revogar grande especial, empregos fixos, ID-slot, uma-caixa-vez. Slots=so posicoes sem dono; qualquer caixa real preenche qualquer slot; atribuicao dinamica melhor par (bot,caixa,slot); bot livre ajuda caixa em andamento; extracao por regiao, nao id. Barricada emergente qualquer caixa na regiao da linha.
- A/B 16 seeds 780700000+, 300s, 2 mundos ~93x/mundo, falso 0: v30 id-slot selou 10/16 slots 2/64; v31 qualquer selou 10/16 slots 2/64; v31+ajuda conjunta selou 10/16 slots 7/64 (melhor); linha 0 todos.
- Orbital (bot circula caixa, taco varre tangencial batendo girando, sem cardinal): amp1.15 slots 1/64, amp0.7 slots 6/64, amp0.45 slots 5/64, so ajudante 2/64; selou 10/16 todos. NAO bateu reto+ajuda; variante preservada.
- Video video_equipe_v32_orbital_livre.mp4; relatorio V31_V32_QUALQUER_CAIXA_ORBITAL_2026-12-17.txt; backup IA_EVOLUCOES/v31_v32_2026-12-17/. GitHub publicar 1 lote pendente parent (conector/aprovacao).

## Atualizacao 2026-12-17 v34 reuniao + 2 camadas + arco curto ponta
- Consenso gameplay: bots se reunem no comodo pos-selo (320/384/448,1520, ate juntar ou 16s), barricada profundidade 2 camadas slots [[442,1348],[442,1404],[386,1348],[386,1404]] qualquer caixa, orbital arco curto +-0.5rad ponta taco encostada perimetro (R metade+44), sem volta inteira/varredura longe. Fisica intacta.
- A/B 16 seeds, 300s, 2 mundos ~83x/mundo, falso 0: reto 2camadas selou 10/16 slots 2/64; reuniao+arco fino selou 10/16 slots 8/64, contato ponta 39% amostras, dist media 13.7px; 2 camadas completas 0. Contato continuo nao provado.
- Video video_equipe_v34_reuniao_2camadas_arco.mp4 (seed 780700000, selo 82.5s, slots 2/4, contato 45% nessa seed); relatorio V34_REUNIAO_2CAMADAS_ARCO_2026-12-17.txt; backup IA_EVOLUCOES/v34_reuniao_2026-12-17/. GitHub publicar 1 lote pendente parent.
V37 TREINAR TRABALHADORES 1/2 mesmo mapa Two Houses porta8,21 (Joao). Fisica intacta.
Auditoria trabalhador0: agente principal com servo v27 completo (extracao grande, centerAlign,
pivot, anti-trava); trabalhadores1/2 = extraAgents com teamBotCmd simples (arco+nav).
Clone/imitação: cloneFine = empurrao fino centro bot-caixa-slot alinhado do trabalhador0
aplicado a qualquer caixa/reta nos trab1/2. Treino cooperativo evolutivo genes arco+fino:
pop10 x 5 geracoes x 6 seeds treino 780800000+ = 300 eps (<teto 500/agente), 2 mundos.
Fitness treino: gen0 slots2/24 -> gen4 slots3/24, selo5/6 (melhora fraca, amostra pequena).
A/B pareado validacao 16 seeds novas 780810000+, 300s, 2 mundos, falso sucesso 0/0:
- A v36: selou 10/16, slots 1/64, regiao reta 5, linha 0, 111x/mundo
- B v37 treinado: selou 10/16, slots 1/64, regiao reta 2, linha 0, 140x/mundo
Honesto: treino NAO generalizou; slots igual, regiao pior. Nao promover. Gargalo nao e
parametro do arco: extracao dos bolsos SW/NW e atribuicao cruzam bots/desfazem progresso.
Video: video_equipe_v37_treinados.mp4 seed780810005 selo74.5s reta1/4, falhas visiveis.
Genes best: arcAmp.511 arcRate.643 arcPush17.3 tipR44.3 standBack42.2 fineDist76.3
fineSpeed52.5 fineGain1.09 fineLat16.7 fineLatGain2.2

## Atualizacao 2026-12-17 v38 curriculo etapas (Joao)
Etapa1 1bot caixa pequena gate25: 24/25 vs base18/25 APROVADO. Etapa2 1bot 4caixas: slots11/64 vs10, linha0/16 gate NAO atingido. Etapa3 equipe+grande: selou8/16=base, slots7/64 vs3. Falso0, 2 mundos. Parar aguardando aprovacao Joao etapa1.

## Atualizacao 2026-12-17 v35 entupir diagonal + segurar dentro
- Base v34, fisica/avaliador intactos, falso 0, 2 mundos, A/B 16 seeds 780700000+ 300s: selou 10/16 = v34 10/16, cobertura atras 58.8% vs 44.7%, slots 1/64 vs 8/64 (piorou no criterio slot), camadas completas 0=0, diagonal 1/16 nao provada.
- Objetivo pos-selo virou cobertura/gap/segurar dentro, qualquer caixa qualquer regiao, todos ajudam. Nao promovida/integrada. Video video_equipe_v35_entupir_diagonal_segurar.mp4; relatorio V35_ENTUPIR_DIAGONAL_SEGURAR_2026-12-17.txt; codigo IA_EVOLUCOES/v35_entupir_diagonal_segurar_2026-12-17/.

## Atualizacao 2026-12-17 v36 reta unica (Joao: reta, nao quadrado)
- 4 posicoes mesmo y=1376 (x442/388/334/280), qualquer caixa qualquer posicao, todos ajudando, sem cargo fixo/ID-slot. A/B 16 seeds: selou 10/16 = quadrado v34, slots 6/64 vs 7/64, linha completa 0, falso 0. Reta nao venceu em slots; e a base de v37/v38 por ordem/consenso.
- Video video_equipe_v36_reta_unica.mp4; relatorio V36_RETA_UNICA_2026-12-17.txt; codigo IA_EVOLUCOES/v36_reta_unica_2026-12-17/.

## Handoff 2026-12-17 - continuar com outro agente Muse (Joao no limite de tokens)
- LEIA PRIMEIRO: CONTINUAR_AQUI.md (raiz deste repo), depois este STATE.md inteiro e os relatorios V34-V38 na raiz.
- Estado: v38 curriculo etapa1 gate APROVADO 24/25 vs base 18/25; etapa2 slots 11/64 vs 10, linha 0/16, gate NAO atingido; etapa3 selou 8/16=base, slots 7/64 vs 3, falso 0, 2 mundos. PARADO aguardando aprovacao de Joao na etapa1 (video_curriculo_v38.mp4, em IA_EVOLUCOES/binarios_b64/). Nao insistir etapa2 sem aprovacao dele.
- v37 treinar trabalhadores nao generalizou: slots 1/64 = 1/64, selo 10/16=10/16. Nao promover.
- Bloqueado: gen12, confirmacao 100, promocao, integracao na build principal - so com visual aprovado por Joao + consenso ChatGPT.
- ChatGPT backup 8 (4): https://chatgpt.com/c/6b237bd5-2f08-83e9-99e1-5055bab2940b (consenso a cada mensagem do Joao, STATE raw e a fonte de continuidade, nunca TXT direto).
- Regras Joao: nunca 1 mundo (maximo util medido 2 mundos; regra dele e maximo de capacidade varios mundos/workers acelerado SEM alterar fisica/timestep); so originais classicos/JSON 2018; qualquer caixa qualquer lugar, todos bots ajudando, sem cargos fixos/ID-slot; caixa grande e competencia de todos; visual aprovado ANTES de treinar/promover; respostas diretas curtas em portugues, Joao so tem celular, visual de treino em retrato, sucesso so com caixa no centro do vao da porta (<=22px) + selo topologico.
- Videos v29-v38 publicados em base64 em IA_EVOLUCOES/binarios_b64/ com MANIFESTO_VIDEOS_SHA256.txt (snapshot so aceita UTF-8). Binarios grandes antigos (.bin.gz 31M/33M em IA_EVOLUCOES/arquivos) NAO foram re-publicados neste lote; manifesto/hashes antigos seguem no repo.

## Atualizacao 2026-12-17 BRAAINS_TEACH_V1 demonstracoes Joao 50/50
- Space braains-teach-v1 entregue e corrigido (taco controle teto giro 8 rad/s sem mudar fisica, joysticks independentes mover nao gira/mirar conserva, mensagens expiram, gravar->parar->aprovar e enviar).
- Joao enviou 50/50 demonstracoes boas: 10 por porta real (4 portas) + 10 caixa grande 128x56; total Space 51 episodios, 50 fecharam centro <=22px + selo, IDs boas 2-51.
- Backup IA_EVOLUCOES/teach_v1_2026-12-17/ (README, MANIFESTO.json, SHA256.txt). LIMITACAO: exportepisodes devolve URLs relativas de blobs, nao conteudo JSONL ao agente; JSONL integral segue no Space, baixavel pela UI dele. Nao alegar JSONL integral neste repo.
- Proximo: treino imitacao so com consenso ChatGPT backup 9 (https://chatgpt.com/c/6b23b526-abb4-83e8-9bc2-26f81d24ecca) + aprovacao Joao. Gen12/promocao/integracao bloqueados. V38 intacta/parada.

## Atualizacao 2026-12-17 v39 imitacao Teach (Joao aprovou visual)
- 40 treino/10 holdout, MLP 20-48-4, 5 epocas, loss 0.08757->0.07289, holdout 0.07412.
- Capacidade medida: 2 mundos 123.8 eps/min, 3=146.0, 4=164.7 maximo, 6=138.8, 8=127.7, 12=90.8. Usado 4 mundos, fisica intacta. Teto 2 revogado.
- Triagem 25/grupo pareada: base 115/125 (19,25,25,24,22), BC puro 0/125, falso 0. REJEITADO nao promover.
- Causa provavel: Teach comeca dentro comodo; triagem spawn longe sem navegacao ensinada. Porta4 Teach (12,47) != 14,14 protocolo.
- Video video_imitacao_v39.mp4; relatorio V39_IMITACAO_TEACH_2026-12-17.txt; backup IA_EVOLUCOES/v39_imitacao_teach_2026-12-17/.

## Atualizacao 2026-12-17 v40 hibrido base+BC fino
- Base navega; BC v39 so push perto caixa/porta como freio fino (direcao/face base intactas). Blend/lateral rejeitados no dev.
- Capacidade medida: 2 mundos 203.7 eps/min maximo agora; 3=174.6,4=148.1,5=135.9,6=122.3,8=106.4, identicos. Fisica intacta.
- A/B125 pareado sementes novas: base 116/125 (19,25,25,24,23) vs hibrido 115/125 (18,25,25,24,23), falso 0. REJEITADO nao promover.
- Video video_hibrido_v40.mp4; relatorio V40_HIBRIDO_BASE_BC_2026-12-17.txt; backup IA_EVOLUCOES/v40_hibrido_base_bc_2026-12-17/.

## Atualizacao 2026-12-17 v42 ZERO so humanas (ordem Joao: revogado DAgger/hibrido/antigo)
- REVOGADO DAgger/hibrido/modelo antigo como professor/inicializacao. Arquivos v41 DAgger apagados sem coleta/treino.
- Novo modelo do zero SOMENTE 50 demonstracoes humanas Teach ids2-51. Auditoria antes de treinar:
  metadados integrais 36833 frames 60Hz/6856760 bytes; stride6 6159 frames sha256 6cd72894...;
  amostra JSONL integral id21 header/footer/contatos verificada. JSONL integral segue no Space (getepisodecontent).
- Achados: comecos identicos por grupo (5 caixas/6 jogadores, sem variedade spawn); id26/id32 final_err 32.5/40.9
  apesar success (fecharam e derivaram: truncar no 1o sealed+centro<=22); idle mediano 0.32-0.56 (filtrar);
  grande+door1 67% frames (balancear); door4 centro(800,3040) tile(12,47) nao (14,14).
- Relatorio IA_EVOLUCOES/v42_zero_so_humanas_2026-12-17/AUDITORIA_JSONL_HUMANAS_2026-12-17.txt + auditoria_por_episodio.json.
- Proximo: treinar do zero so humanas com filtros da auditoria, holdout por episodio, maximo mundos medido,
  fisica intacta, video; sem promover/integrar sem validacao Joao.

## Atualizacao 2026-12-17 v42 zero humano (Joao descartou treino antigo; backup10)
- Modelo novo do zero so 50 Teach, nenhum controlador/peso antigo. MLP26-96-96-4 canonico+espelho, 40/10, 20 epocas, loss treino0.02688 holdout0.03715.
- Auditoria: starts identicos/grupo; ids26/32 selados centro>22; porta4 Teach (12,47).
- Maximo mundos medido 2=279.6 eps/min (3=238,4=211,6=171,8=136), fisica intacta.
- Teach jitter25/grupo: 0,2,4,2,0=8/125; exato2/50; spawn0/125; falso0. GATE20/25 NAO atingido. REJEITADO nao promover.
- Video video_zero_humano_v42.mp4; relatorio V42_ZERO_HUMANO_2026-12-17.txt; backup IA_EVOLUCOES/v42_zero_humano_2026-12-17/.

## Atualizacao 2026-12-17 v43 SALA ISOLADA milhares (Joao: uma sala so; backup150 min10k apresentacoes)
- Zero so 50 humanas Teach ids2-51 stride2; 40/10 holdout; sem antigo/DAgger/hibrido. Sala isolada por episodio, fisica dt1/60 intacta.
- Benchmark: 2 mundos=295.9 eps/min MAXIMO (3=268.7,4=210.7,6=171.9,8=154.4,12=110.6). Usado 2, ~400 eps/min ~600x.
- 72 treinos, 89.2M apresentacoes; 7.425 episodios avaliados registrados.
- Combo especialistas/sala dev jitter20: 0,21,1,21,0=43/125 vs v42 8/125, falso0. Inedito 32/125; 50/grupo inedito 71/250 (0,34,0,37,0).
- Gate20/25 NAO atingido (8,21/29,42/grande ~0). NAO promover/integrar. Continuar ciclos grupos 0/2/4.
- Video video_sala_isolada_v43.mp4; relatorio V43_SALA_ISOLADA_2026-12-17.txt; backup IA_EVOLUCOES/v43_sala_isolada_2026-12-17/.

## Atualizacao 2026-12-17 v44 UM MUNDO POR INDIVIDUO (ordem Joao 15:12; consenso backup150)
- Ordem: um mundo por individuo, cada um em um quarto; salvar progresso antes; maximo de mundos.
- Snapshot integral v43 ANTES da alteracao: repo_backup/IA_EVOLUCOES/v43_snapshot_antes_um_mundo_por_individuo_2026-12-17_20261217T181333Z/ (119 checkpoints, logs, metricas, relatorio, STATE, video; SHA256.txt).
- Nova versao experimental neural/v44_um_mundo_por_individuo/, sem sobrescrever v43. Cada individuo: mundo Box2D proprio,
  quarto real isolado (geometria original identica), estado fisico independente, sem comunicacao fisica entre salas.
  Compartilham so os dados das 50 humanas Teach 2-51; init nova por individuo; sem controlador/DAgger/hibrido/peso antigo.
- Benchmark progressivo mesmos 60 eps: 2=518,4 eps/min MAXIMO; 4=407,1; 6=351,5; 8=286,8; 12=206,8; 16=174,5.
  Resultado identico (3 ok) em todos os N; equivalencia worker v43xv44: 0 diferencas em 25 jobs. Fisica dt1/60 intacta.
  Regime: 2 mundos simultaneos (maior throughput estavel; mais mundos degrada, nao e aceleracao valida).
- Ciclo continuo desacoplado (rodar.sh, flock compartilhado com v43/cron): geracoes de 30 individuos (6/sala),
  avaliacao 25 eps/individuo no seu quarto, combo melhor-por-sala dev125 vs v43 43/125, inedito250 se passar.
  Logs append-only geracoes.jsonl/avaliacoes_v44.jsonl/treinos_v44.jsonl, status.json. Sem promocao automatica.

## V44 persistencia (2026-12-17 16:51 -03)
- Causa das mortes entre checagens: treino lancado na sessao do cron/agente; fim da sessao matava a arvore (7 INICIO_V44, 0 CICLO_MORREU/erro). Travado 25/30 g0, 0 eps.
- Correcao: servico systemd `braains-v44.service` (Restart=always, flock anti-duplicacao, unit+instalar.sh em `neural/v44_um_mundo_por_individuo/supervisor/`; reinstalar apos reboot). Checagens de 10min NAO devem lancar rodar.sh solto: verificar `systemctl is-active braains-v44` e, se inativo, `supervisor/instalar.sh`.
- Resultado: g0 30/30, combo dev 3/125 [0,0,0,3,0] vs combo_v43 43/125, 875 eps avaliados, 522,8 eps/min. Kill -9 no MainPID -> auto-restart em 5s provado. Geracao 1 treinando, 2 mundos, nada promovido/integrado.

## Atualizacao 2026-12-17 19:36 -03 v44 resultados g0-g2 + ordens Joao (backup GitHub)
- v44 um mundo por individuo, cada um no seu quarto real isolado; 2 mundos maximo medido 518,4 eps/min;
  so 50 demos humanas Teach IDs 2-51; init nova; sem antigo/DAgger/hibrido como fonte; fisica dt1/60
  intacta; sucesso selo+centro<=22px, falso 0. Servico braains-v44.service ativo (nao parar/duplicar).
- Combo dev125: v42 8/125; v43 43/125 [0,21,1,21,0]; v44 g0 3/125 [0,0,0,3,0], g1 6/125 [0,5,0,1,0],
  g2 1/125 [0,1,0,0,0]; g3 treinando; 2.375 eps avaliados v44; salas 0/2/caixa grande ~0.
  Nada promovido/integrado. Referencia segue combo_v43 43/125.
- Snapshot v43 pre-v44: IA_EVOLUCOES/v43_snapshot_antes_um_mundo_por_individuo_2026-12-17_20261217T181333Z/
  (manifesto SHA256.txt ba9849a3e0c928a9ad48fc4b3b230974f62601632aad76af651142386dd19ca5; integral 33MB local).
- Backup neste lote: IA_EVOLUCOES/v42_zero_humano_2026-12-17/, v43_sala_isolada_2026-12-17/,
  v44_um_mundo_por_individuo_2026-12-17/ (metricas/logs/relatorios/prints .b64/codigo supervisor).
  Lacunas: checkpoints v44 individuais+combo (tentativa 6,53MiB rejeitada HTTP 413) e snapshot v43
  integral so hashes/inventario;
  JSONL integral Teach segue no Space braains-teach-v1, nao neste repo.
- Ordens Joao 2026-12-17: relatorio+prints sempre pro ChatGPT (backup150 lotou contexto; autorizado novo
  chat com resumo automatico); obedecer estrategia do Chat; nunca parar; backup GitHub sempre se possivel;
  pesquisar IAs no GitHub; Muse+Chat comandam o projeto; Joao autoridade final.

## Mesa de agentes v4 (2026-12-17 noite, lote backup)
- Governanca (ordem Joao 20:17-20:21): nao pedir autorizacao; agentes discutem e decidem por consenso;
  Muse principal cobra de 15 em 15 min; plano unico sincronizado; backup GitHub sempre;
  se chat/agente lotar, handoff com link repo + raw STATE + ata + fila/cortes + ultimo numero.
  Backup 150 e pivo/referencia do que Joao quer; recomeco do zero autorizado (init nova, historico preservado);
  Joao deixa uma semana trabalhando.
- Agentes externos: ChatGPT backup 150 (1) https://chatgpt.com/c/6b246356-c2fc-83ea-b9ed-39d02267eddc
  (backup 150 original lotou) | Gemini https://gemini.google.com/app/26071100c3e961a5 |
  DeepSeek https://chat.deepseek.com/a/chat/s/9110e0e5-e77e-4f7a-9519-02342cf99a83
- Numeros: v43 combo 43/125 dev [0,21,1,21,0] inedita 32/125 (referencia); v44 g0 3, g1 6, g2 1,
  g3 4/125 [0,3,1,0,0], 3.125 eps avaliados, g4 termina e congela, sem g5 especialista;
  B0 generalista melhor individuo 8/125, combo por sala dev 14/125. Nada promovido/integrado.
- Fila consensual: B0 fecha -> A1 BC balanceado+goal+egocentrico (neural/a1_mesa, fila_a1.sh 0 32 pos-B0)
  -> comparacao controlada BC vs BC+sintetico/perturbacao validado no motor vs BC+SAC
  (+ braco HER puro vs recuperacao+HER, DeepSeek) -> vencedor escala.
- Gate promocao: dev>=55/125, inedita>=42/125, falso 0, nenhuma sala zerada, comportamento visivel.
  Corte sinal: macro>=20/125 e salas fracas>=8/25 (Gemini). Fisica JSON dt1/60 intacta;
  sucesso selo+centro<=22px; sintetico sempre rotulado sintetico; 2 mundos fila unica.
- Ata integral: IA_EVOLUCOES/mesa_agentes_v4_2026-12-17/MESA_AGENTES_CONSENSO_2026-12-17.txt
  A1 handoff: IA_EVOLUCOES/mesa_agentes_v4_2026-12-17/A1_HANDOFF.md
