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

/* 🚀 No máximo um desenho por quadro: o arraste dispara vários eventos entre um quadro e outro */
addEventListener('load',()=>{const real=window.vtDraw;if(!real)return;let q=0;
 window.vtDraw=function(){if(!q)q=requestAnimationFrame(()=>{q=0;real()})}});

/* 🎯 Câmera no mapa: ao abrir a mesa, ao trocar de cena e no botão ⌖ */
(function(){
 function caixa(){const C=VT.cena;if(!C)return null;
  let B=(C.cam||[]).map(L=>{const d=vtCamDim(L,C);return d&&[L.x,L.y,L.x+d.w,L.y+d.h]});
  const falta=B.some(b=>!b);B=B.filter(Boolean);const mapa=B.length>0;
  if(!mapa)B=(VT.tokens||[]).map(t=>[t.x,t.y,t.x+t.tam,t.y+t.tam]);
  if(!B.length)return{falta:true};
  return{falta:falta||!mapa,x:Math.min(...B.map(b=>b[0])),y:Math.min(...B.map(b=>b[1])),X:Math.max(...B.map(b=>b[2])),Y:Math.max(...B.map(b=>b[3]))}}
 function enquadra(){const cv=document.getElementById('vtcv'),k=caixa();if(!cv||!k||k.x===undefined)return false;
  const r=cv.getBoundingClientRect();if(!r.width)return false;
  VT.zoom=Math.min(4,Math.max(.2,Math.min(r.width/((k.X-k.x)*50),r.height/((k.Y-k.y)*50))*.95));
  const S=50*VT.zoom;VT.px=r.width/2-(k.x+k.X)/2*S;VT.py=r.height/2-(k.y+k.Y)/2*S;vtDraw();return!k.falta}
 let chave='',resta=0;
 setInterval(()=>{if(typeof VT=='undefined'||!VT.open){chave='';return}
  const c=VT.cid+'|'+vtVerId();if(c!=chave){chave=c;resta=40}
  if(resta>0){resta--;if(enquadra())resta=0}},250);
 /* quem já mexeu no mapa não é puxado de volta */
 ['pointerdown','wheel'].forEach(n=>document.addEventListener(n,e=>{if(e.target.id=='vtcv')resta=0},{passive:true,capture:true}));
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-vtb="zcentro"]')&&caixa()?.x!==undefined){e.stopPropagation();enquadra()}},true);
})();
