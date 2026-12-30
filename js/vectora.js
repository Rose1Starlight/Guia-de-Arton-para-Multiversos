/* =====================================================================
   ☁️ VECTORA DENTRO DO VTT — "Uma Visita a Vectora" (Jambô, Tormenta20)
   Botão ☁️ na barra da esquerda abre uma janela flutuante (arrastável, redimensionável e minimizável).
   Todo o conteúdo fica em blocos que abrem e fecham: regras de exploração, setores e lojas (ligados ao
   Mercado), Conselho/Milícia/Sangue Sombrio, incursões, encontros (com rolagem) e NPCs.
   Dados: js/data/vectora.js. Usa $, esc, norm, T, key, ITEMS (mercado.js). Carrega DEPOIS de vtt.js.
   ===================================================================== */
const VCT={q:'',enc:null,dia:null,preco:null,aberto:{}};
const vctRnd=n=>dR(n);
const vctItem=n=>ITEMS.find(i=>i.b==='V'&&i.n===n);
const vctPg=p=>`<span class="vxpg">p. ${p}</span>`;

/* linha de item/serviço com botões ligados ao carrinho do Mercado */
function vctOferta(nome){
 const i=vctItem(nome);if(!i)return '';const k=key(i);
 const esp=i.s&&i.s['Espaços']&&i.s['Espaços']!=='—'?`<span class="vxsp">${esc(String(i.s['Espaços']).replace('.',','))} esp.</span>`:'';
 return `<div class="vxof"><div class="vxoft"><b>${esc(i.n)}</b><span class="vxcat">${esc(i.c)}</span>${esp}<p>${esc(i.txt)}</p></div>
 <div class="vxofr"><div class="preco">${T(i.p)}</div><div class="vxbt"><button class="pri" data-add="${esc(k)}">+ Carrinho</button><button data-addf="${esc(k)}" title="Adicionar direto na ficha, sem cobrar">+ Ficha</button><button data-ler="${esc(k)}" title="Abrir a ficha do item">📖</button></div></div></div>`}

/* bloco que abre/fecha. Sem chave (resultado de busca) já vem aberto e não grava o estado. */
function vctBloco(k,titulo,corpo,cls=''){
 const ab=!k||VCT.aberto[k];
 return `<details class="vxd ${cls}"${k?` data-vk="${esc(k)}"`:''}${ab?' open':''}><summary>${titulo}</summary><div class="vxcorpo">${corpo}</div></details>`}

function vctLoja(l,busca){
 return vctBloco(busca?'':'loja:'+l.n,`<b>${esc(l.n)}</b>${vctPg(l.pg)}`,
 `${l.dono&&l.dono!=='—'?`<div class="vxdono">👤 ${esc(l.dono)}</div>`:''}
 <p>${esc(l.desc)}</p>
 ${(l.of||[]).map(vctOferta).join('')}
 ${(l.ex||[]).map(([t,x])=>`<div class="vxex"><b>${esc(t)}.</b> ${esc(x)}</div>`).join('')}`,'vxloja')}

