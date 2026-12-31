/* ============================================================
   🧭 VTT — barras laterais expansíveis / compactas / minimizadas, com ícones agrupados + "área segura"
   (css/vtt-barras.css). Carrega DEPOIS de todos os módulos do VTT.

   • As duas barras flutuantes (esquerda: cenas/mapas/fichas/escudo/Vectora/painel; direita: ferramentas)
     ganham 3 estados, lembrados em VT.ui.rl / VT.ui.rr:
       exp = ícones + nomes, grupos que abrem/fecham   ·   ico = só ícones, cada grupo é UM botão que abre um menuzinho
       min = só uma alça pequena (a barra some até clicar na alça)
   • Os botões continuam sendo os MESMOS elementos (só mudam de lugar), então todos os eventos delegados em #vtt,
     os atalhos de teclado e os módulos que injetam botões (ping, combate, mesa, paredes/luzes…) seguem funcionando.
     Botão novo que algum módulo injetar e que não esteja na lista abaixo cai no grupo “Outros”.
   • "Área segura": mede barras, faixas (Cenas/Mapas/Iniciativa), painel e bandeja e publica em #vtt as variáveis
     --vt-l --vt-bl --vt-r --vt-rp --vt-t --vt-b. O CSS usa isso para a mini-ficha, o painel, a bandeja, a barra do token
     e as faixas nunca ficarem uma em cima da outra.
   ============================================================ */
