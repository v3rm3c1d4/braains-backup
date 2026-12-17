// Detector portas Joao: parede-nada-parede = possivel porta/abrigo.
// Logica: 1) padrao local parede-livre-parede (opostos ou canto)
// 2) gargalo topologico: bloquear tile desconecta regioes (articulacao)
// 3) abrigo: area interior atras, poucas entradas, largura fechavel 1 movel
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..','..');
const {wallAABBs,W,H,T,DOORS}=require(path.join(ROOT,'etapa5/etapa5_frenteB_nivel4.js'));
const solid=new Set(wallAABBs.map(w=>Math.round(w.x/T-.5)+','+Math.round(w.y/T-.5)));
const isSolid=(x,y)=>x<0||y<0||x>=W||y>=H||solid.has(x+','+y);
function flood(blocked){
  const comp=new Int32Array(W*H).fill(-1),sizes=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(isSolid(x,y)||blocked.has(x+','+y)||comp[y*W+x]>=0)continue;
    const id=sizes.length,q=[[x,y]];comp[y*W+x]=id;let n=0;
    while(q.length){const[cx,cy]=q.pop();n++;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;
        if(nx<0||ny<0||nx>=W||ny>=H||isSolid(nx,ny)||blocked.has(nx+','+ny)||comp[ny*W+nx]>=0)continue;
        comp[ny*W+nx]=id;q.push([nx,ny]);}}
    sizes.push(n);}
  return{comp,sizes};
}
function detect(){
  const base=flood(new Set());
  const candidates=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(isSolid(x,y))continue;
    const L=isSolid(x-1,y),R=isSolid(x+1,y),U=isSolid(x,y-1),D=isSolid(x,y+1);
    const pattern=(L&&R)?'parede-nada-parede horizontal':(U&&D)?'parede-nada-parede vertical':null;
    const walls=[L,R,U,D].filter(Boolean).length;
    if(!pattern&&walls<2)continue;
    // gargalo: bloquear desconecta?
    const f=flood(new Set([x+','+y]));
    const comps=f.sizes.length,small=Math.min(...f.sizes.filter(s=>s>2),1e9);
    const disconnects=comps>base.sizes.length;
    // abrigo: menor regiao atras = interior fechavel
    const interior=disconnects?small:0;
    let score=0;
    if(pattern)score+=40;
    if(disconnects)score+=40;
    if(interior>=8&&interior<=400)score+=20;
    if(walls>=3)score+=5;
    candidates.push({tile:[x,y],x:x*T+32,y:y*T+32,pattern:pattern||'canto',walls,
      disconnects,interiorTiles:disconnects?interior:0,score});
  }
  // segmentos: parede - vao(1..6) - parede em linha/coluna (portas largas reais)
  const segs=[];
  function scan(horizontal){
    const A=horizontal?H:W,B=horizontal?W:H;
    for(let a=0;a<A;a++){let b=0;
      while(b<B){const solidAt=bb=>horizontal?isSolid(bb,a):isSolid(a,bb);
        if(solidAt(b)){b++;continue;}
        let e=b;while(e<B&&!solidAt(e))e++;
        const gap=e-b;
        if(gap>=1&&gap<=6&&b>0&&e<B&&solidAt(b-1)&&solidAt(e)){
          const tiles=[];for(let i=b;i<e;i++)tiles.push(horizontal?[i,a]:[a,i]);
          const blocked=new Set(tiles.map(t=>t[0]+','+t[1]));
          const f=flood(blocked),disconnects=f.sizes.length>base.sizes.length;
          const interior=disconnects?Math.min(...f.sizes.filter(z=>z>2)):0;
          let score=40+(disconnects?40:0)+(interior>=8&&interior<=600?20:0)-gap*2;
          segs.push({tiles,gap,horizontal,disconnects,interiorTiles:interior,score,
            tile:tiles[Math.floor(tiles.length/2)]});
        }
        b=e;}}}
  scan(true);scan(false);
  segs.sort((a,b)=>b.score-a.score||b.interiorTiles-a.interiorTiles);
  candidates.sort((a,b)=>b.score-a.score||b.interiorTiles-a.interiorTiles);
  return{candidates,segments:segs,baseComponents:base.sizes};
}
if(require.main===module){
  const {candidates,segments}=detect();
  console.log('SEGMENTOS top');for(const sg of segments.slice(0,15))console.log(sg.tiles,'gap',sg.gap,'score',sg.score,'desconecta',sg.disconnects,'interior',sg.interiorTiles);
  const top=candidates.slice(0,30);
  console.log('candidatos',candidates.length);
  for(const c of top)console.log(c.tile,c.pattern,'score',c.score,'desconecta',c.disconnects,'interior',c.interiorTiles);
  for(const d of DOORS){
    const rank=candidates.findIndex(c=>c.tile[0]===d.tile[0]&&c.tile[1]===d.tile[1]);
    console.log('PORTA REAL',d.tile,'rank',rank+1,'de',candidates.length,
      rank>=0?candidates[rank]:'NAO DETECTADA');
    // vizinhanca 2 tiles
    const near=candidates.filter(c=>Math.abs(c.tile[0]-d.tile[0])<=2&&Math.abs(c.tile[1]-d.tile[1])<=2);
    console.log(' vizinhos',near.slice(0,5).map(c=>c.tile+':'+c.score));
  }
  const at=new Date().toISOString();
  const rf=path.join(__dirname,`detector_portas_${at.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(rf,JSON.stringify({at,top,segments:segments.slice(0,30),doors:DOORS,
    ranks:DOORS.map(d=>candidates.findIndex(c=>c.tile[0]===d.tile[0]&&c.tile[1]===d.tile[1])+1)},null,1));
  console.log('FILE',rf,crypto.createHash('sha256').update(fs.readFileSync(rf)).digest('hex'));
}
module.exports={detect,isSolid};
