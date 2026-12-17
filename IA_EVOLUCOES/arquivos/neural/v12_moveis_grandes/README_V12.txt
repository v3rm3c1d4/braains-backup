V12 MOVEIS GRANDES REAIS Etapa12A — 2026-12-16 (ChatGPT backup7 14:54)
Base v11 intacta (a9156541...); cenario/fisica/criterio verbatim JSON2018.
Alvo: movel real id149 128x56 @352,1703 quarto porta 8,21 (colado parede sul).
Principal/v6-v11 intactos; sem integracao.

PROBLEMA: v11 nao planeja/escolhe o 128x56 (0/200): sokoban 1 tile e
stand sul dentro da parede. Corpo nao alcanca face sul (corredor 0px).
SOLUCAO v12: planejador footprint-aware p/ moveis >80px; etapas reais:
empurra leste ate parede, descola da parede sul por ratchet no canto SW
(taco mirar SE alcanca face sul, joystick mirar separado do mover),
transporte norte contornando pelo canto/oeste, freio perto do alvo,
servo final v11 sela. Regressao: footprint so p/ grandes (pequenos v11).

RESULTADOS (variacao so spawn original):
dev20 100%; validacao200 seeds81M manipulacao/retirada/transporte/
alinhamento 100/100/100/100% (metas 80/85/80/85), tempo medio 61,2s/118s;
ineditas500 seeds83M 100% (500/500); baseline v11 com esse movel 0/200;
regressao menores 200 seeds82M v12 100% (50/50 nas 4 portas) = v11 100%.
Outros moveis dentro dos 4 quartos reais: so 56x56/58x58 (regressao acima).
RESSALVA: mesmo quarto/movel, so spawn varia; fisica lab AABB sem rotacao
nao Box2D; empurrao leste stage3 nao move (servo final sela); tempo alto.
Visual: visual_v12_ao_vivo.html (mesmo controlador, retrato celular).
