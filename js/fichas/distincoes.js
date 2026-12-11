/* =====================================================================
   DISTINÇÕES (Heróis de Arton e Deuses de Arton, cap. 2) — dados em js/data/distincoes.js
   • Cabeçalho da ficha: seletor de Distinção (várias, como a Divindade). f.dist = [ids]
   • Aba 🎖️ Distinção: tudo num lugar só — admissão, marca, poderes (＋ Adicionar à ficha) e quadros.
   • Ao escolher a distinção, a Marca entra sozinha na aba Poderes; ao removê-la, marca e poderes saem da ficha.
   • Poderes adicionados aparecem na aba 💠 Poderes (tipo 'distincao' em f.pod), onde são usados.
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
  ${ids.length?`<small class="mut2">A marca entra sozinha na aba 💠 Poderes. Admissão e escolha dos poderes: aba 🎖️ Distinção.</small>`:''}</div>`}

function distBioHTML(f){
 const ids=dstIds(f),op=UI.distOpen||(UI.distOpen={}),fil=UI.distF||'todos';
 if(!ids.length)return `<div class="card dst-card"><h3>Distinção</h3><p class="dica">Nenhuma distinção escolhida. Escolha no cabeçalho da ficha (campo “Distinção”) para ver aqui a admissão, a marca e os poderes.</p></div>`;
 const niv=dstNivel(f);
 const bar=`<div class="dst-bar"><div class="seg" role="group" aria-label="Filtrar poderes">${[['todos','Todos'],['ficha','Na ficha'],['livres','Disponíveis']].map(([k,l])=>`<button class="mini${fil==k?' pri':''}" data-a="distfil" data-id="${k}">${l}</button>`).join('')}</div><span class="grow"></span><button class="mini" data-a="distexp" title="Abrir o texto de todos os poderes">▾ Expandir poderes</button><button class="mini" data-a="distmin" title="Fechar o texto de todos os poderes">▸ Minimizar</button></div>`;
 return (niv<5?`<div class="dst-warn">⚠️ Só personagens de patamar veterano (5º nível ou mais) podem obter poderes de distinção.</div>`:'')+bar+ids.map((id,ix)=>{const d=dstGet(id),n=dstCont(f,d),mk=d.marca,tmk=dstTem(f,d,mk.n,true),ok=!!(f.distOk||{})[id];
  const det=(k,t,corpo,aberto)=>`<details data-dk="${id}:${k}"${op[id+':'+k]??aberto?' open':''}><summary>${t}</summary>${corpo}</details>`;
  const pws=d.pod.map((p,i)=>({p,i,t:!!dstTem(f,d,p.n,false)})).filter(x=>fil=='todos'||(fil=='ficha'?x.t:!x.t));
  const pwH=pws.map(({p,i,t})=>`<details class="dst-pw2${t?' on':''}" data-dk="${id}:p${i}"${op[id+':p'+i]??UI.distAll?' open':''}><summary><span class="nm">${t?'✓ ':''}${esc(p.n)}${p.tg?`<span class="tg">${esc(p.tg)}</span>`:''}</span><button class="mini${t?'':' pri'}" data-a="distpw" data-id="${id}" data-v="${i}">${t?'✕ Remover':'＋ Adicionar'}</button></summary>${p.fl?`<p class="fl">${esc(p.fl)}</p>`:''}${p.tx.map(x=>`<p>${esc(x)}</p>`).join('')}${p.pre?`<p class="pre"><b>Pré-requisitos:</b> ${esc(p.pre)}</p>`:''}</details>`).join('')||`<p class="dica">${fil=='ficha'?'Nenhum poder desta distinção na ficha ainda.':'Todos os poderes desta distinção já estão na ficha.'}</p>`;
  return `<details class="card dst-card dst-main" data-dk="${id}:main"${op[id+':main']??(ix==0||ids.length==1)?' open':''}><summary><h3>${esc(d.n)} <span class="acc mut2">${esc(dstLivro(d))} · poderes: <span class="dst-n">${n}</span> de ${d.pod.length}${ok?' · ✓ admissão':''}</span></h3></summary>
  <label class="tg"><input type="checkbox" data-a2="distok" data-id="${id}" ${ok?'checked':''}> Admissão cumprida</label>
  ${det('adm','Admissão',d.adm.map(p=>`<p>${esc(p)}</p>`).join(''),!ok&&ids.length==1)}
  ${det('marca','Marca da Distinção — '+esc(mk.n)+(tmk?' ✓':''),`${mk.fl?`<p class="fl">${esc(mk.fl)}</p>`:''}${mk.tx.map(p=>`<p>${esc(p)}</p>`).join('')}<button class="mini" data-a="distmk" data-id="${id}">${tmk?'✕ Remover a marca da ficha':'＋ Adicionar a marca à ficha'}</button>`,false)}
  <div class="dst-h">Poderes da distinção (${d.pod.length})</div><div class="dst-pws">${pwH}</div>
  ${d.qd.length?`<div class="dst-h">Quadros</div>`+d.qd.map((q,i)=>det('q'+i,esc(q.n),q.tx.map(p=>`<p>${esc(p)}</p>`).join(''),false)).join(''):''}</details>`}).join('')}

function dstPoder(d,p,marca){
 const tx=marca?[...d.marca.tx]:[...p.tx];if(!marca&&p.pre)tx.push('Pré-requisitos: '+p.pre+'.');
 return {id:uid(),n:marca?d.marca.n:p.n,t:'distincao',s:marca?d.n+' (marca)':d.n,d:tx.join(' '),c:0,f:dstLivro(d),dst:d.id,mk:marca?1:0}}
/* marca automática: compara a lista antes/depois */
function dstSync(f,antes){
 const dep=dstIds(f);f.pod=f.pod||[];
 dep.filter(i=>!antes.includes(i)).forEach(i=>{const d=dstGet(i);if(!dstTem(f,d,d.marca.n,true)){f.pod.push(dstPoder(d,null,true));toast('Marca adicionada à ficha: '+d.marca.n)}});
 antes.filter(i=>!dep.includes(i)).forEach(i=>{f.pod=f.pod.filter(p=>!(p.t=='distincao'&&p.dst==i))})}
