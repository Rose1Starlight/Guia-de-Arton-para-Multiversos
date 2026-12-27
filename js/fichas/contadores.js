/* =====================================================================
   CONTADORES — quadradinhos vermelhos com nome editável e dois valores (atual / máximo)
   • Servem para cargas de chi, cargas marciais, arcanas… com o nome que você quiser.
   • Ficam em f.cont = [{id, n, v, max}] (vão no Exportar/Importar e na sincronização).
   • Poderes, magias, itens e MACROS podem GASTAR contadores: o.gc = [{c: id do contador, q: quantidade}]
     (escolha em ✎ Editar → “Gasta contadores”). O botão Usar/Lançar tira o valor junto com os PM.
   • Aparecem na aba Principal (card “Contadores”), numa faixa no topo das abas Poderes e Magias
     e na aba 🎯 Resumo da mini-ficha do VTT.
   ===================================================================== */
const contLista=f=>Array.isArray(f.cont)?f.cont:(f.cont=[]);
/* itens usam o campo c como categoria (texto), então só poderes/magias têm custo em PM */
const pmDe=o=>o&&!o.tipo?(+o.c||0):0;
const contNome=c=>(c&&c.n&&c.n.trim())||'Contador';

/* junta os gastos de um poder/magia/item por contador (ignora contadores removidos) */
function gcMerge(f,o){const m=new Map();(o&&o.gc||[]).forEach(g=>{const c=contLista(f).find(x=>x.id==g.c);if(!c)return;const q=Math.max(1,Math.round(+g.q)||1);m.set(c.id,{c,q:(m.get(c.id)?m.get(c.id).q:0)+q})});return [...m.values()]}
/* texto do custo: “2 PM · 1 Chi” */
function custoRot(f,o){if(!f)return pmDe(o)?pmDe(o)+' PM':'';return [pmDe(o)?pmDe(o)+' PM':'',...gcMerge(f,o).map(g=>g.q+' '+contNome(g.c))].filter(Boolean).join(' · ')}
const temCusto=o=>!!(o&&(pmDe(o)||(o.gc&&o.gc.length)));
/* ---------- gasto de recursos (PM, PV e contadores) — TEMPORÁRIOS PRIMEIRO ----------
   recDisp(o)  = o que dá para gastar de um recurso {v,t}: atuais (≥0) + temporários
   tiraRec(o,n)= tira n do recurso: primeiro dos temporários (t), o resto dos atuais (v). Devolve quanto saiu dos temporários. */
const recDisp=o=>Math.max(0,num(o.v))+Math.max(0,num(o.t));
function tiraRec(o,n){const t=Math.min(Math.max(0,num(o.t)),n);o.t=Math.max(0,num(o.t))-t;o.v=num(o.v)-(n-t);return t}
/* gasta PM + PV + contadores de uma vez (tudo ou nada). c = {pm, pv, gc:[{c,q}]}. Devolve o texto do gasto ou false */
function gastarCusto(f,c){const pm=Math.max(0,Math.round(num(c.pm))),pv=Math.max(0,Math.round(num(c.pv))),gs=gcMerge(f,{gc:c.gc});
 if(pm>recDisp(f.pm)){let m=f.pm.v;try{m=m+'/'+derive(f).pmMax}catch(e){}toast(`PM insuficientes (${m}${num(f.pm.t)>0?` + ${num(f.pm.t)} temp.`:''})`);return false}
 if(pv>recDisp(f.pv)){let m=f.pv.v;try{m=m+'/'+derive(f).pvMax}catch(e){}toast(`PV insuficientes (${m}${num(f.pv.t)>0?` + ${num(f.pv.t)} temp.`:''})`);return false}
 for(const g of gs){if(g.c.v<g.q){toast(`${contNome(g.c)} insuficiente (${g.c.v}/${g.q})`);return false}}
 const tp=pm?tiraRec(f.pm,pm):0,tv=pv?tiraRec(f.pv,pv):0;gs.forEach(g=>{g.c.v-=g.q});save();
 return [pm?`−${pm} PM`+(tp?` (${tp} temp.)`:''):'',pv?`−${pv} PV`+(tv?` (${tv} temp.)`:''):'',...gs.map(g=>`−${g.q} ${contNome(g.c)}`)].filter(Boolean).join(' · ')||'sem custo'}
