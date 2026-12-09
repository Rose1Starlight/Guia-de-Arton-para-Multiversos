/* =====================================================================
   ECONOMIA DE MEMÓRIA — js/economia.js  (carregar depois de vtt.js/jukebox.js e antes de init.js)

   Onde a memória realmente ia: não é o JavaScript (~3–5 MB de heap), é o DOM.
   Mercado rolado até o fim = ~16 mil elementos; Compêndio de poderes = ~40 mil; e as
   listas ficavam montadas mesmo escondidas. Aqui:

   · ao TROCAR DE ABA, a lista da aba que saiu é descartada (ao voltar ela é redesenhada
     do mesmo jeito, a partir do estado salvo: busca, filtros, ordem…);
   · cache de imagens do VTT é limitado e esvaziado quando a mesa fecha;
   · depois de 45 s com a aba do navegador em segundo plano, caches reconstruíveis são soltos;
   · botão 🍃 Eco: modo econômico (sem fundos animados/animações/desfoques) + liberação;
   · aparelhos com ≤ 2 GB de RAM (Chromium informa) já começam em modo econômico.

   Console:  ArtonEco.status()   ArtonEco.liberar()   ArtonEco.eco(true|false)
   Nada aqui altera dados salvos (fichas, campanhas, carrinho).
   ===================================================================== */
(()=>{
 const LS='arton_eco',root=document.documentElement;
 const lerLS=()=>{try{return localStorage.getItem(LS)}catch(e){return null}};
 const gravaLS=v=>{try{localStorage.setItem(LS,v)}catch(e){}};
 const el=id=>document.getElementById(id);
 const VT_MAX=50,VT_FICA=30;           // imagens em cache no VTT: acima de 50, mantém as 30 mais recentes
 let tHide=null;

 /* esvazia o contêiner pesado de uma aba que não está visível */
 function soltaAba(v){
  if(v==='mercado'){const l=el('lista');if(l&&l.firstChild)l.replaceChildren();try{lim=60}catch(e){}}
  else if(v==='compendio'){
   const a=el('clista'),b=el('cmais');if(a&&a.firstChild)a.replaceChildren();if(b&&b.firstChild)b.replaceChildren();
   try{CP.lim=60;CPRES=[]}catch(e){}}
 }

 /* cache de imagens do VTT */
 function podaVtt(){
  try{
   if(typeof VT==='undefined'||!VT.img)return;
   const k=Object.keys(VT.img);
   if(!VT.open){if(k.length)VT.img={};return}
   if(k.length>VT_MAX)k.slice(0,k.length-VT_FICA).forEach(u=>{delete VT.img[u]});   // recarregam sob demanda
  }catch(e){}
 }

 /* liberação geral. profundo=true também solta índices do compêndio (reconstruídos sob demanda) */
 function liberar(profundo){
  const antes=document.getElementsByTagName('*').length;
  const v=typeof view!=='undefined'?view:'';
  ['mercado','compendio'].forEach(a=>{if(a!==v)soltaAba(a)});
  podaVtt();
  if(profundo){try{for(const k in CPI)delete CPI[k];POD_CONTA=null}catch(e){}}
  const depois=document.getElementsByTagName('*').length;
  return {elementosAntes:antes,elementosDepois:depois,liberados:antes-depois};
 }

 function status(){
  const n=id=>el(id)?el(id).getElementsByTagName('*').length:0;
  let img=0;try{img=Object.keys(VT.img||{}).length}catch(e){}
  return {eco:root.dataset.eco==='on',aba:typeof view!=='undefined'?view:'?',
   elementosTotal:document.getElementsByTagName('*').length,
   mercado:n('lista'),compendio:n('clista'),imagensVTT:img,
   deviceMemoryGB:navigator.deviceMemory||'n/d'};
 }

 /* ---- modo econômico ---- */
 let btn=null;
 function pinta(){if(!btn)return;const on=root.dataset.eco==='on';btn.setAttribute('aria-pressed',on);btn.textContent=on?'🍃 Eco: ligado':'🍃 Eco'}
 function eco(on,sel){
  if(on)root.dataset.eco='on';else delete root.dataset.eco;
  if(sel!==false)gravaLS(on?'on':'off');
  pinta();
  if(on)liberar(true);
 }

 /* ---- ganchos automáticos ---- */
 // 1) ao trocar de aba, solta a que saiu
 if(typeof window.go==='function'){
  const goOrig=window.go;
  window.go=function(v){
   const ant=typeof view!=='undefined'?view:null;
   if(ant&&ant!==v)soltaAba(ant);
   return goOrig.apply(this,arguments);
  };
 }
 // 2) ao fechar a mesa tática, solta as imagens
 if(typeof window.vtFechar==='function'){
  const fOrig=window.vtFechar;
  window.vtFechar=function(){const r=fOrig.apply(this,arguments);setTimeout(podaVtt,0);return r};
 }
 // 3) aba do navegador em segundo plano por 45 s → soltura profunda
 document.addEventListener('visibilitychange',()=>{
  clearTimeout(tHide);
  if(document.hidden)tHide=setTimeout(()=>liberar(true),45000);
 });
 // 4) faxina leve periódica (só com a página visível)
 setInterval(()=>{if(!document.hidden)podaVtt()},30000);

 /* ---- botão + estado inicial ---- */
 function monta(){
  const caixa=document.querySelector('.hbtn');
  if(caixa&&!el('eco')){
   btn=document.createElement('button');btn.id='eco';btn.type='button';
   btn.title='Modo econômico: libera memória e desliga fundos animados, animações e desfoques';btn.setAttribute('aria-label','Modo econômico');
   caixa.insertBefore(btn,el('temas')||null);
   btn.addEventListener('click',()=>{
    const on=root.dataset.eco!=='on';eco(on);
    if(typeof toast==='function')toast(on?'🍃 Modo econômico ligado — menos memória e menos animação.':'Modo econômico desligado.');
   });
  }
  const salvo=lerLS();
  if(salvo==='on')eco(true,false);
  else if(salvo===null&&navigator.deviceMemory&&navigator.deviceMemory<=2){
   eco(true);
   if(typeof toast==='function')toast('🍃 Modo econômico ligado automaticamente (aparelho com pouca memória). Desligue no botão 🍃 Eco.');
  }
  pinta();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta);else monta();

 window.ArtonEco={liberar,status,eco};
})();
