// Etapa12 (lab isolado, nivel4): supervisor de EMPURRAO sobre Etapa11 intacta.
// Diagnostico (etapa12_analise_falhas): 36/38 falhas Etapa11 nunca entram em
// inner:push; ficam em inner:align ~112s (ponto de empurrao dentro de
// obstaculo, agente preso em debris ou caixa encostada). Align nao tem
// timeout/navegacao; replanejar a caixa nao muda o ponto inalcancavel.
// Fisica/params v2/planejador/posicionamento Etapa11: intactos.
// Supervisor so intervem em stall comprovado na fase push:
//  - align continuo > alignTimeout, ou caixa <16px em stallWindow, ou
//    agente longe da caixa por >3s;
//  -> escolhe candidato (direcao x distancia x lateral) com stand livre,
//     caixa-frente livre e caminho A* do jogador (planPlayer Etapa7);
//     navega ate o stand; se direcao diverge da desejada (extracao de
//     caixa encostada), empurra nessa direcao ate deslocar 56px e replaneja;
//     senao forca inner:push. Candidato que trava entra em blacklist.
// Sucesso normal nao dispara o supervisor (sem stall).
'use strict';
const {Etapa11Agent}=require('./etapa11_posicionamento.js');
const {planPlayer}=require('./etapa7_execucao_jogador.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');

