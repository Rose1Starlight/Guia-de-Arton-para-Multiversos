/* =====================================================================
   ❤️‍🔥 CORAÇÃO DE RUBI DENTRO DO VTT — Escudo do Mestre da Jornada Heroica (Jambô, Tormenta20)
   Botão ❤️‍🔥 na barra da esquerda (grupo Referência, só o mestre) abre uma janela flutuante (arrastável,
   redimensionável e minimizável) com tudo da campanha em blocos que abrem e fecham: resumo e balanceamento,
   Yuvalin, as 6 aventuras (partes, cenas, CDs, criaturas com ficha), desafios com contadores de sucessos/falhas,
   tabelas com rolagem, itens, elenco, parceiros e busca. Dados: js/data/rubi.js e rubi-b.js.
   Fichas: usa AMF (rubi-fichas.js, carregado sob demanda por carregaAmeacas) e amxFicha/amxTexto de ameacas-aba.js.
   📜 Texto completo do livro: js/data/rubi-texto.js (RUBITXT), baixado só quando o grupo é aberto ou na busca; cada seção só é
   desenhada quando aberta. Gerado por tools/gerar-rubi-texto.mjs a partir do texto do PDF.
   Carrega DEPOIS de vtt.js e vectora.js.
   ===================================================================== */
