V8 CAMADAS/COOPERACAO - relatorio (2026-12-16)
Base v7_real.js sha256 d11eeed88d010bf06a0b127da1bd26bb8f30b690024ecdf3027e071cf28afb5f
Fisica/cenarios/geometria/criterios identicos a v7; so politica/papeis/sequencia.
Build principal, v6 e checkpoints nao tocados; sem integracao.

ALERTA BASELINE: numeros v7 reportados (manipular 96 selar 97 camadas 38
defesa 50 coop 42 ajuda 91 estrategia 42) NAO reproduzem com v7_real.js
atual: manipular 40/60 nas seeds 50000000+ e 39/60 espacadas. Base real de
empurrao ~62-65%. Metas 95/97/60/60 inalcancaveis so com politica, sem
mudar fisica/criterio/arquitetura. Nao forcei numero.

DIAGNOSTICO (tuning 81000000+i*7919, 60/hab):
- v7 coloca camada ANTES da porta: bloqueia movel da porta (falha dominante).
- Empurrar mesmo movel simultaneo piora (coop 10-25%); estagiar camada
  lateral piora (movel preso em parede); segurar porta na fase camada piora;
  servo direto 62% manipular ~ Etapa12 65%; waypoints pioram.
- Ajuda v7 ignora movel pequeno do ajudante (68%).
V8FINAL: camadas porta->camada histerese; coop/estrategia relay sequencial
(a0 aproxima movel porta, a2 sela MESMO movel, a1 camada apos selar);
ajuda a0 movel grande + ajudante fecha com movel pequeno;
manipular/selar/defesa = v7.

VALIDACAO FINAL 200/hab, seeds pareadas 82000000+i*7919 (tuning separado):
habilidade   v8final  v7     v6     meta  IC95 v8
manipular    61.5     61.5   6.5    95    54.6-68.0
selar_porta  70.5     70.5   87.0   97    63.8-76.4  (v6 empurra movel pequeno)
camadas      28.5     25.0   0.5    60    22.7-35.1
defesa       50.0     50.0   50.0   50    43.1-56.9  META OK
cooperacao   24.5     28.0   0.5    60    19.1-30.9  coop verificada 36/200
ajuda        99.0     68.0   95.0   95    96.4-99.7  META OK
estrategia   24.5     28.5   0.5    50    19.1-30.9  coop verificada 36/200
Parcial v8 camadas: completo57 so_porta44 so_camada22 nenhum77.
Parcial v8 coop: completo49 so_porta34 so_camada31 nenhum86.
Coop verificada = sucesso + >=2 agentes >=1s contato empurrando mesmo movel
(36 dos 49 sucessos; resto selou antes do relay/contato curto).
Regressao selar/ajuda vs v7: selar igual, ajuda +31pp. Coop/estrategia
-3.5/-4pp vs v7 na validacao (tuning era +5pp: variancia entre blocos de
seeds alta, nao declarar vitoria). Camadas +3.5pp vs v7.

ANALISE ERRO: gargalo e empurrao base (Etapa12) com moveis grandes/outros
moveis no corredor/paredes do mapa real; duas colocacoes em sequencia
compõem ~0.62*0.62. Proxima etapa honesta: melhorar motor de empurrao
(arquitetura/supervisor) com lacuna registrada, nao politica de papeis.

Arquivos: v8_real.js (codigo+variantes tuning), v8_validacao.js (runner),
v8_resultados_validacao.json (seeds/condicoes/individuais/IC95/traces
sucesso+falha camadas/coop), parcial_*.json (brutos por skill/modo).
Nota: parcial selar_porta nos episodios brutos usa so movel grande (completo117); sucesso oficial 141 conta qualquer movel na porta, criterio v7.
