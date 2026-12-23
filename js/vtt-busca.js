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
  out.innerHTML=achados.map((x,i)=>`<details data-i="${i}"><summary><b>${esc(x.o.n)}</b> <small>${esc([CATS.find(c=>c[0]==x.c)[1],x.sub].filter(Boolean).join(' · '))}</small></summary><div></div></details>`).join('')
   ||'<p>Nada encontrado. Tente outro nome ou outra categoria.</p>';
  if(L.length>40)out.insertAdjacentHTML('beforeend',`<p>Mostrando 40 de ${L.length}. Escreva mais para filtrar.</p>`)}
 function montar(){
  const v=$('vtt');if(!v||$('vtbq'))return;
  const b=document.createElement('button');b.id='vtbqb';b.textContent='🔎 Consultar';b.title='Consultar itens, poderes, raças…';
  const p=document.createElement('div');p.id='vtbq';p.hidden=true;
  p.innerHTML=`<div class="vtbq-t"><input type="search" placeholder="Buscar pelo nome" aria-label="Buscar pelo nome"><select aria-label="Categoria">${CATS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button aria-label="Fechar consulta">✕</button></div><div class="vtbq-l"><p>Digite pelo menos 2 letras.</p></div>`;
  v.append(b,p);const inp=p.querySelector('input');
  b.onclick=()=>{p.hidden=!p.hidden;if(!p.hidden)inp.focus()};
  p.querySelector('button').onclick=()=>p.hidden=true;
  inp.oninput=p.querySelector('select').onchange=()=>buscar(p);
  /* digitar na busca não aciona atalhos do mapa */
  p.addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape')p.hidden=true});
  ['pointerdown','wheel','contextmenu'].forEach(t=>p.addEventListener(t,e=>e.stopPropagation()));
  p.addEventListener('toggle',e=>{const d=e.target;if(d.open){const x=achados[d.dataset.i];d.lastElementChild.textContent=texto(x.c,x.o)}},true)}
 const orig=vtMontar;vtMontar=function(){const r=orig.apply(this,arguments);montar();return r};
 montar();
})();
