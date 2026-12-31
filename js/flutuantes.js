/* Posição dos botões flutuantes, para não cobrirem o chat nem as barras da mesa:
   ⚙️ e 🧭 ficam logo acima do botão 💬 Mesa (e atrás da janela do chat);
   Nova cena / Novo dia / Descanso ficam acima das barras de baixo do VTT. */
(()=>{
 const caixa=id=>{const e=document.getElementById(id);if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return r.width&&r.height?r:null};
 function arruma(){
  const c=caixa('chatbtn');
  ['apbtn','apgbtn'].forEach((id,i)=>{const b=document.getElementById(id);if(!b)return;
   let x=12+i*52,y=innerHeight-56;                                  /* sem botão do chat: canto de baixo */
   if(c){x=Math.max(8,Math.min(c.left+i*52,innerWidth-104+i*52));y=c.top>60?c.top-52:c.bottom+8}
   Object.assign(b.style,{left:x+'px',top:y+'px',bottom:'auto',zIndex:'7'})});
  const p=document.getElementById('vtpassa');if(!p||p.hidden)return;
  let topo=innerHeight;const pr=p.getBoundingClientRect();
  ['vtband','vxtb','vtfd-hot','jkmini','jkreo'].forEach(id=>{const r=caixa(id);if(!r||r.top<=innerHeight*.5)return;
   /* a janelinha “fechada” do Jukebox só é jogada para fora da tela: não conta. O player e o botão só contam se estiverem embaixo, no caminho da barra */
   if(r.right<=pr.left||r.left>=pr.right)return;
   if(id.startsWith('jk')&&r.bottom<innerHeight-160)return;
   topo=Math.min(topo,r.top)});
  p.style.bottom=(topo<innerHeight?innerHeight-topo+8:12)+'px'}
 setInterval(arruma,400);addEventListener('resize',arruma);
})();
