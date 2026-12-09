/* =====================================================================
   ABAS DA FICHA — ordem personalizável por arrastar e soltar
   • Mouse: clique e arraste a aba. Celular/tablet: segure a aba (~0,35 s) e arraste.
   • Teclado: com a aba focada, Alt + ← / → move a aba.
   • A ordem é uma preferência de quem usa o site (vale para todas as fichas)
     e fica em localStorage 'arton_abas_v1'. O botão ↺ volta à ordem padrão.
   • Abas novas que surgirem em versões futuras entram no fim da lista.
   A lista padrão (ABAS) está em js/fichas/render.js.
   ===================================================================== */
const ABAS_KEY='arton_abas_v1';
function abasOrd(){
 let o=[];try{const j=JSON.parse(localStorage.getItem(ABAS_KEY)||'[]');if(Array.isArray(j))o=j}catch(e){}
 const ids=ABAS.map(a=>a[0]);o=o.filter((x,i)=>ids.includes(x)&&o.indexOf(x)==i);ids.forEach(i=>{if(!o.includes(i))o.push(i)});return o}
const abasPadrao=()=>abasOrd().join()==ABAS.map(a=>a[0]).join();
function abasSalvar(o){try{if(o.join()==ABAS.map(a=>a[0]).join())localStorage.removeItem(ABAS_KEY);else localStorage.setItem(ABAS_KEY,JSON.stringify(o))}catch(e){}}

function abasHTML(f){
 const rot=v=>{const l=ABAS.find(a=>a[0]==v)[1];return v=='pod'?l+chMarca(f):l};
 return `<div class="ftabs" role="tablist" aria-label="Abas da ficha (arraste para reordenar)" title="Arraste as abas para mudar a ordem (no celular: segure e arraste). Teclado: Alt + ← / →">${abasOrd().map(v=>`<button data-a="tab" data-id="${v}" aria-pressed="${UI.tab==v}" role="tab">${rot(v)}</button>`).join('')}${abasPadrao()?'':`<button class="abareset" data-abas="reset" title="Voltar à ordem padrão das abas" aria-label="Voltar à ordem padrão das abas">↺</button>`}</div>`}

/* ---------- arrastar (Pointer Events: mouse, toque e caneta) ---------- */
let AB=null;   // {b, bar, x, y, ativo, touch, timer, ghost, alvo, lado, ox, oy, px, py, rolar}
const abaBtns=bar=>[...bar.querySelectorAll('button[data-id]')];
function abaLimpa(){
 if(!AB)return;clearTimeout(AB.timer);clearInterval(AB.rolar);
 if(AB.ghost)AB.ghost.remove();
 document.querySelectorAll('.ftabs .abadrag,.ftabs .aba-antes,.ftabs .aba-depois').forEach(x=>x.classList.remove('abadrag','aba-antes','aba-depois'));
 document.body.classList.remove('abasarrastando');AB=null}
function abaIniciar(){
 if(!AB||AB.ativo)return;AB.ativo=true;
 const r=AB.b.getBoundingClientRect(),g=AB.b.cloneNode(true);
 g.removeAttribute('data-a');g.classList.add('abaghost');g.style.width=r.width+'px';g.style.height=r.height+'px';
 AB.ox=AB.x-r.left;AB.oy=AB.y-r.top;document.body.append(g);AB.ghost=g;
 AB.b.classList.add('abadrag');document.body.classList.add('abasarrastando');
 abaGhostPos(AB.px??AB.x,AB.py??AB.y);
 if(AB.touch&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}
 /* se a barra rola na horizontal (celular), rola sozinha quando o dedo chega perto da borda */
 AB.rolar=setInterval(()=>{if(!AB||!AB.ativo)return;const r=AB.bar.getBoundingClientRect();
  if(AB.bar.scrollWidth<=AB.bar.clientWidth+2)return;
  if(AB.px<r.left+36)AB.bar.scrollLeft-=10;else if(AB.px>r.right-36)AB.bar.scrollLeft+=10},16)}
