/* =====================================================================
   DISTINÇÕES (Heróis de Arton e Deuses de Arton, cap. 2) — dados em js/data/distincoes.js
   • Cabeçalho da ficha: seletor de Distinção (várias, como a Divindade). f.dist = [ids]
   • Aba 📖 Biografia: cartão com admissão, marca, poderes (＋ Adicionar à ficha) e quadros.
   • Poderes adicionados entram na aba Poderes como tipo 'distincao' (f.pod).
   • f.distOk[id] = true quando o jogador marca “Admissão cumprida”.
   ===================================================================== */
const DST=()=>window.DISTINCOES||[];
const dstGet=id=>DST().find(d=>d.id==id);
const dstIds=f=>(Array.isArray(f.dist)?f.dist:[]).filter(i=>dstGet(i));
const dstNivel=f=>(f.classes||[]).reduce((s,c)=>s+(+c.niv||0),0);
const dstTem=(f,d,nome,marca)=>(f.pod||[]).find(p=>p.t=='distincao'&&p.dst==d.id&&p.n==nome&&!!p.mk==!!marca);
const dstCont=(f,d)=>(f.pod||[]).filter(p=>p.t=='distincao'&&p.dst==d.id&&!p.mk).length;
const dstLivro=d=>(d.liv||'Heróis de Arton')+', p. '+d.pg;

function distHTML(f){
 const ids=dstIds(f),ex=(UI.distX||(UI.distX={}))[f.id]||0,rows=ids.concat(Array(ex).fill(''));
 if(!rows.length)rows.push('');
 const lista=[...DST()].sort((a,b)=>a.n.localeCompare(b.n,'pt'));
 const sel=(v,i)=>`<select data-a2="distsel" data-id="${i}" aria-label="Distinção"><option value="">— Escolher distinção —</option>${lista.map(d=>`<option value="${d.id}"${d.id==v?' selected':''}>${esc(d.n)}</option>`).join('')}</select>`;
 return `<div class="dst-sel"><span>Distinção${rows.length>1?'s':''}</span>${rows.map((v,i)=>`<div class="dst-row">${sel(v,i)}${rows.length>1||v?`<button class="mini" data-a="distdel" data-id="${i}" title="Remover esta distinção" aria-label="Remover distinção">✕</button>`:''}${i==0?`<button class="mini" data-a="distadd" title="Adicionar outra distinção" aria-label="Adicionar outra distinção">＋</button>`:''}</div>`).join('')}
  ${ids.length?`<small class="mut2">Admissão e poderes: aba 📖 Biografia.</small>`:''}</div>`}

