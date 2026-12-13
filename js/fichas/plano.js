/* =====================================================================
   PLANO DE EVOLUÇÃO — define de antemão o que a ficha ganha em cada nível
   · Aba 🗺️ Plano: cada linha é uma entrada  {id, niv, cl?, tipo, ok, …}
       tipo 'pod'  → poder (do catálogo ou personalizado)        → entra em f.pod
       tipo 'mag'  → magia (do catálogo ou personalizada)        → entra em f.mag
       tipo 'atr'  → +N num atributo (valor base)                → f.attr[k].b
       tipo 'per'  → treinar uma perícia                         → f.per[k].tr
       tipo 'ef'   → efeito permanente (ex.: +1 PM, +1 Defesa)   → f.ef
       tipo 'nota' → lembrete (só avisa ao chegar no nível)
   · niv = nível a alcançar. cl vazio = nível total do personagem; com nome de classe = nível NAQUELA classe.
   · Ao subir de nível (botões +/− da classe, trocar de classe…) a ficha aplica sozinha tudo o que ficou
     ao alcance e marca a entrada como aplicada (ok:true). Itens aplicados levam  pl:<id da entrada>
     para poderem ser desfeitos (↩) ou saírem sozinhos se o nível for reduzido (opção f.plRev, ligada por padrão).
   · Se o poder/magia já estiver na ficha, a entrada só é marcada (ad.ja) e nada é removido ao desfazer.
   · Os dados ficam em f.plano (vão no Exportar/Importar e na sincronização).
   ===================================================================== */
const plLista=f=>Array.isArray(f.plano)?f.plano:(f.plano=[]);
const plClone=o=>JSON.parse(JSON.stringify(o));
const plNivTotal=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0);
/* nível que vale para a entrada: total, ou o da classe escolhida */
const plNivDe=(f,e)=>e.cl?(f.classes||[]).filter(c=>c.n==e.cl).reduce((a,c)=>a+(+c.niv||0),0):plNivTotal(f);
const plAlcancou=(f,e)=>plNivDe(f,e)>=(+e.niv||1);
const PL_TIPOS=[['pod','💠 Poder'],['mag','✨ Magia'],['atr','📈 Atributo'],['per','🎓 Perícia treinada'],['ef','🧪 Efeito permanente'],['nota','📝 Lembrete']];
const PL_ICO=Object.fromEntries(PL_TIPOS.map(([k,l])=>[k,l.split(' ')[0]]));

/* texto de uma entrada */
function plDesc(f,e){
 const sub=[];let tit='';
 if(e.tipo=='pod'||e.tipo=='mag'){tit=e.n||'(sem nome)';
  if(e.tipo=='mag'&&e.ci)sub.push(e.ci+'º círculo');
  if(e.tipo=='pod'&&e.s)sub.push(e.s);
  if(!e.cat)sub.push('personalizado')}
 else if(e.tipo=='atr'){const a=ATRN[e.k];tit=`${a?a[1]:e.k} ${e.v>=0?'+':'−'}${Math.abs(e.v)}`;sub.push('no valor base')}
 else if(e.tipo=='per'){const s=skillList(f).find(x=>x.k==e.k);tit='Treinar '+(s?s.l:e.k)}
 else if(e.tipo=='ef'){const al=(EFALVO.find(x=>x[0]==e.alvo)||[,e.alvo])[1];tit=(e.n||'Efeito')+` (${al} ${e.v>=0?'+':'−'}${Math.abs(e.v)})`}
 else{tit=e.n||'Lembrete'}
 if(e.d&&e.tipo!='pod'&&e.tipo!='mag')sub.push(e.d);
 return {tit,sub:sub.join(' · ')}}

