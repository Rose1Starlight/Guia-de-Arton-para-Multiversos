/* =====================================================================
   💞 VÍNCULOS NO VTT — carregador leve (js/vtt-vinculos.js).
   Só põe o botão na barra esquerda do VTT. O módulo de verdade (js/vinculos-app.js + css/vinculos.css)
   só é baixado na 1ª vez que alguém clica no botão — quem não usa não paga nada.
   Carregar depois de vtt.js e vtt-barras.js.
   ===================================================================== */
(function(){
 if(typeof VT=='undefined'||typeof vtLayout!='function')return;
 let p=null;
 const carrega=()=>window.VNQ?Promise.resolve():p||(p=new Promise((ok,no)=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href='css/vinculos.css?v=13';document.head.appendChild(l);
  const s=document.createElement('script');s.src='js/vinculos-app.js?v=17';s.onload=ok;s.onerror=()=>{p=null;l.remove();no(new Error('rede'))};document.head.appendChild(s)}));
 const lay=vtLayout;
 vtLayout=function(){const r=lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vnqb')){const b=document.createElement('button');b.id='vnqb';b.type='button';b.title='Vínculos: relações do personagem com NPCs e organizações (rank, progresso, mapa)';
   b.innerHTML='<span class="vti">💞</span><span class="vtl"> Vínculos</span>';
   b.onclick=()=>carrega().then(()=>window.VNQ.alterna()).catch(()=>toast('Não consegui carregar os Vínculos (sem internet?).'));
   l.insertBefore(b,$('vtpb')&&$('vtpb').parentNode==l?$('vtpb'):null)}
  return r};
 const fe=vtFechar;vtFechar=function(){if(window.VNQ)window.VNQ.fecha();return fe.apply(this,arguments)};
})();
