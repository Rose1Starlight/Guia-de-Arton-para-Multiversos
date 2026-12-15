/* ☁️ Sincronizar as FICHAS (aba Fichas) entre aparelhos da mesma conta — celular, computador…
   Usa a tabela privada public.fichas_conta (supabase/fichas-conta.sql) e o login que já existe em js/nuvem.js (NV.sb / NV.user).
   Como funciona
   · cada ficha vira uma linha {owner,id,rev,del,data}; `rev` sobe a cada gravação (a gravação só vale se ninguém mexeu antes);
   · este aparelho lembra, por ficha, a versão sincronizada (rev) e um "carimbo" do conteúdo (h) em localStorage (arton_sync_st_<conta>);
   · a cada ciclo (≈3 s depois de salvar, ao voltar para a aba, ao reconectar e a cada ~25 s) compara: só mudou aqui → envia;
     só mudou lá → baixa; mudou nos dois → vale a edição MAIS RECENTE e a outra versão vira uma cópia “(conflito)”, para nada sumir;
   · apagar numa ponta apaga na outra (fica um registro `del`); se a ficha foi editada no outro aparelho, ela volta em vez de ser apagada;
   · as PASTAS sincronizam juntas (linha especial __pastas); fichas de campanha (nuvem) NÃO entram aqui — elas já vivem na campanha;
   · primeira vez numa conta, com fichas neste aparelho: pergunta antes de enviar (evita misturar fichas de pessoas diferentes num PC compartilhado).
   Nada é apagado sem aviso: o que sai da lista por conflito fica como cópia. Exportar/Importar continuam funcionando como backup. */
const SC={on:false,rodando:false,again:false,sujo:0,t:null,poll:null,erro:'',ultimo:0,pausaAte:0,msg:'',iniciado:false};
const SC_META='__pastas';
const scUid=()=>NV.user&&NV.user.id;
const scPrefK=()=>'arton_sync_on_'+scUid(),scStK=()=>'arton_sync_st_'+scUid();
function scHash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length.toString(36)}
const scLocais=()=>FX.fichas.filter(f=>!ehNuvem(f));
const scPastasView=()=>FX.pastas.map(p=>({id:p.id,n:p.n,p:p.p||''}));
const scSt=()=>{try{const s=JSON.parse(localStorage.getItem(scStK())||'null');if(s&&s.m)return s}catch(e){}return{m:{}}};
const scSalvaSt=s=>{try{localStorage.setItem(scStK(),JSON.stringify(s))}catch(e){}};
const scPronto=()=>!!(typeof NV!='undefined'&&NV.sb&&NV.user&&SC.on);

/* ---------- ligar / desligar ---------- */
function scIniciar(){
 if(!NV.sb||!NV.user)return;
 const p=localStorage.getItem(scPrefK());
 if(p=='1')SC.on=true;
 else if(p=='0')SC.on=false;
 else{ /* primeira vez nesta conta + neste aparelho */
  const n=scLocais().length;
  if(n==0){SC.on=true;try{localStorage.setItem(scPrefK(),'1')}catch(e){}}
  else{
   const ok=confirm(`☁️ Sincronizar as fichas entre aparelhos?\n\nAs ${n} ficha(s) deste aparelho serão enviadas para a conta “${NV.nome||'sua conta'}” e as fichas dessa conta serão baixadas para cá. Nos outros aparelhos, entre na mesma conta para ver tudo.\n\n(Você pode desligar quando quiser na lista de fichas.)`);
   SC.on=!!ok;try{localStorage.setItem(scPrefK(),ok?'1':'0')}catch(e){}}}
 scLigaGatilhos();scAtualizaUI();
 if(SC.on)scAgenda(600)}
function scParar(){SC.on=false;clearTimeout(SC.t);clearInterval(SC.poll);SC.poll=null;SC.erro='';SC.ultimo=0;scAtualizaUI()}
function scLiga(v){
 if(!NV.user)return;
 SC.on=!!v;try{localStorage.setItem(scPrefK(),v?'1':'0')}catch(e){}
 if(v){SC.erro='';SC.pausaAte=0;scLigaGatilhos();scAgenda(100)}else{clearTimeout(SC.t)}
 scAtualizaUI()}
function scLigaGatilhos(){
 if(SC.iniciado)return;SC.iniciado=true;
 SC.poll=setInterval(()=>{if(scPronto()&&!document.hidden)scAgenda(0)},25000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&scPronto())scAgenda(300)});
 addEventListener('online',()=>{if(scPronto())scAgenda(500)})}