/* ---------- aplicar / desfazer UMA entrada ---------- */
function plAplicaUm(f,e){
 const C=CAT();e.ad={};
 if(e.tipo=='pod'){
  if(f.pod.some(p=>p.n==e.n)){e.ad.ja=1}
  else{const src=e.cat?C.pod.find(p=>p.n==e.n&&(!e.s||p.s==e.s)&&(!e.t||p.t==e.t))||C.pod.find(p=>p.n==e.n):null;
   const p=src?{...plClone(src),id:uid()}:{id:uid(),n:e.n,c:Math.max(0,+e.c||0),e:'',d:e.d||'',f:'Plano de evolução',t:'custom',s:'',gc:[]};
   p.pl=e.id;f.pod.push(p)}}
 else if(e.tipo=='mag'){
  if(f.mag.some(p=>p.n==e.n)){e.ad.ja=1}
  else{const src=e.cat?C.mag.find(p=>p.n==e.n):null;
   const p=src?{...plClone(src),id:uid()}:{id:uid(),n:e.n,c:Math.max(0,+e.c||0),e:'',d:e.d||'',f:'Plano de evolução',gc:[],t:'arc',ci:+e.ci||1,es:'',al:'',av:'',ar:'',ef:'',du:'',dv:0,ds:'',rs:'',dm:[]};
   p.pl=e.id;f.mag.push(p)}}
 else if(e.tipo=='atr'&&f.attr[e.k]){f.attr[e.k].b=num(f.attr[e.k].b)+num(e.v)}
 else if(e.tipo=='per'){const st=f.per[e.k]||(f.per[e.k]={});e.ad.antes=!!st.tr;st.tr=true}
 else if(e.tipo=='ef'){f.ef.push({n:e.n||'Plano de evolução',alvo:e.alvo,v:num(e.v),on:true,pl:e.id})}
 e.ok=true;
 const d=plDesc(f,e);return (PL_ICO[e.tipo]||'')+' '+d.tit}
function plDesfazUm(f,e){
 const a=e.ad||{};
 if(e.tipo=='pod'&&!a.ja)f.pod=f.pod.filter(p=>p.pl!=e.id);
 else if(e.tipo=='mag'&&!a.ja)f.mag=f.mag.filter(p=>p.pl!=e.id);
 else if(e.tipo=='atr'&&f.attr[e.k])f.attr[e.k].b=num(f.attr[e.k].b)-num(e.v);
 else if(e.tipo=='per'&&f.per[e.k]&&!a.antes)f.per[e.k].tr=false;
 else if(e.tipo=='ef')f.ef=f.ef.filter(x=>x.pl!=e.id);
 e.ok=false;delete e.ad;
 const d=plDesc(f,e);return d.tit}

/* aplica o que o nível alcançou e desfaz o que deixou de valer. Devolve {ap:[],rv:[]}; não salva */
function plSync(f){
 const rev=f.plRev!==false,r={ap:[],rv:[]};
 plLista(f).forEach(e=>{const alc=plAlcancou(f,e);
  if(!e.ok&&alc)r.ap.push(plAplicaUm(f,e));
  else if(e.ok&&!alc&&rev)r.rv.push(plDesfazUm(f,e))});
 return r}
function plAuto(f){
 if(!f||!plLista(f).length)return;
 const r=plSync(f);if(!r.ap.length&&!r.rv.length)return;
 save();
 const m=[];if(r.ap.length)m.push('🗺️ Plano aplicado: '+r.ap.join(', '));if(r.rv.length)m.push('removido: '+r.rv.join(', '));
 toast(m.join(' · '))}
/* sobe junto com as habilidades automáticas (hbAuto roda ao mudar nível, classe ou raça) */
{const _h=hbAuto;hbAuto=function(f){_h(f);try{plAuto(f)}catch(e){console.error(e)}}}

