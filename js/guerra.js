/* =====================================================================
   ⚔️ GUERRA ARTONIANA DENTRO DO VTT — Escudo do Mestre da Jornada Heroica (Jambô, Tormenta20)
   Botão ⚔️ na barra da esquerda (grupo Referência, só o mestre) abre uma janela flutuante (arrastável, redimensionável e
   minimizável) com o TEXTO COMPLETO do livro na ordem impressa: campanha e como conduzir, os 3 arcos com todas as aventuras
   (cada cena é uma seção que só é desenhada ao abrir), interlúdio, apêndices, um índice das fichas de criatura e busca.
   Dados: js/data/guerra-texto.js (GUETXT), baixado só quando um grupo é aberto ou na busca; gerado por tools/gerar-guerra-texto.mjs.
   Fichas prontas: AMF (guerra-fichas.js via carregaAmeacas) com amxFicha/amxTexto. Carrega DEPOIS de vtt.js e rubi.js.
   ===================================================================== */
const GU={q:'',aberto:{},fch:{}};
const guPg=p=>p?`<span class="vxpg">p. ${p}</span>`:'';
function guBloco(k,titulo,corpo,cls=''){
 const ab=!k||GU.aberto[k];
 return `<details class="vxd ${cls}"${k?` data-vk="gu:${esc(k)}"`:''}${ab?' open':''}><summary>${titulo}</summary><div class="vxcorpo">${corpo}</div></details>`}

/* ---- fichas prontas (AMF) ---- */
const guAmf=nome=>typeof AMF!='undefined'?AMF.find(a=>/Guerra Artoniana/.test(a.lv||'')&&norm(a.n)==norm(nome)):null;
function guNpc(nome){
 const a=guAmf(nome),k='f:'+nome;
 if(!a)return '';
 return `<div class="rbnpc"><span class="nm"><b>${esc(a.n)}</b> <span class="vxnd">ND ${esc(a.nd)}</span> ${guPg(a.p)} <span class="vxcat">${esc(a.rl||'')}</span></span>
  <button type="button" data-gu="ficha" data-v="${esc(nome)}">${GU.fch[k]?'▾':'📖'} Ficha</button><button type="button" data-gu="copiar" data-v="${esc(nome)}">📋</button></div>
  ${GU.fch[k]&&typeof amxFicha=='function'?`<div class="rbfc">${amxFicha(a)}</div>`:''}`}

/* ---- carregamento do texto ---- */
const GUT_ARQ='guerra-texto.js?v=4e450f50';
function guCarregaTexto(){
 if(typeof GUETXT!='undefined')return Promise.resolve(GUETXT);
 if(GU.txtP)return GU.txtP;
 GU.txtP=new Promise((ok,er)=>{const s=document.createElement('script');s.src='js/data/'+GUT_ARQ;
  s.onload=()=>{s.remove();ok(GUETXT)};s.onerror=()=>{s.remove();GU.txtP=null;GU.txtErr=1;er(new Error(GUT_ARQ))};document.head.appendChild(s)});
 return GU.txtP}
function guTxtPede(){
 if(GU.txtPedido)return;GU.txtPedido=1;GU.txtErr=0;
 guCarregaTexto().then(()=>{GU.txtPedido=0;document.dispatchEvent(new Event('gu-txt-pronto'))}).catch(()=>{GU.txtPedido=0;document.dispatchEvent(new Event('gu-txt-pronto'))})}
const guTxtMsg=()=>GU.txtErr?'<p class="mut">Não consegui carregar o texto do livro. Verifique a conexão e abra o grupo de novo.</p>':'<p class="mut">⏳ Carregando o texto do livro…</p>';

/* ---- blocos de texto ---- */
const guTxtLb=/^(Criaturas?|Derrota|Vitória|Recompensa|Tesouro)\./;
function guTxtP(t){const m=guTxtLb.exec(t);return `<p>${m?`<b>${m[1]}.</b>`+esc(t.slice(m[0].length)):esc(t)}</p>`}
function guTxtSb(b,id){
 const nome=b[1],a=nome&&typeof AMF!='undefined'?guAmf(nome):null;
 return guBloco('sb:'+id,`📊 <b>${esc(nome||'Ficha (trechos soltos)')}</b>${a?` <span class="vxnd">ND ${esc(a.nd)}</span>`:''}`,
  b[2].map(rbSbL).join('')+(a?guNpc(nome):''),'rbsb')}
