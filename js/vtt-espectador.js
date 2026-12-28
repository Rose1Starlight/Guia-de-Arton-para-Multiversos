/* =====================================================================
   👁 ESPECTADORES DA MESA — link  …/?assistir=TOKEN   (backend: supabase/vtt-espectador.sql)
   MESTRE: Mesa ▸ 👁 Link de espectador… → liga/desliga, copia o link, gera um novo (o antigo morre na hora).
   ESPECTADOR (sem conta): abre o link e vê a mesa tática só para assistir:
     · vê o mapa e os tokens visíveis; arrasta o mapa e dá zoom;  · ouve a jukebox e ajusta o PRÓPRIO volume;
     · clica numa criatura para "analisar": só NOME e TIPO.   · lê o chat público e a mini-ficha dos personagens dos jogadores (só leitura);
     · não move nada, não rola, não edita, não vê tokens ocultos nem mensagens "só mestre".
   O servidor já remove PV/PM/Defesa/ficha vinculada dos tokens (função vtt_esp_ver); aqui a interface só esconde o resto.
   Atualização: tempo real (broadcast: movimento, ping, handout) + consulta leve a cada 4 s (só baixa se algo mudou).
   ===================================================================== */
(function(){
 const esc2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const TOK=(new URLSearchParams(location.search).get('assistir')||'').replace(/[^A-Za-z0-9]/g,'');
 if(TOK)document.documentElement.classList.add('esp');

 /* ---------------- MESTRE: diálogo do link ---------------- */
 let ov=null;const fecha=()=>{if(ov){ov.remove();ov=null}};
 window.vtEspGm=async function(){
  if(typeof VT=='undefined'||!VT.cid||!VT.gm){toast('Só o mestre, numa mesa de campanha.');return}
  if(typeof NV=='undefined'||!NV.sb){toast('Precisa do Supabase configurado.');return}
  const cid=VT.cid;fecha();ov=document.createElement('div');ov.className='fcov';
  ov.innerHTML='<div class="fcbox"><h3>👁 Link de espectador</h3><div class="fcerr" id="espmsg"></div><div id="espcorpo" class="mut">Carregando…</div><div class="fcrow"><button type="button" data-fcx>Fechar</button></div></div>';
  ov.addEventListener('pointerdown',e=>{if(e.target===ov)fecha()});ov.querySelector('[data-fcx]').onclick=fecha;document.body.appendChild(ov);
  const corpo=ov.querySelector('#espcorpo'),msg=ov.querySelector('#espmsg');
  const link=t=>location.origin+location.pathname+'?assistir='+t;
  async function acao(a){msg.textContent='';
   try{const {data,error}=await NV.sb.rpc('vtt_esp_gerenciar',{p_camp:cid,p_acao:a});if(error)throw error;const r=Array.isArray(data)?data[0]:data;desenha(r)}
   catch(e){corpo.textContent='';msg.textContent=/Could not find the function|does not exist/i.test(String(e&&e.message))?'Falta rodar supabase/vtt-espectador.sql no Supabase.':String((e&&e.message)||e)}}
  function desenha(r){
   if(!r||!r.token){corpo.innerHTML='<p>Os espectadores estão <b>desligados</b>. Ao ligar, você recebe um link; quem tiver o link assiste à mesa sem precisar de conta.</p><div class="fcrow"><button type="button" class="pri" data-a="ligar">👁 Ligar espectadores</button></div>'}
   else{const L=link(r.token);
    corpo.innerHTML=`<p>${r.ativo?'🟢 <b>Ligado</b> — quem tiver este link pode assistir:':'⚪ <b>Desligado</b> — o link abaixo não funciona até você ligar de novo.'}</p>
     <input class="fcin" style="font-size:12px;letter-spacing:0" readonly value="${esc2(L)}" aria-label="Link de espectador">
     <div class="fcrow"><button type="button" class="pri" data-a="copiar">⧉ Copiar link</button>${r.ativo?'<button type="button" data-a="desligar">⏻ Desligar</button>':'<button type="button" data-a="ligar">⏻ Ligar</button>'}<button type="button" data-a="novo" title="O link atual deixa de funcionar e quem estava assistindo é desconectado">🔄 Gerar novo link</button></div>
     <small class="mut">Espectadores veem o mapa e tokens visíveis, ouvem a jukebox, leem o chat público, o calendário, as missões, os vínculos não ocultos e a mini-ficha dos personagens dos jogadores. Não interagem com a mesa.</small>`;
    const inp=corpo.querySelector('input');inp.onfocus=()=>inp.select()}}
  corpo.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
   if(a=='copiar'){const t=corpo.querySelector('input').value;try{await navigator.clipboard.writeText(t);toast('Link copiado')}catch(_){corpo.querySelector('input').select()}return}
   if(a=='novo'&&!confirm('Gerar um novo link? O link atual para de funcionar e os espectadores serão desconectados.'))return;
   acao(a)});
  acao('ver')};

 if(!TOK)return;

 /* ---------------- ESPECTADOR ---------------- */
 const ESP={cid:null,stamp:null,fim:false,tm:0,ocupado:false};window.ESP=ESP;
 const tela=(txt,sub)=>{let d=document.getElementById('espmsg2');if(!d){d=document.createElement('div');d.id='espmsg2';document.body.appendChild(d)}
  d.innerHTML=`<div><h2>👁 ${esc2(txt)}</h2>${sub?`<p>${esc2(sub)}</p>`:''}</div>`};
 const camps=()=>{if(ESP.cid&&typeof NV!='undefined'&&!(NV.camps||[]).some(c=>c.id==ESP.cid))NV.camps=[{id:ESP.cid,name:ESP.nome,gm_id:ESP.gm}]};

 async function consulta(forca){
  if(ESP.fim||!ESP.tok||ESP.ocupado)return;   // uma por vez: resposta atrasada não sobrescreve a nova
  ESP.ocupado=true;try{await aplica(forca)}finally{ESP.ocupado=false}}
 async function aplica(forca){
  let r;try{const x=await NV.sb.rpc('vtt_esp_ver',{p_token:ESP.tok,p_stamp:forca?null:ESP.stamp});if(x.error)throw x.error;r=x.data}catch(e){return}   // sem rede: tenta de novo no próximo ciclo
  if(!r||!r.ok){ESP.fim=true;clearInterval(ESP.tm);document.querySelectorAll('.espjan,#espchatb').forEach(x=>x.remove());tela('Transmissão encerrada','O mestre desligou ou trocou o link de espectador.');return}
  if(r.same)return;ESP.stamp=r.stamp;camps();
  const ant=VT.mesa&&VT.mesa.ativa;
  VT.mesa=vtMesaNorm(r.mesa);VT.tokens=(r.tokens||[]).map(vtDeRow);VT.sel=null;VT.mf=null;
  if(ant&&ant!=VT.mesa.ativa)toast('🗺️ Nova cena: '+(VT.cena.nome||'Cena'));
  vtPainel(true);vtDraw()}

 function analisa(t,x,y){
  let tipo=t.owner?'Personagem':'Criatura';
  try{if(t.am&&typeof AMF!='undefined'){const a=AMF.find(z=>z.id==t.am);if(a&&a.t)tipo=a.t}}catch(_){}
  let p=document.getElementById('espana');if(!p){p=document.createElement('div');p.id='espana';document.body.appendChild(p)}
  p.innerHTML=`<b>${esc2(vtNm(t)||'???')}</b><small>${esc2(tipo)}</small>`;p.hidden=false;
  p.style.left=Math.min(Math.max(8,x+12),innerWidth-190)+'px';p.style.top=Math.min(Math.max(8,y+12),innerHeight-70)+'px';
  clearTimeout(p._t);p._t=setTimeout(()=>{p.hidden=true},4500)}

 /* ---------- calendário, missões e vínculos: SÓ LEITURA, no mesmo formato das tabelas ---------- */
 const ext={},ouvintes={};
 async function busca(qual){
  const x=await NV.sb.rpc('vtt_esp_extra',{p_token:ESP.tok,p_qual:qual,p_stamp:ext[qual]?ext[qual].stamp:null});
  if(x.error)throw falta(x.error)?new Error('o mestre precisa atualizar o banco (supabase/vtt-espectador.sql)'):x.error;
  if(!x.data||!x.data.ok)throw new Error('transmissão encerrada');
  if(x.data.same)return false;ext[qual]=x.data;return true}
 window.espExtra=async(qual,recarrega)=>{ouvintes[qual]=recarrega;
  try{await busca(qual);return{data:ext[qual].linhas,pl:ext[qual].pl,error:null}}catch(e){return{data:null,error:e}}};
 async function atualizaExtras(){for(const q in ouvintes){try{if(await busca(q))ouvintes[q]()}catch(e){}}}

 /* janelas arrastáveis pelo cabeçalho */
 function arrastaJanelas(){
  document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.espjan>header,#jkbx>header');if(!h||e.button>0||e.target.closest('button,input,select'))return;
   const p=h.parentNode,r=p.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;e.preventDefault();
   const mv=v=>{p.style.left=Math.max(0,Math.min(innerWidth-r.width,v.clientX-dx))+'px';p.style.top=Math.max(0,Math.min(innerHeight-50,v.clientY-dy))+'px';p.style.right=p.style.bottom='auto'};
   const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
   addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}

 /* ---------- chat e mini-ficha: SÓ LEITURA (nenhum botão de rolar, usar ou editar) ---------- */
 const falta=e=>/Could not find the function|does not exist/i.test(String(e&&e.message));
 const janela=(id,titulo,aoFechar)=>{let p=document.getElementById(id);if(!p){p=document.createElement('section');p.id=id;p.className='espjan';
   p.innerHTML='<header><b></b><button type="button" aria-label="Fechar">✕</button></header><div class="espcorpo"></div>';document.body.appendChild(p);
   p.querySelector('button').onclick=()=>{p.hidden=true;if(aoFechar)aoFechar()}}
  p.querySelector('header b').textContent=titulo;p.hidden=false;return p.querySelector('.espcorpo')};
 const aberta=id=>{const p=document.getElementById(id);return !!p&&!p.hidden};

 let chStamp=null;
 function msgHTML(m){
  const partes=(m.partes||[]).map(p=>p.txt?`<div><b>${esc2(p.titulo||'Texto')}</b><br>${esc2(p.corpo)}</div>`:`<div class="espr"><span>${esc2(p.titulo||'Rolagem')}</span><b>${esc2(p.total)}</b><small>${esc2([p.formula,p.detalhe].filter(Boolean).join(' · '))}</small></div>`).join('');
  return `<article><small><b>${esc2(m.autor||'?')}</b>${m.gm?' 👑':''}${m.personagem?' · '+esc2(m.personagem):''}</small>${partes||`<div>${esc2(m.texto)}</div>`}</article>`}
 async function chat(){
  if(ESP.fim||!aberta('espchat'))return;
  const c=document.querySelector('#espchat .espcorpo');
  try{const {data,error}=await NV.sb.rpc('vtt_esp_chat',{p_token:ESP.tok,p_stamp:chStamp});if(error)throw error;
   if(!data||!data.ok||data.same)return;const fim=!chStamp||c.scrollHeight-c.scrollTop-c.clientHeight<80;chStamp=data.stamp;
   c.innerHTML=data.msgs.length?data.msgs.map(msgHTML).join(''):'<p>Nenhuma mensagem ainda.</p>';if(fim)c.scrollTop=c.scrollHeight}
  catch(e){if(falta(e))c.textContent='O mestre precisa atualizar o banco (supabase/vtt-espectador.sql).'}}
 function botaoChat(){const b=document.createElement('button');b.id='espchatb';b.type='button';b.textContent='💬 Chat';document.body.appendChild(b);
  if(typeof mvArrasta=='function')mvArrasta(b,'espchatb');
  b.onclick=()=>{if(typeof MV!='undefined'&&MV.sw===b)return;if(aberta('espchat')){document.getElementById('espchat').hidden=true;return}
   const c=janela('espchat','💬 Chat da mesa');if(!chStamp)c.textContent='Carregando…';chStamp=null;chat()}}

 let mfTok=null,mfH='';
 const sg=n=>(n>=0?'+':'')+n;
 function fichaHTML(r,id){
  const f=fill(JSON.parse(JSON.stringify(r.ficha)),blank()),d=derive(f,VT.tokens.find(t=>t.id==id)),cl=(f.classes||[]).filter(c=>c.n).map(c=>c.n+' '+c.niv).join(' / ');
  const lista=(t,L)=>L&&L.length?`<details data-s="${t}"><summary>${t} (${L.length})</summary><ul>${L.map(i=>`<li>${esc2(i.n||i.nome||'?')}</li>`).join('')}</ul></details>`:'';
  return `<p><small>${esc2([f.raca,cl].filter(Boolean).join(' · '))}</small></p>
  <p>PV <b>${r.hPV?'?':esc2(f.pv.v)+' / '+d.pvMax}</b> · PM <b>${r.hPM?'?':esc2(f.pm.v)+' / '+d.pmMax}</b></p>
  <p>🛡 Defesa <b>${r.hDef?'?':d.def}</b> · 👟 <b>${vtDesl(f,d)} m</b> · ✨ CD <b>${d.cd}</b></p>
  <div class="espatr">${ATR.map(([k,n,s])=>`<span>${s}<b>${sg(d.atr[k])}</b></span>`).join('')}</div>
  ${(d.atq||[]).length?`<details data-s="Ataques" open><summary>Ataques</summary><ul>${d.atq.map(a=>`<li>${esc2(a.n||'Ataque')}: ${sg(a.bAtq)} · ${esc2(a.danoF||'—')}</li>`).join('')}</ul></details>`:''}
  <details data-s="Perícias"><summary>Perícias</summary><ul>${PER.filter(p=>d.sk[p[0]]).map(p=>`<li>${esc2(p[1])} ${sg(d.sk[p[0]].tot)}</li>`).join('')}</ul></details>
  ${lista('Poderes',f.pod)}${lista('Magias',f.mag)}${lista('Itens',f.inv)}
  <p><small>🔒 Somente leitura</small></p>`}
 /* devolve true se o token tem mini-ficha para mostrar */
 async function ficha(id){
  try{const {data,error}=await NV.sb.rpc('vtt_esp_ficha',{p_token:ESP.tok,p_tok:id});if(error)throw error;
   if(!data||!data.ok){if(mfTok==id){const p=document.getElementById('espmf');if(p)p.hidden=true}return false}
   if(mfTok!=id)return false;const h=fichaHTML(data,id);if(h==mfH&&aberta('espmf'))return true;mfH=h;
   const c=janela('espmf',data.ficha.nome||'Personagem',()=>{mfTok=null}),ab={},sc=c.scrollTop;c.querySelectorAll('details').forEach(x=>ab[x.dataset.s]=x.open);
   c.innerHTML=h;c.querySelectorAll('details').forEach(x=>{if(x.dataset.s in ab)x.open=ab[x.dataset.s]});c.scrollTop=sc;return true}
  catch(e){console.warn('Mini-ficha indisponível',e);if(falta(e))toast('O mestre precisa atualizar o banco (vtt-espectador.sql).');return false}}

 /* só arrastar/zoom; clique em token = analisar; nada mais chega ao código do mestre/jogador */
 function trava(){
  let dn=null;
  document.addEventListener('pointerdown',e=>{
   const p=document.getElementById('espana');if(p&&!e.target.closest('#espana'))p.hidden=true;
   if(e.target.id!='vtcv')return;
   if(e.button===2){e.stopImmediatePropagation();e.preventDefault();return}
   if(e.button===0&&e.pointerType!='touch'||e.button===0){let t=null;try{t=vtHit(vtPt(e))}catch(_){}
    if(t){e.stopImmediatePropagation();dn={id:t.id,x:e.clientX,y:e.clientY};
     VT.pan={x:e.clientX,y:e.clientY,px:VT.px,py:VT.py};try{e.target.setPointerCapture(e.pointerId)}catch(_){}return}}
   dn=null},true);
  document.addEventListener('pointerup',e=>{if(!dn)return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;
   const t=VT.tokens.find(z=>z.id==d.id);if(!t)return;const x=e.clientX,y=e.clientY;mfTok=t.id;mfH='';
   ficha(t.id).then(tem=>{if(tem){const p=document.getElementById('espana');if(p)p.hidden=true}else if(mfTok==t.id){mfTok=null;analisa(t,x,y)}})},true);
  document.addEventListener('pointercancel',()=>{dn=null},true);
  document.addEventListener('dblclick',e=>{if(e.target.id=='vtcv')e.stopImmediatePropagation()},true);
  document.addEventListener('contextmenu',e=>{e.preventDefault()},true);
  document.addEventListener('keydown',e=>{if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;if(e.code=='Space')return;e.stopImmediatePropagation()},true);
  document.addEventListener('keyup',e=>{if(e.code!='Space')e.stopImmediatePropagation()},true)}

 async function inicia(){
  if(typeof NV=='undefined'||!NV.sb){tela('Espectador indisponível','O servidor da mesa não está configurado neste site.');return}
  for(let i=0;i<20&&(NV.estado=='iniciando'||NV.estado=='carregando');i++)await new Promise(r=>setTimeout(r,200));
  let r;try{const x=await NV.sb.rpc('vtt_esp_ver',{p_token:TOK,p_stamp:null});if(x.error)throw x.error;r=x.data}catch(e){tela('Sem conexão','Não consegui falar com o servidor. Tentando de novo…');setTimeout(inicia,5000);return}
  if(!r||!r.ok){tela('Link inválido ou desligado','Peça ao mestre um link novo.');return}
  const aviso=document.getElementById('espmsg2');if(aviso)aviso.remove();
  Object.assign(ESP,{tok:TOK,cid:r.cid,nome:r.nome,gm:r.gm,stamp:r.stamp});VT.esp=true;camps();
  window.chCid=()=>ESP.cid;window.mesaCidDe=()=>ESP.cid;
  window.vtCarrega=()=>consulta(false);
  trava();arrastaJanelas();
  await vtAbrir();
  document.querySelectorAll('[data-vtb="scriptorium"]').forEach(b=>b.hidden=true);
  const tt=document.getElementById('vttit');if(tt){VT.tit='👁 Assistindo — '+ESP.nome;tt.textContent=VT.tit}
  VT.mesa=vtMesaNorm(r.mesa);VT.tokens=(r.tokens||[]).map(vtDeRow);vtPainel(true);vtDraw();
  try{if(typeof jbSync=='function'){JB.sel='auto';jbSync()}}catch(_){}
  botaoChat();
  let vez=0;
  ESP.tm=setInterval(()=>{if(!document.hidden){if(++vez%3==0)atualizaExtras();camps();consulta(false);chat();if(mfTok&&aberta('espmf'))ficha(mfTok)}},4000)}
 const go=()=>setTimeout(inicia,0);
 if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
