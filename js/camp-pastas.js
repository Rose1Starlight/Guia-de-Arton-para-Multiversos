/* =====================================================================
   PASTAS NAS FICHAS DE CAMPANHA (PCs e NPCs) — mesmo esquema da lateral de fichas
   • Pastas aninháveis, arrastar e soltar, menu “⇄ Mover para…”, renomear, excluir.
   • Cada seção (Meus personagens · Personagens dos jogadores · NPCs) tem as suas pastas.
   • É a SUA organização: fica salva neste navegador (localStorage 'arton_camp_pastas_v1'),
     por campanha, e não muda nada para os outros participantes. Não precisa mexer no Supabase.
   Estado: CPD[campanhaId] = { p:[{id, n, p(pasta-pai), o(aberta), s(seção)}], m:{fichaId: pastaId} }
   A ordem de CPD[..].p é a ordem das pastas irmãs. Fichas aparecem na ordem da campanha.
   Usa NV, nvLinha, nvDlg, nvFechar, nvEhMestre (js/nuvem.js).
   ===================================================================== */
const CP_KEY='arton_camp_pastas_v1';
let CPD={},CPQ='';
try{const j=JSON.parse(localStorage.getItem(CP_KEY)||'{}');if(j&&typeof j=='object'&&!Array.isArray(j))CPD=j}catch(e){}
const cpSalvar=()=>{try{localStorage.setItem(CP_KEY,JSON.stringify(CPD))}catch(e){}};
const CP_SEC={meus:'Meus personagens',pcs:'Personagens dos jogadores',npc:'NPCs'};

/* dados da campanha aberta (saneados: pai inexistente/ciclo → raiz) */
function cpC(){
 const cid=NV.camp&&NV.camp.id;if(!cid)return{p:[],m:{}};
 const c=CPD[cid]||(CPD[cid]={p:[],m:{}});
 if(!Array.isArray(c.p))c.p=[];if(!c.m||typeof c.m!='object')c.m={};
 c.p=c.p.filter(p=>p&&p.id&&typeof p.n=='string'&&CP_SEC[p.s]);
 c.p.forEach(p=>{if(p.p&&(p.p==p.id||!c.p.some(q=>q.id==p.p&&q.s==p.s)))p.p='';if(p.o===undefined)p.o=true});
 return c}
const cpPasta=id=>cpC().p.find(p=>p.id==id);
const cpFilhas=(pid,s)=>cpC().p.filter(p=>p.s==s&&(p.p||'')==(pid||''));
function cpDesc(id){const r=[],rec=x=>cpC().p.filter(p=>p.p==x).forEach(p=>{r.push(p.id);rec(p.id)});rec(id);return r}
const cpSecDe=r=>r.kind=='npc'?'npc':(r.owner_id==(NV.user&&NV.user.id)?'meus':'pcs');
/* pasta onde a ficha está (só vale se a pasta é da mesma seção da ficha) */
function cpPastaDe(r){const id=cpC().m[r.id],p=id&&cpPasta(id);return p&&p.s==cpSecDe(r)?p.id:''}
const cpFichasDe=(pid,s)=>NV.lista.filter(r=>cpSecDe(r)==s&&cpPastaDe(r)==(pid||''));
const cpConta=(id,s)=>cpFichasDe(id,s).length+cpFilhas(id,s).reduce((a,p)=>a+cpConta(p.id,s),0);
function cpCaminho(id){const n=[];let p=cpPasta(id),i=0;while(p&&i++<20){n.unshift(p.n||'Pasta');p=cpPasta(p.p)}return n.join(' › ')}
const cpPodeCriar=s=>s=='meus'||nvEhMestre();

