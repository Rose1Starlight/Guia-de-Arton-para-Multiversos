/* ---------- Scriptorium (livros, cadernos e pergaminhos): livros 3D (estante do mestre, mochila do jogador) ----------
   Este arquivo é pequeno e fica sempre carregado. O pacote pesado (scriptorium/hl.js, com as
   telas e o three.js) só é baixado quando alguém abre um livro; fontes e sons, só os usados.
   Guarda os livros no aparelho (IndexedDB) ou na campanha (Supabase: supabase/scriptorium.sql). */
const HLH={base:'scriptorium',sel:'auto',pac:null,semTabela:false,bc:null,bcCid:null,db:null,dbCid:null,deb:0,mem:{}};
try{HLH.sel=localStorage.getItem('arton_hl_mesa')||'auto'}catch(e){}
const hlCid=()=>{try{return mesaCidDe(HLH.sel)}catch(e){return null}};
const hlMsg=m=>{try{toast(m)}catch(e){console.log(m)}};

/* ---- carregar o pacote sob demanda ---- */
function hlCarregar(){
 if(HLH.pac)return HLH.pac;
 HLH.pac=(async()=>{
  if(!document.getElementById('hl-css')){const l=document.createElement('link');l.id='hl-css';l.rel='stylesheet';l.href=HLH.base+'/hl.css?v=2';document.head.appendChild(l)}
  await import(new URL(HLH.base+'/hl.js?v=2',document.baseURI).href);
  return window.HL})().catch(e=>{HLH.pac=null;hlMsg('📖 Não consegui carregar o Scriptorium. Verifique a conexão.');throw e});
 return HLH.pac}
/* pré-carga: ao encostar/focar no botão baixa o pacote (sem executar); depois de aberto, o 3D vem em segundo plano */
const hlRede=()=>{const c=navigator.connection;return !(c&&(c.saveData||/^(slow-2g|2g|3g)$/.test(c.effectiveType||'')))};
function hlPre(href,as){try{if(document.querySelector('link[data-hl-pre="'+href+'"]'))return;const l=document.createElement('link');l.rel=as==='style'?'preload':'modulepreload';if(as==='style')l.as='style';l.href=new URL(href,document.baseURI).href;l.dataset.hlPre=href;document.head.appendChild(l)}catch(e){}}
function hlPreCarga(){if(HLH.pre||!hlRede())return;HLH.pre=1;hlPre(HLH.base+'/hl.js?v=2');hlPre(HLH.base+'/hl.css?v=2','style')}
function hlPre3d(){if(HLH.pre3||!hlRede())return;HLH.pre3=1;const f=()=>{hlPre(HLH.base+'/chunks/book3d-DUN6RLGP.js');hlPre(HLH.base+'/chunks/scroll3d-5CR25IPP.js')};
 window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,2000)}
async function hlAbrir(){try{const HL=await hlCarregar();await HL.abrir();hlPre3d()}catch(e){console.warn('scriptorium',e)}}
async function hlAbrirLivro(id){try{const HL=await hlCarregar();await HL.ler(id)}catch(e){console.warn('scriptorium',e)}}
const hlMudou=()=>{clearTimeout(HLH.deb);HLH.deb=setTimeout(()=>{if(window.HL)window.HL.mudou()},400)};

