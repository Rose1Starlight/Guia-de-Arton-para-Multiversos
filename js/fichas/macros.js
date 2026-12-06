/* =====================================================================
   MACROS DE ROLAGEM · VANTAGEM/DESVANTAGEM · ATRIBUTOS EXTRAS NA PERÍCIA
   - Macros ficam na ficha (f.macros) e vão junto no Exportar/Importar.
   - Fórmula: dados e números com variáveis @ (ver mcVars). Várias rolagens
     numa macro: separe por ; ou por linha, e dê nome com "Rótulo: fórmula".
       Ataque: 1d20+@luta ; Dano: 1d8+@for+2
   - Variáveis: @for @des @con @int @sab @car · @nivel @meio @treino @cd @def @rd
     @pv @pm @pvmax @pmmax · qualquer perícia (@perc, @percepcao, @luta, @furtividade…)
   - Um "1d20" na fórmula obedece ao modo de rolagem (normal/vantagem/desvantagem).
   ===================================================================== */

/* ---------- barra de modo de rolagem + cartão de rolagens ---------- */
const rbarHTML=()=>`<div class="rbar" id="rbar"><span>🎲 Rolagem de d20:</span>${[['n','Normal'],['v','Vantagem'],['d','Desvantagem']].map(([k,l])=>`<button data-a="rmodo" data-id="${k}" aria-pressed="${RM.m==k}">${l}</button>`).join('')}<small>Dica: Shift+clique = vantagem · Alt+clique = desvantagem</small></div>`;
const rollsCard=()=>`<div class="card"><h3>Rolagens <span class="acc"><button class="mini" data-a="rollclr">limpar</button></span></h3><div class="rolls" id="rolls">${rollsHTML()}</div></div>`;

/* ---------- atributos extras numa perícia ---------- */
function skaxModal(f,k){const s=skillList(f).find(x=>x.k==k);if(!s)return;const st=f.per[k]||{},at=st.at||s.at,ax=Array.isArray(st.ax)?st.ax:[];
 modal(`<div class="topo"><h2>Atributos de ${esc(s.l)}</h2><button data-fechar>✕</button></div>
 <p class="dica">A perícia já usa <b>${ATRN[at][1]}</b>. Marque outros atributos para <b>somar</b> ao total (ex.: Atletismo = For + Des).</p>
 <div class="tg">${ATR.filter(a=>a[0]!=at).map(([a,n,ab])=>`<label><input type="checkbox" id="ax-${a}" ${ax.includes(a)?'checked':''}>${n} (${ab})</label>`).join('')}</div>
 <div class="acoes"><button class="pri" data-a="skaxok" data-id="${k}">Salvar</button><button data-a="skaxok" data-id="${k}" data-v="0">Limpar extras</button><button data-fechar>Cancelar</button></div>`)}

/* ---------- variáveis e fórmulas ---------- */
const slug=s=>norm(String(s)).replace(/[^a-z0-9_]/g,'');
function mcVars(f,D){const V={nivel:D.nivel,meio:D.meio,treino:D.treino,cd:D.cd,def:D.def,rd:D.rd,pv:num(f.pv.v),pm:num(f.pm.v),pvmax:D.pvMax,pmmax:D.pmMax};
 ATR.forEach(([k,n])=>{V[k]=D.atr[k];V[slug(n)]=D.atr[k]});
 skillList(f).forEach(s=>{const t=D.sk[s.k].tot;V[s.k]=t;V[slug(s.l)]=t});return V}
/* troca @var pelo valor (com sinal); devolve o texto resolvido e as variáveis desconhecidas */
function mcSubst(expr,V){const bad=[];
 const txt=String(expr||'').replace(/[−–—]/g,'-').replace(/([+\-]?)\s*@([A-Za-zÀ-ÿ0-9_]+)/g,(m,s,nm)=>{const k=slug(nm);
  if(!(k in V)){bad.push(nm);return (s||'+')+'0'}const v=V[k]*(s=='-'?-1:1);return (v<0?'-':'+')+Math.abs(v)});
 return {txt:txt.replace(/^\s*\+/,'').trim(),bad}}