/* ---------- HTML ---------- */
function cpPastaHTML(p,s){
 const kids=cpFilhas(p.id,s),fs=cpFichasDe(p.id,s);
 return `<div class="cppasta${p.o?' open':''}"><div class="cphead" draggable="true" data-cpdrag="p:${p.id}" data-cpdrop="p:${p.id}" data-cp="tog" data-id="${p.id}" role="button" tabindex="0" aria-expanded="${!!p.o}">
  <span class="cptog" aria-hidden="true">${p.o?'▾':'▸'}</span><span aria-hidden="true">${p.o?'📂':'📁'}</span><span class="cpn">${esc(p.n||'Pasta')}</span><small>${cpConta(p.id,s)}</small>
  ${cpPodeCriar(s)?`<button class="cpbt" data-cp="fnova" data-id="${p.id}" title="Nova ficha nesta pasta" aria-label="Nova ficha nesta pasta">＋</button>`:''}<button class="cpbt" data-cp="pmenu" data-id="${p.id}" title="Opções da pasta" aria-label="Opções da pasta">⋯</button></div>
  ${p.o?`<div class="cpkids" data-cpinto="${p.id}">${kids.map(k=>cpPastaHTML(k,s)).join('')}${fs.map(nvLinha).join('')}${kids.length||fs.length?'':'<div class="nvvazio">pasta vazia — arraste fichas para cá</div>'}</div>`:''}</div>`}
function cpSecHTML(s,titulo,arr,vazio,q){
 const raiz=q?arr.map(r=>{const pa=cpPastaDe(r);return nvLinha(r,pa?cpCaminho(pa):'')}).join(''):
  cpFilhas('',s).map(p=>cpPastaHTML(p,s)).join('')+cpFichasDe('',s).map(r=>nvLinha(r)).join('');
 return `<div class="cpsec" data-cps="${s}"><div class="nvsec cpsechead"><span>${titulo} (${arr.length})</span><button class="mini" data-cp="pnova" data-s="${s}" data-id="" title="Criar uma pasta nesta seção">📁 Pasta</button></div>
  <div class="cptree" data-cproot="1" data-cps="${s}">${raiz||`<div class="nvvazio">${q?'Nenhuma ficha encontrada.':vazio}</div>`}</div>
  <div class="rootdrop" data-cproot="1" data-cps="${s}">⤓ Solte aqui para tirar da pasta</div></div>`}
function cpSecoes(){
 const gm=nvEhMestre(),L=NV.lista,q=norm((CPQ||'').trim());
 const f=a=>q?a.filter(r=>norm([r.nome,nvCls(r),NV.perfis[r.owner_id]||''].join(' ')).includes(q)):a;
 const meus=f(L.filter(r=>cpSecDe(r)=='meus')),outros=f(L.filter(r=>cpSecDe(r)=='pcs')),npcs=f(L.filter(r=>cpSecDe(r)=='npc'));
 const tem=s=>L.some(r=>cpSecDe(r)==s)||cpC().p.some(p=>p.s==s);
 return cpSecHTML('meus',CP_SEC.meus,meus,'Você ainda não criou um personagem aqui.',q)+
  (tem('pcs')||gm?cpSecHTML('pcs',gm?CP_SEC.pcs:'Personagens de outros jogadores',outros,'Nenhum ainda.',q):'')+
  (tem('npc')||gm?cpSecHTML('npc',CP_SEC.npc,npcs,'Nenhum NPC ainda.',q):'')}
const cpRedesenha=()=>{const w=$('cpwrap');if(w)w.innerHTML=cpSecoes()};
const cpBuscaHTML=()=>`<input type="search" id="cp-q" class="cpq" placeholder="Filtrar fichas desta campanha…" value="${esc(CPQ)}" aria-label="Filtrar fichas da campanha">`;

/* ---------- mover (arrastar e menu “⇄”) ---------- */
function cpMover(item,a){
 const [t,id]=item.split(':'),c=cpC();
 if(t=='f'){if(a.pasta)c.m[id]=a.pasta;else delete c.m[id]}
 else{const p=cpPasta(id);if(!p||id==a.pasta||cpDesc(id).includes(a.pasta))return;
  const dest=a.pasta?cpPasta(a.pasta):null;if(a.pasta&&(!dest||dest.s!=p.s))return;
  c.p.splice(c.p.indexOf(p),1);p.p=a.pasta||'';
  let j=c.p.length;if(a.k=='before'&&a.ref)j=c.p.findIndex(x=>x.id==a.ref);c.p.splice(j<0?c.p.length:j,0,p)}
 if(a.pasta){const q=cpPasta(a.pasta);if(q)q.o=true}
 cpSalvar();cpRedesenha()}