/* ---- armazenamento local (IndexedDB) ---- */
function hlIdb(){return HLH.idb||(HLH.idb=new Promise((ok,no)=>{const r=indexedDB.open('arton_heavylore',2);
 r.onupgradeneeded=e=>{const d=r.result,t=r.transaction;
  if(!d.objectStoreNames.contains('livros'))d.createObjectStore('livros',{keyPath:'id'});
  if(!d.objectStoreNames.contains('indice')){const ix=d.createObjectStore('indice',{keyPath:'id'});
   if(e.oldVersion>=1)t.objectStore('livros').openCursor().onsuccess=ev=>{const c=ev.target.result;if(c){const x=c.value;ix.put({id:x.id,meta:x.meta,npages:x.npages,rev:x.rev,criado:x.criado});c.continue()}}}};
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
async function hlTx(modo,fn){const d=await hlIdb();return new Promise((ok,no)=>{const t=d.transaction(['livros','indice'],modo),s=t.objectStore('livros'),ix=t.objectStore('indice');let v;
 Promise.resolve(fn(s,ix)).then(x=>{v=x}).catch(no);t.oncomplete=()=>ok(v);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}
const hlReq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const hlDivide=b=>{const {pages,...meta}=b;return {meta,npages:(pages||[]).length}};

const HLLocal={
 async list(){const L=await hlTx('readonly',(s,ix)=>hlReq(ix.getAll()));L.sort((a,b)=>a.criado-b.criado);
  return L.map(x=>({id:x.id,name:x.meta.name,meta:x.meta,npages:x.npages,rev:x.rev,owner:'local',access:{},mine:'edit'}))},
 async load(id){const x=await hlTx('readonly',s=>hlReq(s.get(id)));if(!x)throw new Error('sumiu');return x.data},
 async create(b){const id=(crypto.randomUUID?crypto.randomUUID():'l'+Date.now()+Math.random().toString(36).slice(2));const {meta,npages}=hlDivide(b),criado=Date.now();
  await hlTx('readwrite',async(s,ix)=>{await hlReq(s.put({id,data:b,meta,npages,rev:1,criado}));await hlReq(ix.put({id,meta,npages,rev:1,criado}))});return {id,rev:1}},
 async save(id,b,rev){return hlTx('readwrite',async(s,ix)=>{const x=await hlReq(ix.get(id));if(!x)throw new Error('sumiu');if(x.rev!==rev)throw new Error('conflict');
  const {meta,npages}=hlDivide(b),n=rev+1;await hlReq(s.put({id,data:b,meta,npages,rev:n,criado:x.criado}));await hlReq(ix.put({id,meta,npages,rev:n,criado:x.criado}));return n})},
 async remove(id){await hlTx('readwrite',async(s,ix)=>{await hlReq(s.delete(id));await hlReq(ix.delete(id))})}};

/* ---- campanha (Supabase) ---- */
async function hlNomes(ids){const falta=ids.filter(i=>i&&!NV.perfis[i]);
 if(falta.length){const pr=await NV.sb.from('profiles').select('id,display_name').in('id',falta);(pr.data||[]).forEach(p=>NV.perfis[p.id]=p.display_name)}}
function hlErroTabela(e){const m=String((e&&e.message)||'')+((e&&e.code)||'');if(/hl_livros|hl_acesso|schema cache|PGRST205|42P01/i.test(m)){if(!HLH.semTabela){HLH.semTabela=true;hlMsg('📖 Falta criar as tabelas do Scriptorium: rode supabase/scriptorium.sql no Supabase.')}return true}return false}
const HLCamp={
 async list(cid){const gm=hlEhMestre(cid),me=NV.user.id;
  const [L,A]=await Promise.all([
   NV.sb.from('hl_livros').select('id,owner_id,nome,meta,npag,rev,created_at').eq('campaign_id',cid).order('created_at'),
   NV.sb.from('hl_acesso').select('livro_id,user_id,nivel').eq('campaign_id',cid)]);
  if(L.error)throw L.error;if(A.error)throw A.error;
  const ac={};(A.data||[]).forEach(a=>{(ac[a.livro_id]=ac[a.livro_id]||{})[a.user_id]=a.nivel});
  return (L.data||[]).map(x=>({id:x.id,name:x.nome,meta:x.meta,npages:x.npag,rev:x.rev,owner:x.owner_id,access:ac[x.id]||{},
   mine:gm?'edit':(ac[x.id]&&ac[x.id][me])||'none'}))},
 async load(id){const {data,error}=await NV.sb.from('hl_livros').select('data').eq('id',id).single();if(error)throw error;return data.data},
 async create(cid,b){const {meta,npages}=hlDivide(b);hlTamanho(b);
  const {data,error}=await NV.sb.from('hl_livros').insert({campaign_id:cid,nome:b.name||'',meta,npag:npages,data:b}).select('id,rev').single();if(error)throw error;return data},
 async save(id,b,rev){const {meta,npages}=hlDivide(b);hlTamanho(b);
  const {data,error}=await NV.sb.from('hl_livros').update({nome:b.name||'',meta,npag:npages,data:b}).eq('id',id).eq('rev',rev).select('rev');
  if(error)throw error;if(!data||!data.length)throw new Error('conflict');return data[0].rev},
 async remove(id){const {error}=await NV.sb.from('hl_livros').delete().eq('id',id);if(error)throw error},
 async setAccess(cid,id,levels){const ins=[],del=[];
  Object.entries(levels).forEach(([u,n])=>{if(n=='none')del.push(u);else ins.push({livro_id:id,user_id:u,campaign_id:cid,nivel:n})});
  if(ins.length){const r=await NV.sb.from('hl_acesso').upsert(ins,{onConflict:'livro_id,user_id'});if(r.error)throw r.error}
  if(del.length){const r=await NV.sb.from('hl_acesso').delete().eq('livro_id',id).in('user_id',del);if(r.error)throw r.error}}};
const hlEhMestre=cid=>{const c=(NV.camps||[]).find(x=>x.id==cid);return !!c&&c.gm_id==NV.user.id};
function hlTamanho(b){let n=0;try{n=JSON.stringify(b).length}catch(e){}if(n>7400000){hlMsg('📖 O livro está grande demais para a mesa (imagens). Use menos ou menores.');throw new Error('livro grande')}}

async function hlMembros(cid){const c=HLH.mem[cid];if(c&&Date.now()-c.t<15000)return c.v;
 const r=await NV.sb.from('members').select('user_id').eq('campaign_id',cid);if(r.error)throw r.error;
 const camp=NV.camps.find(x=>x.id==cid),ids=(r.data||[]).map(m=>m.user_id).filter(u=>!camp||u!=camp.gm_id);await hlNomes(ids);
 const v=ids.map(id=>({id,name:(typeof nvNome=='function'?nvNome(id):NV.perfis[id])||'Jogador'}));HLH.mem[cid]={t:Date.now(),v};return v}

/* ---- tempo real: avisos de "entregar agora" e mudanças ---- */
function hlCanais(){
 const cid=hlCid();
 if(HLH.bcCid!==cid){
  if(HLH.bc){try{NV.sb.removeChannel(HLH.bc)}catch(e){}HLH.bc=null}
  HLH.bcCid=cid;
  if(cid&&NV.sb&&NV.user){
   HLH.bc=NV.sb.channel('hl-bc-'+cid,{config:{broadcast:{self:false}}})
    .on('broadcast',{event:'abrir'},m=>{const p=m.payload||{};if((p.para||[]).includes(NV.user.id)){hlMsg('📖 O mestre abriu um livro para você');hlAbrirLivro(p.id)}})
    .on('broadcast',{event:'entregou'},m=>{const p=m.payload||{};if((p.para||[]).includes(NV.user.id)){hlMsg('📖 Você recebeu: '+(p.nome||'um livro')+' — veja em 📖 Scriptorium');hlMudou()}})
    .subscribe()}}
 /* mudanças no banco: só depois que o Scriptorium já foi aberto, e se as tabelas existem */
 const quer=window.HL&&cid&&!HLH.semTabela?cid:null;
 if(HLH.dbCid!==quer){
  if(HLH.db){try{NV.sb.removeChannel(HLH.db)}catch(e){}HLH.db=null}
  HLH.dbCid=quer;
  if(quer){HLH.db=NV.sb.channel('hl-db-'+quer)
   .on('postgres_changes',{event:'*',schema:'public',table:'hl_livros',filter:'campaign_id=eq.'+quer},hlMudou)
   .on('postgres_changes',{event:'*',schema:'public',table:'hl_acesso',filter:'campaign_id=eq.'+quer},hlMudou).subscribe()}}}
setInterval(()=>{if(!document.hidden){try{hlCanais()}catch(e){}}},4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{hlCanais()}catch(e){}}});

/* ---- o que o pacote enxerga ---- */
window.HLHost={
 base:HLH.base,
 async ctx(){const cid=hlCid();
  if(!cid)return {mode:'local',gm:true,ok:true,meId:'local',meName:'',players:[],campId:null,campName:''};
  const c=NV.camps.find(x=>x.id==cid),gm=hlEhMestre(cid);let players=[];
  if(gm){try{players=await hlMembros(cid)}catch(e){hlErroTabela(e)}}
  return {mode:'camp',gm,ok:!HLH.semTabela,meId:NV.user.id,meName:(typeof nvNome=='function'?nvNome(NV.user.id):'')||'',players,campId:cid,campName:c?c.name:''}},
 async list(){const cid=hlCid();try{return cid?await HLCamp.list(cid):await HLLocal.list()}catch(e){if(hlErroTabela(e))return [];throw e}},
 load:id=>hlCid()?HLCamp.load(id):HLLocal.load(id),
 create:b=>{const cid=hlCid();return cid?HLCamp.create(cid,b):HLLocal.create(b)},
 save:(id,b,rev)=>hlCid()?HLCamp.save(id,b,rev):HLLocal.save(id,b,rev),
 remove:id=>hlCid()?HLCamp.remove(id):HLLocal.remove(id),
 setAccess:(id,lv)=>HLCamp.setAccess(hlCid(),id,lv),
 give(id,nome,para){if(HLH.bc)HLH.bc.send({type:'broadcast',event:'entregou',payload:{id,nome,para}})},
 open(id,para){if(HLH.bc)HLH.bc.send({type:'broadcast',event:'abrir',payload:{id,para}})},
 mesaHTML(){return '<select data-hl-mesa aria-label="Mesa do Scriptorium" title="Onde ficam os livros: neste aparelho ou em uma campanha"></select>'},
 mesaWire(root,cb){const el=root.querySelector('select[data-hl-mesa]');if(!el)return;mesaSelFill(el,HLH.sel);
  el.addEventListener('change',async()=>{HLH.sel=el.value;try{localStorage.setItem('arton_hl_mesa',HLH.sel)}catch(e){}HLH.semTabela=false;
   hlCanais();if(window.HL)await window.HL.reiniciar();cb&&cb()})}};

/* botão 📖 da barra do VTT: só delega o clique (nada novo é baixado até alguém abrir); pré-carga ao encostar */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vtb="scriptorium"]');if(!b)return;e.stopPropagation();if(typeof VT!='undefined'&&VT.esp)return;hlAbrir()},true);
['pointerenter','touchstart','focusin'].forEach(ev=>document.addEventListener(ev,e=>{if(!HLH.pre&&e.target.closest&&e.target.closest('[data-vtb="scriptorium"]'))hlPreCarga()},{capture:true,passive:true}));
function hlIniciar(){document.querySelectorAll('#hlb,[data-hl-abrir]').forEach(b=>{b.addEventListener('click',()=>hlAbrir());['pointerenter','touchstart','focus'].forEach(ev=>b.addEventListener(ev,hlPreCarga,{once:true,passive:true}))});
 if(window.requestIdleCallback)requestIdleCallback(hlPreCarga,{timeout:15000})}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',hlIniciar);else hlIniciar();