/* poder / magia / item: PM (campo c) + contadores (gc) */
const gastarRec=(f,o)=>gastarCusto(f,{pm:pmDe(o),gc:o&&o.gc});
/* depois de gastar: atualiza a ficha aberta sem redesenhar (só se for a ficha da tela) */
function recAtualiza(f){let c=null;try{c=cur()}catch(e){}if(f&&f===c){try{refresh()}catch(e){}contAtualiza(f)}}
/* chips de custo no cabeçalho do poder/magia */
const gcChips=(f,o)=>gcMerge(f,o).map(g=>`<span class="cost ctcost" title="Gasta ${esc(contNome(g.c))}">${g.q} ${esc(contNome(g.c))}</span>`).join('');

/* ---------- card da aba Principal ---------- */
function contHTML(f){usosSync(f);contSync(f);const L=contLista(f);
 const box=(c,i)=>`<div class="rs ct" data-ctid="${c.id}"><input type="text" class="ctn" data-p="cont.${i}.n" data-live="1" value="${esc(c.n)}" placeholder="Nome do contador (Chi, Carga marcial…)" aria-label="Nome do contador">
  <div class="big"><input type="number" min="0" data-p="cont.${i}.v" value="${c.v}" aria-label="${esc(contNome(c))}: valor atual"><span class="mx">/</span><input type="number" min="0" data-p="cont.${i}.max" value="${c.max}" aria-label="${esc(contNome(c))}: valor máximo"></div>
  ${c.f?`<small class="mut2">🔗 máximo: ${esc(c.f)}</small>`:''}
  <div class="acao"><button data-ct="menos" data-id="${c.id}" aria-label="Menos um">−</button><button data-ct="mais" data-id="${c.id}" aria-label="Mais um">＋</button><button data-ct="encher" data-id="${c.id}" title="Volta ao máximo">↺ Encher</button><button data-ct="zerar" data-id="${c.id}">Zerar</button><button class="mini" data-ct="del" data-id="${c.id}" title="Remover este contador" aria-label="Remover contador">✕</button></div></div>`;
 return `<div class="card"><h3>Contadores <span class="acc">${L.length?'<button class="mini" data-ct="vinc" title="Vincular o máximo dos contadores (aba Automação)">🔗 Vínculos</button> ':''}<button class="pri mini" data-ct="novo">＋ Contador</button></span></h3>
 ${usosBotoes(f)}${L.length?`<div class="res ctg">${L.map(box).join('')}</div>`:'<p class="dica">Nenhum contador.</p>'}
 </div>`}

/* aba Automação: a que o máximo de cada contador está vinculado */
function contAutHTML(f){contSync(f);const L=contLista(f);if(!L.length)return '';
 return `<div class="card" id="contaut"><h3>Contadores — vínculo do máximo</h3>${L.map(c=>`<div class="ctaut"><b>${esc(contNome(c))}</b><span class="mut2">${c.v}/${c.max}</span>${contFormulaHTML(f,c)}</div>`).join('')}</div>`}

/* faixa compacta (abas Poderes e Magias) */
const contBarIn=f=>contLista(f).map(c=>`<span class="ctchip"><b>${esc(contNome(c))}</b><button data-ct="menos" data-id="${c.id}" aria-label="Menos um">−</button><span class="ctv">${c.v}${c.max?'/'+c.max:''}</span><button data-ct="mais" data-id="${c.id}" aria-label="Mais um">＋</button></span>`).join('');
const contBarHTML=f=>contLista(f).length?`<div class="ctbar" data-ctbar>${contBarIn(f)}</div>`:'';

/* atualiza o que está na tela sem redesenhar a ficha (mantém os poderes abertos) */
function contAtualiza(f){document.querySelectorAll('#fx [data-ctbar]').forEach(b=>{b.innerHTML=contBarIn(f)});
 contLista(f).forEach((c,i)=>['v','max'].forEach(k=>{const x=document.querySelector(`#fx [data-p="cont.${i}.${k}"]`);if(x&&document.activeElement!==x)x.value=c[k]}));
 ['pv.v','pv.t','pm.v','pm.t'].forEach(k=>{const [r,c]=k.split('.'),p=document.querySelector(`#fx [data-p="${k}"]`);if(p&&f[r]&&document.activeElement!==p)p.value=f[r][c]})}

