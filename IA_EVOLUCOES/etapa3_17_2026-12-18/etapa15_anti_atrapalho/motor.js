// ETAPA15 ANTI-ATRAPALHO (Joao 2026-12-18): cerebro unico todos iguais; reserva temporaria caixa+slot/porta, quem empurra tem preferencia, corredor empurrador->caixa->alvo livre (outros evacuam p/ bolsao/esperam fora), 1 dono por caixa (ajuda so se corredor livre), anti-loop 10s libera reserva+tabu e outro reveza. Sem classe/funcao fixa: reserva nasce/morre pela situacao. Fisica original intacta.
// v35 ENTUPIR DIAGONAL + SEGURAR DENTRO (experimental, append-only; base v34 intacta sem cfg.jamHold): objetivo cobertura/continuidade/gap passavel, slots so comparativo; qualquer caixa qualquer regiao jam atras da barricada (8 regioes baguncadas, frente primeiro), diagonal aceita (nao endireita chosen pos-selo), bots ficam dentro segurando (empurra de volta se chosen recuar >18px ou caixa jam sair da regiao), todos ajudam mesma caixa (helpMode), sem ID->slot, taco credito/corpo zero (fisica intacta), anti-loop 45s. Fisica/mapa/objetos/avaliador selo (topologico+centro<=22) intactos.
// v34 REUNIAO+2CAMADAS+ARCO CURTO (consenso: bots se reunem no comodo, barricada profundidade 2 camadas, orbital arco curto ponta taco contato continuo) base v33 // v33 ORBITAL PONTA (Joao: dar volta encostando taco na PONTA/canto do objeto, contato continuo, nao varrer longe) base v32 // v32 ORBITAL LIVRE (Joao: bot gira em orbita da caixa, taco bate girando, sem cardinal; sem grande especial/emprego/ID-slot/uma-caixa-vez; barricada emergente qualquer caixa na regiao da linha) base v31 // v31 QUALQUER CAIXA QUALQUER SLOT (Joao: sem caixa numerada p/ lugar, sem emprego fixo, todos ajudando; atribuicao dinamica otima caixa-slot + ajuda conjunta) base v30 generica // v30 EQUIPE GENERICA (Joao: todos mesma funcao, sem papeis fixos; coordenador so anti-loop/colisao; selar primeiro fluxo v28; otimizacao exata components/soft/sync) // v28 EQUIPE LINHA (Joao 2026-12-17): 3 bots porta8,21 selador(grande149 v27)+transportador+posicionador; linha atras do selo ate parede oposta oeste: slots 153(451,1376) 154(338,1376) 15(394,1376) 17(282,1376) y=eixo porta. Demo p/ Joao aprovar antes A/B. Fisica/objetos reais intactos.
// v27: ALINHAMENTO CENTRO (ideia Joao 2026-12-17): centro do bot, centro do movel e centro da porta na MESMA linha (duas linhas alinham); contato no centro do movel (forca pelo COM, sem torque); so empurra com erro lateral <=12px, se desalinhar >30px para e realinha. Flag cfg.centerAlign, base v26 intacta sem flag.
// v26: consenso B grande: staging oeste sem mover id17/row22; limpa id153, vertical leste/norte, rotacao ponta sul p/ oeste, sul, final leste. Gates contato/forca/trajetoria. Base v25.
// v25: consenso grande: gate collider/abertura/contato + translacao LESTE vertical face oeste COM -> gira horizontal -> norte -> leste porta. Base v24.
// v24: grande149 extracao SEM varredura (primitivas Sim 2026-12-17):
// corredor norte y1648 face W fixa -> gira lento p/ S -> taco oeste do
// movel empurra LESTE parcial (x~391) -> staging SE face E -> gira p/ W
// -> stroke NW face W fixa: movel vertical -67 descolado. Depois servo
// generico staging->porta. Pivo Joao intacto (so canto parede+travado).
// v23: grandeServo estado: extrai NW, gira ponta norte oeste, push norte torque, push leste porta.
// v22: pivo SO travado COM contato/push real na janela (batOk&&pushOk);
// nav sem contato nao e travado. Pivo na extracao grande nao pula stage.
// v21 PIVOT V2 (Joao 2026-12-17): ponto pivo = SO canto do movel encostado
// na parede (dist canto->tile parede <=8px). Pivo SO se travado: caixa
// <10px na janela watchdog APOS empurrao normal com contato real do taco
// (batContact delta>0) falhar. Taco empurra devagar (30) no canto LIVRE
// oposto ao pivo p/ girar em torno do canto da parede. Sem canto na
// parede ou sem contato = sem pivo (replan normal). Fisica/cenarios v20.
// v20 (2026-12-17): planner fino 16px (nav tile64 nunca alcancava stand:
// agente oscilava/empurrava 30 moveis), staging alinhado eixo do vao,
// mira suave 4rad/s (flip instantaneo do taco girava caixa), approach point.
// Fisica/cenarios/criterio identicos v19. Triagem v19: 52/125.
// v19 (2026-12-16 23:36): correcoes isoladas pos-rebaseline v18 (base/gen10 7/100
// em 20/caso). Servo de empurrao ciente de rotacao: contato fora do centro
// gira caixa, extracao diagonal do grande (taco nao puxa), nav A* cache,
// anti-trava geral, paredes fundidas (mesma geometria, so velocidade).
// v18 (2026-12-16 23:32, visual APROVADO Joao): copia v17 controlador/cenarios,
// fisica trocada p/ Box2D real (planck 1.5.1 vendor/, escala 30px=1m).
// Caixa original gira no proprio eixo: debris dynamic density3 friction1
// restitution0.1 linearDamping5 angularDamping1 fixedRotation=false sleep
// (valores build Two Houses/visual v18). Agente 40x40 density3 fric/rest0.01
// damp5/1 (JSON Human). Taco 12x42 density1 friction0 restitution1 damp1/1
// (JSON bat), soldado a frente do agente, colide SO debris (sem parede/arvore,
// regra Joao), contato fora do centro gera torque real. Falha=0, centro<=22px.
// v17/v16/checkpoints intactos. Numeros v17 (sem rotacao) INVALIDOS p/ v18.
// v17 (2026-12-16): copia v16, correcao porta 14,14: side/recovery anti-trava
// valia so interior ou stage0 (movel grande); agente preso no spawn leste
// (stage99, fora) nunca destravava: 5/7 falhas gen10 batContact0. Agora vale
// tambem movel pequeno fora e longe da porta (>560px). Movel grande intacto
// (gate w/h<=80). Sem geometria inventada, sem gen nova.
// v16 (2026-12-16): copia do v15, correcoes isoladas movel grande + porta 14,14.
// Geometria JSON: id149 128x56 centro(352,1703) fundo1731 encosta parede sul
// (topo tile27=1728); stand oeste antigo x=262 na margem da parede oeste
// (agente raio20, centro min276) + corredor oeste ocupado id15/17 => contato
// taco escolhido 0. Correcao stages: pull leste ate centro448 (corredor row22
// x384-512 exige centro448), pull norte alinhado x448 ate y=porta+22 (parar
// antes de empurrar id153), contorno norte/oeste (370,1287)->(330,1287)->
// (330,y)->stand oeste, empurra leste c/ correcao norte p/ centro do vao.
// Pull = taco atras do movel (face p/ movel, agente recua, contato transfere
// velocidade). Porta 14,14: interior x960-1152 y832-1024, id3 56x56
// centro(997,958), gap fisico norte do movel 34px (896-930), agente 40 passa
// espremido; causas 0%: (a) A* tiles selava unico corredor, planner escolhia
// empurrar leste primeiro; (b) nav longe caia no fallback e travava na parede.
// Correcoes: planner aceita stand interior se agente alcanca tile da porta
// (gap fisico), nav longe rota p/ fora do vao antes da entrada fisica por
// waypoints deslocados p/ lado livre. Falha=0 mantido. Sem gen nova/treino.
// v15 (2026-12-16): copia do v14_motor_taco.js com UMA correcao de pontuacao:
// FALHA = 0 pontos. So selado + centro do vao <=22px pontua (700-14*desvio+300).
// Divergencias estruturais conhecidas registradas (teste mecanica isolado):
//  - movel grande real 128x56 (id149) colado parede: 0/25 anterior e 0/25 gen010.
//  - porta 14,14: 0% (0/25 anterior, 0/25 gen010). Falha estrutural, nao resolvida aqui.
// Fisica/cenarios/objetos inalterados vs v14. Lab dt1/60 AABB sem rotacao, nao Box2D.
// v14 TACO FISICO (visual aprovado Joao 2026-12-16 21:30): taco 12x42 a frente/centro,
// sem colisao parede/arvore, SO contato do taco transfere velocidade ao movel (corpo nao empurra),
// contato atras do movel arrasta p/ fora da parede (pull do visual). Pontos centro ate 1000.
// Base v13/v12 planner/quartos/objetos reais intactos; gen contaminada sem taco NAO usada.
// v12 MOVEIS GRANDES REAIS Etapa12A (ChatGPT backup7 2026-12-16 14:54).
// Base v11 intacta; nova versao: planejador ciente do footprint real
// (128x56 ocupa 2 tiles), descolamento da parede por empurrao de canto
// (stand sul invalido: movel colado na parede sul do quarto 8,21),
// transporte alinhado ate a porta. Cenario/fisica/criterio verbatim.
// Base v9 quartos reais: cenario/fisica/criterio verbatim; muda SO controle.
// Correcoes: (1) sinal da correcao lateral estava invertido (empurrava o
// movel p/ longe do alinhamento; portas 29,42 e 14,14 selavam 0%);
// (2) etapa so conclui com desvio lateral <=28px, senao replana;
// (3) watchdog: movel parado >6s -> replana do estado atual (sem loop
// nav/push de 100s); (4) velocidade cai com distancia restante.
// v9 QUARTOS REAIS — correcao Joao 2026-12-16 14:17.
// SOMENTE cenario que existe no jogo: mapa Two Houses JSON jul/2018
// (35x57, tile 64px, layer walls 315 tiles, layer debris 53 objetos com
// x/y/width/height/gid/rotation EXATOS do JSON, todos soltos/empurraveis).
// NENHUM quarto/parede/movel/caixa inventado, nenhum tamanho arredondado
// p/ tile, nenhuma posicao sorteada de movel. Unica variacao entre
// episodios: ponto do agente dentro da regiao de spawn ORIGINAL do JSON
// (x722 y1936 600x200) e qual porta interna real (gargalo topologico
// parede-nada-parede que desconecta um quarto real). Tempo = preparacao
// original 118s. Humano 40x40 Speed140 damping5 (JSON), taco alcance 30
// sem colisao com parede (regra Joao). Fisica lab dt1/60, NAO Box2D;
// colisao do movel usa AABB width/height exatos (rotacao original fica
// no visual/dados; limitacao declarada, geometria nao inventada).
// Sucesso: flood-fill nao chega da rua/spawn ao interior do quarto
// (porta selada de verdade) E agente dentro do abrigo.
// Anterior: movel mais perto da porta (qualquer um), forca total sempre,
// sem troca se travar. Atual (treinado): so movel que ja esta dentro do
// quarto real, escolha por distancia+tamanho, forca cai perto da porta,
// troca de movel se travar.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const JSON_PATH=path.join(ROOT,'recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json');
const raw=fs.readFileSync(JSON_PATH);
const data=JSON.parse(raw).data,map=data.map;
const W=map.width,H=map.height,T=map.tilewidth;
const layer=n=>map.layers.find(l=>l.name===n);
const wallsData=layer('walls').data,debrisOrig=layer('debris').objects;
const SPAWN=data.variables.spawn.default;
const PREP=data.variables['@timePreoutbreak'].default;
console.assert(W===35&&H===57&&T===64,'mapa nao e Two Houses 35x57 tile64');
console.assert(wallsData.filter(x=>x).length===315,'walls != 315');
console.assert(debrisOrig.length===53,'debris != 53');
const {mulberry32,clamp,dist}=require(path.join(ROOT,'etapa5/etapa5_box_transport_env.js'));
const {Etapa12Agent}=require(path.join(ROOT,'etapa5/etapa12_empurrao.js'));
const v2=JSON.parse(fs.readFileSync(path.join(ROOT,'etapa5/etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
const wallAABBs=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(wallsData[y*W+x])
  wallAABBs.push({x:x*T+32,y:y*T+32,w:T,h:T});
const wallRects=[];{const used=new Set();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!wallsData[y*W+x]||used.has(y*W+x))continue;
    let x2=x;while(x2+1<W&&wallsData[y*W+x2+1]&&!used.has(y*W+x2+1))x2++;
    for(let xx=x;xx<=x2;xx++)used.add(y*W+xx);
    wallRects.push({x:(x+x2+1)*T/2,y:y*T+32,w:(x2-x+1)*T,h:T});}}
const solid=(x,y)=>x<0||y<0||x>=W||y>=H||wallsData[y*W+x]!==0;
// --- detector de portas reais: gargalo que desconecta quarto ---
function components(blocked){
  const comp=new Int32Array(W*H).fill(-1),sizes=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(solid(x,y)||blocked.has(x+','+y)||comp[y*W+x]>=0)continue;
    const id=sizes.length,q=[[x,y]];comp[y*W+x]=id;let n=0;
    while(q.length){const[cx,cy]=q.pop();n++;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=cx+dx,ny=cy+dy;
        if(nx<0||ny<0||nx>=W||ny>=H||solid(nx,ny)||blocked.has(nx+','+ny)||comp[ny*W+nx]>=0)continue;
        comp[ny*W+nx]=id;q.push([nx,ny]);}}
    sizes.push(n);}
  return{comp,sizes};
}
function componentsFast(blocked){ // identico a components(), sem strings/Set (otimizacao exata)
  const comp=new Int32Array(W*H).fill(-1),sizes=[],q=new Int32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k0=y*W+x;
    if(wallsData[k0]!==0||blocked[k0]||comp[k0]>=0)continue;
    const id=sizes.length;let sp=0,n=0;q[sp++]=k0;comp[k0]=id;
    while(sp){const k=q[--sp];n++;const cx=k%W,cy=(k/W)|0;
      if(cx+1<W){const nk=k+1;if(wallsData[nk]===0&&!blocked[nk]&&comp[nk]<0){comp[nk]=id;q[sp++]=nk;}}
      if(cx>0){const nk=k-1;if(wallsData[nk]===0&&!blocked[nk]&&comp[nk]<0){comp[nk]=id;q[sp++]=nk;}}
      if(cy+1<H){const nk=k+W;if(wallsData[nk]===0&&!blocked[nk]&&comp[nk]<0){comp[nk]=id;q[sp++]=nk;}}
      if(cy>0){const nk=k-W;if(wallsData[nk]===0&&!blocked[nk]&&comp[nk]<0){comp[nk]=id;q[sp++]=nk;}}}
    sizes.push(n);}
  return{comp,sizes};}