function distBioHTML(f){
 const ids=dstIds(f),op=UI.distOpen||(UI.distOpen={});
 if(!ids.length)return `<div class="card dst-card"><h3>Distinção</h3><p class="dica">Nenhuma distinção escolhida. Escolha no cabeçalho da ficha (campo “Distinção”) para ver aqui a admissão, a marca e os poderes.</p></div>`;
 const niv=dstNivel(f);
 return ids.map(id=>{const d=dstGet(id),n=dstCont(f,d),mk=d.marca,tmk=dstTem(f,d,mk.n,true),ok=!!(f.distOk||{})[id];
  const det=(k,t,corpo,aberto)=>`<details data-dk="${id}:${k}"${op[id+':'+k]??aberto?' open':''}><summary>${t}</summary>${corpo}</details>`;
  return `<div class="card dst-card"><h3>${esc(d.n)} <span class="acc mut2">${esc(dstLivro(d))} · poderes da distinção: <span class="dst-n">${n}</span></span></h3>
  ${niv<5?`<div class="dst-warn">⚠️ Só personagens de patamar veterano (5º nível ou mais) podem obter poderes de distinção.</div>`:''}
  <label class="tg"><input type="checkbox" data-a2="distok" data-id="${id}" ${ok?'checked':''}> Admissão cumprida</label>
  ${det('adm','Admissão',d.adm.map(p=>`<p>${esc(p)}</p>`).join(''),!ok)}
  ${det('marca','Marca da Distinção — '+esc(mk.n),`${mk.fl?`<p class="fl">${esc(mk.fl)}</p>`:''}${mk.tx.map(p=>`<p>${esc(p)}</p>`).join('')}<button class="mini" data-a="distmk" data-id="${id}">${tmk?'✕ Remover a marca da ficha':'＋ Adicionar a marca à ficha'}</button>`,true)}
  ${det('pod','Poderes da distinção ('+d.pod.length+')',d.pod.map((p,i)=>{const t=dstTem(f,d,p.n,false);return `<div class="dst-pw"><div class="top"><b>${esc(p.n)}${p.tg?`<span class="tg">${esc(p.tg)}</span>`:''}</b><button class="mini${t?'':' pri'}" data-a="distpw" data-id="${id}" data-v="${i}">${t?'✕ Remover da ficha':'＋ Adicionar à ficha'}</button></div>${p.fl?`<p class="fl">${esc(p.fl)}</p>`:''}${p.tx.map(x=>`<p>${esc(x)}</p>`).join('')}${p.pre?`<p class="pre"><b>Pré-requisitos:</b> ${esc(p.pre)}</p>`:''}</div>`}).join(''),true)}
  ${d.qd.map((q,i)=>det('q'+i,esc(q.n),q.tx.map(p=>`<p>${esc(p)}</p>`).join(''),false)).join('')}</div>`}).join('')}

function dstPoder(d,p,marca){
 const tx=marca?[...d.marca.tx]:[...p.tx];if(!marca&&p.pre)tx.push('Pré-requisitos: '+p.pre+'.');
 return {id:uid(),n:marca?d.marca.n:p.n,t:'distincao',s:marca?d.n+' (marca)':d.n,d:tx.join(' '),c:0,f:dstLivro(d),dst:d.id,mk:marca?1:0}}
function dstAlterna(f,d,nome,marca,idx){
 const t=dstTem(f,d,nome,marca);
 if(t)f.pod.splice(f.pod.indexOf(t),1);else f.pod.push(dstPoder(d,marca?null:d.pod[idx],marca));
 save();renderFichas();toast(t?'Removido da ficha: '+nome:'Adicionado à ficha: '+nome)}

document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-a^="dist"]');if(!el||!el.closest('#v-fichas,#modal'))return;
 const f=cur();if(!f)return;const a=el.dataset.a,id=el.dataset.id;
 if(a=='distadd'){const X=UI.distX||(UI.distX={});X[f.id]=(X[f.id]||0)+1;renderFichas()}
 else if(a=='distdel'){const l=dstIds(f),i=+id;if(i<l.length){l.splice(i,1);f.dist=l;save()}else if(UI.distX&&UI.distX[f.id])UI.distX[f.id]--;renderFichas()}
 else if(a=='distmk'){const d=dstGet(id);dstAlterna(f,d,d.marca.n,true)}
 else if(a=='distpw'){const d=dstGet(id),i=+el.dataset.v;dstAlterna(f,d,d.pod[i].n,false,i)}});
document.addEventListener('change',e=>{
 const el=e.target,dd=el.dataset||{},f=cur();if(!f)return;
 if(dd.a2=='distsel'){const l=dstIds(f),i=+dd.id,X=UI.distX||(UI.distX={}),v=el.value;
  if(i<l.length){if(v)l[i]=v;else l.splice(i,1)}else if(v){l.push(v);if(X[f.id])X[f.id]--}
  f.dist=[...new Set(l)];save();renderFichas()}
 else if(dd.a2=='distok'){(f.distOk||(f.distOk={}))[dd.id]=el.checked;save();renderFichas()}});
/* lembra quais seções ficaram abertas */
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.dk;if(!k)return;(UI.distOpen||(UI.distOpen={}))[k]=e.target.open},true);
