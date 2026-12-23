/* =====================================================================
   🗿 A LIBERTAÇÃO DE VALKARIA DENTRO DO VTT — Escudo do Mestre da Jornada Heroica (Jambô, Tormenta20)
   Botão 🗿 LdV na barra da esquerda (grupo Referência, só o mestre) abre uma janela flutuante (arrastável, redimensionável e
   minimizável) com o TEXTO COMPLETO do livro na ordem impressa: campanha e como conduzir, Candeh’ssa (refúgio dos heróis),
   o Labirinto, os 20 desafios (cada área é uma seção que só é desenhada ao abrir), recompensas e novas opções, apêndice,
   um índice das fichas de criatura e busca.
   Dados: js/data/valkaria-texto.js (LDVTXT), baixado só quando um grupo é aberto ou na busca; gerado por tools/gerar-valkaria-texto.mjs.
   Fichas prontas: AMF (libertacao-fichas.js via carregaAmeacas) com amxFicha/amxTexto. Carrega DEPOIS de vtt.js e rubi.js.
   ===================================================================== */
const LD={q:'',aberto:{},fch:{}};
const ldPg=p=>p?`<span class="vxpg">p. ${p}</span>`:'';
function ldBloco(k,titulo,corpo,cls=''){
 const ab=!k||LD.aberto[k];
 return `<details class="vxd ${cls}"${k?` data-vk="ld:${esc(k)}"`:''}${ab?' open':''}><summary>${titulo}</summary><div class="vxcorpo">${corpo}</div></details>`}

/* ---- fichas prontas (AMF) ---- */
const ldAmf=nome=>typeof AMF!='undefined'?AMF.find(a=>/A Libertação de Valkaria/.test(a.lv||'')&&norm(a.n)==norm(nome)):null;
function ldNpc(nome){
 const a=ldAmf(nome),k='f:'+nome;
 if(!a)return '';
 return `<div class="rbnpc"><span class="nm"><b>${esc(a.n)}</b> <span class="vxnd">ND ${esc(a.nd)}</span> ${ldPg(a.p)} <span class="vxcat">${esc(a.rl||'')}</span></span>
  <button type="button" data-ld="ficha" data-v="${esc(nome)}">${LD.fch[k]?'▾':'📖'} Ficha</button><button type="button" data-ld="copiar" data-v="${esc(nome)}">📋</button></div>
  ${LD.fch[k]&&typeof amxFicha=='function'?`<div class="rbfc">${amxFicha(a)}</div>`:''}`}

/* ---- carregamento do texto ---- */
const LDT_ARQ='valkaria-texto.js?v=f495c230';
function ldCarregaTexto(){
 if(typeof LDVTXT!='undefined')return Promise.resolve(LDVTXT);
 if(LD.txtP)return LD.txtP;
 LD.txtP=new Promise((ok,er)=>{const s=document.createElement('script');s.src='js/data/'+LDT_ARQ;
  s.onload=()=>{s.remove();ok(LDVTXT)};s.onerror=()=>{s.remove();LD.txtP=null;LD.txtErr=1;er(new Error(LDT_ARQ))};document.head.appendChild(s)});
 return LD.txtP}
function ldTxtPede(){
 if(LD.txtPedido)return;LD.txtPedido=1;LD.txtErr=0;
 ldCarregaTexto().then(()=>{LD.txtPedido=0;document.dispatchEvent(new Event('ld-txt-pronto'))}).catch(()=>{LD.txtPedido=0;document.dispatchEvent(new Event('ld-txt-pronto'))})}
const ldTxtMsg=()=>LD.txtErr?'<p class="mut">Não consegui carregar o texto do livro. Verifique a conexão e abra o grupo de novo.</p>':'<p class="mut">⏳ Carregando o texto do livro…</p>';

/* ---- blocos de texto ---- */
const ldTxtLb=/^(Criaturas?|Derrota|Vitória|Recompensas?|Tesouro|Imortalidade|Favor|Informação|Honraria)\./;
function ldTxtP(t){const m=ldTxtLb.exec(t);return `<p>${m?`<b>${m[1]}.</b>`+esc(t.slice(m[0].length)):esc(t)}</p>`}
function ldTxtSb(b,id){
 const nome=b[1],a=nome&&typeof AMF!='undefined'?ldAmf(nome):null;
 return ldBloco('sb:'+id,`📊 <b>${esc(nome||'Ficha (trechos soltos)')}</b>${a?` <span class="vxnd">ND ${esc(a.nd)}</span>`:''}`,
  b[2].map(rbSbL).join('')+(a?ldNpc(nome):''),'rbsb')}