function guTxtCorpo(S){
 let o='',ul=false;const fe=()=>{if(ul){o+='</ul>';ul=false}};
 S.b.forEach((b,i)=>{const t=b[0];
  if(t=='li'){if(!ul){o+='<ul class="rbm">';ul=true}o+=`<li>${esc(b[1])}</li>`;return}
  fe();
  if(t=='p')o+=guTxtP(b[1]);
  else if(t=='h3')o+=`<h4 class="rbh3">${esc(b[1])}</h4>`;
  else if(t=='h4')o+=`<h5 class="rbh4">${esc(b[1])}</h5>`;
  else if(t=='pg')o+=`<div class="rbpg">p. ${b[1]}</div>`;
  else if(t=='nd')o+=`<span class="vxnd rbndl">${esc(b[1])}</span>`;
  else if(t=='sb')o+=guTxtSb(b,S.id+'.'+i)});
 fe();return o}
function guTxtAcha(id){if(typeof GUETXT=='undefined')return null;for(const T of GUETXT){const S=T.s.find(x=>x.id==id);if(S)return S}return null}
function guTxtSec(S,titulo){
 const k='tx:'+S.id,ab=!!GU.aberto[k];
 return `<details class="vxd" data-vk="gu:${k}" data-tx="${S.id}"${ab?' open':''}><summary>${titulo||`<b>${esc(S.n)}</b>`}${guPg(S.pg)}</summary><div class="vxcorpo">${ab?guTxtCorpo(S):''}</div></details>`}
const guTopo=id=>typeof GUETXT=='undefined'?null:GUETXT.find(T=>T.id==id);
/* um bloco grande do livro (aventura, capítulo…): título + suas seções (cenas), cada uma desenhada só quando aberta */
function guTxtTopo(T){
 if(!T)return '';
 const ss=T.s.map(S=>guTxtSec(S)).join('');
 return guBloco('txt:'+T.id,`<b>${esc(T.n)}</b>${guPg(T.pg)}`,ss)}
const GU_AVISO='<p class="mut">Texto original do livro, na ordem impressa, com a página de cada trecho. Vem da extração automática do PDF: em páginas de duas colunas alguns trechos (e as fichas de criatura) podem sair fora de ordem ou picotados. Na dúvida, confira no livro; as fichas prontas estão na aba 🐉 Ameaças e no botão 📖 de cada ficha.</p>';
function guComTexto(k,fn){
 if(typeof GUETXT=='undefined'){
  if(GU.aberto[k]||GU.q.trim())guTxtPede();
  return GU.aberto[k]?guTxtMsg():'<p class="mut">Abra para carregar o texto do livro (≈ 1,3 MB, baixado só uma vez).</p>'}
 return fn()}
const GUGRUPOS=[
 ['camp','📖','Campanha e como conduzir',['pref','intro','guia']],
 ['arco1','🗺️','Arco 1: Sombras Sob Svalas',['arco1','a1','a2','a3','a4','a5','a6','a7']],
 ['inter','🧭','Interlúdio: Jornadas Paralelas',['inter']],
 ['arco2','🔥','Arco 2: Agora É Guerra!',['arco2','a11','a12','a13a','a13b','a13c','a14','a15','a16']],
 ['arco3','👑','Arco 3: Em Busca da Rainha-Imperatriz',['arco3','a17','a18','a19a','a19b','a20']],
 ['ap','📚','Apêndices: Domínios, Batalhas e Criaturas por ND',['apa','apb','apc']]];
const guGrupoDe=id=>(GUGRUPOS.find(g=>g[3].includes(id))||['camp'])[0];
const guGrupoFn=g=>()=>guComTexto(g[0],()=>GU_AVISO+g[3].map(id=>guTxtTopo(guTopo(id))).join(''));
/* índice das fichas de criatura do livro */
function guFichas(){
 return guComTexto('fich',()=>{
  const por=GUETXT.map(T=>{const l=[];T.s.forEach(S=>S.b.forEach((b,i)=>{if(b[0]=='sb'&&b[1])l.push([S,b,i])}));return [T,l]}).filter(x=>x[1].length);
  return '<p class="mut">Todas as fichas de criaturas e NPCs, por aventura, como saem do livro (a extração pode ter embaralhado linhas; use 📖 Ficha para a versão certa).</p>'
   +por.map(([T,l])=>guBloco('fl:'+T.id,`<b>${esc(T.n)}</b> <small>(${l.length})</small>`,l.map(([S,b,i])=>guTxtSb(b,S.id+'.'+i)).join(''))).join('')})}
const GUGRUPOS_ALL=GUGRUPOS.map(g=>[g[0],g[1],g[2],guGrupoFn(g)]).concat([['fich','🐉','Fichas de criaturas e NPCs',guFichas]]);

/* ---- busca no texto ---- */
function guTxtIdx(){
 if(GU.txtIdx)return GU.txtIdx;
 const ix=[];GUETXT.forEach(T=>T.s.forEach(S=>{let pg=S.pg;S.b.forEach(b=>{
  if(b[0]=='pg'){pg=b[1];return}
  const tx=b[0]=='sb'?[b[1]||'',...b[2]].join(' · '):b[1];
  if(typeof tx=='string'&&tx&&b[0]!='nd')ix.push({T,S,pg,b0:b[0],t:tx,n:norm(tx)})})}));
 return GU.txtIdx=ix}
