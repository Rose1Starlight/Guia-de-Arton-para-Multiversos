/* Extras das tabelas de tesouro (fora da planilha oficial). Ligados/desligados no Escudo do Mestre.
   Linha: [0, nome, extra, livro, página, pré-requisitos]. Sorteio uniforme; a chance de sair um extra é
   proporcional à quantidade: extras / (linhas oficiais + extras). Carregar depois de tabelas-tesouro.js. */
const TTX={
 sup:[ /* arma, armadura/escudo, esotérico */
  [[0,'Bênção da Guerra','','V',20,['Cruel']],[0,'Eletrificada','','V',20,['Certeira','Precisa']]],
  [[0,'Reforjado','Q','V',20]],   /* Q: exige uma melhoria qualquer antes */
  []],
 acMen:[[0,'Figurino Teatral',3600,'V',17]],
 acMed:[[0,'Máscara do drama e da comédia',0,'V',16]],
 mat:['casco de monstro','lanajuste','prata'],
 /* magias como poção: preço pelo custo base (1 PM = T$ 30, 3 PM = T$ 270) */
 poc:[['Toque do Horizonte (óleo)',30,'HA'],['Arma de Jade (óleo)',30,'DA'],['Euforia de Valkaria',30,'DA'],['Execução de Thwor',30,'DA'],
  ['Paixão de Marah',30,'DA'],['Proteção de Tauron',30,'DA'],['Posse de Arsenal (óleo)',30,'DA'],['Piscar',270,'HA'],['Máquina de Combate (óleo)',270,'HA']].map(([n,p,l])=>[0,n,p,l])
};
const ttxLê=(k,pad)=>{try{const v=localStorage.getItem(k);return v==null?pad:v=='1'}catch(e){return pad}};
const TTXon={itens:ttxLê('arton_ttx',true),comida:ttxLê('arton_ttx_comida',false)};
/* itens diversos: lidos do próprio catálogo (ITEMS), sem repetir o que já está na tabela oficial */
let ttxCache={};
function ttxDiversos(){
 const k=(TTXon.itens?'i':'')+(TTXon.comida?'c':'');if(ttxCache[k])return ttxCache[k];
 const no=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)/g,'').trim();
 const tem=new Set(Object.values(TT).flatMap(t=>t.filter(r=>typeof r[1]=='string').map(r=>no(r[1])))),out=[];
 for(const i of (typeof ITEMS!='undefined'?ITEMS:[])){
  const c=i.c||'',sempre=/venenos|catalisadores/.test(c),
   item=TTXon.itens&&(sempre||(i.b!='J'&&/^(Alquímicos — preparados|Instrumentos musicais|Munições|Ferramentas|Vestuário|Equipamento de aventura)$/.test(c))),
   comida=TTXon.comida&&/^(Alimentação|Aparatos)/.test(c);
  if((!item&&!comida)||tem.has(no(i.n))||/</.test(i.n)||i.n=='Venenos Potentes')continue;
  tem.add(no(i.n));out.push([0,i.n,'',{J:'T',A:'AA',D:'DA',H:'HA'}[i.b]||i.b,i.t])}
 return ttxCache[k]=out}