function ldTxtCorpo(S){
 let o='',ul=false;const fe=()=>{if(ul){o+='</ul>';ul=false}};
 S.b.forEach((b,i)=>{const t=b[0];
  if(t=='li'){if(!ul){o+='<ul class="rbm">';ul=true}o+=`<li>${esc(b[1])}</li>`;return}
  fe();
  if(t=='p')o+=ldTxtP(b[1]);
  else if(t=='h3')o+=`<h4 class="rbh3">${esc(b[1])}</h4>`;
  else if(t=='h4')o+=`<h5 class="rbh4">${esc(b[1])}</h5>`;
  else if(t=='pg')o+=`<div class="rbpg">p. ${b[1]}</div>`;
  else if(t=='nd')o+=`<span class="vxnd rbndl">${esc(b[1])}</span>`;
  else if(t=='sb')o+=ldTxtSb(b,S.id+'.'+i)});
 fe();return o}
function ldTxtAcha(id){if(typeof LDVTXT=='undefined')return null;for(const T of LDVTXT){const S=T.s.find(x=>x.id==id);if(S)return S}return null}
function ldTxtSec(S,titulo){
 const k='tx:'+S.id,ab=!!LD.aberto[k];
 return `<details class="vxd" data-vk="ld:${k}" data-tx="${S.id}"${ab?' open':''}><summary>${titulo||`<b>${esc(S.n)}</b>`}${ldPg(S.pg)}</summary><div class="vxcorpo">${ab?ldTxtCorpo(S):''}</div></details>`}
const ldTopo=id=>typeof LDVTXT=='undefined'?null:LDVTXT.find(T=>T.id==id);
/* um bloco grande do livro (aventura, capítulo…): título + suas seções (cenas), cada uma desenhada só quando aberta */
function ldTxtTopo(T){
 if(!T)return '';
 const ss=T.s.map(S=>ldTxtSec(S)).join('');
 return ldBloco('txt:'+T.id,`<b>${esc(T.n)}</b>${ldPg(T.pg)}`,ss)}
const LD_AVISO='<p class="mut">Texto original do livro, na ordem impressa, com a página de cada trecho. Vem da extração automática do PDF: em páginas de duas colunas alguns trechos (e as fichas de criatura) podem sair fora de ordem ou picotados. Na dúvida, confira no livro; as fichas prontas estão na aba 🐉 Ameaças e no botão 📖 de cada ficha.</p>';
function ldComTexto(k,fn){
 if(typeof LDVTXT=='undefined'){
  if(LD.aberto[k]||LD.q.trim())ldTxtPede();
  return LD.aberto[k]?ldTxtMsg():'<p class="mut">Abra para carregar o texto do livro (≈ 0,6 MB, baixado só uma vez).</p>'}
 return fn()}
const LDGRUPOS=[
 ['camp','📖','Campanha e como conduzir',['pref','amb','intro']],
 ['cand','🏝️','Candeh’ssa, refúgio dos heróis',['cand']],
 ['lab','🌀','O Labirinto de Valkaria',['lab']],
 ['des1','🌿','Desafios 1 a 5: Allihanna, Ragnar, Glórienn, Lena e Hyninn',['dAllihanna','dRagnar','dGlorienn','dLena','dHyninn']],
 ['des2','🌑','Desafios 6 a 10: Marah, Tenebra, Azgher, Tauron e Tanna-Toh',['dMarah','dTenebra','dAzgher','dTauron','dTanna']],
 ['des3','🌊','Desafios 11 a 15: Lin-Wu, Wynna, Oceano, Thyatis e Sszzaas',['dLinWu','dWynna','dOceano','dThyatis','dSszzaas']],
 ['des4','👑','Desafios 16 a 20: Keenn, Megalokk, Nimb, Khalmyr e Valkaria',['dKeenn','dMegalokk','dNimb','dKhalmyr','dValkaria']],
 ['rec','🏆','Recompensas e novas opções para personagens',['rec','nov']],
 ['ap','📚','Apêndice: criaturas por ND',['ap']]];
const ldGrupoDe=id=>(LDGRUPOS.find(g=>g[3].includes(id))||['camp'])[0];
const ldGrupoFn=g=>()=>ldComTexto(g[0],()=>LD_AVISO+g[3].map(id=>ldTxtTopo(ldTopo(id))).join(''));
/* índice das fichas de criatura do livro */
function ldFichas(){
 return ldComTexto('fich',()=>{
  const por=LDVTXT.map(T=>{const l=[];T.s.forEach(S=>S.b.forEach((b,i)=>{if(b[0]=='sb'&&b[1])l.push([S,b,i])}));return [T,l]}).filter(x=>x[1].length);
  return '<p class="mut">Todas as fichas de criaturas e NPCs, por aventura, como saem do livro (a extração pode ter embaralhado linhas; use 📖 Ficha para a versão certa).</p>'
   +por.map(([T,l])=>ldBloco('fl:'+T.id,`<b>${esc(T.n)}</b> <small>(${l.length})</small>`,l.map(([S,b,i])=>ldTxtSb(b,S.id+'.'+i)).join(''))).join('')})}
