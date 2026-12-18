'use strict';
// Verificador INDEPENDENTE Etapa0: so estado fisico final (pos/angulo/
// tamanho movel + centro vao). Nao usa ok/minCentro do worker.
// Selo: poligono do movel cobre o centro do vao e bloqueia a passagem:
// projecao do centro no frame do movel dentro da caixa expandida 16px
// (meia parede) E centro<=22. Falso sucesso = worker ok sem verificador.
function verificar(final){
 const[x,y,ang]=final.box,[w,h]=final.boxSize,[dx,dy]=final.door;
 const centro=Math.hypot(x-dx,y-dy);
 const ca=Math.cos(-ang),sa=Math.sin(-ang);
 const lx=(dx-x)*ca-(dy-y)*sa,ly=(dx-x)*sa+(dy-y)*ca;
 const cobreCentro=Math.abs(lx)<=w/2&&Math.abs(ly)<=h/2;
 const selo=Math.abs(lx)<=w/2+16&&Math.abs(ly)<=h/2+16;
 return{centro:+centro.toFixed(1),cobreCentro,selo,
  sucessoVerificado:selo&&centro<=22};}
module.exports={verificar};
if(require.main===module){
 const casos=[
  {nome:'centro exato 58x58',final:{box:[544,1376,0],boxSize:[58,58],door:[544,1376]},esperado:true},
  {nome:'22px borda',final:{box:[566,1376,0],boxSize:[58,58],door:[544,1376]},esperado:true},
  {nome:'23px fora',final:{box:[567,1376,0],boxSize:[58,58],door:[544,1376]},esperado:false},
  {nome:'longe 300px',final:{box:[844,1376,0],boxSize:[58,58],door:[544,1376]},esperado:false},
  {nome:'grande centro girada 90',final:{box:[544,1376,Math.PI/2],boxSize:[128,56],door:[544,1376]},esperado:true},
  {nome:'grande 100px fora',final:{box:[644,1376,0],boxSize:[128,56],door:[544,1376]},esperado:false}];
 let falhas=0;
 for(const c of casos){const v=verificar(c.final);
  const pass=v.sucessoVerificado===c.esperado;if(!pass)falhas++;
  console.log(pass?'PASS':'FAIL',c.nome,JSON.stringify(v));}
 console.log('VERIFICADOR',falhas===0?'OK falso0 nos casos':'FALHOU '+falhas);
 process.exit(falhas?1:0);}
