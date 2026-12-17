# IA_EVOLUCOES — inteligencias e evolucoes do Braains.io

Gerado em 2026-12-16T21:31:16-03:00 a pedido do Joao: salvar as IAs/evolucoes em pasta propria no GitHub
`v3rm3c1d4/braains-backup`, porque checkpoint perdido nao volta.

## Conteudo
- `arquivos/neural/` — GA neural, DAgger, DAgger real v6, geodesico, v7-v13, treino noturno, checkpoints, logs.
- `arquivos/etapa5/` — controlador v2 e checkpoints de transporte/cooperacao.
- `arquivos/frenteC_zumbis/` — checkpoints dos zumbis.
- `arquivos/build_etapa3/` — IA deterministica (raios/A*/papeis).
- `arquivos/relatorios/` — relatorios de cada etapa/evolucao.
- `MANIFESTO.json` — 1180 arquivos de origem, tamanho e SHA-256 de cada um.
- `MANIFESTO.sha256` — hashes dos arquivos como armazenados aqui (conferir com `sha256sum -c MANIFESTO.sha256` dentro desta pasta).

Total: 1180 arquivos, 145388281 bytes originais, 97683742 bytes armazenados.
Por pasta: neural=363 arquivos, etapa5=678 arquivos, frenteC_zumbis=89 arquivos, relatorios=42 arquivos, build_etapa3=8 arquivos.
Arquivos >10 MB (datasets .bin do DAgger) estao em `.gz`; o SHA-256 do original esta no manifesto.
Restaurar: `gzip -dk arquivo.bin.gz` e conferir o hash contra `sha256_original` no MANIFESTO.json.

## Regras (nao quebrar)
1. NUNCA apagar nem sobrescrever checkpoint/pesos/log/seed. Evolucao nova = arquivo novo/snapshot novo.
2. Cada nova evolucao: copiar para ca, regenerar manifesto com hashes, commitar. Sem isso nao esta salva.
3. Resultado sem fisica do taco (treino noturno gen1 e validacao 100 vs 100, campeao identico ao anterior)
   esta preservado como historico INVALIDO para promocao — nao usar como prova de melhora.
4. Treino so depois do visual aprovado pelo Joao (taco fisico empurrando objeto, tirando da parede,
   pontos por centro do vao). Plano equipe futuro: L4 detectar juntos, L5 buscar fora, L6 taco em equipe,
   L7 linha porta->parede oposta, L8 preencher quarto, L9 zumbis empurrando, L10 segurar/consertar dos dois lados.
5. Assets originais (JSON/sprites 2018) NAO estao aqui: licenca nao resolvida, ficam locais.

## Atualizacao 2026-12-16 22:02 -03 (append-only)
- Incluido `arquivos/neural/treino_taco_fisico/` (17 arquivos: gen000-gen010, tentativa1 gen000+log, treino_taco.js, v14_motor_taco.js, worker.js, log).
- Total novo: 1197 arquivos, 145531324 bytes originais, 97826785 bytes armazenados. Manifesto anterior preservado: `MANIFESTO_2026-12-16_2131.json` (1180 arquivos).
- `sha256sum -c MANIFESTO.sha256` local: 1197/1197 OK.
