/* =====================================================================
   🔢 FICHA POR CÓDIGO (estilo Pathbuilder)
   • "Gerar código": envia uma cópia da ficha ao Supabase e mostra um código de 6 letras/números válido por 15 min.
     Passou o tempo, um código NOVO é gerado automaticamente (com a ficha como está nesse momento).
   • "Importar por código": a outra pessoa digita o código e recebe uma cópia da ficha (não precisa ter conta).
   Backend: supabase/ficha-codigo.sql (rodar uma vez). Gerar exige login; resgatar não.
   ===================================================================== */
(function(){
 const VALE=15*60e3;let ov=null,tick=0,gen=null;
 const sb=()=>typeof NV!='undefined'&&NV.sb?NV.sb:null;
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function fecha(){clearInterval(tick);tick=0;gen=null;if(ov){ov.remove();ov=null}}
 function abre(html){fecha();ov=document.createElement('div');ov.className='fcov';ov.innerHTML='<div class="fcbox" role="dialog" aria-modal="true">'+html+'</div>';
  ov.addEventListener('pointerdown',e=>{if(e.target===ov)fecha()});document.body.appendChild(ov);return ov.firstChild}
 const erroMsg=e=>{const m=String((e&&e.message)||e||'');
  if(/login_necessario/.test(m))return 'Entre na sua conta (aba Campanhas) para gerar um código.';
  if(/ficha_grande/.test(m))return 'Ficha grande demais para enviar.';
  if(/muitos_codigos/.test(m))return 'Você já tem muitos códigos ativos. Espere alguns expirarem.';
  if(/Could not find the function|does not exist/i.test(m))return 'Falta rodar supabase/ficha-codigo.sql no Supabase.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Sem conexão com o servidor.';
  return 'Erro: '+m};

 /* ---------- gerar ---------- */
 function fichaPronta(f){const c=JSON.parse(JSON.stringify(f));delete c.vinc;
  if(JSON.stringify(c).length>2.2e6){delete c.imgv}   /* retrato enorme: vai sem ele */
  return c}
 async function gerar(f,box){
  const q=s=>box.querySelector(s);const meu=gen={};
  try{
   const {data,error}=await sb().rpc('ficha_codigo_gerar',{p_data:fichaPronta(f)});if(error)throw error;
   if(gen!==meu)return;const r=Array.isArray(data)?data[0]:data;
   const fim=Date.now()+VALE;q('.fccod').textContent=r.codigo;q('.fccod').classList.remove('x');q('.fcerr').textContent='';q('[data-fcc]').disabled=false;
   clearInterval(tick);
   tick=setInterval(()=>{const s=Math.max(0,Math.round((fim-Date.now())/1e3));
    q('.fctm').textContent='Válido por '+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
    if(!s){clearInterval(tick);q('.fccod').classList.add('x');q('.fctm').textContent='Expirou — gerando outro…';gerar(FX.fichas.find(x=>x.id==f.id)||f,box)}},500)}
  catch(e){if(gen!==meu)return;clearInterval(tick);q('.fccod').textContent='······';q('.fccod').classList.add('x');q('.fctm').textContent='';q('.fcerr').textContent=erroMsg(e)}}
 function abreGerar(){
  const f=typeof cur=='function'?cur():null;if(!f){toast('Selecione uma ficha primeiro.');return}
  if(!sb()){toast('Os códigos precisam do Supabase configurado (js/config-nuvem.js).');return}
  const box=abre(`<h3>🔢 Código da ficha</h3><div class="mut">${esc2(f.nome||'Ficha')}</div><div class="fccod x">······</div><div class="fctm">Gerando…</div><div class="fcerr"></div>
   <small class="mut">Quem digitar o código em <b>Importar por código</b> recebe uma cópia da ficha. Vale 15 minutos; depois é trocado por um novo.</small>
   <div class="fcrow"><button type="button" class="pri" data-fcc disabled>⧉ Copiar</button><button type="button" data-fcx>Fechar</button></div>`);
  box.querySelector('[data-fcx]').onclick=fecha;
  box.querySelector('[data-fcc]').onclick=()=>{const t=box.querySelector('.fccod').textContent;try{navigator.clipboard.writeText(t).then(()=>toast('Código copiado'),()=>toast(t))}catch(_){toast(t)}};
  gerar(f,box)}

 /* ---------- importar ---------- */
 const limpa=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 function abreImportar(){
  if(!sb()){toast('Importar por código precisa do Supabase configurado (js/config-nuvem.js).');return}
  const box=abre(`<h3>🔢 Importar por código</h3><input class="fcin" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="ABC123" aria-label="Código da ficha"><div class="fcerr"></div>
   <div class="fcrow"><button type="button" class="pri" data-fci>⇪ Importar</button><button type="button" data-fcx>Cancelar</button></div>`);
  const inp=box.querySelector('.fcin'),err=box.querySelector('.fcerr'),bt=box.querySelector('[data-fci]');
  inp.oninput=()=>{inp.value=limpa(inp.value);err.textContent=''};
  const vai=async()=>{const c=limpa(inp.value);if(c.length<6){err.textContent='O código tem 6 letras/números.';return}
   bt.disabled=true;err.textContent='';
   try{const {data,error}=await sb().rpc('ficha_codigo_resgatar',{p_codigo:c});if(error)throw error;
    if(!data||typeof data!='object'||!data.attr){err.textContent='Código inválido ou expirado.';bt.disabled=false;return}
    const x=data;x.pasta='';delete x.vinc;x.id=uid();fill(x,blank());FX.fichas.push(x);FX.ativa=x.id;save();if(typeof renderFichas=='function')renderFichas();
    fecha();toast('Ficha importada: '+(x.nome||'sem nome'))}
   catch(e){err.textContent=erroMsg(e);bt.disabled=false}};
  bt.onclick=vai;inp.onkeydown=e=>{if(e.key=='Enter')vai()};box.querySelector('[data-fcx]').onclick=fecha;setTimeout(()=>inp.focus(),30)}

 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fc]');if(!b)return;e.preventDefault();
  if(b.dataset.fc=='gerar')abreGerar();else abreImportar()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&ov)fecha()});
})();
