# A1 mesa — balanceamento + goal/ego (braço BC da comparação controlada)
Consenso mesa v1–v3 (ata relatorios/MESA_AGENTES_CONSENSO_2026-12-17.txt).
Histórico preservado, init nova, só 50 demos humanas Teach IDs 2–51, física
dt1/60 intacta, sucesso selo+centro<=22 sustentado, falso0.

## O que mudou vs B0 (mesmo orçamento/candidato: H64/125ep/lr0.003/ms0.65)
- Features 27 -> 47: base27 idêntica (já relativa ao eixo da porta, não
  absoluta) + unit caixa->porta, unit jogador->caixa, alinhamento cross/dot,
  escala fina /60, egocêntricas no frame do jogador (pb/bd/pv/bv),
  orientação caixa vs direção do gol. Ver comum_a1.js.
- Balanceamento: sampler 2776/sala/época c/ reposição sobre pool completo
  27914 (caixa grande 47.1% -> 20% das apresentações; salas 1/3 oversampled).
  Apresentações/época 13880 = B0. Seeds pareadas B0 (70000+i*13).

## Arquivos
- dump_dataset_a1.js -> dataset_a1_{treino,holdout}.csv (base27+y+w+grupo
  verificados idênticos ao v43, maxDiff 0; hashes em dataset_a1_meta.json)
- treinar_a1.py / avaliar_a1.js (dev125 843100000; COMBO=1 fecha campeão por
  sala + melhor individual em dev+inédita125 847100000, gate dev>=55/
  inédita>=42/falso0/fortes>=17/zerada>=5) / worker_a1.js (=worker_diag+feats47+replay)
- fila_a1.sh: espera B0 terminar (lock próprio), lote 0–32, 2 mundos.
  Disparo: `bash fila_a1.sh 0 32` (não duplicar; fila única do principal)
- diagnostico_habilidades.py/.json: habilidades B0 por sala dos logs.
- bench_rl.js: passos/s/worker p/ SAC (rodar com fila livre).
- mimicgen/: segmentos + perturbação A/B + replay_validar (braço sintético
  prioritário v3; corte sinal macro>=20/125, fracas>=8/25).
- sac/: auditoria ação/recompensa pré-piloto.

## Smoke (NÃO é resultado)
3 épocas, 1 candidato: loss pool 0.604/holdout 0.576; eval 2/sala maxS15:
0/10 falso0. Só valida pipeline treino->checkpoint->worker47->avaliação.
