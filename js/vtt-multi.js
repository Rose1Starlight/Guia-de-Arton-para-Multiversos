/* =====================================================================
   🪟 VÁRIAS MINI-FICHAS DE PERSONAGEM AO MESMO TEMPO (mestre e jogadores)
   Antes só existia UMA janela (#vtmf); abrir outro token trocava o conteúdo. Agora, ao abrir a mini-ficha de OUTRO token
   (duplo clique, menu "Abrir ficha", botão do painel…) a que estava aberta fica na tela como janela própria e a nova entra
   na janela principal. Até 5 janelas extras; cada uma tem seu token, aba, tamanho e posição (arraste pelo cabeçalho).
   Fechar uma (✕) não afeta as outras. O mestre vê/edita as fichas dos jogadores como já fazia (só muda poder ter várias).
   Como funciona: o vtt.js trabalha sempre com "a" mini-ficha (VT.mf + ids #vtmf/#vtmfc). Cada janela extra é uma cópia do #vtmf;
   ao interagir com ela (ou desenhá-la) este arquivo troca, só durante aquele evento, o estado (VT.mf, aba, tamanho, cache) e
   tira os ids das outras janelas — assim todo o código existente funciona sem mudar. (Mini-fichas de AMEAÇA: js/vtt-ameaca.js.)
   ===================================================================== */
