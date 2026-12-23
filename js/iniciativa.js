/* =====================================================================
   🎲 INICIATIVA = d20 + Iniciativa da ficha (js/iniciativa.js)
   Corrige/estende a rolagem do VTT (vtIniRola, js/vtt.js):
   • O modificador vem de derive(ficha).sk.inic.tot (atributo + treino + bônus + condições + efeitos), como na aba Perícias.
   • Se o mestre não enxerga a ficha (personagem de outro jogador na campanha) ou o token não tem ficha vinculada,
     usa o modificador GUARDADO NO TOKEN (t.imod), que o aparelho do dono atualiza sozinho a cada poucos segundos.
     Token de ameaça usa a Iniciativa da ficha do livro (também em t.imod).
   • Se não houver modificador nenhum, rola d20 + 0 e AVISA quais tokens ficaram sem (para você lançar na mão).
   • Jogador pode rolar a iniciativa do PRÓPRIO token (🎲 ao lado do campo na lista de iniciativa); o mestre também,
     de qualquer token. A rolagem sai no chat como “d20 + mod”, igual à do botão 🎲 geral.
   ===================================================================== */
(function(){
 'use strict';
 if(typeof VT=='undefined'||typeof vtIniRola!='function'||typeof derive!='function')return;
 const num=v=>{v=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(v)?v:0};
 function modDe(t){
  let f=null;try{f=vtFicha(t)}catch(e){}
  if(f){try{const dd=derive(f);
   const m=dd.sk.inic.tot+(window.VX&&VX.condMod?VX.condMod(t,'per','inic',dd).v:0)+(window.VX&&VX.efxMod?VX.efxMod(t,f,'per','inic',dd).v:0);
   return{m,fonte:'ficha'}}catch(e){}}
  if(t.imod!=null&&t.imod!=='')return{m:num(t.imod),fonte:'token'};
  return{m:0,fonte:null}}
 function rolaTokens(ids,quieto){
  const I=vtIni(),res=[],sem=[];
  ids.forEach(id=>{const t=VT.tokens.find(x=>x.id==id);if(!t)return;const r=modDe(t);if(!r.fonte)sem.push(vtNm(t));
   const d=dR(20);t.ini=d+r.m;res.push({t,d,m:r.m});vtSalvaT(t,true)});
  vtIniPub(res);return{res,sem,I}}
 /* botão geral 🎲 (e menu): todos da lista */
 window.vtIniRola=function(){
  const I=vtIni(),{sem}=rolaTokens(I.l);vtIniOrdena();I.t=I.l[0]||null;I.r=1;vtIniSalva();
  toast('Iniciativas roladas (d20 + Iniciativa da ficha), ordenadas e enviadas ao chat'+(sem.length?'. ⚠️ Sem modificador conhecido (usei +0): '+sem.join(', ')+' — ajuste o valor na lista.':''))};
 /* rolar só um token */
 window.vtIniRolaUm=function(id){
  const t=VT.tokens.find(x=>x.id==id);if(!t||!vtPode(t))return;
  const {sem}=rolaTokens([id]);const I=vtIni();if(!I.l.includes(id)&&vtGmI())vtIniAdd([id]);
  if(vtGmI())vtIniOrdena();else vtIniSalva();try{vtPainel()}catch(e){}
  toast(sem.length?'Sem modificador conhecido para '+sem[0]+' (usei +0). Ajuste o valor na lista.':'Iniciativa rolada.')};

 /* mantém t.imod em dia no aparelho de quem enxerga a ficha (dono ou mestre) */
 setInterval(()=>{try{
  if(!VT.open||!VT.tokens)return;
  VT.tokens.forEach(t=>{if(!t.char||t.am||!vtPode(t))return;let f=null;try{f=vtFicha(t)}catch(e){}if(!f)return;
   const r=modDe(t);if(r.fonte=='ficha'&&t.imod!==r.m){t.imod=r.m;vtSalvaT(t)}})}catch(e){}},4000);

 /* 🎲 em cada cartão da lista de iniciativa */
 function botoes(){const b=document.getElementById('vtini');if(!b)return;
  b.querySelectorAll('.vtic').forEach(c=>{const inp=c.querySelector('input.vtini');if(!inp||inp.disabled||c.querySelector('.vtini-r'))return;
   const x=document.createElement('button');x.type='button';x.className='vtini-r';x.textContent='🎲';x.title='Rolar a iniciativa deste token (d20 + Iniciativa da ficha)';
   x.style.cssText='padding:0 5px;margin-left:3px;font-size:13px;line-height:1.4;cursor:pointer';
   x.addEventListener('click',e=>{e.stopPropagation();vtIniRolaUm(inp.dataset.vtini)});inp.after(x)})}
 let ag=0;new MutationObserver(()=>{if(ag)return;ag=setTimeout(()=>{ag=0;botoes()},120)}).observe(document.body,{childList:true,subtree:true});
})();
