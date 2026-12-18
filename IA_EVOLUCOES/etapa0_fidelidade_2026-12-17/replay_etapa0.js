'use strict';
// ETAPA0 ciclo1: varredura implementacao replay Teach sala0+grande.
// Uso: node replay_etapa0.js [filtro nomes] [arquivo saida]
const fs=require('fs'),path=require('path');
const{Pool}=require('../v44_um_mundo_por_individuo/pool.js');
const{verificar}=require('./verificador.js');
const BASE=__dirname;
const B={moveScale:1.29,curve:1.5,aimRate:7.87};
const V=[
 {nome:'E0_base_v10_20Hz_weld',exec:{...B,replayHz:20,batMode:'weld'}},
 {nome:'E1_30Hz_weld',exec:{...B,replayHz:30,batMode:'weld'}},
 {nome:'E2_30Hz_composto',exec:{...B,replayHz:30,batMode:'composto'}},
 {nome:'E3_30Hz_cinematico',exec:{...B,replayHz:30,batMode:'cinematico'}},
 {nome:'E4_30Hz_composto_angVel',exec:{...B,replayHz:30,batMode:'composto',agentRot:'angVel'}},
 {nome:'E5_30Hz_weld_angVel',exec:{...B,replayHz:30,batMode:'weld',agentRot:'angVel'}},
 {nome:'E6_30Hz_composto_semSleep',exec:{...B,replayHz:30,batMode:'composto',debSleep:false}},
 {nome:'E7_30Hz_composto_sub2',exec:{...B,replayHz:30,batMode:'composto',substeps:2}},
 {nome:'E8_30Hz_composto_px10',exec:{...B,replayHz:30,batMode:'composto',px:10}},
 {nome:'E9_30Hz_composto_px64',exec:{...B,replayHz:30,batMode:'composto',px:64}},
 {nome:'E10_30Hz_composto_debDens1',exec:{...B,replayHz:30,batMode:'composto',debDensity:1}},
 {nome:'E11_30Hz_composto_debDamp1',exec:{...B,replayHz:30,batMode:'composto',debDamping:1}},
 {nome:'E12_30Hz_composto_debDamp2',exec:{...B,replayHz:30,batMode:'composto',debDamping:2}},
 {nome:'E13_30Hz_composto_debFric001',exec:{...B,replayHz:30,batMode:'composto',debFriction:.01}},
 {nome:'E14_30Hz_composto_debRest001',exec:{...B,replayHz:30,batMode:'composto',debRestitution:.01}},
 {nome:'E15_30Hz_composto_ms100',exec:{moveScale:1.0,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto'}},
 {nome:'E16_30Hz_composto_ms160',exec:{moveScale:1.6,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto'}},
 {nome:'E17_30Hz_composto_aim8_ms125',exec:{moveScale:1.25,curve:1.5,aimRate:8,replayHz:30,batMode:'composto'}},
 {nome:'F1_ms1321_composto',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto'}},
 {nome:'F2_ms1321_soAlvo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',furnitureMode:'soAlvo'}},
 {nome:'F3_ms1321_moveisEstaticos',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',furnitureMode:'estatico'}},
 {nome:'F4_ms1321_moveisSemColAgente',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',furnitureMode:'semColisaoAgente'}},
 {nome:'F5_ms1321_agenteSemDebris',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentSemDebris:true}},
 {nome:'F6_ms1321_semParedesInternas',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',semParedesInternas:true}},
 {nome:'F7_ms1321_soAlvo_semParedes',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',furnitureMode:'soAlvo',semParedesInternas:true}},
 {nome:'F8_ms1321_cinematico_soAlvo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',furnitureMode:'soAlvo'}},
 {nome:'F9_ms1321_weld_soAlvo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'weld',furnitureMode:'soAlvo'}},
 {nome:'F10_ms160_cinematico',exec:{moveScale:1.6,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico'}},
 {nome:'F11_ms160_cinematico_soAlvo',exec:{moveScale:1.6,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',furnitureMode:'soAlvo'}},
 {nome:'F12_ms1321_cinematico_debDens1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',debDensity:1}},
 {nome:'G1_composto_agentDamp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0}},
 {nome:'G2_cinematico_agentDamp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0}},
 {nome:'G3_weld_agentDamp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'weld',agentDamping:0}},
 {nome:'G4_composto_agentDamp0_faceMove',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0,faceSegueMove:true}},
 {nome:'G5_cinematico_agentDamp0_faceMove',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,faceSegueMove:true}},
 {nome:'G6_composto_ms1431',exec:{moveScale:1.431,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto'}},
 {nome:'G7_cinematico_ms1431',exec:{moveScale:1.431,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico'}},
 {nome:'G8_composto_agentDamp0_batOff41',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0,batOffset:41}},
 {nome:'G9_composto_agentDamp0_batOff26',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0,batOffset:26}},
 {nome:'G10_composto_agentDamp0_circulo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0,agentCircle:true}},
 {nome:'G11_cinematico_agentDamp0_soAlvo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,furnitureMode:'soAlvo'}},
 {nome:'G12_composto_agentDamp0_soAlvo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'composto',agentDamping:0,furnitureMode:'soAlvo'}},
 {nome:'H1_kin_debDens1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDensity:1}},
 {nome:'H2_kin_debDens05',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDensity:0.5}},
 {nome:'H3_kin_debDamp1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDamping:1}},
 {nome:'H4_kin_debDamp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDamping:0}},
 {nome:'H5_kin_debDamp2',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDamping:2}},
 {nome:'H6_kin_debFric001',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debFriction:.01}},
 {nome:'H7_kin_debRest001',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debRestitution:.01}},
 {nome:'H8_kin_debDens1Damp1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDensity:1,debDamping:1}},
 {nome:'H9_kin_debDens1Damp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debDensity:1,debDamping:0}},
 {nome:'H10_kin_faceMove_debDamp1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,faceSegueMove:true,debDamping:1}},
 {nome:'H11_kin_faceMove_debDens1Damp1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,faceSegueMove:true,debDensity:1,debDamping:1}},
 {nome:'H12_kin_batOff41',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,batOffset:41}},
 {nome:'H13_kin_batOff26',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,batOffset:26}},
 {nome:'H14_kin_debAngDamp0',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,debAngDamping:0}},
 {nome:'H15_kin_sub2',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,substeps:2}},
 {nome:'H16_kin_px10',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,batMode:'cinematico',agentDamping:0,px:10}},
 {nome:'D1_kin_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'cinematico',diagFaceDemo:true}},
 {nome:'D2_composto_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'composto',diagFaceDemo:true}},
 {nome:'D3_weld_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'weld',diagFaceDemo:true}},
 {nome:'D4_kin_agentDemo_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'cinematico',diagFaceDemo:true,diagAgentDemo:true}},
 {nome:'D5_composto_agentDemo_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'composto',diagFaceDemo:true,diagAgentDemo:true}},
 {nome:'D6_weld_agentDemo_faceDemo',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'weld',diagFaceDemo:true,diagAgentDemo:true}},
 {nome:'D7_kin_agentDemo_faceDemo_debDamp1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'cinematico',diagFaceDemo:true,diagAgentDemo:true,debDamping:1}},
 {nome:'D8_kin_agentDemo_faceDemo_debDens1',exec:{moveScale:1.321,curve:1.5,aimRate:7.87,replayHz:30,agentDamping:0,batMode:'cinematico',diagFaceDemo:true,diagAgentDemo:true,debDensity:1}},
];
function divergencia(e,stepLog){
 let maxA=0,maxB=0,divB=null;
 for(const st of stepLog){const f=e.frames[Math.min(e.frames.length-1,Math.round(st.t*30))];
  maxA=Math.max(maxA,Math.hypot(st.agent[0]-f[0][0],st.agent[1]-f[0][1]));
  const db=Math.hypot(st.box[0]-f[1][0],st.box[1]-f[1][1]);
  maxB=Math.max(maxB,db);if(divB===null&&db>50)divB=st.t;}
 return{maxDivAgentePx:Math.round(maxA),maxDivCaixaPx:Math.round(maxB),divCaixa50pxS:divB};}
(async()=>{
 const teach=JSON.parse(fs.readFileSync(
  path.join(BASE,'../sala_isolada_v43/teach_stride2.json'),'utf8')).episodes;
 const pool=new Pool(2,path.join(BASE,'worker_etapa0.js'),false);
 const out={rotulo:'etapa0_fidelidade_replay_NAO_treino',mundos:2,
  gate:'replay >=7/10 sala0 e grande (meta mesa), 9/10 pedido DeepSeek/ChatGPT',
  variantes:{}};
 const sel=process.argv[2]?V.filter(v=>process.argv[2].split(',').includes(v.nome)):V;
 for(const v of sel){out.variantes[v.nome]={exec:v.exec,salas:{}};
  for(const[g,pred]of[[0,e=>e.category==='door'&&e.door===1],[4,e=>e.category==='big']]){
   const eps=teach.filter(pred).sort((a,b)=>a.id-b.id);
   const jobs=eps.map((e,k)=>({id:k,group:g,individuo:'etapa0_'+v.nome,
    maxS:Math.min(60,Math.ceil(e.frames.length/30)+10),exec:v.exec,stepLog:true,
    replay:{init:{agent:e.frames[0][0].slice(0,2),face:e.frames[0][0][4],
      box:[e.frames[0][1][0],e.frames[0][1][1],e.frames[0][1][4]]},
     actions:e.frames.map(f=>f[2].slice(0,5)),demoState:e.frames.map(f=>[f[0][0],f[0][1],f[0][4]])}}));
   const{results,seconds}=await pool.run(jobs);
   const porDemo=results.map((r,k)=>{const e=eps[k];
    const ver=r.final?verificar(r.final):null;
    return{demoId:e.id,ok:r.ok,erro:r.error||null,t:r.t,
     minCentro:r.minCentro,centroFinal:r.centro,sealedEver:r.sealedEver,
     contato:r.contatoDecisoes,desloc:r.deslocCaixaPx,final:r.final,
     verificador:ver,falsoSucesso:!!(r.ok&&ver&&!ver.sucessoVerificado),
     ...(r.stepLog?divergencia(e,r.stepLog):{})};});
   const sala={ok:porDemo.filter(d=>d.ok).length,total:porDemo.length,
    falso:porDemo.filter(d=>d.falsoSucesso).length,
    minCentro:porDemo.map(d=>d.minCentro),
    maxDivCaixaMediana:[...porDemo.map(d=>d.maxDivCaixaPx)].sort((a,b)=>a-b)[5],
    epsPorMin:+(porDemo.length/seconds*60).toFixed(1),porDemo};
   out.variantes[v.nome].salas[g]=sala;
   console.log('ETAPA0',v.nome,'sala'+g,sala.ok+'/'+sala.total,
    'falso'+sala.falso,'minCentro',JSON.stringify(sala.minCentro),
    'divCaixaMed',sala.maxDivCaixaMediana);}}
 await pool.close();
 const arq=process.argv[3]||'resultado_ciclo1.json';
 fs.writeFileSync(path.join(BASE,arq),JSON.stringify(out,null,1));
 console.log('FIM_ETAPA0',arq);
})().catch(e=>{console.error(e);process.exit(1);});
