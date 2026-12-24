/* =====================================================================
   CDs CUSTOMIZADAS — CDs extras, pequenas, dentro da caixa de CD da ficha
   • Ficam em f.cds = [{id, n, base, g}] (vão no Exportar/Importar e na sincronização).
     base = número ou fórmula (@meio, @nivel, @int, @car…) · g:false = ignora o bônus geral de CD
   • Cada uma é um alvo próprio ('cd:<id>') na Automação, na aba Efeitos e no Plano de evolução.
   ===================================================================== */
const cdLista=f=>Array.isArray(f&&f.cds)?f.cds:[];
const cdNome=c=>(c&&c.n&&c.n.trim())||'CD extra';
/* {id: valor}. E = efSoma(f); extra = bônus geral vindo de fora da ficha (efeitos do token no VTT) */
function cdsCalc(f,E,extra){const o={},L=cdLista(f);if(!L.length)return o;const B=efBase(f,efAtrBonus(f));
 L.forEach(c=>{o[c.id]=efVal(f,c.base,B)+(c.g===false?0:(E.cd||0)+(extra||0))+(E['cd:'+c.id]||0)});return o}

/* alvos de efeito = os fixos + uma entrada por CD extra da ficha; atual = alvo já escolhido (mantém CD removida visível) */
function alvosDe(f,atual){const L=EFALVO.slice(),i=L.findIndex(a=>a[0]=='cd')+1;
 L.splice(i,0,...cdLista(f).map(c=>['cd:'+c.id,'CD extra: '+cdNome(c)]));
 if(String(atual).startsWith('cd:')&&!L.some(a=>a[0]==atual))L.push([atual,'(CD removida)']);
 return L}
const alvoRot=(f,a)=>(alvosDe(f,a).find(x=>x[0]==a)||[,a])[1];

/* ---------- quadradinhos no card Recursos (nome + valor; o resto fica na janela de edição) ---------- */
function cdsHTML(f,D){return `<div class="cdx">${cdLista(f).map(c=>`<button type="button" class="cdxt" data-cdx="abrir" data-id="${c.id}" title="Editar ${esc(cdNome(c))}"><span>${esc(cdNome(c))}</span><b data-out="cds.${c.id}">${D.cds[c.id]}</b></button>`).join('')}<button type="button" class="cdxt cdxmais" data-cdx="nova"><span>CD extra</span><b>＋</b></button></div>`}
function cdModal(f,c){const d=`data-id="${c.id}"`;
 modal(`<div class="topo"><h2>CD extra</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <label class="fld">Nome<input type="text" data-cdf="n" ${d} value="${esc(c.n)}" placeholder="ex.: Veneno"></label>
 <label class="fld">Número ou fórmula<input type="text" data-cdf="base" ${d} value="${esc(c.base)}" placeholder="10+@meio+@car"></label>
 <p class="dica">Aceita @nivel, @meio, @patamar, @for, @des, @con, @int, @sab e @car.</p>
 <label class="chk"><input type="checkbox" data-cdf="g" ${d} ${c.g===false?'':'checked'}>Somar os bônus gerais de CD</label>
 <p class="cdxtot">Total: <b id="cdx-tot">${derive(f).cds[c.id]}</b></p>
 <div class="row"><button type="button" data-cdx="del" ${d}>🗑 Remover</button><span class="grow"></span><button type="button" class="pri" data-fechar>Pronto</button></div>`)}

/* mini-ficha do VTT: só leitura, ao lado da CD principal */
function vtCdsHTML(f,d,extra){const v=cdsCalc(f,d.E,extra);return cdLista(f).map(c=>`<span>✨ ${esc(cdNome(c))} <b>${v[c.id]}</b></span>`).join('')}

document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cdx]');if(!el||!el.closest('#v-fichas,#modal'))return;const f=cur();if(!f)return;
 if(!Array.isArray(f.cds))f.cds=[];const L=f.cds,a=el.dataset.cdx;
 if(a=='nova'){const c={id:uid(),n:'',base:'10+@meio+@'+((f.aj&&f.aj.cdAtr)||'int'),g:true};L.push(c);save();renderFichas();cdModal(f,c);return}
 const k=L.findIndex(c=>c.id==el.dataset.id),c=L[k];if(!c)return;
 if(a=='abrir'){cdModal(f,c);return}
 L.splice(k,1);save();closeModal();renderFichas();toast('CD removida: '+cdNome(c),()=>{L.splice(Math.min(k,L.length),0,c);save();renderFichas()})});
document.addEventListener('input',e=>{const el=e.target,d=el.dataset;if(!d||!d.cdf)return;const f=cur(),c=f&&cdLista(f).find(x=>x.id==d.id);if(!c)return;
 c[d.cdf]=d.cdf=='g'?el.checked:el.value;save();renderFichas();const t=$('cdx-tot');if(t)t.textContent=derive(f).cds[c.id]});