/* ---------- editor “Gasta contadores” (modais de poder, magia e item) ---------- */
function gcRowHTML(f,g){const L=contLista(f);let ops=`<option value="">— contador —</option>`+L.map(c=>`<option value="${c.id}"${c.id==g.c?' selected':''}>${esc(contNome(c))}</option>`).join('');
 if(g.c&&!L.some(c=>c.id==g.c))ops+=`<option value="${esc(g.c)}" selected>(removido)</option>`;
 return `<div class="gcrow"><select class="gcs" aria-label="Contador gasto">${ops}</select><input class="gcq" type="number" min="1" step="1" value="${Math.max(1,+g.q||1)}" aria-label="Quantidade gasta"><button type="button" class="mini" data-ct="gcdel" aria-label="Tirar este gasto">✕</button></div>`}
function gcEditHTML(f,gc){if(!f)return '';
 return `<div class="gcw"><div class="gh">Gasta contadores (opcional)</div>${contLista(f).length?`<div class="gcl">${(gc||[]).map(g=>gcRowHTML(f,g)).join('')}</div><button type="button" class="mini" data-ct="gcadd">＋ Gasto</button> <small class="mut2">Descontado junto com os PM ao usar.</small>`:'<p class="dica">Nenhum contador criado.</p>'}</div>`}
function lerGC(){if(!document.querySelector('#modal .gcl'))return null;
 return [...document.querySelectorAll('#modal .gcrow')].map(r=>({c:r.querySelector('.gcs').value,q:Math.max(1,Math.round(num(r.querySelector('.gcq').value))||1)})).filter(g=>g.c)}

/* ---------- cliques ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-ct]');if(!el||!el.closest('#v-fichas,#modal'))return;
 const a=el.dataset.ct,f=cur();if(!f)return;
 if(a=='gcadd'){const l=document.querySelector('#modal .gcl');if(l){const t=document.createElement('div');t.innerHTML=gcRowHTML(f,{c:'',q:1});l.appendChild(t.firstChild)}return}
 if(a=='gcdel'){const r=el.closest('.gcrow');if(r)r.remove();return}
 const L=contLista(f),k=L.findIndex(c=>c.id==el.dataset.id),c=L[k];
 if(a=='novo'){L.push({id:uid(),n:'',v:0,max:0});save();renderFichas();setTimeout(()=>{const x=[...document.querySelectorAll('#fx .ctn')].pop();if(x)x.focus()},60);return}
 if(a=='vinc'){UI.tab='aut';renderFichas();document.getElementById('contaut')?.scrollIntoView({block:'center'});return}
 if(!c)return;
 if(a=='mais'){const v=num(c.v)+1;c.v=c.max>0?Math.max(v-1,Math.min(num(c.max),v)):v}
 else if(a=='menos')c.v=Math.max(0,num(c.v)-1);
 else if(a=='encher')c.v=num(c.max);
 else if(a=='zerar')c.v=0;
 else if(a=='del'){const dono=c.pw&&f.pod.find(p=>p.id==c.pw);if(dono){dono.usoOff=true;dono.gc=(dono.gc||[]).filter(g=>g.c!=c.id)}L.splice(k,1);save();renderFichas();toast('Contador removido: '+contNome(c),()=>{if(dono){dono.usoOff=false;dono.gc=[{c:c.id,q:1}]}L.splice(Math.min(k,L.length),0,c);save();renderFichas()});return}
 save();contAtualiza(f)});

/* ---------- mini-ficha do VTT ---------- */
function vtCtHTML(f,ed){const L=contLista(f);if(!L.length)return '';const dis=ed?'':' disabled';
 return `<div class="vtcts">${L.map(c=>`<div class="vtct"><b title="${esc(contNome(c))}">${esc(contNome(c))}</b><span class="vtctv"><input type="number" min="0" data-vtct="${c.id}" data-vk="v" value="${c.v}" aria-label="${esc(contNome(c))}: atual"${dis}><i>/</i><input type="number" min="0" data-vtct="${c.id}" data-vk="max" value="${c.max}" aria-label="${esc(contNome(c))}: máximo"${dis}></span>${ed?`<button data-vtb="mf-ct-" data-k="${c.id}" aria-label="Menos um">−</button><button data-vtb="mf-ct+" data-k="${c.id}" aria-label="Mais um">＋</button>`:''}</div>`).join('')}</div>`}
function vtCtMais(id,d){const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(!f)return;
 if(!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha.');return}
 const c=contLista(f).find(x=>x.id==id);if(!c)return;const v=num(c.v);
 c.v=d>0?(c.max>0?Math.max(v,Math.min(num(c.max),v+1)):v+1):Math.max(0,v-1);save();VT.mfH='';vtMF()}
