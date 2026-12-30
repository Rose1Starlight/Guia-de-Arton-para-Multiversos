/* Fichas de ameaças sob demanda (economiza memória).
   AMF nasce vazio; os arquivos js/data/*-fichas.js só são baixados e lidos quando a aba 🐉 Ameaças ou o VTT são abertos
   (ou quando algum código precisa de uma ficha). carregaAmeacas() devolve uma Promise e dispara o evento 'amf-pronto'. */
window.AMF=window.AMF||[];window.AMF_OK=false;window.AMF_TOTAL=1324;
(function(){
 const ARQ=['ameacas-fichas.js?v=ade2e6fe','bestiario-fichas.js?v=5c8adeb8','db-fichas.js?v=4c27cf48','jda-fichas.js?v=3e55a21d','deuses-fichas.js?v=73ff8d31','libertacao-fichas.js?v=38491936','guerra-fichas.js?v=13f233ad','dd-fichas.js?v=2af3e478','fulgor-fichas.js?v=f61b731d','rubi-fichas.js?v=535f4387','ranthur-fichas.js?v=f3af4466'];
 let P=null;
 function um(a){return new Promise((ok,er)=>{const s=document.createElement('script');s.src='js/data/'+a;s.onload=()=>{s.remove();ok()};s.onerror=()=>{s.remove();er(new Error(a))};document.head.appendChild(s)})}
 window.carregaAmeacas=function(){
  if(window.AMF_OK)return Promise.resolve(window.AMF);
  if(P)return P;
  P=ARQ.reduce((p,a)=>p.then(()=>um(a)),Promise.resolve()).then(()=>{
   AMF.sort((a,b)=>(a.cust?1:0)-(b.cust?1:0));   /* as ameaças criadas pelo usuário ficam por último */
   window.AMF_OK=true;window.AMF_TOTAL=AMF.length;
   try{AMXB=null}catch(e){}
   document.dispatchEvent(new Event('amf-pronto'));
   return AMF}).catch(e=>{P=null;console.warn('[ameaças] falha ao carregar',e);if(typeof toast=='function')toast('Não consegui carregar as fichas de ameaças. Verifique a conexão.');throw e});
  return P};
 document.addEventListener('amf-pronto',()=>{
  try{if(document.body&&document.body.dataset.view=='ameacas'&&typeof amxRender=='function')amxRender()}catch(e){}
  try{if(typeof VT!='undefined'&&VT.open){if(typeof vtPainel=='function')vtPainel();if(typeof vtDraw=='function')vtDraw();if(typeof window.vtAmRedesenha=='function')window.vtAmRedesenha()}}catch(e){}
  try{if(typeof inRender=='function'&&document.body.dataset.view=='inicio')inRender()}catch(e){}});
})();