function abaGhostPos(x,y){if(AB&&AB.ghost)AB.ghost.style.transform=`translate(${x-AB.ox}px,${y-AB.oy}px)`}
/* qual aba está sob o ponteiro (ou a mais próxima) e se o destino é antes ou depois dela */
function abaAlvo(x,y){
 const L=abaBtns(AB.bar).filter(b=>b!=AB.b);if(!L.length)return null;
 let melhor=null,d=1e9;
 for(const b of L){const r=b.getBoundingClientRect();
  const dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,dist=Math.hypot(dx,dy*3);
  if(dist<d){d=dist;melhor={b,r}}}
 return {b:melhor.b,depois:x>melhor.r.left+melhor.r.width/2}}
function abaMarca(x,y){
 document.querySelectorAll('.ftabs .aba-antes,.ftabs .aba-depois').forEach(e=>e.classList.remove('aba-antes','aba-depois'));
 const a=abaAlvo(x,y);AB.alvo=a?a.b.dataset.id:null;AB.lado=a&&a.depois;
 if(a)a.b.classList.add(a.depois?'aba-depois':'aba-antes')}
function abaAplica(){
 if(!AB||!AB.alvo)return;
 const id=AB.b.dataset.id,o=abasOrd().filter(x=>x!=id);let i=o.indexOf(AB.alvo);if(i<0)return;
 o.splice(i+(AB.lado?1:0),0,id);abasSalvar(o);renderFichas();
 const nb=document.querySelector(`.ftabs button[data-id="${id}"]`);if(nb)nb.scrollIntoView({block:'nearest',inline:'nearest'})}

document.addEventListener('pointerdown',e=>{
 const b=e.target.closest&&e.target.closest('#fx .ftabs button[data-id]');
 if(!b||(e.pointerType=='mouse'&&e.button!==0)||AB)return;
 AB={b,bar:b.parentElement,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,ativo:false,touch:e.pointerType!='mouse'};
 if(AB.touch)AB.timer=setTimeout(abaIniciar,350)});
document.addEventListener('pointermove',e=>{
 if(!AB)return;AB.px=e.clientX;AB.py=e.clientY;
 if(!AB.ativo){const d=Math.hypot(e.clientX-AB.x,e.clientY-AB.y);
  if(AB.touch){if(d>10)abaLimpa()}            // moveu antes do tempo → é rolagem, não arrasto
  else if(d>6)abaIniciar();
  return}
 e.preventDefault();abaGhostPos(e.clientX,e.clientY);abaMarca(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{
 if(!AB)return;
 if(!AB.ativo){abaLimpa();return}
 const ev=e;abaAplica();abaLimpa();
 /* o “click” que vem logo após soltar não deve trocar de aba */
 const sup=c=>{c.stopPropagation();c.preventDefault()};document.addEventListener('click',sup,true);setTimeout(()=>document.removeEventListener('click',sup,true),0)});
document.addEventListener('pointercancel',()=>abaLimpa());
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&AB&&AB.ativo)abaLimpa()});
/* no toque, depois do arrasto começar o navegador não pode rolar a página nem abrir menu de seleção */
document.addEventListener('touchmove',e=>{if(AB&&AB.ativo&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(AB&&e.target.closest&&e.target.closest('.ftabs'))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('.ftabs'))e.preventDefault()});

/* ---------- teclado e botão de restaurar ---------- */
document.addEventListener('keydown',e=>{
 if(!e.altKey||(e.key!='ArrowLeft'&&e.key!='ArrowRight'))return;
 const b=e.target.closest&&e.target.closest('#fx .ftabs button[data-id]');if(!b)return;
 e.preventDefault();const id=b.dataset.id,o=abasOrd(),i=o.indexOf(id),j=i+(e.key=='ArrowRight'?1:-1);
 if(j<0||j>=o.length)return;o.splice(i,1);o.splice(j,0,id);abasSalvar(o);renderFichas();
 const nb=document.querySelector(`.ftabs button[data-id="${id}"]`);if(nb)nb.focus()});
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-abas]');if(!el)return;
 if(el.dataset.abas=='reset'){abasSalvar(ABAS.map(a=>a[0]));renderFichas();toast('Abas na ordem padrão')}});
