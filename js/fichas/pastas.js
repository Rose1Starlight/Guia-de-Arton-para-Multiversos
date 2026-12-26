/* =====================================================================
   LATERAL DE FICHAS — pastas (aninháveis), arrastar e soltar, mover por menu
   Estado: FX.pastas = [{id, n, p (pasta-pai ou ''), o (aberta)}]
           f.pasta   = id da pasta da ficha ('' = raiz)
   A ordem de FX.fichas / FX.pastas é a ordem exibida dentro de cada pasta.
   ===================================================================== */
const pastaPor=id=>FX.pastas.find(p=>p.id==id);
const filhas=pid=>FX.pastas.filter(p=>(p.p||'')==(pid||''));
const locais=()=>FX.fichas.filter(f=>!ehNuvem(f));
const fichasDe=pid=>locais().filter(f=>(f.pasta||'')==(pid||''));
function descend(id){const r=[],rec=x=>filhas(x).forEach(p=>{r.push(p.id);rec(p.id)});rec(id);return r}
const contaPasta=id=>fichasDe(id).length+filhas(id).reduce((a,p)=>a+contaPasta(p.id),0);
const nvDe=f=>f.classes.reduce((a,c)=>a+(+c.niv||0),0);
function caminhoPasta(id){const nomes=[];let p=pastaPor(id),n=0;while(p&&n++<20){nomes.unshift(p.n||'Pasta');p=pastaPor(p.p)}return nomes.join(' › ')}
function ladoLig(on){UI.side=on;try{localStorage.setItem('arton_side',on?'1':'0')}catch(e){}}

/* ---------- HTML ---------- */
function fichaRow(f,mostrarPasta){
 const ativo=f.id==FX.ativa,cls=f.classes.filter(c=>c.n).map(c=>c.n).join('/')||'—';
 return `<div class="frow${ativo?' on':''}" draggable="true" data-drag="f:${f.id}" data-drop="f:${f.id}" data-a="sel" data-id="${f.id}" role="button" tabindex="0" aria-pressed="${ativo}">
  <span class="fico" aria-hidden="true">📜</span><span class="ftx"><b>${esc(f.nome||'Sem nome')}</b><small>${esc(cls)} · nv ${nvDe(f)} · ${T(walletC(f.din)/10)}</small>${mostrarPasta&&f.pasta?`<small class="fpath">📁 ${esc(caminhoPasta(f.pasta))}</small>`:''}</span>${typeof vcBadge=='function'?vcBadge(f):''}
  <button class="fmv" data-pa="mover" data-id="f:${f.id}" title="Mover para uma pasta" aria-label="Mover ${esc(f.nome||'ficha')} para uma pasta">⇄</button></div>`}

function pastaHTML(p){
 const kids=filhas(p.id),fs=fichasDe(p.id);
 return `<div class="pasta${p.o?' open':''}"><div class="phead" draggable="true" data-drag="p:${p.id}" data-drop="p:${p.id}" data-pa="tog" data-id="${p.id}" role="button" tabindex="0" aria-expanded="${!!p.o}">
  <span class="ptog" aria-hidden="true">${p.o?'▾':'▸'}</span><span class="pico" aria-hidden="true">${p.o?'📂':'📁'}</span><span class="pn">${esc(p.n||'Pasta')}</span><small>${contaPasta(p.id)}</small>
  <button class="pbt" data-pa="fnova" data-id="${p.id}" title="Nova ficha nesta pasta" aria-label="Nova ficha nesta pasta">＋</button><button class="pbt" data-pa="pmenu" data-id="${p.id}" title="Opções da pasta" aria-label="Opções da pasta">⋯</button></div>
  ${p.o?`<div class="pkids">${kids.map(pastaHTML).join('')}${fs.map(f=>fichaRow(f)).join('')}${kids.length||fs.length?'':'<div class="pvazio">pasta vazia — arraste fichas para cá</div>'}</div>`:''}</div>`}