/* chamado por saveNow() (js/fichas/base.js) */
function scAposSalvar(){if(SC.aplicando||!scPronto())return;SC.sujo=SC.sujo||Date.now();scAgenda(3000)}
function scAgenda(ms){clearTimeout(SC.t);SC.t=setTimeout(scCiclo,ms)}

/* ---------- servidor ---------- */
async function scLista(){
 const out=[];let de=0;
 for(;;){const {data,error}=await NV.sb.from('fichas_conta').select('id,rev,del,updated_at').eq('owner',scUid()).range(de,de+499);
  if(error)throw error;out.push(...(data||[]));if(!data||data.length<500)break;de+=500}
 return out}
async function scBaixa(ids){
 const m={};
 for(let i=0;i<ids.length;i+=15){
  const {data,error}=await NV.sb.from('fichas_conta').select('id,rev,del,data,updated_at').eq('owner',scUid()).in('id',ids.slice(i,i+15));
  if(error)throw error;(data||[]).forEach(r=>{m[r.id]=r})}
 return m}
/* base==null → cria; senão só grava se a versão no servidor ainda é `base`. Devolve {rev} ou {conf:true} */
async function scEnvia(id,data,base,del){
 if(base==null){
  const {error}=await NV.sb.from('fichas_conta').insert({owner:scUid(),id,rev:1,del:!!del,data:del?null:data});
  if(error){if(error.code=='23505')return{conf:true};throw error}return{rev:1}}
 const {data:rows,error}=await NV.sb.from('fichas_conta').update({rev:base+1,del:!!del,data:del?null:data}).eq('owner',scUid()).eq('id',id).eq('rev',base).select('rev');
 if(error)throw error;if(!rows||!rows.length)return{conf:true};return{rev:base+1}}

/* ---------- aplicar no aparelho ---------- */
const scClone=o=>JSON.parse(JSON.stringify(o));
function scPoe(data){ /* põe/substitui uma ficha vinda da conta (mesmo id) */
 const f=fill(scClone(data),blank()),i=FX.fichas.findIndex(x=>x.id==f.id&&!ehNuvem(x));
 if(f.pasta&&!FX.pastas.some(p=>p.id==f.pasta))f.pasta='';
 if(i>=0)FX.fichas[i]=f;else FX.fichas.push(f);
 if(!FX.ativa||!cur())FX.ativa=f.id;
 return f}
function scTira(id){
 const i=FX.fichas.findIndex(x=>x.id==id&&!ehNuvem(x));if(i<0)return;
 const era=FX.fichas[i].id==FX.ativa;FX.fichas.splice(i,1);
 if(era)FX.ativa=(scLocais()[0]||{}).id||''}
function scPoePastas(lista,uniao){
 const loc={};FX.pastas.forEach(p=>loc[p.id]=p);
 let novas=(lista||[]).filter(p=>p&&p.id&&typeof p.n=='string').map(p=>({id:p.id,n:p.n,p:p.p||'',o:loc[p.id]?loc[p.id].o:true}));
 if(uniao)FX.pastas.forEach(p=>{if(!novas.some(q=>q.id==p.id))novas.push(p)});
 novas.forEach(p=>{if(p.p&&(p.p==p.id||!novas.some(q=>q.id==p.p)))p.p=''});
 FX.pastas=novas;
 FX.fichas.forEach(f=>{if(f.pasta&&!FX.pastas.some(p=>p.id==f.pasta))f.pasta=''})}
function scCopiaConflito(data){
 const c=fill(scClone(data),blank());c.id=uid();delete c.vinc;c.nome=String(c.nome||'Sem nome').replace(/\s*\(conflito\)$/,'')+' (conflito)';
 if(c.pasta&&!FX.pastas.some(p=>p.id==c.pasta))c.pasta='';
 FX.fichas.push(c);return c}