(function(){
 if(typeof VT=='undefined'||typeof vtLayout!='function'||window.vtBarras)return;
 const S=k=>k.startsWith('f:')?`[data-vtf="${k.slice(2)}"]`:k.startsWith('b:')?`[data-vtb="${k.slice(2)}"]`:k;
 /* ativo:true → o botão do grupo mostra o ícone da ferramenta ligada; solo:true → sem cabeçalho (sempre à vista) */
 const RAIL={
  r:{id:'vtfl-right',lado:'r',ic:'🧰',chave:'rr',grupos:[
   {k:'sel',solo:true,itens:['f:sel']},
   {k:'medir',ic:'📏',n:'Medir',ativo:true,itens:['f:regua','f:circ','f:cone','f:linha','f:quad']},
   {k:'marcar',ic:'📍',n:'Marcar',ativo:true,itens:['f:ping','#vtpgb']},
   {k:'mapa',ic:'🗺️',n:'Mapa',d:'só o mestre',ativo:true,itens:['f:mapa','f:par','f:luz','f:nev','f:reg']},
   {k:'anotar',ic:'✏️',n:'Anotar',d:'só o mestre',ativo:true,itens:['f:des','f:pin','f:til']},
   {k:'mesa',ic:'🎲',n:'Mesa',itens:['#vxmb','#vxmesa','#vxqual']},
   {k:'zoom',solo:true,fixo:true,itens:['b:zmenos','b:zcentro','b:zmais']}]},
  l:{id:'vtfl-left',lado:'l',ic:'📚',chave:'rl',grupos:[
   {k:'bib',ic:'📚',n:'Biblioteca',d:'cenas, mapas e fichas',itens:['#vtcenb','#vtmapbb','#vtbandb','#vtatlasb']},
   {k:'ref',ic:'🛡️',n:'Referência',d:'escudo do mestre, Libertação de Valkaria (LdV), Coração de Rubi (CdR), Guerra Artoniana (GA), Vectora e O Segredo de Ranthur (SdR)',itens:['#vtescb','#vtldvb','#vtrubb','#vtguerb','#vtsdrb','#vtvecb','#vnqb']},
   {k:'scr',solo:true,itens:['b:scriptorium']},
   {k:'painel',solo:true,itens:['#vtpb']}]}};
 const OUTROS={k:'outros',ic:'⋯',n:'Outros',itens:[]};
 const MODOS=['exp','ico','min'];
 const U=()=>VT.ui;
 const modo=R=>{const m=U()[R.chave];return MODOS.includes(m)?m:'ico'};
 const icone=b=>{const v=b.querySelector('.vti');if(v)return v.textContent.trim();const n=[...b.childNodes].find(x=>x.nodeType==3&&x.textContent.trim());return n?n.textContent.trim():'•'};
 const rotulo=b=>{const v=b.querySelector('.vtl');return v?v.textContent.trim():(b.title||'').split(' (')[0]};
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 let fly=null,flyG=null,raf=0;

 function monta(R){
  const el=$(R.id);if(!el)return false;if(R.ok)return true;
  el.classList.add('vtr',R.lado=='r'?'vtr-d':'vtr-e');
  const h=document.createElement('div');h.className='vtrh';
  h.innerHTML='<button type="button" data-vtrb="exp"></button><button type="button" data-vtrb="min"></button>';
  el.insertBefore(h,el.firstChild);
  R.todos=R.grupos.concat([Object.assign({},OUTROS)]);
  R.todos.forEach(g=>{
   const ge=document.createElement('div');ge.className='vtrg'+(g.solo?' solo':'')+(g.fixo?' fixo':'');ge.dataset.g=g.k;
   const body=document.createElement('div');body.className='vtrgb';
   if(!g.solo){const t=document.createElement('button');t.type='button';t.className='vtrgt';t.dataset.vtrg=g.k;t.dataset.vtr=R.lado;
    t.setAttribute('aria-haspopup','true');t.setAttribute('aria-expanded','false');
    t.innerHTML=`<span class="vti">${g.ic}</span><span class="vtl"> ${g.n}</span><i class="vtrcar" aria-hidden="true"></i>`;ge.appendChild(t);g.t=t}
   ge.appendChild(body);el.appendChild(ge);g.el=ge;g.body=body;g.R=R;
   if((U().rg||{})[R.lado+g.k])ge.classList.add('fech')});
  R.ok=true;return true}

 /* coloca cada botão no seu grupo, na ordem da lista (idempotente: só mexe no DOM se algo estiver fora do lugar) */
 const txt=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v};
 const achar=(R,s)=>{const d=$('vtt');return d.querySelector(`#${R.id} ${S(s)},#vtrfly ${S(s)}`)||(s[0]=='#'?d.querySelector(s):null)};
 function sync(R){
  const el=$(R.id);if(!el||!monta(R))return;
  const known=new Set();
  R.grupos.forEach(g=>{let k=0;g.itens.forEach(s=>{const b=achar(R,s);if(!b)return;known.add(b);
   if(g.body.children[k]!==b)g.body.insertBefore(b,g.body.children[k]||null);k++})});
  /* sobras que algum módulo tenha injetado nas barras */
  const out=R.todos[R.todos.length-1];
  el.querySelectorAll('.vtferr>*,.vtzoom>*').forEach(b=>{if(!known.has(b)){known.add(b);out.body.appendChild(b)}});
  R.todos.forEach(g=>{const bs=[...g.body.children],vis=bs.filter(b=>!b.hidden),on=vis.filter(b=>b.getAttribute('aria-pressed')=='true');
   const oc=!vis.length;if(g.el.hidden!==oc)g.el.hidden=oc;
   if(g.t){const ativo=g.ativo&&on[0];txt(g.t.querySelector('.vti'),ativo?icone(on[0]):g.ic);
    g.t.classList.toggle('on',!!on.length);
    const tt=g.n+(g.d?' ('+g.d+')':'')+(ativo?' — ativo: '+rotulo(on[0]):'');if(g.t.title!==tt)g.t.title=tt}});
  aplica(R)}
 function aplica(R){const el=$(R.id);if(!el)return;const m=modo(R);
  el.classList.toggle('vtr-exp',m=='exp');el.classList.toggle('vtr-ico',m=='ico');el.classList.toggle('vtr-min',m=='min');
  const e=el.querySelector('[data-vtrb="exp"]'),n=el.querySelector('[data-vtrb="min"]'),d=R.lado=='r';
  if(e){txt(e,m=='exp'?(d?'»':'«'):(d?'«':'»'));e.title=m=='exp'?'Compactar a barra (só ícones)':'Expandir a barra (mostrar nomes)';e.setAttribute('aria-label',e.title)}
  if(n){txt(n,m=='min'?R.ic:'–');n.title=m=='min'?'Mostrar a barra':'Minimizar a barra';n.setAttribute('aria-label',n.title)}
  el.querySelectorAll('.vtrgt').forEach(t=>t.setAttribute('aria-expanded',String(m=='exp'?!t.parentNode.classList.contains('fech'):flyG===t.dataset.vtrg+t.dataset.vtr)))}

 function syncTudo(){raf=0;Object.values(RAIL).forEach(sync);fit()}
 const agenda=()=>{if(!raf)raf=requestAnimationFrame(syncTudo)};

 /* ---------- menuzinho do grupo (modo compacto) ---------- */
 function mkFly(){if(fly)return fly;const d=$('vtt');if(!d)return null;fly=document.createElement('div');fly.id='vtrfly';fly.hidden=true;fly.setAttribute('role','menu');d.appendChild(fly);return fly}
 function abreFly(R,g){fechaFly();const f=mkFly();if(!f)return;
  f.innerHTML='';const t=document.createElement('div');t.className='vtrfh';t.textContent=g.n;f.appendChild(t);f.appendChild(g.body);
  f.dataset.lado=R.lado;f.hidden=false;flyG=g.k+R.lado;g.el.classList.add('open');aplica(R);
  const r=g.t.getBoundingClientRect(),h=f.offsetHeight,w=f.offsetWidth;
  f.style.top=Math.round(Math.min(Math.max(8,r.top),Math.max(8,innerHeight-h-8)))+'px';
  if(R.lado=='r'){f.style.right=Math.round(innerWidth-r.left+8)+'px';f.style.left='auto'}
  else{f.style.left=Math.round(Math.min(r.right+8,innerWidth-w-8))+'px';f.style.right='auto'}}
 function fechaFly(){if(!fly||fly.hidden)return;const R=Object.values(RAIL).find(x=>x.todos&&x.todos.some(g=>flyG==g.k+x.lado));
  if(R){const g=R.todos.find(x=>flyG==x.k+R.lado);if(g){g.el.appendChild(g.body);g.el.classList.remove('open')}}
  fly.hidden=true;fly.innerHTML='';flyG=null;if(R)aplica(R);agenda()}

 /* ---------- ações ---------- */
 document.addEventListener('click',e=>{
  const eb=e.target.closest&&e.target.closest('[data-vtrb]');
  if(eb){const el=eb.closest('.vtr');if(!el)return;const R=Object.values(RAIL).find(x=>x.id==el.id),m=modo(R);fechaFly();
   if(eb.dataset.vtrb=='exp')U()[R.chave]=m=='exp'?'ico':'exp';
   else{if(m=='min')U()[R.chave]=R.volta||'ico';else{R.volta=m;U()[R.chave]='min'}}
   aplica(R);salva();agenda();return}
  const gt=e.target.closest&&e.target.closest('[data-vtrg]');
  if(gt){const R=RAIL[gt.dataset.vtr],g=R.todos.find(x=>x.k==gt.dataset.vtrg);
   if(modo(R)=='exp'){const f=g.el.classList.toggle('fech');U().rg=U().rg||{};if(f)U().rg[R.lado+g.k]=1;else delete U().rg[R.lado+g.k];aplica(R);salva();agenda()}
   else if(flyG==g.k+R.lado)fechaFly();else abreFly(R,g);
   return}
  /* escolheu algo dentro do menuzinho: fecha depois que o botão fez o que tem de fazer */
  if(fly&&!fly.hidden&&e.target.closest&&e.target.closest('#vtrfly button'))setTimeout(fechaFly,0)});
 document.addEventListener('pointerdown',e=>{if(!fly||fly.hidden)return;if(e.target.closest&&(e.target.closest('#vtrfly')||e.target.closest('[data-vtrg]')))return;fechaFly()},true);
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&fly&&!fly.hidden)fechaFly()},true);
 addEventListener('resize',()=>{fechaFly();agenda()});

 /* ---------- área segura ---------- */
 let cache='';
 function medidas(){const d=$('vtt');if(!d||d.hidden)return null;
  const vis=e=>e&&!e.hidden&&e.getClientRects().length?e.getBoundingClientRect():null,W=innerWidth,H=innerHeight;
  const L=vis($('vtfl-left')),Rr=vis($('vtfl-right'));
  const l=Math.round(L?L.right+10:12),r=Math.round(Rr?W-Rr.left+10:12);
  let t=0;['vtfl-tl','vtfl-top','vtini','vtcen','vtmapb'].forEach(i=>{const q=vis($(i));if(q)t=Math.max(t,q.bottom)});t=Math.round(Math.max(70,t)+8);
  const pn=$('vtpan'),pq=vis(pn),p=W>760&&pq?Math.round(pq.width+10):0;
  const bq=vis($('vtband')),b=Math.round(bq?H-bq.top+8:12);
  const tq=vis($('vtfl-tl')),tlr=Math.round(tq?tq.right+10:12);
  const cq=vis($('chatbtn')),bl=cq&&cq.top>H*.5?Math.max(l,Math.round(cq.right+10)):l;
  return{l,bl,r,rp:r+p,t,b,tlr}}
 function fit(){const d=$('vtt'),m=medidas();if(!d||!m)return;const s=JSON.stringify(m);if(s==cache)return;cache=s;
  d.style.setProperty('--vt-l',m.l+'px');d.style.setProperty('--vt-bl',m.bl+'px');d.style.setProperty('--vt-r',m.r+'px');
  d.style.setProperty('--vt-rp',m.rp+'px');d.style.setProperty('--vt-t',m.t+'px');d.style.setProperty('--vt-b',m.b+'px');d.style.setProperty('--vt-tlr',m.tlr+'px')}
 window.vtSafe=()=>{const m=medidas()||{l:90,t:72};return{x:m.l,y:m.t}};

 /* ---------- ligações ---------- */
 let ligado=false;
 function liga(){
  if(!ligado){ligado=true;
   const mo=new MutationObserver(agenda),op={childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']};
   ['vtfl-left','vtfl-right','vtfl-tl','vtfl-top','vtini','vtcen','vtmapb','vtband','vtpan'].forEach(i=>{const e=$(i);if(e)mo.observe(e,i.startsWith('vtfl-')?op:{attributes:true,attributeFilter:['hidden','class','style']})});
   if(window.ResizeObserver){const ro=new ResizeObserver(()=>{cache='';fit()});['vtfl-left','vtfl-right','vtfl-tl','vtfl-top','vtini','vtcen','vtmapb','vtband','vtpan'].forEach(i=>{const e=$(i);if(e)ro.observe(e)})}}
  syncTudo()}
 const _l=vtLayout;
 vtLayout=function(){const r=_l.apply(this,arguments);try{liga()}catch(e){console.error('vtt-barras',e)}return r};
 const _f=vtFechar;
 vtFechar=function(){fechaFly();return _f.apply(this,arguments)};
 window.vtBarras={sync:agenda,fit};
 if($('vtfl-right'))liga();
})();
