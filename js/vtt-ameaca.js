/* ============================================================
   🐉 AMEAÇA NO VTT — o mestre adiciona criaturas de "Ameaças de Arton" e do "Bestiário de Arton" (AMF) à mesa
   • Botão "🐉 Ameaça" na barra do VTT (só mestre; em mesa pessoal, o dono) e, no botão direito do mapa vazio,
     "🐉 Ameaça aqui…". Abre uma janela com busca, ND, tipo e quantidade.
   • O token nasce com nome, PV, PM, Defesa, deslocamento e tamanho da ficha da criatura (campo `am` = id em AMF).
     Opções: começar oculto, ocultar PV/PM, ocultar o nome, numerar (Goblin 1, 2, 3…) e entrar na iniciativa (rolada).
   • Selecionando o token, o painel lateral (só o mestre) mostra só o que é do token (nome, tamanho, ocultar…)
     e o botão da mini ficha; PV/PM, testes, ataques e ficha do livro ficam na mini ficha.
   • Botão direito num token-ameaça: ⚔️ Atacar (usa os ataques da ficha do livro, compara com a Defesa do alvo)
     — ver js/vtt-menu.js. Nada muda no Supabase: `am`/`imod` viajam dentro dos dados do token.
   • 📜 MINI FICHA da ameaça (janela arrastável/redimensionável; duplo clique no token ou botão no painel): PV/PM/Defesa
     editáveis, dano/cura, testes (Iniciativa, Percepção, Fort/Ref/Von e todas as perícias), ataques, HABILIDADES com botão
     para rolar cada dado do texto (“4d6 ácido”) e para gastar o custo em PM, e o 💎 TESOURO (Padrão/Metade/Dobro/Nenhum do
     livro) sorteado pelas tabelas 8-1/8-2 do Escudo do Mestre (js/mestre.js) — o resultado vai para o chat da mesa.
   Carrega DEPOIS de vtt.js, vtt-menu.js, mestre.js e ameacas-aba.js.
   ============================================================ */