function mcParts(x,V){return String(x||'').split(/;|\n/).map(p=>p.trim()).filter(Boolean).map(p=>{
 const m=p.match(/^([^:@+\-\d][^:]{0,40}?)\s*:\s*(.+)$/),label=m?m[1].trim():'',r=mcSubst(m?m[2]:p,V);return {label,expr:r.txt,bad:r.bad}})}

/* rola uma fórmula já resolvida (só dados e números) */
function mcRolar(expr,modo,ca){let tot=0,cls='';const det=[],forma=[];let first=true,tem20=false;
 String(expr).replace(/\s+/g,'').toLowerCase().replace(/([+-]?)(\d*)d(\d+)|([+-]?\d+)/g,(m,s,n,fc,k)=>{
  if(fc){const nn=Math.min(+n||1,200),ff=Math.min(+fc,1000),sg=s=='-'?-1:1;
   if(nn==1&&ff==20){const x=d20(modo);tot+=sg*x.r;det.push((sg<0?'−':'')+x.txt);tem20=true;if(first)cls=x.r>=ca?'crit':x.r==1?'fail':''}
   else{const rs=Array.from({length:nn},()=>1+Math.floor(Math.random()*ff));tot+=sg*rs.reduce((a,b)=>a+b,0);det.push((sg<0?'−':'')+nn+'d'+ff+'['+rs.join(',')+']')}
   first=false}
  else{tot+=+k;det.push(k)}
  forma.push(m);return m});
 return {tot,det:det.join(' '),forma:forma.join('').replace(/^\+/,'').replace(/-/g,'−')||'0',cls,tem20}}

function mcRodar(f,D,m){const V=mcVars(f,D),modo=rmodo(m.modo),ca=clamp(Math.round(num(m.ca))||20,2,20),parts=mcParts(m.x,V);
 if(!parts.length)return toast('Esta macro está vazia');
 const bad=[...new Set(parts.flatMap(p=>p.bad))];if(bad.length)toast('Variável desconhecida: @'+bad.join(', @'));
 parts.map(p=>({p,r:mcRolar(p.expr,modo,ca)})).reverse().forEach(({p,r})=>logRoll(m.n+(p.label?' — '+p.label:''),r.forma,r.det,r.tot,r.cls))}

/* ---------- exemplos ---------- */
const MC_EX=[
 ['Teste de perícia (Percepção)',{n:'Percepção',d:'Teste simples de Percepção.',x:'1d20+@perc'}],
 ['Ataque corpo a corpo + dano',{n:'Ataque com espada',d:'Ataque de Luta e dano de 1d8 + Força.',x:'Ataque: 1d20+@luta ; Dano: 1d8+@for'}],
 ['Ataque Poderoso (−2 ataque, +5 dano)',{n:'Ataque Poderoso',d:'−2 no ataque e +5 no dano.',x:'Ataque: 1d20+@luta-2 ; Dano: 1d8+@for+5'}],
 ['Dano de magia (6d6)',{n:'Bola de Fogo',d:'Dano da magia. A CD está na ficha.',x:'Dano: 6d6',modo:'n'}],
 ['Perícia com dois atributos',{n:'Atletismo (For + Des)',d:'Atletismo somando também a Destreza.',x:'1d20+@atle+@des'}],
 ['Iniciativa com vantagem',{n:'Iniciativa (vantagem)',d:'Sempre rola 2d20 e fica com o maior.',x:'1d20+@inic',modo:'v'}]];
const mcNovo=(o={})=>({id:uid(),n:'Nova macro',d:'',g:'',x:'1d20',modo:'auto',ca:20,...o});

