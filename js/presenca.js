/* =====================================================================
   PRESENÇA NA MESA + elementos arrastáveis
   • Em campanha online, mostra quem está na mesa agora (🟢 N na mesa) e avisa “👋 Fulano entrou na mesa”.
     Usa o Realtime Presence do Supabase (canal "presenca-<campanha>") — não grava nada no banco, não precisa rodar SQL.
   • mvArrasta(el, chave): deixa um elemento fixo arrastável pela tela; a posição fica salva neste aparelho.
   ===================================================================== */
const MV={sw:null};
/* arrastou: o clique que vem logo depois não conta (listener de captura no documento, registrado ANTES dos outros desta página) */
document.addEventListener('click',e=>{const w=MV.sw;if(w&&(e.target===w||w.contains(e.target))){e.stopImmediatePropagation();e.preventDefault()}},true);
function mvArrasta(el,chave){if(!el||el._mv)return;el._mv=true;
 const K='arton_pos_'+chave,W=()=>el.offsetWidth||140,H=()=>el.offsetHeight||36;
 const clampP=(x,y)=>({x:Math.max(0,Math.min(x,innerWidth-W())),y:Math.max(0,Math.min(y,innerHeight-H()))});
 const aplica=p=>{p=clampP(p.x,p.y);el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='none';return p};
 let pos=null;try{const u=JSON.parse(localStorage.getItem(K)||'null');if(u&&isFinite(+u.x)&&isFinite(+u.y))pos={x:+u.x,y:+u.y}}catch(e){}
 el._mvAplica=()=>{if(pos)aplica(pos)};el._mvAplica();
 el._mvReset=()=>{pos=null;['left','top','right','bottom','transform'].forEach(k=>el.style[k]='');try{localStorage.removeItem(K)}catch(e){}};
 let st=null;
 el.style.touchAction='none';
 const mv=e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.on){if(Math.hypot(dx,dy)<7)return;st.on=true}
  e.preventDefault();pos=aplica({x:st.l+dx,y:st.t+dy})};
 const fim=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);
  if(st&&st.on){try{localStorage.setItem(K,JSON.stringify(pos))}catch(e){}MV.sw=el;setTimeout(()=>{if(MV.sw===el)MV.sw=null},0)}st=null};
 el.addEventListener('pointerdown',e=>{if(e.button>0||(e.target.closest&&e.target.closest('[data-nodrag]')))return;const r=el.getBoundingClientRect();st={x:e.clientX,y:e.clientY,l:r.left,t:r.top,on:false};
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',fim);addEventListener('pointercancel',fim)});   /* na janela toda: arrasto rápido não perde o ponteiro */
 el.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('[data-nodrag]'))return;el._mvReset()});   /* duplo clique = volta ao lugar original */
 addEventListener('resize',()=>{if(pos&&!el.hidden)aplica(pos)})}

/* ---------- presença ---------- */
const PR={cid:null,ch:null,lista:{},pronto:false,t0:0,el:null,aberta:false,nome:''};
const prCid=()=>{try{return typeof chCid=='function'?chCid():null}catch(e){return null}};
function prMeu(){return {n:(NV.nome||'Jogador').slice(0,40),gm:!!(PR.cid&&typeof chGmId=='function'&&chGmId(PR.cid)==NV.user.id)}}
function prSai(){if(PR.ch&&NV.sb){try{PR.ch.untrack()}catch(e){}try{NV.sb.removeChannel(PR.ch)}catch(e){}}PR.ch=null;PR.cid=null;PR.lista={};PR.pronto=false;prUi()}
function prEntra(cid){prSai();if(!cid||!NV.sb||!NV.sb.channel||!NV.user)return;
 PR.cid=cid;PR.nome=NV.nome;
 try{const ch=NV.sb.channel('presenca-'+cid,{config:{presence:{key:NV.user.id}}});
  const le=()=>{const st=ch.presenceState(),L={};Object.keys(st).forEach(k=>{const p=(st[k]||[])[0];if(p)L[k]={n:p.n||'Jogador',gm:!!p.gm}});PR.lista=L;prUi()};
  ch.on('presence',{event:'sync'},le);
  ch.on('presence',{event:'join'},e=>{if(!PR.pronto||e.key==NV.user.id)return;const p=(e.newPresences||[])[0]||{};
   if(typeof toast=='function')toast('👋 '+(p.n||'Um jogador')+(p.gm?' (mestre)':'')+' entrou na mesa');prUi(true)});
  ch.on('presence',{event:'leave'},e=>{if(!PR.pronto||e.key==NV.user.id)return;const p=(e.leftPresences||[])[0]||{};
   if(typeof toast=='function')toast('🚪 '+(p.n||'Um jogador')+' saiu da mesa')});
  ch.subscribe(s=>{if(s=='SUBSCRIBED'){ch.track(prMeu());PR.t0=Date.now();setTimeout(()=>{PR.pronto=true},2500)}});   /* os “join” dos que já estavam não avisam */
  PR.ch=ch}catch(e){}}
function prUi(pisca){
 if(!PR.el){const d=document.createElement('div');d.id='prsn';d.hidden=true;
  d.innerHTML='<button class="prb" type="button" aria-expanded="false" title="Quem está na mesa agora (arraste para mover · duplo clique = lugar original)"></button><div class="prl" hidden></div>';
  document.body.appendChild(d);PR.el=d;mvArrasta(d,'presenca');
  d.querySelector('.prb').addEventListener('click',()=>{PR.aberta=!PR.aberta;prUi()})}
 const d=PR.el,ids=Object.keys(PR.lista);
 d.hidden=!PR.cid||!ids.length;if(d.hidden)return;
 const L=ids.map(k=>PR.lista[k]).sort((a,b)=>(b.gm-a.gm)||a.n.localeCompare(b.n,'pt'));
 const b=d.querySelector('.prb'),l=d.querySelector('.prl');
 b.innerHTML='🟢 <b>'+L.length+'</b> na mesa';b.setAttribute('aria-expanded',PR.aberta);
 l.hidden=!PR.aberta;
 l.innerHTML=L.map((p,i)=>'<div class="pri">'+(p.gm?'👑':'🟢')+' '+esc(p.n)+(ids.find(k=>PR.lista[k]===p)==NV.user.id?' <small>(você)</small>':'')+(p.gm?' <small>mestre</small>':'')+'</div>').join('');
 if(pisca){d.classList.remove('pisca');void d.offsetWidth;d.classList.add('pisca')}
 if(d._mvAplica)d._mvAplica()}
/* acompanha a campanha ativa (a mesma do chat) e o nome do jogador */
function prSync(){let cid=null;try{cid=NV.sb&&NV.user?prCid():null}catch(e){}
 if(cid!=PR.cid)prEntra(cid);
 else if(cid&&PR.ch&&NV.nome&&PR.nome!=NV.nome){PR.nome=NV.nome;try{PR.ch.track(prMeu())}catch(e){}}}
function prIniciar(){prSync();setInterval(prSync,3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)prSync()})}
if(document.readyState!='loading')prIniciar();else document.addEventListener('DOMContentLoaded',prIniciar);
