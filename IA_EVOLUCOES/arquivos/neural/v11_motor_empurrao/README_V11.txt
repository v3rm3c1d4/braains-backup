V11 MOTOR DE EMPURRAO isolado — 2026-12-16 (ChatGPT backup7 14:42)
Base: v9 quartos reais (JSON2018 Two Houses 35x57 tile64 walls315 debris53
posicoes/tamanhos exatos, spawn original, prep118s, criterio flood-fill
selado+agente dentro). Cenario/fisica/criterio verbatim; muda SO controle.
Principal/v6/v7/v8/v9 intactos (hashes no relatorio); sem integracao.

DIAGNOSTICO (portas 29,42 e 14,14 selavam 0% na v9):
- Etapa do plano concluida ignorando desvio lateral (movel parava meio
  tile fora do eixo, encostado na parede, agente em loop nav/push 100s+).
- Stand de empurrao = centro do tile, nao atras do movel real: agente
  empurrava pelo canto e escorregava pro lado.
- Stand dinamico perto de parede caia dentro da parede (inalcancavel).
- Rota fallback bloqueava o proprio tile destino (path null, agente
  empurrando parede no caminho).
- Sem watchdog: movel parado = loop ate fim dos 118s.
Tentado e rejeitado com evidencia: servo puro no ponto de contato
(5% dev40 vs 50% v9, perde pressao); correcao lateral invertida (25%);
correcao zero (25%). Mantida correcao original cap 0,3.

CORRECOES v11: stand dinamico atras do movel (limitado ao tile se perto
de parede), so empurra alinhado (lateral<=22), realinha se escorregar
(lateral>30), etapa so conclui com desvio lateral<=28 senao replana,
watchdog movel parado 6s replana, sidestep nav travada 2s, fallback de
rota nao bloqueia destino, freio perto do destino (nao escapar da porta),
movel escolhido expandido como bloqueio na navegacao (nao esbarrar).

RESULTADOS (mesma definicao v9, spawn original variando, 4 quartos reais):
dev40 seeds70M:        v11 100% (40/40)  vs v9 50% (20/40)
validacao200 seeds71M: v11 100% (200/200) vs v9 50% (100/200) pareado
  por porta v11: 8,21 50/50, 23,14 50/50, 29,42 50/50, 14,14 50/50
  por porta v9:  100%, 100%, 0%, 0%
ineditas500 seeds73M:  v11 100% (500/500), 125/125 por porta
tempo medio sucesso 23,8s (v9 24,6s) de 118s preparacao.
IC95 200/200: 98,1-100%. Moveis que selaram: 58x58 e 56x56 reais.

RESSALVA HONESTA: variacao entre episodios e so ponto de spawn + qual
quarto; movel escolhido e o mesmo por quarto. 100% prova o motor nesses
4 quartos reais, NAO prova camadas/cooperacao/ajuda nem moveis grandes
(128x56, 120x180 etc) — proxima etapa precisa testar isso no mapa real.
Fisica lab dt1/60 nao Box2D, AABB sem rotacao: lacuna declarada (igual v9).
Visual: visual_v11_ao_vivo.html (mesmo controlador, retrato celular).