const RB={q:'',aberto:{},roll:{},fch:{}};
const rbPg=p=>p?`<span class="vxpg">p. ${p}</span>`:'';
const rbRnd=n=>dR(n);
const rbLis=a=>a&&a.length?`<ul class="rbm">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';

function rbBloco(k,titulo,corpo,cls=''){
 const ab=!k||RB.aberto[k];
 return `<details class="vxd ${cls}"${k?` data-vk="rb:${esc(k)}"`:''}${ab?' open':''}><summary>${titulo}</summary><div class="vxcorpo">${corpo}</div></details>`}

/* ---- fichas das criaturas (rubi-fichas.js, via AMF) ---- */
const rbAmf=nome=>typeof AMF!='undefined'?AMF.find(a=>/Coração de Rubi/.test(a.lv||'')&&norm(a.n)==norm(nome)):null;
function rbNpc(nome){
 const a=rbAmf(nome),k='f:'+nome;
 if(!a)return `<div class="rbnpc"><span class="nm">${esc(nome)}</span><button type="button" data-rb="ficha" data-v="${esc(nome)}">📖 Ficha</button></div>`;
 return `<div class="rbnpc"><span class="nm"><b>${esc(a.n)}</b> <span class="vxnd">ND ${esc(a.nd)}</span> ${rbPg(a.p)} <span class="vxcat">${esc(a.rl||'')}</span></span>
  <button type="button" data-rb="ficha" data-v="${esc(nome)}">${RB.fch[k]?'▾':'📖'} Ficha</button><button type="button" data-rb="copiar" data-v="${esc(nome)}">📋</button></div>
  ${RB.fch[k]&&typeof amxFicha=='function'?`<div class="rbfc">${amxFicha(a)}</div>`:''}`}
const rbNpcs=l=>l&&l.length?`<h4>Criaturas e NPCs com ficha</h4>${l.map(rbNpc).join('')}`:'';

/* ---- cena ---- */
function rbCena(c,id,busca){
 return rbBloco(busca?'':'cena:'+id,`<b>${esc(c.n)}</b>${rbPg(c.pg)}`,
  `<p>${esc(c.t||'')}</p>${rbLis(c.m)}${c.c&&c.c.length?`<div class="rbc">⚔️ ${c.c.map(esc).join(' · ')}</div>`:''}${c.r?`<div class="rbr">${esc(c.r)}</div>`:''}`)}

function rbAventura(a){
 const partes=a.partes.map((p,i)=>rbBloco('parte:'+a.id+i,`<b>${esc(p.n)}</b>${rbPg(p.pg)}`,
  `<div class="rbfim">${esc(p.fim||'')}</div>${p.cenas.map((c,j)=>rbCena(c,a.id+i+'.'+j)).join('')}`)).join('');
 const intro=a.intro?rbBloco('intro:'+a.id,'<b>Introdução e ganchos</b>',a.intro.map(x=>`<p>${esc(x)}</p>`).join('')):'';
 const extra=(a.parceiros?`<div class="rbc">🤝 Parceiros: ${a.parceiros.map(esc).join('; ')}</div>`:'')+(a.itens?`<div class="rbc">🎁 Itens: ${a.itens.map(esc).join('; ')}</div>`:'');
 return rbBloco('av:'+a.id,`<b>Aventura ${a.id.slice(1)}: ${esc(a.n)}</b> <small>${esc(a.niv)}</small>${rbPg(a.pg)}`,
  `<p><i>${esc(a.tom)}.</i> ${esc(a.resumo)}</p>${extra}${intro}${partes}${rbBloco('npc:'+a.id,'<b>Fichas desta aventura</b> ('+a.npcs.length+')',rbNpcs(a.npcs).replace('<h4>Criaturas e NPCs com ficha</h4>',''))}`)}

/* ---- grupos ---- */

/* ---- desafios com contador ---- */
function rbTrk(d){
 const t=RB.roll['t:'+d.id]||{s:0,f:0},ok=d.suc&&t.s>=d.suc,mal=d.fal&&t.f>=d.fal;
 return `<div class="rbtrk" data-trk="${d.id}">
  <span>Sucessos <b class="${ok?'ok':''}">${t.s}${d.suc?'/'+d.suc:''}</b> <button type="button" data-rb="s+" data-v="${d.id}">＋</button><button type="button" data-rb="s-" data-v="${d.id}">−</button></span>
  <span>Falhas <b>${t.f}${d.fal?'/'+d.fal:''}</b> <button type="button" data-rb="f+" data-v="${d.id}">＋</button><button type="button" data-rb="f-" data-v="${d.id}">−</button></span>
  <button type="button" data-rb="zera" data-v="${d.id}">↺ Zerar</button>
  <span>${ok?'✅ Sucessos atingidos':mal?'❌ Limite de falhas':''}</span></div>`}
function rbDesafio(d,busca){
 const ac=d.acoes?`<table class="vxtb vxres"><thead><tr><th>Ação</th><th>Perícia</th><th>CD</th><th>Efeito</th></tr></thead><tbody>${d.acoes.map(([n,p,cd,t])=>`<tr><td><b>${esc(n)}</b></td><td>${esc(p)}</td><td class="rbtd">${esc(cd)}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table>`:'';
 return rbBloco(busca?'':'des:'+d.id,`<b>${esc(d.n)}</b> <span class="vxnd">${esc(d.nd)}</span>${rbPg(d.pg)}`,`<p><b>Objetivo.</b> ${esc(d.obj)}</p>${rbLis(d.ef)}${rbTrk(d)}${ac}${rbPgBloco('d:'+d.id,'📜 Texto original (p. '+d.pg+')',d.pg)}`)}
function rbDesafios(){return `<p class="mut">Perigos complexos e testes estendidos da campanha. Use os contadores para marcar sucessos e falhas (ficam salvos).</p>`+RUBI.desafios.map(d=>rbDesafio(d)).join('')}

/* ---- tabelas ---- */
function rbLinhaT(t,l){return `<tr data-tl="${t.id}"><td class="rbtd">${esc(String(l[0]))}</td><td><b>${esc(l[1])}</b>${l[2]?'<br>'+esc(l[2]):''}</td></tr>`}
function rbTabela(t,busca){
 const r=RB.roll['r:'+t.id];
 const out=r?`<div class="vxout">${r}</div>`:'';
 return rbBloco(busca?'':'tab:'+t.id,`<b>${esc(t.n)}</b> <span class="vxnd">${esc(t.dado)}</span>${rbPg(t.pg)}`,
  `<p>${esc(t.desc)}</p><div class="vxlin"><button type="button" class="pri" data-rb="rola" data-v="${t.id}">🎲 Rolar ${esc(t.dado)}</button></div>${out}<table class="vxtb"><tbody>${t.linhas.map(l=>rbLinhaT(t,l)).join('')}</tbody></table>${rbPgBloco('t:'+t.id,'📜 Texto original (p. '+t.pg+')',t.pg)}`)}
function rbSalto(){
 const r=RB.roll.salto;
 return rbBloco('salto',`<b>🪂 Salto sobre Yuvalin (Aventura 5)</b>${rbPg(91)}`,
  `<p>Informe o resultado do teste de salto de um personagem para ver onde ele pousa.</p><div class="vxlin"><input id="rb-salto" type="number" placeholder="Resultado do teste de salto" aria-label="Resultado do teste de salto" value="${r!=null?esc(r.v):''}"><button type="button" class="pri" data-rb="salto">Onde pousa?</button><span class="vxout" id="rb-sout">${r?esc(r.t):''}</span></div>
  <table class="vxtb vxres"><thead><tr><th>Teste</th><th>Cena</th><th>Local</th></tr></thead><tbody>${RUBI.salto.map(([a,c,l])=>`<tr><td>${esc(a)}</td><td>${esc(c)}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>`)}
function rbTabelas(){return rbSalto()+RUBI.tabelas.map(t=>rbTabela(t)).join('')}

/* ---- itens, elenco, parceiros ---- */
function rbItem(i){return `<div class="vxof"><div class="vxoft"><b>${esc(i[0])}</b>${rbPg(i[1])}<p>${esc(i[2])}</p></div></div>`}
function rbItens(){return RUBI.itens.map(g=>rbBloco('it:'+g.g,`<b>${esc(g.g)}</b>`,g.l.map((i,n)=>rbPgBloco('it:'+g.g+n,`<b>${esc(i[0])}</b>${rbPg(i[1])}`,i[1])).join(''))).join('')}
function rbParc(){return RUBI.parceiros.map(p=>rbPgBloco('pc:'+p.n,`🤝 <b>${esc(p.n)}</b>${rbPg(p.pg)}`,p.pg)).join('')}

/* ---- 📜 texto completo do livro (js/data/rubi-texto.js, sob demanda) ---- */
const RBT_ARQ='rubi-texto.js?v=519a553d';
function rbCarregaTexto(){
 if(typeof RUBITXT!='undefined')return Promise.resolve(RUBITXT);
 if(RB.txtP)return RB.txtP;
 RB.txtP=new Promise((ok,er)=>{const s=document.createElement('script');s.src='js/data/'+RBT_ARQ;
  s.onload=()=>{s.remove();ok(RUBITXT)};s.onerror=()=>{s.remove();RB.txtP=null;RB.txtErr=1;er(new Error(RBT_ARQ))};document.head.appendChild(s)});
 return RB.txtP}
function rbTxtPede(){ /* baixa o texto uma vez e manda a janela se redesenhar */
 if(RB.txtPedido)return;RB.txtPedido=1;RB.txtErr=0;
 rbCarregaTexto().then(()=>{RB.txtPedido=0;document.dispatchEvent(new Event('rb-txt-pronto'))}).catch(()=>{RB.txtPedido=0;document.dispatchEvent(new Event('rb-txt-pronto'))})}
const rbTxtMsg=()=>RB.txtErr?'<p class="mut">Não consegui carregar o texto completo. Verifique a conexão e abra o grupo de novo.</p>':'<p class="mut">⏳ Carregando o texto completo do livro…</p>';
const rbTxtLb=/^(Criaturas?|Derrota|Vitória)\./;
/* realça as CDs no meio do texto */
const rbCd=h=>h.replace(/\bCD \d+\b/g,'<b class="rbcd">$&</b>');
function rbTxtP(t){
 const m=rbTxtLb.exec(t);
 if(m)return `<p class="rbcria rbc-${m[1][0]}"><b>${m[1]}</b>${rbCd(esc(t.slice(m[0].length)))}</p>`;
 const cls=/^[“"]/.test(t)?' class="rbfala"':/^Área \d+|^[^.:]{2,28}:$/.test(t)?' class="rblb"':'';
 return `<p${cls}>${rbCd(esc(t))}</p>`}
/* linhas do mural de missões (Solicitante, Local, Descrição, Nível de Perigo, Recompensa) viram um cartão */
const RB_MIS=/^(Solicitante|Local|Descrição|Nível de Perigo): /;
function rbMissao(l){
 const c=l.flatMap(t=>t.split(/\s+(?=(?:Local|Recompensa): )/)).map(t=>/^([^:]{3,16}): (.*)$/.exec(t)||[t,'',t]);
 return `<dl class="rbmis">${c.map(([,k,v])=>`<div class="${k=='Descrição'?'full':''}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`}
const rbSbK=/^(Iniciativa|Defesa|Pontos de Vida|Pontos de Mana|Deslocamento|Corpo a Corpo|À Distância|Perícias|Equipamento|Tesouro|Parceiro)(?=\s)/;
function rbSbL(l){
 const k=rbSbK.exec(l);if(k)return `<div class="rbsl"><b>${k[1]}</b>${esc(l.slice(k[1].length))}</div>`;
 if(/^For [–\-−]?\d/.test(l))return `<div class="rbsl rbat">${esc(l)}</div>`;
 const a=/^([^()]{2,40}\((?:Padrão|Movimento|Completa|Livre|Reação)[^)]*\))\s/.exec(l);
 if(a)return `<div class="rbsl"><b>${esc(a[1])}</b> ${esc(l.slice(a[0].length))}</div>`;
 return `<div class="rbsl">${esc(l)}</div>`}
function rbTxtSb(b,id){
 const nome=b[1],a=nome&&typeof AMF!='undefined'?rbAmf(nome):null,k='sb:'+id,ab=!!RB.aberto[k];
 const txt=b[2].map(rbSbL).join('');
 return `<details class="rbfch" data-vk="rb:${esc(k)}"${ab?' open':''}><summary><span class="rbfn">📊 ${esc(nome||'Ficha (trechos soltos)')}</span>${a?`<span class="vxnd">ND ${esc(a.nd)}</span><small>${esc(a.t)}</small>`:''}</summary><div class="rbfb">${
  a&&typeof amxFicha=='function'?`${amxFicha(a)}<div class="vxbt"><button type="button" data-rb="copiar" data-v="${esc(nome)}">📋 Copiar</button></div><details class="rborig"><summary>Texto como está no livro</summary>${txt}</details>`:txt}</div></details>`}
function rbTxtCorpo(S){
 let o='',ul=false,h=0,mis=[];const tit=[];
 const fe=()=>{if(ul){o+='</ul>';ul=false}},fm=()=>{if(mis.length){o+=rbMissao(mis);mis=[]}};
 S.b.forEach((b,i)=>{const t=b[0];
  if(t=='p'&&RB_MIS.test(b[1])){fe();mis.push(b[1]);return}
  fm();
  if(t=='li'){if(!ul){o+='<ul class="rbm">';ul=true}o+=`<li>${rbCd(esc(b[1]))}</li>`;return}
  fe();
  if(t=='p')o+=rbTxtP(b[1]);
  else if(t=='h3'||t=='h4'){tit.push(b[1]);o+=`<h${t=='h3'?4:5} class="rbh${t[1]}" data-h="${h++}">${esc(b[1])}</h${t=='h3'?4:5}>`}
  else if(t=='pg')o+=`<div class="rbpg"><span>p. ${b[1]}</span></div>`;
  else if(t=='nd')o+=`<span class="vxnd rbndl">${esc(b[1])}</span>`;
  else if(t=='sb')o+=rbTxtSb(b,S.id+'.'+i)});
 fm();fe();
 /* índice do trecho (não no índice alfabético do apêndice) */
 const idx=tit.length>2&&!/^apend|^pg/.test(S.id)?`<nav class="rbidx" aria-label="Neste trecho">${tit.map((n,i)=>`<button type="button" data-rb="h" data-v="${i}">${esc(n)}</button>`).join('')}</nav>`:'';
 return idx+o}
function rbTxtAcha(id){if(typeof RUBITXT=='undefined')return null;for(const T of RUBITXT){const S=T.s.find(x=>x.id==id);if(S)return S}return null}
/* seção que só desenha o corpo quando está aberta (o toggle preenche: ver o listener no fim) */
function rbTxtSec(S,titulo){
 const k='tx:'+S.id,ab=!!RB.aberto[k];
 return `<details class="vxd" data-vk="rb:${k}" data-tx="${S.id}"${ab?' open':''}><summary>${titulo||`<b>${esc(S.n)}</b>`}${rbPg(S.pg)}</summary><div class="vxcorpo">${ab?rbTxtCorpo(S):''}</div></details>`}
const RB_AVID=['a1','a2','a3','a4','a5','a6'];
const RB_AVISO='<p class="mut">Texto original do livro, na ordem impressa, com a página de cada trecho. Vem da extração automática do PDF: em páginas de duas colunas alguns trechos podem sair fora de ordem. Na dúvida, confira no livro.</p>';
/* grupo que depende do texto: baixa só quando aberto (ou na busca) */
function rbComTexto(k,fn){
 if(typeof RUBITXT=='undefined'){
  if(RB.aberto[k]||RB.q.trim())rbTxtPede();
  return RB.aberto[k]?rbTxtMsg():'<p class="mut">Abra para carregar o texto do livro (≈ 480 KB, baixado só uma vez).</p>'}
 return fn()}
const rbTxtTopo=id=>typeof RUBITXT=='undefined'?null:RUBITXT.find(T=>T.id==id);
const rbEhNpc=S=>/^NPCs/.test(S.n);
const rbTxtDireto=T=>T?T.s.map(S=>rbTxtCorpo(S)).join(''):'';
function rbTxtAvent(T,npc){
 const ss=T.s.filter(S=>npc?rbEhNpc(S):!rbEhNpc(S));if(!ss.length)return '';
 const m=/^Aventura (\d): (.*)$/.exec(T.n);
 return rbBloco('txt:'+T.id+(npc?'n':''),`${m?`<span class="rbnum">${m[1]}</span>`:''}<b class="rbav">${esc(m?m[2]:T.n)}</b>${rbPg(T.pg)}`,ss.map(S=>rbTxtSec(S)).join(''),m?'rbadv rbadv'+m[1]:'')}
const rbGeral=()=>rbComTexto('geral',()=>RB_AVISO+rbTxtDireto(rbTxtTopo('intro')));
const rbYuvalin=()=>rbComTexto('yuvalin',()=>rbTxtDireto(rbTxtTopo('yuvalin')));
const rbAvs=()=>rbComTexto('avs',()=>RB_AVISO+RB_AVID.map(id=>rbTxtAvent(rbTxtTopo(id))).join(''));
const rbElenco=()=>rbComTexto('elenco',()=>'<p class="mut">As seções “NPCs &amp; Novas Criaturas” de cada aventura, com as fichas como saem do livro (as prontas para o VTT estão na aba 🐉 Ameaças), e o índice de ameaças do apêndice.</p>'
 +RB_AVID.map(id=>rbTxtAvent(rbTxtTopo(id),true)).join('')+(rbTxtTopo('apend')?rbBloco('txt:apend',`<b>${esc(rbTxtTopo('apend').n)}</b>${rbPg(128)}`,rbTxtDireto(rbTxtTopo('apend'))):''));
/* texto original de uma página impressa (para desafios, tabelas, itens e parceiros) */
function rbTxtPgCorpo(n){
 const b=[];RUBITXT.forEach(T=>T.s.forEach(S=>{let pg=S.pg;S.b.forEach(x=>{if(x[0]=='pg'){pg=x[1];return}if(pg==n)b.push(x)})}));
 return b.length?rbTxtCorpo({id:'pg'+n,b}):'<p class="mut">Sem texto extraído para esta página.</p>'}
function rbPgBloco(k,titulo,pg,extra=''){
 const kk='pgt:'+k,ab=!!RB.aberto[kk];let corpo='';
 if(ab){if(typeof RUBITXT=='undefined'){rbTxtPede();corpo=rbTxtMsg()}else corpo=rbTxtPgCorpo(pg)}
 return `<details class="vxd" data-vk="rb:${kk}" data-pgt="${pg}"${ab?' open':''}><summary>${titulo}</summary><div class="vxcorpo">${corpo}</div></details>`}

/* busca no texto completo */
function rbTxtIdx(){
 if(RB.txtIdx)return RB.txtIdx;
 const ix=[];RUBITXT.forEach(T=>T.s.forEach(S=>{let pg=S.pg;S.b.forEach(b=>{
  if(b[0]=='pg'){pg=b[1];return}
  const tx=b[0]=='sb'?[b[1]||'',...b[2]].join(' · '):b[1];
  if(typeof tx=='string'&&tx&&b[0]!='nd')ix.push({T,S,pg,b0:b[0],t:tx,n:norm(tx)})})}));
 return RB.txtIdx=ix}
function rbSnip(t,qn){
 const n=norm(t),i=n.indexOf(qn);if(i<0)return esc(t.slice(0,300));
 if(n.length!=t.length)return esc(t.length>320?t.slice(Math.max(0,i-120),i+200)+'…':t);
 const a=Math.max(0,i-120),z=Math.min(t.length,i+qn.length+200);
 return (a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+qn.length))+'</mark>'+esc(t.slice(i+qn.length,z))+(z<t.length?'…':'')}
function rbTxtBusca(q){
 if(typeof RUBITXT=='undefined'){rbTxtPede();return {n:0,html:rbTxtMsg()}}
 const qn=norm(q.trim()),hit=rbTxtIdx().filter(x=>x.n.includes(qn));
 const mostra=hit.slice(0,60);
 return {n:hit.length,html:hit.length?`<h3 class="vxtit">No texto do livro (${hit.length})</h3>${hit.length>mostra.length?`<p class="mut">Mostrando os ${mostra.length} primeiros: refine a busca.</p>`:''}`
  +mostra.map(x=>`<div class="vxd rbhit"><div class="rbc">${esc(x.T.n)}${x.T.s.length>1?' › '+esc(x.S.n):''} ${rbPg(x.pg)} <button type="button" data-rb="txt-ir" data-v="${x.S.id}">📜 Abrir a seção</button></div><p>${x.b0=='sb'?'📊 ':/^h/.test(x.b0)?'<b>Título:</b> ':''}${rbSnip(x.t,qn)}</p></div>`).join(''):''}}
const RBGRUPOS=[['geral','📖','Campanha e como conduzir',rbGeral],['yuvalin','🏭','Yuvalin',rbYuvalin],['avs','🗺️','Aventuras',rbAvs,'6 aventuras, do 1º nível ao fim da campanha'],['des','⏱️','Desafios',rbDesafios],['tab','🎲','Tabelas e rolagens',rbTabelas],['itens','🎁','Itens e tesouros',rbItens],['elenco','🧑‍🤝‍🧑','Elenco de NPCs',rbElenco],['parc','🤝','Parceiros',rbParc]];

/* ---- busca ---- */
function rbBusca(){
 const q=norm(RB.q.trim()),R=RUBI,cenas=[],des=[],tabs=[],itens=[],el=[];/* o escudo agora só tem texto completo + ferramentas: cenas, itens e elenco resumidos saíram */
  R.desafios.forEach(d=>{if(norm([d.n,d.obj,...d.ef,...(d.acoes||[]).flat()].join(' ')).includes(q))des.push(d)});
 R.tabelas.forEach(t=>{if(norm([t.n,t.desc,...t.linhas.flat()].join(' ')).includes(q))tabs.push(t)});
 const fich=typeof AMF!='undefined'?AMF.filter(a=>/Coração de Rubi/.test(a.lv||'')&&norm(a.n).includes(q)):[];
 const tx=rbTxtBusca(RB.q);
 const tot=cenas.length+des.length+tabs.length+itens.length+el.length+fich.length+tx.n;
 return `<p class="mut">${tot} resultado(s) para “${esc(RB.q)}”</p>`
  +(cenas.length?`<h3 class="vxtit">Cenas (${cenas.length})</h3>${cenas.map(([c,a,id])=>`<div class="rbc">Aventura ${a.id.slice(1)}: ${esc(a.n)}</div>${rbCena(c,id,true)}`).join('')}`:'')
  +(des.length?`<h3 class="vxtit">Desafios (${des.length})</h3>${des.map(d=>rbDesafio(d,true)).join('')}`:'')
  +(tabs.length?`<h3 class="vxtit">Tabelas (${tabs.length})</h3>${tabs.map(t=>rbTabela(t,true)).join('')}`:'')
  +(itens.length?`<h3 class="vxtit">Itens (${itens.length})</h3>${itens.map(rbItem).join('')}`:'')
  +(el.length?`<h3 class="vxtit">Elenco (${el.length})</h3><table class="vxtb vxres"><tbody>${el.map(([n,t,w])=>`<tr><td><b>${esc(n)}</b><br><small>${esc(w)}</small></td><td>${esc(t)}</td></tr>`).join('')}</tbody></table>`:'')
  +(fich.length?`<h3 class="vxtit">Fichas (${fich.length})</h3>${fich.map(a=>rbNpc(a.n)).join('')}`:'')
  +tx.html}

/* ---- rolagens ---- */
function rbRolaTabela(id){
 const t=RUBI.tabelas.find(x=>x.id==id);if(!t)return;
 if(id=='wyrt-especial'){let v=rbRnd(20);while(v>14)v=rbRnd(20);const n=rbRnd(4),nome=v==1?'Ás':v<=10?String(v):['Valete','Rainha','Rei','Curinga'][Math.min(v,14)-11]||'Curinga',naipe=['paus (movimento)','copas (padrão, exceto atacar)','espadas (agredir)','ouros (ação completa)'][n-1];
  RB.roll['r:'+id]=`valor ${v}, naipe ${n}: <b>${nome} de ${naipe}</b>`;return}
 const m=/^(\d*)d(\d+)$/.exec(t.dado),q=+(m[1]||1),f=+m[2];let tot=0,ds=[];
 for(let i=0;i<q;i++){const x=rbRnd(f);ds.push(x);tot+=x}
 let l=t.linhas.find(x=>x[0]==tot);
 if(!l)l=t.linhas.filter(x=>x[0]<=tot).pop();
 RB.roll['r:'+id]=`${t.dado} = <b>${tot}</b>${q>1?' ('+ds.join(' + ')+')':''}: <b>${esc(l[1])}</b>${l[2]?'. '+esc(l[2]):''}`}
function rbSaltoCalc(v){
 const f=[[-1e9,19,0],[20,24,1],[25,26,2],[27,27,3],[28,29,4],[30,31,5],[32,33,6],[34,35,7],[36,37,8],[38,39,9],[40,44,10],[45,1e9,11]];
 const i=f.findIndex(x=>v>=x[0]&&v<=x[1]),r=RUBI.salto[i];
 return `Resultado ${v}: cena ${r[1]}, ${r[2]}.`}

/* ---- janela no VTT ---- */
(function(){
 if(typeof VT=='undefined'||typeof RUBI=='undefined')return;
 const S=VT.ui.rub=Object.assign({x:120,y:96,w:520,h:0,min:false},VT.ui.rub&&typeof VT.ui.rub=='object'?VT.ui.rub:{});
 S.cont=S.cont&&typeof S.cont=='object'?S.cont:{};
 Object.keys(S.cont).forEach(k=>RB.roll['t:'+k]=S.cont[k]);
 const win=()=>$('vtrub'),aberta=()=>{const w=win();return !!w&&!w.hidden};
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 const gm=()=>typeof vtGmI=='function'?vtGmI():true;

 function render(){const c=$('vtrubc');if(!c)return;const y=c.scrollTop;
  c.innerHTML=RB.q.trim()?rbBusca():RBGRUPOS.map(([k,e,n,f,sub])=>rbBloco(k,`<span class="rbic">${e}</span><span class="rbgn"><b>${n}</b>${sub?`<small>${sub}</small>`:''}</span>`,f(),'vxg rbg-'+k)).join('');
  c.scrollTop=y}

 function aplica(){const w=win();if(!w)return;const pr=w.parentElement.getBoundingClientRect();
  if(!pr.width||!pr.height)return;
  S.w=Math.min(Math.max(300,+S.w||520),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,+S.x||0),Math.max(0,pr.width-Math.min(S.w,pr.width)));
  S.y=Math.min(Math.max(0,+S.y||0),Math.max(0,pr.height-48));
  w.style.left=S.x+'px';w.style.top=S.y+'px';w.style.width=S.w+'px';
  w.style.maxHeight=Math.max(180,pr.height-S.y-8)+'px';
  w.style.height=S.min||!S.h?'':Math.min(Math.max(180,S.h),Math.max(180,pr.height-S.y-8))+'px';
  w.classList.toggle('min',!!S.min);
  const m=w.querySelector('[data-vtrub="min"]');m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}

 function monta(){if(win())return;const t=$('vtt');if(!t)return;const w=document.createElement('div');w.id='vtrub';w.hidden=true;
  w.innerHTML=`<div class="vxwh" title="Arraste para mover"><b>❤️‍🔥 Coração de Rubi</b><span class="grow"></span>
   <button type="button" data-vtrub="min" title="Minimizar">▁</button>
   <button type="button" data-vtrub="fechar" title="Fechar">✕</button></div>
  <div class="vxbarra"><input id="rb-q" type="search" placeholder="🔎 Buscar na campanha…" aria-label="Buscar em Coração de Rubi">
   <button type="button" data-vtrub="abre" title="Expandir tudo">▾ Tudo</button><button type="button" data-vtrub="recolhe" title="Minimizar tudo">▸ Tudo</button></div>
  <div id="vtrubc"></div><span class="vxsz" title="Arraste para redimensionar"></span>`;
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

 const marca=on=>{const b=$('vtrubb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){if(!gm())return;monta();const w=win();if(!w)return;w.hidden=false;S.min=false;render();
  if(!S.mv&&typeof vtSafe=='function'){const z=vtSafe();S.x=z.x;S.y=z.y}aplica();marca(true);
  /* as fichas (AMF) só existem depois de carregadas: recarrega a janela quando chegarem */
  if(typeof carregaAmeacas=='function')carregaAmeacas().then(()=>{if(aberta())render()}).catch(()=>{})}
 function fecha(){const w=win();if(w)w.hidden=true;marca(false)}

 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtrubb')){const b=document.createElement('button');b.id='vtrubb';b.type='button';b.dataset.vtrub='abrir';b.setAttribute('aria-pressed','false');
   b.title='Coração de Rubi: Escudo do Mestre da campanha (aventuras, cenas, CDs, tabelas, itens e NPCs) — só o mestre';b.innerHTML='❤️‍🔥<span class="vtl"> CdR</span>';
   l.insertBefore(b,$('vtpb')||null);b.hidden=!gm()}
  return r};
 const _pn=vtPainel;
 vtPainel=function(){const r=_pn.apply(this,arguments),b=$('vtrubb'),g=gm();if(b)b.hidden=!g;if(!g&&aberta())fecha();return r};
 const _fe=vtFechar;
 vtFechar=function(){fecha();return _fe.apply(this,arguments)};

 document.addEventListener('click',e=>{
  const j=e.target.closest&&e.target.closest('[data-vtrub]');
  if(j){const a=j.dataset.vtrub;
   if(a=='abrir')aberta()?fecha():abre();
   else if(a=='fechar')fecha();
   else if(a=='min'){S.min=!S.min;aplica();salva()}
   else $('vtrubc').querySelectorAll('details').forEach(d=>d.open=a=='abre');
   return}
  const el=e.target.closest&&e.target.closest('[data-rb]');if(!el||!el.closest('#vtrub'))return;
  const a=el.dataset.rb,v=el.dataset.v;
  if(a=='ficha'){const k='f:'+v;RB.fch[k]=!RB.fch[k];
   if(!rbAmf(v)&&typeof carregaAmeacas=='function'){carregaAmeacas().then(()=>{if(!rbAmf(v)&&typeof toast=='function')toast('Ficha não encontrada: '+v);render()});return}
   render();return}
  if(a=='h'){const t=el.closest('.vxcorpo').querySelector(`[data-h="${v}"]`);if(t)t.scrollIntoView({block:'start',behavior:'smooth'});return}
  if(a=='copiar'){const x=rbAmf(v);if(!x||typeof amxTexto!='function')return;const t=amxTexto(x);
   navigator.clipboard.writeText(t).then(()=>toast(x.n+' copiado'),()=>prompt('Copie:',t));return}
  if(a=='rola'){rbRolaTabela(v);render();return}
  if(a=='txt-ir'){ /* abre a seção do texto completo onde a busca achou o trecho */
   const S=rbTxtAcha(v);if(!S)return;
   const tp=v.split('-')[0],npc=rbEhNpc(S),g=tp=='intro'?'geral':tp=='yuvalin'?'yuvalin':tp=='apend'||npc?'elenco':'avs';RB.aberto[g]=true;RB.aberto['txt:'+tp+(npc?'n':'')]=true;RB.aberto['tx:'+v]=true;RB.q='';const qi=$('rb-q');if(qi)qi.value='';
   render();const d=$('vtrubc').querySelector(`[data-tx="${v}"]`);if(d)d.scrollIntoView({block:'start'});return}
  if(a=='salto'){const n=parseInt($('rb-salto').value);if(isNaN(n)){$('rb-sout').textContent='Digite o resultado do teste.';return}
   RB.roll.salto={v:n,t:rbSaltoCalc(n)};$('rb-sout').textContent=RB.roll.salto.t;return}
  const d=RUBI.desafios.find(x=>x.id==v);
  if(d){const t=RB.roll['t:'+v]=RB.roll['t:'+v]||{s:0,f:0};
   if(a=='s+')t.s++;else if(a=='s-')t.s=Math.max(0,t.s-1);else if(a=='f+')t.f++;else if(a=='f-')t.f=Math.max(0,t.f-1);else if(a=='zera'){t.s=0;t.f=0}
   S.cont[v]=t;salva();render()}});
 document.addEventListener('input',e=>{if(e.target.id=='rb-q'){RB.q=e.target.value;render();$('vtrubc').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target;if(!(d.dataset&&d.dataset.vk&&d.closest&&d.closest('#vtrub')))return;
  RB.aberto[d.dataset.vk.replace(/^rb:/,'')]=d.open;
  if(!d.open)return;
  if(d.dataset.tx){const c=d.querySelector(':scope>.vxcorpo'),S=rbTxtAcha(d.dataset.tx);if(c&&S&&!c.firstChild)c.innerHTML=rbTxtCorpo(S)}   /* desenha a seção só ao abrir */
  else if(d.dataset.pgt){const c=d.querySelector(':scope>.vxcorpo');if(c&&!c.firstChild){if(typeof RUBITXT=='undefined'){rbTxtPede();c.innerHTML=rbTxtMsg()}else c.innerHTML=rbTxtPgCorpo(d.dataset.pgt)}}
  else if(/^rb:(geral|yuvalin|avs|elenco)$/.test(d.dataset.vk)&&typeof RUBITXT=='undefined')render()},true);
 document.addEventListener('rb-txt-pronto',()=>{if(aberta())render()});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
