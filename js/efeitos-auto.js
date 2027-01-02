/* =====================================================================
   ⚙️ EFEITOS AUTOMÁTICOS NOS PODERES (js/efeitos-auto.js + js/data/efeitos-auto.js)
   Em fichas com  aj.efauto = true  (Ficha → Ajustes → “Efeitos automáticos nos poderes”), todo poder cujo nome está em
   EFAUTO ganha, na aba ⚙️ Automação, os efeitos numéricos gerados por tools/gerar-efeitos.mjs (marcados gen:1, origem
   “Automático”). Você pode apagá-los ou editá-los: se o poder já tem a lista au (mesmo vazia), nada é reposto.
   Desmarcar a opção remove só os efeitos gen:1 que ainda não foram editados.
   Fichas antigas ficam desligadas (aj.efauto indefinido) para não somar em dobro bônus que você já lançou à mão.
   ===================================================================== */
(function(){
 'use strict';
 const d0=window.derive;if(typeof d0!='function'||!window.EFAUTO)return;
 const mapa=window.EFAUTO;
 function sync(f){
  if(!f||!Array.isArray(f.pod))return;const lig=!!(f.aj&&f.aj.efauto===true);
  for(const p of f.pod){
   if(lig){
    if(/^Entoma \(/.test(p.s||'')){if(p.au&&p.au.length&&p.au.every(e=>e.gen))delete p.au}/* mesmo nome de poder com outro texto: ver fichas/mitos-racas.js */
    else if(p.au===undefined&&!p.auOff){const e=String(p.f||'').startsWith('Mitos de Arton (Antigo)')?p.efx:mapa[p.n];/* o Antigo usa os próprios efeitos */if(e){p.au=e.map(x=>({alvo:x.alvo,v:x.v,org:'Automático (revise)',gen:1}))}}}
   else if(p.au&&p.au.length&&p.au.every(e=>e.gen)){delete p.au}}}
 window.derive=function(f){try{sync(f)}catch(e){}return d0.apply(this,arguments)};
})();