(function(){
 if(typeof VT=='undefined'||typeof AMF=='undefined')return;
 const KEY='arton_vtt_ameaca';
 const AM={q:'',lv:'',nd:'',tp:'',qtd:1,lim:40,aberta:{},pos:null,
  opt:{oculto:true,hN:true,hNome:false,hDef:true,num:true,ini:false}};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.opt)Object.assign(AM.opt,s.opt)}catch(e){}
 const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify({opt:AM.opt}))}catch(e){}};
 /* foto da criatura: guardada neste navegador por ameaça e aplicada aos tokens novos dela */
 const FKEY='arton_vtt_ameaca_fotos';
 const fotos=()=>{try{return JSON.parse(localStorage.getItem(FKEY)||'{}')||{}}catch(e){return {}}};
 const fotoDe=id=>fotos()[id]||'';
 const fotoSalva=(id,img)=>{const f=fotos();if(img)f[id]=img;else delete f[id];try{localStorage.setItem(FKEY,JSON.stringify(f))}catch(e){toast('Sem espaço para guardar a foto neste navegador.')}};
 const gm=()=>typeof vtGmI=='function'&&vtGmI();
 const por=id=>{if(!window.AMF_OK&&window.carregaAmeacas){carregaAmeacas().catch(()=>{});return null}return AMF.find(a=>a.id==id)||null};
 const nm=s=>{const v=parseFloat(String(s==null?'':s).replace(/[–−]/g,'-').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return isFinite(v)?v:0};
 const sg=n=>(n>=0?'+':'')+n;
 const lb=s=>String(s||'').replace(/[:;#()]/g,'').trim().slice(0,40);
 const TAM={'Minúsculo':.5,'Pequeno':1,'Médio':1,'Grande':2,'Enorme':3,'Colossal':4};
 const tamDe=a=>TAM[(a.t.match(/(Minúsculo|Pequeno|Médio|Grande|Enorme|Colossal)\s*$/)||[])[1]]||1;
 /* voo e natação do bestiário (“9m (6q), voo 15m (10q)”): 0 = não tem */
 const deslEsp=(a,re)=>{const m=String(a.ds||'').match(re);return m?nm(m[1]):0};
 const deslDe=a=>{const seg=String(a.ds||'').split(',').map(s=>s.trim());const p=seg.find(s=>/^\d/.test(s))||seg[0]||'';const m=p.match(/(\d+(?:[.,]\d+)?)\s*m\b/);return m?nm(m[1]):9};
 const ndv=s=>typeof amxNdv=='function'?amxNdv(s):nm(s);

 /* ---------- ataques lidos do texto da ficha ---------- */
 const DADO=/\d+d\d+(?:\s*[+\-−–]\s*\d+)?/g;
 function atqs(a){
  if(a._atq)return a._atq;const out=[];
  (a.aq||[]).forEach(s=>{
   s=String(s).replace(/^(Corpo a Corpo|À Distância)\s*(\[[^\]]*\])?\s*/i,'').split(/\.\s+(?=[A-ZÀ-Ý…])/)[0];
   const re=/([^()]*?)\s*(?:[x×]\s*(\d)\s*)?([+\-–−]\d+)\s*(?:\(([^)]*)\))?/g;let m;
   while((m=re.exec(s))){
    if(m[0]==='')break;
    const nome=m[1].replace(/^[\s,.;]*(?:e|ou)?\s+/i,'').replace(/[\s,.;]+$/,'').trim()||'Ataque',par=m[4]||'';
    const ds=(par.match(DADO)||[]).map(x=>x.replace(/\s+/g,'').replace(/[−–]/g,'-')),rest=par.replace(DADO,' ');
    const mg=rest.match(/\b(1[5-9])\b/),mu=rest.match(/[x×]\s*(\d)/),q=m[2]?+m[2]:1;
    out.push({n:nome+(q>1?` (×${q})`:''),bAtq:+m[3].replace(/[–−]/,'-'),critA:mg?+mg[1]:20,critM:mu?Math.max(2,+mu[1]):2,danoF:ds.join(' ; '),tdano:''})}});
  return a._atq=out}
 /* usado por js/vtt-menu.js (botão direito → Atacar) */
 window.vtAmTem=t=>gm()&&!!(t&&t.am&&por(t.am));
 window.vtAmAtqs=t=>{const a=t&&t.am?por(t.am):null;return a?atqs(a):[]};
 window.vtAmSave=(t,k)=>{const a=t&&t.am?por(t.am):null;return a&&a[k]!=null&&a[k]!==''?nm(a[k]):null};   /* k: fo | re | vo (usado pelo dano em área do VTT) */

 /* ---------- rolagens no chat da mesa ---------- */
 function pub(ps,nome){
  try{const cid=typeof chMesaCid=='function'?chMesaCid():null;
   if(cid&&CH.vis!='eu')chEnvia('roll',ps,'',CH.vis=='gm',nome);else chLocal(ps,'',{personagem:nome})}
  catch(e){try{chLocal(ps,'')}catch(_){}}}
 function rola(t,rot,txt){
  let ps;try{ps=dxLinha(`${lb(t.hNome&&!vtVe(t)?'???':t.nome)} — ${lb(rot)}: ${txt}`)}catch(e){toast('⚠️ '+e.message);return}
  if(!ps||!ps.length)return;pub(ps,t.nome||'Ameaça')}

 /* ---------- criar os tokens ---------- */
 function cria(a,n){
  const ids=[],ex=VT.tokens.filter(t=>t.am==a.id).length,tam=tamDe(a);
  const r=$('vtcv').getBoundingClientRect(),S=vtS();
  const x0=AM.pos?AM.pos.x:Math.floor((r.width/2-VT.px)/S),y0=AM.pos?AM.pos.y:Math.floor((r.height/2-VT.py)/S);
  const passo=Math.max(1,Math.ceil(tam)),porLinha=Math.max(1,Math.floor(6/passo));
  for(let i=0;i<n;i++){
   const num=AM.opt.num&&(n>1||ex>0)?' '+(ex+i+1):'';
   const t=vtNovo({nome:a.n+num,am:a.id,img:fotoDe(a.id),imod:nm(a.ini),cor:'#c0392b',tam,x:x0+(i%porLinha)*passo,y:y0+Math.floor(i/porLinha)*passo,
    pv:nm(a.pv),pvm:nm(a.pv),pm:nm(a.pm),pmm:nm(a.pm),def:nm(a.df),desl:deslDe(a),deslV:deslEsp(a,/voo\s*(\d+(?:[.,]\d+)?)\s*m\b/i),deslN:deslEsp(a,/nata[cç][aã]o\s*(\d+(?:[.,]\d+)?)\s*m\b/i),
    oculto:!!AM.opt.oculto,hN:!!AM.opt.hN,hNome:!!AM.opt.hNome,hDef:!!AM.opt.hDef,owner:null});
   ids.push(t.id)}
  if(AM.opt.ini){
   const rs=[];ids.forEach(id=>{const t=VT.tokens.find(x=>x.id==id);if(t){const d=dR(20),m=nm(a.ini);t.ini=d+m;rs.push({t,d,m});vtSalvaT(t,true)}});if(typeof vtIniPub=='function')vtIniPub(rs);
   vtIniAdd(ids);vtIniOrdena()}
  vtPainel();vtDraw()}

 /* ---------- janela de escolha ---------- */
 const win=()=>$('vtam');
 const resumo=a=>`ND ${esc(a.nd)} · ${esc(a.t)} · PV ${esc(a.pv)} · Def ${esc(a.df)} · ${(typeof AMLV!='undefined'&&AMLV[a.lv||'Ameaças de Arton'])||'AA'}${a.cust?'':' p. '+esc(a.p)}`;
 function lista(){
  const q=typeof norm=='function'?norm(AM.q.trim()):AM.q.trim().toLowerCase();
  let r=AMF.filter(a=>!amOculta(a)&&(!AM.lv||(a.lv||'Ameaças de Arton')===AM.lv)&&(!AM.nd||a.nd===AM.nd)&&(!AM.tp||(typeof amxTipo=='function'?amxTipo(a.t):a.t)===AM.tp)&&(!q||q.split(' ').every(w=>(a._b||(a._b=(typeof norm=='function'?norm:s=>s.toLowerCase())([a.n,a.t,a.g,a.lv||'Ameaças de Arton'].join(' ')))).includes(w))));
  return r.sort((a,b)=>ndv(a.nd)-ndv(b.nd)||a.n.localeCompare(b.n,'pt'))}
 function monta(){
  if(win())return;const t=$('vtt');if(!t)return;
  const w=document.createElement('div');w.id='vtam';w.hidden=true;
  w.innerHTML=`<div class="vtamc" role="dialog" aria-label="Adicionar ameaça ao mapa"><div class="vtamh"><b>🐉 Adicionar ameaça ao mapa</b><span class="grow"></span><button type="button" data-vtam="fechar" title="Fechar (Esc)">✕</button></div><div id="vtamb"></div></div>`;
  t.appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>{if(k=='keydown'&&e.key=='Escape'){fecha();e.stopPropagation();return}e.stopPropagation()}));
  w.addEventListener('pointerdown',e=>{if(e.target===w)fecha()})}
 function fecha(){const w=win();if(w)w.hidden=true;AM.pos=null}
 function abre(pos){
  if(!gm())return;monta();AM.pos=pos||null;const w=win();if(!w)return;w.hidden=false;desenha();
  const q=$('vtam-q');if(q)setTimeout(()=>q.focus(),30)}
 window.vtAmAbre=function(p){if(!window.AMF_OK&&window.carregaAmeacas){carregaAmeacas().then(()=>abre(p)).catch(()=>{});return}return abre(p)};
 window.vtAmRedesenha=()=>{const w=win();if(w&&!w.hidden)desenha()};
 function desenha(foco){
  const b=$('vtamb');if(!b)return;
  const tps=[...new Set(AMF.map(a=>typeof amxTipo=='function'?amxTipo(a.t):a.t))].sort(),nds=[...new Set(AMF.map(a=>a.nd))].sort((a,b)=>ndv(a)-ndv(b));
  const r=lista(),sh=r.slice(0,AM.lim),sel=(id,lab,vals,cur)=>`<select id="${id}" aria-label="${lab}"><option value="">${lab}</option>${vals.map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('')}</select>`;
  const ck=(k,l,tt)=>`<label class="chk"${tt?` title="${tt}"`:''}><input type="checkbox" data-vtam-o="${k}"${AM.opt[k]?' checked':''}> ${l}</label>`;
  b.innerHTML=`<div class="vtamf"><input id="vtam-q" type="search" placeholder="🔎 Nome, tipo, capítulo…" value="${esc(AM.q)}" aria-label="Buscar ameaça">${sel('vtam-lv','Todos os livros',[...new Set(AMF.map(a=>a.lv||'Ameaças de Arton'))],AM.lv)}${sel('vtam-nd','Qualquer ND',nds,AM.nd)}${sel('vtam-tp','Qualquer tipo',tps,AM.tp)}</div>
  <div class="vtamo"><label class="vtamq">Quantidade <input id="vtam-qtd" type="number" min="1" max="20" value="${AM.qtd}"></label>
   ${ck('oculto','🙈 Começar oculto dos jogadores','Mostre depois com a tecla H ou no painel do token')}${ck('hN','PV/PM ocultos','Os jogadores não veem os números de PV/PM')}${ck('hNome','Nome oculto (???)')}${ck('hDef','Defesa oculta dos jogadores','Os jogadores veem ? no lugar da Defesa (você continua vendo)')}${ck('num','Numerar (Orc 1, 2…)')}${ck('ini','⚔️ Entrar na iniciativa (rolada)','d20 + Iniciativa da ficha da ameaça')}</div>
  <p class="mut vtamn">${r.length} ameaça(s)${r.length>sh.length?` — mostrando ${sh.length}`:''}. O token entra no centro da tela${AM.pos?' (no ponto onde você clicou)':''}; depois é só arrastar.</p>
  <div class="vtaml">${sh.map(a=>`<div class="vtamr"><div class="vtami"><b>${esc(a.n)}</b><small>${resumo(a)}</small></div>
   <div class="vtamx"><button type="button" data-vtam="ver" data-id="${a.id}" title="Ver a ficha">${AM.aberta[a.id]?'▾':'▸'}</button><button type="button" class="pri" data-vtam="add" data-id="${a.id}" title="Adicionar ao mapa">＋ Adicionar</button></div>
   ${AM.aberta[a.id]&&typeof amxFicha=='function'?`<div class="vtamfc">${amxFicha(a)}</div>`:''}</div>`).join('')||'<p class="mut">Nenhuma ameaça encontrada.</p>'}
   ${r.length>sh.length?'<button type="button" data-vtam="mais">Mostrar mais</button>':''}</div>`;
  if(foco){const q=$('vtam-q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}}

 /* ---------- perícias e habilidades lidas do texto ---------- */
 function pericias(a){
  const out=[];String(a.pe||'').replace(/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ ()]*?)\s*([+\-–−]\d+)(?:\s*\(([^)]*)\))?/g,(m,n,b,x)=>{
   n=n.replace(/^[\s,;.()]+|[\s,;.]+$/g,'');if(!n)return m;out.push({n,b:nm(b),x:(x||'').trim()});return m});
  return out}
 function habs(a){
  return (a.hb||[]).map(([t,x],i)=>{
   const m=String(t||'').match(/^(.*?)\s*\(([^)]*)\)\s*$/),nome=m?m[1].trim():String(t||'').trim(),meta=m?m[2].trim():'';
   const pm=(meta.match(/(\d+)\s*PM/i)||[])[1],dados=[];
   String(x||'').replace(/(\d+d\d+(?:\s*[+\-−–]\s*\d+)?)((?:\s+pontos\s+de)?\s+(?:dano(?:\s+de)?\s+|de\s+)[a-zà-ÿ]+)?/gi,(mm,d,ctx)=>{
    if(dados.length<5){const tp=((ctx||'').match(/([a-zà-ÿ]+)\s*$/i)||[])[1]||'';dados.push({d:d.replace(/\s+/g,'').replace(/[−–]/g,'-'),tp:/^(dano|pontos|de)$/i.test(tp)?'':tp})}return mm});
   const cd=(String(x||'').match(/CD\s*(\d+)/)||[])[1];
   return {i,nome,meta,pm:pm?+pm:0,dados,cd:cd?+cd:0,x:String(x||'')}})}
 const modTes=a=>{const m=String(a.ts||'').match(/^\s*(Nenhum|Padrão|Metade|Dobro)/i);return m?({nenhum:'nenhum',padrão:'padrao',metade:'metade',dobro:'dobro'})[m[1].toLowerCase()]:'nenhum'};
 const LMOD={nenhum:'nenhum',padrao:'padrão',metade:'metade',dobro:'dobro'};
 function sorteia(t){
  const a=t&&t.am?por(t.am):null;if(!a)return;
  if(typeof msTesouro!='function'||typeof msLog!='function'){toast('A tabela de tesouro (Escudo do Mestre) não está carregada.');return}
  const mod=modTes(a),h=msTesouro(a.nd,mod);if(!h){toast('Sem tabela de tesouro para ND '+a.nd);return}
  const extra=String(a.ts||'').replace(/^\s*(Nenhum|Padrão|Metade|Dobro)\.?\s*/i,'').replace(/^(mais|e)\s+/i,'').trim();
  const html=`🐉 <b>${esc(vtNm(t))}</b> — ${h}`+(extra?`<p>➕ <b>Também no livro:</b> ${esc(extra)}</p>`:'');
  msLog(html);
  wins().filter(w=>w._tid==t.id).forEach(w=>{w._tes=html;desenhaMF(w)})}
 window.vtAmTesouro=sorteia;

 /* ---------- mini ficha (janela) ---------- */
 /* várias mini-fichas de ameaça ao mesmo tempo: cada janela (.vtamfw) guarda o seu token (_tid), o tesouro sorteado (_tes) e a sua posição/tamanho (_sf).
    A 1ª janela usa VT.ui.amf (lembrada entre sessões); as outras começam em cascata. */
 const SF=VT.ui.amf=Object.assign({x:130,y:80,w:430,h:0,min:false},VT.ui.amf&&typeof VT.ui.amf=='object'?VT.ui.amf:{});
 if(!window.vtTopo){let n=20;window.vtTopo=()=>++n}
 const MAXMF=6;
 const wins=()=>[...document.querySelectorAll('.vtamfw')];
 const tokMF=w=>VT.tokens.find(x=>x.id==(w&&w._tid))||null;
 function aplicaMF(w){if(!w||!w.parentElement)return;const S=w._sf,pr=w.parentElement.getBoundingClientRect();if(!pr.width||!pr.height)return;
  S.w=Math.min(Math.max(300,+S.w||430),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,+S.x||0),Math.max(0,pr.width-Math.min(S.w,pr.width)));S.y=Math.min(Math.max(0,+S.y||0),Math.max(0,pr.height-48));
  w.style.left=S.x+'px';w.style.top=S.y+'px';w.style.width=S.w+'px';
  w.style.height=S.min||!S.h?'':Math.min(Math.max(200,S.h),Math.max(200,pr.height-S.y-8))+'px';w.classList.toggle('min',!!S.min);
  const m=w.querySelector('[data-vtam="mfmin"]');if(m){m.textContent=S.min?'▢':'▁';m.title=S.min?'Restaurar':'Minimizar'}}
 const salvaUI=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 function criaMF(){
  const t=$('vtt');if(!t)return null;const w=document.createElement('div');w.className='vtamfw';
  const ex=wins();w._sf=ex.length?{x:SF.x+28*ex.length,y:SF.y+28*ex.length,w:SF.w,h:SF.h,min:false}:SF;
  w.innerHTML=`<div class="vtamfh" title="Arraste para mover · duplo clique minimiza"><b class="vtamwt">🐉 Ameaça</b><span class="grow"></span><button type="button" data-vtam="mfmin" title="Minimizar">▁</button><button type="button" data-vtam="mfx" title="Fechar">✕</button></div><div class="vtamwc"></div><span class="vtamfz" title="Arraste para redimensionar"></span>`;
  t.appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  const salva=()=>{if(w._sf===SF)salvaUI()};
  w.addEventListener('pointerdown',e=>{
   w.style.zIndex=window.vtTopo();
   if(e.target.closest('.vtamfz')){e.preventDefault();const x0=e.clientX,y0=e.clientY,W0=w.offsetWidth,H0=w.offsetHeight;
    const mv=ev=>{w._sf.w=W0+ev.clientX-x0;w._sf.h=H0+ev.clientY-y0;w._sf.min=false;aplicaMF(w)},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);salva()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
   if(e.target.closest('.vtamfh')&&!e.target.closest('button')){const r=w.getBoundingClientRect(),pr=w.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
    const mv=ev=>{w._sf.x=ev.clientX-dx-pr.left;w._sf.y=ev.clientY-dy-pr.top;aplicaMF(w)},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);salva()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)}});
  w.addEventListener('dblclick',e=>{if(e.target.closest('.vtamfh')&&!e.target.closest('button')){w._sf.min=!w._sf.min;aplicaMF(w);salva()}});
  w.addEventListener('change',e=>{const el=e.target,k=el.dataset&&el.dataset.vtamfk;if(!k)return;const t=tokMF(w);if(!t||!vtPode(t))return;
   let v=nm(el.value);if(k=='pvt'||k=='pmt')v=Math.max(0,v);t[k]=v;vtSalvaT(t);vtDraw();vtPainel(true)});
  return w}
 function abreMF(t){
  if(!gm()||!t||!t.am)return;
  let w=wins().find(x=>x._tid==t.id);
  if(!w){const ex=wins();if(ex.length>=MAXMF)fechaMF(ex[0]);w=criaMF();if(!w)return;w._tid=t.id;w._tes=''}
  w.hidden=false;w._sf.min=false;w.style.zIndex=window.vtTopo();aplicaMF(w);desenhaMF(w)}
 window.vtAmMini=abreMF;
 function fechaMF(w){if(w)w.remove()}
 function desenhaMF(w){
  if(!w){wins().forEach(desenhaMF);return}
  const c=w.querySelector('.vtamwc');if(!c||w.hidden)return;const t=tokMF(w),a=t&&t.am?por(t.am):null;
  if(!t||!a){fechaMF(w);return}
  if(c.contains(document.activeElement)&&document.activeElement.matches('input'))return;
  const y=c.scrollTop,ft=w.querySelector('.vtamwt');if(ft)ft.textContent='🐉 '+(t.nome||a.n);
  const num=(k,l,ex)=>`<label>${l}<input type="number" data-vtamfk="${k}" value="${esc(t[k]==null?0:t[k])}" ${ex||''}></label>`;
  const bt=(k,tx,at,tt)=>`<button type="button" data-vtam="${k}" ${at||''}${tt?` title="${esc(tt)}"`:''}>${tx}</button>`;
  const A=atqs(a),P=pericias(a),H=habs(a),sv=[['Fort',a.fo],['Ref',a.re],['Von',a.vo]].filter(x=>x[1]);
  const hb=H.map(h=>{
   const dd=h.dados.map(d=>bt('hdado',`🎲 ${esc(d.d)}${d.tp?' '+esc(d.tp):''}`,`data-n="${esc(h.nome||a.n)}" data-d="${esc(d.d)}"`,'Rolar no chat')).join('');
   const us=h.pm>0?bt('husar',`🔷 Usar −${h.pm} PM`,`data-i="${h.i}"`,'Gasta o PM do token e avisa no chat'):'';
   return `<div class="vtamhb">${h.nome?`<b>${esc(h.nome)}</b>${h.meta?` <small class="mut">(${esc(h.meta)})</small>`:''}${h.cd?` <span class="vtamcd">CD ${h.cd}</span>`:''}`:''}<div class="vtamhx">${esc(h.x)}</div>${dd||us?`<div class="vtamrow">${us}${dd}</div>`:''}</div>`}).join('');
  const mod=modTes(a);
  const ok=!!t.img&&fotoDe(a.id)===t.img,foto=`<div class="vtamfoto"><div class="vtamimg">${(vtTArt(t)||t.img)?`<img src="${esc(vtTArt(t)||t.img)}" alt="Foto de ${esc(a.n)}" referrerpolicy="no-referrer">`:'<span>🐉</span>'}</div><div class="vtamrow vtamfb">${typeof tkBib=='function'?bt('tkbib','📚 Token','','Biblioteca de tokens do pacote T20 (arte completa)'):''}${bt('fotoarq','📁 Foto do aparelho')}${bt('fotolink','🔗 Link')}${t.img?bt('fotosave',ok?'✔ Salva p/ esta criatura':'💾 Usar nas próximas','','Guarda neste navegador e aplica aos tokens novos desta criatura'):''}${t.img||vtTArt(t)?bt('fototira','🗑'):''}</div></div>`;
  c.innerHTML=foto+`<div class="vtamfi"><small class="mut">ND ${esc(a.nd)} · ${esc(a.t)}${a.sn?' · '+esc(a.sn):''}${a.dx?' · '+esc(a.dx):''}${a.cust?'':' · p. '+a.p}</small></div>
  <div class="vtamfv">${num('pv','PV')}<label>PV máx.<input type="number" data-vtamfk="pvm" value="${esc(t.pvm)}"></label>${num('pvt','PV temp.','min="0"')}${t.pmm>0||t.pm>0?num('pm','PM')+`<label>PM máx.<input type="number" data-vtamfk="pmm" value="${esc(t.pmm)}"></label>`+num('pmt','PM temp.','min="0"'):''}${num('def','Defesa')}${num('desl','Desl. (m)','step="1.5"')}</div>
  <div class="vtamrow"><label class="vtamd">Valor <input class="vtamdelta" type="number" min="0" value="1"></label>${bt('mdano','💥 Dano')}${bt('mcura','💚 Cura')}${bt('mcheio','PV máx.','','PV voltam ao máximo')}${bt('rini',`🎲 Iniciativa ${esc(a.ini||'')}`)}</div>
  <details open><summary>🎲 Testes</summary><div class="vtamrow">${a.pc?bt('rper',`Percepção ${esc(a.pc)}`):''}${sv.map(([k,v])=>bt('rsv',`${k} ${esc(v)}`,`data-k="${k}" data-v="${esc(v)}"`)).join('')}${P.map(p=>bt('rsv',`${esc(p.n)} ${sg(p.b)}`,`data-k="${esc(p.n)}" data-v="${p.b}"`)+(p.x&&/[+\-–−]\d+/.test(p.x)?bt('rsv',`${esc(p.n)} <small>${esc(p.x)}</small>`,`data-k="${esc(p.n)}" data-v="${nm((p.x.match(/[+\-–−]\d+/)||[0])[0])}"`):'')).join('')}</div></details>
  ${A.length?`<details open><summary>⚔️ Ataques</summary><div class="vtamrow vtamcol">${A.map((w,i)=>bt('atq',`⚔️ ${esc(w.n)} <small>${sg(w.bAtq)}${w.danoF?' · '+esc(w.danoF):''} · ${w.critA<20?w.critA+'/':''}x${w.critM}</small>`,`data-i="${i}"`)).join('')}</div><small class="mut">Com alvo e Defesa: selecione este token e use o botão direito no alvo → ⚔️ Atacar.</small></details>`:''}
  <details open><summary>✨ Habilidades</summary>${hb||'<p class="mut">Sem habilidades.</p>'}</details>
  <details open><summary>💎 Tesouro</summary><p class="vtamts"><b>No livro:</b> ${esc(a.ts||'—')}</p>
   <div class="vtamrow">${bt('tes',`💎 Sortear tesouro <small>(ND ${esc(a.nd)} · ${LMOD[mod]})</small>`,'','Tabelas 8-1/8-2 do Escudo do Mestre; vai para o chat da mesa')}</div>${w._tes?`<div class="vtamres">${w._tes}</div>`:''}</details>
  <div class="vtamrow">${bt('copiar','📋 Copiar ficha')}</div>
  <details data-vtam-d${VT.ui.amAb?' open':''}><summary>📖 Ficha do livro</summary>${typeof amxFicha=='function'?amxFicha(a):''}</details>`;
  const d=c.querySelector('[data-vtam-d]');if(d)d.addEventListener('toggle',()=>{VT.ui.amAb=d.open;salvaUI()});
  c.scrollTop=y}

 /* ---------- eventos ---------- */
 document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('[data-vtam]');if(!el)return;
  const k=el.dataset.vtam,id=el.dataset.id;
  if(k=='abrir'){e.preventDefault();window.vtAmAbre();return}
  const win=el.closest('.vtamfw');
  if(k=='mfx'){fechaMF(win);return}
  if(k=='mfmin'){if(!win)return;win._sf.min=!win._sf.min;aplicaMF(win);if(win._sf===SF)salvaUI();return}
  if(k=='mini'){const tk=VT.tokens.find(x=>x.id==VT.sel);if(tk)abreMF(tk);return}
  if(k=='fechar'){fecha();return}
  if(k=='ver'){AM.aberta[id]=!AM.aberta[id];desenha();return}
  if(k=='mais'){AM.lim+=40;desenha();return}
  if(k=='add'){const a=por(id);if(!a||!gm())return;const n=Math.max(1,Math.min(20,Math.floor(+$('vtam-qtd').value)||1));AM.qtd=n;cria(a,n);return}
  const t=VT.tokens.find(x=>x.id==(win?win._tid:VT.sel)),a=t&&t.am?por(t.am):null;if(!a)return;
  if(k=='tes'){sorteia(t);return}
  if(k=='fotoarq'){if(!vtPode(t))return;VT.sel=t.id;VT.arq='tok';const f=$('vtfile');if(f)f.click();return}
  if(k=='fotolink'){const u=prompt('Link (https://…) da imagem:',/^https?:/.test(t.img||'')?t.img:'');if(u==null)return;const v=u.trim();
   if(v&&!/^https?:\/\//i.test(v)){toast('Use um link que comece com http:// ou https://');return}
   t.img=v;vtSalvaT(t,true);vtDraw();vtPainel();return}
  if(k=='fotosave'){if(!t.img)return;fotoSalva(a.id,t.img);VT.tokens.forEach(x=>{if(x.am==a.id&&!x.img&&vtPode(x)){x.img=t.img;vtSalvaT(x,true)}});vtDraw();vtPainel();return}
  if(k=='tkbib'){tkBib(t.id);return}
  if(k=='fototira'){t.img='';t.imgT='';delete t.imgTc;delete t.tpg;if(fotoDe(a.id))fotoSalva(a.id,'');vtSalvaT(t,true);vtDraw();vtPainel();return}
  if(k=='hdado'){rola(t,el.dataset.n,el.dataset.d);return}
  if(k=='husar'){const h=habs(a)[+el.dataset.i];if(!h)return;
   if(!vtPode(t))return;if(h.pm>(+t.pm||0)){toast(`PM insuficiente (${t.pm||0}/${h.pm}).`);return}
   t.pm=Math.max(0,(+t.pm||0)-h.pm);vtSalvaT(t,true);vtDraw();vtPainel();
   pub([{titulo:`${lb(vtNm(t))} usa ${lb(h.nome||'habilidade')}`,formula:`−${h.pm} PM`,detalhe:`PM ${t.pm+h.pm} → ${t.pm}`,total:'−'+h.pm,cls:''}],t.nome||'Ameaça');return}
  if(k=='mdano'||k=='mcura'){const v=Math.max(0,Math.floor(+((win&&win.querySelector('.vtamdelta'))||{}).value)||0);if(!v||!vtPode(t))return;
   if(k=='mdano'){let r=v;const tmp=Math.min(+t.pvt||0,r);t.pvt=(+t.pvt||0)-tmp;r-=tmp;t.pv=(+t.pv||0)-r}else t.pv=Math.min(+t.pvm||1e9,(+t.pv||0)+v);
   vtSalvaT(t,true);vtDraw();vtPainel();return}
  if(k=='mcheio'){if(vtPode(t)){t.pv=t.pvm;vtSalvaT(t,true);vtDraw();vtPainel()}return}
  if(k=='atq'){const w=atqs(a)[+el.dataset.i];if(!w)return;
   rola(t,w.n,`1d20${sg(w.bAtq)} ca${w.critA} x${w.critM}`+(w.danoF?` ; dano: ${w.danoF}`:''))}
  else if(k=='rsv')rola(t,el.dataset.k,'1d20'+sg(nm(el.dataset.v)));
  else if(k=='rper')rola(t,'Percepção','1d20'+sg(nm(a.pc)));
  else if(k=='rini'){const v=dR(20),m=nm(a.ini);t.ini=v+m;vtSalvaT(t,true);if(typeof vtIniPub=='function')vtIniPub([{t,d:v,m}]);vtPainel()}
  else if(k=='copiar'&&typeof amxTexto=='function'){const x=amxTexto(a);navigator.clipboard.writeText(x).then(()=>toast(a.n+' copiado'),()=>prompt('Copie:',x))}
  else if(k=='cura'&&vtPode(t)){t.pv=t.pvm;vtSalvaT(t,true);vtDraw();vtPainel()}});
 document.addEventListener('input',e=>{if(e.target.id=='vtam-q'){AM.q=e.target.value;AM.lim=40;desenha(true)}});
 document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#vtam'))return;
  if(t.id=='vtam-lv'){AM.lv=t.value;AM.lim=40;desenha()}else if(t.id=='vtam-nd'){AM.nd=t.value;AM.lim=40;desenha()}else if(t.id=='vtam-tp'){AM.tp=t.value;AM.lim=40;desenha()}
  else if(t.id=='vtam-qtd')AM.qtd=Math.max(1,Math.min(20,Math.floor(+t.value)||1));
  else if(t.dataset.vtamO){AM.opt[t.dataset.vtamO]=t.checked;salva()}});

 /* ---------- ganchos no vtt.js ---------- */
 function botao(){
  const t=$('vtt');if(!t)return;let b=$('vtambtn');
  if(!b){const ref=t.querySelector('[data-vtb="novo"]');if(!ref)return;
   b=document.createElement('button');b.id='vtambtn';b.dataset.vtam='abrir';b.title='Adicionar uma ameaça de Ameaças de Arton ao mapa (só o mestre)';
   b.innerHTML='🐉<span class="vtl"> Ameaça</span>';ref.after(b)}
  b.hidden=!gm()}
 const origP=window.vtPainel;
 if(typeof origP=='function')window.vtPainel=function(){const r=origP.apply(this,arguments);try{botao();desenhaMF()}catch(e){}return r};
 /* duplo clique num token-ameaça: abre o painel (que mostra a ficha) */
 document.addEventListener('dblclick',e=>{if(!e.target||e.target.id!='vtcv'||!gm())return;
  const t=VT.tokens.find(x=>x.id==VT.sel);if(!t||!t.am)return;
  abreMF(t)},true);
 setTimeout(botao,0);
})();
