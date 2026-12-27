/* =====================================================================
   ✨ EFEITOS DE MAGIA — lançar uma magia de bônus publica no chat uma carta do efeito, já com os
   aprimoramentos escolhidos. Arraste a carta (ou use “Aplicar”) no token ou na mini-ficha: a ficha
   passa a ter o efeito (f.efm) e ele aparece na tabela da janela de rolagem até ser encerrado (✕).
   A carta leva só o nome da magia e quantas vezes cada aprimoramento foi usado; os valores são
   calculados aqui, então um texto vindo de outro jogador não inventa bônus.
   Carregar DEPOIS de tabela-poderes.js e antes do chat.
   ===================================================================== */
const EFM=(()=>{
 /* r(mag, índice, valor) usa alvos/condição da tabela; x(alvos, valor, condição) é uma linha própria.
    s:true = situacional (chega desmarcada). a(i) = vezes do aprimoramento i (na ordem do livro). */
 const r=(m,i,v,s)=>({m,i,v,s:!!s}), x=(alvos,v,cond,s)=>({alvos,v,cond:cond||'',s:!!s});
 const fx=(alvo,v)=>({fx:alvo,v});   /* bônus que entra na própria ficha (atributo, Defesa) */
 /* Físico / Mente Divina: os botões mudam conforme os aprimoramentos (um atributo ou os três; +2 ou +4) */
 const divina=(ks,todos)=>({lados:a=>{const v=a(2)||a(3)?4:2;
   if(a(1)||a(3))return {[todos]:()=>ks.map(k=>fx('atr:'+k[0],v))};
   return Object.fromEntries(ks.map(k=>[k[1],()=>[fx('atr:'+k[0],v)]]))}});
 const SKS='acro ades atle atua cava conh cura dipl enga fort furt guer inic inti intu inve joga ladi mist nobr perc pilo refl reli sobr vont luta pont';
 const D={
  'Bênção':a=>[r('Bênção',0,1+a(1))],
  'Oração':{Aliado:a=>[r('Oração',0,2+a(0))],Inimigo:a=>[x(SKS+' atq dano',-(2+a(1)),'')]},
  'Perdição':a=>[x('atq dano',-(1+a(0)),'')],
  'Arma Mágica':a=>[r('Arma Mágica',0,1+a(0)),...(a(2)&&a(1)?[x('dano','2d6','elemento escolhido')]:a(1)?[x('dano','1d6','elemento escolhido')]:[])],
  'Arma de Jade':a=>[r('Arma de Jade',0,1+a(1)),r('Arma de Jade',1,1+a(1),true),...(a(0)?[x('dano',a(2)?'2d4':'1d4','eletricidade')]:[])],
  'Arsenal de Allihanna':()=>[r('Arsenal de Allihanna',0,1)],
  'Heroísmo':a=>[r('Heroísmo',0,a(0)?6:4,true)],
  'Piscar':()=>[r('Piscar',0,2)],
  'Percepção Rubra':a=>[r('Percepção Rubra',0,1+a(1)),fx('def',1+a(1))],
  'Punho de Mitral':a=>[r('Punho de Mitral',0,a(0)?2:1)],
  'Transformação de Guerra':a=>[r('Transformação de Guerra',0,6+a(0)),fx('def',6+a(0))],
  'Manto do Cruzado':()=>[r('Manto do Cruzado',0,'2d8',true)],
  'Euforia de Valkaria':a=>a(1)?[x('vont',5,'')]:[r('Euforia de Valkaria',0,1+a(0),true)],
  'Proteção Divina':a=>[r('Proteção Divina',0,2+a(0)),...(a(1)?[x('fort refl vont',5,'só no próximo teste',true)]:[])],
  'Proteção Contra Magia':a=>a(1)||a(2)?[]:[r('Proteção Contra Magia',0,a(0)?10:5,true)],
  'Dispersar as Trevas':a=>[r('Dispersar as Trevas',0,4+a(0))],
  'Aura Divina':{'Mesma divindade':a=>[x('fort refl vont',10+a(0),''),fx('def',10+a(0))],'Outra divindade':a=>[x('fort refl vont',5+a(0),''),fx('def',5+a(0))]},
  'Primor Atlético':a=>[r('Primor Atlético',0,10),...(a(0)?[x('atle',20,'para saltar, além do +10',true)]:[])],
  'Invisibilidade':()=>[r('Invisibilidade',0,10,true)],
  'Aviso':()=>[r('Aviso (alerta)',0,5,true)],
  'Escapatória de Hyninn':()=>[r('Escapatória de Hyninn',0,5,true)],
  'Disfarce Ilusório':a=>[r('Disfarce Ilusório',0,a(2)?20:10,true)],
  'Metamorfose':()=>[r('Metamorfose',0,20,true)],
  'Paixão de Marah':()=>[r('Paixão de Marah',0,2)],
  'Toque de Megalokk':()=>[r('Toque de Megalokk',0,5),r('Toque de Megalokk',1,-5)],
  'Acalmar Animal':()=>[r('Acalmar Animal',0,10,true)],
  'Futuro Melhor':a=>[r('Futuro Melhor',0,a(1)?'1d4+2':2,true)],
  'Físico Divino':divina([['for','Força'],['des','Destreza'],['con','Constituição']],'Os três físicos'),
  'Mente Divina':divina([['int','Inteligência'],['sab','Sabedoria'],['car','Carisma']],'Os três mentais'),
  'Aparência Perfeita':()=>[fx('atr:car','aparencia'),x('dipl enga',5,'')],
  'Escudo da Fé':a=>[fx('def',2+a(2))],
  'Armadura Arcana':a=>[fx('def',5+a(1))],
  'Imagem Espelhada':a=>[fx('def',6+2*a(0))],
  'Anular a Luz':a=>[fx('def',4+a(0))],
  'Proteção de Tauron':a=>[fx('def',2+2*a(1))]};
 const ANULA={'Bênção':'Perdição','Perdição':'Bênção'};
 const tem=s=>Object.prototype.hasOwnProperty.call(D,s);
 const vezes=ap=>i=>Math.max(0,Math.min(20,Math.floor(+(ap||{})[i]||0)));
 const mapa=(s,ap)=>{const d=D[s];return typeof d=='function'?{'':d}:typeof d.lados=='function'?d.lados(vezes(ap)):d};
 const lados=(s,ap)=>Object.keys(mapa(s,ap));
 function regras(e){if(!e||!tem(e.s))return [];const m=mapa(e.s,e.ap),l=e.lado||'';return Object.prototype.hasOwnProperty.call(m,l)?m[l](vezes(e.ap)):[]}
 const ATRIB={'atr:for':'Força','atr:des':'Destreza','atr:con':'Constituição','atr:int':'Inteligência','atr:sab':'Sabedoria','atr:car':'Carisma',def:'Defesa'};
 /* soma dos efeitos recebidos que mexem na ficha (usado por derive) */
 function ficha(f){const o={};(f.efm||[]).forEach(e=>regras(e).forEach(g=>{if(!g.fx)return;let v=g.v;
   if(v=='aparencia'){const a=f.attr.car,car=(+a.b||0)+(+a.r||0)+(+a.t||0);v=car>=5?2:5-car}
   /* Armadura Arcana não soma com armadura: vale só o que passar do bônus dela */
   if(e.s=='Armadura Arcana'){const arm=(f.inv||[]).find(i=>i.eq&&i.tipo=='armadura');if(arm)v=Math.max(0,v-(+arm.def||0))}
   o[g.fx]=(o[g.fx]||0)+v}));return o}
 const sinal=v=>(String(v).startsWith('-')?'−':'+')+String(v).replace(/^[-+]/,'');
 const nomes={atq:'ataque',dano:'dano',fort:'Fortitude',refl:'Reflexos',vont:'Vontade',atle:'Atletismo',furt:'Furtividade',inic:'Iniciativa',perc:'Percepção',enga:'Enganação',inti:'Intimidação',ades:'Adestramento',dipl:'Diplomacia',ladi:'Ladinagem',atua:'Atuação',joga:'Jogatina',ame:'margem de ameaça'};
 function resumo(e){return regras(e).map(g=>{if(g.fx)return g.v=='aparencia'?'Carisma +2 (ou sobe para 5)':ATRIB[g.fx]+' +'+g.v;const o=g.alvos?g:TABP.regraMag(g.m,g.i);if(!o)return '';const a=o.alvos.split(' ');
   const onde=a.length>20?'perícias'+(a.includes('atq')?', ataque e dano':''):a.join(' ')=='fort refl vont'?'resistências':a.map(k=>nomes[k]||k).join(', ');
   const c=g.alvos?g.cond:o.cond;return sinal(g.alvos?g.v:g.v)+' em '+onde+(c?` (${c})`:'')}).filter(Boolean).join(' · ')}

 /* ---- carta no chat ---- */
 function publica(f,p,ap){
  if(!p||!tem(p.n)||typeof chMesaCid!='function')return;
  const e={s:p.n,ap:{},de:String(f.nome||'').slice(0,80)},notas=[];
  (p.ap||[]).forEach((a,i)=>{const n=vezes(ap)(i);if(!n)return;e.ap[i]=n;notas.push((n>1?n+'× ':'')+String(a))});
  if(!lados(p.n,e.ap).some(l=>regras({...e,lado:l}).length))return;
  const corpo=[...lados(p.n,e.ap).map(l=>(l?l+': ':'')+resumo({...e,lado:l})),...notas.map(t=>'• '+t),'Arraste no token ou na mini-ficha para receber o efeito.'].join('\n');
  const pr=[{txt:true,titulo:'✨ Efeito: '+p.n,corpo,efm:e}];
  if(!chMesaCid()||CH.vis=='eu')chLocal(pr,'',{personagem:chPersonagem()});else chEnvia('msg',pr,'',CH.vis=='gm',chPersonagem())}
 function carta(e){
  if(!e||!tem(e.s))return '';
  return `<div class="efmcarta">${lados(e.s,e.ap).map(l=>{const d=esc(JSON.stringify({s:e.s,ap:e.ap||{},de:e.de||'',lado:l}));
   return `<span class="efmchip" draggable="true" data-efm="${d}" title="Arraste no token ou na mini-ficha">✨ ${esc(e.s)}${l?' · '+esc(l):''}</span><button type="button" class="mini" data-efmap="${d}" title="Aplica no token selecionado (ou no personagem do chat)">Aplicar</button>`}).join('')}</div>`}

 /* ---- receber e encerrar ---- */
 function redesenha(){
  if(typeof save=='function')save();
  if(typeof VT!='undefined'&&VT.open){vtSync();VT.mfH='';vtMF()}
  if(typeof view!='undefined'&&view=='fichas'&&typeof renderFichas=='function')renderFichas()}
 function recebe(f,bruto){
  let e;try{e=typeof bruto=='string'?JSON.parse(bruto):bruto}catch(_){return}
  if(!e||!tem(e.s)||!regras(e).length)return;
  if(!f)return toast('Esse token não tem ficha para receber o efeito');
  if(typeof vtFichaEd=='function'&&!vtFichaEd(f))return toast('Você não pode editar essa ficha: peça ao dono ou ao mestre para aplicar');
  const L=(f.efm||[]).filter(y=>y.s!=e.s),contra=ANULA[e.s];
  if(contra&&L.some(y=>y.s==contra)){f.efm=L.filter(y=>y.s!=contra);redesenha();return toast(`${e.s} e ${contra} se anulam em ${f.nome||'?'}`)}
  const ap={};Object.keys(e.ap||{}).forEach(i=>{const n=vezes(e.ap)(i);if(n&&/^\d{1,2}$/.test(i))ap[i]=n});
  L.push({id:uid(),s:e.s,ap,lado:String(e.lado||''),de:String(e.de||'').slice(0,80)});f.efm=L;
  redesenha();toast(`✨ ${f.nome||'?'} recebeu ${e.s}`)}
 function encerra(f,id){if(!f)return;f.efm=(f.efm||[]).filter(y=>y.id!=id);redesenha()}
 const chips=(f,ed)=>(f.efm||[]).filter(e=>tem(e.s)).map(e=>`<span class="efmativo" title="${esc(resumo(e))}">✨ ${esc(e.s)}${ed?` <button type="button" data-efmx="${esc(e.id)}" aria-label="Encerrar ${esc(e.s)}" title="Encerrar o efeito">✕</button>`:''}</span>`).join('');

 const barra=f=>{const h=chips(f,true);return h?`<div class="efmbarra">${h}</div>`:''};

 /* ---- arrastar e soltar ---- */
 const TIPO='application/x-arton-efm';
 const alvo=e=>{const t=e.target;return t&&t.closest?t.closest('#vtcv,#vtmf'):null};
 const eEfm=e=>!!e.dataTransfer&&[...(e.dataTransfer.types||[])].includes(TIPO);
 document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-efm]');if(!c)return;e.dataTransfer.setData(TIPO,c.dataset.efm);e.dataTransfer.effectAllowed='copy'},true);
 document.addEventListener('dragover',e=>{if(!eEfm(e)||!alvo(e))return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy'},true);
 document.addEventListener('drop',e=>{if(!eEfm(e))return;const z=alvo(e);if(!z)return;e.preventDefault();e.stopPropagation();
  const t=z.id=='vtmf'?VT.tokens.find(y=>y.id==VT.mf):vtHit(vtPt(e));
  if(!t)return toast('Solte em cima de um token');
  recebe(vtFicha(t),e.dataTransfer.getData(TIPO))},true);
 document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);
  const a=q('[data-efmap]'),x=q('[data-efmx]');
  if(a){e.preventDefault();e.stopPropagation();
   const t=typeof VT!='undefined'&&VT.open?VT.tokens.find(y=>y.id==VT.sel):null;
   return recebe(t?vtFicha(t):chFicha(),a.dataset.efmap)}
  if(x){e.preventDefault();e.stopPropagation();
   const naJanela=x.closest('#rolmod'),mf=x.closest('#vtmf');
   const f=naJanela?RMS.f:mf?vtFicha(VT.tokens.find(y=>y.id==VT.mf)):cur();
   encerra(f,x.dataset.efmx);if(naJanela)rmRefazTab()}},true);
 return {tem,regras,resumo,ficha,publica,carta,recebe,encerra,chips,barra}
})();