/* ---------- aba ---------- */
const MCMODO={auto:'Seguir o seletor',n:'Sempre normal',v:'Sempre vantagem',d:'Sempre desvantagem'};
function mcCard(m,V){const parts=mcParts(m.x,V),bad=[...new Set(parts.flatMap(p=>p.bad))];
 return `<div class="mc" data-mid="${m.id}" data-nm="${esc(norm([m.n,m.g,m.d].join(' ')))}"><div class="mch"><b>${esc(m.n)}</b>${m.modo&&m.modo!='auto'?`<span class="mm">${MCMODO[m.modo]||''}</span>`:''}</div>
 ${m.d?`<p class="mcd">${esc(m.d)}</p>`:''}
 <div class="mcf">${parts.map(p=>`<div>${p.label?`<em>${esc(p.label)}</em> `:''}<code>${esc(p.expr||'—').replace(/-/g,'−')}</code></div>`).join('')||'<small class="mut2">sem fórmula</small>'}${bad.length?`<div class="mcbad">⚠️ variável desconhecida: @${esc(bad.join(', @'))}</div>`:''}</div>
 <div class="acoes row"><button class="pri" data-a="mcrolar" data-id="${m.id}">🎲 Rolar</button><button data-a="mced" data-id="${m.id}">✎ Editar</button><button data-a="mcdup" data-id="${m.id}" title="Duplicar">⧉</button><button data-a="mcdel" data-id="${m.id}" title="Remover">🗑</button></div></div>`}
function macHTML(f,D){const V=mcVars(f,D),L=f.macros||[],grupos=[...new Set(L.map(m=>(m.g||'').trim()))].sort((a,b)=>!a?-1:!b?1:AZ(a,b)),
 outras=FX.fichas.filter(x=>x.id!=f.id&&!ehNuvem(x)&&(x.macros||[]).length);
 return `<div class="main2"><div class="col"><div class="card"><h3>Macros de rolagem <span class="acc"><button class="pri mini" data-a="mcnew">＋ Nova macro</button></span></h3>
  <p class="dica">Guarde rolagens prontas com nome e descrição. Use <b>@</b> para puxar valores da ficha (<code>@for</code>, <code>@perc</code>, <code>@nivel</code>…) e separe várias rolagens com <b>;</b> — ex.: <code>Ataque: 1d20+@luta ; Dano: 1d8+@for</code>. Um <code>1d20</code> obedece à vantagem/desvantagem.</p>
  <div class="row mcbar"><input type="search" id="mcq" placeholder="Buscar macro…" aria-label="Buscar macro" value="${esc(UI.mcq||'')}">
   <select id="mc-ex" aria-label="Adicionar exemplo"><option value="">＋ Exemplo…</option>${MC_EX.map((x,i)=>`<option value="${i}">${esc(x[0])}</option>`).join('')}</select>
   <button class="mini" data-a="mcexp" title="Baixar as macros desta ficha">⇩ Exportar</button><button class="mini" data-a="mcimp" title="Carregar macros de um arquivo">⇪ Importar</button>
   ${outras.length?`<select id="mc-copy" aria-label="Copiar macros de outra ficha"><option value="">Copiar de outra ficha…</option>${outras.map(x=>`<option value="${x.id}">${esc(x.nome||'Sem nome')} (${x.macros.length})</option>`).join('')}</select>`:''}
   <input type="file" id="mc-file" accept="application/json,.json" class="sr" tabindex="-1" aria-hidden="true"></div>
  <div id="mclist">${L.length?grupos.map(g=>`<div class="mcg"><div class="gh">${g?esc(g):'Sem grupo'}</div>${L.filter(m=>(m.g||'').trim()==g).map(m=>mcCard(m,V)).join('')}</div>`).join(''):'<p class="dica">Nenhuma macro ainda. Crie uma ou comece por um exemplo.</p>'}</div></div></div>
  <div class="col">${rollsCard()}</div></div>`}
function mcFilter(){const q=norm(UI.mcq||'');document.querySelectorAll('#mclist .mc').forEach(c=>c.hidden=!!q&&!c.dataset.nm.includes(q));
 document.querySelectorAll('#mclist .mcg').forEach(g=>g.hidden=!g.querySelector('.mc:not([hidden])'))}

