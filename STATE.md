# BRAAINS CONTROL CENTER — STATE
Atualizado: 2026-12-16T05:13-03:00 (America/Sao_Paulo) · Repo: v3rm3c1d4/braains-backup · Chat atual: backup 6 (backup 5 cheio após Resp32)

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