function treeHTML(){
 const q=norm((UI.fq||'').trim());
 if(q){const L=locais().filter(f=>norm([f.nome,f.jog,f.raca,f.origem,f.origem2||'',...f.classes.map(c=>c.n)].join(' ')).includes(q));
  return L.map(f=>fichaRow(f,true)).join('')||'<div class="pvazio">nenhuma ficha encontrada</div>'}
 const raiz=filhas('').map(pastaHTML).join('')+fichasDe('').map(f=>fichaRow(f)).join('');
 return raiz||'<div class="pvazio">Nenhuma ficha ainda.<br>Crie uma ficha ou uma pasta acima.</div>'}

function fbarHTML(){
 const f=cur();
 return `<div class="shead"><b>📜 Fichas</b><small>${locais().length}</small><span class="grow"></span><button class="mini" data-pa="side" title="Recolher a lista" aria-label="Recolher a lista">«</button></div>
 ${typeof scBarHTML=='function'?scBarHTML():''}<div class="stool"><button class="pri" data-a="nova">＋ Ficha</button><button data-pa="pnova" data-id="">📁 Pasta</button><button data-a="imp" title="Ficha do site ou do Foundry VTT (.json)">⇪ Importar</button><button data-fc="importar" title="Importar uma ficha digitando um código">🔢 Código</button></div>
 <input type="search" id="fq" placeholder="Filtrar fichas…" value="${esc(UI.fq||'')}" aria-label="Filtrar fichas">
 <div class="ftree" id="ftree" data-droproot="1">${treeHTML()}</div>
 <div class="rootdrop" data-droproot="1">⤓ Solte aqui para tirar da pasta</div>
 <div class="sfoot">${f?`<button data-a="dup" title="Duplicar a ficha ativa">⧉ Duplicar</button><button data-a="exp" title="Exportar a ficha ativa">⇩ Exportar</button><button data-fc="gerar" title="Gerar código para compartilhar a ficha ativa (15 min)">🔢 Código</button>`:''}<button data-a="expall" title="Exportar todas as fichas e pastas">⇩ Todas</button>${f?`<button data-a="del" title="Excluir a ficha ativa">🗑 Excluir</button>`:''}</div>`}

/* redesenha a lateral preservando rolagem e foco do filtro.
   Só mexe no DOM se o conteúdo mudou: evita perder cliques quando um campo perde o foco
   (o “change” dispara entre o mousedown e o mouseup do botão clicado). */
let FBAR_H='';
function fbarRender(){
 const fb=$('fbar');if(!fb)return;const h=fbarHTML();if(h===FBAR_H&&fb.firstChild)return;FBAR_H=h;
 const t=$('ftree'),sc=t?t.scrollTop:0,focoQ=document.activeElement&&document.activeElement.id=='fq';
 fb.innerHTML=h;const t2=$('ftree');if(t2)t2.scrollTop=sc;
 if(focoQ){const i=$('fq');i.focus();i.setSelectionRange(i.value.length,i.value.length)}}

/* ---------- mover (usado pelo arrastar e pelo menu “⇄”) ---------- */
function moverItem(item,a){
 const [t,id]=item.split(':');
 if(t=='f'){const f=FX.fichas.find(x=>x.id==id);if(!f)return;FX.fichas.splice(FX.fichas.indexOf(f),1);f.pasta=a.pasta;
  let j=FX.fichas.length;if(a.ref&&(a.k=='before'||a.k=='after'))j=FX.fichas.findIndex(x=>x.id==a.ref)+(a.k=='after'?1:0);
  FX.fichas.splice(j,0,f)}
 else{const p=pastaPor(id);if(!p||id==a.pasta||descend(id).includes(a.pasta))return;FX.pastas.splice(FX.pastas.indexOf(p),1);p.p=a.pasta;
  let j=FX.pastas.length;if(a.k=='before'&&a.ref)j=FX.pastas.findIndex(x=>x.id==a.ref);
  FX.pastas.splice(j,0,p)}
 if(a.pasta){const q=pastaPor(a.pasta);if(q)q.o=true}
 save();fbarRender();if(view=='mercado')compraUI(calc())}

