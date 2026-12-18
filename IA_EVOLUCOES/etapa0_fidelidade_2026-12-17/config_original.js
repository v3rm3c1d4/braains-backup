'use strict';
// CONFIG CANONICA ORIGINAL — regra Joao 2026-12-17 22:39: engine de
// treinamento identica a original/primeiros treinamentos. Nada calibrar
// forca p/ replay passar. Referencia: JSON 2018 + v18 (visual aprovado).
// JSON: Human 40x40 density3 fric/rest0.01 damp5/1 Speed140 rotationSpeed2;
// Baseball Bat 12x42 density1 fric0 rest1 damp1/1 weldJoint hold33
// unitAnchor30, collides debris (JSON walls=true; divergencia Joao: taco
// sem colisao parede). Debris: JSON sem bodyType; v18/build Two Houses
// density3 fric1 rest0.1 damp5/1 — valor de primeiro treinamento, nao JSON.
module.exports={
 exec:{moveScale:1.0,curve:1,aimRate:999,replayHz:30,batMode:'weld',
  agentDamping:5,batOffset:33,debDensity:3,debFriction:1,
  debRestitution:0.1,debDamping:5,debAngDamping:1,px:30,substeps:1},
 speedMaxPxS:140,dt:'1/60',solver:[8,3],
 proibido:['batMode cinematico (taco forte demais, Joao 22:39)',
  'moveScale>1 p/ compensar replay','agentDamping0','debDensity/debDamping calibrados p/ Teach']};
