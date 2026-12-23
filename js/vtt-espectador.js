/* =====================================================================
   👁 ESPECTADORES DA MESA — link  …/?assistir=TOKEN   (backend: supabase/vtt-espectador.sql)
   MESTRE: Mesa ▸ 👁 Link de espectador… → liga/desliga, copia o link, gera um novo (o antigo morre na hora).
   ESPECTADOR (sem conta): abre o link e vê a mesa tática só para assistir:
     · vê o mapa e os tokens visíveis; arrasta o mapa e dá zoom;  · ouve a jukebox e ajusta o PRÓPRIO volume;
     · clica numa criatura para "analisar": só NOME e TIPO.   · não move nada, não rola, não abre ficha, não vê tokens ocultos.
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
     <small class="mut">Espectadores veem o mapa e tokens visíveis, ouvem a jukebox e analisam criaturas (só nome e tipo). Não interagem com a mesa.</small>`;
    const inp=corpo.querySelector('input');inp.onfocus=()=>inp.select()}}
  corpo.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
   if(a=='copiar'){const t=corpo.querySelector('input').value;try{await navigator.clipboard.writeText(t);toast('Link copiado')}catch(_){corpo.querySelector('input').select()}return}
   if(a=='novo'&&!confirm('Gerar um novo link? O link atual para de funcionar e os espectadores serão desconectados.'))return;
   acao(a)});
  acao('ver')};

 if(!TOK)return;

 /* ---------------- ESPECTADOR ---------------- */
 const ESP={cid:null,stamp:null,fim:false,tm:0};window.ESP=ESP;
 const tela=(txt,sub)=>{let d=document.getElementById('espmsg2');if(!d){d=document.createElement('div');d.id='espmsg2';document.body.appendChild(d)}
  d.innerHTML=`<div><h2>👁 ${esc2(txt)}</h2>${sub?`<p>${esc2(sub)}</p>`:''}</div>`};
 const camps=()=>{if(ESP.cid&&typeof NV!='undefined'&&!(NV.camps||[]).some(c=>c.id==ESP.cid))NV.camps=[{id:ESP.cid,name:ESP.nome,gm_id:ESP.gm}]};

 async function consulta(forca){
  if(ESP.fim||!ESP.tok)return;
  let r;try{const x=await NV.sb.rpc('vtt_esp_ver',{p_token:ESP.tok,p_stamp:forca?null:ESP.stamp});if(x.error)throw x.error;r=x.data}catch(e){return}   // sem rede: tenta de novo no próximo ciclo
  if(!r||!r.ok){ESP.fim=true;clearInterval(ESP.tm);tela('Transmissão encerrada','O mestre desligou ou trocou o link de espectador.');return}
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

 /* só arrastar/zoom; clique em token = analisar; nada mais chega ao código do mestre/jogador */
 function trava(){
  let dn=null;
  document.addEventListener('pointerdown',e=>{
   const p=document.getElementById('espana');if(p&&!e.target.closest('#espana'))p.hidden=true;
   if(e.target.id!='vtcv')return;
   if(e.button===2){e.stopImmediatePropagation();e.preventDefault();return}
   if(e.button===0&&e.pointerType!='touch'||e.button===0){let t=null;try{t=vtHit(vtPt(e))}catch(_){}
    if(t){e.stopImmediatePropagation();dn={id:t.id,x:e.clientX,y:e.clientY};return}}
   dn=null},true);
  document.addEventListener('pointerup',e=>{if(!dn)return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;
   const t=VT.tokens.find(z=>z.id==d.id);if(t)analisa(t,e.clientX,e.clientY)},true);
  document.addEventListener('dblclick',e=>{if(e.target.id=='vtcv')e.stopImmediatePropagation()},true);
  document.addEventListener('contextmenu',e=>{e.preventDefault()},true);
  document.addEventListener('keydown',e=>{if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;if(e.code=='Space')return;e.stopImmediatePropagation()},true);
  document.addEventListener('keyup',e=>{if(e.code!='Space')e.stopImmediatePropagation()},true)}

 async function inicia(){
  if(typeof NV=='undefined'||!NV.sb){tela('Espectador indisponível','O servidor da mesa não está configurado neste site.');return}
  for(let i=0;i<20&&(NV.estado=='iniciando'||NV.estado=='carregando');i++)await new Promise(r=>setTimeout(r,200));
  let r;try{const x=await NV.sb.rpc('vtt_esp_ver',{p_token:TOK,p_stamp:null});if(x.error)throw x.error;r=x.data}catch(e){tela('Sem conexão','Não consegui falar com o servidor. Recarregue a página.');return}
  if(!r||!r.ok){tela('Link inválido ou desligado','Peça ao mestre um link novo.');return}
  Object.assign(ESP,{tok:TOK,cid:r.cid,nome:r.nome,gm:r.gm,stamp:r.stamp});VT.esp=true;camps();
  window.chCid=()=>ESP.cid;window.mesaCidDe=()=>ESP.cid;
  window.vtCarrega=()=>consulta(false);
  trava();
  await vtAbrir();
  document.querySelectorAll('[data-vtb="scriptorium"]').forEach(b=>b.hidden=true);
  const tt=document.getElementById('vttit');if(tt){VT.tit='👁 Assistindo — '+ESP.nome;tt.textContent=VT.tit}
  VT.mesa=vtMesaNorm(r.mesa);VT.tokens=(r.tokens||[]).map(vtDeRow);vtPainel(true);vtDraw();
  try{if(typeof jbSync=='function'){JB.sel='auto';jbSync()}}catch(_){}
  ESP.tm=setInterval(()=>{if(!document.hidden){camps();consulta(false)}},4000)}
 const go=()=>setTimeout(inicia,0);
 if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