/* ---------- arrastar e soltar (HTML5) ---------- */
let DR=null;
function alvoDrop(e){
 if(!DR)return null;const [t,id]=DR.split(':'),el=e.target.closest&&e.target.closest('#fbar [data-drop]');
 if(el){const [dt,did]=el.dataset.drop.split(':'),r=el.getBoundingClientRect(),y=(e.clientY-r.top)/(r.height||1);
  if(dt=='p'){const pd=pastaPor(did);if(!pd)return null;
   if(t=='p'){if(did==id||descend(id).includes(did))return null;if(y<.3)return{k:'before',pasta:pd.p||'',ref:did,el}}
   return{k:'into',pasta:did,el}}
  const f2=FX.fichas.find(x=>x.id==did);if(!f2)return null;
  if(t=='f'){if(did==id)return null;return{k:y<.5?'before':'after',pasta:f2.pasta||'',ref:did,el}}
  const dest=f2.pasta||'';if(dest==id||descend(id).includes(dest))return null;return{k:'into',pasta:dest,el:null}}
 const raiz=e.target.closest&&e.target.closest('#fbar [data-droproot]');
 return raiz?{k:'root',pasta:'',el:raiz}:null}
function limpaMarcas(){document.querySelectorAll('#fbar .dov-in,#fbar .dov-before,#fbar .dov-after').forEach(x=>x.classList.remove('dov-in','dov-before','dov-after'))}
function fimDrag(){DR=null;limpaMarcas();document.body.classList.remove('arrastando');document.querySelectorAll('#fbar .drag').forEach(x=>x.classList.remove('drag'))}
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('#fbar [data-drag]');if(!el)return;
 DR=el.dataset.drag;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',DR)}catch(_){}
 setTimeout(()=>{document.body.classList.add('arrastando');el.classList.add('drag')},0)});
document.addEventListener('dragover',e=>{if(!DR||!e.target.closest||!e.target.closest('#fbar'))return;
 const a=alvoDrop(e);limpaMarcas();if(!a)return;e.preventDefault();e.dataTransfer.dropEffect='move';
 if(a.el)a.el.classList.add(a.k=='before'?'dov-before':a.k=='after'?'dov-after':'dov-in')});
document.addEventListener('drop',e=>{if(!DR||!e.target.closest||!e.target.closest('#fbar'))return;
 e.preventDefault();const a=alvoDrop(e),item=DR;fimDrag();if(a)moverItem(item,a)});
document.addEventListener('dragend',fimDrag);

/* ---------- menus e ações da lateral ---------- */
function pastaModal(id,novo){
 const p=pastaPor(id);if(!p)return;
 modal(`<div class="topo"><h2>${novo?'📁 Nova pasta':'📁 Opções da pasta'}</h2><button data-fechar>✕</button></div>
 <label class="fld">Nome da pasta<input id="pn-n" value="${esc(p.n)}" maxlength="60"></label>
 <div class="row" style="margin-top:12px"><button class="pri" data-pa="psave" data-id="${id}">Salvar nome</button></div>
 <div class="gh">Dentro desta pasta</div><div class="row"><button data-pa="fnova" data-id="${id}">＋ Nova ficha</button><button data-pa="pnova" data-id="${id}">📁 Subpasta</button></div>
 <div class="gh">Organizar</div><div class="row"><button data-pa="mover" data-id="p:${id}">⇄ Mover para…</button><button data-pa="pdel" data-id="${id}">🗑 Excluir pasta</button></div>
 <p class="dica">Ao excluir uma pasta, as fichas e subpastas dentro dela sobem um nível — nada é apagado.</p>`);
 const i=$('pn-n');i.focus();i.select()}