/* ---------- arrastar e soltar (HTML5; no celular use o botão ⇄) ---------- */
let CPDR=null;
function cpAlvo(e){
 if(!CPDR)return null;const [t,id]=CPDR.item.split(':'),s=CPDR.s,tg=e.target;if(!tg.closest)return null;
 const el=tg.closest('#cpwrap [data-cpdrop]');
 if(el){const sec=el.closest('[data-cps]');if(!sec||sec.dataset.cps!=s)return null;
  const [dt,did]=el.dataset.cpdrop.split(':'),r=el.getBoundingClientRect(),y=(e.clientY-r.top)/(r.height||1);
  if(dt=='p'){const pd=cpPasta(did);if(!pd)return null;
   if(t=='p'){if(did==id||cpDesc(id).includes(did))return null;if(y<.3)return{k:'before',pasta:pd.p||'',ref:did,el}}
   return{k:'into',pasta:did,el}}
  /* soltou sobre uma ficha: vai para a pasta dessa ficha */
  const r2=NV.lista.find(x=>x.id==did);if(!r2||(t=='f'&&did==id))return null;
  const dest=cpPastaDe(r2);if(t=='p'&&(dest==id||cpDesc(id).includes(dest)))return null;
  return{k:'into',pasta:dest,el:dest?document.querySelector(`#cpwrap .cphead[data-cpdrop="p:${dest}"]`):el.closest('.cptree')}}
 const ki=tg.closest('#cpwrap .cpkids[data-cpinto]');
 if(ki){const sec=ki.closest('[data-cps]');if(!sec||sec.dataset.cps!=s)return null;const did=ki.dataset.cpinto;
  if(t=='p'&&(did==id||cpDesc(id).includes(did)))return null;
  return{k:'into',pasta:did,el:ki.previousElementSibling}}
 const raiz=tg.closest('#cpwrap .rootdrop[data-cproot]')||(tg.classList.contains('cptree')?tg:null);
 return raiz&&raiz.dataset.cps==s?{k:'root',pasta:'',el:raiz}:null}
function cpLimpaMarcas(){document.querySelectorAll('#cpwrap .dov-in,#cpwrap .dov-before').forEach(x=>x.classList.remove('dov-in','dov-before'))}
function cpFimDrag(){CPDR=null;cpLimpaMarcas();document.querySelectorAll('#cpwrap .cpsrc').forEach(x=>x.classList.remove('cpsrc'));document.querySelectorAll('#cpwrap .drag').forEach(x=>x.classList.remove('drag'))}
document.addEventListener('dragstart',e=>{
 const el=e.target.closest&&e.target.closest('#cpwrap [data-cpdrag]');if(!el)return;
 const sec=el.closest('[data-cps]');if(!sec)return;
 CPDR={item:el.dataset.cpdrag,s:sec.dataset.cps};e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',CPDR.item)}catch(_){}
 setTimeout(()=>{sec.classList.add('cpsrc');el.classList.add('drag')},0)});
document.addEventListener('dragover',e=>{
 if(!CPDR||!e.target.closest||!e.target.closest('#cpwrap'))return;
 const a=cpAlvo(e);cpLimpaMarcas();if(!a)return;e.preventDefault();e.dataTransfer.dropEffect='move';
 if(a.el)a.el.classList.add(a.k=='before'?'dov-before':'dov-in')});
document.addEventListener('drop',e=>{
 if(!CPDR||!e.target.closest||!e.target.closest('#cpwrap'))return;
 e.preventDefault();const a=cpAlvo(e),item=CPDR.item;cpFimDrag();if(a)cpMover(item,a)});
document.addEventListener('dragend',cpFimDrag);

/* ---------- diálogos ---------- */
function cpPastaDlg(id,novo){
 const p=cpPasta(id);if(!p)return;
 nvDlg('pasta:'+id,novo?'📁 Nova pasta':'📁 Opções da pasta',`<div class="nvform" style="max-width:none">
  <label>Nome da pasta<input id="cp-n" value="${esc(p.n)}" maxlength="60"></label>
  <div class="nvinline"><button class="pri" data-cp="psave" data-id="${id}">Salvar nome</button></div>
  <div class="nvsec">Dentro desta pasta</div>
  <div class="nvinline">${cpPodeCriar(p.s)?`<button data-cp="fnova" data-id="${id}">＋ Nova ficha</button>`:''}<button data-cp="pnova" data-id="${id}" data-s="${p.s}">📁 Subpasta</button></div>
  <div class="nvsec">Organizar</div>
  <div class="nvinline"><button data-cp="mover" data-id="p:${id}">⇄ Mover para…</button><button data-cp="pdel" data-id="${id}">🗑 Excluir pasta</button></div>
  <p class="mut">Ao excluir uma pasta, as fichas e subpastas dentro dela sobem um nível — nada é apagado. As pastas são só a sua organização: os outros participantes não veem nem são afetados.</p></div>`);
 const i=$('cp-n');if(i){i.focus();i.select()}}
