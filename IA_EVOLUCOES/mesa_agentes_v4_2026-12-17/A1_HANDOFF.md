# HANDOFF — mesa Braains / A1 (2026-12-17 noite)
Repo: https://github.com/v3rm3c1d4/braains-backup
Raw STATE: https://raw.githubusercontent.com/v3rm3c1d4/braains-backup/main/STATE.md
Ata única: workspace/projects/braains-io/relatorios/MESA_AGENTES_CONSENSO_2026-12-17.txt
Backup GitHub desta etapa: PENDENTE (clone_github_pronto_push com STATE.md
modificado + IA_EVOLUCOES/v35 untracked de outra frente; não commitar por cima.
Lote a publicar: neural/a1_mesa/ código+README+HANDOFF+diagnostico+meta
(dataset 22MB regenerável por dump_dataset_a1.js, hash no meta) + ata + STATE
atualizado, commit verificado pelo principal.)

## Últimos números
- v43 combo 43/125 dev [0,21,1,21,0], inédita 32/125 (referência).
- B0 generalista: melhor indivíduo 8/125 [0,8,0,0,0] (b0_c002); combo por
  sala derivado do dev 14/125 (campeões 0/8/0/6/0) — NÃO confundir com v43.
- Diagnóstico B0/sala: s0 não aproxima (contato 32%, desloc 0); s4 contato
  100% mas caixa grande desloca 6px (minCentro 374); s2 contato 71% desloc
  6px; s3 empurra+gira (rot 1.8rad, minCentro 140); s1 única funcional.
- A1: só smoke (3ep, 0/10 em 2/sala maxS15) — não é resultado.

## O que roda / não duplicar
- v44 g4 especialista (treinar_par.py, 2 workers) + B0 treinar_b0.py 16-32:
  NÃO parar, NÃO duplicar, fila única 2 mundos.
- A1 pronto em neural/a1_mesa/: disparo pós-B0 `bash fila_a1.sh 0 32`
  (espera B0, lock próprio, dev125+combo/melhor inédita125, gate
  dev>=55/inédita>=42/falso0).
- Depois: comparação controlada BC(A1) vs BC+sintético (mimicgen/ A/B
  perturbação validado no motor, corte macro>=20/125 fracas>=8/25) vs
  BC+SAC (sac/AUDITORIA_SAC.md; bench_rl.js com fila livre antes do piloto).
- Promoção: dev>=55, inédita>=42, falso0, sem sala zerada, visual aprovado.
  Física JSON dt1/60 intacta; sucesso selo+centro<=22; histórico preservado
  (recomeço do zero autorizado = init nova, não apagar).