/* ---------- um ciclo de sincronização ---------- */
async function scCiclo(){
 if(!scPronto()||Date.now()<SC.pausaAte)return;
 if(SC.rodando){SC.again=true;return}
 /* não troca a ficha por baixo de quem está digitando */
 const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#fx')&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)&&!document.hidden){scAgenda(4000);return}
 SC.rodando=true;SC.again=false;SC.erro='';scAtualizaUI();
 let mudouTela=false,gravouLocal=false;
 try{
  const st=scSt(),sujo=SC.sujo;SC.sujo=0;
  const rem={};(await scLista()).forEach(r=>rem[r.id]=r);
  const loc={};scLocais().forEach(f=>loc[f.id]=f);
  const ids=new Set([...Object.keys(rem),...Object.keys(loc),...Object.keys(st.m),SC_META]);
  /* caminho rápido: nada salvo aqui e a conta está exatamente como na última vez */
  const ok=!sujo&&Object.keys(rem).every(id=>{const r=rem[id],s=st.m[id];return s?s.r==r.rev:(r.del&&!loc[id])})
   &&Object.keys(st.m).every(id=>rem[id])&&Object.keys(loc).every(id=>st.m[id]);
  if(ok&&(rem[SC_META]||!FX.pastas.length)){SC.ultimo=Date.now();return}
  const agora=Date.now(),baixar=[];
  const dado=id=>id==SC_META?{pastas:scPastasView()}:loc[id];
  const hash=id=>{const d=dado(id);return d?scHash(JSON.stringify(d)):null};
  const plano=[];
  for(const id of ids){
   const r=rem[id],s=st.m[id],ehM=id==SC_META,l=ehM?true:loc[id];
   const lh=l?hash(id):null;
   if(ehM&&!r&&!s&&!FX.pastas.length)continue;
   if(!s){
    if(l&&!r)plano.push({id,a:'novo'});
    else if(!l&&r){if(!r.del){plano.push({id,a:'baixa'});baixar.push(id)}}
    else if(l&&r){if(r.del)plano.push({id,a:'ressuscita'});else{plano.push({id,a:'conflito'});baixar.push(id)}}
   }else{
    const lMud=l?lh!=s.h:false,lSumiu=!l,rMud=r?r.rev!=s.r:false;
    if(lMud&&!s.d)s.d=sujo||agora;
    if(lSumiu){
     if(!r||r.del)plano.push({id,a:'esquece'});
     else if(!rMud)plano.push({id,a:'apaga'});
     else{plano.push({id,a:'baixa'});baixar.push(id)}
    }else if(!r)plano.push({id,a:'novo'});
    else if(r.del){plano.push({id,a:lMud?'ressuscita':'tira-local'})}
    else if(!lMud&&!rMud){}
    else if(lMud&&!rMud)plano.push({id,a:'envia'});
    else if(!lMud&&rMud){plano.push({id,a:'baixa'});baixar.push(id)}
    else{plano.push({id,a:'conflito'});baixar.push(id)}
   }}
  const nuvem=baixar.length?await scBaixa(baixar):{};
  for(const p of plano){
   const id=p.id,r=rem[id],s=st.m[id]||null,ehM=id==SC_META;
   {
    if(p.a=='novo'||p.a=='ressuscita'||p.a=='envia'){
     const d=dado(id),h=hash(id),res=await scEnvia(id,d,p.a=='novo'?null:r.rev,false);
     if(res.conf)SC.again=true;else st.m[id]={r:res.rev,h,d:0}}
    else if(p.a=='apaga'){
     const res=await scEnvia(id,null,r.rev,true);
     if(res.conf)SC.again=true;else delete st.m[id]}
    else if(p.a=='esquece')delete st.m[id];
    else if(p.a=='tira-local'){scTira(id);delete st.m[id];mudouTela=gravouLocal=true}
    else if(p.a=='baixa'){
     const n=nuvem[id];if(!n||n.del){SC.again=true;continue}
     if(ehM){scPoePastas((n.data||{}).pastas,false);st.m[id]={r:n.rev,h:scHash(JSON.stringify({pastas:scPastasView()})),d:0}}
     else{const f=scPoe(n.data);st.m[id]={r:n.rev,h:scHash(JSON.stringify(f)),d:0}}
     mudouTela=gravouLocal=true}
    else if(p.a=='conflito'){
     const n=nuvem[id];if(!n){SC.again=true;continue}
     if(n.del){SC.again=true;continue}
     if(ehM){ /* pastas: junta as duas listas e grava */
      scPoePastas((n.data||{}).pastas,true);
      const d={pastas:scPastasView()},res=await scEnvia(id,d,n.rev,false);
      if(res.conf)SC.again=true;else st.m[id]={r:res.rev,h:scHash(JSON.stringify(d)),d:0};
      mudouTela=gravouLocal=true;continue}
     const l=loc[id],locMs=(s&&s.d)||0,remMs=Date.parse(n.updated_at)||0;
     if(locMs>remMs){ /* a daqui é mais recente: sobe; a de lá vira cópia */
      const h=scHash(JSON.stringify(l)),res=await scEnvia(id,l,n.rev,false);
      if(res.conf){SC.again=true;continue}
      st.m[id]={r:res.rev,h,d:0};scCopiaConflito(n.data);toast('☁️ Conflito em “'+(l.nome||'ficha')+'”: ficou a versão deste aparelho; a da conta virou cópia “(conflito)”.')}
     else{ /* a da conta é mais recente: substitui; a daqui vira cópia */
      scCopiaConflito(l);const f=scPoe(n.data);st.m[id]={r:n.rev,h:scHash(JSON.stringify(f)),d:0};
      toast('☁️ Conflito em “'+(f.nome||'ficha')+'”: ficou a versão mais recente (da conta); a deste aparelho virou cópia “(conflito)”.')}
     mudouTela=gravouLocal=true;SC.again=true}
   }
  }
  scSalvaSt(st);
  if(gravouLocal){SC.aplicando=true;try{saveNow()}finally{SC.aplicando=false}}
  SC.ultimo=Date.now();
 }catch(e){
  SC.erro=scMsg(e);
  if(/42P01|PGRST205|fichas_conta/.test((e&&(e.code||'')+' '+(e.message||''))))SC.pausaAte=Date.now()+300000;
 }finally{
  SC.rodando=false;
  if(mudouTela&&typeof view!='undefined'&&view=='fichas'&&typeof renderFichas=='function'){try{renderFichas()}catch(e){}}
  else if(mudouTela&&typeof $=='function'&&$('cont')){const n=scLocais().length;$('cont').textContent=n+' ficha'+(n==1?'':'s')}
  scAtualizaUI();
  if(SC.again&&scPronto()){SC.again=false;scAgenda(1500)}}}