/* ---------- aba 🗺️ Plano ---------- */
function planoHTML(f,D){
 const L=plLista(f),niv=D.nivel;
 const ord=L.map((e,i)=>({e,i})).sort((a,b)=>(+a.e.niv||0)-(+b.e.niv||0)||a.i-b.i);
 const grupos=[];ord.forEach(({e})=>{const g=grupos[grupos.length-1];if(g&&g.n==(+e.niv||1))g.L.push(e);else grupos.push({n:+e.niv||1,L:[e]})});
 const clsNomes=[...new Set(f.classes.map(c=>c.n).filter(Boolean))];
 const linha=e=>{const d=plDesc(f,e),alc=plAlcancou(f,e),ja=e.ok&&e.ad&&e.ad.ja;
  const st=e.ok?`<span class="plst ok">✅ aplicado${ja?' (já estava na ficha)':''}</span>`:alc?`<span class="plst pend">⏳ pendente</span>`:`<span class="plst">faltam ${(+e.niv||1)-plNivDe(f,e)} nível(is)</span>`;
  return `<div class="plr${e.ok?' ok':''}"><span class="plic">${PL_ICO[e.tipo]||'•'}</span>
   <div class="plx"><b>${esc(d.tit)}</b>${d.sub?`<small>${esc(d.sub)}</small>`:''}${e.cl?`<small class="plcl">no nível de ${esc(e.cl)}</small>`:''}</div>
   <div class="pla">${st}
    <label class="plnv" title="Nível em que entra">nv <input type="number" min="1" max="20" value="${+e.niv||1}" data-plx="niv" data-id="${e.id}"></label>
    ${e.ok?`<button class="mini" data-pl="undo" data-id="${e.id}" title="Tira da ficha o que o plano colocou e volta a entrada para pendente">↩</button>`:`<button class="mini" data-pl="now" data-id="${e.id}" title="Aplicar agora, sem esperar o nível">▶</button>`}
    <button class="mini" data-pl="del" data-id="${e.id}" title="Apagar do plano (não mexe no que já está na ficha)" aria-label="Apagar do plano">✕</button></div></div>`};
 return `<div class="card plano"><h3>🗺️ Plano de evolução <span class="acc mut2">nível <b>${niv}</b> <button class="pri mini" data-pl="novo">＋ Planejar</button></span></h3>
  <p class="dica" style="margin-top:0">Escolha agora o que a ficha ganha em cada nível — poder, magia, atributo, perícia, efeito ou lembrete. Quando você subir de nível (botão <b>+</b> da classe), tudo o que ficou ao alcance é <b>adicionado sozinho</b>.</p>
  <div class="plopt"><label><input type="checkbox" id="plrev" ${f.plRev!==false?'checked':''}> Desfazer sozinho se eu diminuir o nível</label>
   ${L.some(e=>e.ok)?`<button class="mini" data-pl="limpa" title="Tira da lista as entradas já aplicadas (o que está na ficha continua lá)">🧹 Limpar aplicadas</button>`:''}</div>
  ${grupos.map(g=>`<div class="plg"><div class="gh">Nível ${g.n}<span class="plgs">${niv>=g.n?'alcançado':`faltam ${g.n-niv}`}</span></div>${g.L.map(linha).join('')}</div>`).join('')||`<p class="dica">Nada planejado ainda. Clique em <b>＋ Planejar</b>, escolha o nível e o que entra nele.</p>`}
  ${clsNomes.length>1?`<p class="dica">Multiclasse: ao planejar, dá para amarrar a entrada ao nível de uma classe específica.</p>`:''}</div>`}

/* ---------- janela “＋ Planejar” ---------- */
const PLS={niv:2,cl:'',tipo:'pod',q:'',fl:'',k:'for',v:1,per:'',alvo:'pv',n:'',d:'',c:0,ci:1,vs:0};
function plListaCat(f){
 const C=CAT(),q=norm(PLS.q||''),t=PLS.tipo;let L=[];
 if(t=='pod')L=C.pod.map((p,i)=>[p,i]).filter(([p])=>(!q||norm(p.n).includes(q))&&(!PLS.fl||p.t==PLS.fl)&&!(typeof chOculta=='function'&&chOculta(f,p)));
 else L=C.mag.map((p,i)=>[p,i]).filter(([p])=>(!q||norm(p.n).includes(q))&&(!PLS.fl||p.ci==PLS.fl));
 const tem=new Set((t=='pod'?f.pod:f.mag).map(p=>p.n));
 const plan=plLista(f).filter(e=>e.tipo==t);
 const lin=L.slice(0,60).map(([p,i])=>{const pl=plan.filter(e=>e.n==p.n);
  return `<details class="pw"><summary><b>${esc(p.n)}</b>${p.c?`<span class="cost">${p.c} PM</span>`:''}<small>${t=='pod'?esc(p.s||PTIPO[p.t]||''):p.ci+'º · '+(MTIPO[p.t]||'')}</small>
   ${pl.length?`<span class="badge">planejado nv ${pl.map(e=>e.niv).join(', ')}</span>`:tem.has(p.n)?'<span class="badge">na ficha</span>':''}<button class="pri mini" data-pl="addcat" data-i="${i}">＋ Nv ${PLS.niv}</button></summary>
   <div class="corpo"><p>${esc(p.d)}</p>${typeof apHTML=='function'?apHTML(p):''}<small class="mut2">${esc(p.f||'')}</small></div></details>`}).join('');
 return {n:L.length,h:lin||'<p class="dica">Nada encontrado.</p>'+(L.length>60?'':''),mais:L.length>60?`<p class="dica">Mostrando 60 de ${L.length} — refine a busca.</p>`:''}}