const baseComp=components(new Set());
const DOORS=[];
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(solid(x,y))continue;
  const L=solid(x-1,y),R=solid(x+1,y),U=solid(x,y-1),D=solid(x,y+1);
  if(!((L&&R)||(U&&D)))continue; // parede-nada-parede
  const f=components(new Set([x+','+y]));
  if(f.sizes.length<=baseComp.sizes.length)continue; // nao desconecta = nao e porta de abrigo
  let small=-1;for(let i=0;i<f.sizes.length;i++)
    if(f.sizes[i]>2&&(small<0||f.sizes[i]<f.sizes[small]))small=i;
  const interiorTiles=[];
  for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++)
    if(f.comp[ty*W+tx]===small)interiorTiles.push([tx,ty]);
  if(interiorTiles.length<8||interiorTiles.length>60)continue;
  DOORS.push({tile:[x,y],x:x*T+32,y:y*T+32,interiorTiles,
    interiorSet:new Set(interiorTiles.map(t=>t[0]+','+t[1]))});
}
DOORS.sort((a,b)=>b.interiorTiles.length-a.interiorTiles.length);
// quartos reais unicos (mesmo interior = mesma porta logica; mantem a maior lista)
const ROOMS=[];const seenInterior=new Set();
for(const d of DOORS){
  const k=[...d.interiorSet].sort().join('|');
  if(seenInterior.has(k))continue;seenInterior.add(k);ROOMS.push(d);
}
// --- simulacao: estado inicial EXATO do JSON ---
function initialState(seed,roomIdx,cfg={}){
  const rnd=mulberry32(seed);const bj=cfg.boxJitter||0;
  const boxes=debrisOrig.map(d=>({id:d.id,gid:d.gid,name:d.name||'',
    x:d.x+(d.id===(cfg.forceId||149)?(rnd()*2-1)*bj:0),y:d.y+(d.id===(cfg.forceId||149)?(rnd()*2-1)*bj:0),
    w:d.width,h:d.height,rotation:(+d.rotation||0)+(d.id===(cfg.forceId||149)?(rnd()*2-1)*(cfg.boxRotJitter||0):0),vx:0,vy:0}));
  const aj=cfg.agentJitter||0;
  const agent={x:SPAWN.x+40+rnd()*(SPAWN.width-80)+(rnd()*2-1)*aj,
               y:SPAWN.y+40+rnd()*(SPAWN.height-80)+(rnd()*2-1)*aj,vx:0,vy:0,face:(rnd()*2-1)*(cfg.faceJitter||0)};
  return{boxes,agent,room:ROOMS[roomIdx%ROOMS.length],t:0,moved:new Set()};
}
const planck=require('../treino_taco_fisico/vendor/planck-1.5.1.js');
const PX=30; // px por metro Box2D
const CAT={WALL:1,DEBRIS:2,AGENT:4,BAT:8};
class Sim{
  constructor(st){
    this.st=st;
    const world=this.world=new planck.World({gravity:new planck.Vec2(0,0)});
    // paredes reais 315 tiles estaticas
    const wallBody=world.createBody({type:'static'});
    for(const w of wallRects) // tiles fundidos em retangulos, geometria identica
      wallBody.createFixture(planck.Box(w.w/2/PX,w.h/2/PX,new planck.Vec2(w.x/PX,w.y/PX),0),
        {friction:1,restitution:0,filterCategoryBits:CAT.WALL,filterMaskBits:CAT.DEBRIS|CAT.AGENT});
    this.bodies=new Map();
    for(const b of st.boxes){
      const body=world.createBody({type:'dynamic',position:new planck.Vec2(b.x/PX,b.y/PX),
        angle:(+b.rotation||0)*Math.PI/180,linearDamping:5,angularDamping:1,
        fixedRotation:false,allowSleep:true});
      body.createFixture(planck.Box(b.w/2/PX,b.h/2/PX),
        {density:3,friction:1,restitution:.1,filterCategoryBits:CAT.DEBRIS,
         filterMaskBits:CAT.WALL|CAT.DEBRIS|CAT.AGENT|CAT.BAT});
      body.setUserData({kind:'debris',id:b.id});
      this.bodies.set(b.id,body);b._body=body;
    }
    const a=st.agent;
    this.agentBody=world.createBody({type:'dynamic',position:new planck.Vec2(a.x/PX,a.y/PX),
      linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:false});
    this.agentBody.createFixture(planck.Box(20/PX,20/PX),
      {density:3,friction:.01,restitution:.01,filterCategoryBits:CAT.AGENT,
       filterMaskBits:CAT.WALL|CAT.DEBRIS|((st.extraAgents&&st.extraAgents.length)?CAT.AGENT:0)});
    this.agentBody.setUserData({kind:'agent'});
    // taco fisico 12x42 a frente (centro +33px), soldado ao agente
    this.batBody=world.createBody({type:'dynamic',position:new planck.Vec2((a.x+33)/PX,a.y/PX),
      linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
    this.batBody.createFixture(planck.Box(21/PX,6/PX),
      {density:1,friction:0,restitution:1,filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
    this.batBody.setUserData({kind:'bat'});
    world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},
      this.agentBody,this.batBody,new planck.Vec2((a.x+33)/PX,a.y/PX)));
    // v28: bots extras (mesmos parametros Human/bat JSON), colisao bot-bot
    this.extraBodies=[];
    for(const ea of (st.extraAgents||[])){
      const eb=world.createBody({type:'dynamic',position:new planck.Vec2(ea.x/PX,ea.y/PX),
        linearDamping:5,angularDamping:1,fixedRotation:false,allowSleep:false});
      eb.createFixture(planck.Box(20/PX,20/PX),
        {density:3,friction:.01,restitution:.01,filterCategoryBits:CAT.AGENT,
         filterMaskBits:CAT.WALL|CAT.DEBRIS|CAT.AGENT});
      eb.setUserData({kind:'agent',idx:ea.idx});
      const bb=world.createBody({type:'dynamic',position:new planck.Vec2((ea.x+33)/PX,ea.y/PX),
        linearDamping:1,angularDamping:1,fixedRotation:false,allowSleep:false});
      bb.createFixture(planck.Box(21/PX,6/PX),
        {density:1,friction:0,restitution:1,filterCategoryBits:CAT.BAT,filterMaskBits:CAT.DEBRIS});
      bb.setUserData({kind:'bat',idx:ea.idx});
      world.createJoint(new planck.WeldJoint({frequencyHz:0,dampingRatio:0},eb,bb,
        new planck.Vec2((ea.x+33)/PX,ea.y/PX)));
      this.extraBodies.push({body:eb,bat:bb});
    }
    st.batTouching=new Set();
    world.on('end-contact',c=>{
      const ua=c.getFixtureA().getBody().getUserData(),ub=c.getFixtureB().getBody().getUserData();
      if(!ua||!ub)return;const kinds=[ua.kind,ub.kind];
      if(kinds.includes('bat')&&kinds.includes('debris'))
        st.batTouching.delete(ua.kind==='debris'?ua.id:ub.id);});
    world.on('begin-contact',c=>{
      const ua=c.getFixtureA().getBody().getUserData(),ub=c.getFixtureB().getBody().getUserData();
      if(!ua||!ub)return;
      const kinds=[ua.kind,ub.kind];
      if(kinds.includes('bat')&&kinds.includes('debris')){
        const id=ua.kind==='debris'?ua.id:ub.id;
        st.batContact=(st.batContact||0)+1;
        if(st.chosenId===id){st.batContactChosen=(st.batContactChosen||0)+1;st.batPush=(st.batPush||0)+1;}
        st.moved.add(id);st.batTouching.add(id);const bi=ua.kind==='bat'?ua.idx:ub.idx;if(bi!=null){st.batContactByBot=st.batContactByBot||{};st.batContactByBot[bi]=(st.batContactByBot[bi]||0)+1;}
      }
    });
    this.sync();
  }
  sync(){
    const a=this.st.agent,ap=this.agentBody.getPosition();
    a.x=ap.x*PX;a.y=ap.y*PX;
    const av=this.agentBody.getLinearVelocity();a.vx=av.x*PX;a.vy=av.y*PX;
    (this.st.extraAgents||[]).forEach((ea,i)=>{const pos=this.extraBodies[i].body.getPosition();
      ea.x=pos.x*PX;ea.y=pos.y*PX;const v=this.extraBodies[i].body.getLinearVelocity();
      ea.vx=v.x*PX;ea.vy=v.y*PX;});
    for(const b of this.st.boxes){
      const body=b._body;
      if(b._synced&&!body.isAwake())continue; // dormindo: pos/angulo nao mudam, vel=0
      const pos=body.getPosition(),vel=body.getLinearVelocity();
      const nx=pos.x*PX,ny=pos.y*PX;
      if(Math.hypot(nx-b.x,ny-b.y)>.5)this.st.moved.add(b.id);
      b.x=nx;b.y=ny;b.vx=vel.x*PX;b.vy=vel.y*PX;
      b.angle=body.getAngle();b.angVel=body.getAngularVelocity();b._synced=true;
    }
  }
  step(cmd,extraCmds){
    const dt=1/60,a=this.st.agent;
    a.face=cmd.face;
    // agente: velocidade alvo cmd (Speed140), gira p/ face (taco soldado gira junto)
    if(cmd.forceMode){
      const vel=this.agentBody.getLinearVelocity(),m=this.agentBody.getMass();
      const k=cmd.forceK||8;
      this.agentBody.applyForceToCenter(new planck.Vec2(
        m*k*(cmd.vx/PX-vel.x),m*k*(cmd.vy/PX-vel.y)),true);
      let da=cmd.face-this.agentBody.getAngle();
      da=Math.atan2(Math.sin(da),Math.cos(da));
      this.agentBody.setAngularVelocity(clamp(da*10,-7,7));
    }else{
      this._v=this._v||new planck.Vec2(0,0);this._v.x=cmd.vx/PX;this._v.y=cmd.vy/PX;
      this.agentBody.setLinearVelocity(this._v);
      this.agentBody.setAngle(cmd.face);
      this.agentBody.setAngularVelocity(0);
    }
    if(extraCmds)extraCmds.forEach((ec,i)=>{if(!ec)return;const ea=this.st.extraAgents[i];ea.face=ec.face;
      this._v=this._v||new planck.Vec2(0,0);this._v.x=ec.vx/PX;this._v.y=ec.vy/PX;
      this.extraBodies[i].body.setLinearVelocity(this._v);
      this.extraBodies[i].body.setAngle(ec.face);this.extraBodies[i].body.setAngularVelocity(0);});
    this.world.step(dt,8,3);
    this.sync();
    this.st.t+=dt;
  }
}
function sealed(st){
  // tile bloqueado se movel real cobre o centro expandido p/ corpo 40
  const blocked=new Uint8Array(W*H);
  for(const b of st.boxes){
    const ca=Math.abs(Math.cos(b.angle||0)),sa=Math.abs(Math.sin(b.angle||0));
    const ew=(b.w*ca+b.h*sa)/2,eh=(b.w*sa+b.h*ca)/2; // extensao rotacionada real
    const x0=Math.floor((b.x-ew-16)/T),x1=Math.floor((b.x+ew+16)/T);
    const y0=Math.floor((b.y-eh-16)/T),y1=Math.floor((b.y+eh+16)/T);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)
      if(Math.abs(x*T+32-b.x)<ew+16&&Math.abs(y*T+32-b.y)<eh+16)
        if(x>=0&&y>=0&&x<W&&y<H)blocked[y*W+x]=1;}
  const f=componentsFast(blocked);
  const spawnTile=[Math.floor((SPAWN.x+SPAWN.width/2)/T),Math.floor((SPAWN.y+SPAWN.height/2)/T)];
  // movel sobre o tile central do spawn nao abre passagem: rua = comp do
  // tile livre mais perto do centro do spawn (antes comp=-1 => sealed=false)
  let streetComp=f.comp[spawnTile[1]*W+spawnTile[0]];
  if(streetComp<0)outer:for(let r=1;r<12;r++)
    for(let y=spawnTile[1]-r;y<=spawnTile[1]+r;y++)
    for(let x=spawnTile[0]-r;x<=spawnTile[0]+r;x++)
      if(x>=0&&y>=0&&x<W&&y<H&&f.comp[y*W+x]>=0){streetComp=f.comp[y*W+x];break outer;}
  const agentTile=Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T);
  const agentInside=st.room.interiorSet.has(agentTile);
  const interiorReached=st.room.interiorTiles.some(([x,y])=>f.comp[y*W+x]===streetComp);
  return{sealed:!interiorReached,agentInside};
}

// --- atual: planejador de empurrao no grid real (tiles 64, paredes/moveis
// reais como bloqueios). Estado = tile do movel + tile do agente (Sokoban).
function blockedSets(st,chosen,door){
  const agentBlocked=new Set(),boxBlocked=new Set();
  for(const b of st.boxes){if(b===chosen)continue;
    if(door&&dist(b,door)>460)continue;
    for(let y=Math.floor((b.y-b.h/2)/T);y<=Math.floor((b.y+b.h/2)/T);y++)
    for(let x=Math.floor((b.x-b.w/2)/T);x<=Math.floor((b.x+b.w/2)/T);x++)
      if(Math.abs(x*T+32-b.x)<b.w/2&&Math.abs(y*T+32-b.y)<b.h/2)
        agentBlocked.add(x+','+y);
    for(let y=Math.floor((b.y-b.h/2)/T);y<=Math.floor((b.y+b.h/2)/T);y++)
    for(let x=Math.floor((b.x-b.w/2)/T);x<=Math.floor((b.x+b.w/2)/T);x++)
      if(Math.abs(x*T+32-b.x)<(b.w+chosen.w)/2-10&&Math.abs(y*T+32-b.y)<(b.h+chosen.h)/2-10)
        boxBlocked.add(x+','+y);}
  return{agentBlocked,boxBlocked};
}
function astarTiles(sx,sy,tx,ty,blocked){
  if(solid(tx,ty)||blocked.has(tx+','+ty))return null;
  const open=[{x:sx,y:sy,g:0,f:0,p:null}],seen=new Map([[sy*W+sx,0]]);
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
    const c=open.splice(bi,1)[0];
    if(c.x===tx&&c.y===ty){const p=[];let n=c;while(n){p.push([n.x,n.y]);n=n.p;}return p.reverse();}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.x+dx,ny=c.y+dy;
      if(solid(nx,ny)||blocked.has(nx+','+ny))continue;
      const g=c.g+1,k=ny*W+nx;if(seen.has(k)&&seen.get(k)<=g)continue;
      seen.set(k,g);open.push({x:nx,y:ny,g,f:g+Math.abs(nx-tx)+Math.abs(ny-ty),p:c});}}
  return null;
}

function aabbLivre(st,chosen,cx,cy,w,h){
  for(let ty=Math.floor((cy-h/2)/T);ty<=Math.floor((cy+h/2)/T);ty++)
  for(let tx=Math.floor((cx-w/2)/T);tx<=Math.floor((cx+w/2)/T);tx++){
    if(!solid(tx,ty))continue;
    const ox=(w/2+32)-Math.abs(cx-(tx*T+32)),oy=(h/2+32)-Math.abs(cy-(ty*T+32));
    if(ox>2&&oy>2)return false;}
  for(const b of st.boxes){if(b===chosen)continue;
    if(Math.abs(cx-b.x)<(w+b.w)/2-4&&Math.abs(cy-b.y)<(h+b.h)/2-4)return false;}
  return true;}
function sokobanPlan(st,chosen,door){
  const{agentBlocked,boxBlocked}=blockedSets(st,chosen,door);
  const start=[Math.round((chosen.x-32)/T),Math.round((chosen.y-32)/T)];
  const goal=door.tile;
  const agentStart=[Math.floor(st.agent.x/T),Math.floor(st.agent.y/T)];
  const key=(b,a)=>b[0]+','+b[1]+'|'+a[0]+','+a[1];
  const open=[{b:start,a:agentStart,g:0,path:[]}];
  const seen=new Set([key(start,agentStart)]);
  while(open.length){
    let bi=0;for(let i=1;i<open.length;i++)
      if(open[i].g+Math.abs(open[i].b[0]-goal[0])+Math.abs(open[i].b[1]-goal[1])<
         open[bi].g+Math.abs(open[bi].b[0]-goal[0])+Math.abs(open[bi].b[1]-goal[1]))bi=i;
    const c=open.splice(bi,1)[0];
    if(c.b[0]===goal[0]&&c.b[1]===goal[1])return c.path;
    if(c.g>40)continue;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const dest=[c.b[0]+dx,c.b[1]+dy],stand=[c.b[0]-dx,c.b[1]-dy];
  const grande=chosen.w>80||chosen.h>80;
      if(grande?!aabbLivre(st,chosen,dest[0]*T+32,dest[1]*T+32,chosen.w,chosen.h)
               :(solid(dest[0],dest[1])||boxBlocked.has(dest[0]+','+dest[1])))continue;
      if(solid(stand[0],stand[1])||agentBlocked.has(stand[0]+','+stand[1]))continue;
      if(grande&&!aabbLivre(st,chosen,stand[0]*T+32,stand[1]*T+32,36,36))continue;
      // alcance do agente: movel solto nao e parede (empurra no caminho);
      // so o movel escolhido bloqueia. Stand ocupado por outro movel ja barrado acima.
      const blocked=new Set();
      for(let by=c.b[1]-1;by<=c.b[1]+1;by++)for(let bx=c.b[0]-1;bx<=c.b[0]+1;bx++)
        if(Math.abs(bx*T+32-(c.b[0]*T+32))<chosen.w/2+10&&
           Math.abs(by*T+32-(c.b[1]*T+32))<chosen.h/2+10)blocked.add(bx+','+by);
      blocked.delete(stand[0]+','+stand[1]); // stand adjacente ao footprint e alcancavel
      if(!astarTiles(c.a[0],c.a[1],stand[0],stand[1],blocked)&&
         !(door.interiorSet.has(stand[0]+','+stand[1])&&
           Math.abs(chosen.x-door.x)<chosen.w/2+54&&Math.abs(chosen.y-door.y)<chosen.h/2+54&&
           astarTiles(c.a[0],c.a[1],goal[0],goal[1],blocked)))continue; // movel sobre o vao: gap fisico, tiles selam, corpo passa de lado
      const na=c.b,nk=key(dest,na);
      if(seen.has(nk))continue;seen.add(nk);
      open.push({b:dest,a:na,g:c.g+1,path:c.path.concat([{dir:[dx,dy],dest,stand}])});
    }
  }
  return null;
}

// --- planner fino 16px p/ agente (corpo 40): paredes+debris rotacionados
const FG=32,FW=Math.ceil(W*T/FG),FH=Math.ceil(H*T/FG);
const wallFine=new Uint8Array(FW*FH);
for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
  const cx=x*FG+16,cy=y*FG+16;
  if(solid(Math.floor(cx/T),Math.floor(cy/T)))wallFine[y*FW+x]=1;}
const softBaseCount=new Uint8Array(FW*FH);
for(let y=0;y<FH;y++)for(let x=0;x<FW;x++)if(wallFine[y*FW+x])
  for(let yy=Math.max(0,y-1);yy<=Math.min(FH-1,y+1);yy++)
  for(let xx=Math.max(0,x-1);xx<=Math.min(FW-1,x+1);xx++)softBaseCount[yy*FW+xx]++;