function scMsg(e){
 const c=e&&e.code,m=String((e&&e.message)||e||'');
 if(c=='42P01'||c=='PGRST205'||/fichas_conta/.test(m)&&/does not exist|schema cache|not find/i.test(m))return 'Falta criar a tabela: rode supabase/fichas-conta.sql no Supabase.';
 if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Sem conexão — tento de novo quando voltar.';
 return m.slice(0,140)}

/* ---------- interface: faixa na lista de fichas ---------- */
function scBarHTML(){
 if(typeof NV=='undefined'||!NV.sb)return '';
 if(!NV.user)return `<div class="scbar"><span class="scst">☁️ Quer as fichas no celular e no PC?</span><button class="mini" data-sc="entrar">Entrar na conta</button></div>`;
 if(!SC.on)return `<div class="scbar"><span class="scst">☁️ Sincronização desligada</span><button class="mini" data-sc="liga">Ligar</button></div>`;
 let t;
 if(SC.rodando)t='☁️ Sincronizando…';
 else if(SC.erro)t='⚠️ '+SC.erro;
 else if(SC.ultimo)t='☁️ Sincronizado '+scAgoraTxt(SC.ultimo);
 else t='☁️ Aguardando…';
 return `<div class="scbar${SC.erro?' w':''}"><span class="scst" title="Fichas sincronizadas com a conta ${esc(NV.nome||'')}">${esc(t)}</span><button class="mini" data-sc="agora" title="Sincronizar agora" aria-label="Sincronizar agora">↻</button><button class="mini" data-sc="desliga" title="Desligar a sincronização neste aparelho" aria-label="Desligar a sincronização">⏻</button></div>`}
function scAgoraTxt(t){const s=Math.round((Date.now()-t)/1000);return s<10?'agora':s<60?'há '+s+' s':s<3600?'há '+Math.round(s/60)+' min':'há '+Math.round(s/3600)+' h'}
function scAtualizaUI(){document.querySelectorAll('.scbar').forEach(el=>{el.outerHTML=scBarHTML()})}
setInterval(()=>{if(document.querySelector('.scbar')&&!document.hidden&&SC.on&&!SC.rodando)scAtualizaUI()},30000);
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-sc]');if(!b)return;
 const a=b.dataset.sc;
 if(a=='entrar'){if(typeof go=='function')go('campanhas')}
 else if(a=='liga')scLiga(true);
 else if(a=='desliga'){if(confirm('Desligar a sincronização de fichas neste aparelho?\n\nAs fichas daqui e da conta continuam como estão; só param de acompanhar uma à outra.'))scLiga(false)}
 else if(a=='agora'){SC.pausaAte=0;scAgenda(0)}});