function plModal(f){
 const cls=[...new Set(f.classes.map(c=>c.n).filter(Boolean))],t=PLS.tipo,C=CAT();
 let corpo='';
 if(t=='pod'||t=='mag'){
  const r=plListaCat(f);
  corpo=`<div class="mfil"><input type="search" id="plq" placeholder="Buscar ${t=='pod'?'poder':'magia'} pelo nome…" value="${esc(PLS.q)}" autocomplete="off">
   ${t=='pod'?`<select data-plf="fl">${optsOf(Object.entries(PTIPO).filter(x=>x[0]!='custom'),PLS.fl,'Todos os tipos')}</select>`:`<select data-plf="fl">${optsOf([1,2,3,4,5].map(c=>[c,c+'º círculo']),PLS.fl,'Todos os círculos')}</select>`}</div>
   <div class="mlist plcat">${r.h}${r.mais}</div>
   <details class="pldet"><summary>Não está no catálogo? Planejar um ${t=='pod'?'poder':'magia'} personalizado</summary>
    <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:8px">
     <label class="fld" style="grid-column:1/-1">Nome<input data-plf="n" value="${esc(PLS.n)}"></label>
     <label class="fld">Custo (PM)<input type="number" min="0" data-plf="c" value="${PLS.c}"></label>
     ${t=='mag'?`<label class="fld">Círculo<select data-plf="ci">${optsOf([1,2,3,4,5].map(c=>[c,c+'º']),PLS.ci)}</select></label>`:''}
     <label class="fld" style="grid-column:1/-1">Descrição<textarea data-plf="d" rows="3">${esc(PLS.d)}</textarea></label></div>
    <button class="pri" data-pl="addcus">＋ Planejar para o nível ${PLS.niv}</button></details>`}
 else if(t=='atr'){corpo=`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
   <label class="fld">Atributo<select data-plf="k">${optsOf(ATR.map(a=>[a[0],a[1]]),PLS.k)}</select></label>
   <label class="fld">Aumento<input type="number" data-plf="v" value="${PLS.v}"></label></div>
   <p class="dica">Em Tormenta20 o atributo sobe +1 nos níveis 4, 8, 12 e 16 (e 20). Soma no valor <b>base</b> da ficha.</p>
   <button class="pri" data-pl="addcus">＋ Planejar para o nível ${PLS.niv}</button>`}
 else if(t=='per'){const sk=skillList(f),sel=PLS.per||(sk[0]&&sk[0].k);corpo=`<label class="fld">Perícia<select data-plf="per">${optsOf(sk.map(s=>[s.k,s.l]),sel)}</select></label>
   <p class="dica">Marca a perícia como treinada ao chegar no nível (o bônus de treino já acompanha o nível).</p>
   <button class="pri" data-pl="addcus">＋ Planejar para o nível ${PLS.niv}</button>`}
 else if(t=='ef'){corpo=`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
   <label class="fld" style="grid-column:1/-1">Nome do efeito<input data-plf="n" value="${esc(PLS.n)}" placeholder="Ex.: Robustez"></label>
   <label class="fld">Alvo<select data-plf="alvo">${optsOf(EFALVO,PLS.alvo)}</select></label>
   <label class="fld">Valor<input type="number" data-plf="v" value="${PLS.v}"></label></div>
   <p class="dica">Vai para a aba 🧪 Efeitos, ligado. Bom para “+1 PV/PM”, “+1 Defesa”, “+2 em Fortitude”…</p>
   <button class="pri" data-pl="addcus">＋ Planejar para o nível ${PLS.niv}</button>`}
 else{corpo=`<label class="fld">Lembrete<input data-plf="n" value="${esc(PLS.n)}" placeholder="Ex.: Escolher nova divindade"></label>
   <label class="fld">Detalhes (opcional)<textarea data-plf="d" rows="3">${esc(PLS.d)}</textarea></label>
   <button class="pri" data-pl="addcus">＋ Planejar para o nível ${PLS.niv}</button>`}
 return `<div class="topo"><h2>🗺️ Planejar evolução</h2><button data-fechar>✕</button></div>
  <div class="plform"><label class="fld">Ao chegar no nível<input type="number" min="1" max="20" data-plf="niv" value="${PLS.niv}"></label>
   <label class="fld">Contado em<select data-plf="cl"><option value="">Nível do personagem</option>${cls.map(c=>`<option value="${esc(c)}"${PLS.cl==c?' selected':''}>Nível de ${esc(c)}</option>`).join('')}</select></label>
   <label class="fld">O que ganha<select data-plf="tipo">${optsOf(PL_TIPOS,PLS.tipo)}</select></label></div>${corpo}`}
function plReabre(f){const sc=document.querySelector('#modal .mlist')?.scrollTop||0;modal(plModal(f));const l=document.querySelector('#modal .mlist');if(l)l.scrollTop=sc}

/* ---------- criar entrada ---------- */
function plNova(f,base){
 const e={id:uid(),niv:clamp(Math.round(+PLS.niv)||1,1,20),tipo:PLS.tipo,ok:false,...base};
 if(PLS.cl)e.cl=PLS.cl;
 plLista(f).push(e);
 const alc=plAlcancou(f,e);let msg='';
 if(alc){msg=' · já alcançado: '+plAplicaUm(f,e)}
 save();renderFichas();toast(`Planejado para o nível ${e.niv}: ${plDesc(f,e).tit}${msg}`);return e}