function dstAlterna(f,d,nome,marca,idx){
 const t=dstTem(f,d,nome,marca);
 if(t)f.pod.splice(f.pod.indexOf(t),1);else f.pod.push(dstPoder(d,marca?null:d.pod[idx],marca));
 save();renderFichas();toast(t?'Removido da ficha: '+nome:'Adicionado à ficha: '+nome)}

document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-a^="dist"]');if(!el||!el.closest('#v-fichas,#modal'))return;
 const f=cur();if(!f)return;const a=el.dataset.a,id=el.dataset.id;
 if(a=='distfil'){UI.distF=id;renderFichas()}
 else if(a=='distexp'){UI.distAll=1;const o=UI.distOpen||(UI.distOpen={});dstIds(f).forEach(i=>dstGet(i).pod.forEach((p,k)=>o[i+':p'+k]=true));renderFichas()}
 else if(a=='distmin'){UI.distAll=0;const o=UI.distOpen||(UI.distOpen={});dstIds(f).forEach(i=>dstGet(i).pod.forEach((p,k)=>o[i+':p'+k]=false));renderFichas()}
 else if(a=='distadd'){const X=UI.distX||(UI.distX={});X[f.id]=(X[f.id]||0)+1;renderFichas()}
 else if(a=='distdel'){const l=dstIds(f),ant=[...l],i=+id;if(i<l.length){l.splice(i,1);f.dist=l;dstSync(f,ant);save()}else if(UI.distX&&UI.distX[f.id])UI.distX[f.id]--;renderFichas()}
 else if(a=='distmk'){const d=dstGet(id);dstAlterna(f,d,d.marca.n,true)}
 else if(a=='distpw'){const d=dstGet(id),i=+el.dataset.v;dstAlterna(f,d,d.pod[i].n,false,i)}});
document.addEventListener('change',e=>{
 const el=e.target,dd=el.dataset||{},f=cur();if(!f)return;
 if(dd.a2=='distsel'){const l=dstIds(f),ant=[...l],i=+dd.id,X=UI.distX||(UI.distX={}),v=el.value;
  if(i<l.length){if(v)l[i]=v;else l.splice(i,1)}else if(v){l.push(v);if(X[f.id])X[f.id]--}
  f.dist=[...new Set(l)];dstSync(f,ant);save();renderFichas()}
 else if(dd.a2=='distok'){(f.distOk||(f.distOk={}))[dd.id]=el.checked;save();renderFichas()}});
/* lembra quais seções ficaram abertas */
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.dk;if(!k)return;(UI.distOpen||(UI.distOpen={}))[k]=e.target.open},true);