const LDGRUPOS_ALL=LDGRUPOS.map(g=>[g[0],g[1],g[2],ldGrupoFn(g)]).concat([['fich','🐉','Fichas de criaturas e NPCs',ldFichas]]);

/* ---- busca no texto ---- */
function ldTxtIdx(){
 if(LD.txtIdx)return LD.txtIdx;
 const ix=[];LDVTXT.forEach(T=>T.s.forEach(S=>{let pg=S.pg;S.b.forEach(b=>{
  if(b[0]=='pg'){pg=b[1];return}
  const tx=b[0]=='sb'?[b[1]||'',...b[2]].join(' · '):b[1];
  if(typeof tx=='string'&&tx&&b[0]!='nd')ix.push({T,S,pg,b0:b[0],t:tx,n:norm(tx)})})}));
 return LD.txtIdx=ix}
function ldSnip(t,qn){
 const n=norm(t),i=n.indexOf(qn);if(i<0)return esc(t.slice(0,300));
 if(n.length!=t.length)return esc(t.length>320?t.slice(Math.max(0,i-120),i+200)+'…':t);
 const a=Math.max(0,i-120),z=Math.min(t.length,i+qn.length+200);
 return (a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+qn.length))+'</mark>'+esc(t.slice(i+qn.length,z))+(z<t.length?'…':'')}
function ldBusca(){
 if(typeof LDVTXT=='undefined'){ldTxtPede();return ldTxtMsg()}
 const qn=norm(LD.q.trim()),hit=ldTxtIdx().filter(x=>x.n.includes(qn)),mostra=hit.slice(0,60);
 const fich=typeof AMF!='undefined'?AMF.filter(a=>/A Libertação de Valkaria/.test(a.lv||'')&&norm(a.n).includes(qn)):[];
 return `<p class="mut">${hit.length+fich.length} resultado(s) para “${esc(LD.q)}”</p>`
  +(fich.length?`<h3 class="vxtit">Fichas prontas (${fich.length})</h3>${fich.map(a=>ldNpc(a.n)).join('')}`:'')
  +(hit.length?`<h3 class="vxtit">No texto do livro (${hit.length})</h3>${hit.length>mostra.length?`<p class="mut">Mostrando os ${mostra.length} primeiros: refine a busca.</p>`:''}`
  +mostra.map(x=>`<div class="vxd rbhit"><div class="rbc">${esc(x.T.n)}${x.T.s.length>1?' › '+esc(x.S.n):''} ${ldPg(x.pg)} <button type="button" data-ld="txt-ir" data-v="${x.S.id}">📜 Abrir a seção</button></div><p>${x.b0=='sb'?'📊 ':/^h/.test(x.b0)?'<b>Título:</b> ':''}${ldSnip(x.t,qn)}</p></div>`).join(''):'')}