function cpMoverDlg(item){
 const [t,id]=item.split(':');let nome,atual,s,excl=[];
 if(t=='f'){const r=NV.lista.find(x=>x.id==id);if(!r)return;nome=r.nome||'ficha';s=cpSecDe(r);atual=cpPastaDe(r)}
 else{const p=cpPasta(id);if(!p)return;nome=p.n;s=p.s;atual=p.p||'';excl=[id,...cpDesc(id)]}
 const lista=[],rec=(pid,nv)=>cpFilhas(pid,s).forEach(p=>{if(excl.includes(p.id))return;lista.push([p,nv]);rec(p.id,nv+1)});rec('',0);
 nvDlg('mover:'+item,`⇄ Mover “${esc(nome)}”`,`<div class="cpmv">
  <button data-cp="mvto" data-item="${item}" data-to=""${atual==''?' aria-current="true"':''}>🗂️ Sem pasta (raiz de “${esc(CP_SEC[s])}”)</button>
  ${lista.map(([p,nv])=>`<button data-cp="mvto" data-item="${item}" data-to="${p.id}" style="margin-left:${nv*18}px"${atual==p.id?' aria-current="true"':''}>📁 ${esc(p.n)}</button>`).join('')}</div>
  ${lista.length?'':'<p class="mut">Esta seção ainda não tem pastas. Crie uma com “📁 Pasta”.</p>'}`)}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-cp]');if(!el||!el.closest('#v-campanhas,#nvdlg'))return;
 if(!NV.camp)return;const a=el.dataset.cp,id=el.dataset.id,c=cpC();
 switch(a){
  case 'tog':{const p=cpPasta(id);if(p){p.o=!p.o;cpSalvar();cpRedesenha()}break}
  case 'pnova':{const s=el.dataset.s,p={id:uid(),n:'Nova pasta',p:id||'',o:true,s};c.p.push(p);
   if(id){const pp=cpPasta(id);if(pp)pp.o=true}cpSalvar();cpRedesenha();cpPastaDlg(p.id,true);break}
  case 'pmenu':cpPastaDlg(id);break;
  case 'psave':{const p=cpPasta(id),i=$('cp-n');if(p&&i){p.n=i.value.trim()||'Pasta';cpSalvar();nvFechar();cpRedesenha()}break}
  case 'pdel':{const p=cpPasta(id);if(!p)break;
   if(confirm(`Excluir a pasta "${p.n}"? As fichas e subpastas dentro dela sobem um nível (nada é apagado).`)){
    c.p.forEach(q=>{if(q.p==id)q.p=p.p||''});
    Object.keys(c.m).forEach(k=>{if(c.m[k]==id){if(p.p)c.m[k]=p.p;else delete c.m[k]}});
    c.p.splice(c.p.indexOf(p),1);cpSalvar();nvFechar();cpRedesenha()}break}
  case 'fnova':{const p=cpPasta(id);if(!p)break;p.o=true;NV.novaPasta={pasta:id,s:p.s};cpSalvar();cpRedesenha();nvDlgNova('nova');break}
  case 'mover':cpMoverDlg(id);break;
  case 'mvto':cpMover(el.dataset.item,{k:'into',pasta:el.dataset.to});nvFechar();break;
 }});
document.addEventListener('input',e=>{if(e.target.id=='cp-q'){CPQ=e.target.value;cpRedesenha()}});
document.addEventListener('keydown',e=>{
 if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('#cpwrap .cphead')){e.preventDefault();e.target.click()}
 if(e.key=='Enter'&&e.target.id=='cp-n'){e.preventDefault();document.querySelector('[data-cp=psave]')?.click()}});
