/* =====================================================================
   🐉 AMEAÇAS — fichas de "Ameaças de Arton" e do "Bestiário de Arton" (Jambô, Tormenta20)
   Dados: js/data/ameacas-fichas.js (AMF) + js/data/bestiario-fichas.js (BAF, junta-se a AMF).
   Cada ficha tem lv (livro); o filtro de seção mostra as seções do livro escolhido. Usa $, esc, norm, toast (mercado.js).
   ===================================================================== */
const AMX={q:'',lv:'',g:'',nd:'',tp:'',rl:'',ord:'nd',aberto:{},lim:60};
const AMLV={'Jornada Heroica: O Segredo de Ranthur':'SdR','Ameaças de Arton':'AA','Bestiário de Arton':'BA','Dragão Brasil 228':'DB 228','Dragão Brasil 229':'DB 229','Dragão Brasil 230':'DB 230','Dragão Brasil 231':'DB 231','Dragão Brasil 232':'DB 232','Dragão Brasil 233':'DB 233','Jogo do Ano':'JA','Deuses de Arton':'DA','A Libertação de Valkaria':'LV','Jornada Heroica: Guerra Artoniana':'GA','Duelo de Dragões':'DD','Fulgor dos Deuses':'FD','Jornada Heroica: Coração de Rubi':'CR','Minhas Ameaças':'MEU'};
const amxLv=a=>a.lv||'Ameaças de Arton';
const amxNdv=s=>s==='S'?100:s==='S+'?101:s.includes('/')?(+s.split('/')[0])/(+s.split('/')[1]):(+s||0);
const amxTipo=t=>(t.match(/^[^\s(]+/)||[''])[0];
const amxFmt=s=>esc(s||'');
const amxBlob=a=>norm([a.n,a.t,a.g,amxLv(a),a.rl,...(a.tg||[]),a.sn,a.dx,a.pe,a.eq,...a.aq,...a.hb.flat()].join(' '));
let AMXB=null;
function amxLista(){
 if(!AMXB)AMXB=AMF.map(amxBlob);
 const q=norm(AMX.q.trim());
 let r=AMF.filter((a,i)=>!amOculta(a)&&(!AMX.lv||amxLv(a)===AMX.lv)&&(!AMX.g||a.g===AMX.g)&&(!AMX.tp||amxTipo(a.t)===AMX.tp)&&(!AMX.nd||a.nd===AMX.nd)&&(!AMX.rl||a.rl===AMX.rl)&&(!q||(q.split(' ').every(w=>AMXB[i].includes(w)))));
 const o=AMX.ord;
 r=r.slice().sort((a,b)=>o=='nd'?amxNdv(a.nd)-amxNdv(b.nd)||a.n.localeCompare(b.n,'pt'):o=='n'?a.n.localeCompare(b.n,'pt'):amxLv(a).localeCompare(amxLv(b),'pt')||a.p-b.p||a.id-b.id);
 return r}
function amxFicha(a){
 const defl=[a.df&&`<span><b>Defesa</b> ${amxFmt(a.df)}</span>`,a.fo&&`<span><b>Fort</b> ${amxFmt(a.fo)}</span>`,a.re&&`<span><b>Ref</b> ${amxFmt(a.re)}</span>`,a.vo&&`<span><b>Von</b> ${amxFmt(a.vo)}</span>`].filter(Boolean).join('');
 return `${a.desc?`<p><i>${amxFmt(a.desc)}</i></p>`:''}<div class="amst">${a.ini?`<span><b>Iniciativa</b> ${amxFmt(a.ini)}</span>`:''}${a.pc?`<span><b>Percepção</b> ${amxFmt(a.pc)}</span>`:''}${a.sn?`<span>${amxFmt(a.sn)}</span>`:''}</div>
 <div class="amst">${defl}${a.dx?`<span>${amxFmt(a.dx)}</span>`:''}</div>
 <div class="amst">${a.pv?`<span><b>PV</b> ${amxFmt(a.pv)}</span>`:''}${a.pm?`<span><b>PM</b> ${amxFmt(a.pm)}</span>`:''}${a.ds?`<span><b>Deslocamento</b> ${amxFmt(a.ds)}</span>`:''}</div>
 ${a.aq.map(x=>`<div class="amatq">${amxFmt(x)}</div>`).join('')}
 ${a.hb.map(([t,x])=>t?`<p><b>${amxFmt(t)}.</b> ${amxFmt(x)}</p>`:`<p>${amxFmt(x)}</p>`).join('')}
 <div class="ammin">${a.at?`<b>${amxFmt(a.at)}</b><br>`:''}${a.pe?`<b>Perícias</b> ${amxFmt(a.pe)}<br>`:''}${a.eq?`<b>Equipamento</b> ${amxFmt(a.eq)} `:''}${a.ts?`<b>Tesouro</b> ${amxFmt(a.ts)}`:''}</div>`}
/* miniatura (96 px) do primeiro token da ameaça, se houver na biblioteca */
const amxMini=id=>{const L=(typeof TKA!=="undefined"&&TKA.am)?TKA.am[id]:null;return L&&L.length?TKA.dir+"mini/"+L[0]+".webp":""};
function amxCard(a){
 const ab=AMX.aberto[a.id];
 return `<article class="amc" id="am-${a.id}"><div class="amh">${amxMini(a.id)?`<img class="amthumb" src="${esc(amxMini(a.id))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:''}<h4>${amxFmt(a.n)}</h4><span class="vxpg amnd">ND ${amxFmt(a.nd)}</span><span class="vxpg amlv amlv-${(AMLV[amxLv(a)]||'x').split(' ')[0]}" title="${esc(amxLv(a))}${a.cust?'':', p. '+a.p}">${AMLV[amxLv(a)]||esc(amxLv(a))}${a.cust?'':' p. '+a.p}</span></div>
 <div class="amsub"><span class="amrl amrl-${a.rl}" title="${a.rc==='livro'?'Papel de combate indicado na própria ficha do livro':'Papel estimado pela Tabela 2-3 (PV, Defesa e ataque). Confiança: '+a.rc}">${a.rl}${a.rc==='baixa'?'?':''}</span>${(a.tg||[]).map(t=>`<span class="amrl amtg" title="${t==='Bando'?'Bando: veja Habilidades Gerais do Bestiário':'Enxame: veja Habilidades Gerais do Bestiário'}">${esc(t)}</span>`).join('')}</div>
 <div class="amsub"><span class="vxcat">${amxFmt(a.t)}</span><span class="amg">${amxFmt(a.g)}</span></div>
 <div class="amres"><span><b>Defesa</b> ${amxFmt(a.df)}</span><span><b>PV</b> ${amxFmt(a.pv)}</span><span>${amxFmt(a.ds)}</span></div>
 <details data-am="${a.id}"${ab?' open':''}><summary>Ficha completa</summary><div class="amfc">${ab?amxFicha(a):''}</div></details>
 <div class="vxbt"><button data-am-a="copiar" data-v="${a.id}">📋 Copiar</button>${a.cust?`<button data-ac="editar" data-id="${a.id}">✏️ Editar</button><button data-ac="dup" data-id="${a.id}">⧉ Duplicar</button><button data-ac="del" data-id="${a.id}">🗑 Excluir</button>`:`<button data-ac="mod" data-id="${a.id}" title="Modificar ou criar bando a partir desta criatura" onclick="if(window.ACR){ACR.state.M.base=${a.id};ACR.state.M.nd='';ACR.state.M.rl='';ACR.state.M.n=''}">🔧 Modificar</button>`}</div></article>`}
function amxTexto(a){
 return [`${a.n} — ND ${a.nd} (${a.t})`,`Iniciativa ${a.ini}, Percepção ${a.pc}${a.sn?', '+a.sn:''}`,`Defesa ${a.df}, Fort ${a.fo}, Ref ${a.re}, Von ${a.vo}${a.dx?', '+a.dx:''}`,`Pontos de Vida ${a.pv}${a.pm?' · Pontos de Mana '+a.pm:''}`,`Deslocamento ${a.ds}`,...a.aq,...a.hb.map(([t,x])=>t?t+'. '+x:x),a.at,a.pe&&'Perícias '+a.pe,(a.eq?'Equipamento '+a.eq+' ':'')+(a.ts?'Tesouro '+a.ts:''),a.cust?'(Minhas Ameaças)':`(${amxLv(a)}, p. ${a.p})`].filter(Boolean).join('\n')}
function amxRender(keepFocus){
 const root=$('amx');if(!root||typeof AMF==='undefined')return;
 if(!window.AMF_OK){root.innerHTML='<div class="mut" style="padding:20px">Carregando fichas de ameaças…</div>';if(window.carregaAmeacas)carregaAmeacas().catch(()=>{root.innerHTML='<div class="mut" style="padding:20px">Não foi possível carregar as fichas. Verifique a conexão e abra a aba de novo.</div>'});return}
 const vis=AMF.filter(a=>!amOculta(a));if(AMX.lv==SDR_LV&&!sdrOn())AMX.lv=AMX.g='';
 const lvs=[...new Set(vis.map(amxLv))],gs=[...new Set(AMF.filter(a=>!AMX.lv||amxLv(a)===AMX.lv).map(a=>a.g))],tps=[...new Set(AMF.map(a=>amxTipo(a.t)))].sort(),nds=[...new Set(AMF.map(a=>a.nd))].sort((a,b)=>amxNdv(a)-amxNdv(b));
 const r=amxLista(),sh=r.slice(0,AMX.lim);
 const sel=(id,lab,vals,cur)=>`<select id="${id}" aria-label="${lab}"><option value="">${lab}</option>${vals.map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')}</select>`;
 root.innerHTML=`<div class="vxhead"><div><h2>🐉 Ameaças</h2><div class="mut">Fichas de <b>${vis.length}</b> criaturas e NPCs — ${lvs.map(l=>`<i>${esc(l)}</i> (${AMF.filter(a=>amxLv(a)===l).length})`).join(', ')} — com ND, livro e página. Toque em “Ficha completa” para ver tudo; 📋 copia a ficha.</div></div>
 <input id="am-q" type="search" placeholder="🔎 Nome, tipo, papel, habilidade…" value="${esc(AMX.q)}" aria-label="Buscar ameaças"></div>
 <div class="amfil">${sel('am-lv','Todos os livros',lvs,AMX.lv)}${sel('am-g',AMX.lv=='Bestiário de Arton'?'Todas as entradas':AMX.lv?'Todos os capítulos':'Todas as seções',gs.slice().sort((a,b)=>a.localeCompare(b,'pt')),AMX.g)}${sel('am-nd','Qualquer ND',nds,AMX.nd)}${sel('am-tp','Qualquer tipo',tps,AMX.tp)}${sel('am-rl','Qualquer papel',['Solo','Lacaio','Especial'],AMX.rl)}
 <select id="am-ord" aria-label="Ordenar"><option value="nd"${AMX.ord=='nd'?' selected':''}>Ordenar: ND</option><option value="n"${AMX.ord=='n'?' selected':''}>Ordenar: nome</option><option value="p"${AMX.ord=='p'?' selected':''}>Ordenar: página</option></select>
 <button data-am-a="limpar">Limpar</button><button class="pri" data-ac="novo">🛠️ Criar ameaça</button><button data-ac="bando">👥 Bando</button><button data-ac="minhas">📁 Minhas</button><button data-am-a="abrir">Abrir todas</button><button data-am-a="fechar">Fechar todas</button></div>
 <p class="mut">${r.length} ameaça(s)${r.length>sh.length?` — mostrando ${sh.length}`:''}</p>
 <div class="amgrid">${sh.map(amxCard).join('')||'<p class="mut">Nenhuma ameaça encontrada.</p>'}</div>
 ${r.length>sh.length?`<div class="amme"><button class="pri" data-am-a="mais">Mostrar mais (${r.length-sh.length})</button></div>`:''}
 <p class="vxrod mut">Fichas transcritas dos livros. Em <i>Ameaças de Arton</i> o papel (Solo/Lacaio/Especial) é estimado; no <i>Bestiário de Arton</i> vem do ícone da ficha. Alguns textos podem ter pequenas diferenças de diagramação.</p>`;
 if(keepFocus){const q=$('am-q');q.focus();q.setSelectionRange(q.value.length,q.value.length)}}
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-am-a]');if(!el||!el.closest('#v-ameacas'))return;
 const a=el.dataset.amA,v=el.dataset.v;
 if(a=='copiar'){const x=AMF.find(z=>z.id==v);if(!x)return;const t=amxTexto(x);navigator.clipboard.writeText(t).then(()=>toast(x.n+' copiado'),()=>prompt('Copie:',t))}
 else if(a=='limpar'){Object.assign(AMX,{q:'',lv:'',g:'',nd:'',tp:'',rl:'',lim:60});amxRender()}
 else if(a=='mais'){AMX.lim+=60;amxRender()}
 else if(a=='abrir'||a=='fechar'){amxLista().slice(0,AMX.lim).forEach(x=>{AMX.aberto[x.id]=a=='abrir'});amxRender()}});
document.addEventListener('input',e=>{if(e.target.id=='am-q'){AMX.q=e.target.value;AMX.lim=60;amxRender(true)}});
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#v-ameacas'))return;
 if(t.id=='am-lv'){AMX.lv=t.value;AMX.g=''}else if(t.id=='am-g')AMX.g=t.value;else if(t.id=='am-nd')AMX.nd=t.value;else if(t.id=='am-tp')AMX.tp=t.value;else if(t.id=='am-rl')AMX.rl=t.value;else if(t.id=='am-ord')AMX.ord=t.value;else return;AMX.lim=60;amxRender()});
document.addEventListener('toggle',e=>{const d=e.target;if(!d.dataset||!d.dataset.am)return;AMX.aberto[d.dataset.am]=d.open;
 const b=d.querySelector('.amfc');if(d.open&&b&&!b.innerHTML){const x=AMF.find(z=>z.id==d.dataset.am);if(x)b.innerHTML=amxFicha(x)}},true);
