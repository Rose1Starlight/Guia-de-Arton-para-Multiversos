/* ✴️ Área e invocações no VTT. Usa o token selecionado como centro da área.
   Marca os tokens atingidos na seleção múltipla: o 💀 do chat aplica o dano em todos. */
(function(){
 'use strict';
 const nome=t=>t.nome||'token',centro=t=>({x:t.x+(t.tam||1)/2,y:t.y+(t.tam||1)/2});
 function naArea(c,metros){return vtToks().filter(t=>t!==c&&(VT.gm||!t.oculto)&&vtDist(centro(c),centro(t),VT.cena.diag)*VT.cena.m<=metros+1e-6)}
 function marca(L){VX.ms.clear();L.forEach(t=>VX.ms.add(t.id));vtDraw()}
 function area(){
  const c=VT.tokens.find(t=>t.id===VT.sel);if(!c)return toast('Selecione o token no centro da área.');
  const r=parseFloat(prompt('Raio da área em metros:','6'));if(!(r>0))return;
  const L=naArea(c,r);if(!L.length)return toast('Ninguém na área.');
  const cd=parseInt(prompt(`Na área: ${L.map(nome).join(', ')}.\nCD do teste de resistência (vazio = sem teste):`,''));
  if(!(cd>0)){marca(L);return toast('Tokens marcados. Use o 💀 na rolagem de dano.')}
  const falhou=[],passou=[];
  for(const t of L){
   const b=prompt(`Bônus de resistência de ${nome(t)}:`,'0');if(b===null)return;
   const d=1+Math.floor(Math.random()*20),tot=d+(parseInt(b)||0);(tot>=cd?passou:falhou).push(t);
  }
  VX.chat(`✴️ CD ${cd} · falharam: ${falhou.map(nome).join(', ')||'ninguém'} · passaram: ${passou.map(nome).join(', ')||'ninguém'}`);
  if(falhou.length&&passou.length&&!confirm('OK marca quem FALHOU (dano cheio).\nCancelar marca quem PASSOU (use ½ Metade ou ignore).'))marca(passou);
  else marca(falhou.length?falhou:passou);
 }
 function invoca(){
  const n=(prompt('Nome da criatura invocada:','Invocação')||'').trim();if(!n)return;
  const pv=parseInt(prompt('PV:','10'))||0,q=Math.min(10,parseInt(prompt('Quantas?','1'))||1),c=VT.tokens.find(t=>t.id===VT.sel);
  for(let i=0;i<q;i++)vtNovo({nome:q>1?n+' '+(i+1):n,pv,pvm:pv,...(c?{x:c.x+i+1,y:c.y}:{})});
 }
 window.apArea=area;window.apInvoca=invoca;
})();