function moverModal(item){
 const [t,id]=item.split(':');let nome,atual,excl=[];
 if(t=='f'){const f=FX.fichas.find(x=>x.id==id);if(!f)return;nome=f.nome||'ficha';atual=f.pasta||''}
 else{const p=pastaPor(id);if(!p)return;nome=p.n;atual=p.p||'';excl=[id,...descend(id)]}
 const lista=[],rec=(pid,nv)=>filhas(pid).forEach(p=>{if(excl.includes(p.id))return;lista.push([p,nv]);rec(p.id,nv+1)});rec('',0);
 modal(`<div class="topo"><h2>⇄ Mover “${esc(nome)}”</h2><button data-fechar>✕</button></div>
 <div class="mvlist"><button data-pa="mvto" data-item="${item}" data-to=""${atual==''?' aria-current="true"':''}>🗂️ Sem pasta (raiz)</button>${lista.map(([p,nv])=>`<button data-pa="mvto" data-item="${item}" data-to="${p.id}" style="margin-left:${nv*18}px"${atual==p.id?' aria-current="true"':''}>📁 ${esc(p.n)}</button>`).join('')}</div>
 ${lista.length?'':'<p class="dica">Você ainda não tem pastas. Crie uma com “📁 Pasta”.</p>'}`)}

/* celular: tocar fora da gaveta (no fundo escurecido) ou apertar Esc fecha a lista */
function fechaGaveta(){if(innerWidth>900||UI.side===false)return;ladoLig(false);document.querySelector('#fx .fl')?.classList.add('min')}
document.addEventListener('keydown',e=>{if(e.key=='Escape')fechaGaveta()});
document.addEventListener('click',e=>{
 if(e.target.classList&&e.target.classList.contains('fl'))return fechaGaveta();
 const el=e.target.closest('[data-pa]');if(!el)return;const a=el.dataset.pa,id=el.dataset.id;
 switch(a){
 case 'side':ladoLig(!UI.side);document.querySelector('#fx .fl')?.classList.toggle('min',!UI.side);break;
 case 'tog':{const p=pastaPor(id);if(p){p.o=!p.o;save();fbarRender()}break}
 case 'pnova':{const p={id:uid(),n:'Nova pasta',p:id||'',o:true};FX.pastas.push(p);if(id){const pp=pastaPor(id);if(pp)pp.o=true}save();closeModal();fbarRender();pastaModal(p.id,true);break}
 case 'pmenu':pastaModal(id);break;
 case 'psave':{const p=pastaPor(id);if(p){p.n=$('pn-n').value.trim()||'Pasta';save();closeModal();fbarRender();if(view=='mercado')compraUI(calc())}break}
 case 'pdel':{const p=pastaPor(id);if(!p)break;
  if(confirm(`Excluir a pasta "${p.n}"? As fichas e subpastas dentro dela sobem um nível (nada é apagado).`)){
   filhas(id).forEach(c=>c.p=p.p||'');fichasDe(id).forEach(f=>f.pasta=p.p||'');FX.pastas.splice(FX.pastas.indexOf(p),1);save();closeModal();fbarRender()}break}
 case 'fnova':{const p=pastaPor(id);if(p)p.o=true;closeModal();UI.tab='main';novaFicha(null,id);setTimeout(()=>document.querySelector('[data-p="nome"]')?.select(),50);break}
 case 'mover':moverModal(id);break;
 case 'mvto':moverItem(el.dataset.item,{k:'into',pasta:el.dataset.to});closeModal();break;
 }});
document.addEventListener('input',e=>{if(e.target.id=='fq'){UI.fq=e.target.value;const t=$('ftree');if(t)t.innerHTML=treeHTML()}});
document.addEventListener('keydown',e=>{
 if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('#fbar .frow,#fbar .phead')){e.preventDefault();e.target.click()}
 if(e.key=='Enter'&&e.target.id=='pn-n'){e.preventDefault();document.querySelector('[data-pa=psave]')?.click()}});
