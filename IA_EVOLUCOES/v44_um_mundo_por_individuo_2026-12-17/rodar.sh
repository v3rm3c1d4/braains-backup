#!/bin/bash
# V44 um mundo por individuo/quarto. Lock compartilhado com v43/cron: nunca duplica.
cd "$(dirname "$0")" || exit 1
exec 9>../sala_isolada_v43/ciclo.lock
flock -n 9 || { echo "JA_RODANDO $(date -Is)"; exit 0; }
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MUNDOS="${MUNDOS:-2}"
echo "INICIO_V44 $(date -Is) pid=$$ mundos=$MUNDOS"
while true; do
  node ciclo.js
  echo "CICLO_MORREU $(date -Is) rc=$? retomando em 5s (sem reset)"
  sleep 5
done