/* ---------- eventos ---------- */
document.addEventListener('click',ev=>{
 const el=ev.target.closest&&ev.target.closest('[data-pl]');if(!el)return;const f=cur();if(!f)return;
 const a=el.dataset.pl,id=el.dataset.id,L=plLista(f),e=L.find(x=>x.id==id),C=CAT();
 switch(a){
  case 'novo':PLS.niv=Math.min(20,plNivTotal(f)+1);PLS.q='';PLS.fl='';modal(plModal(f));break;
  case 'addcat':{ev.preventDefault();const src=C[PLS.tipo=='pod'?'pod':'mag'][+el.dataset.i];if(!src)break;
   const b=PLS.tipo=='pod'?{n:src.n,s:src.s||'',t:src.t||'',cat:1}:{n:src.n,ci:src.ci,cat:1};
   plNova(f,b);plReabre(f);break}
  case 'addcus':{const t=PLS.tipo;let b=null;
   if(t=='pod'||t=='mag'){const n=String(PLS.n).trim();if(!n)return toast('Dê um nome');b={n,c:Math.max(0,Math.round(+PLS.c)||0),d:PLS.d};if(t=='mag')b.ci=+PLS.ci||1}
   else if(t=='atr'){b={k:PLS.k,v:Math.round(+PLS.v)||1}}
   else if(t=='per'){const sk=skillList(f);b={k:PLS.per||(sk[0]&&sk[0].k)}}
   else if(t=='ef'){if(!(+PLS.v))return toast('Informe o valor do efeito');b={n:String(PLS.n).trim()||'Plano de evolução',alvo:PLS.alvo,v:+PLS.v}}
   else{const n=String(PLS.n).trim();if(!n)return toast('Escreva o lembrete');b={n,d:PLS.d}}
   plNova(f,b);if(t=='pod'||t=='mag'){PLS.n='';PLS.d='';PLS.c=0}plReabre(f);break}
  case 'del':if(e){L.splice(L.indexOf(e),1);save();renderFichas()}break;
  case 'now':if(e){const r=plAplicaUm(f,e);save();renderFichas();toast('🗺️ Aplicado: '+r)}break;
  case 'undo':if(e){const r=plDesfazUm(f,e);save();renderFichas();toast('Desfeito: '+r)}break;
  case 'limpa':{const n=L.filter(x=>x.ok).length;if(n&&confirm(`Tirar ${n} entrada(s) já aplicada(s) do plano? O que está na ficha continua lá.`)){f.plano=L.filter(x=>!x.ok);save();renderFichas()}break}
 }});
document.addEventListener('input',ev=>{const el=ev.target;
 if(el.id=='plq'){PLS.q=el.value;const f=cur();if(!f)return;const r=plListaCat(f),m=$('modal'),l=m.querySelector('.plcat');if(l)l.innerHTML=r.h+r.mais;return}
 const k=el.dataset&&el.dataset.plf;if(!k)return;
 if(['n','d','c','v','niv'].includes(k)){PLS[k]=el.type=='number'?(el.value===''?'':+el.value):el.value;
  if(k=='niv'){const f=cur();if(f)document.querySelectorAll('#modal [data-pl=addcat]').forEach(b=>b.textContent='＋ Nv '+(PLS.niv||1));document.querySelectorAll('#modal [data-pl=addcus]').forEach(b=>b.textContent=b.textContent.replace(/nível .*$/,'nível '+(PLS.niv||1)))}}});
document.addEventListener('change',ev=>{const el=ev.target,f=cur();if(!f)return;
 if(el.id=='plrev'){f.plRev=el.checked;save();return}
 const x=el.dataset&&el.dataset.plx;
 if(x=='niv'){const e=plLista(f).find(y=>y.id==el.dataset.id);if(!e)return;e.niv=clamp(Math.round(+el.value)||1,1,20);
  const r=plSync(f);save();renderFichas();if(r.ap.length)toast('🗺️ Aplicado: '+r.ap.join(', '));else if(r.rv.length)toast('Removido: '+r.rv.join(', '));return}
 const k=el.dataset&&el.dataset.plf;if(!k)return;
 if(['tipo','cl','fl','ci','k','per','alvo'].includes(k)){PLS[k]=el.value;if(k=='tipo'){PLS.fl='';PLS.q=''}plReabre(f)}});