function guSnip(t,qn){
 const n=norm(t),i=n.indexOf(qn);if(i<0)return esc(t.slice(0,300));
 if(n.length!=t.length)return esc(t.length>320?t.slice(Math.max(0,i-120),i+200)+'…':t);
 const a=Math.max(0,i-120),z=Math.min(t.length,i+qn.length+200);
 return (a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+qn.length))+'</mark>'+esc(t.slice(i+qn.length,z))+(z<t.length?'…':'')}
function guBusca(){
 if(typeof GUETXT=='undefined'){guTxtPede();return guTxtMsg()}
 const qn=norm(GU.q.trim()),hit=guTxtIdx().filter(x=>x.n.includes(qn)),mostra=hit.slice(0,60);
 const fich=typeof AMF!='undefined'?AMF.filter(a=>/Guerra Artoniana/.test(a.lv||'')&&norm(a.n).includes(qn)):[];
 return `<p class="mut">${hit.length+fich.length} resultado(s) para “${esc(GU.q)}”</p>`
  +(fich.length?`<h3 class="vxtit">Fichas prontas (${fich.length})</h3>${fich.map(a=>guNpc(a.n)).join('')}`:'')
  +(hit.length?`<h3 class="vxtit">No texto do livro (${hit.length})</h3>${hit.length>mostra.length?`<p class="mut">Mostrando os ${mostra.length} primeiros: refine a busca.</p>`:''}`
  +mostra.map(x=>`<div class="vxd rbhit"><div class="rbc">${esc(x.T.n)}${x.T.s.length>1?' › '+esc(x.S.n):''} ${guPg(x.pg)} <button type="button" data-gu="txt-ir" data-v="${x.S.id}">📜 Abrir a seção</button></div><p>${x.b0=='sb'?'📊 ':/^h/.test(x.b0)?'<b>Título:</b> ':''}${guSnip(x.t,qn)}</p></div>`).join(''):'')}