/* ---------- modal de edição ---------- */
function mcModal(f,m,novo){const D=derive(f),V=mcVars(f,D),grupos=[...new Set((f.macros||[]).map(x=>(x.g||'').trim()).filter(Boolean))];
 const sk=skillList(f);
 modal(`<div class="topo"><h2>${novo?'Nova macro':'Editar macro'}</h2><button data-fechar>✕</button></div>
 <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">${campo('mc-n','Nome',m.n)}${fld('Grupo (opcional)',`<input id="mc-g" list="mc-gl" value="${esc(m.g||'')}" placeholder="Combate, Magias…"><datalist id="mc-gl">${grupos.map(g=>`<option value="${esc(g)}">`).join('')}</datalist>`)}
 ${fld('Vantagem / desvantagem',`<select id="mc-m">${optsOf(Object.entries(MCMODO),m.modo||'auto')}</select>`)}${campo('mc-ca','Crítico a partir de (d20)',m.ca||20,'number','min="2" max="20"')}</div>
 <label class="fld" style="margin-top:10px">Descrição<textarea id="mc-d" style="min-height:60px" placeholder="Quando usar, custo, observações…">${esc(m.d||'')}</textarea></label>
 <label class="fld" style="margin-top:10px">Fórmula <small class="mut2">(uma rolagem por linha ou separadas por ;)</small><textarea id="mc-x" style="min-height:84px;font-family:var(--fm)" placeholder="Ataque: 1d20+@luta&#10;Dano: 1d8+@for">${esc(m.x||'')}</textarea></label>
 <div class="row" style="margin-top:6px"><select id="mc-ins" aria-label="Inserir variável"><option value="">Inserir variável…</option>
  <optgroup label="Atributos">${ATR.map(a=>`<option value="@${a[0]}">${a[1]} (@${a[0]})</option>`).join('')}</optgroup>
  <optgroup label="Ficha">${[['nivel','Nível'],['meio','Meio nível'],['treino','Bônus de treino'],['cd','CD'],['def','Defesa'],['rd','RD'],['pv','PV atuais'],['pm','PM atuais']].map(([k,l])=>`<option value="@${k}">${l} (@${k})</option>`).join('')}</optgroup>
  <optgroup label="Perícias">${sk.map(s=>`<option value="@${s.k}">${esc(s.l)} (@${s.k})</option>`).join('')}</optgroup></select>
  <button class="mini" data-a="mcd20" title="Inserir 1d20">+1d20</button></div>
 <div class="mcprev" id="mc-prev"></div>
 <div class="acoes"><button class="pri" data-a="mcsave" data-id="${m.id}" data-v="${novo?1:0}">Salvar</button><button data-a="mctest" data-id="${m.id}" title="Rola sem salvar">🎲 Testar</button><button data-fechar>Cancelar</button></div>`);mcPrev()}