class Etapa12Agent extends Etapa11Agent{
  constructor(p,o,b,d,opts={}){
    super(p,o,b,d,opts);
    this.obstacles12=o;
    this.alignTimeout=opts.alignTimeout??4.5;
    this.stallWindow=opts.stallWindow??6;
    this.maxInterventions=opts.maxInterventions??16;
    this.destStallWindow=opts.destStallWindow??10;
    this.forceExtractAfter=opts.forceExtractAfter??2;
    this.sup=null; // {kind:'nav'|'push',dir,stand,path,time,boxStart,dot,key}
    this.alignTime=0;this.farTime=0;this.cooldown=0;
    this.boxRef=null;this.boxRefTime=0;
    this.interventions=0;this.supNavs=0;this.supPushes=0;this.supFails=0;
    this.tried=new Map();this.trapRef=null;this.trapTime=0;
    this.bestDest=1e18;this.destStallTime=0;this.lastBoxAtInterv=null;this.noMoveInterv=0;this.forceExtract=false;
  }
  inObs(p,infl){
    for(const w of this.obstacles12)
      if(Math.abs(p.x-w.x)<infl+w.w/2&&Math.abs(p.y-w.y)<infl+w.h/2)return true;
    return false;
  }
  candidates(env){
    const des=this.desiredDir(env);
    const angs=[0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI];
    const dirs=angs.map(a=>{const c=Math.cos(a),s=Math.sin(a);
      return {x:des.x*c-des.y*s,y:des.x*s+des.y*c};});
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])dirs.push({x,y});
    const seen=new Set(),uniq=[];
    for(const d of dirs){const k=Math.round(Math.atan2(d.y,d.x)*8);
      if(!seen.has(k)){seen.add(k);uniq.push(d);}}
    const boxInObs=this.inObs(env.box,26);
    const out=[];
    for(const dir of uniq){
      const dot=dir.x*des.x+dir.y*des.y;
      const ahead={x:env.box.x+dir.x*64,y:env.box.y+dir.y*64};
      // frente da caixa bloqueada -> direcao inutil, salvo extracao de
      // caixa ja sobreposta (frente menos sobreposta que a posicao atual)
      if(this.inObs(ahead,26)&&!boxInObs)continue;
      if(this.inObs(ahead,26)&&dot>0.7)continue;
      for(const sd of [70,60,82])for(const lat of [0,20,-20,40,-40]){
        const stand={x:env.box.x-dir.x*sd-dir.y*lat,
                     y:env.box.y-dir.y*sd+dir.x*lat};
        if(this.inObs(stand,20))continue;
        const key=Math.round(Math.atan2(dir.y,dir.x)*4)+':'+Math.sign(lat)+':'+sd;
        const score=dot*100-Math.abs(lat)*0.35-Math.abs(sd-70)*0.2
          -(this.tried.get(key)||0)*60;
        out.push({dir,dot,stand,lat,sd,key,score});
      }
    }
    out.sort((a,b)=>b.score-a.score);
    if(this.forceExtract){const ex=out.filter(c=>c.dot<0.7);if(ex.length)return ex;}
    return out;
  }
  startIntervention(env){
    if(this.interventions>=this.maxInterventions)return false;
    if(this.forceExtractAfter>0){
      if(this.lastBoxAtInterv&&dist(env.box,this.lastBoxAtInterv)<16)this.noMoveInterv++;
      else this.noMoveInterv=0;
      this.forceExtract=this.noMoveInterv>=this.forceExtractAfter;
      if(this.forceExtract)this.noMoveInterv=0;
      this.lastBoxAtInterv={...env.box};
    }
    const cands=this.candidates(env);
    let triedPaths=0;
    for(const c of cands){
      if(triedPaths>=10)break;
      const path=planPlayer(this.grid,env.box,env.agent,c.stand);
      triedPaths++;
      if(!path)continue;
      let pathLen=0;for(let i=1;i<path.length;i++)pathLen+=dist(path[i],path[i-1]);
      c.path=path;c.score-=pathLen*0.02;
      // aceita o primeiro viavel se alinhado; senao compara ate 3 viaveis
      if(c.dot>0.7||triedPaths>=3||c===cands[cands.length-1]){
        this.sup={kind:'nav',...c,time:0};
        this.interventions++;this.supNavs++;
        this.trapRef={...env.agent};this.trapTime=0;
        return true;
      }
      // guarda melhor divergente e segue procurando alinhado
      if(!this._bestDiv||c.score>this._bestDiv.score)this._bestDiv=c;
    }
    if(this._bestDiv){const c=this._bestDiv;this._bestDiv=null;
      this.sup={kind:'nav',...c,time:0};this.interventions++;this.supNavs++;
      this.trapRef={...env.agent};this.trapTime=0;return true;}
    return false;
  }
  endIntervention(env,failed){
    if(failed&&this.sup){
      this.tried.set(this.sup.key,(this.tried.get(this.sup.key)||0)+1);
      this.supFails++;
    }
    this.sup=null;this.alignTime=0;this.farTime=0;
    this.boxRef={...env.box};this.boxRefTime=0;this.cooldown=failed?0.5:2;
  }
  act(env){
    if(this.mode==='position')return super.act(env);
    const dt=env.dt;
    if(this.cooldown>0)this.cooldown-=dt;
    if(this.sup){
      const s=this.sup;s.time+=dt;
      if(s.kind==='nav'){
        // armadilha fisica: comandando e nao sai do lugar
        this.trapTime+=dt;
        if(this.trapTime>=1.5){
          const moved=dist(env.agent,this.trapRef);
          this.trapRef={...env.agent};this.trapTime=0;
          if(moved<10){this.endIntervention(env,true);
            if(this.startIntervention(env))return this.act(env);
            return super.act(env);}
        }
        if(dist(env.agent,s.stand)<=26||s.time>10){
          if(s.time>10&&dist(env.agent,s.stand)>60){
            this.endIntervention(env,true);
            if(this.startIntervention(env))return this.act(env);
            return super.act(env);
          }
          if(s.dot<0.7){s.kind='push';s.time=0;s.boxStart={...env.box};this.supPushes++;}
          else{this.inner.state='push';this.inner.stuckTimer=0;
            this.endIntervention(env,false);return super.act(env);}
        }else{
          let bi=0,bd=1e18;
          for(let i=0;i<s.path.length;i++){const dd=dist(env.agent,s.path[i]);
            if(dd<bd){bd=dd;bi=i;}}
          let acc=0,target=s.path[s.path.length-1];
          for(let i=bi;i<s.path.length-1;i++){
            acc+=dist(s.path[i],s.path[i+1]);
            if(acc>=64){target=s.path[i+1];break;}}
          const dx=target.x-env.agent.x,dy=target.y-env.agent.y;
          const l=Math.hypot(dx,dy)||1;
          const sp=HUMAN.speed*Math.min(1,l/50+0.3);
          env.dest=this.dest;env.s={gap:null};
          return {vx:dx/l*sp,vy:dy/l*sp,
            face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
        }
      }
      if(this.sup&&this.sup.kind==='push'){
        const s2=this.sup;
        if(dist(env.box,s2.boxStart)>=56||s2.time>3.5){
          this.replans++;this.plan(env.box);
          this.inner.state='align';
          this.endIntervention(env,false);
          return super.act(env);
        }
        const gx=env.box.x-s2.dir.x*47,gy=env.box.y-s2.dir.y*47;
        const dx=gx-env.agent.x,dy=gy-env.agent.y,l=Math.hypot(dx,dy)||1;
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*HUMAN.speed*0.9,vy:dy/l*HUMAN.speed*0.9,
          face:Math.atan2(s2.dir.y,s2.dir.x)};
      }
    }
    // deteccao de stall na fase push
    if(this.inner.state==='align')this.alignTime+=dt;else this.alignTime=0;
    if(dist(env.agent,env.box)>220)this.farTime+=dt;else this.farTime=0;
    if(!this.boxRef){this.boxRef={...env.box};this.boxRefTime=0;}
    this.boxRefTime+=dt;
    let boxStalled=false;
    if(this.boxRefTime>=this.stallWindow){
      boxStalled=dist(env.box,this.boxRef)<16&&dist(env.box,this.dest)>42;
      this.boxRef={...env.box};this.boxRefTime=0;
    }
    const dd=dist(env.box,this.dest);
    if(dd<this.bestDest-8){this.bestDest=dd;this.destStallTime=0;}
    else this.destStallTime+=dt;
    const destStalled=this.destStallWindow>0&&this.destStallTime>this.destStallWindow&&dd>42;
    if(this.cooldown<=0&&(this.alignTime>this.alignTimeout||this.farTime>3||boxStalled||destStalled)){
      if(destStalled)this.destStallTime=0;
      if(this.startIntervention(env))return this.act(env);
      this.cooldown=3; // sem candidato viavel: nao martelar planPlayer
      this.alignTime=0;this.farTime=0;
    }
    return super.act(env);
  }
}
module.exports={Etapa12Agent};
