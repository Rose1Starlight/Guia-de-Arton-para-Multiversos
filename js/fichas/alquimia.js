/* =====================================================================
   ALQUÍMICOS — botão 🧪 no inventário para rolar o dano ou a cura do preparado.
   Usa a janela dos poderes (poder-dano.js): opções de Agite Antes de Usar, Farmacêutico, Freira,
   Médico de Campo e Arsenal do Caçador aparecem sozinhas quando a ficha tem o poder.
   Carregar DEPOIS de poder-dano.js.
   ===================================================================== */
(function(){
 const D2='Reflexos (CD Destreza) reduz à metade';
 /* nome do item: [dado, tipo, resistência] · cura: true quando recupera PV */
 const ALQ={
  'acido':['2d4','acido',D2],'acido concentrado':['4d8','acido',D2+' e evita a condição (vulnerável)'],
  'fogo alquimico':['1d6','fogo',D2+' e evita as chamas'],'agua benta':['2d10','luz','Reflexos (CD Sabedoria) reduz à metade'],
  'bomba':['6d6','impacto',D2],'extrato de gelo eterno':['2d12','frio',D2+' e evita a condição (lento)'],
  'frasco abissal':['6d6','fogo',D2+' e evita as chamas'],'santa granada de mao':['6d12','luz','Reflexos (CD Sabedoria) reduz à metade'],
  'oleo de besouro':['4d6','fogo',D2+' e evita as chamas'],
  'visco persistente':['4d4','acido','Fortitude (CD Destreza) reduz à metade e evita a condição (enredado)'],
  'estalinho gury':['4d6','impacto','Fortitude (CD Destreza) reduz à metade e evita a condição (surdo)'],
  'balsamo restaurador':['2d4','','',true],'balsamo de drogadora':['4d6+4','','',true],'granada redentora':['6d4','luz','',true]};
 const chave=it=>norm(it&&it.n||'').replace(/\s*\(.*\)$/,'').trim();
 const tem=it=>!!(it&&ALQ[chave(it)]);
 function opcoes(f,it,cura,dado){
  const pod=n=>(f.pod||[]).some(x=>norm(x.n)==norm(n)&&x.on!==false),op=[];
  let atr;try{atr=derive(f).atr}catch(e){atr={int:0,sab:0}}
  const preparado=/alqu[ií]mic/i.test(it.c||'');
  const dados=(nome,nota)=>{for(let i=1;i<=Math.max(0,atr.int);i++)op.push({n:`${nome} (${i}º dado)`,pm:1,dado:1,nota})};
  if(preparado&&!cura&&pod('Agite Antes de Usar'))dados('Agite Antes de Usar','1 PM por dado extra, até a Inteligência');
  if(preparado&&cura&&pod('Farmacêutico'))dados('Farmacêutico','1 PM por dado extra, até a Inteligência');
  if(cura&&pod('Freira'))op.push({n:'Freira',pm:1,dado:1});
  if(cura&&pod('Médico de Campo'))op.push({n:'Médico de Campo',add:'+'+atr.sab,def:true,nota:'soma Sabedoria'});
  if(preparado&&!cura&&pod('Arsenal do Caçador'))op.push({n:'Arsenal do Caçador',add:'+'+atr.sab,def:true,nota:'soma Sabedoria no dano e na CD'});
  /* poderes do inventor e do arcanista que mexem em preparados e poções */
  const m=String(dado||'').match(/^(\d+)d(\d+)/),nd=m?+m[1]:0,fc=m?+m[2]:0;
  if(pod('Alquimista Exímio'))op.push({n:'Alquimista Exímio',cd:2,add:nd?'+'+nd:'',def:true,nota:'CD +2'+(nd?` e +1 por dado (${nd})`:'')});
  if(pod('Alquimia Arcana')){const n=ARC.nv(f),c=n>=1?Math.min(5,1+Math.floor((n-1)/4)):0;if(c)op.push({n:'Alquimia Arcana',cd:c,def:true,nota:`CD +${c} (um por círculo de magia a que tem acesso)`})}
  if(pod('Invenção Potente'))op.push({n:'Invenção Potente',pm:1,cd:2,nota:'só em item fabricado por você'});
  if(preparado&&!cura&&pod('Saraivada Alquímica')&&nd)op.push({n:'Saraivada Alquímica',pm:2,add:nd>1?Math.floor(nd/2)+'d'+fc:'1d'+Math.max(2,Math.floor(fc/2)),nota:'+50% no dano (aprox.); gasta uma dose extra do mesmo item'});
  if(pod('Mistura Fervilhante'))op.push({n:'Mistura Fervilhante',pm:2,nota:'área de efeito dobrada'});
  if(pod('Infusão Distante'))op.push({n:'Infusão Distante',pm:1,nota:'alvo adjacente vira alcance curto (médio com Granadeiro)'});
  return op}
 function abrir(f,id){
  const it=(f.inv||[]).find(x=>x.id==id);if(!tem(it))return;
  const [d,tp,rs,cura]=ALQ[chave(it)];
  const p={id:'alq:'+it.id,n:it.n,c:0,d:'',s:'Alquímico',dn:{d,tp,rs,cura:!!cura,alq:true,metade:/metade/.test(rs),op:opcoes(f,it,cura,d)}};
  const gastar=()=>{const c=document.getElementById('pd-gasta');
   if(!c||c.checked){if(num(it.q)>1)it.q=num(it.q)-1;else f.inv=f.inv.filter(x=>x!==it);save()}
   if(typeof refresh=='function')refresh()};
  pdAbrir(f,p,gastar)}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-alq]');if(!b)return;const f=typeof cur=='function'&&cur();if(f)abrir(f,b.dataset.alq)});
 window.ALQ={tem,abrir,tabela:ALQ}
})();
