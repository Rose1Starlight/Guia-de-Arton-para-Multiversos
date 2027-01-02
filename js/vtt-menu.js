/* ============================================================
   🖱️ MENU DE BOTÃO DIREITO NO VTT (token e mapa)
   • Botão direito (ou segurar o dedo ~0,5 s) num TOKEN: Atacar, Manobras de combate, Analisar,
     Dano/Cura manual, Iniciativa, Abrir ficha, Duplicar, Ocultar, Remover.
   • Botão direito no MAPA vazio: novo token aqui, ferramentas, centralizar vista, medição, iniciativa.
   • Quem ataca = o token SELECIONADO (clique nele antes); o alvo = o token em que você clicou com o botão direito.
     Se clicar com o direito no próprio token selecionado, o menu pede para você clicar no alvo.
   • O resultado vai para o chat da mesa. Se acertou, o dano vem com botões
     [💥 Dano] [½] [🛡 −RD] [✚ Curar] que mexem no PV (temporário primeiro) do token/ficha do alvo.
   • Arrastar com o botão direito continua movendo a vista (só abre o menu se o mouse não andou).
   Nada muda no Supabase: os botões viajam dentro de `partes` (jsonb) da tabela "rolagens".
   Carrega DEPOIS de vtt.js e chat.js.
   ============================================================ */
