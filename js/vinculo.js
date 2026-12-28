/* =====================================================================
   SINCRONIZAR FICHA LOCAL ⇄ FICHA DE CAMPANHA
   Uma ficha local pode ser “vinculada” a uma ficha de campanha: o que muda numa
   aparece na outra, para as duas ficarem iguais.

   Como funciona
   • O vínculo fica na ficha local: f.vinc = { c: id da ficha na campanha, camp: id da campanha,
       rev: revisão do servidor na última sincronização, h: “impressão digital” do conteúdo local então }.
     A ficha da campanha não guarda nada sobre o vínculo.
   • Em cada verificação compara-se: o local mudou? (hash ≠ h)  ·  a campanha mudou? (rev ≠ rev guardada)
       só um lado mudou → copia para o outro;  nenhum → nada;  os dois → CONFLITO (você escolhe a versão que vale).
     Só o conteúdo conta: id, pasta e o próprio vínculo nunca são enviados/copiados.
   • Quando roda: ao entrar na conta, ~1,5 s depois de salvar a ficha local, depois que a ficha da
     campanha é salva, quando a página volta ao primeiro plano, com a internet de volta, a cada 45 s
     e em tempo real (Supabase Realtime) para cada ficha vinculada.
   • Sem permissão de edição na ficha da campanha: só vem da campanha para o local; se o local
     mudou também, aparece o conflito (com a opção de manter a local e desvincular).
   • Sem internet: a ficha local continua funcionando e a sincronização retoma quando voltar.
   Usa NV, NVMETA, nvBaixar, nvAplicar, nvDados, nvSnap, nvMsg, nvRedesenha (js/nuvem.js).
   ===================================================================== */
const VC={estado:{},t:0,busy:false,again:false,canal:null,ids:'',perm:{},avisou:{}};

