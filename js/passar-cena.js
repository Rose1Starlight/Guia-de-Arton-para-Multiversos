/* =====================================================================
   PASSAR CENA / DIA (mestre): recupera os usos de todas as fichas da mesa.
   Botão flutuante no VTT (aparece também no layout flutuante) e cartão no topo do Escudo.
   ===================================================================== */
const pcBotoes=()=>`<button type="button" class="pri" data-passa="cena">⏭ Nova cena</button> <button type="button" class="pri" data-passa="dia">🌅 Novo dia</button>`;
function pcFichas(){const noVtt=typeof VT!='undefined'&&VT.open;
 let L=noVtt?vtFichas():FX.fichas;L=L.filter(f=>typeof vtFichaEd!='function'||vtFichaEd(f));
 if(noVtt){const ids=new Set((VT.tokens||[]).map(t=>t.char).filter(Boolean)),m=L.filter(f=>ids.has(f.id));if(m.length)L=m}return L}
function pcPassa(q){const vale=q=='dia'?['cena','dia']:['cena'],antes=[];let n=0;const L=pcFichas();
 L.forEach(f=>{try{usosSync(f);contSync(f);let m=0;contLista(f).forEach(c=>{if(vale.includes(c.per)&&num(c.v)<num(c.max)){antes.push([c,c.v]);c.v=num(c.max);m++}});if(m)n++}catch(e){console.warn('passar '+q,f.nome,e)}});
 save();try{const f=cur();if(f){contAtualiza(f)}}catch(e){}
 const msg=`${q=='dia'?'Novo dia':'Nova cena'}: ${L.length} ficha(s) conferida(s), ${n} com usos recuperados`;
 if(antes.length)toast(msg,()=>{antes.forEach(([c,v])=>{c.v=v});save();try{contAtualiza(cur())}catch(e){}});else toast(msg)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-passa]');if(el)pcPassa(el.dataset.passa)});
if(typeof rxRenderG=='function'){const base=rxRenderG;rxRenderG=function(...a){base.apply(this,a);const r=document.getElementById('rxg');if(r)r.insertAdjacentHTML('afterbegin',`<div class="card"><h2>Passar o tempo</h2><div class="row">${pcBotoes()}</div><p class="dica">Recupera os usos por cena e por dia das fichas que você pode editar.</p></div>`)}}
/* no VTT: só para o mestre (ou na mesa pessoal) */
setInterval(()=>{const d=document.getElementById('vtt');if(!d||typeof VT=='undefined'||!VT.open)return;
 let b=document.getElementById('vtpassa');if(!b){b=document.createElement('div');b.id='vtpassa';b.innerHTML=pcBotoes();d.appendChild(b)}
 b.hidden=!!VT.cid&&!VT.gm},800);