(function(){
 if(typeof VT=='undefined'||typeof vtLigaCanvas!='function')return;
 const VM={el:null,voltar:null,itens:[],alvo:null,aplicados:new Set()};
 const nomeT=t=>t.hNome&&!vtVe(t)?'???':(t.nome||'Token');
 const sg=n=>(n>=0?'+':'')+n;
 const cur=(s,k)=>vtLb(s).replace(/[()]/g,'').trim().slice(0,k);   /* trecho curto e sem : ; # para o rótulo da rolagem */
 const deriv=f=>{try{return derive(f)}catch(e){return null}};

 /* ---------- menu (visual parecido com o do Owlbear) ---------- */
 function fecha(){if(VM.el){VM.el.remove();VM.el=null}VM.voltar=null;VM.itens=[]}
 window.vtMenuFecha=fecha;
 function desenha(its,x,y,tit,voltar){
  VM.voltar=typeof voltar=='function'?voltar:null;
  if(!VM.el){VM.el=document.createElement('div');VM.el.id='vtm';VM.el.setAttribute('role','menu');document.body.appendChild(VM.el);
   VM.el.addEventListener('contextmenu',e=>e.preventDefault())}
  VM.itens=its;VM.x=x;VM.y=y;
  VM.el.innerHTML=(tit?`<div class="vtm-tit">${tit}</div>`:'')+(VM.voltar?`<button class="vtm-i" data-vtmv role="menuitem"><span class="vtm-ic">‹</span><span class="vtm-tx">Voltar</span></button><div class="vtm-sep"></div>`:'')+
   its.map((it,i)=>it.sep?'<div class="vtm-sep"></div>':it.rot?`<div class="vtm-rot">${it.rot}</div>`:
    `<button class="vtm-i${it.dis?' vtm-dis':''}${it.perigo?' vtm-per':''}" data-vtmi="${i}" role="menuitem"${it.dis?' disabled':''}><span class="vtm-ic">${it.ic||''}</span><span class="vtm-tx">${it.tx}${it.sub?` <small>${it.sub}</small>`:''}</span>${it.nav?'<span class="vtm-nav">›</span>':''}</button>`).join('');
  const w=VM.el.offsetWidth,h=VM.el.offsetHeight,W=innerWidth,H=innerHeight;
  VM.el.style.left=Math.max(6,Math.min(x,W-w-6))+'px';VM.el.style.top=Math.max(6,Math.min(y,H-h-6))+'px'}
 function formNum(tit,ok,x,y,pai){
  desenha([],x,y,tit,pai);
  const f=document.createElement('div');f.className='vtm-form';
  f.innerHTML='<input type="number" min="0" inputmode="numeric" placeholder="valor" aria-label="Valor"><button class="vtm-ok">OK</button>';
  VM.el.appendChild(f);const inp=f.querySelector('input'),go=()=>{const v=Math.floor(+inp.value);if(!(v>=0)){inp.focus();return}fecha();ok(v)};
  f.querySelector('button').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter')go();e.stopPropagation()};setTimeout(()=>inp.focus(),30)}

 document.addEventListener('pointerdown',e=>{if(VM.el&&!VM.el.contains(e.target))fecha()},true);
 document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(VM.alvo){VM.alvo=null;cursor(false);toast('Alvo cancelado.')}fecha()}});
 addEventListener('resize',fecha);
 document.addEventListener('click',e=>{
  const v=e.target.closest&&e.target.closest('[data-vtmv]');
  if(v&&VM.el){const f=VM.voltar;if(f)f();else fecha();return}
  const b=e.target.closest&&e.target.closest('[data-vtmi]');
  if(!b||!VM.el||!VM.el.contains(b))return;
  const it=VM.itens[+b.dataset.vtmi];if(!it||it.dis)return;
  const x=VM.x,y=VM.y;
  if(it.nav){it.fn(x,y);return}
  fecha();it.fn&&it.fn(x,y)});

 /* ---------- ligar no canvas ---------- */
 const orig=vtLigaCanvas;
 window.vtLigaCanvas=function(cv){orig(cv);liga(cv)};
 function cursor(on){const cv=document.getElementById('vtcv');if(cv)cv.classList.toggle('vtm-mira',!!on)}
 function liga(cv){
  const pai=cv.parentElement;if(!pai||pai._vtm)return;pai._vtm=1;
  let st=null,tm=0;const para=()=>{clearTimeout(tm);tm=0};const tqs=new Set();   /* dedos tocando o mapa */
  const tqOn=e=>{if(e.pointerType=='touch'&&e.target===cv){tqs.add(e.pointerId);if(tqs.size>1){para();st=null}}},tqOff=e=>{tqs.delete(e.pointerId)};
  addEventListener('pointerdown',tqOn,true);addEventListener('pointerup',tqOff,true);addEventListener('pointercancel',tqOff,true);
  pai.addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()},true);
  /* 📱 botão “Ações” (telas de toque): liga, toca num token ou no mapa e abre o mesmo menu do botão direito, sem trocar a seleção */
  const bt=document.createElement('button');bt.type='button';bt.id='vtmacoes';bt.title='Abrir o menu de um token ou do mapa';
  let arm=false,toque=null;
  const armar=v=>{arm=v;toque=null;bt.classList.toggle('on',v);bt.setAttribute('aria-pressed',v);bt.textContent=v?'✕ Cancelar':'☰ Ações'};
  armar(false);pai.appendChild(bt);
  bt.addEventListener('pointerdown',e=>e.stopPropagation());
  bt.onclick=e=>{e.stopPropagation();fecha();if(VM.alvo){VM.alvo=null;cursor(false)}armar(!arm);if(arm)toast('Toque num token ou no mapa para ver as opções.')};
  /* abre no “click” (último evento do toque): assim o mesmo toque não aperta uma opção do menu que acabou de aparecer */
  pai.addEventListener('pointerdown',e=>{if(!arm||e.target!==cv||!e.isPrimary)return;e.preventDefault();e.stopPropagation();para();st=null;toque={x:e.clientX,y:e.clientY}},true);
  pai.addEventListener('click',e=>{if(!arm||!toque||e.target!==cv)return;e.stopPropagation();const a=toque;toque=null;
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>12)return;armar(false);abre({clientX:e.clientX,clientY:e.clientY})},true);
  pai.addEventListener('pointerdown',e=>{
   if(e.target!==cv)return;
   if(VM.alvo&&e.button==0){e.preventDefault();e.stopPropagation();
    if(e.pointerType!='touch'){escolheAlvo(e);return}
    /* toque: espera o “click”, senão ele cai na primeira arma do menu */
    const ev={clientX:e.clientX,clientY:e.clientY};cv.addEventListener('click',c=>{c.stopPropagation();if(VM.alvo&&Math.hypot(c.clientX-ev.clientX,c.clientY-ev.clientY)<=12)escolheAlvo(ev)},{once:true});return}
   if(e.button==2){st={x:e.clientX,y:e.clientY,mv:false};return}
   if(e.button==0){fecha();
    if(e.pointerType=='touch'){const x=e.clientX,y=e.clientY;st={x,y,mv:false,tq:1};if(tqs.size==1)tm=setTimeout(()=>{if(st&&!st.mv&&tqs.size==1){const a=st;st=null;abre({clientX:x,clientY:y})}},2000)}}},true);   /* celular: só abre segurando 1 dedo parado por 2 s */
  pai.addEventListener('pointermove',e=>{if(st&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>(st.tq?9:5)){st.mv=true;para()}},true);
  const fimP=e=>{para();if(st&&!st.tq&&e.button==2&&!st.mv)abre(e);st=null};
  pai.addEventListener('pointerup',fimP,true);pai.addEventListener('pointercancel',()=>{para();st=null},true)}
 function escolheAlvo(e){
  const A=VM.alvo,t=vtHit(vtPt(e));
  if(!t||t.id==A.t.id){toast('Clique em outro token para ser o alvo (Esc cancela).');return}
  VM.alvo=null;cursor(false);
  const cb=A.cb;cb(A.t,t,e.clientX,e.clientY)}

 /* ---------- abrir ---------- */
 function abre(e){
  if(!VT.open)return;
  fecha();
  const p=vtPt(e),t=vtHit(p);
  const its=t?menuToken(t,e):menuMapa(p);
  if(!its.length)return;
  desenha(its,e.clientX,e.clientY,t?`🎭 ${esc(nomeT(t))}${vtDefTxt(t)}`:'🗺️ Mapa')}
 function vtDefTxt(t){const ve=vtVe(t);return ve&&+t.def>0?` <small>· Defesa ${+t.def}</small>`:''}
 const atacante=()=>{const a=VT.tokens.find(x=>x.id==VT.sel);return a&&(vtFicha(a)||(a.am&&vtGmI()))&&vtPode(a)?a:null};   /* token-ameaça (js/vtt-ameaca.js) ataca com os ataques da ficha do livro */

 /* ---------- menu do TOKEN ---------- */
 function menuToken(T,e){
  const its=[],A=atacante(),outro=A&&A.id!=T.id,fT=vtFicha(T)||(T.am&&vtGmI()?T:null),eu=A&&A.id==T.id;
  const raiz=()=>desenha(menuToken(T,e),VM.x,VM.y,`🎭 ${esc(nomeT(T))}${vtDefTxt(T)}`);
  if(outro){
   its.push({ic:'⚔️',tx:'Atacar',sub:`com ${esc(nomeT(A))}`,nav:1,fn:(x,y)=>menuArmas(A,T,x,y,raiz)});
   if(vtFicha(A))its.push({ic:'🥋',tx:'Manobra de combate',nav:1,fn:(x,y)=>menuManobras(A,T,x,y,raiz)})}
  else if(eu||(!A&&fT&&vtPode(T))){
   const Q=eu?A:T;
   its.push({ic:'⚔️',tx:'Atacar…',sub:'escolher alvo',fn:()=>pedeAlvo(Q,(a,b,x,y)=>menuArmas(a,b,x,y,null))});
   if(vtFicha(Q))its.push({ic:'🥋',tx:'Manobra…',sub:'escolher alvo',fn:()=>pedeAlvo(Q,(a,b,x,y)=>menuManobras(a,b,x,y,null))})}
  if(window.VX&&VX.furt)its.push(...VX.furt.itens(T,A));
   if(window.acItens)its.push(...acItens(T,A));
  its.push({ic:'🔍',tx:'Analisar',fn:()=>analisa(T,e.clientX,e.clientY)});
  its.push({ic:'🖼️',tx:'Imagem da ficha',sub:vtGmI()?'ver / mostrar a todos':'ver',fn:()=>{if(window.VX&&VX.imgToken)VX.imgToken(T);else toast('Indisponível.')}});
  if(vtPode(T))its.push({ic:'🎨',tx:'Aparência',sub:'imagem, zoom e troca',nav:1,fn:(x,y)=>menuAparencia(T,x,y,raiz)});
  its.push({sep:1});
  if(vtPode(T)){
   its.push({ic:'💥',tx:'Aplicar dano…',nav:1,fn:(x,y)=>formNum(`💥 Dano em ${esc(nomeT(T))}`,v=>pvMuda(T.id,v,'dano'),x,y,raiz)});
   if(window.vtmPoderes&&T.char)its.push({ic:'✨',tx:'PV/PM temporários e gatilhos…',fn:()=>vtmPoderes(T.id)});
   if(window.vtmExtras&&T.char)its.push({ic:'🧪',tx:'Arremessar item / marcar alvos…',fn:()=>vtmExtras(T.id)});
   its.push({ic:'✚',tx:'Curar…',nav:1,fn:(x,y)=>formNum(`✚ Cura em ${esc(nomeT(T))}`,v=>pvMuda(T.id,v,'cura'),x,y,raiz)});
   its.push({ic:'🩹',tx:'Condições…',sub:'adicionar ou tirar',fn:()=>{if(window.VX&&VX.abreCond)VX.abreCond([T]);else toast('Condições indisponíveis.')}});
   its.push({ic:'⏳',tx:'Efeitos temporários…',sub:'por rodada ou cena',fn:()=>{if(window.VX&&VX.abreEfx)VX.abreEfx([T]);else toast('Efeitos indisponíveis.')}})}
  if(fT&&!T.am)its.push({ic:'📜',tx:'Abrir ficha',fn:()=>{VT.sel=T.id;VT.mf=T.id;vtPainel();vtMF();vtDraw()}});
  if(T.am&&vtGmI()){its.push({ic:'📜',tx:'Mini ficha da ameaça',fn:()=>{VT.sel=T.id;vtPainel();vtDraw();if(window.vtAmMini)vtAmMini(T)}});
   its.push({ic:'💎',tx:'Sortear tesouro',fn:()=>{if(window.vtAmTesouro)vtAmTesouro(T)}})}
  if(vtGmI()){
   const I=vtIni(),na=I.l.includes(T.id);
   its.push(na?{ic:'⏱️',tx:'Remover da iniciativa',fn:()=>{I.l=I.l.filter(x=>x!=T.id);if(I.t==T.id)I.t=I.l[0]||null;vtIniSalva()}}
              :{ic:'⏱️',tx:'Adicionar à iniciativa',fn:()=>vtIniAdd([T.id])});
   its.push({ic:T.oculto?'👁️':'🙈',tx:T.oculto?'Mostrar aos jogadores':'Ocultar dos jogadores',fn:()=>vtAplica('oculto',!T.oculto,T.id)})}
  if(vtPode(T)){
   its.push({sep:1});
   its.push({ic:'⧉',tx:'Duplicar',fn:()=>vtDup(T)});
   its.push({ic:'🗑',tx:'Remover token',perigo:1,fn:()=>{VT.sel=T.id;vtAcao('apagar')}})}
  return its}

 /* submenu 🎨 Aparência: imagem padrão, imagens extras com miniatura, ajustes e arte (vtt-alts.js) */
 function menuAparencia(T,x,y,voltar){
  const ir=(its,tit,volta)=>desenha(its,x,y,tit,volta);
  const its=window.vtAparItens?vtAparItens(T,ir,()=>menuAparencia(T,x,y,voltar)):[{tx:'Indisponível.',dis:1}];
  desenha(its,x,y,`🎨 Aparência de ${esc(nomeT(T))}`,voltar)}
 function pedeAlvo(Q,cb){
  VM.alvo={t:Q,cb};cursor(true);
  toast(`🎯 Clique no alvo de ${nomeT(Q)} (Esc cancela)`)}

 /* ---------- menu do MAPA ---------- */
 function menuMapa(p){
  const its=[];
  if(vtGmI())its.push({ic:'📍',tx:'Novo token aqui',fn:()=>vtNovo({x:Math.floor(p.x),y:Math.floor(p.y)})});
  if(window.vtPgPing)its.push({ic:'📌',tx:'Ping aqui',fn:()=>vtPgPing(p.x,p.y,false)});
  if(window.vtPgPing&&VT.gm&&VT.cid)its.push({ic:'👁',tx:'Levar a vista dos jogadores até aqui',fn:()=>vtPgPing(p.x,p.y,true)});
  if(vtGmI()&&window.vtAmAbre)its.push({ic:'🐉',tx:'Ameaça aqui…',fn:()=>vtAmAbre({x:Math.floor(p.x),y:Math.floor(p.y)})});
  document.querySelectorAll('#vtt [data-vtf]').forEach(b=>{
   const k=b.dataset.vtf;if(k==VT.fer)return;
   const tx=(b.getAttribute('title')||b.textContent||k).trim().replace(/\s*\(.*?\)\s*$/,'').slice(0,34);
   its.push({ic:(b.textContent||'').trim().slice(0,2)||'🔧',tx:'Ferramenta: '+esc(tx.replace(/^[^\p{L}\d]+/u,'')),fn:()=>vtFerr(k)})});
  if(VT.fer!='sel')its.push({ic:'🖱️',tx:'Voltar à seleção',fn:()=>vtFerr('sel')});
  if(VT.med)its.push({ic:'✕',tx:'Limpar medição',fn:()=>vtLimpaMed()});
  its.push({sep:1});
  its.push({ic:'🎯',tx:'Centralizar vista (100%)',fn:()=>{VT.zoom=1;VT.px=40;VT.py=20;vtDraw()}});
  if(vtGmI()&&(vtIni().l||[]).length)its.push({ic:'🎲',tx:'Rolar iniciativa',fn:()=>vtIniRola()});
  if(VT.sel)its.push({ic:'⭕',tx:'Desselecionar',fn:()=>{VT.sel=null;VT.mf=null;vtPainel();vtDraw()}});
  return its}

 /* ---------- ATACAR ---------- */
 function menuArmas(A,T,x,y,pai){
  if(A.am&&!vtFicha(A)){const L=window.vtAmAtqs?vtAmAtqs(A):[];if(!L.length){toast('Esta ameaça não tem ataques na ficha.');return}
   desenha(L.map((w,i)=>({ic:'🗡️',tx:esc(w.n),sub:`${sg(w.bAtq)}${w.danoF?' · '+esc(w.danoF):''}`,fn:()=>ataqueAm(A,T,i)})),x,y,`⚔️ ${esc(nomeT(A))} → ${esc(nomeT(T))}`,pai);return}
  const f=vtFicha(A),d=f&&deriv(f);
  if(!d||!d.atq||!d.atq.length){toast('Esta ficha não tem armas/ataques.');return}
  const its=d.atq.map((w,i)=>({ic:w.bloq?'⛔':'🗡️',tx:esc(w.n),sub:`${sg(w.bAtq)}${w.danoF?' · '+esc(w.danoF):''}`,fn:()=>ataque(A,T,i)}));
  desenha(its,x,y,`⚔️ ${esc(nomeT(A))} → ${esc(nomeT(T))}`,pai)}
 function ataqueAm(A,T,k){
  const w=(window.vtAmAtqs?vtAmAtqs(A):[])[k];if(!w)return;
  const tx=`${cur(A.hNome?'???':A.nome,11)} — ${cur(w.n,13)} → ${cur(nomeT(T),10)}: 1d20${sg(w.bAtq)} ca${w.critA} x${w.critM}`+(w.danoF?` ; dano: ${w.danoF}`:'');
  executaAtaque(tx,rmodo(),A,T,w)}
 function ataque(A,T,k){
  const f=vtFicha(A);let d;try{d=derive(f)}catch(e){return}
  let w=d.atq[k];if(!w)return;if(window.VX&&VX.efxArma)w=VX.efxArma(A,f,w);
  if(w.bloq){toast('⚠️ Espada-Deus: exige 15 níveis em classes com Luta — o ataque erra automaticamente.');return}
  const n=cur(A.hNome?'???':(A.nome||f.nome),11),mod=w.bAtq,lab=cur(w.n,13),alvoN=cur(nomeT(T),10);
  const go=o=>{o=o||{};w=rmAjusta(w,o);const mu=window.armMunicao?armMunicao.gasta(f,w):'';const ob=[vtOb(o.obs),o.max?'valor máximo':'',mu].filter(Boolean).join(', '),md=o.modo||rmodo();
   let tx=`${n} — ${lab} → ${alvoN}: ${o.pool?o.pool.n+'d20'+o.pool.r:'1d20'}${sg(mod)}${o.bonus||''} ca${w.critA} x${w.critM}`+(ob?` # ${ob}`:'')+(w.danoF?' ; '+rmDanoVTT(w.danoF,o.dbonus,'',o.xd,o):'');
   if(o.max&&typeof rmMaxTxt=='function')tx=rmMaxTxt(tx);
   executaAtaque(tx,md,A,T,w,o.max)};
  rmPedir({titulo:'Ataque: '+w.n+' → '+nomeT(T),base:'1d20'+sg(mod),d20:true,dbase:w.danoF?w.danoF:undefined,run:go,f,semCusto:!vtFichaEd(f),tab:{tipo:'atqdano',de:A,alvo:T,w,chave:'atq:'+w.id,chaveD:'dano:'+w.id,sem:['Ataque Furtivo']},depois:()=>{vtSync();VT.mfH='';vtMF()}})}
 function executaAtaque(tx,md,A,T,w,max){
  const F=window.VX&&VX.furt?VX.furt.antes(A,T,w):null;
  if(F&&F.atk)tx=tx.replace(/ ca(\d+) x/,`+${F.atk} ca$1 x`);
  let ps;try{ps=dxLinha(tx,{modo:md=='v'||md=='d'?md:'n'})}catch(e){toast('⚠️ '+e.message);return}
  if(!ps.length)return;
  const atq=ps[0],def=+T.def>0?Math.max(1,+T.def+(F?F.def:0)):0,tot=+atq.total,nat20=/20 natural/.test(atq.detalhe||''),falhaC=atq.cls=='fail';
  let acerto=null;
  if(def>0)acerto=nat20||(!falhaC&&tot>=def);
  if(F&&F.falha)acerto=false;
  if(acerto===false&&window.EMG)EMG.errou(T);
  const alvoT=nomeT(T);
  if(acerto===true)atq.titulo+=` → ACERTOU${def&&!T.hDef?` (Defesa ${def})`:''}`;
  else if(acerto===false){atq.titulo+=` → ERROU${T.hDef?'':` (Defesa ${def})`}`;if(atq.cls=='crit')atq.cls='';ps=[atq]}
  else atq.titulo+=' → compare com a Defesa do alvo';
  if(F)VX.furt.depois(F,ps,acerto,max);
  if(acerto!==false){
   const danos=ps.slice(1),soma=danos.reduce((a,p)=>a+(+p.total||0),0);
   if(danos.length){
    const u=danos[danos.length-1];
    u.ac={k:'dano',t:T.id,n:alvoT,v:Math.max(0,soma),tp:w.tdano||'',ig:rmIgTx(u.titulo+' '+u.detalhe)};
    if(danos.length>1)u.detalhe=(u.detalhe?u.detalhe+' · ':'')+'soma das partes de dano: '+soma}}
  publica(ps)}
 window.vtmAtaque=ataque;
 function publica(ps){
  if(typeof chPublicaGrupo=='function')chPublicaGrupo(ps);
  toast('🎲 Rolagem enviada ao chat (botão “Mesa”)')}

 /* ---------- MANOBRAS ---------- */
 const MANOBRAS=[
  {k:'agarrar',ic:'🤼',n:'Agarrar',a:'luta',d:'luta',nota:'Se vencer: alvo agarrado (desprevenido, imóvel, −2 em ataques, só armas leves).'},
  {k:'derrubar',ic:'🦵',n:'Derrubar',a:'luta',d:'luta',nota:'Se vencer: alvo caído. Vencendo por 5+, ainda o empurra 1 q.',margem:(df)=>df>=5?'empurra 1 q':''},
  {k:'desarmar',ic:'🗡️',n:'Desarmar',a:'luta',d:'luta',nota:'Se vencer: o alvo solta o item empunhado.'},
  {k:'empurrar',ic:'💨',n:'Empurrar',a:'luta',d:'luta',nota:'Se vencer: empurra 1,5 m, +1,5 m a cada 5 pontos de diferença.',margem:(df)=>`${1.5+1.5*Math.floor(Math.max(0,df)/5)} m`},
  {k:'fintar',ic:'🎭',n:'Fintar',a:'enga',d:'refl',nota:'Se vencer: alvo desprevenido contra seu próximo ataque (até o fim do seu próximo turno).'}];
 const SKN=k=>{const p=PER.find(x=>x[0]==k);return p?p[1]:k};
 function menuManobras(A,T,x,y,pai){
  const its=MANOBRAS.map(m=>({ic:m.ic,tx:m.n,sub:`${SKN(m.a)} × ${SKN(m.d)}`,fn:()=>manobra(A,T,m)}));
  desenha(its,x,y,`🥋 ${esc(nomeT(A))} → ${esc(nomeT(T))}`,pai)}
 function manobra(A,T,m){
  const f=vtFicha(A),d=f&&deriv(f);if(!d||!d.sk[m.a]){toast('Não consegui ler a perícia '+SKN(m.a)+' da ficha.');return}
  const mod=d.sk[m.a].tot,n=cur(A.hNome?'???':(A.nome||f.nome),11),alvoN=cur(nomeT(T),10);
  const go=o=>{o=o||{};const ob=[vtOb(o.obs),o.max?'valor máximo':''].filter(Boolean).join(', '),md=o.modo||rmodo();
   let tx=`${n} — ${m.n} → ${alvoN}: ${o.pool?o.pool.n+'d20'+o.pool.r:'1d20'}${sg(mod)}${o.bonus||''}`+(ob?` # ${ob}`:'');
   if(o.max&&typeof rmMaxTxt=='function')tx=rmMaxTxt(tx);
   executaManobra(tx,md,A,T,m,mod+0)};
  rmPedir({titulo:'Manobra: '+m.n+' → '+nomeT(T),base:'1d20'+sg(mod),d20:true,run:go,f,semCusto:!vtFichaEd(f),tab:{tipo:'teste',sk:m.a,chave:m.a,nome:SKN(m.a)},depois:()=>{vtSync();VT.mfH='';vtMF()}})}
 function executaManobra(tx,md,A,T,m,modA){
  let ps;try{ps=dxLinha(tx,{modo:md=='v'||md=='d'?md:'n'})}catch(e){toast('⚠️ '+e.message);return}
  const a=ps[0];if(!a)return;
  const fT=vtFicha(T),dT=fT&&deriv(fT);let modD=null;
   if(dT&&dT.sk[m.d]&&(vtGmI()||vtPode(T)))modD=dT.sk[m.d].tot;
   else if(!fT&&T.am&&vtGmI()){   /* ameaça: Reflexos da ficha do livro; em Luta, o melhor bônus de ataque */
    if(m.d=='refl')modD=window.vtAmSave?vtAmSave(T,'re'):null;
    else{const L=(window.vtAmAtqs?vtAmAtqs(T):[]).map(w=>+w.bAtq).filter(isFinite);if(L.length)modD=Math.max(...L)}}
   const podeRolar=modD!=null;
  if(podeRolar){
   const nT=cur(nomeT(T),11);
   let r;try{r=dxLinha(`${nT} — ${SKN(m.d)} (oposto): 1d20${sg(modD)}`,{modo:'n'})}catch(e){r=null}
   if(r&&r[0]){
    const b=r[0],ta=+a.total,tb=+b.total;
    let res,cls='';
    if(ta>tb||(ta==tb&&modA>modD)){res='VENCEU';cls='crit'}
    else if(ta<tb||(ta==tb&&modA<modD)){res='PERDEU';cls='fail'}
    else res='EMPATE — rolem de novo';
    a.titulo+=` → ${res}`;a.cls=cls||a.cls;
    if(res=='VENCEU'){const df=ta-tb,mg=m.margem?m.margem(df):'';a.detalhe=(a.detalhe?a.detalhe+' · ':'')+m.nota.replace(/^Se vencer: /,'Efeito: ')+(mg?` [${mg}]`:'');const ap=window.acManobra?acManobra(T,m.k):'';if(ap)a.detalhe+=' · '+ap}
    publica([a,b]);return}}
  a.detalhe=(a.detalhe?a.detalhe+' · ':'')+(fT?`o mestre/dono rola ${SKN(m.d)} do alvo`:`o alvo rola ${SKN(m.d)}`)+' · '+m.nota;
  publica([a])}

 /* ---------- ANALISAR ---------- */
 function analisa(T,x,y){
  const ve=vtVe(T),f=vtFicha(T),d=f&&deriv(f),L=[];
  const mostraPV=ve||!(T.hPV||T.hN),mostraPM=ve||!(T.hPM||T.hN);
  if(+T.def>0)L.push(['🛡️ Defesa',ve||!T.hDef?+T.def:'?']);
  if(mostraPV&&+T.pvm>0)L.push(['❤️ PV',`${T.pv}/${T.pvm}${+T.pvt>0?` (+${T.pvt} temp.)`:''}`]);
  if(mostraPM&&+T.pmm>0)L.push(['🔷 PM',`${T.pm}/${T.pmm}${+T.pmt>0?` (+${T.pmt} temp.)`:''}`]);
  if(+T.desl>0)L.push(['👟 Deslocamento',T.desl+' m']);
  if(ve&&d){
   ['fort','refl','vont'].forEach(k=>{if(d.sk[k])L.push(['🎲 '+SKN(k),sg(d.sk[k].tot)])});
   if(d.rd!=null&&+d.rd>0)L.push(['🛡 RD',d.rd]);if(typeof rdtTxt=='function'&&rdtTxt(d))L.push(['🛡 RD por tipo',rdtTxt(d)]);if(typeof rescTxt=='function'&&rescTxt(d))L.push(['🛡 Resistência condicional',rescTxt(d)])}
  L.push(['📏 Tamanho',(+T.tam||1)+' q']);
  const linhas=L.map(r=>`<div class="vtm-lin"><span>${r[0]}</span><b>${esc(String(r[1]))}</b></div>`).join('');
  fecha();
  VM.el=document.createElement('div');VM.el.id='vtm';VM.el.className='vtm-card';document.body.appendChild(VM.el);
  VM.el.innerHTML=`<div class="vtm-tit">🔍 ${esc(nomeT(T))}</div>${linhas||'<div class="vtm-rot">Nada visível para você neste token.</div>'}<div class="vtm-sep"></div><button class="vtm-i" data-vtmc><span class="vtm-ic">📣</span><span class="vtm-tx">Enviar ao chat</span></button>`;
  const w=VM.el.offsetWidth,h=VM.el.offsetHeight;VM.el.style.left=Math.max(6,Math.min(x,innerWidth-w-6))+'px';VM.el.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+'px';
  VM.el.querySelector('[data-vtmc]').onclick=()=>{
   fecha();
   publica([{titulo:'🔍 Analisar: '+nomeT(T),formula:L.map(r=>r[0].replace(/^\S+\s/,'')+' '+r[1]).join(' · '),detalhe:'',total:'—',cls:''}])}}

 /* ---------- aplicar dano / cura no token (e na ficha ligada) ---------- */
 function pvMuda(id,qtd,modo,extra,col){
  qtd=Math.max(0,Math.floor(+qtd||0));
  if(!VT.tokens||!VT.tokens.length||!VT.mesa){toast('Abra o VTT na mesa deste token para aplicar dano.');return false}
  const t=VT.tokens.find(x=>x.id==id);
  if(!t){toast('Esse token não está na mesa aberta agora (ou foi removido).');return false}
  if(!vtPodePV(t)){toast(t.owner?'Você não pode aplicar dano/cura neste token.':'Este token é do mestre: ele precisa liberar “Jogadores podem aplicar dano/cura” na ficha do token.');return false}
  if(modo!='cura'&&window.vtmReage){const R=vtmReage(t,qtd,extra);qtd=R.qtd;extra=R.nota}
  const pv0=vtN(t.pv,0),pvt0=vtN(t.pvt,0),max=vtN(t.pvm,0);let pv=pv0,pvt=pvt0,tx;
  if(modo=='cura'){pv=max>0?Math.max(pv0,Math.min(max,pv0+qtd)):pv0+qtd;tx='foi curado'}
  else{let r=qtd;const a=Math.min(pvt,r);pvt-=a;r-=a;pv-=r;tx='sofreu dano'}
  if(pvt!=pvt0)vtAplica('pvt',pvt,id);
  if(pv!=pv0)vtAplica('pv',pv,id);
  VT.mfH='';try{vtMF()}catch(e){}vtPainel(true);vtDraw();
  const oculto=t.hPV||t.hN,nome=nomeT(t),cai=modo!='cura'&&max>0&&pv<=0;
  if(cai&&pv0>0&&window.vtmQueda)setTimeout(()=>vtmQueda(t),0);
  const parte={titulo:`${modo=='cura'?'✚':'💥'} ${nome} ${tx}`+(extra?` (${extra})`:'')+(cai?' — caiu a 0 PV ou menos!':''),formula:oculto?'':`PV ${pv0} → ${pv}${pvt0!=pvt?` · temp. ${pvt0} → ${pvt}`:''}`,detalhe:'',total:(modo=='cura'?'+':'−')+qtd,cls:modo=='cura'?'':'fail'};
  /* com "col" (lista), quem chamou publica tudo junto num só aviso do chat e dá o toast */
  if(Array.isArray(col)){col.push(parte);return true}
  if(typeof chPublicaGrupo=='function')chPublicaGrupo([parte]);
  toast(`${modo=='cura'?'✚':'💥'} ${nome}: ${qtd} ${modo=='cura'?'de cura':'de dano'}`);
  return true}
 window.vtmPvMuda=pvMuda;

 /* ---------- botões dentro do chat ---------- */
 /* RD aplicável a um dano: geral + a do tipo do dano (ou a Mágica, se o dano for mágico). Tipos diferentes não se somam entre si: vale a maior. Inclui efeitos temporários do token */