(function(){
 if(typeof vtMF!='function'||typeof VT=='undefined')return;
 const orig=window.vtMF,MAX=5,EX=[],UIK=['mfW','mfH','mfFs','mfMin','mfTab'],EVT=['pointerdown','click','dblclick','input','change','toggle','wheel','focusin','keydown','drop'];
 let cur=null,Pst=null,stash=[],tmr=0,last=null,press=false;
 /* ordem das janelas: contador único para personagem e ameaça (a última aberta/clicada fica na frente) */
 if(!window.vtTopo){let n=20;window.vtTopo=()=>++n}   /* funciona mesmo se o vtt.js do cache for o antigo */
 const topo=()=>window.vtTopo();
 const prim=()=>document.querySelector('#vtmf:not(.vtmfx)');
 const uiGet=()=>{const o={};UIK.forEach(k=>o[k]=VT.ui[k]);return o};
 const uiSet=o=>UIK.forEach(k=>{if(o[k]===undefined)delete VT.ui[k];else VT.ui[k]=o[k]});
 function blank(except){   /* só `except` mantém os ids (getElementById / #vtmf passam a achar a janela certa) */
  [prim(),...EX.map(x=>x.el)].forEach(r=>{if(!r||r===except)return;[r,...r.querySelectorAll('[id]')].forEach(e=>{if(e.id){stash.push([e,e.id]);e.removeAttribute('id')}})})}
 function unblank(){stash.forEach(([e,id])=>e.setAttribute('id',id));stash=[]}
 function enter(x){
  if(cur===x)return;if(cur)leave();
  clearTimeout(tmr);cur=x;Pst={mf:VT.mf,h:VT.mfH,q:VT.mfQ,ui:uiGet()};
  VT.mf=x.mf;VT.mfH=x.h;VT.mfQ=x.q;uiSet(x.ui);blank(x.el)}
 function sai(){   /* devolve o estado da janela principal */
  const x=cur;if(!x)return null;
  x.mf=VT.mf;x.h=VT.mfH;x.q=VT.mfQ;x.ui=uiGet();
  VT.mf=Pst.mf;VT.mfH=Pst.h;VT.mfQ=Pst.q;uiSet(Pst.ui);unblank();cur=null;Pst=null;return x}
 function dispose(x){const i=EX.indexOf(x);if(i>=0)EX.splice(i,1);x.el.remove()}
 function leave(){
  clearTimeout(tmr);const x=sai();if(!x)return;
  if(!x.mf||x.el.hidden)dispose(x);
  try{vtUiSalva()}catch(_){}
  try{window.vtMF(true)}catch(_){}}   /* o que mudou numa janela aparece nas outras */
 function run(x,fn){enter(x);try{fn()}finally{const y=sai();if(y&&(!y.mf||y.el.hidden))dispose(y)}}

 function resize(x,e){   /* alça de tamanho / letra da janela extra (o vtRsz do vtt.js só conhece a principal) */
  const k=e.target.closest('[data-vtrsz]').dataset.vtrsz;if(k!='mf'&&k!='fs')return false;
  e.preventDefault();e.stopPropagation();const el=x.el,x0=e.clientX,y0=e.clientY,W0=el.offsetWidth,H0=el.offsetHeight,fs0=+x.ui.mfFs||+VT.ui.mfFs||11;
  const mv=ev=>{const dx=ev.clientX-x0,dy=ev.clientY-y0;
   if(k=='fs'){x.ui.mfFs=Math.round(Math.min(22,Math.max(8,fs0+dx/16))*2)/2;el.style.setProperty('--mf-fs',x.ui.mfFs+'px')}
   else{x.ui.mfW=Math.min(innerWidth-20,Math.max(200,W0+dx));x.ui.mfH=Math.min(innerHeight-90,Math.max(140,H0+dy));x.ui.mfMin=false;
    el.style.width=x.ui.mfW+'px';el.style.height=x.ui.mfH+'px';el.classList.remove('min')}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);return true}

 /* põe a janela principal (a ficha recém-aberta) num lugar livre ao lado das outras; sem espaço, em cascata */
 function arruma(pw){
  if(innerWidth<=760||!EX.length)return;   /* celular: a mini-ficha ocupa a largura toda */
  const pai=pw.parentElement.getBoundingClientRect(),W=pw.offsetWidth;
  const pan=document.getElementById('vtpan'),pn=pan&&pan.getBoundingClientRect();
  const fim=(pn&&pn.width&&pn.left>pai.left+pai.width/2?pn.left-pai.left:pai.width)-70;   /* não cobre o painel nem a barra da direita */
  const R=EX.filter(x=>!x.el.hidden).map(x=>{const r=x.el.getBoundingClientRect();return {l:r.left-pai.left,r:r.right-pai.left,t:r.top-pai.top}});
  if(!R.length)return;
  const t=R[R.length-1].t,xs=[...R.map(a=>a.r+8),...R.map(a=>a.l-W-8)];
  let x=xs.find(v=>v>=60&&v+W<=fim&&R.every(a=>v>=a.r||v+W<=a.l)),y=t;
  if(x===undefined){const u=R[R.length-1];x=Math.max(0,Math.min(u.l+36,pai.width-W));y=Math.min(u.t+36,Math.max(0,pai.height-200))}
  pw.style.left=x+'px';pw.style.top=y+'px';pw.style.maxHeight=Math.max(120,pai.height-y-8)+'px'}

 function spin(prev){
  const pw=prim();if(!pw)return;
  const ja=EX.find(x=>x.mf==VT.mf);if(ja)dispose(ja);   /* o token pedido já estava numa janela extra: ela "volta" para a principal */
  const el=pw.cloneNode(true);el.classList.add('vtmfx');el.hidden=false;
  const r=pw.getBoundingClientRect(),pr=pw.parentElement.getBoundingClientRect();
  el.style.left=(r.left-pr.left)+'px';el.style.top=(r.top-pr.top)+'px';el.style.zIndex=topo();   /* a anterior fica onde estava */
  pw.parentElement.appendChild(el);
  const x={el,mf:prev,h:VT.mfH,q:VT.mfQ,ui:uiGet()};
  EVT.forEach(t=>el.addEventListener(t,e=>{
   if(t=='wheel'&&!e.ctrlKey)return;
   if(t=='pointerdown'){el.style.zIndex=topo();if(e.target.closest&&e.target.closest('[data-vtrsz]')&&resize(x,e))return}
   enter(x);clearTimeout(tmr);
   if(t=='pointerdown'){press=true;
    const solta=()=>{press=false;removeEventListener('pointerup',solta,true);removeEventListener('pointercancel',solta,true);removeEventListener('dragend',solta,true);tmr=setTimeout(leave,0)};
    addEventListener('pointerup',solta,true);addEventListener('pointercancel',solta,true);addEventListener('dragend',solta,true)}
   else if(!press)tmr=setTimeout(leave,0)},{capture:true,passive:t!='wheel'?true:false}));
  EX.push(x);if(EX.length>MAX)dispose(EX[0]);
  arruma(pw)}

 /* para a troca mini ⇄ padrão: consulta/fecha a janela extra de um token */
 window.vtMFExtra=id=>{const x=EX.find(x=>x.mf==id&&!x.el.hidden);return x?{mfMin:!!x.ui.mfMin}:null};
 window.vtMFExtraFecha=id=>EX.filter(x=>x.mf==id&&x!==cur).forEach(dispose);

 window.vtMF=function(soft){
  if(cur){orig(soft);return}   /* dentro de uma janela extra: só ela */
  for(let i=EX.length-1;i>=0;i--)if(!EX[i].el.isConnected)EX.splice(i,1);
  const pw=prim();
  if(pw&&!pw._topo){pw._topo=1;pw.addEventListener('pointerdown',()=>{pw.style.zIndex=topo()},true)}
  if(pw&&VT.mf&&VT.mf!==last)pw.style.zIndex=topo();
  if(pw&&VT.mf&&last&&VT.mf!==last&&!pw.hidden){const tk=VT.tokens.find(t=>t.id==last);if(tk&&typeof vtFicha=='function'&&vtFicha(tk))spin(last)}
  orig(soft);
  last=pw&&!pw.hidden&&VT.mf?VT.mf:null;
  EX.slice().forEach(x=>run(x,()=>orig(soft)))};
})();
