/* Sorte do mestre (discreta): clique 6 vezes seguidas no canto superior direito da tela.
   Aparece um pontinho preto fixo no canto e todas as rolagens do site passam a sortear 2 dados e ficar com o MAIOR
   (vantagem escondida). Mais 6 cliques no mesmo canto desligam. Fica salvo neste navegador.
   Todas as rolagens do site chamam dR(lados) em vez de Math.random() direto. */
(function(){
'use strict';
const K='arton_sx';
const lê=()=>{try{return localStorage.getItem(K)=='1'}catch(e){return false}};
let on=lê();
window.dR=function(n){n=Math.max(1,Math.floor(n)||1);const a=1+Math.floor(Math.random()*n);return on?Math.max(a,1+Math.floor(Math.random()*n)):a};
let dot=null;
function ponto(){
 if(on&&!dot){dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
  dot.style.cssText='position:fixed;top:3px;right:3px;width:4px;height:4px;border-radius:50%;background:#000;pointer-events:none;z-index:2147483600;margin:0;padding:0';
  (document.body||document.documentElement).appendChild(dot)}
 else if(!on&&dot){dot.remove();dot=null}}
let seq=0,ult=0;
document.addEventListener('pointerdown',e=>{
 const canto=e.clientX>=innerWidth-44&&e.clientY<=44,agora=Date.now();
 if(!canto){seq=0;return}                       /* "seguidas": qualquer clique fora do canto zera */
 if(agora-ult>2500)seq=0;ult=agora;seq++;
 if(seq>=6){seq=0;on=!on;try{localStorage.setItem(K,on?'1':'0')}catch(x){}ponto()}
},true);
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',ponto);else ponto();
})();