/* ---- janela no VTT ---- */
(function(){
 if(typeof VT=='undefined'||typeof rbSbL!='function')return;
 const S=VT.ui.ldv=Object.assign({x:140,y:110,w:540,h:0,min:false},VT.ui.ldv&&typeof VT.ui.ldv=='object'?VT.ui.ldv:{});
 const win=()=>$('vtldv'),aberta=()=>{const w=win();return !!w&&!w.hidden};
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 const gm=()=>typeof vtGmI=='function'?vtGmI():true;

 function render(){const c=$('vtldvc');if(!c)return;const y=c.scrollTop;
  c.innerHTML=LD.q.trim()?ldBusca():LDGRUPOS_ALL.map(([k,e,n,f])=>ldBloco(k,`${e} <b>${n}</b>`,f(),'vxg')).join('');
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
  const m=w.querySelector('[data-vtldv="min"]');m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}

 function monta(){if(win())return;const t=$('vtt');if(!t)return;const w=document.createElement('div');w.id='vtldv';w.hidden=true;
  w.innerHTML=`<div class="vxwh" title="Arraste para mover"><b>🗿 A Libertação de Valkaria</b><span class="grow"></span>
   <button type="button" data-vtldv="min" title="Minimizar">▁</button>
   <button type="button" data-vtldv="fechar" title="Fechar">✕</button></div>
  <div class="vxbarra"><input id="ld-q" type="search" placeholder="🔎 Buscar no livro…" aria-label="Buscar em A Libertação de Valkaria">
   <button type="button" data-vtldv="abre" title="Expandir tudo">▾ Tudo</button><button type="button" data-vtldv="recolhe" title="Minimizar tudo">▸ Tudo</button></div>
  <div id="vtldvc"></div><span class="vxsz" title="Arraste para redimensionar"></span>`;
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

 const marca=on=>{const b=$('vtldvb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){if(!gm())return;monta();const w=win();if(!w)return;w.hidden=false;S.min=false;render();
  if(!S.mv&&typeof vtSafe=='function'){const z=vtSafe();S.x=z.x+24;S.y=z.y+24}aplica();marca(true);
  if(typeof carregaAmeacas=='function')carregaAmeacas().then(()=>{if(aberta())render()}).catch(()=>{})}
 function fecha(){const w=win();if(w)w.hidden=true;marca(false)}

 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtldvb')){const b=document.createElement('button');b.id='vtldvb';b.type='button';b.dataset.vtldv='abrir';b.setAttribute('aria-pressed','false');
   b.title='A Libertação de Valkaria: Escudo do Mestre com o texto completo do livro (campanha, Candeh’ssa, os 20 desafios, recompensas, apêndice e fichas) — só o mestre';b.innerHTML='🗿<span class="vtl"> LdV</span>';
   l.insertBefore(b,$('vtpb')||null);b.hidden=!gm()}
  return r};
 const _pn=vtPainel;
 vtPainel=function(){const r=_pn.apply(this,arguments),b=$('vtldvb'),g=gm();if(b)b.hidden=!g;if(!g&&aberta())fecha();return r};
 const _fe=vtFechar;
 vtFechar=function(){fecha();return _fe.apply(this,arguments)};

 document.addEventListener('click',e=>{
  const j=e.target.closest&&e.target.closest('[data-vtldv]');
  if(j){const a=j.dataset.vtldv;
   if(a=='abrir')aberta()?fecha():abre();
   else if(a=='fechar')fecha();
   else if(a=='min'){S.min=!S.min;aplica();salva()}
   else $('vtldvc').querySelectorAll('details').forEach(d=>d.open=a=='abre');
   return}
  const el=e.target.closest&&e.target.closest('[data-ld]');if(!el||!el.closest('#vtldv'))return;
  const a=el.dataset.ld,v=el.dataset.v;
  if(a=='ficha'){const k='f:'+v;LD.fch[k]=!LD.fch[k];
   if(!ldAmf(v)&&typeof carregaAmeacas=='function'){carregaAmeacas().then(()=>{if(!ldAmf(v)&&typeof toast=='function')toast('Ficha não encontrada: '+v);render()});return}
   render();return}
  if(a=='copiar'){const x=ldAmf(v);if(!x||typeof amxTexto!='function')return;const t=amxTexto(x);
   navigator.clipboard.writeText(t).then(()=>toast(x.n+' copiado'),()=>prompt('Copie:',t));return}
  if(a=='txt-ir'){ /* abre a seção onde a busca achou o trecho */
   const S2=ldTxtAcha(v);if(!S2)return;
   const tp=v.replace(/-\d+$/,'');LD.aberto[ldGrupoDe(tp)]=true;LD.aberto['txt:'+tp]=true;LD.aberto['tx:'+v]=true;LD.q='';const qi=$('ld-q');if(qi)qi.value='';
   render();const d=$('vtldvc').querySelector(`[data-tx="${v}"]`);if(d)d.scrollIntoView({block:'start'});return}});
 document.addEventListener('input',e=>{if(e.target.id=='ld-q'){LD.q=e.target.value;render();$('vtldvc').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target;if(!(d.dataset&&d.dataset.vk&&d.closest&&d.closest('#vtldv')))return;
  LD.aberto[d.dataset.vk.replace(/^ld:/,'')]=d.open;
  if(!d.open)return;
  if(d.dataset.tx){const c=d.querySelector(':scope>.vxcorpo'),S2=ldTxtAcha(d.dataset.tx);if(c&&S2&&!c.firstChild)c.innerHTML=ldTxtCorpo(S2)}
  else if(/^ld:(camp|cand|lab|des1|des2|des3|des4|rec|ap|fich)$/.test(d.dataset.vk)&&typeof LDVTXT=='undefined')render()},true);
 document.addEventListener('ld-txt-pronto',()=>{if(aberta())render()});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
