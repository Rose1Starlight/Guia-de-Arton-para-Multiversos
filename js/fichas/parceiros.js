/* =====================================================================
   PARCEIROS — aba da ficha (montarias, especiais, familiares, bestas de carga)
   Dados em CATALOGO.par (js/data/parceiros.js). Cada ficha guarda f.parc = [{id,nome,niv,notas,…cópia do catálogo}]
   ===================================================================== */
const PNIVEIS=[['I','Iniciante'],['V','Veterano'],['M','Mestre']];
const PGRUPOS=[['mont','🐎 Montarias'],['esp','🐾 Parceiros especiais'],['fam','🦉 Familiares'],['carga','📦 Bestas de carga']];
const PTIPOS=[['mont','Montaria'],['esp','Parceiro especial'],['fam','Familiar'],['carga','Besta de carga']];
const PSUBS=['adepto','ajudante','assassino','atirador','combatente','companheiro animal','destruidor','fortão','guardião','magivocador','médico','perseguidor','vigilante','engenhômato','aspecto de divindade'];

/* benefícios por nível; niv = nível atual do parceiro (0 = só consulta, nada destacado) */
function parLvHTML(o,niv){
 return `<div class="plvs">${PNIVEIS.map(([k,l],j)=>o[k]?`<div class="plv${niv&&j<niv?' on':''}"><b>${l}</b><span>${esc(o[k])}</span></div>`:'').join('')}</div>`
  +(o.fm?`<p class="pnt"><b>Como familiar:</b> ${esc(o.fm)}</p>`:'')+(o.nt?`<p class="pnt">${esc(o.nt)}</p>`:'')}
function novoParc(src){return {...JSON.parse(JSON.stringify(src)),id:uid(),nome:'',niv:src.nv||1,notas:''}}

function parcPW(f,p){
 const i=f.parc.indexOf(p),niv=clamp(+p.niv||1,1,3);
 return `<details class="pw par" data-pid="${p.id}"${UI.parOpen&&UI.parOpen.has(p.id)?' open':''}><summary><b>${esc(p.nome||p.n)}</b>${p.nome?`<small>${esc(p.n)}</small>`:''}<span class="badge pniv">${PNIVEIS[niv-1][1]}</span><small>${esc(p.rot||'')}</small></summary>
 <div class="corpo"><div class="plvsel" role="group" aria-label="Nível do parceiro"><span class="lbl">Nível</span>${PNIVEIS.map(([k,l],j)=>`<button data-a="pt-lv" data-id="${p.id}" data-v="${j+1}" aria-pressed="${niv==j+1}">${l}</button>`).join('')}</div>
  ${parLvHTML(p,niv)}
  <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:6px">${fld('Nome do parceiro',ip('parc.'+i+'.nome',p.nome||'','data-live="1" placeholder="Apelido (opcional)"'))}</div>
  <label class="fld" style="margin-top:8px">Anotações<textarea data-p="parc.${i}.notas" data-live="1" placeholder="PV, ataques, equipamento, comportamento…">${esc(p.notas||'')}</textarea></label>
  <div class="acoes row" style="margin-top:8px"><small class="mut2">${esc(p.f||'')}</small><button data-a="auir" data-id="parc" data-pid="${p.id}" style="margin-left:auto" title="Efeitos automáticos deste parceiro (margem de ameaça, passos de dano, Defesa…)">⚙️ Automação${(p.au||[]).length?' ('+p.au.length+')':''}</button><button data-a="pt-del" data-id="${p.id}">Remover da ficha</button></div></div></details>`}

/* painel de regras (Tormenta20 Jogo do Ano, cap. 6) — usado na ficha e no Compêndio */
function parRegrasHTML(){
 return `<details class="pregras"><summary>📖 Regras de parceiros <small class="mut2">Jogo do Ano, pp. 260–262</small></summary><div class="pregras-c">${PARC_REGRAS.map(([t,ps])=>`<h4>${esc(t)}</h4>${ps.map(p=>`<p>${esc(p)}</p>`).join('')}`).join('')}</div></details>`}
function parcHTML(f){
 const L=f.parc||[];
 const nv=(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0),lim=parLimite(nv),
  lt=`<span class="badge plim${L.length>lim?' acima':''}" title="Limite de parceiros pelo nível total (${nv}): 1 até o 4º, 2 do 5º ao 16º, 3 do 17º em diante">${L.length}/${lim} do limite</span>`;
 const grupos=PGRUPOS.map(([t,l])=>{const g=L.filter(p=>p.t==t).sort((a,b)=>(a.nome||a.n).localeCompare(b.nome||b.n,'pt',AZO));
  return g.length?`<div class="gh">${l} <span class="mut2">(${g.length})</span></div>`+g.map(p=>parcPW(f,p)).join(''):''}).join('');
 return `<div class="card"><h3>Parceiros <span class="acc mut2">${L.length} na ficha ${lt} <button class="pri mini" data-a="pt-cat">＋ Do catálogo</button> <button class="mini" data-a="pt-new">＋ Personalizado</button></span></h3>
 ${parRegrasHTML()}${grupos||'<p class="dica">Nenhum parceiro ainda. Use “Do catálogo” para buscar montarias, parceiros especiais e familiares de Ameaças de Arton. O nível (Iniciante, Veterano ou Mestre) é escolhido em cada parceiro e destaca os benefícios ativos.</p>'}</div>`}

/* ---------- catálogo em janela (a partir da ficha) ---------- */
function parFiltrar(q,F){q=norm(q||'');const toks=q.split(/\s+/).filter(Boolean);
 return CAT().par.map((o,i)=>({o,i})).filter(({o})=>{
  if(toks.length){const t=norm([o.n,o.rot,o.st,o.d].join(' '));if(!toks.every(x=>t.includes(x)))return false}
  if(F.t&&!(o.tp||[o.t]).includes(F.t))return false;
  if(F.s&&o.st!=F.s)return false;return true})}