/* JSON com chaves em ordem fixa (o jsonb do servidor não guarda a ordem das chaves) */
function canon(o){
 if(o===undefined||o===null)return 'null';
 if(typeof o!='object')return JSON.stringify(o);
 if(Array.isArray(o))return '['+o.map(canon).join(',')+']';
 return '{'+Object.keys(o).sort().filter(k=>o[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}'}
function hash53(s){let h1=0xdeadbeef,h2=0x41c6ce57;
 for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
 h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
const locDados=f=>{const c=JSON.parse(JSON.stringify(f));delete c.id;delete c.pasta;delete c.vinc;return c};
const vcHash=f=>hash53(canon(locDados(f)));
function vcCanonNuvem(row){const d=fill(JSON.parse(JSON.stringify(row.data||{})),blank());delete d.id;delete d.pasta;delete d.vinc;return canon(d)}
const vcLinks=()=>FX.fichas.filter(f=>!ehNuvem(f)&&f.vinc&&f.vinc.c);
const vcDe=cid=>FX.fichas.find(f=>!ehNuvem(f)&&f.vinc&&f.vinc.c==cid);
const vcNomeCamp=id=>{const c=(NV.camps||[]).find(x=>x.id==id);return c?nvNomeCamp(c):'campanha'};

/* posso editar a ficha da campanha? (cache de 20 s por campanha) */
async function vcPode(camp,charId){
 const c=VC.perm[camp];if(c&&Date.now()-c.t<20000)return !!c.m[charId];
 const {data,error}=await NV.sb.rpc('my_char_perms',{p_camp:camp});if(error)throw error;
 VC.perm[camp]={t:Date.now(),m:Object.fromEntries((data||[]).map(r=>[r.character_id,!!r.can_edit]))};return !!VC.perm[camp].m[charId]}

/* campanha → local (mantém id, pasta e vínculo da ficha local) */
function vcPuxar(f,row){
 const v=f.vinc,d=fill(JSON.parse(JSON.stringify(row.data||{})),blank());
 d.id=f.id;d.pasta=f.pasta||'';d.vinc=v;
 const i=FX.fichas.indexOf(f);if(i>=0)FX.fichas[i]=d;
 v.rev=row.rev;v.camp=row.campaign_id;v.h=vcHash(d);
 save();if(typeof fbarRender=='function')fbarRender();nvRedesenha(d.id);return d}

/* local → campanha. Devolve true se enviou. */
async function vcEmpurrar(f,row){
 const v=f.vinc,dados=nvDados(f);
 const {data,error}=await NV.sb.from('characters').update({data:dados}).eq('id',v.c).eq('rev',v.rev).select('rev').maybeSingle();
 if(error)throw error;
 if(!data)return false;                      // alguém mexeu antes (ou perdi a permissão): a próxima rodada decide
 v.rev=data.rev;v.h=vcHash(f);save();
 const mem=FX.fichas.find(x=>x.id==v.c&&ehNuvem(x)),m=NVMETA[v.c];   // atualiza a cópia aberta da campanha
 if(mem&&m&&nvSnap(mem)==m.snap){nvAplicar({id:v.c,campaign_id:m.camp,owner_id:m.owner,kind:m.kind,rev:data.rev,data:dados},m.edit);nvRedesenha(v.c)}
 if(NV.camp&&NV.camp.id==v.camp&&typeof nvAgendaRecarga=='function')nvAgendaRecarga();
 return true}

/* uma ficha local vinculada */
async function vcUm(f){
 const v=f.vinc,id=f.id,st=VC.estado[id];
 if(st&&st.e=='conflito')return;                                   // esperando a sua decisão
 const mem=FX.fichas.find(x=>x.id==v.c&&ehNuvem(x));
 if(mem&&NVMETA[v.c]&&nvSnap(mem)!=NVMETA[v.c].snap){VC.again=true;return}   // ficha da campanha aberta com alterações ainda não enviadas
 /* poupa egress: primeiro só a revisão (leve); a ficha inteira só é baixada se algo mudou */
 const lv=await NV.sb.from('characters').select('id,rev').eq('id',v.c).maybeSingle();
 if(lv.error)throw lv.error;
 if(!lv.data){VC.estado[id]={e:'ausente'};return}
 const hl=vcHash(f),locMudou=hl!==v.h;
 if(!locMudou&&lv.data.rev===v.rev){VC.estado[id]={e:'ok'};return}
 const {data:row,error}=await NV.sb.from('characters').select('id,campaign_id,owner_id,kind,rev,data').eq('id',v.c).maybeSingle();
 if(error)throw error;
 if(!row){VC.estado[id]={e:'ausente'};return}
 const nuvMudou=row.rev!==v.rev;
 if(!locMudou&&!nuvMudou){VC.estado[id]={e:'ok'};return}
 if(vcCanonNuvem(row)===canon(locDados(f))){v.rev=row.rev;v.h=hl;VC.estado[id]={e:'ok'};save();return}   // mesmo conteúdo, só mudou a revisão
 if(nuvMudou&&!locMudou){vcPuxar(f,row);VC.estado[id]={e:'ok'};return}
 const pode=await vcPode(row.campaign_id,row.id);
 if(locMudou&&!nuvMudou&&pode){
  const ok=await vcEmpurrar(f,row);VC.estado[id]={e:ok?'ok':'tentar'};if(!ok)VC.again=true;return}
 VC.estado[id]={e:'conflito',ro:!pode};vcAvisa(f)}

function vcAgendar(ms){clearTimeout(VC.t);VC.t=setTimeout(vcSync,ms==null?1500:ms)}
async function vcSync(){
 if(!NV.sb||!NV.user)return;const L=vcLinks();if(!L.length){vcAssinar();return}
 if(VC.busy){VC.again=true;return}
 VC.busy=true;let falhou=false;
 for(const f of L){try{await vcUm(f)}catch(e){falhou=true;VC.estado[f.id]={e:'erro',msg:nvMsg(e)}}}
 VC.busy=false;vcAssinar();vcAtualizaUI();
 if(falhou)vcAgendar(15000);else if(VC.again){VC.again=false;vcAgendar(1200)}}
function vcAposSalvar(){if(NV.user&&NV.sb&&vcLinks().length)vcAgendar(1500)}

/* tempo real: avisa quando QUALQUER ficha vinculada muda no servidor (mesmo fora da tela da campanha) */
function vcAssinar(){
 if(!NV.sb||!NV.user)return;
 const ids=vcLinks().map(f=>f.vinc.c).sort().join(',');if(ids===VC.ids)return;VC.ids=ids;
 if(VC.canal){try{NV.sb.removeChannel(VC.canal)}catch(e){}VC.canal=null}
 if(!ids||!NV.sb.channel)return;
 try{const ch=NV.sb.channel('vinc-'+NV.user.id);
  ids.split(',').forEach(id=>ch.on('postgres_changes',{event:'*',schema:'public',table:'characters',filter:'id=eq.'+id},()=>vcAgendar(600)));
  ch.subscribe();VC.canal=ch}catch(e){console.warn('Tempo real indisponível para fichas vinculadas; usando verificação periódica.',e)}}
function vcParar(){
 clearTimeout(VC.t);if(VC.canal&&NV.sb){try{NV.sb.removeChannel(VC.canal)}catch(e){}}
 VC.canal=null;VC.ids='';VC.estado={};VC.avisou={};VC.perm={}}

/* ---------- vincular / desvincular ---------- */
async function vcVincular(lid,cid,dir){
 const f=FX.fichas.find(x=>x.id==lid&&!ehNuvem(x));if(!f)throw new Error('Ficha local não encontrada.');
 if(f.vinc)throw new Error('Esta ficha local já está vinculada a outra.');
 if(vcDe(cid))throw new Error('Essa ficha da campanha já está sincronizada com uma ficha local sua.');
 const row=await nvBaixar(cid);if(!row)throw new Error('Ficha da campanha indisponível.');
 f.vinc={c:cid,camp:row.campaign_id,rev:row.rev,h:''};
 try{
  if(dir=='nuvem')vcPuxar(f,row);
  else{
   if(!(await vcPode(row.campaign_id,cid)))throw new Error('Você só pode ler a ficha da campanha. Escolha “usar os dados da campanha”.');
   if(!(await vcEmpurrar(f,row)))throw new Error('Não foi possível enviar agora (a ficha mudou). Tente de novo.')}
 }catch(e){const g=FX.fichas.find(x=>x.id==lid);if(g)delete g.vinc;throw e}
 VC.estado[lid]={e:'ok'};delete VC.avisou[lid];save();vcAssinar()}
async function vcCopiaSinc(cid){
 if(vcDe(cid))throw new Error('Essa ficha da campanha já está sincronizada com uma ficha local sua.');
 const row=await nvBaixar(cid);if(!row)throw new Error('Ficha da campanha indisponível.');
 const d=fill(JSON.parse(JSON.stringify(row.data||{})),blank());d.id=uid();d.pasta='';
 d.vinc={c:cid,camp:row.campaign_id,rev:row.rev,h:''};d.vinc.h=vcHash(d);
 FX.fichas.push(d);VC.estado[d.id]={e:'ok'};save();vcAssinar();return d}
function vcDesvincular(id){const f=FX.fichas.find(x=>x.id==id);if(!f)return;delete f.vinc;delete VC.estado[id];delete VC.avisou[id];save();vcAssinar()}
async function vcAgora(id){
 const f=FX.fichas.find(x=>x.id==id&&!ehNuvem(x));if(!f||!f.vinc)return;
 if(!NV.user)return toast('Entre na sua conta (aba 🏰 Campanhas) para sincronizar.');
 const st0=VC.estado[id];if(st0&&st0.e=='conflito')return vcDlgConflito(id);
 VC.estado[id]={e:'sync'};vcAtualizaUI();
 try{await vcUm(f)}catch(e){VC.estado[id]={e:'erro',msg:nvMsg(e)}}
 vcAtualizaUI();const s=VC.estado[id]||{};
 toast(s.e=='ok'?'✓ Fichas em dia.':s.e=='conflito'?'Conflito: escolha qual versão vale.':s.e=='erro'?'⚠️ '+s.msg:s.e=='ausente'?'A ficha da campanha não existe mais ou você perdeu o acesso.':'Sincronizando…')}

/* ---------- conflito ---------- */
function vcAvisa(f){
 vcAtualizaUI();if(VC.avisou[f.id])return;VC.avisou[f.id]=1;
 toast(`⚠️ Conflito de sincronização em “${f.nome||'ficha'}”: a ficha local e a da campanha mudaram.`);
 if(!$('modal').open&&!$('nvdlg').open&&!$('gaveta').open)vcDlgConflito(f.id)}
function vcDlgConflito(id){
 const f=FX.fichas.find(x=>x.id==id),st=VC.estado[id];if(!f||!f.vinc||!st||st.e!='conflito')return;
 modal(`<div class="topo"><h2>🔗 Conflito de sincronização</h2><button data-fechar>✕</button></div>
  <p>A ficha local <b>${esc(f.nome||'Sem nome')}</b> e a ficha dela na campanha <b>“${esc(vcNomeCamp(f.vinc.camp))}”</b> foram alteradas desde a última sincronização. Escolha qual versão deve valer — <b>a outra será substituída</b>.</p>
  <div class="vcopt"><button class="pri" data-vc="usar-nuvem" data-id="${id}">☁️ Usar a da campanha<small>substitui a ficha local</small></button>
  ${st.ro?`<button data-vc="soltar" data-id="${id}">💾 Manter a local e desvincular<small>você só pode ler a ficha da campanha</small></button>`:`<button data-vc="usar-local" data-id="${id}">💻 Usar a local<small>substitui a ficha da campanha (todos veem)</small></button>`}
  <button data-fechar>Decidir depois</button></div>
  <p class="dica">Dica: antes de escolher, use “⇩ Exportar” na ficha local se quiser guardar uma cópia da versão que será substituída.</p>`)}
async function vcResolver(id,lado){
 const f=FX.fichas.find(x=>x.id==id);if(!f||!f.vinc)return;
 const row=await nvBaixar(f.vinc.c);
 if(!row){VC.estado[id]={e:'ausente'};closeModal();return vcAtualizaUI()}
 if(lado=='nuvem')vcPuxar(f,row);
 else{f.vinc.rev=row.rev;if(!(await vcEmpurrar(f,row)))throw new Error('Não foi possível enviar para a campanha (a ficha mudou agora ou você não pode editar). Tente de novo.')}
 VC.estado[id]={e:'ok'};delete VC.avisou[id];closeModal();toast('✓ Fichas sincronizadas.');vcAtualizaUI()}

/* ---------- interface ---------- */
const vcTexto=f=>{
 const st=VC.estado[f.id]||{};
 if(!NV.sb)return{t:'Campanhas online não estão configuradas neste site.',c:'w'};
 if(!NV.user)return{t:'Entre na sua conta (aba 🏰 Campanhas) para sincronizar.',c:'w'};
 switch(st.e){case 'ok':return{t:'✓ em dia',c:'ok'};case 'sync':case 'tentar':return{t:'sincronizando…',c:''};
  case 'conflito':return{t:'⚠️ conflito: as duas fichas mudaram',c:'w'};case 'erro':return{t:'⚠️ '+(st.msg||'erro ao sincronizar'),c:'w'};
  case 'ausente':return{t:'⚠️ a ficha da campanha não existe mais (ou você perdeu o acesso)',c:'w'};default:return{t:'verificando…',c:''}}};
function vcBarHTML(f){
 const v=f.vinc,s=vcTexto(f),st=VC.estado[f.id]||{};
 return `<div class="nvbanner vcbar ${s.c=='w'?'ro':'ed'}"><span>🔗 Sincronizada com a ficha da campanha <b>“${esc(vcNomeCamp(v.camp))}”</b> · <small class="vcst">${esc(s.t)}</small></span>
  <span class="nvbtns">${st.e=='conflito'?`<button class="mini pri" data-vc="resolver" data-id="${f.id}">Resolver</button>`:`<button class="mini" data-vc="agora" data-id="${f.id}">↻ Sincronizar agora</button>`}
  <button class="mini" data-vc="abrir-camp" data-id="${f.id}" title="Abrir a ficha na campanha">☁️ Abrir na campanha</button><button class="mini" data-vc="desvincular" data-id="${f.id}" title="Para de sincronizar (as duas fichas continuam existindo)">Desvincular</button></span></div>`}
function vcPosRender(){
 const f=cur();if(!f||ehNuvem(f)||!f.vinc)return;
 const main=document.querySelector('#fx .fmain');if(!main||main.querySelector('.vcbar'))return;
 main.insertAdjacentHTML('afterbegin',vcBarHTML(f))}
function vcBannerBtns(f){const l=vcDe(f.id);
 return `<button class="mini vcbtn${l?' on':''}" data-vc="vinculo" data-id="${f.id}" title="${l?'Esta ficha está sincronizada com uma ficha local':'Manter esta ficha igual a uma ficha local'}">${l?'🔗 Sincronizada':'🔗 Sincronizar com ficha local'}</button>`}
const vcBadge=f=>{if(!f.vinc)return '';const e=(VC.estado[f.id]||{}).e,w=e=='conflito'||e=='erro'||e=='ausente';
 return `<span class="fvc${w?' w':''}" title="${w?'Problema na sincronização com a campanha':'Sincronizada com a ficha da campanha “'+esc(vcNomeCamp(f.vinc.camp))+'”'}" aria-hidden="true">${w?'⚠️':'🔗'}</span>`};
function vcAtualizaUI(){
 const f=cur();
 if(f&&!ehNuvem(f)&&f.vinc){const b=document.querySelector('#fx .vcbar');if(b)b.outerHTML=vcBarHTML(f)}
 if(f&&ehNuvem(f)){const b=document.querySelector('#fx .vcbtn');if(b)b.outerHTML=vcBannerBtns(f)}
 if(typeof fbarRender=='function')fbarRender()}

function vcDlgVinculo(cid){
 const l=vcDe(cid),m=NVMETA[cid];
 if(l){const s=vcTexto(l);
  modal(`<div class="topo"><h2>🔗 Ficha sincronizada</h2><button data-fechar>✕</button></div>
   <p>Esta ficha da campanha está sincronizada com a ficha local <b>${esc(l.nome||'Sem nome')}</b>: o que muda numa aparece na outra.</p><p>Situação: <b>${esc(s.t)}</b></p>
   <div class="acoes"><button class="pri" data-vc="abrir-local" data-id="${l.id}">📜 Abrir a ficha local</button><button data-vc="agora" data-id="${l.id}">↻ Sincronizar agora</button><button data-vc="desvincular" data-id="${l.id}">Desvincular</button></div>`);return}
 const locais=FX.fichas.filter(x=>!ehNuvem(x)&&!x.vinc),edit=!!(m&&m.edit);
 modal(`<div class="topo"><h2>🔗 Sincronizar com ficha local</h2><button data-fechar>✕</button></div>
  <p>Mantém esta ficha e uma ficha local <b>sempre iguais</b>: o que você mudar em uma aparece na outra. Sem internet, a ficha local continua funcionando e sincroniza quando a conexão voltar.</p>
  <div class="vcsec">Opção 1 — criar uma cópia local</div>
  <button class="pri" data-vc="copia" data-id="${cid}">＋ Criar ficha local sincronizada</button>
  <div class="vcsec">Opção 2 — usar uma ficha local que você já tem</div>
  ${locais.length?`<label class="fld">Ficha local<select id="vc-loc">${locais.map(x=>`<option value="${x.id}">${esc(x.nome||'Sem nome')}</option>`).join('')}</select></label>
   <div class="vcdir"><label><input type="radio" name="vc-dir" value="nuvem" checked> Começar com os dados da <b>campanha</b> <small>(a ficha local será substituída)</small></label>
   <label><input type="radio" name="vc-dir" value="local"${edit?'':' disabled'}> Começar com os dados da <b>ficha local</b> <small>(a da campanha será substituída${edit?'':' — você só pode ler esta ficha'})</small></label></div>
   <button data-vc="vincular" data-id="${cid}">🔗 Vincular</button>`:'<p class="dica">Você não tem fichas locais livres (sem vínculo).</p>'}`)}

document.addEventListener('click',async e=>{
 const el=e.target.closest&&e.target.closest('[data-vc]');if(!el||!el.closest('#fx,#modal,#v-campanhas'))return;
 const a=el.dataset.vc,id=el.dataset.id;
 try{switch(a){
  case 'vinculo':vcDlgVinculo(id);break;
  case 'copia':{await vcCopiaSinc(id);closeModal();toast('Ficha local criada e sincronizada.');if(view=='fichas')renderFichas();break}
  case 'vincular':{const lid=$('vc-loc').value,dir=(document.querySelector('input[name=vc-dir]:checked')||{}).value||'nuvem';
   await vcVincular(lid,id,dir);closeModal();toast('✓ Fichas vinculadas.');if(view=='fichas')renderFichas();break}
  case 'agora':await vcAgora(id);break;
  case 'desvincular':if(confirm('Parar de sincronizar? As duas fichas continuam existindo, mas deixam de acompanhar uma à outra.')){vcDesvincular(id);closeModal();toast('Ficha desvinculada.');if(view=='fichas')renderFichas()}break;
  case 'abrir-camp':{const f=FX.fichas.find(x=>x.id==id);if(!f||!f.vinc)break;
   if(!NV.user)return toast('Entre na sua conta (aba 🏰 Campanhas).');
   if(!NV.camp||NV.camp.id!=f.vinc.camp)await nvAbrirCamp(f.vinc.camp);await nvAbrirFicha(f.vinc.c);break}
  case 'abrir-local':closeModal();FX.ativa=id;save();go('fichas');renderFichas();break;
  case 'resolver':vcDlgConflito(id);break;
  case 'usar-nuvem':await vcResolver(id,'nuvem');break;
  case 'usar-local':await vcResolver(id,'local');break;
  case 'soltar':vcDesvincular(id);closeModal();toast('Ficha local mantida e desvinculada.');if(view=='fichas')renderFichas();break;
 }}catch(err){toast(nvMsg(err))}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)vcAgendar(500)});
addEventListener('online',()=>vcAgendar(500));
setInterval(()=>{if(!document.hidden&&NV.user&&vcLinks().length)vcAgendar(0)},90000);