function finePath(st,chosen,tx,ty,margin){
  const blocked=new Uint8Array(wallFine);const soft=new Float32Array(FW*FH);
  for(const b of st.boxes){if(Math.hypot(b.x-st.agent.x,b.y-st.agent.y)>900&&Math.hypot(b.x-tx,b.y-ty)>500)continue;
    const ca=Math.cos(b.angle||0),sa=Math.sin(b.angle||0);
    const mg=b===chosen?24:6;
    const ew=b.w/2+mg,eh=b.h/2+mg,rad=Math.hypot(ew,eh);
    const x0=Math.max(0,Math.floor((b.x-rad)/FG)),x1=Math.min(FW-1,Math.floor((b.x+rad)/FG));
    const y0=Math.max(0,Math.floor((b.y-rad)/FG)),y1=Math.min(FH-1,Math.floor((b.y+rad)/FG));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const dx=x*FG+16-b.x,dy=y*FG+16-b.y;
      const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
      if(Math.abs(lx)<ew&&Math.abs(ly)<eh){
        if(b===chosen||st.navHard)blocked[y*FW+x]=1;else soft[y*FW+x]=8;}}}
  const sx=clamp(Math.floor(st.agent.x/FG),0,FW-1),sy=clamp(Math.floor(st.agent.y/FG),0,FH-1);
  let gx=clamp(Math.floor(tx/FG),0,FW-1),gy=clamp(Math.floor(ty/FG),0,FH-1);
  blocked[sy*FW+sx]=0;
  if(blocked[gy*FW+gx]){let found=false;
    for(let r=1;r<10&&!found;r++)for(let yy=gy-r;yy<=gy+r&&!found;yy++)
      for(let xx=gx-r;xx<=gx+r;xx++)
        if(xx>=0&&yy>=0&&xx<FW&&yy<FH&&!blocked[yy*FW+xx]){gx=xx;gy=yy;found=true;break;}
    if(!found)return null;}
  const gScore=new Float32Array(FW*FH).fill(1e9),came=new Int32Array(FW*FH).fill(-1);
  const heap=[[Math.hypot(gx-sx,gy-sy),sx,sy]];gScore[sy*FW+sx]=0;const closed=new Uint8Array(FW*FH);
  const pushH=(f,x,y)=>{heap.push([f,x,y]);let i=heap.length-1;
    while(i>0){const par=(i-1)>>1;if(heap[par][0]<=heap[i][0])break;
      [heap[par],heap[i]]=[heap[i],heap[par]];i=par;}};
  const popH=()=>{const top=heap[0],last=heap.pop();
    if(heap.length){heap[0]=last;let i=0;
      for(;;){let l=2*i+1,r=l+1,m=i;
        if(l<heap.length&&heap[l][0]<heap[m][0])m=l;
        if(r<heap.length&&heap[r][0]<heap[m][0])m=r;
        if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}
    return top;};
  while(heap.length){
    const[,cx,cy]=popH();if(closed[cy*FW+cx])continue;closed[cy*FW+cx]=1;
    if(cx===gx&&cy===gy){const pts=[];let k=cy*FW+cx;
      while(k>=0){pts.push({x:(k%FW)*FG+16,y:Math.floor(k/FW)*FG+16});k=came[k];}
      pts.reverse();pts.push({x:tx,y:ty});return pts;}
    for(const[dx,dy,cost]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){
      const nx=cx+dx,ny=cy+dy;
      if(nx<0||ny<0||nx>=FW||ny>=FH||blocked[ny*FW+nx])continue;
      if(dx&&dy&&(blocked[cy*FW+nx]||blocked[ny*FW+cx]))continue;
      const g=gScore[cy*FW+cx]+cost*(1+soft[ny*FW+nx]),k=ny*FW+nx;
      if(g<gScore[k]){gScore[k]=g;came[k]=cy*FW+cx;
        pushH(g+Math.hypot(gx-nx,gy-ny),nx,ny);}}}
  return null;
}
function runAtual(seed,roomIdx,cfgIn,trace){
  const st=initialState(seed,roomIdx,cfgIn);
  if(cfgIn.teamLine){const nb=Math.max(2,Math.min(4,cfgIn.teamBots||3));
   st.extraAgents=[
    {idx:1,role:'transportador',x:clamp(st.agent.x-90,762,1282),y:st.agent.y,face:0},
    {idx:2,role:'posicionador',x:clamp(st.agent.x+90,762,1282),y:st.agent.y,face:0},
    {idx:3,role:'ajudante',x:clamp(st.agent.x,762,1282),y:st.agent.y+70,face:0}].slice(0,nb-1);}
  const sim=new Sim(st),door=st.room;
  let cfg=cfgIn;
  if(cfgIn.hybridServo){
    const v20case=(door.tile[0]===8&&door.tile[1]===21)||(door.tile[0]===29&&door.tile[1]===42);
    cfg=v20case?{...cfgIn,entryPhase:1,standOff:(door.tile[0]===8?(cfgIn.g24Stand821||34):(door.tile[0]===29?38:cfgIn.standOff)),
        cornerPivot:cfgIn.pivotV2?1:((door.tile[0]===29)?1:cfgIn.cornerPivot),pivotSign:1}
      :{...cfgIn,pushMax:112,pushGain:1.4,latMax:55,latGain:2,faceRate:3.2,
        noAlign:1,noFine:1,sokobanWp:1,watchdogT:7,entryPhase:0,cornerPivot:cfgIn.pivotV2?1:cfgIn.cornerPivot};
  }
  const inside=st.boxes.filter(b=>door.interiorSet.has(Math.floor(b.x/T)+','+Math.floor(b.y/T)))
    .sort((a,b)=>(dist(a,door)+cfg.sizeW*(Math.abs(a.w-64)+Math.abs(a.h-64)))-
                  (dist(b,door)+cfg.sizeW*(Math.abs(b.w-64)+Math.abs(b.h-64))));
  let chosen=null,plan=null;
  if(cfg.forceId){chosen=st.boxes.find(b=>b.id===cfg.forceId);plan=sokobanPlan(st,chosen,door)||[];}
  else{const scored=inside.map(b=>{let block=0;
      for(const o of st.boxes){if(o===b)continue;
        const vx=door.x-b.x,vy=door.y-b.y,L2=vx*vx+vy*vy||1;
        let t=((o.x-b.x)*vx+(o.y-b.y)*vy)/L2;t=clamp(t,0,1);
        const px=b.x+vx*t,py=b.y+vy*t;
        if(Math.hypot(o.x-px,o.y-py)<(o.w+b.w)/2)block++;}
      return{b,block,score:block*400+dist(b,door)};}).sort((a,b)=>a.score-b.score);
    for(const c of scored){plan=sokobanPlan(st,c.b,door);if(plan||cfg.directChoice){chosen=c.b;plan=plan||[];break;}}
    if(!chosen&&scored.length){chosen=scored[0].b;plan=[];}}
  if(!chosen)return{ok:false,pontos:0,t:0,door:door.tile,chosenId:inside[0]?inside[0].id:-1,
    chosenSize:inside[0]?[inside[0].w,inside[0].h]:[0,0],moved:0,semPlano:true};
  st.chosenId=chosen.id;
  // --- v28 equipe: selador=agent principal, transportador+posicionador extras ---
  const TEAM_SLOTS={153:[442,1376],154:[280,1376],15:[334,1386],17:[388,1366]};
  const SLOT_POS=cfgIn.twoLayers?[[442,1348],[442,1404],[386,1348],[386,1404]]:[[442,1376],[280,1376],[334,1386],[388,1366]]; // 2 camadas: frente x442 + tras x386, 2 de largura, qualquer caixa // posicoes apenas, SEM id dono
  // v35 jam: regioes (nao slots perfeitos) atras da barricada, frente/diagonal primeiro, camadas baguncadas atras
  const JAM_POS=[[458,1342],[458,1410],[430,1376],[398,1338],[398,1414],[362,1376],[330,1346],[330,1406]];
  const TARGET_POS=cfgIn.jamHold?JAM_POS:SLOT_POS;
  const fillTol=cfgIn.jamHold?34:20;
  const jamMetrics=()=>{ // cobertura/gap na abertura da porta (y1344..1408), amostragem 2px, caixa rotacionada real
    const coverAt=(x)=>{let cov=0,gap=0,run=0;
      for(let y=1345;y<=1407;y+=2){let hit=false;
        for(const b of st.boxes){const ca=Math.cos(-(b.angle||0)),sa=Math.sin(-(b.angle||0));
          const dx=x-b.x,dy=y-b.y,lx=dx*ca-dy*sa,ly=dx*sa+dy*ca;
          if(Math.abs(lx)<=b.w/2&&Math.abs(ly)<=b.h/2){hit=true;break;}}
        if(hit){cov+=2;run=0;}else{run+=2;gap=Math.max(gap,run);}}
      return{coberturaPct:Math.round(100*cov/64),gapPx:gap};};
    const extras=st.boxes.filter(b=>b.id!==chosen.id&&b.x>=280&&b.x<=505&&Math.abs(b.y-1376)<=72);
    const frente=extras.filter(b=>b.x>=405).length,tras=extras.filter(b=>b.x<405).length;
    let ang=Math.abs(((chosen.angle||0)*180/Math.PI)%180);if(ang>90)ang=180-ang;
    const bots=team?(team.allBots||team.bots):[];
    return{porta:coverAt(544),atras:coverAt(478),extrasAtras:extras.length,
      camadaFrente:frente,camadaTras:tras,camadasCompletas:(frente>=2&&tras>=2)?1:0,
      chosenAngleDeg:Math.round(ang),diagonal:(ang>=15&&ang<=75)?1:0,
      botsSegurando:bots.filter(b=>Math.hypot(b.ea.x-544,b.ea.y-1376)<=210&&b.ea.x<544).length,
      seloFinal:sealed(st).sealed?1:0};};
  const team=cfgIn.teamLine?{phase:0,sealT:null,sealLost:0,lineDoneT:null,
    bots:[
      {ea:st.extraAgents[0],role:'trabalhador1',park:{x:288,y:1440},parkEnd:{x:394,y:1560},
       tasks:[{id:17,via:[[400,1507]],slot:[400,1507]},{id:17,via:[[416,1440]]},{id:15,via:[[416,1507],[416,1376]]}],ti:0,cmd:{vx:0,vy:0,face:0},navCache:null,navT:-9,navKey:'',pushLatch:false,taskT:0},
      {ea:st.extraAgents[1],role:'trabalhador2',park:{x:352,y:1472},parkEnd:{x:448,y:1248},
       tasks:[{id:153}],ti:0,cmd:{vx:0,vy:0,face:0},navCache:null,navT:-9,navKey:'',pushLatch:false,taskT:0},
      {ea:st.extraAgents[2],role:'trabalhador3',park:{x:416,y:1472},parkEnd:{x:320,y:1248},
       tasks:[{id:154}],ti:0,cmd:{vx:0,vy:0,face:0},navCache:null,navT:-9,navKey:'',pushLatch:false,taskT:0}].slice(0,st.extraAgents.length)}:null;
  if(team)team.seladorBot={ea:st.agent,role:'trabalhador0',park:{x:464,y:1608},parkEnd:{x:464,y:1608},
    tasks:[{id:154}],ti:0,cmd:{vx:0,vy:0,face:0},navCache:null,navT:-9,navKey:'',pushLatch:false,taskT:0};
  if(team&&cfgIn.antiTrap){ // bolsões norte, longe da rota sul/leste da grande; evacuação dinâmica tira daí se precisar
    const parks=[{x:288,y:1440},{x:352,y:1472},{x:704,y:1504}]; // 4o bot espera FORA da porta: quarto cheio = atrapalho
    team.bots.forEach((b,i)=>{b.park=parks[i]||parks[0];b.parkEnd=parks[i]||parks[0];});}
  if(team&&cfgIn.genericTeam){ // todos mesma funcao: fila compartilhada, coordenador so anti-loop/colisao
    team.allBots=[team.seladorBot,...team.bots];
    team.queue=[{id:17,via:[[400,1507]],slot:[400,1507]},{id:17,via:[[416,1440]]},
      {id:15,via:[[416,1507],[416,1376]]},{id:153},{id:154}];
    team.tabu=new Map();team.coord={claims:0,swaps:0,yields:0,loops:0};
    for(const b of team.allBots){b.task=null;b.viaIdx=0;b.progT=0;b.progBest=1e18;b.yieldUntil=0;}
  }
  const teamInfo=()=>team?{phase:team.phase,sealT:team.sealT,sealLost:team.sealLost,
    slots:cfgIn.anyBox?Object.fromEntries(SLOT_POS.map((sl,i)=>{let bb=null,bd=1e18;
        for(const b of st.boxes){if(b.id===chosen.id)continue;const d=Math.hypot(b.x-sl[0],b.y-sl[1]);if(d<bd){bd=d;bb=b;}}
        return['slot'+i,{slot:sl,boxId:bb?bb.id:null,pos:bb?[Math.round(bb.x),Math.round(bb.y)]:null,
          dist:Math.round(bd),angleDeg:bb?Math.round((bb.angle||0)*180/Math.PI):null}];}))
      :Object.fromEntries(Object.entries(TEAM_SLOTS).map(([id,sl])=>{const b=st.boxes.find(x=>x.id==id);
      return[id,{slot:sl,pos:[Math.round(b.x),Math.round(b.y)],
        dist:Math.round(Math.hypot(b.x-sl[0],b.y-sl[1])),angleDeg:Math.round((b.angle||0)*180/Math.PI)}];})),
    slotsOk:cfgIn.anyBox?SLOT_POS.filter(sl=>st.boxes.some(b=>b.id!==chosen.id&&Math.hypot(b.x-sl[0],b.y-sl[1])<=20)).length
      :Object.entries(TEAM_SLOTS).filter(([id,sl])=>{const b=st.boxes.find(x=>x.id==id);
      return Math.hypot(b.x-sl[0],b.y-sl[1])<=20;}).length,
    assign:team.assign?Object.fromEntries(team.assign):null,jam:jamMetrics(),
    linhaRegiao:st.boxes.filter(b=>b.id!==chosen.id&&Math.abs(b.y-1376)<=34&&b.x>=250&&b.x<=472).length,
    batContactByBot:st.batContactByBot||{},tipStats:st.tipStats?{n:st.tipStats.n,encostadoPct:Math.round(100*st.tipStats.encostado/Math.max(1,st.tipStats.n)),distMedia:+(st.tipStats.somaDist/Math.max(1,st.tipStats.n)).toFixed(1),voltasMax:+st.tipStats.voltas.toFixed(2)}:null,
    bots:(team.allBots||team.bots).map(b=>({role:b.role,task:b.task?b.task.id:(b.tasks[b.ti]?b.tasks[b.ti].id:null),pos:[Math.round(b.ea.x),Math.round(b.ea.y)]})),coord:team.coord||null}:null;
  const navExtra=(bot,target)=>{
    const ea=bot.ea;
    if(team.phase===0){ // entry tile64 (config que selou na 1a run v28)
      const key=Math.floor(target.x/T)+','+Math.floor(target.y/T);
      if(!bot.navCache||key!==bot.navKey||st.t-bot.navT>1.5){
        bot.navKey=key;bot.navT=st.t;
        const blocked=new Set();
        for(const b of st.boxes){
          const ca=Math.abs(Math.cos(b.angle||0)),sa=Math.abs(Math.sin(b.angle||0));
          const ew=(b.w*ca+b.h*sa)/2+26,eh=(b.w*sa+b.h*ca)/2+26;
          for(let y=Math.floor((b.y-eh)/T);y<=Math.floor((b.y+eh)/T);y++)
          for(let x=Math.floor((b.x-ew)/T);x<=Math.floor((b.x+ew)/T);x++)
            if(Math.abs(x*T+32-b.x)<ew&&Math.abs(y*T+32-b.y)<eh)blocked.add(x+','+y);}
        blocked.delete(Math.floor(ea.x/T)+','+Math.floor(ea.y/T));
        let gx=Math.floor(target.x/T),gy=Math.floor(target.y/T);
        if(blocked.has(gx+','+gy)||solid(gx,gy)){
          outer:for(let r=1;r<5;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++)
            if(!blocked.has(xx+','+yy)&&!solid(xx,yy)){gx=xx;gy=yy;break outer;}}
        bot.navCache=astarTiles(Math.floor(ea.x/T),Math.floor(ea.y/T),gx,gy,blocked)
          ||astarTiles(Math.floor(ea.x/T),Math.floor(ea.y/T),gx,gy,new Set());}
      let wp=target;
      if(dist(ea,target)>=70&&bot.navCache&&bot.navCache.length>1){
        while(bot.navCache.length>1&&dist(ea,{x:bot.navCache[0][0]*T+32,y:bot.navCache[0][1]*T+32})<30)
          bot.navCache.shift();
        if(bot.navCache.length>1)wp={x:bot.navCache[0][0]*T+32,y:bot.navCache[0][1]*T+32};}
      const d=dist(ea,wp)||1;
      let face=Math.atan2(wp.y-ea.y,wp.x-ea.x);
      let nb=null,nd=1e9;for(const b of st.boxes){const dd=dist(ea,b);if(dd<nd){nd=dd;nb=b;}}
      if(nb&&nd<95)face=Math.atan2(ea.y-nb.y,ea.x-nb.x);
      const sp=dist(ea,target)<60?70:140;
      return{vx:(wp.x-ea.x)/d*sp,vy:(wp.y-ea.y)/d*sp,face};}
    const key=Math.round(target.x/24)+','+Math.round(target.y/24);
    if(!bot.navCache||key!==bot.navKey||st.t-bot.navT>2.5){
      bot.navKey=key;bot.navT=st.t;
      // A* fino 32px, todos moveis reais bloqueiam (margem corpo), sem clipar taco
      const blocked=new Uint8Array(wallFine);const newBlocked=[];
      for(const b of st.boxes){
        const ca=Math.cos(b.angle||0),sa=Math.sin(b.angle||0);
        const ew=b.w/2+24,eh=b.h/2+24,rad=Math.hypot(ew,eh);
        const x0=Math.max(0,Math.floor((b.x-rad)/FG)),x1=Math.min(FW-1,Math.floor((b.x+rad)/FG));
        const y0=Math.max(0,Math.floor((b.y-rad)/FG)),y1=Math.min(FH-1,Math.floor((b.y+rad)/FG));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const dx=x*FG+16-b.x,dy=y*FG+16-b.y;
          const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
          if(Math.abs(lx)<ew&&Math.abs(ly)<eh&&!blocked[y*FW+x]){blocked[y*FW+x]=1;newBlocked.push(y*FW+x);}}}
      const sx=clamp(Math.floor(ea.x/FG),0,FW-1),sy=clamp(Math.floor(ea.y/FG),0,FH-1);
      let gx=clamp(Math.floor(target.x/FG),0,FW-1),gy=clamp(Math.floor(target.y/FG),0,FH-1);
      blocked[sy*FW+sx]=0;
      if(blocked[gy*FW+gx]){let found=false;
        for(let r=1;r<10&&!found;r++)for(let yy=gy-r;yy<=gy+r&&!found;yy++)
          for(let xx=gx-r;xx<=gx+r;xx++)
            if(xx>=0&&yy>=0&&xx<FW&&yy<FH&&!blocked[yy*FW+xx]){gx=xx;gy=yy;found=true;break;}}
      const softCount=new Uint8Array(softBaseCount); // exato: soft=2.5*contagem vizinhos bloqueados
      for(const k of newBlocked){const bx=k%FW,by=(k/FW)|0;
        for(let yy=Math.max(0,by-1);yy<=Math.min(FH-1,by+1);yy++)
        for(let xx=Math.max(0,bx-1);xx<=Math.min(FW-1,bx+1);xx++)softCount[yy*FW+xx]++;}
      const gS=new Float32Array(FW*FH).fill(1e9),came=new Int32Array(FW*FH).fill(-1);
      const heap=[[Math.hypot(gx-sx,gy-sy),sx,sy]];gS[sy*FW+sx]=0;
      const closed=new Uint8Array(FW*FH);let path=null;
      const pushH=(f,x,y)=>{heap.push([f,x,y]);let i=heap.length-1;
        while(i>0){const par=(i-1)>>1;if(heap[par][0]<=heap[i][0])break;
          [heap[par],heap[i]]=[heap[i],heap[par]];i=par;}};
      const popH=()=>{const top=heap[0],last=heap.pop();
        if(heap.length){heap[0]=last;let i=0;
          for(;;){let l=2*i+1,r=l+1,m=i;
            if(l<heap.length&&heap[l][0]<heap[m][0])m=l;
            if(r<heap.length&&heap[r][0]<heap[m][0])m=r;
            if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}
        return top;};
      while(heap.length){
        const[,cx,cy]=popH();if(closed[cy*FW+cx])continue;closed[cy*FW+cx]=1;
        if(cx===gx&&cy===gy){path=[];let k=cy*FW+cx;
          while(k>=0){path.push({x:(k%FW)*FG+16,y:Math.floor(k/FW)*FG+16});k=came[k];}
          path.reverse();break;}
        for(const[dx,dy,cost]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){
          const nx=cx+dx,ny=cy+dy;
          if(nx<0||ny<0||nx>=FW||ny>=FH||blocked[ny*FW+nx])continue;
          if(dx&&dy&&(blocked[cy*FW+nx]||blocked[ny*FW+cx]))continue;
          const g=gS[cy*FW+cx]+cost*(1+2.5*softCount[ny*FW+nx]),k=ny*FW+nx;
          if(g<gS[k]){gS[k]=g;came[k]=cy*FW+cx;pushH(g+Math.hypot(gx-nx,gy-ny),nx,ny);}}}
      bot.navCache=path;
    }
    let wp=target;
    if(dist(ea,target)>=55&&bot.navCache&&bot.navCache.length>1){
      while(bot.navCache.length>1&&dist(ea,bot.navCache[0])<26)bot.navCache.shift();
      wp=bot.navCache[Math.min(2,bot.navCache.length-1)];}
    const d=dist(ea,wp)||1;
    let face=Math.atan2(wp.y-ea.y,wp.x-ea.x);
    let nb=null,nd=1e9;for(const b of st.boxes){const dd=dist(ea,b);if(dd<nd){nd=dd;nb=b;}}
    if(nb&&nd<95)face=Math.atan2(ea.y-nb.y,ea.x-nb.x); // taco longe dos moveis no transito
    const sp=dist(ea,target)<70?38:140;
    let vx=(wp.x-ea.x)/d*sp,vy=(wp.y-ea.y)/d*sp;
    for(const o of [st.agent,...(st.extraAgents||[])]){
      if(o===ea)continue;const dd=dist(ea,o);
      if(team.phase>=1&&dd<76){const sgn=(ea.idx||1)%2?1:-1; // desvio lateral anti head-on
        vx+=(-vy/(sp||1))*95*sgn+(ea.x-o.x)/(dd||1)*40;
        vy+=(vx/(sp||1))*0+((wp.x-ea.x)/d)*95*sgn+(ea.y-o.y)/(dd||1)*40;}}
    return{vx,vy,face};
  };
  const segDist=(p,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,L2=vx*vx+vy*vy||1;
    let t=((p.x-a.x)*vx+(p.y-a.y)*vy)/L2;t=clamp(t,0,1);
    return Math.hypot(p.x-(a.x+vx*t),p.y-(a.y+vy*t));};
  const antiTrapCmd=(bot)=>{
    if(!cfgIn.antiTrap||!team)return null;
    const ea=bot.ea,segs=[];
    return null; // evacuacao testada e morta: fugir mexendo caixas piorou (0 selos); anti-atrapalho = esperar fora do corredor + reserva
    if(false){for(const o of team.allBots){if(o===bot||!o.task||o.task.helper)continue;
      const bx=st.boxes.find(b=>b.id===o.task.id);if(!bx)continue;
      const prio=o.pushLatch||(st.batTouching&&st.batTouching.has(bx.id));
      if(prio||bot.task&&bot.task.helper)segs.push([o.ea,bx],[bx,{x:o.task.slot[0],y:o.task.slot[1]}]);}}
    const intruso=segs.some(([a,b])=>segDist(ea,a,b)<42);
    const pertoBot=team.allBots&&team.allBots.some(o=>o!==bot&&dist(ea,o.ea)<52&&
      (o.pushLatch||team.phase===0));
    if(!intruso&&!pertoBot)return null;
    // bolsão mais seguro: longe dos corredores, caixas, paredes e outros bots
    const cand=[{x:288,y:1328},{x:288,y:1440},{x:288,y:1552},{x:448,y:1448},{x:480,y:1660}];
    let best=null,bs=-1e18;
    for(const c of cand){if(solid(Math.floor(c.x/T),Math.floor(c.y/T)))continue;
      let score=Math.min(...segs.map(([a,b])=>segDist(c,a,b)),220);
      for(const b of st.boxes)score=Math.min(score,Math.hypot(c.x-b.x,c.y-b.y)-Math.max(b.w,b.h)/2);
      for(const o of (team.allBots||team.bots))if(o!==bot)score=Math.min(score,dist(c,o.ea));
      score-=dist(ea,c)*.25;
      if(score>bs){bs=score;best=c;}}
    if(!best||dist(ea,best)<24)return{vx:0,vy:0,face:ea.face||0};
    team.coord=team.coord||{};team.coord.evacuacoes=(team.coord.evacuacoes||0)+1;
    return navExtra(bot,best);};
  const teamBotCmd=(bot)=>{
    const ea=bot.ea;
    if(cfgIn.antiTrap&&!(bot.task&&!bot.task.helper&&bot.pushLatch)){
      const at=antiTrapCmd(bot);if(at)return at;}
    if(cfgIn.genericTeam&&team.phase>=1&&bot.yieldUntil&&st.t<bot.yieldUntil&&bot.yieldCmd)return bot.yieldCmd;
    // anti-trava bot extra: sem mover 2s querendo mover -> desvio lateral .9s
    if(team.phase>=1&&bot.sideUntil&&st.t<bot.sideUntil&&bot.sideCmd)return bot.sideCmd;
    if(!bot.ref||st.t-bot.refT>=2){
      if(team.phase>=1&&!cfgIn.tipOrbit&&bot.ref&&dist(ea,bot.ref)<8&&bot.wantMove){
        bot.sideSign=-(bot.sideSign||1);bot.navCache=null;
        const f=ea.face||0;
        bot.sideCmd={vx:Math.cos(f+bot.sideSign*Math.PI/2)*130,
                     vy:Math.sin(f+bot.sideSign*Math.PI/2)*130,face:f};
        bot.sideUntil=st.t+.9;bot.ref={x:ea.x,y:ea.y};bot.refT=st.t;
        return bot.sideCmd;}
      bot.ref={x:ea.x,y:ea.y};bot.refT=st.t;}
    if(team.phase===0){ // entra e estaciona dentro do quarto, fora da rota do selador
      if(team.bots.every(b=>dist(b.ea,b.park)<30))team.botsParked=true;
      if(dist(ea,bot.park)<24)return{vx:0,vy:0,face:cfgIn.antiTrap?Math.PI:Math.PI/2};
      return navExtra(bot,bot.park);}
    if(cfgIn.meetRoom&&!cfgIn.jamHold&&team.phase>=1&&!team.met){ // reuniao no comodo pos-selo, depois dispersa
      const spots=[{x:384,y:1520},{x:320,y:1520},{x:448,y:1520},{x:384,y:1590}];
      const idx=team.allBots?team.allBots.indexOf(bot):0;
      if(team.allBots.every((b,i)=>dist(b.ea,spots[i]||spots[0])<34)||st.t-(team.sealT||0)>16)team.met=true;
      else return navExtra(bot,spots[idx]||spots[0]);}
    if(cfgIn.genericTeam&&!bot.task){
      if(cfgIn.jamHold&&team.phase>=1){ // SEGURAR DENTRO: fica atras da barricada, taco p/ porta
        const idx=team.allBots?team.allBots.indexOf(bot):0;
        const hold={x:392,y:1376+(idx-1)*64};
        if(dist(ea,hold)<26)return{vx:0,vy:0,face:0};
        return navExtra(bot,hold);}
      if(dist(ea,bot.parkEnd)<24)return{vx:0,vy:0,face:Math.PI/2};
      return navExtra(bot,bot.parkEnd);}
    if(cfgIn.jamHold&&team.phase>=1&&chosen.x<door.x-18&&ea.x<chosen.x+30){
      // barricada recuou: TODOS empurram o mesmo movel grande de volta p/ porta (segurar)
      const idx=team.allBots?team.allBots.indexOf(bot):0;
      const want={x:chosen.x-Math.max(chosen.w,chosen.h)/2-46,y:clamp(chosen.y+(idx-1)*44,1260,1692)};
      if(dist(ea,want)>42)return navExtra(bot,want);
      return{vx:64,vy:clamp((chosen.y-ea.y)*1.2,-40,40),face:0};}
    if(!cfgIn.genericTeam&&bot.ti>=bot.tasks.length){
      if(dist(ea,bot.parkEnd)<24)return{vx:0,vy:0,face:Math.PI/2};
      return navExtra(bot,bot.parkEnd);}
    const task=cfgIn.genericTeam?bot.task:bot.tasks[bot.ti],boxId=task.id,box=st.boxes.find(b=>b.id===boxId);
    if(task.waitTeamTi!=null&&team.bots[0].ti<task.waitTeamTi){
      if(dist(ea,bot.parkEnd)<24)return{vx:0,vy:0,face:Math.PI/2};
      return navExtra(bot,bot.parkEnd);}
    const slot=task.slot||TEAM_SLOTS[boxId];
    bot.viaIdx=bot.viaIdx||0;
    let target=slot;
    if(task.via&&bot.viaIdx<task.via.length){
      target=task.via[bot.viaIdx];
      if(Math.hypot(box.x-target[0],box.y-target[1])<=26){bot.viaIdx++;bot.pushLatch=false;bot.navCache=null;
        target=(task.via&&bot.viaIdx<task.via.length)?task.via[bot.viaIdx]:slot;}}
    const dSlot=Math.hypot(box.x-target[0],box.y-target[1]);
    if((!task.via||bot.viaIdx>=task.via.length)&&Math.hypot(box.x-slot[0],box.y-slot[1])<=(cfgIn.jamHold?30:15)){
      if(cfgIn.genericTeam){bot.task=null;bot.progBest=1e18;}
      else bot.ti++;
      bot.viaIdx=0;bot.pushLatch=false;bot.navCache=null;bot.taskT=st.t;
      return{vx:0,vy:0,face:ea.face||0};}
    let dir={x:(target[0]-box.x)/(dSlot||1),y:(target[1]-box.y)/(dSlot||1)};
    if(box.y<1300&&box.x<362)dir={x:.72,y:-.69}; // bolso NW por posicao, nao id // 154 canto NW: primeiro leste pela parede norte
    const perp={x:-dir.y,y:dir.x};
    const half=Math.abs(dir.x)*box.w/2+Math.abs(dir.y)*box.h/2;
    let stand={x:clamp(box.x-dir.x*(half+42),284,484),y:clamp(box.y-dir.y*(half+42),1240,1692)};
    if(task.helper)stand={x:clamp(stand.x+perp.x*task.helper,284,484),y:clamp(stand.y+perp.y*task.helper,1240,1692)};
    if(task.extract==='sw1')stand={x:300,y:1580};
    if(task.extract==='sw2')stand={x:300,y:1660};
    if(box.y<1300&&box.x<362)stand={x:284,y:1325};
    
    const behind=(ea.x-box.x)*-dir.x+(ea.y-box.y)*-dir.y;
    const lat=Math.abs((ea.x-box.x)*perp.x+(ea.y-box.y)*perp.y);
    const customStand=!!task.extract||(box.y<1300&&box.x<362);
    if(!bot.pushLatch&&(dist(ea,stand)<27||(behind>half+16&&lat<40)))bot.pushLatch=true;
    if(bot.pushLatch&&!customStand&&(behind<half-14||lat>74))bot.pushLatch=false;
    if(bot.pushLatch&&customStand&&dist(ea,stand)>110)bot.pushLatch=false;
    const ratchetEast=!!task.extract||(box.y<1300&&box.x<362);
    if(ratchetEast){ // golpes repetidos SW->NE: +~12px leste/golpe (micro-teste Box2D)
      bot.ratchet=bot.ratchet||{stage:'nav',t0:0};
      const start={x:Math.max(276,box.x-24),y:box.y+56};
      if(bot.ratchet.stage==='nav'){
        if(dist(ea,start)<22){bot.ratchet.stage='push';bot.ratchet.t0=st.t;}
        else return navExtra(bot,start);}
      if(bot.ratchet.stage==='push'){
        if(st.t-bot.ratchet.t0>1.5||ea.x>box.x+52){bot.ratchet.stage='return';bot.navCache=null;}
        else return{vx:50,vy:-40,face:Math.PI/2};}
      if(bot.ratchet.stage==='return'){
        const via={x:ea.x,y:box.y+96};
        if(ea.y<box.y+82)return navExtra(bot,via);
        bot.ratchet.stage='nav';bot.navCache=null;
        return navExtra(bot,start);}
    }
    if(cfgIn.tipOrbit&&(!task.extract||bot.viaIdx>=(task.via?task.via.length:0))&&!(cfgIn.tipFine&&dSlot<45)){
      // VOLTA NA PONTA: ponta do taco (54px do centro do bot) fica ENCOSTADA num canto
      // fixo da caixa; bot da a volta inteira em torno desse canto (phi avanca continuo,
      // nunca pendulo/varredura longe). Lento empurrando a favor do alvo, rapido na
      // metade desfavoravel da volta. Qualquer caixa, ajuda conjunta (canto oposto).
      if(cfgIn.tipOrbit===3){
        // ARCO CURTO: bot oscila em arco atras da caixa, ponta do taco encostada
        // no perimetro/ponta, contato continuo, sem volta inteira nem varredura longe.
        const R=Math.max(box.w,box.h)/2+(cfgIn.tipR||44);
        if(!bot.tip||bot.tip.boxId!==boxId||bot.tip.mode!==3)
          bot.tip={boxId,mode:3,phase:task.helper?Math.PI:0,voltas:0,approxT:st.t,lastT:st.t};
        const tip=bot.tip,phi0=Math.atan2(-dir.y,-dir.x),A=cfgIn.arcAmp||.5;
        const phi=phi0+Math.sin(tip.phase)*A;
        const want={x:clamp(box.x+Math.cos(phi)*R,262,506),y:clamp(box.y+Math.sin(phi)*R,1218,1714)};
        if(dist(ea,want)>80&&st.t-tip.approxT<8)return navExtra(bot,want);
        const dtc=Math.min(.2,Math.max(0,st.t-(tip.lastT??st.t)));tip.lastT=st.t;
        if(dist(ea,want)<=55)tip.phase+=(cfgIn.arcRate||.6)*dtc;
        tip.voltas=Math.abs(tip.phase)/(2*Math.PI);
        const phi2=phi0+Math.sin(tip.phase)*A;
        const want2={x:clamp(box.x+Math.cos(phi2)*R,262,506),y:clamp(box.y+Math.sin(phi2)*R,1218,1714)};
        const face=phi2+Math.PI;
        const tipPos={x:ea.x+Math.cos(ea.face||face)*54,y:ea.y+Math.sin(ea.face||face)*54};
        const ca2=Math.cos(-(box.angle||0)),sa2=Math.sin(-(box.angle||0));
        const lx=(tipPos.x-box.x)*ca2-(tipPos.y-box.y)*sa2,ly=(tipPos.x-box.x)*sa2+(tipPos.y-box.y)*ca2;
        const td=Math.hypot(Math.max(Math.abs(lx)-box.w/2,0),Math.max(Math.abs(ly)-box.h/2,0));
        st.tipStats=st.tipStats||{n:0,encostado:0,somaDist:0,voltas:0};
        st.tipStats.n++;st.tipStats.somaDist+=td;if(td<=8)st.tipStats.encostado++;
        st.tipStats.voltas=Math.max(st.tipStats.voltas,tip.voltas);
        bot.pushLatch=true;
        const dphi=Math.cos(tip.phase)*A*(cfgIn.arcRate||.6);
        let vx=(want2.x-ea.x)*4+(-Math.sin(phi2))*dphi*R+dir.x*(cfgIn.arcPush||30);
        let vy=(want2.y-ea.y)*4+(Math.cos(phi2))*dphi*R+dir.y*(cfgIn.arcPush||30);
        const vm=Math.hypot(vx,vy);if(vm>135){vx*=135/vm;vy*=135/vm;}
        return{vx,vy,face};
      }
      if(cfgIn.tipOrbit===2){
        // VOLTA AO REDOR DO OBJETO: bot circula o centro, ponta do taco (54px)
        // desliza encostada no perimetro passando pelas pontas/cantos, volta inteira
        // continua. R=metade maior+52 => ponta chega na face/canto. Lento a favor.
        const R=Math.max(box.w,box.h)/2+(cfgIn.tipR||52);
        if(!bot.tip||bot.tip.boxId!==boxId||bot.tip.mode!==2)
          bot.tip={boxId,mode:2,phi:null,sign:1,voltas:0,off:task.helper?Math.PI/2:0};
        const tip=bot.tip;
        if(tip.phi==null){tip.phi=Math.atan2(ea.y-box.y,ea.x-box.x)-tip.off;tip.lastT=st.t;tip.approxT=st.t;}
        const want={x:clamp(box.x+Math.cos(tip.phi+tip.off)*R,262,506),
                    y:clamp(box.y+Math.sin(tip.phi+tip.off)*R,1218,1714)};
        if(dist(ea,want)>78&&st.t-tip.approxT<8)return navExtra(bot,want);
        const dtc=Math.min(.2,Math.max(0,st.t-(tip.lastT??st.t)));tip.lastT=st.t;
        const fav=-(Math.cos(tip.phi+tip.off)*dir.x+Math.sin(tip.phi+tip.off)*dir.y);
        const w=tip.sign*(fav>0?(cfgIn.tipFav||.35):(cfgIn.tipUnfav||1.1))*(dist(ea,want)>40?.45:1);
        tip.phi+=w*dtc;tip.voltas+=Math.abs(w*dtc)/(2*Math.PI);
        const want2={x:clamp(box.x+Math.cos(tip.phi+tip.off)*R,262,506),
                     y:clamp(box.y+Math.sin(tip.phi+tip.off)*R,1218,1714)};
        const face=tip.phi+tip.off+Math.PI;
        const tipPos={x:ea.x+Math.cos(ea.face||face)*54,y:ea.y+Math.sin(ea.face||face)*54};
        const ca2=Math.cos(-(box.angle||0)),sa2=Math.sin(-(box.angle||0));
        const lx=(tipPos.x-box.x)*ca2-(tipPos.y-box.y)*sa2,ly=(tipPos.x-box.x)*sa2+(tipPos.y-box.y)*ca2;
        const td=Math.hypot(Math.max(Math.abs(lx)-box.w/2,0),Math.max(Math.abs(ly)-box.h/2,0));
        st.tipStats=st.tipStats||{n:0,encostado:0,somaDist:0,voltas:0};
        st.tipStats.n++;st.tipStats.somaDist+=td;if(td<=8)st.tipStats.encostado++;
        st.tipStats.voltas=Math.max(st.tipStats.voltas,tip.voltas);
        bot.pushLatch=true;
        let vx=(want2.x-ea.x)*3.2+(-Math.sin(tip.phi+tip.off))*w*R;
        let vy=(want2.y-ea.y)*3.2+(Math.cos(tip.phi+tip.off))*w*R;
        const vm=Math.hypot(vx,vy);if(vm>135){vx*=135/vm;vy*=135/vm;}
        return{vx,vy,face};
      }
      const D=cfgIn.tipD||50; // centro bot -> canto; ponta taco 54 => ~4px pressao/contato
      if(!bot.tip||bot.tip.boxId!==boxId){
        const sgn=task.helper?1:-1;let bc=null,bs=-1e18;
        for(const sx of[-1,1])for(const sy of[-1,1]){
          const ca=Math.cos(box.angle||0),sa=Math.sin(box.angle||0);
          const rx=sx*box.w/2*ca-sy*box.h/2*sa,ry=sx*box.w/2*sa+sy*box.h/2*ca;
          const score=-(rx*dir.x+ry*dir.y)+sgn*(rx*perp.x+ry*perp.y)*.6;
          if(score>bs){bs=score;bc={sx,sy};}}
        bot.tip={boxId,sx:bc.sx,sy:bc.sy,phi:null,sign:task.helper?-1:1,voltas:0};}
      const tip=bot.tip,ca=Math.cos(box.angle||0),sa=Math.sin(box.angle||0);
      const corner={x:box.x+tip.sx*box.w/2*ca-tip.sy*box.h/2*sa,
                    y:box.y+tip.sx*box.w/2*sa+tip.sy*box.h/2*ca};
      if(tip.phi==null){ // aproxima ate encostar a ponta no canto, ai comeca a volta
        const want={x:corner.x-dir.x*D,y:corner.y-dir.y*D};
        tip.approxT=tip.approxT??st.t;
        if(dist(ea,want)>20&&dist(ea,corner)>72&&st.t-tip.approxT<6)return navExtra(bot,want);
        tip.phi=Math.atan2(ea.y-corner.y,ea.x-corner.x);tip.lastT=st.t;}
      const dtc=Math.min(.2,Math.max(0,st.t-(tip.lastT??st.t)));tip.lastT=st.t;
      const ux=-Math.cos(tip.phi),uy=-Math.sin(tip.phi); // direcao do empurrao (bot->canto)
      const fav=ux*dir.x+uy*dir.y;
      const want0={x:clamp(corner.x+Math.cos(tip.phi)*D,262,506),y:clamp(corner.y+Math.sin(tip.phi)*D,1218,1714)};
      if(dist(ea,want0)>75)return navExtra(bot,want0); // nao da volta longe: volta so encostado
      const w=tip.sign*(fav>0?(cfgIn.tipFav||.45):(cfgIn.tipUnfav||1.6))*(dist(ea,want0)>38?.45:1);
      tip.phi+=w*dtc;tip.voltas+=Math.abs(w*dtc)/(2*Math.PI);
      const want={x:clamp(corner.x+Math.cos(tip.phi)*D,262,506),
                  y:clamp(corner.y+Math.sin(tip.phi)*D,1218,1714)};
      const face=tip.phi+Math.PI; // taco apontado p/ canto: ponta no canto
      // metrica contato ponta-canto (amostra a cada comando, ~0.1s)
      const tipPos={x:ea.x+Math.cos(ea.face||face)*54,y:ea.y+Math.sin(ea.face||face)*54};
      const td=Math.hypot(tipPos.x-corner.x,tipPos.y-corner.y);
      st.tipStats=st.tipStats||{n:0,encostado:0,somaDist:0,voltas:0};
      st.tipStats.n++;st.tipStats.somaDist+=td;if(td<=10)st.tipStats.encostado++;
      st.tipStats.voltas=Math.max(st.tipStats.voltas,tip.voltas);
      bot.pushLatch=true;
      let vx=(want.x-ea.x)*3.2+(-Math.sin(tip.phi))*w*D;
      let vy=(want.y-ea.y)*3.2+(Math.cos(tip.phi))*w*D;
      const vm=Math.hypot(vx,vy);if(vm>135){vx*=135/vm;vy*=135/vm;}
      return{vx,vy,face};
    }
    if(!bot.pushLatch)return navExtra(bot,stand);
    const sp=clamp(dSlot*1.25,18,56);
    const latCorr=clamp(((stand.x-ea.x)*perp.x+(stand.y-ea.y)*perp.y)*2.0,-42,42);
    return{vx:dir.x*sp+perp.x*latCorr,vy:dir.y*sp+perp.y*latCorr,
      face:Math.atan2(dir.y,dir.x)};
  };
      const coordinator=()=>{ // so anti-loop/colisao/atribuicao; nao empurra, nao muda fisica
    if(!cfgIn.genericTeam||!team||team.phase<1)return;
    // anti-loop: caixa sem progresso ao slot 22s -> libera, tabu bot:caixa, yield
    for(const bot of team.allBots){
      if(!bot.task||bot.task.helper)continue;
      const box=st.boxes.find(b=>b.id===bot.task.id),slot=bot.task.slot||TEAM_SLOTS[bot.task.id];
      const d=Math.hypot(box.x-slot[0],box.y-slot[1]);
      if(!bot.progPos||Math.hypot(box.x-bot.progPos.x,box.y-bot.progPos.y)>10||d<bot.progBest-8){
        bot.progBest=Math.min(bot.progBest,d);bot.progT=st.t;bot.progPos={x:box.x,y:box.y};}
      else if(st.t-bot.progT>(cfgIn.jamHold?45:90)&&st.t-(bot.taskT||0)>(cfgIn.jamHold?45:90)){
        team.tabu.set(bot.role+':'+bot.task.id,st.t+(cfgIn.antiTrap?20:45));team.coord.revezamentos=(team.coord.revezamentos||0)+1;team.coord.loops++;team.coord.swaps++;
        team.queue.unshift(bot.task);bot.task=null;bot.pushLatch=false;bot.navCache=null;bot.progBest=1e18;
        const f=bot.ea.face||0;bot.yieldCmd={vx:Math.cos(f+Math.PI/2)*120,vy:Math.sin(f+Math.PI/2)*120,face:f};
        bot.yieldUntil=st.t+1.1;team.coord.yields++;}}
    if(cfgIn.anyBox){
      // QUALQUER caixa -> QUALQUER slot: permutacao otima (custo caixa->slot + bot livre->caixa),
      // reatribui so slots livres; slot preenchido por QUALQUER caixa fica protegido.
      const pool=st.boxes.filter(b=>b.id!==chosen.id&&door.interiorSet.has(Math.floor(b.x/T)+','+Math.floor(b.y/T)));
      const filled=new Set(),usedBox=new Set();
      TARGET_POS.forEach((sl,i)=>{let bb=null,bd=1e18;for(const b of pool){const d=Math.hypot(b.x-sl[0],b.y-sl[1]);if(d<bd){bd=d;bb=b;}}
        if(bb&&bd<=fillTol&&!usedBox.has(bb.id)){filled.add(i);usedBox.add(bb.id);}});
      team.filledSlots=filled;
      const freeSlots=TARGET_POS.map((sl,i)=>i).filter(i=>!filled.has(i));
      const freeBoxes=pool.filter(b=>!usedBox.has(b.id));
      // tarefas atuais invalidas se slot preenchido / caixa ja em outro slot
      for(const bot of team.allBots){if(bot.task&&(filled.has(bot.task.slotIdx)||usedBox.has(bot.task.id))){
        bot.task=null;bot.pushLatch=false;bot.navCache=null;}}
      const claimedSlots=new Set(team.allBots.filter(b=>b.task&&!b.task.helper).map(b=>b.task.slotIdx));
      const claimedBoxes=new Set(team.allBots.filter(b=>b.task).map(b=>b.task.id));
      const openSlots=freeSlots.filter(i=>!claimedSlots.has(i));
      const openBoxes=freeBoxes.filter(b=>!claimedBoxes.has(b.id));
      const freeBots=team.allBots.filter(b=>!b.task);
      if(openSlots.length&&openBoxes.length&&freeBots.length){
        // melhor par (bot,caixa,slot) global, repete p/ cada bot livre
        for(const bot of freeBots){
          let best=null,bc=1e18;
          for(const i of openSlots){if(claimedSlots.has(i))continue;
            for(const b of openBoxes){if(claimedBoxes.has(b.id))continue;
              const tabu=(team.tabu.get(bot.role+':'+b.id)||0)>st.t?100000:0;
              let cruz=0;if(cfgIn.antiTrap)for(const o of team.allBots){
                if(o===bot||!o.task||o.task.helper)continue;
                const ob=st.boxes.find(x=>x.id===o.task.id);if(!ob)continue;
                if(Math.hypot(b.x-ob.x,b.y-ob.y)<120)cruz+=500;}
              const cost=cruz+Math.hypot(b.x-TARGET_POS[i][0],b.y-TARGET_POS[i][1])
                +0.6*dist(bot.ea,b)+tabu+(cfgIn.jamHold?i*28:0)
                +(b.y>1450&&b.x<330?60:0)+(b.y<1300&&b.x<362?60:0); // bolsos custam extra, qualquer caixa
              if(cost<bc){bc=cost;best={i,b};}}}
          if(best&&bc<100000){
            const b=best.b,sl=TARGET_POS[best.i];
            // extracao por REGIAO da caixa (nao id): bolso SW -> via leste; bolso NW ratchet automatico
            let via=null,extract=null;
            if(b.x<330&&b.y>1560){via=[[400,1507],[416,1440]];extract='sw2';}
            else if(b.x<330&&b.y>1450){via=[[416,1507],[416,1376]];extract='sw1';}
            bot.task={id:b.id,slot:sl,slotIdx:best.i,via,extract};
            bot.viaIdx=0;bot.pushLatch=false;bot.navCache=null;bot.taskT=st.t;bot.progT=st.t;bot.progBest=1e18;
            claimedSlots.add(best.i);claimedBoxes.add(b.id);team.coord.claims++;
            team.assign=team.assign||new Map();team.assign.set(best.i,b.id);}}}
      // AJUDA CONJUNTA: bot livre sem caixa propria ajuda caixa em andamento (offset lateral),
      // preferindo a mais longe do slot; sai se abrir tarefa propria (acima tem prioridade)
      if(cfgIn.helpMode){
        for(const bot of team.allBots){
          if(bot.task)continue;
          const mains=team.allBots.filter(o=>o!==bot&&o.task&&!o.task.helper);
          if(!mains.length)continue;
          mains.sort((a,b2)=>{const da=Math.hypot(st.boxes.find(x=>x.id===a.task.id).x-a.task.slot[0],st.boxes.find(x=>x.id===a.task.id).y-a.task.slot[1]);
            const db=Math.hypot(st.boxes.find(x=>x.id===b2.task.id).x-b2.task.slot[0],st.boxes.find(x=>x.id===b2.task.id).y-b2.task.slot[1]);return db-da;});
          const m=mains[0];
          bot.task={...m.task,helper:(cfgIn.helpMode===2?44:-44),via:null,extract:null};
          bot.viaIdx=0;bot.pushLatch=false;bot.navCache=null;bot.taskT=st.t;bot.progT=st.t;bot.progBest=1e18;
          team.coord.helps=(team.coord.helps||0)+1;}}
      // helper nao conta p/ anti-loop nem conclui slot sozinho: se main sumiu, libera
      for(const bot of team.allBots){if(bot.task&&bot.task.helper&&
        !team.allBots.some(o=>o!==bot&&o.task&&!o.task.helper&&o.task.id===bot.task.id))bot.task=null;}
    }else{
    }
    // colisao: bots <64px, o de maior indice sai da frente (yield lateral 0.6s)
    for(let i=0;i<team.allBots.length;i++)for(let j=i+1;j<team.allBots.length;j++){
      const a=team.allBots[i],b=team.allBots[j];
      if(dist(a.ea,b.ea)<(cfgIn.antiTrap?58:40)&&st.t>b.yieldUntil&&!b.pushLatch&&(cfgIn.antiTrap||!b.task)){ // quem nao empurra sai da frente
        const f=b.ea.face||0;b.yieldCmd={vx:Math.cos(f-Math.PI/2)*120,vy:Math.sin(f-Math.PI/2)*120,face:f};
        b.yieldUntil=st.t+.6;team.coord.yields++;}}
  };
  const grande=chosen.w>80||chosen.h>80;
  const initPos={x:chosen.x,y:chosen.y};
  let minY=chosen.y,maxDisp=0,transporte=false,replans=0;
  const metrics=()=>({retiradaParede:minY<=initPos.y-70,transporte,
    alinhamentoFinal:Math.abs(chosen.y-door.y)<=28,
    deslocamentoMax:Math.round(maxDisp),minY:Math.round(minY),
    posInicial:[Math.round(initPos.x),Math.round(initPos.y)],
    posFinal:[Math.round(chosen.x),Math.round(chosen.y)],
    centroDist:Math.round(Math.hypot(chosen.x-door.x,chosen.y-door.y)),
    anguloDeg:Math.round(((chosen.angle||0)*180/Math.PI)%360),
    batContact:st.batContactChosen||0,batPush:st.batPush||0,stageTimeouts:[],pivots,pivotGateRejected,pivotWallCorner,pivotRej,
    alignPushTicks,alignLatMed:alignPushTicks?+(alignLatSum/alignPushTicks).toFixed(1):null,alignMaxLat:Math.round(alignMaxLat),alignRealigns});
  // waypoints: plano sokoban (tiles) -> centros; grande: extracao + corredor real
  const icx=door.interiorTiles.reduce((a,t)=>a+t[0]*T+32,0)/door.interiorTiles.length;
  const icy=door.interiorTiles.reduce((a,t)=>a+t[1]*T+32,0)/door.interiorTiles.length;
  const axisX=Math.abs(icx-door.x)>=Math.abs(icy-door.y);
  const inDir={x:axisX?Math.sign(icx-door.x):0,y:axisX?0:Math.sign(icy-door.y)};
  const staging={x:door.x+inDir.x*170,y:door.y+inDir.y*170};
  let waypoints;
  if(grande)waypoints=cfg.grandeEast?[{x:480,y:1600},{x:480,y:door.y},{x:door.x,y:door.y}]:[staging,{x:door.x,y:door.y}];
  else if(cfg.sokobanWp){waypoints=plan.map(p=>({x:p.dest[0]*T+32,y:p.dest[1]*T+32}));
    if(!waypoints.length||dist(waypoints[waypoints.length-1],door)>10)
      waypoints.push({x:door.x,y:door.y});}
  else waypoints=cfg.stagingWp?[staging,{x:door.x,y:door.y}]:[{x:door.x,y:door.y}];
  let wi=0,mode='nav',cmd={vx:0,vy:0,face:0};
  let extractStage=grande?0:9,extractT=0;
  let g24Phase=0,g24T=0,g24Face=Math.PI;
  let navCache=null,navCacheT=-9,navTargetKey='';
  let agRef=null,agRefT=0,sideUntil=0,sideSign=1;
  let boxRef={x:chosen.x,y:chosen.y},boxRefT=0,offsetFlip=1,pivotUntil=0,pivots=0;
  let batRef=0,pivotGateRejected=0,pivotWallCorner=null,pivotFreeOff=0,batWindow=false,pushWindow=false,pivotRej={noWall:0,noBat:0,noPush:0};
  const wallCorners=()=>{const ca=Math.cos(chosen.angle||0),sa=Math.sin(chosen.angle||0),out=[];
    for(const[lx,ly]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      const px=chosen.x+(lx*chosen.w/2)*ca-(ly*chosen.h/2)*sa;
      const py=chosen.y+(lx*chosen.w/2)*sa+(ly*chosen.h/2)*ca;
      let md=1e9;
      for(let ty=Math.floor(py/T)-1;ty<=Math.floor(py/T)+1;ty++)
      for(let tx=Math.floor(px/T)-1;tx<=Math.floor(px/T)+1;tx++){
        if(!solid(tx,ty))continue;
        const dx=Math.max(tx*T-px,0,px-(tx+1)*T),dy=Math.max(ty*T-py,0,py-(ty+1)*T);
        md=Math.min(md,Math.hypot(dx,dy));}
      if(md<=8)out.push({lx,ly,x:px,y:py,dist:md});}
    return out;};
  let prevFace=0,servoLatch=0;
  let alignPushTicks=0,alignLatSum=0,alignRealigns=0,alignMaxLat=0,centerlineLatch=false,centerlineT=0,centerlineCooldown=0;
  const smoothFace=(want)=>{let da=want-prevFace;
    da=Math.atan2(Math.sin(da),Math.cos(da));
    prevFace+=clamp(da,-(cfg.faceRate||.4),(cfg.faceRate||.4));return prevFace;};

  let tileCache=null,tileKey='',tileT=-9;
  const navCmdTile=(target)=>{
    const key=Math.floor(target.x/T)+','+Math.floor(target.y/T);
    if(!tileCache||key!==tileKey||st.t-tileT>1.2){
      tileKey=key;tileT=st.t;
      const blocked=new Set();
      for(const b of st.boxes){
        const ca=Math.abs(Math.cos(b.angle||0)),sa=Math.abs(Math.sin(b.angle||0));
        const mg=b===chosen?40:24;const ew=(b.w*ca+b.h*sa)/2+mg,eh=(b.w*sa+b.h*ca)/2+mg;
        for(let y=Math.floor((b.y-eh)/T);y<=Math.floor((b.y+eh)/T);y++)
        for(let x=Math.floor((b.x-ew)/T);x<=Math.floor((b.x+ew)/T);x++)
          if(Math.abs(x*T+32-b.x)<ew&&Math.abs(y*T+32-b.y)<eh)blocked.add(x+','+y);}
      blocked.delete(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T));
      let gx=Math.floor(target.x/T),gy=Math.floor(target.y/T);
      if(blocked.has(gx+','+gy)||solid(gx,gy)){
        outer:for(let r=1;r<5;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++)
          if(!blocked.has(xx+','+yy)&&!solid(xx,yy)){gx=xx;gy=yy;break outer;}}
      tileCache=astarTiles(Math.floor(st.agent.x/T),Math.floor(st.agent.y/T),gx,gy,blocked);
      if(!tileCache)tileCache=astarTiles(Math.floor(st.agent.x/T),Math.floor(st.agent.y/T),gx,gy,new Set());
    }
    let wp=target;
    if(dist(st.agent,target)>=75&&tileCache&&tileCache.length>1){
      while(tileCache.length>1&&dist(st.agent,{x:tileCache[0][0]*T+32,y:tileCache[0][1]*T+32})<30)
        tileCache.shift();
      if(tileCache.length>1)wp={x:tileCache[0][0]*T+32,y:tileCache[0][1]*T+32};
    }
    const d=dist(st.agent,wp)||1;
    return{vx:(wp.x-st.agent.x)/d*140,vy:(wp.y-st.agent.y)/d*140,
      face:smoothFace(Math.atan2(wp.y-st.agent.y,wp.x-st.agent.x))};
  };
  const navCmd=(target)=>{
    if(cfg.noFine||(!cfg.fineOnly&&dist(st.agent,chosen)>350))return navCmdTile(target);
    const key=Math.round(target.x/24)+','+Math.round(target.y/24);
    if(!navCache||((key!==navTargetKey||st.t-navCacheT>3)&&st.t-navCacheT>1)){
      navTargetKey=key;navCacheT=st.t;
      navCache=finePath(st,chosen,target.x,target.y,cfg.navMargin||26);
      if(!navCache)navCache=finePath(st,chosen,target.x,target.y,12);
    }
    let wp=target;
    if(dist(st.agent,target)>=55&&navCache&&navCache.length>1){
      while(navCache.length>1&&dist(st.agent,navCache[0])<26)navCache.shift();
      wp=navCache[Math.min(2,navCache.length-1)];
    }
    const d=dist(st.agent,wp)||1;
    const nearBox=dist(st.agent,chosen)<(cfg.batNavDist||300);
    return{vx:(wp.x-st.agent.x)/d*140,vy:(wp.y-st.agent.y)/d*140,
      face:smoothFace(nearBox?Math.atan2(st.agent.y-chosen.y,st.agent.x-chosen.x)
        :Math.atan2(wp.y-st.agent.y,wp.x-st.agent.x))};
  };
  for(let s=0;s<(cfg.teamLine?(cfg.teamTime||240):PREP)*60;s++){
    if(s%6===0&&!(team&&team.phase===0&&!team.botsParked&&st.t<0)){
      // anti-trava agente (qualquer lugar): sem mover 2s em nav -> desvio lateral
      if(mode==='nav'&&st.t>sideUntil){
        if(!agRef||st.t-agRefT>=2){
          if(agRef&&dist(st.agent,agRef)<8&&st.t>4){sideSign*=-1;sideUntil=st.t+.9;navCache=null;st.navHard=!st.navHard;}
          agRef={x:st.agent.x,y:st.agent.y};agRefT=st.t;}}
      // watchdog caixa: sem mover 7s empurrando -> recua, inverte offset, replana
      if(st.t-boxRefT>=(cfg.watchdogT||3.5)){
        const movedBox=dist(chosen,boxRef);boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;
        const batDelta=(st.batContactChosen||0)-batRef;batRef=st.batContactChosen||0;const batOk=batDelta>0||batWindow;const pushOk=pushWindow||extractStage<9;batWindow=false;pushWindow=false;
        if(movedBox<10&&st.t>8&&!(grande&&(cfg.grandeV25||cfg.grandeV26)&&g24Phase>=10)&&(extractStage>=9||(cfg.pivotV2&&grande&&extractStage>=1))){
          let pivotOk=!(grande&&(cfg.grandeServo||cfg.grandeV25||cfg.grandeV26))&&cfg.cornerPivot&&st.t>pivotUntil&&pivots<8&&(!cfg.pivotV2||dist(st.agent,chosen)<220);
          if(pivotOk&&cfg.pivotV2){
            const wc=wallCorners();
            // SO travado apos empurrao normal c/ contato falhar + canto na parede
            if(!wc.length){pivotOk=false;pivotGateRejected++;if(!wc.length)pivotRej.noWall++;else pivotRej.noPush++;}
            else{pivotWallCorner=[wc[0].lx,wc[0].ly];}
          }
          if(pivotOk){pivots++;pivotUntil=st.t+4;mode='nav';navCache=null;
            if(grande&&extractStage<9&&cfg.pivotSkipExtract){extractStage=9;waypoints=[staging,{x:door.x,y:door.y}];wi=0;}}
          else{offsetFlip*=-1;mode='nav';navCache=null;replans++;}
          if(dist(chosen,door)<130){ // encunhado no vao: recua p/ dentro e reaproxima
            const cx=door.interiorTiles.reduce((a,t)=>a+t[0]*T+32,0)/door.interiorTiles.length;
            const cy=door.interiorTiles.reduce((a,t)=>a+t[1]*T+32,0)/door.interiorTiles.length;
            const ix=Math.abs(cx-door.x)>=Math.abs(cy-door.y)?Math.sign(cx-door.x):0;
            const iy=ix?0:Math.sign(cy-door.y);
            waypoints=[{x:door.x+ix*150,y:door.y+iy*150},{x:door.x,y:door.y}];wi=0;}
          if(!grande&&cfg.sokobanWp){const np=sokobanPlan(st,chosen,door);
            if(np&&np.length){waypoints=np.map(p=>({x:p.dest[0]*T+32,y:p.dest[1]*T+32}));
              waypoints.push({x:door.x,y:door.y});wi=0;}}
          else if(!grande&&dist(chosen,door)>=130){waypoints=cfg.stagingWp?[staging,{x:door.x,y:door.y}]:[{x:door.x,y:door.y}];wi=0;}
          if(replans>20&&!(team&&team.phase>=1))break;
        }}
      if(grande&&cfg.grandeV24&&g24Phase<(cfg.grandeV26?60:(cfg.grandeV25?24:9))){
        g24T+=.1;
        const goto24=(tx,ty,face,sp)=>{const dx=tx-st.agent.x,dy=ty-st.agent.y,d=Math.hypot(dx,dy)||1;
          if(g24Phase>=10){let da=face-prevFace;da=Math.atan2(Math.sin(da),Math.cos(da));
            prevFace+=clamp(da,-.22,.22);}else prevFace=face;
          return{cmd:{vx:dx/d*Math.min(sp,Math.max(30,d*2.5)),vy:dy/d*Math.min(sp,Math.max(30,d*2.5)),face:prevFace},d};};
        const adv=(p)=>{g24Phase=p;g24T=0;};
        if(g24Phase===0){ // entra quarto, corredor leste
          const inside=door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T));
          if(inside&&st.agent.y>1420)adv(1);
          else if(g24T>45)adv(1);
          else cmd=navCmdTile({x:464,y:1560});
        }else if(g24Phase===1){const r=goto24(464,1648,Math.PI,120);cmd=r.cmd;
          if(r.d<10||g24T>6)adv(2);
        }else if(g24Phase===2){const r=goto24(300,1648,Math.PI,110);cmd=r.cmd;
          if(st.agent.x<316||g24T>8)adv(3);
        }else if(g24Phase===3){g24Face=Math.max(Math.PI/2,g24Face-.2);prevFace=g24Face;
          cmd={vx:0,vy:0,face:g24Face};if(g24Face<=Math.PI/2+.01)adv(4);
        }else if(g24Phase===4){const r=goto24(st.agent.x,1656,Math.PI/2,55);cmd=r.cmd;
          if(r.d<8||g24T>4)adv(5);
        }else if(g24Phase===5){prevFace=Math.PI/2;cmd={vx:80,vy:0,face:Math.PI/2};
          if(chosen.x>=(cfg.g24EastX||391)||g24T>1.6)adv(6);
        }else if(g24Phase===6){
          const tgt=(st.agent.y>1600&&st.agent.x<430)?[400,1560]:(st.agent.x<470?[488,1630]:[488,1706]);
          const r=goto24(tgt[0],tgt[1],0,125);cmd=r.cmd;
          if((tgt[1]===1706&&r.d<12)||g24T>12){g24Face=0;adv(7);}
        }else if(g24Phase===7){g24Face=Math.min(Math.PI,g24Face+.3);prevFace=g24Face;
          cmd={vx:0,vy:0,face:g24Face};if(g24Face>=Math.PI-.01)adv(8);
        }else if(g24Phase===8){prevFace=Math.PI;cmd={vx:-70,vy:-70,face:Math.PI};
          if(g24T>=(cfg.g24StrokeT||1.8)){if(cfg.grandeV25||cfg.grandeV26){g24Face=-Math.PI/2;adv(10);}else{adv(9);extractStage=9;mode='nav';navCache=null;}
            waypoints=[staging,{x:door.x,y:door.y}];wi=0;
            boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;}}

        else if(g24Phase>=30){ // --- v26 consenso B ---
          const b153=st.boxes.find(b=>b.id===153);
          const angDeg=(chosen.angle||0)*180/Math.PI;
          if(g24Phase===30){const r=goto24(464,1684,0,125);cmd=r.cmd; // recua SE sem varrer caixa/id17
            if(r.d<14||g24T>14)adv(31);
          }else if(g24Phase===31){const r=goto24(464,1336,-Math.PI/2,125);cmd=r.cmd;
            if(r.d<14||g24T>12){g24Face=Math.PI;adv(32);}
          }else if(g24Phase===32){prevFace=Math.PI; // limpa id153 p/ oeste (staging norte/oeste livre)
            cmd={vx:-clamp((b153.x-315)*1.4,20,58),vy:clamp((b153.y-st.agent.y)*2.2,-42,42),face:Math.PI};
            if(b153.x<=318||g24T>10)adv(33);
          }else if(g24Phase===33){const r=goto24(464,1336,0,125);cmd=r.cmd;
            if(r.d<14||g24T>10)adv(34);
          }else if(g24Phase===34){const r=goto24(464,1684,Math.PI/2,130);cmd=r.cmd; // volta sul corredor leste
            if(r.d<16||g24T>14)adv(35);
          }else if(g24Phase===35){const r=goto24(344,1684,Math.PI,125);cmd=r.cmd; // sul da caixa, sem tocar id17
            if(r.d<14||g24T>12)adv(36);
          }else if(g24Phase===36){const r=goto24(344,chosen.y,-Math.PI/2,110);cmd=r.cmd; // staging oeste COM, leste do id17
            if(r.d<15||g24T>10){g24Face=0;adv(37);}
          }else if(g24Phase===37){prevFace=0; // leste vertical face oeste COM; gate trajetoria ang~-90
            const ae=(chosen.angle||0)+Math.PI/2;
            cmd={vx:Math.abs(ae)>.38?0:clamp((448-chosen.x)*1.3,16,48),
                 vy:clamp((chosen.y-st.agent.y)*3.5,-55,55),face:0};
            if(chosen.x>=444||g24T>16)adv(38);
          }else if(g24Phase===38){const r=goto24(chosen.x-80,chosen.y+96,Math.PI/2,120);cmd=r.cmd;
            if(r.d<16||g24T>10)adv(39);
          }else if(g24Phase===39){const r=goto24(chosen.x,chosen.y+98,0,115);cmd=r.cmd; // stand sul
            if(r.d<15||g24T>10){g24Face=-Math.PI/2;adv(40);}
          }else if(g24Phase===40){prevFace=-Math.PI/2; // norte vertical corredor; gate angulo/forca
            let ae=(chosen.angle||0)+Math.PI/2;ae=Math.atan2(Math.sin(ae),Math.cos(ae));
            cmd={vx:clamp((chosen.x+clamp(ae*120,-40,40)-st.agent.x)*2.5,-60,60),
                 vy:-clamp((chosen.y-1332)*1.2,20,72),face:-Math.PI/2};
            if(chosen.y<=1338||g24T>18)adv(41);
          }else if(g24Phase===41){const r=goto24(484,1462,Math.PI/2,125);cmd=r.cmd; // recua SE
            if(r.d<16||g24T>12){g24Face=Math.PI;adv(42);}
          }else if(g24Phase===42){const r=goto24(494,1406,Math.PI,110);cmd=r.cmd; // staging leste-sul ponta sul; gate contato x>=488
            if((st.agent.x>=488&&Math.abs(st.agent.y-1406)<10)||g24T>12)adv(43);
          }else if(g24Phase===43){prevFace=Math.PI; // rotacao: ponta sul p/ oeste; gate trajetoria para em -12deg
            const ae=(chosen.angle||0)+Math.PI/2;
            cmd={vx:-clamp(20+Math.abs(ae)*48,20,56),
                 vy:clamp((1408-st.agent.y)*2.6,-50,50),face:Math.PI};
            if(angDeg>=-12||g24T>10)adv(44);
          }else if(g24Phase===44){const r=goto24(348,1386,Math.PI,110);cmd=r.cmd; // recua oeste-sul; gate trajetoria rota norte
            if(r.d<7||g24T>12)adv(45);
          }else if(g24Phase===45){const r=goto24(348,1246,-Math.PI/2,110);cmd=r.cmd; // acesso stand norte (id153 limpo)
            if(r.d<16||g24T>14)adv(46);
          }else if(g24Phase===46){const r=goto24(chosen.x,1246,0,100);cmd=r.cmd;
            if(r.d<20||g24T>10){g24Face=Math.PI/2;adv(47);}
          }else if(g24Phase===47){prevFace=Math.PI/2; // sul horizontal ate eixo porta; gate angulo
            cmd={vx:clamp((chosen.x-st.agent.x)*2.5,-50,50),
                 vy:Math.abs(chosen.angle||0)>.3?0:clamp((1376-chosen.y)*1.4,16,58),face:Math.PI/2};
            if(chosen.y>=1370||g24T>12)adv(48);
          }else if(g24Phase===48){const r=goto24(st.agent.x,1246,-Math.PI/2,125);cmd=r.cmd; // recua norte
            if(r.d<16||g24T>10)adv(49);
          }else if(g24Phase===49){const r=goto24(352,1246,Math.PI,125);cmd=r.cmd; // staging oeste acesso norte
            if(r.d<16||g24T>12)adv(50);
          }else if(g24Phase===50){const r=goto24(352,1376,Math.PI/2,120);cmd=r.cmd;
            if(r.d<15||g24T>12){g24Face=0;adv(51);}
          }else if(g24Phase===51){prevFace=0; // final leste COM centro vao; gate forca/trajetoria
            if(cfg.centerAlign){ // v27: centro bot = centro porta (y=1376); so empurra alinhado
              const latA=Math.abs(st.agent.y-door.y);
              if(latA<=14){alignPushTicks++;alignLatSum+=latA;alignMaxLat=Math.max(alignMaxLat,latA);}
              cmd={vx:(Math.abs(chosen.angle||0)>.3||latA>14)?0:clamp((544-chosen.x)*1.15,14,52),
                   vy:clamp((door.y-st.agent.y)*2.5,-45,45),face:0};}
            else cmd={vx:Math.abs(chosen.angle||0)>.3?0:clamp((544-chosen.x)*1.15,14,52),
                 vy:clamp((chosen.y-st.agent.y)*2.5,-45,45),face:0};
            if(g24T>22){adv(9);extractStage=9;mode='nav';navCache=null;
              waypoints=[staging,{x:door.x,y:door.y}];wi=0;boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;}
          }
        }
        else if(g24Phase===10){const tgt=st.agent.y<1680?[464,1708]:[282,1708];
          const r=goto24(tgt[0],tgt[1],Math.PI,125);cmd=r.cmd;
          if((st.agent.x<305&&st.agent.y>1680)||g24T>16)adv(11);
        }else if(g24Phase===11){const r=goto24(284,chosen.y+74,-Math.PI/2,110);cmd=r.cmd;
          if(r.d<16||g24T>8)adv(12);
        }else if(g24Phase===12){prevFace=-Math.PI/2; // lado taco empurra ponta oeste NE
          cmd={vx:cfg.grandeV26?22:(cfg.g25DiagV||28),vy:-(cfg.grandeV26?8:(cfg.g25DiagVy||12)),face:-Math.PI/2};
          if(chosen.x>=(cfg.grandeV26?378:(cfg.g25EastX||385))||g24T>18)adv(cfg.grandeV26?30:13);
        }else if(g24Phase===13){const via=st.agent.y<chosen.y+64;
          const r=via?goto24(chosen.x-64,chosen.y+92,-Math.PI/2,120)
                     :goto24(chosen.x-66,chosen.y,-Math.PI/2,110);cmd=r.cmd;
          if((!via&&r.d<15)||g24T>9){g24Face=-Math.PI/2;adv(14);}
        }else if(g24Phase===14){g24Face=Math.min(0,g24Face+.18);prevFace=g24Face;
          cmd={vx:0,vy:0,face:g24Face};if(g24Face>=-.01)adv(15);
        }else if(g24Phase===15){prevFace=0; // translacao leste vertical face oeste COM
          cmd={vx:clamp(((cfg.g25East2X||448)-chosen.x)*1.3,20,cfg.g25EastV||54),
               vy:clamp((chosen.y-st.agent.y)*2.4,-45,45),face:0};
          if(chosen.x>=(cfg.g25East2X||448)-4||g24T>18)adv(16);
        }else if(g24Phase===16){const via=st.agent.y<chosen.y+56;
          const r=via?goto24(chosen.x+96,chosen.y+92,0,120)
                     :goto24(chosen.x,Math.min(1706,chosen.y+82),0,110);cmd=r.cmd;
          if((!via&&r.d<16)||g24T>14){g24Face=0;adv(17);}
        }else if(g24Phase===17){g24Face=Math.max(-Math.PI/2,g24Face-.18);prevFace=g24Face;
          cmd={vx:0,vy:0,face:g24Face};if(g24Face<=-Math.PI/2+.01)adv(18);
        }else if(g24Phase===18){prevFace=cfg.g25NorthFace!=null?cfg.g25NorthFace:-1.1; // norte face sul
          cmd={vx:clamp((chosen.x-(cfg.g25NorthOff||0)-st.agent.x)*2.5,-45,45),
               vy:-clamp((chosen.y-door.y)*1.2,26,cfg.g25NorthV||80),face:cfg.g25NorthFace!=null?cfg.g25NorthFace:-1.1};
          if(chosen.y<=door.y+40||g24T>16)adv(19);
        }else if(g24Phase===19){const via=st.agent.x>chosen.x-70;
          const r=via?goto24(chosen.x-96,door.y-132,-Math.PI/2,125)
                     :goto24(chosen.x-96,door.y,-Math.PI/2,115);cmd=r.cmd;
          if((!via&&r.d<16)||g24T>16){g24Face=-Math.PI/2;adv(20);}
        }else if(g24Phase===20){g24Face=Math.min(0,g24Face+.18);prevFace=g24Face;
          cmd={vx:0,vy:0,face:g24Face};if(g24Face>=-.01)adv(21);
        }else if(g24Phase===21){prevFace=0; // leste face oeste COM centro vao
          cmd={vx:clamp((door.x-chosen.x)*1.1,20,cfg.g25FinalV||54),
               vy:clamp((door.y-st.agent.y)*2.2,-42,42),face:0};
          if(chosen.x>=455||g24T>8)adv(22);
        }else if(g24Phase===22){const via=st.agent.x>chosen.x-40;
          const r=via?goto24(chosen.x-96,door.y,Math.PI,130)
                     :goto24(chosen.x-66,chosen.y+84,-Math.PI/2,120);cmd=r.cmd;
          if((!via&&r.d<16)||g24T>16)adv(23);
        }else if(g24Phase===23){prevFace=-.785; // diagonal NE centro vao
          cmd={vx:clamp((chosen.x-66-st.agent.x)*2+24,-20,cfg.g25FinalV||48),
               vy:clamp((chosen.y+84-st.agent.y)*2-26,-54,20),face:-.785};
          if(g24T>20){adv(9);extractStage=9;mode='nav';navCache=null;
            waypoints=[staging,{x:door.x,y:door.y}];wi=0;boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;}
        }
      }else if(grande&&cfg.grandeServo){
        let ae=(chosen.angle||0)%Math.PI; if(ae>Math.PI/2)ae-=Math.PI; if(ae<-Math.PI/2)ae+=Math.PI;
        const northEnd={x:chosen.x+Math.sin(chosen.angle||0)*54,y:chosen.y-Math.cos(chosen.angle||0)*54};
        if(chosen.y>1660){ // extrai face SW vel NW
          if(st.agent.x>440&&st.agent.y>1688)servoLatch=st.t+3;
          if(st.t<servoLatch)cmd={vx:-50,vy:-50,face:smoothFace(2.356)};
          else if(door.interiorSet.has(Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T))){const tx=448,ty=1700,d=Math.hypot(tx-st.agent.x,ty-st.agent.y)||1;cmd={vx:(tx-st.agent.x)/d*132,vy:(ty-st.agent.y)/d*132,face:smoothFace(2.356)};}
          else cmd=navCmd({x:Math.min(480,chosen.x+132),y:chosen.y+16});
        }else if(chosen.y>1560){ // endireita horizontal empurrando NW
          if(st.agent.x>chosen.x+30&&st.agent.y>chosen.y-20)cmd={vx:-72,vy:-52,face:Math.PI};
          else cmd=navCmd({x:448,y:1700});
        }else if(Math.abs(ae)>.35){ // gira horizontal ponta norte p/ oeste
          if(st.agent.x>northEnd.x+36&&Math.abs(st.agent.y-northEnd.y)<74)
            cmd={vx:-98,vy:clamp((northEnd.y-st.agent.y)*1.6,-34,34),face:Math.PI};
          else cmd=navCmd({x:Math.min(484,northEnd.x+90),y:northEnd.y});
        }else if(chosen.y>door.y+44){ // push norte servo torque
          if(st.agent.y>chosen.y+46&&Math.abs(st.agent.x-chosen.x)<76)
            cmd={vx:clamp((chosen.x+clamp(ae*110,-42,42)-st.agent.x)*2.4,-80,80),vy:-98,face:-Math.PI/2};
          else cmd=navCmd({x:chosen.x,y:chosen.y+104});
        }else{ // push leste centro vao
          if(st.agent.x<chosen.x-46&&Math.abs(st.agent.y-door.y)<86)
            cmd={vx:clamp((door.x-chosen.x)*1.1,24,92),vy:clamp((door.y-chosen.y)*1.8,-46,46),face:0};
          else cmd=navCmd({x:chosen.x-112,y:door.y});
        }
      }else if(extractStage===0){ // grande: vai p/ leste da caixa (corredor real)
        const stand=cfg.grandeRoute?{x:chosen.x+96,y:chosen.y}:{x:chosen.x+104,y:chosen.y+22};
        if(dist(st.agent,stand)<26&&st.agent.x>chosen.x+80&&st.agent.y>chosen.y-12){extractStage=1;extractT=0;}
        else cmd=navCmd(stand);
      }else if(extractStage===1){ // diagonal NW: contato canto SE gira+descola
        extractT+=.1;
        if(chosen.y<1645||extractT>(cfg.grandeRoute?18:9)){extractStage=2;extractT=0;mode='nav';navCache=null;}
        else if(st.agent.y<chosen.y-46&&chosen.y>=1660){extractStage=0;navCache=null;} // passou sem contato: tenta de novo
        else cmd=cfg.grandeRoute?{vx:-42,vy:-42,face:-2.356}:{vx:-56,vy:-56,face:-2.356};
      }else if(extractStage===2&&cfg.grandeRoute){ // vertical: NE ate corredor x>=425
        extractT+=.1;
        const stand={x:chosen.x-72,y:chosen.y+72};
        if(chosen.x>=425||extractT>30){extractStage=3;extractT=0;mode='nav';navCache=null;}
        else if(dist(st.agent,stand)>34)cmd=navCmd(stand);
        else cmd={vx:58,vy:-58,face:-Math.PI/4};
      }else if(extractStage===3&&cfg.grandeRoute){ // norte pelo corredor tiles6,7 ate eixo porta
        extractT+=.1;
        const stand={x:chosen.x,y:chosen.y+96};
        if(chosen.y<=1390||extractT>30){extractStage=4;extractT=0;mode='nav';navCache=null;}
        else if(dist(st.agent,stand)>34)cmd=navCmd(stand);
        else cmd={vx:clamp((448-chosen.x)*1.5,-45,45),vy:-72,face:-Math.PI/2};
      }else if(extractStage===4&&cfg.grandeRoute){ // gira horizontal: empurra topo p/ leste
        extractT+=.1;
        let ae=(chosen.angle||0)%Math.PI; if(ae>Math.PI/2)ae-=Math.PI; if(ae<-Math.PI/2)ae+=Math.PI;
        const stand={x:chosen.x-80,y:chosen.y-54};
        if(Math.abs(ae)<.28||extractT>24){extractStage=9;mode='nav';navCache=null;
          waypoints=[{x:480,y:door.y},{x:door.x,y:door.y}];wi=0;boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;}
        else if(dist(st.agent,stand)>32)cmd=navCmd(stand);
        else cmd={vx:62,vy:16,face:.25};
      }else if(extractStage===2){ // empurra face sul exposta p/ norte, endireita
        extractT+=.1;
        const stand={x:chosen.x+(cfg.extractCenter?0:52),y:chosen.y+78};
        if(chosen.y<(cfg.extractCenter?1500:1575)||extractT>(cfg.extractCenter?26:16)){extractStage=9;mode='nav';navCache=null;
          boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;}
        else if(dist(st.agent,stand)>30)cmd=navCmd(stand);
        else cmd={vx:clamp(((cfg.extractCenter?384:440)-chosen.x)*1.2,-40,60),vy:-78,face:-Math.PI/2};
      }else{
        const wp=waypoints[Math.min(wi,waypoints.length-1)];
        // v27b: linhas = eixo da porta. So entra na reta final com movel ja
        // perto do eixo (<48px) e a <240px; empurra RETO pelo eixo (nao
        // diagonal caixa->porta, que encunhava: v27a 0/25 em 8,21/29,42).
        const axisDir={x:-inDir.x,y:-inDir.y},perpAxis={x:-axisDir.y,y:axisDir.x};
        const boxLat=(chosen.x-door.x)*perpAxis.x+(chosen.y-door.y)*perpAxis.y;
        const along=(door.x-chosen.x)*axisDir.x+(door.y-chosen.y)*axisDir.y;
        const behindAxis=(st.agent.x-chosen.x)*-axisDir.x+(st.agent.y-chosen.y)*-axisDir.y;
        const agentLatAxis=Math.abs((st.agent.x-door.x)*perpAxis.x+(st.agent.y-door.y)*perpAxis.y);
        if(cfg.centerAlign&&!centerlineLatch&&st.t>centerlineCooldown&&along>0&&along<240&&Math.abs(boxLat)<16
           &&behindAxis>30&&agentLatAxis<28&&dist(st.agent,chosen)<280){centerlineLatch=true;centerlineT=0;}
        if(centerlineLatch){centerlineT+=.1;
          if(Math.abs(boxLat)>18||along<-30||centerlineT>8){centerlineLatch=false;centerlineCooldown=st.t+6;mode='nav';navCache=null;}}
        const centerline=!!cfg.centerAlign&&centerlineLatch;
        st.centerline=centerline;
        const dx=wp.x-chosen.x,dy=wp.y-chosen.y;
        let d=Math.hypot(dx,dy);
        if(d<24&&wi<waypoints.length-1){wi++;mode='nav';navCache=null;}
        let dir={x:dx/(d||1),y:dy/(d||1)};
        if(centerline){dir=axisDir;d=Math.max(along,1);}
        const perp={x:-dir.y,y:dir.x};
        const ca=Math.cos(chosen.angle||0),sa=Math.sin(chosen.angle||0);
        // extensao real do retangulo rotacionado na direcao dir
        const half=Math.abs(dir.x*ca+dir.y*sa)*chosen.w/2+
                   Math.abs(-dir.x*sa+dir.y*ca)*chosen.h/2;
        let angErr=(chosen.angle||0)%(grande?Math.PI:Math.PI/2);
        if(angErr> (grande?Math.PI/2:Math.PI/4))angErr-=(grande?Math.PI:Math.PI/2);
        if(angErr<-(grande?Math.PI/2:Math.PI/4))angErr+=(grande?Math.PI:Math.PI/2);
        const tg=dist(chosen,door)<170?(cfg.finalTorque||0)
          :(cfg.torqueGain!=null?cfg.torqueGain:0);
        let off=centerline?0:clamp(offsetFlip*tg*angErr,-32,32); // v27 contato centro movel
        if(cfg.cornerPivot&&st.t<pivotUntil){
          if(cfg.pivotV2&&pivotWallCorner){
            const wc=wallCorners();
            if(wc.length){const want=Math.sign(angErr||.01);
              const pv=wc.find(c=>-Math.sign((c.x-chosen.x)*perp.x+(c.y-chosen.y)*perp.y||1)===want)||wc[0];
              const proj=(pv.x-chosen.x)*perp.x+(pv.y-chosen.y)*perp.y;
              // pivo=canto parede; taco no canto livre oposto gira em torno do pivo
              off=clamp(-Math.sign(proj||1)*36,-36,36);}
            else off=clamp((cfg.pivotSign||1)*Math.sign(angErr||.01)*36,-36,36);
          }else off=clamp((cfg.pivotSign||1)*Math.sign(angErr||.01)*36,-36,36);}
        const contact={x:chosen.x-dir.x*half+perp.x*off,y:chosen.y-dir.y*half+perp.y*off};
        let stand={x:contact.x-dir.x*(cfg.standOff||46),y:contact.y-dir.y*(cfg.standOff||46)};
        if(centerline){stand.x-=perpAxis.x*boxLat;stand.y-=perpAxis.y*boxLat;} // centro bot na linha da porta
        if(solid(Math.floor(stand.x/T),Math.floor(stand.y/T))){
          const cands=[{x:stand.x+perp.x*36,y:stand.y+perp.y*36},
            {x:stand.x-perp.x*36,y:stand.y-perp.y*36},
            {x:contact.x-dir.x*30,y:contact.y-dir.y*30},
            {x:chosen.x-dir.x*(half+34),y:chosen.y-dir.y*(half+34)}];
          stand=cands.find(c=>!solid(Math.floor(c.x/T),Math.floor(c.y/T)))||stand;}
        const dStand=dist(st.agent,stand);
        const behind=(st.agent.x-chosen.x)*-dir.x+(st.agent.y-chosen.y)*-dir.y;
        const lat=Math.abs((st.agent.x-chosen.x)*perp.x+(st.agent.y-chosen.y)*perp.y);
        const latGate=centerline?Math.abs((st.agent.x-door.x)*perpAxis.x+(st.agent.y-door.y)*perpAxis.y):lat;
        if(mode==='nav'&&dStand<34&&behind>0&&(!centerline||latGate<20))mode=(cfg.noAlign&&!centerline)?'push':'align';
        if(mode==='align'){let da=Math.atan2(dir.y,dir.x)-prevFace;
          da=Math.atan2(Math.sin(da),Math.cos(da));
          if(Math.abs(da)<.18&&(!centerline||latGate<=12))mode='push'; // v27: so empurra alinhado
          else if(dStand>70)mode='nav';}
        if(mode==='push'&&(behind<-6||lat>(cfg.latRepos||half+46)))mode='nav';
        if(centerline&&mode==='push'&&latGate>30){mode='nav';navCache=null;alignRealigns++;} // desalinhou: para, realinha
        if(centerline&&mode==='push'){alignPushTicks++;alignLatSum+=latGate;alignMaxLat=Math.max(alignMaxLat,latGate);}
        if(d<13&&wi>=waypoints.length-1){
          cmd={vx:0,vy:0,face:st.agent.face}; // no centro: para, nao empurra p/ fora
        }else if(mode==='align'){
          // v27: alinhar = mover centro do bot p/ linha (stand) girando junto
          cmd=centerline?{vx:clamp((stand.x-st.agent.x)*2.5,-70,70),
                          vy:clamp((stand.y-st.agent.y)*2.5,-70,70),
                          face:smoothFace(Math.atan2(dir.y,dir.x))}
                         :{vx:0,vy:0,face:smoothFace(Math.atan2(dir.y,dir.x))};
        }else if(mode==='nav'){
          const approach={x:stand.x-dir.x*84,y:stand.y-dir.y*84};
          const aligned=behind>half+30&&lat<42;
          const agentTile=Math.floor(st.agent.x/T)+','+Math.floor(st.agent.y/T);
          const entry={x:door.x+inDir.x*96,y:door.y+inDir.y*96};
          if(cfg.entryPhase&&!door.interiorSet.has(agentTile)&&dist(st.agent,entry)>46&&dist(st.agent,chosen)>200)
            cmd=navCmdTile(entry);
          else cmd=navCmd(cfg.approach&&!aligned?approach:stand);
        }else{
          const sp=(cfg.cornerPivot&&st.t<pivotUntil)?(cfg.pivotSpeed||30):clamp(d*(cfg.pushGain||.9),20,cfg.pushMax||58)*(cfg.pushScale||1);
          const latCorr=centerline?clamp(((stand.x-st.agent.x)*perp.x+(stand.y-st.agent.y)*perp.y)*2.2,-40,40)
            :clamp(((stand.x-st.agent.x)*perp.x+(stand.y-st.agent.y)*perp.y)*(cfg.latGain||.5),-(cfg.latMax||18),(cfg.latMax||18));
          cmd={vx:dir.x*sp+perp.x*latCorr,vy:dir.y*sp+perp.y*latCorr,
               face:smoothFace(Math.atan2(dir.y,dir.x))};
        }
      }
      if(mode==='nav'&&st.t<sideUntil&&!(grande&&(cfg.grandeV25||cfg.grandeV26)&&g24Phase>=10)){
        const L=Math.hypot(cmd.vx,cmd.vy)||1;
        cmd={vx:-cmd.vy/L*140*sideSign,vy:cmd.vx/L*140*sideSign,
             face:Math.atan2(cmd.vx*sideSign,-cmd.vy*sideSign)};}
    }
    if(cfg.agentForce){cmd.forceMode=true;cmd.forceK=cfg.agentForce;}
    if(cfg.pushForce&&mode==='push'){cmd.forceMode=true;cmd.forceK=cfg.pushForce;}
    if(st.batTouching&&st.batTouching.has(chosen.id))batWindow=true;
    if(mode==='push'||mode==='align')pushWindow=true;
    let extraCmds=null;
    if(team&&team.phase===0&&!team.botsParked&&st.t<0)cmd={vx:0,vy:0,face:cmd.face||0};
    if(team&&team.botsParked&&!team.started){team.started=true;team.startT=+st.t.toFixed(1);
      boxRef={x:chosen.x,y:chosen.y};boxRefT=st.t;agRef=null;agRefT=st.t;}
    if(team){
      if(s%6===0){coordinator();for(const bot of team.bots){bot.cmd=teamBotCmd(bot);bot.wantMove=Math.hypot(bot.cmd.vx,bot.cmd.vy)>10;}}
      extraCmds=team.bots.map(b=>b.cmd);
      if(team.phase>=1){ // selador ajuda na linha: ratchet id154 leste (equipe 3 bots)
        if(s%6===0){team.seladorBot.cmd=teamBotCmd(team.seladorBot);
          team.seladorBot.wantMove=Math.hypot(team.seladorBot.cmd.vx,team.seladorBot.cmd.vy)>10;}
        cmd=team.seladorBot.cmd;}
    }
    sim.step(cmd,extraCmds);
    if(chosen.y<minY)minY=chosen.y;
    maxDisp=Math.max(maxDisp,dist(chosen,initPos));
    if(Math.abs(chosen.y-door.y)<=32&&chosen.x<door.x)transporte=true;
    if(trace&&s%30===0)trace.push({t:+st.t.toFixed(1),
      agent:[Math.round(st.agent.x),Math.round(st.agent.y)],chosen:chosen.id,
      cmd:[Math.round(cmd.vx),Math.round(cmd.vy)],face:cmd.face,chosenAngle:chosen.angle||0,phase:mode,g24Phase,stepIdx:wi,planLen:waypoints.length,door:[door.x,door.y],centerline:!!st.centerline,
      agents:team?(team.allBots||team.bots).map(b=>[Math.round(b.ea.x),Math.round(b.ea.y),+(b.ea.face||0).toFixed(2),b.role,b.task?b.task.id:(b.tasks[b.ti]?b.tasks[b.ti].id:0),Math.round(b.cmd.vx),Math.round(b.cmd.vy)]):[],
      teamPhase:team?team.phase:null,
      boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y),+((b.angle||0)).toFixed(3)])});
    if(s%30===0&&s>0){const r=sealed(st);
      const ca=Math.abs(Math.cos(chosen.angle||0)),sa=Math.abs(Math.sin(chosen.angle||0));
      const ew=(chosen.w*ca+chosen.h*sa)/2,eh=(chosen.w*sa+chosen.h*ca)/2;
      const doorBlocked=Math.abs(chosen.x-door.x)<ew+16&&Math.abs(chosen.y-door.y)<eh+16;
      const centroDist=Math.hypot(chosen.x-door.x,chosen.y-door.y);
      if(r.sealed&&r.agentInside&&doorBlocked&&centroDist<=(cfg.centerTol||22)){
        if(team&&team.phase===0){team.phase=1;team.sealT=+st.t.toFixed(1);
          for(const bot of team.bots){bot.navCache=null;bot.taskT=st.t;}}
        else if(team&&team.phase>=1){
          const info=teamInfo();
          if(info.slotsOk===4)return{ok:true,pontos:1000,centroDist:Math.round(centroDist),
            t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,chosenSize:[chosen.w,chosen.h],
            moved:st.moved.size,replans,metrics:metrics(),team:info,linhaCompleta:true};
        }else if(!team)return{ok:true,pontos:Math.max(0,700-14*Math.round(centroDist))+300,
          centroDist:Math.round(centroDist),t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
          chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans,metrics:metrics()};}
      else if(team&&team.phase>=1&&!r.sealed)team.sealLost++;}
  }
  const r=sealed(st);
  return{ok:false,pontos:0,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
    chosenSize:[chosen.w,chosen.h],moved:st.moved.size,replans,metrics:metrics(),
    sealedButOutside:r.sealed&&!r.agentInside,finalDist:Math.round(dist(chosen,door)),
    team:team?teamInfo():null,linhaCompleta:false};
}
function run(seed,roomIdx,mode,cfg,trace){
  if(mode!=='anterior')return runAtual(seed,roomIdx,cfg,trace);
  const st=initialState(seed,roomIdx,cfg),sim=new Sim(st),door=st.room;
  const insideBoxes=()=>st.boxes.filter(b=>
    door.interiorSet.has(Math.floor(b.x/T)+','+Math.floor(b.y/T)));
  const tried=new Set();
  const pick=()=>{
    if(mode==='anterior')
      return st.boxes.reduce((m,b)=>dist(b,door)<dist(m,door)?b:m,st.boxes[0]);
    let best=null,bs=1e18;
    for(const b of insideBoxes()){
      if(tried.has(b.id))continue;
      const score=dist(b,door)+cfg.sizeW*(Math.abs(b.w-64)+Math.abs(b.h-64));
      if(score<bs){bs=score;best=b;}}
    return best||insideBoxes()[0]||st.boxes[0];
  };
  let chosen=pick(),motor=null,motorKey='',lastD=dist(chosen,door),lastT=0;
  const obstaclesFor=()=>wallAABBs.concat(st.boxes.filter(b=>b!==chosen)
    .map(b=>({x:b.x,y:b.y,w:b.w,h:b.h})));
  let cmd={vx:0,vy:0,face:0};
  for(let s=0;s<PREP*60;s++){
    if(s%6===0){
      if(mode!=='anterior'){
        const d=dist(chosen,door);
        if(d<lastD-8){lastD=d;lastT=st.t;}
        if(st.t-lastT>cfg.switchT&&d>60&&insideBoxes().length>1){
          tried.add(chosen.id);chosen=pick();motor=null;
          lastD=dist(chosen,door);lastT=st.t;}}
      const key=chosen.id;
      if(!motor||motorKey!==key){
        motor=new Etapa12Agent(v2,obstaclesFor(),{w:W*T,h:H*T},{x:door.x,y:door.y});
        motorKey=key;}
      cmd=motor.act({agent:st.agent,box:chosen,dest:door,dt:.1,s:{gap:null}});
      if(mode!=='anterior'){
        const d=dist(chosen,door);
        const scale=d<180?Math.max(cfg.forceNear,d/180):1; // nao escapar da porta
        cmd={vx:cmd.vx*scale,vy:cmd.vy*scale,face:cmd.face};}
    }
    if(cfg.agentForce){cmd.forceMode=true;cmd.forceK=cfg.agentForce;}
    sim.step(cmd);
    if(trace&&s%30===0)trace.push({t:+st.t.toFixed(1),
      agent:[Math.round(st.agent.x),Math.round(st.agent.y)],
      chosen:chosen.id,
      boxes:st.boxes.map(b=>[b.id,Math.round(b.x),Math.round(b.y)])});
    if(s%30===0&&s>0){
      const r=sealed(st);
      if(r.sealed&&r.agentInside)
        return{ok:true,t:+st.t.toFixed(1),door:door.tile,chosenId:chosen.id,
          chosenSize:[chosen.w,chosen.h],moved:st.moved.size};
    }
  }
  const r=sealed(st);
  return{ok:false,t:PREP,door:door.tile,chosenId:chosen.id,
    chosenSize:[chosen.w,chosen.h],moved:st.moved.size,
    sealedButOutside:r.sealed&&!r.agentInside,
    finalDist:Math.round(dist(chosen,door))};
}
function evalSet(base,n,mode,cfg){
  let ok=0;const byDoor={},used={};let timeSum=0;
  for(let i=0;i<n;i++){
    const r=run(base+i,i,mode,cfg);
    const dk=r.door.join(',');
    byDoor[dk]=byDoor[dk]||{ok:0,n:0};byDoor[dk].n++;
    if(r.ok){ok++;byDoor[dk].ok++;timeSum+=r.t;
      const sk=r.chosenSize.map(v=>Math.round(v)).join('x');
      used[sk]=(used[sk]||0)+1;}}
  return{ok,n,pct:+(ok/n*100).toFixed(1),
    tempoMedioSucesso:ok?+(timeSum/ok).toFixed(1):null,
    porPorta:Object.fromEntries(Object.entries(byDoor)
      .map(([k,v])=>[k,Math.round(v.ok/v.n*100)+' ('+v.ok+'/'+v.n+')'])),
    tamanhosReaisQueSelaram:used};
}
if(false&&require.main===module){
  const at=new Date().toISOString();
  const v11=require('../v11_motor_empurrao/v11_motor.js');
  const cfg={sizeW:1,forceNear:.25,switchT:14,forceId:149};
  const agg=(base,n,fn)=>{let ok=0,ret=0,tra=0,ali=0;const tempos=[];
    for(let i=0;i<n;i++){const r=fn(base+i);if(r.ok){ok++;tempos.push(r.t);}
      if(r.metrics){if(r.metrics.retiradaParede)ret++;
        if(r.metrics.transporte)tra++;if(r.metrics.alinhamentoFinal)ali++;}}
    const pct=v=>+(v/n*100).toFixed(1);
    return{n,manipulacao:pct(ok),ok,retiradaParede:pct(ret),transporte:pct(tra),
      alinhamentoFinal:pct(ali),
      tempoMedioSucesso:tempos.length?+(tempos.reduce((a,b)=>a+b,0)/tempos.length).toFixed(1):null};};
  console.log('dev20 forcado 149 128x56 quarto 8,21');
  const dev=agg(80000000,20,seed=>run(seed,0,'atual',cfg));
  console.log(JSON.stringify(dev));
  const valid=agg(81000000,200,seed=>run(seed,0,'atual',cfg));
  console.log('valid200',JSON.stringify(valid));
  // baseline v11 tentando o grande: nao escolhe/nao planeja o 149
  let baseOk=0,baseEscolheu=0;
  for(let i=0;i<200;i++){const r=v11.run(81000000+i,0,'atual',{sizeW:-10,forceNear:.25,switchT:14});
    if(r.chosenId===149){baseEscolheu++;if(r.ok)baseOk++;}}
  console.log('baseline v11 grande: escolheu149',baseEscolheu,'/200 selouCom149',baseOk);
  // regressao menores 4 portas pareado v12 vs v11
  const reg12=evalSet(82000000,200,'atual',{sizeW:1,forceNear:.25,switchT:14});
  const reg11=v11.evalSet(82000000,200,'atual',{sizeW:1,forceNear:.25,switchT:14});
  console.log('regressao200 v12',reg12.pct,JSON.stringify(reg12.porPorta),
    'v11',reg11.pct,JSON.stringify(reg11.porPorta));
  let ineditas=null;
  if(valid.manipulacao>=80){ineditas=agg(83000000,500,seed=>run(seed,0,'atual',cfg));
    console.log('ineditas500',JSON.stringify(ineditas));}
  const rep={at,etapa:'12A moveis grandes reais',movel:{id:149,tamanho:'128x56',quartoPorta:[8,21]},
    fonte:'JSON jul/2018 Two Houses 35x57 tile64 walls315 debris53 posicoes/dimensoes exatas',
    jsonSha256:crypto.createHash('sha256').update(raw).digest('hex'),
    dev,validacao200:valid,baselineV11Grande:{escolheu149:baseEscolheu,selouCom149:baseOk,n:200},
    regressaoMenores200:{v12:reg12,v11:reg11},ineditas500:ineditas,
    metas:{manipulacao:80,retiradaParede:85,transporte:80,alinhamentoFinal:85,selagem4portas:95,menores:95},
    nota:'Variacao so spawn original. Fisica lab dt1/60 AABB sem rotacao, nao Box2D. Outros moveis dentro dos 4 quartos reais sao so 56x56/58x58 (regressao).'};
  const rf=path.join(__dirname,'v12_resultados_'+at.replace(/[:.]/g,'-')+'.json');
  fs.writeFileSync(rf,JSON.stringify(rep,null,1));
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
}
module.exports={run,evalSet,initialState,sealed,ROOMS,DOORS,W,H,T,map,debrisOrig,SPAWN,PREP,Sim,astarTiles,solid};
