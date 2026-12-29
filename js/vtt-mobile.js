/* 📱 VTT no celular — zoom e arraste do mapa com DOIS DEDOS (pinça).
   Antes só dava para dar zoom com os botões − ⌖ ＋ (o mouse usa a rodinha). Aqui, ao encostar o segundo dedo no mapa:
   · qualquer arraste em andamento (token, vista, régua, alça) é cancelado — o token volta para onde estava;
   · a distância entre os dedos muda o zoom e o ponto médio move a vista (o ponto sob os dedos fica sob os dedos);
   · enquanto houver um dedo restante depois da pinça, nada é arrastado por engano.
   Nada é enviado ao Supabase: zoom/vista são só locais. Mouse e caneta não são afetados. */
(function(){
 const pts=new Map();let pz=null,mudo=false;
 const cvEl=()=>document.getElementById('vtcv');
 const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function cancela(){
  try{
   if(VT.drag){const d=VT.drag;if(d.t&&d.o){d.t.x=d.o.x;d.t.y=d.o.y}VT.drag=null}
   VT.pan=null;VT.rsz=null;VT.cdrag=null;VT.claco=null;
   if(VT.med){VT.med=null;if(typeof vtEnvia=='function')vtEnvia(true)}
  }catch(e){}
 }
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType=='mouse'||e.target!==cvEl())return;
  if(e.isPrimary){pts.clear();pz=null;mudo=false}   // primeiro dedo: descarta toques antigos que nunca foram soltos
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size>=2){
   e.stopImmediatePropagation();e.preventDefault();mudo=true;
   cancela();
   const v=[...pts.values()],a=v[0],b=v[1],r=cvEl().getBoundingClientRect(),S=vtS();
   const mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top;
   pz={d0:Math.max(10,dst(a,b)),z0:VT.zoom,wx:(mx-VT.px)/S,wy:(my-VT.py)/S};
   if(typeof vtDraw=='function')vtDraw();
  }
 },true);
 document.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p)return;
  p.x=e.clientX;p.y=e.clientY;
  if(!pz||pts.size<2){if(mudo){e.stopImmediatePropagation()}return}
  e.stopImmediatePropagation();
  const v=[...pts.values()],a=v[0],b=v[1],r=cvEl().getBoundingClientRect();
  const mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top;
  VT.zoom=Math.min(4,Math.max(.2,pz.z0*dst(a,b)/pz.d0));
  const S=vtS();VT.px=mx-pz.wx*S;VT.py=my-pz.wy*S;
  vtDraw();
 },true);
 const solta=e=>{
  if(!pts.has(e.pointerId))return;
  pts.delete(e.pointerId);
  if(mudo&&e.target===cvEl())e.stopImmediatePropagation();
  if(pts.size<2)pz=null;
  if(pts.size==0)mudo=false;
 };
 document.addEventListener('pointerup',solta,true);
 document.addEventListener('pointercancel',solta,true);
})();


/* 📱 Passagem de tempo num botão só (Nova cena, Novo dia e Descanso) */
(function(){
 /* #vtt só existe depois que a mesa é aberta pela primeira vez */
 const põe=()=>{const v=document.getElementById('vtt');if(!v||document.getElementById('vt-tempo'))return;
  const b=document.createElement('button');b.type='button';b.id='vt-tempo';b.textContent='⏳';b.title='Passagem de tempo';b.setAttribute('aria-label','Passagem de tempo');b.setAttribute('aria-expanded','false');v.append(b)};
 põe();new MutationObserver(põe).observe(document.body,{childList:true});
 document.addEventListener('click',e=>{
  const v=document.getElementById('vtt');if(!v)return;
  const b=e.target.closest&&e.target.closest('#vt-tempo'),abre=!!b&&!v.classList.contains('vt-tempo');
  v.classList.toggle('vt-tempo',abre);const t=document.getElementById('vt-tempo');if(t)t.setAttribute('aria-expanded',abre)});
})();

/* 📱 Iniciativa: enquanto o dedo está na lista, as atualizações esperam */
(function(){
 let t=0;
 document.addEventListener('touchstart',e=>{const l=e.target.closest&&e.target.closest('#vtini .vtic-lista');if(!l)return;clearTimeout(t);l.parentElement.dataset.toque='1'},{passive:true,capture:true});
 const solta=()=>{const b=document.getElementById('vtini');if(!b||!b.dataset.toque)return;clearTimeout(t);
  t=setTimeout(()=>{delete b.dataset.toque;if(b.dataset.pend){delete b.dataset.pend;vtIniHtml(true)}},600)};
 ['touchend','touchcancel'].forEach(n=>document.addEventListener(n,solta,{passive:true,capture:true}));
})();
