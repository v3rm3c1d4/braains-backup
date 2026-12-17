// Episodio com agente neural reusando Env/makeScenario da Etapa 5.
// Saidas da rede: [vx,vy] tanh*140 (mover) e [cos,sin] -> face=atan2 (mirar/taco).
// Decisao a cada 3 passos (20 Hz), comando segurado entre decisoes.
'use strict';
const {makeScenario,Env,HUMAN}=require('../etapa5/etapa5_box_transport_env.js');
const {forward}=require('./neural_mlp.js');
const {sense}=require('./neural_sensors.js');
const DECIDE_EVERY=3;

function runNeuralEpisode(genome,level,seed,maxSeconds=35){
  const env=new Env(makeScenario(level,seed));
  const input=new Float32Array(27),out=new Float32Array(4);
  let cmd={vx:0,vy:0,face:0},steps=0;
  const maxSteps=Math.floor(maxSeconds*60);
  let minAgentBox=Infinity,contactSteps=0;
  // estagnacao: caixa quase parada por muito tempo longe do destino encerra (so treino)
  let lastBox={x:env.box.x,y:env.box.y},stillTime=0;
  while(steps<maxSteps&&!env.success()){
    if(steps%DECIDE_EVERY===0){
      sense(env,input);forward(genome,input,out);
      let vx=out[0]*HUMAN.speed,vy=out[1]*HUMAN.speed;
      const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
      cmd={vx,vy,face:Math.atan2(out[3],out[2])};
    }
    env.step(cmd);steps++;
    const ab=Math.hypot(env.agent.x-env.box.x,env.agent.y-env.box.y);
    if(ab<minAgentBox)minAgentBox=ab;
    if(ab<62)contactSteps++;
    if(maxSeconds<=20){ // corte de estagnacao apenas no treino
      if(Math.hypot(env.box.x-lastBox.x,env.box.y-lastBox.y)<2){stillTime+=env.dt;if(stillTime>7&&env.t>9)break;}
      else{stillTime=0;lastBox={x:env.box.x,y:env.box.y};}
    }
  }
  const success=env.success(),finalDistance=env.boxDist();
  const progress=env.initBoxDist-finalDistance;
  // Fitness DECOMPOSTA (ajuste ChatGPT): entrega domina (1500), progresso da
  // caixa em seguida; aproximacao/contato sao shaping pequeno e limitado;
  // penalidades de tempo/colisao/caminho. Componentes reportados separados.
  const comp={
    entrega:success?1500:0,
    progresso:+(progress*2-finalDistance*0.25).toFixed(1),
    aproximacao:+(-Math.min(minAgentBox,300)*0.8).toFixed(1),
    contato:+(Math.min(contactSteps/60,10)*3).toFixed(1),
    penalidades:+(-(steps/60)*6-env.collisions*2-env.pathLen*0.02).toFixed(1),
  };
  const fitness=comp.entrega+comp.progresso+comp.aproximacao+comp.contato+comp.penalidades;
  return {level,seed,success,time:+(steps/60).toFixed(2),collisions:env.collisions,
    finalDistance:Math.round(finalDistance),initDistance:Math.round(env.initBoxDist),
    progress:Math.round(progress),pathLen:Math.round(env.pathLen),
    minAgentBox:Math.round(minAgentBox),fitness:+fitness.toFixed(1),comp};
}
// avalia genoma num conjunto [{level,seed}] e agrega
function evalGenome(genome,episodes,maxSeconds=35){
  let fit=0,succ=0;const perLevel={},compSum={};
  for(const e of episodes){
    const r=runNeuralEpisode(genome,e.level,e.seed,maxSeconds);
    fit+=r.fitness;if(r.success)succ++;
    for(const k in r.comp)compSum[k]=(compSum[k]||0)+r.comp[k];
    const L=perLevel[e.level]||(perLevel[e.level]={n:0,succ:0,fit:0,time:0,final:0});
    L.n++;L.succ+=r.success?1:0;L.fit+=r.fitness;L.time+=r.time;L.final+=r.finalDistance;
  }
  for(const k in perLevel){const L=perLevel[k];L.rate=+(L.succ/L.n).toFixed(3);L.meanFit=+(L.fit/L.n).toFixed(1);L.meanTime=+(L.time/L.n).toFixed(2);L.meanFinal=+(L.final/L.n).toFixed(1);}
  const compMean={};for(const k in compSum)compMean[k]=+(compSum[k]/episodes.length).toFixed(1);
  return {fitness:+(fit/episodes.length).toFixed(2),successRate:+(succ/episodes.length).toFixed(3),perLevel,compMean};
}
module.exports={runNeuralEpisode,evalGenome,DECIDE_EVERY};
