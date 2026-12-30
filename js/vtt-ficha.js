/* =====================================================================
   FICHA COMPLETA NO VTT — janela flutuante (arrastar, redimensionar, minimizar, maximizar, fechar).
   Move a própria tela de fichas (#v-fichas) para dentro da janela, então tudo que edita a ficha
   continua funcionando. Ao fechar, a tela volta para o lugar.
   ===================================================================== */
const VTFW=(()=>{
 let w=null,marca=null,antes=null,tm=0;
 const goOrig=go,fecharOrig=vtFechar;
 function montar(){
  w=document.createElement('section');w.id='vtfw';w.setAttribute('aria-label','Ficha completa');
  w.innerHTML='<header><b></b><button type="button" data-fw="min" title="Minimizar">▁</button><button type="button" data-fw="max" title="Maximizar">▢</button><button type="button" data-fw="x" title="Fechar">✕</button></header><div class="vtfwb"></div>';
  document.body.appendChild(w);
  w.querySelector('header').addEventListener('click',e=>{const a=e.target.dataset.fw;
   if(a=='x')fechar();else if(a=='min'){w.classList.remove('max');w.classList.toggle('min')}else if(a=='max'){w.classList.remove('min');w.classList.toggle('max')}});
  const h=w.querySelector('header');
  h.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||w.classList.contains('max'))return;
   const r=w.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;h.setPointerCapture(e.pointerId);
   h.onpointermove=ev=>{w.style.left=Math.max(0,Math.min(innerWidth-80,ev.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-40,ev.clientY-dy))+'px'};
   h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null}})}
 function titulo(){const f=cur();if(w&&f)w.querySelector('header b').textContent='📜 '+(f.nome||'Ficha')}
 function abrir(id){
  if(!FX.fichas.some(f=>f.id==id))return toast('Esta ficha não está disponível para abrir aqui');
  if(!w){montar();const s=$('v-fichas');antes={view,ativa:FX.ativa,hidden:s.hidden};marca=document.createComment('v-fichas');s.before(marca);w.querySelector('.vtfwb').appendChild(s);s.hidden=false;
   /* mantém a ficha em dia com o que muda na mesa (dano, PM…) sem tirar o foco de quem está digitando */
   tm=setInterval(()=>{const f=cur();if(!f||w.contains(document.activeElement))return;titulo();recAtualiza(f)},1500)}
  w.classList.remove('min');FX.ativa=id;view='fichas';renderFichas();titulo()}
 function fechar(){if(!w)return;clearInterval(tm);const s=$('v-fichas');marca.replaceWith(s);s.hidden=antes.hidden;view=antes.view;
  if(FX.fichas.some(f=>f.id==antes.ativa))FX.ativa=antes.ativa;w.remove();w=null;save();if(view=='fichas')renderFichas()}
 /* sair da mesa fecha a janela; um botão da ficha que leva a outra tela (mercado, campanha…) sai da mesa também */
 vtFechar=function(){fechar();return fecharOrig.apply(this,arguments)};
 go=function(v){if(w){if(v=='fichas')return renderFichas();fechar();if(VT.open)vtFechar()}return goOrig.apply(this,arguments)};
 return {abrir,fechar}
})();