/* RD de uma ameaça (sem ficha): vem do texto de defesas, ex.: “redução de dano 10/mágico”. O “/tipo” = a RD não vale contra aquele tipo (ou contra dano mágico, se for “/mágico”). */
function rdAmeacaRD(t){if(!t||t.am==null||!window.AMF||!AMF.length)return null;const a=AMF.find(x=>x.id==t.am);if(!a)return null;const m=String(a.dx||'').match(/redu[cç][aã]o de dano\s*(\d+)(?:\s*\/\s*([^,;.\n]+))?/i);return m?{v:+m[1],ex:(m[2]||'').trim()}:null}
function rdDe(id,ac){const t=VT.tokens&&VT.tokens.find(x=>x.id==id),f=t&&vtFicha(t),d=f&&deriv(f),R={tot:0,ger:0,tip:0,k:'',ex:''};
 const ef=a=>window.VX&&VX.efxSoma?VX.efxSoma(t,f,a):0,k=typeof rdTipoDe=='function'?rdTipoDe(ac&&ac.tp):'',magico=!!(ac&&ac.mg)||k=='magico';
 R.k=k;
 if(!d){const th=rdAmeacaRD(t);if(!th)return R;const exK=th.ex?rdTipoDe(th.ex):'';const ignora=!!exK&&(exK==k||(exK=='magico'&&magico));
  R.ex=th.ex;R.ger=ignora?0:Math.max(0,Math.floor(th.v+ef('rd')));R.tot=R.ger;return R}
 const T=d.rdt||{};
 R.ger=Math.max(0,Math.floor((+d.rd||0)+ef('rd')));
 const c=[0];if(k)c.push((T[k]||0)+ef('rd:'+k));if(ac&&(ac.mg||k=='magico'))c.push((T.magico||0)+ef('rd:magico'));
 R.tip=Math.max(0,Math.floor(Math.max(...c)));R.tot=R.ger+R.tip;return R}
 /* desconta da RD o que o ataque ignora (Punhos de Adamante, Romper Resistências, Golpe Demolidor) */
 const rdIg=(R,ig)=>{R.ign=Math.min(R.tot,ig||0);R.tot-=R.ign;return R};
 window.vtmRD=(id,ac)=>rdDe(id,ac);
  window.vtmChatBtns=function(ac,m,i){
  if(!ac||ac.k!='dano')return '';
  const key=(m.id||'x')+':'+i,ap=VM.aplicados.has(key),v=+ac.v||0,R=rdIg(rdDe(ac.t,ac),ac.ig),rd=R.tot;
  const b=(a,tx,ti)=>`<button class="vtm-cb${ap?' ok':''}" data-vtma="${a}" data-t="${esc(ac.t)}" data-v="${v}" data-tp="${esc(ac.tp||'')}" data-mg="${ac.mg?1:0}" data-ig="${+ac.ig||0}" data-k="${esc(key)}" title="${esc(ti)}">${tx}</button>`;
  return `<div class="vtm-cbs"><span class="vtm-alvo">🎯 ${esc(ac.n||'alvo')}</span>${b('dano',`💥 −${v}`,'Aplica o dano (PV temporário primeiro)')}${b('meio',`½ −${Math.floor(v/2)}`,'Metade do dano (ex.: teste de resistência)')}${rd?b('rd',`🛡 −${Math.max(0,v-rd)}`,`Desconta RD ${rd} do alvo (geral ${R.ger}${R.tip?` + do tipo ${R.tip}`:''})`):''}${b('cura',`✚ +${v}`,'Cura esse valor')}${ap?'<small class="vtm-ap">✔ aplicado</small>':''}</div>`};
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-vtma]');if(!b)return;
  e.preventDefault();
  const a=b.dataset.vtma,id=b.dataset.t,v=+b.dataset.v||0,k=b.dataset.k;
  if(VM.aplicados.has(k)&&!confirm('Este dano já foi aplicado por você. Aplicar de novo?'))return;
  let ok=false;
  if(a=='dano')ok=pvMuda(id,v,'dano');
  else if(a=='meio')ok=pvMuda(id,Math.floor(v/2),'dano','metade');
  else if(a=='rd'){const R=rdIg(rdDe(id,{tp:b.dataset.tp,mg:b.dataset.mg=='1'}),+b.dataset.ig);ok=pvMuda(id,Math.max(0,v-R.tot),'dano','RD '+R.tot+(R.tip?' = geral '+R.ger+' + tipo '+R.tip:'')+(R.ign?', ignorou '+R.ign:''))}
  else if(a=='cura')ok=pvMuda(id,v,'cura');
  if(ok){VM.aplicados.add(k);if(typeof chRender=='function')chRender()}});
 /* ---------- 💀 / 💚 em CADA resultado de rolagem do chat: aplica o valor no token SELECIONADO ----------
    💚 cura na hora. 💀 abre um quadro: valor (editável), TIPO DE DANO, “descontar RD do alvo” e ½ (metade).
    O resultado vai para o chat (“💥 X sofreu dano (fogo, RD 2)”). Só o mestre ou o dono do token aplica. */
 const RB_K='arton_rb_v1',rbLer=()=>{try{return Object.assign({tp:'',rd:false},JSON.parse(localStorage.getItem(RB_K)||'null')||{})}catch(e){return {tp:'',rd:false}}};
 const rbGrava=o=>{try{localStorage.setItem(RB_K,JSON.stringify(o))}catch(e){}};
 window.vtmRollBtns=function(p,m,i){
  if(!p||/^(💥|✚)/.test(p.titulo||''))return '';
  const s=String(p.total==null?'':p.total).replace(/[−–]/g,'-').trim();if(!/^-?\d+$/.test(s))return '';
  const v=parseInt(s,10);if(!(v>0))return '';
  return `<span class="vtm-rb"><button type="button" data-vtrb="d" data-v="${v}" data-ig="${typeof rmIgTx=='function'?rmIgTx(p.titulo+' '+p.detalhe):0}" title="Aplicar ${v} como DANO no token selecionado (escolhe o tipo de dano) — com vários tokens marcados (Shift + clique), vale para todos" aria-label="Aplicar como dano">💀</button><button type="button" data-vtrb="c" data-v="${v}" title="Curar ${v} PV no token selecionado — com vários tokens marcados (Shift + clique), cura todos" aria-label="Aplicar como cura">💚</button></span>`};
 function rbFecha(){const e=document.getElementById('vtrbp');if(e)e.remove()}
 function rbQuadro(t,v,bt){
  rbFecha();const ig=+bt.dataset.ig||0,L=Array.isArray(t)?t:[t],multi=L.length>1,S=rbLer(),tipos=(typeof RDT!='undefined'?RDT:[['corte','Corte'],['perf','Perfuração'],['impacto','Impacto'],['fogo','Fogo'],['frio','Frio'],['eletr','Eletricidade'],['acido','Ácido'],['luz','Luz'],['trevas','Trevas'],['essencia','Essência'],['psiq','Psíquico'],['magico','Mágico']]);
  const d=document.createElement('div');d.id='vtrbp';d.className='vtm-rbp';d.setAttribute('role','dialog');
  d.innerHTML=`<div class="vtm-tit">💀 Dano em <b>${multi?L.length+' tokens':esc(nomeT(L[0]))}</b></div>
   ${multi?`<div class="vtm-rbm">${L.map(x=>esc(nomeT(x))).join(', ')}</div>`:''}
   <label>Valor <input type="number" min="0" id="rbv" value="${v}" inputmode="numeric"></label>
   <label>Tipo de dano <select id="rbt"><option value="">— sem tipo —</option>${tipos.map(([k,n])=>`<option value="${esc(n)}"${S.tp==n?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
   <label class="chk"><input type="checkbox" id="rbr"${S.rd?' checked':''}> Descontar RD do alvo <small id="rbrv"></small></label>
   <div id="rbrl" class="vtm-rbm"></div>
   <div class="vtm-rbb"><button type="button" class="pri" data-rb="ap">💥 Aplicar</button><button type="button" data-rb="meio" title="Metade do valor (ex.: teste de resistência), depois a RD">½ Metade</button><button type="button" data-rb="x">Cancelar</button></div>`;
  document.body.appendChild(d);
  const q=k=>d.querySelector(k),rdLinhas=()=>{const n=q('#rbt').value,mg=n=='Mágico',usaRd=q('#rbr').checked,v0=Math.max(0,Math.floor(+q('#rbv').value||0));
    return L.map(x=>{const R=rdIg(rdDe(x.id,{tp:n,mg}),ig),sofre=usaRd?Math.max(0,v0-R.tot):v0;
      return `<div class="rbl">${esc(nomeT(x))}: RD <b>${R.tot}</b>${R.tip?` <small>(geral ${R.ger} + tipo ${R.tip})</small>`:''}${R.ex?` <small>(exceção: /${esc(R.ex)})</small>`:''}${R.ign?` <small>(ignorando ${R.ign})</small>`:''} → sofre <b>${sofre}</b></div>`}).join('')},
   rdTx=()=>{q('#rbrl').innerHTML=rdLinhas();q('#rbrv').textContent=''};
  rdTx();q('#rbt').onchange=rdTx;q('#rbv').oninput=rdTx;q('#rbr').onchange=rdTx;
  const r=bt.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight;
  d.style.left=Math.max(6,Math.min(r.left-w+r.width,innerWidth-w-6))+'px';d.style.top=Math.max(6,Math.min(r.bottom+6,innerHeight-h-6))+'px';
  const aplica=meio=>{const v0=Math.max(0,Math.floor(+q('#rbv').value||0)),tp=q('#rbt').value,usaRd=q('#rbr').checked,col=[];let ok=0,tot=0;
   rbGrava({tp,rd:usaRd});
   L.forEach(x=>{let n=v0;const R=rdIg(rdDe(x.id,{tp,mg:tp=='Mágico'}),ig),ex=[];
    if(tp)ex.push(tp.toLowerCase());if(meio){n=Math.floor(n/2);ex.push('metade')}
    if(usaRd&&R.tot){n=Math.max(0,n-R.tot);ex.push('RD '+R.tot)}
    if(pvMuda(x.id,n,'dano',ex.join(', '),col)){ok++;tot=n}});
   if(!ok)return;
   if(typeof chPublicaGrupo=='function')chPublicaGrupo(col);
   toast(multi?`💥 Dano aplicado em ${ok} token(s)`:`💥 ${nomeT(L[0])}: ${tot} de dano`);rbFecha()};
  d.addEventListener('click',e=>{const b=e.target.closest('[data-rb]');if(!b)return;const a=b.dataset.rb;if(a=='x')rbFecha();else aplica(a=='meio')});
  d.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();aplica(false)}if(e.key=='Escape')rbFecha();e.stopPropagation()});
  setTimeout(()=>{const x=q('#rbv');if(x){x.focus();x.select()}},30)}
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-vtrb]');if(!b)return;e.preventDefault();e.stopPropagation();
  const v=+b.dataset.v||0;
  if(!VT.tokens||!VT.tokens.length){toast('Abra o VTT da mesa e selecione um token para aplicar.');return}
  /* alvos: todos os tokens marcados (Shift + clique / laço); sem seleção múltipla, só o token selecionado */
  let T=window.VX&&VX.selecionados?VX.selecionados():[];
  if(!T.length){const u=VT.sel?VT.tokens.find(x=>x.id==VT.sel):null;if(u)T=[u]}
  if(!T.length){toast('Selecione um token no mapa (clique nele; Shift + clique para vários) para aplicar dano ou cura.');return}
  const P=T.filter(x=>vtPodePV(x));
  if(!P.length){toast('Este token é do mestre: ele precisa liberar “Jogadores podem aplicar dano/cura” na ficha do token.');return}
  if(P.length<T.length)toast('Alguns tokens marcados são do mestre e não foram liberados: aplicando só nos '+P.length+' permitidos.');
  if(b.dataset.vtrb=='c'){
   const col=[];let ok=0;P.forEach(x=>{if(pvMuda(x.id,v,'cura',undefined,col))ok++});
   if(ok){if(typeof chPublicaGrupo=='function')chPublicaGrupo(col);toast(ok>1?`✚ Cura aplicada em ${ok} token(s)`:`✚ ${nomeT(P[0])}: ${v} de cura`)}}
  else rbQuadro(P,v,b)});
 document.addEventListener('pointerdown',e=>{const p=document.getElementById('vtrbp');if(p&&!p.contains(e.target)&&!(e.target.closest&&e.target.closest('[data-vtrb]')))rbFecha()},true);
})();
