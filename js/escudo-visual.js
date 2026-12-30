/* Desenho do texto do livro nos escudos de Valkaria e Guerra Artoniana, no padrão do Coração de Rubi:
   índice do trecho, separador de página, CDs realçadas, falas, blocos de criatura/recompensa e fichas em cartão.
   Usa rbCd e rbSbL (rubi.js). Carrega DEPOIS de rubi.js e ANTES de valkaria.js e guerra.js. */
const ESC_ROT=/^(Criaturas?|Derrota|Vitória|Recompensas?|Tesouro|Imortalidade|Favor|Informação|Honraria)\./;
function escP(t){
 const m=ESC_ROT.exec(t);
 if(m){const k=/^(Criatura|Derrota)/.test(m[1])?'C':/^(Vitória|Recompensa|Tesouro)/.test(m[1])?'V':'';
  return k?`<p class="rbcria rbc-${k}"><b>${m[1]}</b>${rbCd(esc(t.slice(m[0].length)))}</p>`:`<p><b>${m[0]}</b>${rbCd(esc(t.slice(m[0].length)))}</p>`}
 const cls=/^[“"]/.test(t)?' class="rbfala"':/^Área \d+|^[^.:]{2,28}:$/.test(t)?' class="rblb"':'';
 return `<p${cls}>${rbCd(esc(t))}</p>`}
/* ficha do livro: se houver ficha pronta (AMF), mostra a formatada e guarda o texto impresso embaixo */
function escSb(b,id,o){
 const nome=b[1],a=nome&&typeof AMF!='undefined'?o.amf(nome):null,k='sb:'+id,txt=b[2].map(rbSbL).join('');
 return `<details class="rbfch rbsb" data-vk="${o.p}:${esc(k)}"${o.aberto[k]?' open':''}><summary><span class="rbfn">📊 ${esc(nome||'Ficha (trechos soltos)')}</span>${a?`<span class="vxnd">ND ${esc(a.nd)}</span><small>${esc(a.t||'')}</small>`:''}</summary><div class="rbfb">${
  a&&typeof amxFicha=='function'?`${amxFicha(a)}<div class="vxbt"><button type="button" data-${o.p}="copiar" data-v="${esc(nome)}">📋 Copiar</button></div><details class="rborig"><summary>Texto como está no livro</summary>${txt}</details>`:txt}</div></details>`}
function escCorpo(S,o){
 let h='',ul=false,n=0;const tit=[],fe=()=>{if(ul){h+='</ul>';ul=false}};
 S.b.forEach((b,i)=>{const t=b[0];
  if(t=='li'){if(!ul){h+='<ul class="rbm">';ul=true}h+=`<li>${rbCd(esc(b[1]))}</li>`;return}
  fe();
  if(t=='p')h+=escP(b[1]);
  else if(t=='h3'||t=='h4'){const tag=t=='h3'?'h4':'h5';tit.push(b[1]);h+=`<${tag} class="rbh${t[1]}" data-h="${n++}">${esc(b[1])}</${tag}>`}
  else if(t=='pg')h+=`<div class="rbpg"><span>p. ${b[1]}</span></div>`;
  else if(t=='nd')h+=`<span class="vxnd rbndl">${esc(b[1])}</span>`;
  else if(t=='sb')h+=escSb(b,S.id+'.'+i,o)});
 fe();
 const idx=tit.length>2&&!/^ap/.test(S.id)?`<nav class="rbidx" aria-label="Neste trecho">${tit.map((x,i)=>`<button type="button" data-${o.p}="h" data-v="${i}">${esc(x)}</button>`).join('')}</nav>`:'';
 return idx+h}
function escIrTitulo(el,v){const t=el.closest('.vxcorpo').querySelector(`[data-h="${v}"]`);if(t)t.scrollIntoView({block:'start',behavior:'smooth'})}
/* cabeçalho de grupo: ícone, nome e subtítulo */
const escGrupo=(icone,nome,sub)=>`<span class="rbic">${icone}</span><span class="rbgn"><b>${esc(nome)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`;
/* aventuras e desafios ganham número e cor; o resto fica com o título simples */
function escTopo(T){
 let m=/^Aventura (\w+): (.*)$/.exec(T.n),num,nome,sub='';
 if(m){num=m[1];nome=m[2]}
 else if(m=/^(Desafio de .+?) \((\d+)º nível\)$/.exec(T.n)){num=m[2];nome=m[1];sub=m[2]+'º nível'}
 else return {cls:'',titulo:`<b>${esc(T.n)}</b>`};
 return {cls:'rbadv esc-c'+(parseInt(num)-1)%9,titulo:`<span class="rbnum">${num}</span><span class="rbav"><b>${esc(nome)}</b>${sub?`<small>${sub}</small>`:''}</span>`}}
/* 🛡️ Escudo do Mestre geral (janela do VTT e aba Regras): junta a referência rápida e cada seção em grupos
   coloridos que abrem e fecham. Reorganiza o que msHTML() já montou, então ids e botões continuam os mesmos. */
const ESC_ABERTO={'Tesouro por ND':true};
function escGeral(card){
 if(!card||card.classList.contains('eg'))return;card.classList.add('eg');
 const cor=['#d9536a','#e07a45','#c9b458','#4caf6d','#4fc3b4','#6fb7e0','#8f9be8','#c77ddb'];let n=0;
 const grupo=(antes,icone,nome,sub)=>{const d=document.createElement('details');d.className='egg';d.style.setProperty('--gc',cor[n++%cor.length]);d.open=!!ESC_ABERTO[nome];
  d.innerHTML=`<summary>${escGrupo(icone,nome,sub)}</summary><div class="egc"></div>`;card.insertBefore(d,antes);
  d.addEventListener('toggle',()=>{ESC_ABERTO[nome]=d.open});return d.lastElementChild};
 const refs=[...card.querySelectorAll(':scope>details.rxi')];
 if(refs.length)grupo(refs[0],'📚','Referência rápida',refs.length+' assuntos').append(...refs);
 card.querySelectorAll(':scope>.gh').forEach(h=>{
  const m=/^(\S+)\s+(.*?)(?:\s*\(([^()]*\bpp?\.[^()]*)\))?$/.exec(h.textContent.trim())||[0,'•',h.textContent,''];
  const c=grupo(h,m[1],m[2],m[3]);let x=h.nextSibling;h.remove();
  while(x&&!(x.nodeType==1&&x.matches('.gh,details.egg'))){const p=x.nextSibling;c.append(x);x=p}})}
