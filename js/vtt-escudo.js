/* ============================================================
   🛡️ ESCUDO DO MESTRE DENTRO DO VTT
   Janela flutuante (arrastável, redimensionável e minimizável) com o mesmo Escudo do Mestre da aba
   Regras — referência rápida, teste estendido/misto, surpresa, objetos, XP, tesouro, Baralho do Caos…
   Só o mestre vê o botão 🛡️ (na barra da esquerda); em mesa local (pessoal) quem abre é o próprio dono.
   Reaproveita msHTML() de mestre.js/mestre-extra.js e os mesmos eventos (data-ms / data-mx / data-mxi),
   então nada muda no Supabase e os sorteios continuam indo para o chat da mesa.
   Carrega DEPOIS de vtt.js e mestre-extra.js.
   ============================================================ */
(function(){
 if(typeof VT=='undefined'||typeof msHTML!='function')return;
 const S=VT.ui.esc=Object.assign({x:90,y:72,w:500,h:0,min:false},VT.ui.esc&&typeof VT.ui.esc=='object'?VT.ui.esc:{});
 const win=()=>$('vtesc'),aberta=()=>{const w=win();return !!w&&!w.hidden};

 /* O Escudo também existe na aba Regras e os dois usam os mesmos ids (ms-…). Enquanto a janela estiver aberta,
    a cópia da aba Regras fica sem ids (guardados em data-msid) para as contas e resultados irem para a janela. */
 const dup=on=>{const r=$('rxg');if(!r)return;
  if(on)r.querySelectorAll('[id^="ms-"]').forEach(e=>{e.setAttribute('data-msid',e.id);e.removeAttribute('id')});
  else r.querySelectorAll('[data-msid]').forEach(e=>{if(!document.getElementById(e.dataset.msid))e.id=e.dataset.msid;e.removeAttribute('data-msid')})};

 function aplica(){const w=win();if(!w)return;const pr=w.parentElement.getBoundingClientRect();
  if(!pr.width||!pr.height)return;   /* VTT ainda oculto: não mexe nos valores salvos */
  S.w=Math.min(Math.max(300,+S.w||500),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,+S.x||0),Math.max(0,pr.width-Math.min(S.w,pr.width)));
  S.y=Math.min(Math.max(0,+S.y||0),Math.max(0,pr.height-48));
  w.style.left=S.x+'px';w.style.top=S.y+'px';w.style.width=S.w+'px';
  w.style.height=S.min||!S.h?'':Math.min(Math.max(180,S.h),Math.max(180,pr.height-S.y-8))+'px';
  w.classList.toggle('min',!!S.min);
  const m=w.querySelector('[data-vtesc="min"]');if(m){m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}}

 function monta(){if(win())return;const t=$('vtt');if(!t)return;const w=document.createElement('div');w.id='vtesc';w.hidden=true;
  w.innerHTML=`<div class="vtesh" title="Arraste para mover"><b>🛡️ Escudo do Mestre</b><span class="grow"></span>
   <button type="button" data-vtesc="ref" title="Recarregar (atualiza a lista de fichas)">↻</button>
   <button type="button" data-vtesc="min" title="Minimizar">▁</button>
   <button type="button" data-vtesc="fechar" title="Fechar o Escudo">✕</button></div>
  <div id="vtescc"></div>
  <span class="vtesz" title="Clique, segure e arraste para redimensionar"></span>`;
  t.appendChild(w);
  /* teclas digitadas na janela não podem virar atalhos do mapa (V, R, M, Del, Espaço…) */
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  w.addEventListener('pointerdown',e=>{
   if(e.target.closest('.vtesz')){e.preventDefault();return redim(e)}
   if(e.target.closest('.vtesh')&&!e.target.closest('button'))arrasta(e)});
  w.addEventListener('dblclick',e=>{if(e.target.closest('.vtesh')&&!e.target.closest('button')){S.min=!S.min;aplica();salva()}});
  }

 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 function arrasta(e){const w=win(),r=w.getBoundingClientRect(),pr=w.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
  const mv=ev=>{S.mv=1;S.x=ev.clientX-dx-pr.left;S.y=ev.clientY-dy-pr.top;aplica()},
   up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 function redim(e){const w=win(),x0=e.clientX,y0=e.clientY,W0=w.offsetWidth,H0=w.offsetHeight;
  const mv=ev=>{S.w=W0+ev.clientX-x0;S.h=H0+ev.clientY-y0;S.min=false;aplica()},
   up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}

 function abre(){if(typeof vtGmI=='function'&&!vtGmI())return typeof toast=='function'&&toast('Só o mestre abre o Escudo do Mestre.');
  monta();const w=win();if(!w)return;
  dup(true);$('vtescc').innerHTML=msHTML();escGeral($('vtescc').firstElementChild);w.hidden=false;S.min=false;if(!S.mv&&typeof vtSafe=='function'){const z=vtSafe();S.x=z.x;S.y=z.y}aplica();marca(true)}
 function fecha(){const w=win();if(w){w.hidden=true;const c=$('vtescc');if(c)c.innerHTML=''}dup(false);marca(false)}
 function marca(on){const b=$('vtescb');if(b)b.setAttribute('aria-pressed',!!on)}
 function recarrega(){if(!aberta())return;const c=$('vtescc'),y=c?c.scrollTop:0;dup(true);c.innerHTML=msHTML();escGeral(c.firstElementChild);c.scrollTop=y}

 /* botão 🛡️ na barra flutuante da esquerda (criada por vtLayout), antes do ☰ Painel */
 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtescb')){const b=document.createElement('button');b.id='vtescb';b.type='button';b.dataset.vtesc='abrir';b.setAttribute('aria-pressed','false');
   b.title='Escudo do Mestre (referência rápida, testes, XP e tesouro) — só o mestre';b.innerHTML='🛡️<span class="vtl"> Escudo</span>';
   l.insertBefore(b,$('vtpb')||null);b.hidden=typeof vtGmI=='function'?!vtGmI():false}
  monta();return r};

 /* só o mestre: some para jogadores e fecha se a mesa trocada não for dele */
 const _pn=vtPainel;
 vtPainel=function(){const r=_pn.apply(this,arguments),gm=typeof vtGmI=='function'?vtGmI():true,b=$('vtescb');
  if(b)b.hidden=!gm;if(!gm&&aberta())fecha();return r};
 const _fe=vtFechar;
 vtFechar=function(){fecha();return _fe.apply(this,arguments)};
 /* a aba Regras refeita com a janela aberta: tira os ids repetidos de novo */
 if(typeof rxRenderG=='function'){const _rx=rxRenderG;rxRenderG=function(){const r=_rx.apply(this,arguments);if(aberta())dup(true);return r}}

 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vtesc]');if(!b)return;const a=b.dataset.vtesc;
  if(a=='abrir')aberta()?fecha():abre();
  else if(a=='fechar')fecha();
  else if(a=='ref')recarrega();
  else if(a=='min'){S.min=!S.min;aplica();salva()}});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