function mcLer(m){const g=id=>$(id)?$(id).value:'';m.n=g('mc-n').trim()||'Macro';m.g=g('mc-g').trim();m.d=g('mc-d');m.x=g('mc-x');m.modo=g('mc-m')||'auto';m.ca=clamp(Math.round(num(g('mc-ca')))||20,2,20)}
function mcPrev(){const f=cur(),e=$('mc-prev');if(!f||!e)return;const V=mcVars(f,derive(f)),parts=mcParts($v('mc-x'),V),bad=[...new Set(parts.flatMap(p=>p.bad))];
 e.innerHTML=parts.length?'<b>Resolvido:</b> '+parts.map(p=>(p.label?`<em>${esc(p.label)}</em> `:'')+`<code>${esc(p.expr||'—').replace(/-/g,'−')}</code>`).join(' · ')+(bad.length?`<div class="mcbad">⚠️ variável desconhecida: @${esc(bad.join(', @'))}</div>`:''):'<small class="mut2">Escreva a fórmula, ex.: 1d20+@perc</small>'}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#modal'))return;const a=el.dataset.a;if(!/^(rmodo|skax|skaxok|mc.*)$/.test(a))return;
 const f=cur(),id=el.dataset.id;if(!f)return;
 switch(a){
 case 'rmodo':{RM.m=id;try{localStorage.setItem('arton_rmodo',id)}catch(_){}document.querySelectorAll('#fx .rbar button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==id));break}
 case 'skax':skaxModal(f,id);break;
 case 'skaxok':{const k=id,s=skillList(f).find(x=>x.k==k);if(!s)break;const st=(f.per[k]=f.per[k]||{}),at=st.at||s.at;
  st.ax=el.dataset.v=='0'?[]:ATR.map(a=>a[0]).filter(a=>a!=at&&$('ax-'+a)&&$('ax-'+a).checked);closeModal();save();renderFichas();break}
 case 'mcnew':mcModal(f,mcNovo(),true);break;
 case 'mced':{const m=(f.macros||[]).find(x=>x.id==id);if(m)mcModal(f,m,false);break}
 case 'mcsave':{let m=f.macros.find(x=>x.id==id);const novo=!m;if(novo)m=mcNovo({id});mcLer(m);if(novo)f.macros.push(m);closeModal();save();renderFichas();toast('Macro salva: '+m.n);break}
 case 'mctest':{const m=mcNovo();mcLer(m);mcRodar(f,derive(f),m);break}
 case 'mcrolar':{const m=f.macros.find(x=>x.id==id);if(m)mcRodar(f,derive(f),m);break}
 case 'mcdup':{const k=f.macros.findIndex(x=>x.id==id);if(k<0)break;const c={...JSON.parse(JSON.stringify(f.macros[k])),id:uid()};c.n+=' (cópia)';f.macros.splice(k+1,0,c);save();renderFichas();break}
 case 'mcdel':{const k=f.macros.findIndex(x=>x.id==id);if(k<0)break;const m=f.macros[k];f.macros.splice(k,1);save();renderFichas();toast('Macro removida: '+m.n,()=>{f.macros.splice(Math.min(k,f.macros.length),0,m);save();renderFichas()});break}
 case 'mcd20':{const t=$('mc-x');if(t){t.setRangeText('1d20',t.selectionStart,t.selectionEnd,'end');t.focus();mcPrev()}break}
 case 'mcexp':download((f.nome||'ficha')+' - macros',{macros:f.macros});break;
 case 'mcimp':$('mc-file')&&$('mc-file').click();break;
 }});
document.addEventListener('input',e=>{const el=e.target;
 if(el.id=='mc-x'){mcPrev();return}
 if(el.id=='mcq'){UI.mcq=el.value;mcFilter()}});
document.addEventListener('change',e=>{const el=e.target,f=cur();if(!f)return;
 if(el.id=='mc-ins'){const t=$('mc-x');if(el.value&&t){t.setRangeText(el.value,t.selectionStart,t.selectionEnd,'end');t.focus();mcPrev()}el.value='';return}
 if(el.id=='mc-ex'){const x=MC_EX[+el.value];el.value='';if(!x)return;f.macros.push(mcNovo(x[1]));save();renderFichas();toast('Exemplo adicionado — edite como quiser');return}
 if(el.id=='mc-copy'){const o=FX.fichas.find(x=>x.id==el.value);el.value='';if(!o)return;const n=o.macros.map(m=>({...JSON.parse(JSON.stringify(m)),id:uid()}));f.macros.push(...n);save();renderFichas();toast(n.length+' macro(s) copiada(s)');return}
 if(el.id=='mc-file'){const file=el.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result),arr=Array.isArray(j)?j:j.macros;if(!Array.isArray(arr))throw 0;
  const n=arr.filter(m=>m&&typeof m.x=='string').map(m=>mcNovo({n:String(m.n||'Macro'),d:String(m.d||''),g:String(m.g||''),x:m.x,modo:MCMODO[m.modo]?m.modo:'auto',ca:clamp(Math.round(num(m.ca))||20,2,20)}));
  if(!n.length)throw 0;f.macros.push(...n);save();renderFichas();toast(n.length+' macro(s) importada(s)')}catch(_){toast('Arquivo de macros inválido')}};r.readAsText(file);el.value=''}});