/* ---------------- grupos ---------------- */
function vctGeral(){
 const V=VECTORA,E=V.explorar,p=VCT.preco;
 const lore=V.geral.map(([t,pg,ps])=>vctBloco('geral:'+t,`<b>${esc(t)}</b>${vctPg(pg)}`,ps.map(x=>`<p>${esc(x)}</p>`).join(''))).join('');
 const chegada=['Transporte a Vectora — balão goblin','Transporte a Vectora — carona alada','Transporte a Vectora — teletransporte','Taxa de permanência (por dia)'].map(vctOferta).join('');
 const cds=E.cds.map(([d,cd])=>`<tr><td>${esc(d)}</td><td><b>CD ${cd}</b></td></tr>`).join('');
 const explorar=`${E.modos.map(([n,t])=>`<div class="vxex"><b>${esc(n)}.</b> ${esc(t)}</div>`).join('')}
  <h4>Ações de exploração</h4>${E.acoes.map(([n,t])=>`<div class="vxex"><b>${esc(n)}.</b> ${esc(t)}</div>`).join('')}
  <h4>CD para procurar itens</h4><table class="vxtb"><tbody>${cds}</tbody></table>
  ${E.extra.map(x=>`<p>${esc(x)}</p>`).join('')}`;
 const calc=`<div class="vxlin"><select id="vc-cd" aria-label="Tipo de item">${E.cds.map(([d,cd])=>`<option value="${cd}"${p&&p.cd===cd?' selected':''}>CD ${cd} — ${esc(d.split('(')[0].trim())}</option>`).join('')}</select>
   <input id="vc-res" type="number" placeholder="Resultado do teste" aria-label="Resultado do teste de Investigação" value="${p?esc(p.res):''}">
   <button type="button" class="pri" data-vct="preco">Rolar modificador</button></div>
   <div class="vxout" id="vc-pout">${p?vctPrecoTxt(p):'Informe o resultado do teste de Investigação.'}</div>`;
 return vctBloco('calc','<b>🎲 Preço de um item procurado</b>',calc)
  +vctBloco('explorar',`<b>Explorando Vectora</b>${vctPg(E.pg)}`,explorar)
  +vctBloco('chegada','<b>Chegada e permanência</b>',chegada)
  +lore
  +vctBloco('biblio','<b>Publicações com Vectora</b>',`<ul class="vxbib">${V.biblio.map(([t,x])=>`<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ul>`)}

function vctPrecoTxt(p){
 if(p.falha)return `Resultado ${p.res} contra CD ${p.cd}: <b>falhou</b>. Você não encontra o item; pode gastar outra ação para procurar de novo.`;
 return `Resultado ${p.res} contra CD ${p.cd} (margem ${p.res-p.cd}): dado <b>d${p.d}</b>. Rolou ${p.roll} → (${p.roll}–4) x 10% = <b>${p.mod>=0?'+':'−'}${Math.abs(p.mod)}% no preço</b>.`}

function vctSetores(){
 const V=VECTORA;
 return V.setores.map(s=>vctBloco('setor:'+s.id,`<span class="rbnum">${s.num}</span><span class="rbav"><b>${esc(s.n)}</b><small>${esc(s.ilha)}</small></span>${vctPg(s.pg)}`,
  `<p>${esc(s.desc)}</p><div class="vxesp"><b>Especialização:</b> ${esc(s.esp)}</div>
  ${V.lojas.filter(l=>l.s===s.id).map(l=>vctLoja(l)).join('')}`,'rbadv esc-c'+(s.num-1)%9)).join('')}

function vctPoder(){
 const V=VECTORA;
 return vctBloco('conselho',`<b>O Conselho dos Seis</b>${vctPg(24)}`,`<p>${esc(V.conselhoTxt)}</p>${V.conselho.map(([n,c,d])=>vctBloco('cons:'+n,`<b>${esc(n)}</b><span class="vxcat">${esc(c)}</span>`,`<p>${esc(d)}</p>`)).join('')}`)
 +vctBloco('milicia',`<b>Milícia de Vectora</b>${vctPg(28)}`,`<p>${esc(V.miliciaTxt)}</p><ol class="vxmil">${V.milicia.map(([n,d])=>`<li><b>${esc(n)}.</b> ${esc(d)}</li>`).join('')}</ol>`)
 +vctBloco('sangue',`<b>Sangue Sombrio</b>${vctPg(36)}`,`<p>${esc(V.sangue)}</p>`)
 +vctBloco('contato','<b>Pontos de contato</b>',`<p>Audiência com o Conselho e o Quartel da Milícia ficam na Ilha do Conselho; as passagens para o Mercado das Profundezas, em Avaris e Bara; a sede da Sangue Sombrio é o Véu Escarlate, no submundo. Veja a <a href="#" data-vct="setor" data-v="conselho">Ilha do Conselho</a>.</p>`)}

function vctInc(){
 return VECTORA.incursoes.map(c=>vctBloco('inc:'+c.n,`<b>${esc(c.n)}</b> <small>${esc(c.onde)}</small>${vctPg(c.pg)}`,
 `<p>${esc(c.quando)}</p><div class="vxex"><b>Cinco testes de perícia, CD ${c.cd}:</b><ol class="vxper">${c.pericias.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></div>
 <table class="vxtb vxres"><thead><tr><th>Sucessos</th><th>Resultado</th></tr></thead><tbody>${c.res.map(([s,r,t])=>`<tr><td>${s}</td><td><b>${esc(r)}!</b> ${esc(t)}</td></tr>`).join('')}</tbody></table>`)).join('')
 +vctBloco('outras','<b>Outras empreitadas</b>',`<p>Também têm regras próprias: <a href="#" data-vct="setor" data-v="castelo">Castelo Vectorius</a>, <a href="#" data-vct="setor" data-v="conselho">Ilha do Conselho</a> e o torneio do Circo da Verdade, em <a href="#" data-vct="setor" data-v="mucro">Mucro</a>.</p>`)}

function vctEncItem(i,busca){
 const [n,nd,t]=VECTORA.enc[i-1];
 return vctBloco(busca?'':'enc:'+i,`<span class="vxnum">${i}</span><b>${esc(n)}</b><span class="vxnd">${nd==='—'?'sem ND':'ND '+nd}</span>`,`<p>${esc(t)}</p>`,'vxeh'+(!busca&&VCT.enc===i?' sel':''))}

function vctEnc(){
 const V=VECTORA,d=VCT.dia,e=VCT.enc;
 return `<p>${esc(V.encInicio)} ${vctPg(37)}</p>
 <div class="vxlin"><button type="button" class="pri" data-vct="dia">🎲 Rolar o dia (1d6)</button><button type="button" data-vct="enc">🎲 Rolar encontro (1d20)</button></div>
 <div class="vxout">${d?`Dia: rolou ${d}${d===1?' — há encontro aleatório!':' — sem encontro.'}`:''}${e?` Encontro: ${e}`:''}</div>
 ${V.enc.map((x,i)=>vctEncItem(i+1)).join('')}`}

function vctNpc(n,busca){
 const L=n.linhas.map(([k,v])=>`<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('');
 return vctBloco(busca?'':'npc:'+n.n,`<b>${esc(n.n)}</b><span class="vxnd">ND ${n.nd}</span>${vctPg(n.pg)}`,
 `<div><span class="vxset">${esc(n.lado)}</span> <span class="vxcat">${esc(n.tipo)}</span></div><p>${esc(n.desc)}</p><div class="vxst">${L}</div>
 ${n.atq.map(a=>`<div class="vxatq">${esc(a)}</div>`).join('')}
 ${vctBloco(busca?'':'hab:'+n.n,`Habilidades (${n.hab.length})`,n.hab.map(([t,x])=>`<p><b>${esc(t)}.</b> ${esc(x)}</p>`).join(''))}
 <div class="vxmin"><b>${esc(n.atrib)}</b><br><b>Perícias</b> ${esc(n.per)}<br><b>Equipamento</b> ${esc(n.equip)} <b>Tesouro</b> ${esc(n.tes)}</div>
 <div class="vxbt"><button type="button" data-vct="copiar" data-v="${esc(n.n)}">📋 Copiar</button></div>`,'vxnpc')}

const VCTGRUPOS=[['geral','🌤️','Exploração e a cidade',vctGeral,'Preço, exploração, chegada e história'],['setores','🏙️','Setores e lojas',vctSetores,'11 setores, do Parque às Profundezas'],['poder','🏛️','Conselho e Milícia',vctPoder,'Quem manda na cidade'],['inc','⚔️','Incursões',vctInc,'Empreitadas com cinco testes'],['encg','🎲','Encontros',vctEnc,'Rolagem do dia e tabela de 1d20'],['npc','🧑‍✈️','NPCs',()=>VECTORA.npcs.map(n=>vctNpc(n)).join(''),'Fichas para copiar']];

/* ---------------- busca ---------------- */
function vctBusca(){
 const q=norm(VCT.q.trim()),V=VECTORA;
 const lojas=V.lojas.filter(l=>norm([l.n,l.dono,l.desc,...(l.of||[]),...(l.ex||[]).flat()].join(' ')).includes(q));
 const itens=ITEMS.filter(i=>i.b==='V'&&norm(i.n+' '+i.txt+' '+i.c).includes(q));
 const npcs=V.npcs.filter(n=>norm([n.n,n.desc,n.tipo,n.lado,...n.hab.flat()].join(' ')).includes(q));
 const enc=V.enc.map((x,i)=>[i+1,...x]).filter(x=>norm(x[1]+' '+x[3]).includes(q));
 const tot=lojas.length+itens.length+npcs.length+enc.length;
 return `<p class="mut">${tot} resultado(s) para “${esc(VCT.q)}”</p>`
  +(lojas.length?`<h3 class="vxtit">Lojas (${lojas.length})</h3>${lojas.map(l=>vctLoja(l,true)).join('')}`:'')
  +(itens.length?`<h3 class="vxtit">Itens e serviços (${itens.length})</h3>${itens.map(i=>vctOferta(i.n)).join('')}`:'')
  +(npcs.length?`<h3 class="vxtit">NPCs (${npcs.length})</h3>${npcs.map(n=>vctNpc(n,true)).join('')}`:'')
  +(enc.length?`<h3 class="vxtit">Encontros (${enc.length})</h3>${enc.map(x=>vctEncItem(x[0],true)).join('')}`:'')}

/* ---------------- janela no VTT ---------------- */
(function(){
 if(typeof VT=='undefined'||typeof VECTORA=='undefined')return;
 const S=VT.ui.vec=Object.assign({x:110,y:90,w:480,h:0,min:false},VT.ui.vec&&typeof VT.ui.vec=='object'?VT.ui.vec:{});
 const win=()=>$('vtvec'),aberta=()=>{const w=win();return !!w&&!w.hidden};
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};

 function render(){const c=$('vtvecc');if(!c)return;const y=c.scrollTop;
  c.innerHTML=VCT.q.trim()?vctBusca():VCTGRUPOS.map(([k,e,n,f,sub])=>vctBloco(k,escGrupo(e,n,sub),f(),'vxg rbg-v'+k)).join('');
  c.scrollTop=y}

 function aplica(){const w=win();if(!w)return;const pr=w.parentElement.getBoundingClientRect();
  if(!pr.width||!pr.height)return;
  S.w=Math.min(Math.max(300,+S.w||480),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,+S.x||0),Math.max(0,pr.width-Math.min(S.w,pr.width)));
  S.y=Math.min(Math.max(0,+S.y||0),Math.max(0,pr.height-48));
  w.style.left=S.x+'px';w.style.top=S.y+'px';w.style.width=S.w+'px';
  w.style.maxHeight=Math.max(180,pr.height-S.y-8)+'px';
  w.style.height=S.min||!S.h?'':Math.min(Math.max(180,S.h),Math.max(180,pr.height-S.y-8))+'px';
  w.classList.toggle('min',!!S.min);
  const m=w.querySelector('[data-vtvec="min"]');m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}

 function monta(){if(win())return;const t=$('vtt');if(!t)return;const w=document.createElement('div');w.id='vtvec';w.hidden=true;
  w.innerHTML=`<div class="vxwh" title="Arraste para mover"><b>☁️ Vectora</b><span class="grow"></span>
   <button type="button" data-vtvec="carrinho" title="Abrir o carrinho">🛒</button>
   <button type="button" data-vtvec="min" title="Minimizar">▁</button>
   <button type="button" data-vtvec="fechar" title="Fechar">✕</button></div>
  <div class="vxbarra"><input id="vc-q" type="search" placeholder="🔎 Buscar em Vectora…" aria-label="Buscar em Vectora">
   <button type="button" data-vtvec="abre" title="Expandir tudo">▾ Tudo</button><button type="button" data-vtvec="recolhe" title="Minimizar tudo">▸ Tudo</button></div>
  <div id="vtvecc"></div><span class="vxsz" title="Arraste para redimensionar"></span>`;
  t.appendChild(w);
  /* o que se digita aqui não pode virar atalho do mapa */
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  w.addEventListener('pointerdown',e=>{
   if(e.target.closest('.vxsz')){e.preventDefault();return puxa(e,true)}
   if(e.target.closest('.vxwh')&&!e.target.closest('button'))puxa(e,false)});
  w.addEventListener('dblclick',e=>{if(e.target.closest('.vxwh')&&!e.target.closest('button')){S.min=!S.min;aplica();salva()}})}

 function puxa(e,redim){const w=win(),x=e.clientX,y=e.clientY,X=S.x,Y=S.y,W=w.offsetWidth,H=w.offsetHeight;
  const mv=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(redim){S.w=W+dx;S.h=H+dy;S.min=false}else{S.mv=1;S.x=X+dx;S.y=Y+dy}aplica()},
   up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}

 const marca=on=>{const b=$('vtvecb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){monta();const w=win();if(!w)return;w.hidden=false;S.min=false;render();if(!S.mv&&typeof vtSafe=='function'){const z=vtSafe();S.x=z.x;S.y=z.y}aplica();marca(true)}
 function fecha(){const w=win();if(w)w.hidden=true;marca(false)}

 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtvecb')){const b=document.createElement('button');b.id='vtvecb';b.type='button';b.dataset.vtvec='abrir';b.setAttribute('aria-pressed','false');
   b.title='Vectora (regras, lojas, encontros e NPCs)';b.innerHTML='☁️<span class="vtl"> Vectora</span>';
   l.insertBefore(b,$('vtpb')||null)}
  return r};
 const _fe=vtFechar;
 vtFechar=function(){fecha();return _fe.apply(this,arguments)};

 function destaca(){VCT.aberto.encg=true;VCT.aberto['enc:'+VCT.enc]=true;render();
  const n=$('vtvecc').querySelector('[data-vk="enc:'+VCT.enc+'"]');if(n)n.scrollIntoView({block:'nearest'})}

 document.addEventListener('click',e=>{
  const j=e.target.closest&&e.target.closest('[data-vtvec]');
  if(j){const a=j.dataset.vtvec;
   if(a=='abrir')aberta()?fecha():abre();
   else if(a=='fechar')fecha();
   else if(a=='min'){S.min=!S.min;aplica();salva()}
   else if(a=='carrinho')$('abrir').click();
   else $('vtvecc').querySelectorAll('details').forEach(d=>d.open=a=='abre');
   return}
  const el=e.target.closest&&e.target.closest('[data-vct]');if(!el||!el.closest('#vtvec'))return;
  const a=el.dataset.vct,v=el.dataset.v;
  if(a=='setor'){e.preventDefault();VCT.q='';$('vc-q').value='';VCT.aberto.setores=VCT.aberto['setor:'+v]=true;render();
   const n=$('vtvecc').querySelector('[data-vk="setor:'+v+'"]');if(n)n.scrollIntoView({block:'start'})}
  else if(a=='dia'){VCT.dia=vctRnd(6);if(VCT.dia===1){VCT.enc=vctRnd(20);destaca()}else{VCT.enc=null;render()}}
  else if(a=='enc'){VCT.enc=vctRnd(20);destaca()}
  else if(a=='preco'){const cd=+$('vc-cd').value,res=parseInt($('vc-res').value);if(isNaN(res)){$('vc-pout').textContent='Digite o resultado do teste.';return}
   const m=res-cd;if(m<0)VCT.preco={res,cd,falha:true};else{const d=[10,8,6,4][Math.min(Math.floor(m/5),3)],roll=vctRnd(d);VCT.preco={res,cd,d,roll,mod:(roll-4)*10}}
   $('vc-pout').innerHTML=vctPrecoTxt(VCT.preco)}
  else if(a=='copiar'){const n=VECTORA.npcs.find(x=>x.n==v);if(!n)return;
   const t=`${n.n} — ND ${n.nd} (${n.tipo})\n${n.linhas.map(([k,x])=>k+' '+x).join(', ')}\n${n.atq.join('\n')}\n${n.hab.map(([t,x])=>t+': '+x).join('\n')}\n${n.atrib}\nPerícias: ${n.per}\nEquipamento: ${n.equip} Tesouro: ${n.tes}\n(Uma Visita a Vectora, p. ${n.pg})`;
   navigator.clipboard.writeText(t).then(()=>toast(n.n+' copiado'),()=>prompt('Copie:',t))}});
 document.addEventListener('input',e=>{if(e.target.id=='vc-q'){VCT.q=e.target.value;render();$('vtvecc').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.vk)VCT.aberto[d.dataset.vk]=d.open},true);
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
