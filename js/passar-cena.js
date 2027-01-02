/* =====================================================================
   PASSAR CENA / DIA (mestre): recupera os usos de todas as fichas da mesa.
   Botão flutuante no VTT (aparece também no layout flutuante) e cartão no topo do Escudo.
   ===================================================================== */
const pcBotoes=()=>`<button type="button" class="pri" data-passa="cena">⏭ Nova cena</button> <button type="button" class="pri" data-passa="dia">🌅 Novo dia</button>${pcMestre()?' <button type="button" data-passa="descanso">🏕️ Descanso do grupo</button>':''}`;
const pcMestre=()=>typeof VT=='undefined'||!VT.cid||!!VT.gm;
/* encerra os efeitos de cena dos tokens (mesma rotina do 🏁 Fim da cena) */
let pcSemPergunta=false;
function pcFimEfeitos(){if(!window.VX||!VX.fimCena||typeof VT=='undefined'||!VT.open||!pcMestre())return;
 const tem=vtToks().some(t=>(t.emg&&t.emg.length)||(t.efx&&t.efx.some(e=>e.c))||t.sfRod!=null||t.assas);
 if(tem&&(pcSemPergunta||confirm('Encerrar também os efeitos “até o fim da cena”? (não dá para desfazer)')))VX.fimCena(true)}
function pcFichas(){const noVtt=typeof VT!='undefined'&&VT.open;
 let L=noVtt?vtFichas():FX.fichas;L=L.filter(f=>typeof vtFichaEd!='function'||vtFichaEd(f));
 if(noVtt){const ids=new Set((VT.tokens||[]).map(t=>t.char).filter(Boolean)),m=L.filter(f=>ids.has(f.id));if(m.length)L=m}return L}
function pcPassa(q){pcFimEfeitos();const vale=q=='dia'?['cena','dia']:['cena'],antes=[];let n=0;const L=pcFichas();
 L.forEach(f=>{try{TABP.fimCena(f,q=='dia');usosSync(f);contSync(f);let m=0;contLista(f).forEach(c=>{if(vale.includes(c.per)&&num(c.v)<num(c.max)){antes.push([c,c.v]);c.v=num(c.max);m++}});if(m)n++}catch(e){console.warn('passar '+q,f.nome,e)}});
 save();try{const f=cur();if(f){contAtualiza(f)}}catch(e){}
 const msg=`${q=='dia'?'Novo dia':'Nova cena'}: ${L.length} ficha(s) conferida(s), ${n} com usos recuperados`;
 if(antes.length)toast(msg,()=>{antes.forEach(([c,v])=>{c.v=v});save();try{contAtualiza(cur())}catch(e){}});else toast(msg)}
/* descanso do grupo: PV e PM de todas as fichas + novo dia (usos, efeitos e calendário) */
async function pcDescanso(){if(!pcMestre())return;const L=pcFichas();if(!L.length)return toast('Nenhuma ficha para descansar.');
 const r=prompt(`Descanso de: ${L.map(f=>f.nome||'?').join(', ')}\n\nQualidade: 0,5 (ruim), 1 (normal), 2 (confortável) ou total`,'1');if(r===null)return;
 const t=r.trim().toLowerCase().replace(',','.'),m=t=='total'?9999:Number(t);
 if(![0.5,1,2,9999].includes(m))return toast('Use 0,5, 1, 2 ou total.');
 let n=0;L.forEach(f=>{try{const D=derive(f),B=typeof BRD=='object'?BRD.descanso(f,m,D):{m,pm:0},q=B.m>=999?1e9:Math.floor(D.nivel*B.m);
  const C=typeof CONS=='object'?CONS.descanso(f,D.nivel):{pv:0,pm:0,n:[]};   /* pratos “próximo sono” */
  f.pv.v=Math.min(Math.max(f.pv.v,0)+q+C.pv,D.pvMax);f.pm.v=Math.min(f.pm.v+q+B.pm+C.pm,D.pmMax);n++;
  if(typeof ArtonEv=='function')ArtonEv('descanso',{ficha:f.nome,mult:m,extra:'descanso do grupo'+(C.n.length?CONS.descTxt(C):'')})}catch(e){console.warn('descanso',f.nome,e)}});
 pcSemPergunta=true;try{await pcPassa('dia')}finally{pcSemPergunta=false}
 try{renderFichas()}catch(e){}
 toast(`Descanso do grupo: ${n} ficha(s) recuperaram PV e PM`)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-passa]');if(!el)return;el.dataset.passa=='descanso'?pcDescanso():pcPassa(el.dataset.passa)});
if(typeof rxRenderG=='function'){const base=rxRenderG;rxRenderG=function(...a){base.apply(this,a);const r=document.getElementById('rxg');if(r)r.insertAdjacentHTML('afterbegin',`<div class="card"><h2>Passar o tempo</h2><div class="row">${pcBotoes()}</div><p class="dica">Recupera os usos por cena e por dia das fichas que você pode editar.</p></div>`)}}
/* no VTT: só para o mestre (ou na mesa pessoal) */
setInterval(()=>{const d=document.getElementById('vtt');if(!d||typeof VT=='undefined'||!VT.open)return;
 let b=document.getElementById('vtpassa');if(!b){b=document.createElement('div');b.id='vtpassa';b.innerHTML=pcBotoes();d.appendChild(b)}
 b.hidden=!!VT.cid&&!VT.gm},800);