/* ---- janela no VTT ---- */
(function(){
 if(typeof VT=='undefined'||typeof rbSbL!='function')return;
 const S=VT.ui.gue=Object.assign({x:140,y:110,w:540,h:0,min:false},VT.ui.gue&&typeof VT.ui.gue=='object'?VT.ui.gue:{});
 const win=()=>$('vtgue'),aberta=()=>{const w=win();return !!w&&!w.hidden};
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 const gm=()=>typeof vtGmI=='function'?vtGmI():true;

 function render(){const c=$('vtguec');if(!c)return;const y=c.scrollTop;
  c.innerHTML=GU.q.trim()?guBusca():GUGRUPOS_ALL.map(([k,e,n,f])=>guBloco(k,`${e} <b>${n}</b>`,f(),'vxg')).join('');
  c.scrollTop=y}

 function aplica(){const w=win();if(!w)return;const pr=w.parentElement.getBoundingClientRect();
  if(!pr.width||!pr.height)return;
  S.w=Math.min(Math.max(300,+S.w||540),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,+S.x||0),Math.max(0,pr.width-Math.min(S.w,pr.width)));
  S.y=Math.min(Math.max(0,+S.y||0),Math.max(0,pr.height-48));
  w.style.left=S.x+'px';w.style.top=S.y+'px';w.style.width=S.w+'px';
  w.style.maxHeight=Math.max(180,pr.height-S.y-8)+'px';
  w.style.height=S.min||!S.h?'':Math.min(Math.max(180,S.h),Math.max(180,pr.height-S.y-8))+'px';
  w.classList.toggle('min',!!S.min);
  const m=w.querySelector('[data-vtgue="min"]');m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}

 function monta(){if(win())return;const t=$('vtt');if(!t)return;const w=document.createElement('div');w.id='vtgue';w.hidden=true;
  w.innerHTML=`<div class="vxwh" title="Arraste para mover"><b>⚔️ Guerra Artoniana</b><span class="grow"></span>
   <button type="button" data-vtgue="min" title="Minimizar">▁</button>
   <button type="button" data-vtgue="fechar" title="Fechar">✕</button></div>
  <div class="vxbarra"><input id="gu-q" type="search" placeholder="🔎 Buscar no livro…" aria-label="Buscar em Guerra Artoniana">
   <button type="button" data-vtgue="abre" title="Expandir tudo">▾ Tudo</button><button type="button" data-vtgue="recolhe" title="Minimizar tudo">▸ Tudo</button></div>
  <div id="vtguec"></div><span class="vxsz" title="Arraste para redimensionar"></span>`;
  t.appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  w.addEventListener('pointerdown',e=>{
   if(e.target.closest('.vxsz')){e.preventDefault();return puxa(e,true)}
   if(e.target.closest('.vxwh')&&!e.target.closest('button'))puxa(e,false)});
  w.addEventListener('dblclick',e=>{if(e.target.closest('.vxwh')&&!e.target.closest('button')){S.min=!S.min;aplica();salva()}})}

 function puxa(e,redim){const w=win(),x=e.clientX,y=e.clientY,X=S.x,Y=S.y,W=w.offsetWidth,H=w.offsetHeight;
  const mv=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(redim){S.w=W+dx;S.h=H+dy;S.min=false}else{S.mv=1;S.x=X+dx;S.y=Y+dy}aplica()},
   up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}

 const marca=on=>{const b=$('vtguerb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){if(!gm())return;monta();const w=win();if(!w)return;w.hidden=false;S.min=false;render();
  if(!S.mv&&typeof vtSafe=='function'){const z=vtSafe();S.x=z.x+24;S.y=z.y+24}aplica();marca(true);
  if(typeof carregaAmeacas=='function')carregaAmeacas().then(()=>{if(aberta())render()}).catch(()=>{})}
 function fecha(){const w=win();if(w)w.hidden=true;marca(false)}

 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtguerb')){const b=document.createElement('button');b.id='vtguerb';b.type='button';b.dataset.vtgue='abrir';b.setAttribute('aria-pressed','false');
   b.title='Guerra Artoniana: Escudo do Mestre com o texto completo do livro (arcos, aventuras, cenas, apêndices e fichas) — só o mestre';b.innerHTML='⚔️<span class="vtl"> Guerra</span>';
   l.insertBefore(b,$('vtpb')||null);b.hidden=!gm()}
  return r};
 const _pn=vtPainel;
 vtPainel=function(){const r=_pn.apply(this,arguments),b=$('vtguerb'),g=gm();if(b)b.hidden=!g;if(!g&&aberta())fecha();return r};
 const _fe=vtFechar;
 vtFechar=function(){fecha();return _fe.apply(this,arguments)};

 document.addEventListener('click',e=>{
  const j=e.target.closest&&e.target.closest('[data-vtgue]');
  if(j){const a=j.dataset.vtgue;
   if(a=='abrir')aberta()?fecha():abre();
   else if(a=='fechar')fecha();
   else if(a=='min'){S.min=!S.min;aplica();salva()}
   else $('vtguec').querySelectorAll('details').forEach(d=>d.open=a=='abre');
   return}
  const el=e.target.closest&&e.target.closest('[data-gu]');if(!el||!el.closest('#vtgue'))return;
  const a=el.dataset.gu,v=el.dataset.v;
  if(a=='ficha'){const k='f:'+v;GU.fch[k]=!GU.fch[k];
   if(!guAmf(v)&&typeof carregaAmeacas=='function'){carregaAmeacas().then(()=>{if(!guAmf(v)&&typeof toast=='function')toast('Ficha não encontrada: '+v);render()});return}
   render();return}
  if(a=='copiar'){const x=guAmf(v);if(!x||typeof amxTexto!='function')return;const t=amxTexto(x);
   navigator.clipboard.writeText(t).then(()=>toast(x.n+' copiado'),()=>prompt('Copie:',t));return}
  if(a=='txt-ir'){ /* abre a seção onde a busca achou o trecho */
   const S2=guTxtAcha(v);if(!S2)return;
   const tp=v.replace(/-\d+$/,'');GU.aberto[guGrupoDe(tp)]=true;GU.aberto['txt:'+tp]=true;GU.aberto['tx:'+v]=true;GU.q='';const qi=$('gu-q');if(qi)qi.value='';
   render();const d=$('vtguec').querySelector(`[data-tx="${v}"]`);if(d)d.scrollIntoView({block:'start'});return}});
 document.addEventListener('input',e=>{if(e.target.id=='gu-q'){GU.q=e.target.value;render();$('vtguec').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target;if(!(d.dataset&&d.dataset.vk&&d.closest&&d.closest('#vtgue')))return;
  GU.aberto[d.dataset.vk.replace(/^gu:/,'')]=d.open;
  if(!d.open)return;
  if(d.dataset.tx){const c=d.querySelector(':scope>.vxcorpo'),S2=guTxtAcha(d.dataset.tx);if(c&&S2&&!c.firstChild)c.innerHTML=guTxtCorpo(S2)}
  else if(/^gu:(camp|arco1|inter|arco2|arco3|ap|fich)$/.test(d.dataset.vk)&&typeof GUETXT=='undefined')render()},true);
 document.addEventListener('gu-txt-pronto',()=>{if(aberta())render()});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