function parCatLista(f){
 const L=parFiltrar(UI.pq,UI.pf||{}),cont={};(f.parc||[]).forEach(p=>cont[p.n]=(cont[p.n]||0)+1);
 return {n:L.length,html:L.slice(0,80).map(({o,i})=>`<details class="pw"><summary><b>${esc(o.n)}</b><small>${esc(o.rot)}</small>${cont[o.n]?`<span class="badge">na ficha${cont[o.n]>1?' ×'+cont[o.n]:''}</span>`:''}<button class="pri mini" data-a="pt-add" data-id="${i}" title="Adicionar à ficha">＋</button></summary><div class="corpo">${parLvHTML(o,0)}<small class="mut2">${esc(o.f||'')}</small></div></details>`).join('')||'<p class="dica">Nada encontrado.</p>'+(L.length>80?'':'')}}
function parCatHTML(){
 const f=cur(),r=parCatLista(f),F=UI.pf||{};
 return `<div class="topo"><h2>Catálogo de parceiros <span class="badge">${r.n}</span></h2><button data-fechar>✕</button></div>
 <div class="mfil"><input type="search" id="pq" placeholder="Buscar pelo nome ou pelo efeito…" value="${esc(UI.pq||'')}" autofocus><select data-pf="t">${optsOf(PTIPOS,F.t,'Todos os tipos')}</select><select data-pf="s">${optsOf(PSUBS.map(s=>[s,cap(s)]),F.s,'Qualquer subtipo especial')}</select></div>
 <div class="mlist">${r.html}${r.n>80?`<p class="dica">Mostrando 80 de ${r.n} — refine a busca.</p>`:''}</div>`}

function parNovoModal(){modal(`<div class="topo"><h2>Novo parceiro</h2><button data-fechar>✕</button></div><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
 ${campo('pn-n','Nome / criatura','')}${fld('Tipo',`<select id="pn-t">${optsOf(PTIPOS,'esp')}</select>`)}${campo('pn-st','Subtipo (opcional)','')}</div>
 <label class="fld" style="margin-top:10px">Iniciante<textarea id="pn-I"></textarea></label><label class="fld" style="margin-top:8px">Veterano<textarea id="pn-V"></textarea></label><label class="fld" style="margin-top:8px">Mestre<textarea id="pn-M"></textarea></label>
 <div class="acoes"><button class="pri" data-a="pt-save">Adicionar</button><button data-fechar>Cancelar</button></div>`)}

/* ---------- eventos ---------- */
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('par'))return;(UI.parOpen??=new Set())[d.open?'add':'delete'](d.dataset.pid)},true);
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||!/^pt-/.test(el.dataset.a)||!el.closest('#v-fichas,#modal'))return;
 const a=el.dataset.a,id=el.dataset.id,f=cur();if(!f)return toast('Crie uma ficha primeiro');
 f.parc??=[];
 if(a=='pt-cat'){UI.pq='';UI.pf={};modal(parCatHTML())}
 else if(a=='pt-new')parNovoModal();
 else if(a=='pt-add'){const src=CAT().par[+id];if(!src)return;const p=novoParc(src);f.parc.push(p);save();renderFichas();
  const n=f.parc.filter(x=>x.n==src.n).length;el.closest('summary').querySelector('.badge')?.remove();
  el.insertAdjacentHTML('beforebegin',`<span class="badge">na ficha${n>1?' ×'+n:''}</span>`);toast(`${src.n} adicionado a ${f.nome||'ficha'}`)}
 else if(a=='pt-save'){const n=$v('pn-n').trim();if(!n)return;const t=$v('pn-t')||'esp',st=$v('pn-st').trim(),I=$v('pn-I').trim(),V=$v('pn-V').trim(),M=$v('pn-M').trim();
  const rot=(PTIPOS.find(x=>x[0]==t)||['',''])[1]+(st?' ('+st+')':'');
  const o={n,t,tp:[t],st,tam:'',tm:[],rot,pg:0,I,V,M,nt:'',fm:'',f:'Personalizado',d:[I,V,M].filter(Boolean).join('\n')};
  f.parc.push(novoParc(o));save();closeModal();UI.tab='parc';renderFichas()}
 else if(a=='pt-lv'){const p=f.parc.find(x=>x.id==id);if(!p)return;p.niv=+el.dataset.v;save();
  const box=el.closest('details');box.querySelectorAll('.plvsel button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==p.niv));
  box.querySelectorAll('.plv').forEach((x,j)=>x.classList.toggle('on',j<p.niv));box.querySelector('.pniv').textContent=PNIVEIS[p.niv-1][1]}
 else if(a=='pt-del'){const idx=f.parc.findIndex(x=>x.id==id);if(idx<0)return;const [p]=f.parc.splice(idx,1);save();renderFichas();toast('Removido: '+(p.nome||p.n),()=>{f.parc.splice(idx,0,p);save();renderFichas()})}});
document.addEventListener('input',e=>{const el=e.target;
 if(el.id=='pq'){UI.pq=el.value;const f=cur(),r=parCatLista(f),m=$('modal');m.querySelector('.mlist').innerHTML=r.html+(r.n>80?`<p class="dica">Mostrando 80 de ${r.n} — refine a busca.</p>`:'');m.querySelector('h2 .badge').textContent=r.n}});
document.addEventListener('change',e=>{const el=e.target;
 if(el.dataset&&el.dataset.pf!==undefined){(UI.pf??={})[el.dataset.pf]=el.value;modal(parCatHTML())}});
