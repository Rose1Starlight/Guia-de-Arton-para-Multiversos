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
  'visco persistente':['4d4','acido','Fortitude (CD Destreza) reduz à metade e evita a condição (enredado)'],
  'estalinho gury':['4d6','impacto','Fortitude (CD Destreza) reduz à metade e evita a condição (surdo)'],
  'balsamo restaurador':['2d4','','',true],'balsamo de drogadora':['4d6+4','','',true],'granada redentora':['6d4','luz','',true]};
 const chave=it=>norm(it&&it.n||'').replace(/\s*\(.*\)$/,'').trim();
 const tem=it=>!!(it&&ALQ[chave(it)]);
 function opcoes(f,it,cura){
  const pod=n=>(f.pod||[]).some(x=>norm(x.n)==norm(n)&&x.on!==false),op=[];
  let atr;try{atr=derive(f).atr}catch(e){atr={int:0,sab:0}}
  const preparado=/alqu[ií]mic/i.test(it.c||'');
  const dados=(nome,nota)=>{for(let i=1;i<=Math.max(0,atr.int);i++)op.push({n:`${nome} (${i}º dado)`,pm:1,dado:1,nota})};
  if(preparado&&!cura&&pod('Agite Antes de Usar'))dados('Agite Antes de Usar','1 PM por dado extra, até a Inteligência');
  if(preparado&&cura&&pod('Farmacêutico'))dados('Farmacêutico','1 PM por dado extra, até a Inteligência');
  if(cura&&pod('Freira'))op.push({n:'Freira',pm:1,dado:1});
  if(cura&&pod('Médico de Campo'))op.push({n:'Médico de Campo',add:'+'+atr.sab,def:true,nota:'soma Sabedoria'});
  if(preparado&&!cura&&pod('Arsenal do Caçador'))op.push({n:'Arsenal do Caçador',add:'+'+atr.sab,def:true,nota:'soma Sabedoria no dano e na CD'});
  return op}
 function abrir(f,id){
  const it=(f.inv||[]).find(x=>x.id==id);if(!tem(it))return;
  const [d,tp,rs,cura]=ALQ[chave(it)];
  const p={id:'alq:'+it.id,n:it.n,c:0,d:'',s:'Alquímico',dn:{d,tp,rs,cura:!!cura,alq:true,metade:/metade/.test(rs),op:opcoes(f,it,cura)}};
  const gastar=()=>{const c=document.getElementById('pd-gasta');
   if(!c||c.checked){if(num(it.q)>1)it.q=num(it.q)-1;else f.inv=f.inv.filter(x=>x!==it);save()}
   if(typeof refresh=='function')refresh()};
  pdAbrir(f,p,gastar)}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-alq]');if(!b)return;const f=typeof cur=='function'&&cur();if(f)abrir(f,b.dataset.alq)});
 window.ALQ={tem,abrir,tabela:ALQ}
})();
