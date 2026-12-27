/* 🔎 Consulta rápida no VTT: itens, poderes, magias, raças, classes, origens e parceiros. Carrega depois de vtt.js. */
(function(){
 if(typeof vtMontar!='function')return;
 const CATS=[['','Tudo'],['item','Itens'],['pod','Poderes'],['mag','Magias'],['rac','Raças'],['cls','Classes'],['ori','Origens'],['par','Parceiros']];
 const ATRN={for:'For',des:'Des',con:'Con',int:'Int',sab:'Sab',car:'Car'};
 let idx=null,achados=[];
 const poderesDe=n=>(CAT().pod||[]).filter(p=>norm(p.s||'')==norm(n)&&(p.t=='racial'||p.t=='ability'||p.t=='escolha'));
 function texto(c,o){
  const L=[];
  if(c=='item'){const s=Object.entries(o.s||{}).map(([k,v])=>k+': '+v);if(o.p!=null)s.unshift('Preço: T$ '+o.p);L.push(s.join(' · '),o.txt)}
  else if(c=='rac'){L.push(Object.entries(o.a||{}).filter(([,v])=>v).map(([k,v])=>(ATRN[k]||k)+' '+(v>0?'+':'')+v).join(', '))}
  else if(c=='cls'){L.push(`PV por nível: ${o.pv} · PM por nível: ${o.pm}`,o.in&&'Perícias: '+o.in)}
  else if(c=='ori'){L.push(o.b,o.i&&'Itens: '+o.i)}
  else if(c=='par'){L.push(o.rot,o.I&&'Iniciante: '+o.I,o.V&&'Veterano: '+o.V,o.M&&'Mestre: '+o.M,!o.I&&o.d)}
  else{if(c=='mag')L.push(`${o.ci}º círculo · ${o.c} PM`);L.push(o.d,...(o.ap||[]).map(a=>'• '+a))}
  if(c=='rac'||c=='cls')poderesDe(o.n).forEach(p=>L.push(p.n+': '+p.d));
  if(o.f)L.push('Fonte: '+o.f);
  return L.filter(Boolean).join('\n\n')}
 function montaIdx(){
  const de=(c,a)=>(a||[]).map(o=>({c,o,n:norm(o.n||''),sub:c=='item'?o.c:c=='pod'?o.s:''}));
  return idx=[...de('item',ITEMS),...CATS.slice(2).flatMap(([c])=>de(c,CAT()[c]))]}
 function buscar(p){
  const q=norm(p.querySelector('input').value.trim()),cat=p.querySelector('select').value,out=p.querySelector('.vtbq-l');
  if(q.length<2){out.innerHTML='<p>Digite pelo menos 2 letras.</p>';return}
  const L=(idx||montaIdx()).filter(x=>(!cat||x.c==cat)&&x.n.includes(q)).sort((a,b)=>(b.n.startsWith(q)-a.n.startsWith(q))||a.n.localeCompare(b.n));
  achados=L.slice(0,40);
  out.innerHTML=achados.map((x,i)=>`<details data-i="${i}"><summary draggable="true" title="Arraste até a mini-ficha ou um token"><button type="button" class="vtbq-add" title="Adicionar à ficha do token selecionado" aria-label="Adicionar ${esc(x.o.n)} à ficha">＋</button><b>${esc(x.o.n)}</b> <small>${esc([CATS.find(c=>c[0]==x.c)[1],x.sub].filter(Boolean).join(' · '))}</small></summary><div></div></details>`).join('')
   ||'<p>Nada encontrado. Tente outro nome ou outra categoria.</p>';
  if(L.length>40)out.insertAdjacentHTML('beforeend',`<p>Mostrando 40 de ${L.length}. Escreva mais para filtrar.</p>`)}
 /* ---- levar o resultado para a ficha: arrastar até a mini-ficha ou o token, ou tocar em ＋ ---- */
 const TIPO='application/x-arton';let levando=null;
 const igual=(a,b)=>norm(a||'')==norm(b||'');
 /* põe o resultado na ficha; devolve o texto do que aconteceu, ou '' se nada mudou */
 function poe(f,x){const o=x.o,copia=()=>({...JSON.parse(JSON.stringify(o)),id:uid()});
  if(x.c=='item'){addInv(f,o,1);return o.n+' no inventário'}
  if(x.c=='pod'||x.c=='mag'){const L=x.c=='pod'?(f.pod||(f.pod=[])):(f.mag||(f.mag=[]));
   if(L.some(p=>p.n==o.n&&(x.c=='mag'||igual(p.s,o.s)))){toast(o.n+' já está na ficha');return ''}
   L.push(copia());return o.n+(x.c=='pod'?' nos poderes':' nas magias')}
  if(x.c=='par'){(f.parc||(f.parc=[])).push(novoParc(o));return o.n+' nos parceiros'}
  if(x.c=='rac'||x.c=='ori'){const k=x.c=='rac'?'raca':'origem',rot=x.c=='rac'?'raça':'origem';
   if(igual(f[k],o.n)){toast(o.n+' já é a '+rot+' da ficha');return ''}
   if(f[k]&&!confirm('Trocar a '+rot+' de '+(f.nome||'ficha')+' de “'+f[k]+'” para “'+o.n+'”?'))return '';
   f[k]=o.n;hbAuto(f);return rot+' '+o.n}
  if(x.c=='cls'){const L=f.classes||(f.classes=[]);
   if(L.some(c=>c.n==o.n)){toast(o.n+' já está na ficha (mude o nível por lá)');return ''}
   const vaga=L.find(c=>!c.n);
   if(!vaga&&!confirm('Adicionar a classe '+o.n+' (multiclasse, 1º nível) em '+(f.nome||'ficha')+'?'))return '';
   const c=vaga||L[L.push({niv:1})-1];Object.assign(c,{n:o.n,pv:o.pv,pm:o.pm,niv:c.niv||1});hbAuto(f);return 'classe '+o.n}
  return ''}
 function dar(t,x){
  if(!x)return;if(!t){toast('Selecione um token com ficha, ou solte em cima de um.');return}
  const f=vtFicha(t);if(!f){toast('Este token não tem ficha vinculada.');return}
  if(!vtFichaEd(f)){toast('Você não pode editar a ficha deste token.');return}
  let r='';try{r=poe(f,x)}catch(e){console.error(e);toast('Não consegui adicionar.');return}
  if(!r)return;
  if(typeof auGrantSync=='function')auGrantSync(f);
  save();vtSync();VT.mfH='';vtMF();
  const msg=(t.nome||f.nome)+' recebeu: '+r;toast(msg);if(window.VX&&VX.chat)VX.chat('📦 '+msg)}
 const tokDe=id=>VT.tokens.find(t=>t.id==id);
 /* onde soltou: uma janela de mini-ficha (a principal ou uma das extras) ou um token no mapa */
 const naMini=e=>!!(e.target.closest&&e.target.closest('#vtmf,.vtmfx'));
 const ehNosso=e=>!!levando&&!!e.dataTransfer&&[...e.dataTransfer.types].includes(TIPO)&&(naMini(e)||e.target.id=='vtcv');
 document.addEventListener('dragover',e=>{if(!ehNosso(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
 /* na bolha: a essa altura o vtt-multi.js já deixou VT.mf apontando para a janela em que se soltou */
 document.addEventListener('drop',e=>{if(!ehNosso(e))return;e.preventDefault();const x=levando;levando=null;
  if(naMini(e))return dar(tokDe(VT.mf),x);
  const t=vtHit(vtPt(e));if(!t)return toast('Solte em cima de um token.');dar(t,x)});
 function montar(){
  const v=$('vtt');if(!v||$('vtbq'))return;
  const b=document.createElement('button');b.id='vtbqb';b.textContent='🔎 Consultar';b.title='Consultar itens, poderes, raças…';
  const p=document.createElement('div');p.id='vtbq';p.hidden=true;
  p.innerHTML=`<div class="vtbq-t"><input type="search" placeholder="Buscar pelo nome" aria-label="Buscar pelo nome"><select aria-label="Categoria">${CATS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button aria-label="Fechar consulta">✕</button></div><div class="vtbq-l"><p>Digite pelo menos 2 letras.</p></div>`;
  v.append(b,p);const inp=p.querySelector('input');
  b.onclick=()=>{p.hidden=!p.hidden;if(!p.hidden)inp.focus()};
  p.querySelector('button').onclick=()=>p.hidden=true;
  p.addEventListener('dragstart',e=>{const s=e.target.closest&&e.target.closest('summary');if(!s)return;levando=achados[s.parentElement.dataset.i];
   e.dataTransfer.setData(TIPO,levando.o.n);e.dataTransfer.setData('text/plain',levando.o.n);e.dataTransfer.effectAllowed='copy'});
  p.addEventListener('dragend',()=>levando=null);
  p.addEventListener('click',e=>{const b=e.target.closest('.vtbq-add');if(!b)return;e.preventDefault();   /* não abre/fecha o resultado */
   const sel=tokDe(VT.sel);dar(sel&&vtFicha(sel)?sel:tokDe(VT.mf)||sel,achados[b.closest('details').dataset.i])});
  inp.oninput=p.querySelector('select').onchange=()=>buscar(p);
  /* digitar na busca não aciona atalhos do mapa */
  p.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')p.hidden=true});
  ['pointerdown','wheel','contextmenu'].forEach(t=>p.addEventListener(t,e=>e.stopPropagation()));
  p.addEventListener('toggle',e=>{const d=e.target;if(d.open){const x=achados[d.dataset.i];d.lastElementChild.textContent=texto(x.c,x.o)}},true)}
 const orig=vtMontar;vtMontar=function(){const r=orig.apply(this,arguments);montar();return r};
 montar();
})();
