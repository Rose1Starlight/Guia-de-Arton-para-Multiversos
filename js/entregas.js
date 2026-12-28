/* =====================================================================
   ENTREGA DE ITENS entre fichas de jogadores da campanha (precisa de login + supabase/entregas.sql)
   Fluxo:
     1. No inventário, 🎁 no item → escolhe o jogador (da campanha), a quantidade e uma nota.
        O item sai da ficha de quem entrega e fica “em trânsito” na tabela entregas.
     2. O destinatário recebe uma notificação (aviso, botão 🎁 flutuante e ponto na aba Campanhas),
        em tempo real. Abre a caixa de entregas e escolhe PARA QUAL FICHA o item vai
        (fichas dele na campanha, outras que ele possa editar, ou fichas locais) — ou recusa.
     3. Recusada ou cancelada: o item volta para quem entregou, que escolhe a ficha em “Receber de volta”.
   Tudo é validado no servidor (RLS + gatilho em entregas.sql): só os dois envolvidos veem a entrega,
   o item nunca muda e só o destinatário aceita/recusa.
   ===================================================================== */
const ENT={lista:[],canal:null,vistos:new Set(),pronto:false,ocupado:false,semTabela:false,t:0,env:null,membros:[]};
const entEu=()=>NV.user&&NV.user.id;
const entRecebidas=()=>ENT.lista.filter(e=>e.to_user==entEu()&&e.status=='pendente');
const entEnviadas=()=>ENT.lista.filter(e=>e.from_user==entEu()&&e.status=='pendente');
const entDevolvidas=()=>ENT.lista.filter(e=>e.from_user==entEu()&&!e.devolvida&&(e.status=='recusada'||e.status=='cancelada'));
const entTotal=()=>entRecebidas().length+entDevolvidas().length;
const entCampNome=id=>nvNomeCamp((NV.camps||[]).find(c=>c.id==id));
const entMsg=e=>{const m=String((e&&e.message)||e||'');return /relation .*entregas|schema cache|PGRST205|42P01/i.test(m+(e&&e.code||''))?'A tabela de entregas ainda não existe: rode supabase/entregas.sql no Supabase (veja COMO-CONFIGURAR.md, passo 6).':nvMsg(e)};

/* ---------- carregar + tempo real ---------- */
async function entCarregar(){
 if(!NV.sb||!NV.user||ENT.semTabela)return;const u=NV.user.id;
 const {data,error}=await NV.sb.from('entregas').select('*')
  .or(`and(to_user.eq.${u},status.eq.pendente),and(from_user.eq.${u},status.eq.pendente),and(from_user.eq.${u},devolvida.eq.false,status.in.(recusada,cancelada))`).order('created_at');
 if(error){if(/entregas|schema cache|PGRST205|42P01/i.test(String(error.message||'')+(error.code||'')))ENT.semTabela=true;console.warn('entregas:',error.message);return}
 const L=data||[],novas=L.filter(e=>!ENT.vistos.has(e.id+':'+e.status)&&((e.to_user==u&&e.status=='pendente')||(e.from_user==u&&e.status!='pendente')));
 L.forEach(e=>ENT.vistos.add(e.id+':'+e.status));
 /* nomes de quem ainda não conheço (destinatários das entregas que enviei) */
 const falta=[...new Set(L.map(e=>e.to_user).filter(id=>id&&!NV.perfis[id]))];
 if(falta.length){const pr=await NV.sb.from('profiles').select('id,display_name').in('id',falta);(pr.data||[]).forEach(p=>NV.perfis[p.id]=p.display_name)}
 ENT.lista=L;
 if(novas.length){
  if(!ENT.pronto)toast(`🎁 Você tem ${entTotal()} entrega${entTotal()>1?'s':''} esperando — clique no 🎁`);
  else{const e=novas[0],it=e.item||{};toast(e.to_user==u?`🎁 ${e.de_nome||'Alguém'} quer te entregar: ${it.n||'um item'}${it.q>1?' ×'+it.q:''}`:`↩️ ${nvNome(e.to_user)} recusou ${it.n||'o item'} — receba de volta pelo 🎁`)}}
 ENT.pronto=true;entPill();
 const d=$('entdlg');if(d&&d.open&&ENT.tela=='inbox')entInbox()}
function entAssinar(){
 entDesassinar();if(!NV.sb||!NV.sb.channel||!NV.user)return;
 try{const u=NV.user.id,ch=NV.sb.channel('ent-'+u);
  ['to_user','from_user'].forEach(c=>ch.on('postgres_changes',{event:'*',schema:'public',table:'entregas',filter:c+'=eq.'+u},()=>{clearTimeout(ENT.t);ENT.t=setTimeout(()=>entCarregar().catch(e=>console.warn(e)),300)}));
  ch.subscribe();ENT.canal=ch}catch(e){console.warn('Tempo real das entregas indisponível; usando atualização periódica.',e)}}
function entDesassinar(){if(ENT.canal&&NV.sb){try{NV.sb.removeChannel(ENT.canal)}catch(e){}}ENT.canal=null}
function entIniciar(){ENT.semTabela=false;ENT.pronto=false;ENT.vistos.clear();entCarregar().then(entAssinar).catch(e=>console.warn('entregas:',e))}
function entParar(){entDesassinar();ENT.lista=[];ENT.pronto=false;ENT.vistos.clear();entPill();const d=$('entdlg');if(d&&d.open)d.close()}

/* ---------- aviso fixo: botão 🎁 flutuante + ponto na aba Campanhas ---------- */
function entPill(){
 let b=$('entpill');if(!b){b=document.createElement('button');b.id='entpill';b.className='pri';b.dataset.ent='abrir';b.hidden=true;document.body.append(b)}
 const n=entTotal();b.hidden=!n;b.textContent='🎁 '+n+(n==1?' entrega':' entregas');b.title='Itens que outros jogadores querem te entregar (ou que voltaram para você)';
 const nav=document.querySelector('#nav [data-nav=campanhas]');if(nav)nav.classList.toggle('temdot',!!n)}

/* ---------- janela ---------- */
function entDlgEl(){let d=$('entdlg');if(!d){d=document.createElement('dialog');d.id='entdlg';document.body.append(d);d.addEventListener('close',()=>{ENT.tela=null})}return d}
function entDlg(titulo,corpo,tela){const d=entDlgEl();ENT.tela=tela;
 const t=$('toast');if(t&&d.contains(t))document.body.append(t);   // o aviso mora dentro do diálogo aberto: tira antes de trocar o conteúdo
 d.innerHTML=`<div class="nvd"><div class="nvdh"><h2>${titulo}</h2><button class="mini" data-ent="fechar" aria-label="Fechar">✕</button></div>${corpo}</div>`;if(!d.open)d.showModal()}
const entItemTxt=it=>{const s=[it.tipo=='arma'?`${it.dano||'—'} · crít. ${it.critA<20?it.critA+'/':''}x${it.critM}`:'',(it.tipo=='armadura'||it.tipo=='escudo')?`Def +${it.def||0}`:'',(it.au||[]).length?'⚙️ '+it.au.length+' efeito(s) automático(s)':''].filter(Boolean);return s.join(' · ')};
function entCard(e,tipo){
 const it=e.item||{},nome=esc(it.n||'Item')+(it.q>1?' ×'+it.q:''),sub=entItemTxt(it);
 let info,btns;
 if(tipo=='rec'){info=`de <b>${esc(e.de_nome||'alguém')}</b>${e.de_ficha?' ('+esc(e.de_ficha)+')':''} · ${esc(entCampNome(e.campaign_id))}`;btns=`<button class="pri" data-ent="aceitar" data-id="${e.id}">Aceitar…</button><button data-ent="recusar" data-id="${e.id}">Recusar</button>`}
 else if(tipo=='env'){info=`para <b>${esc(nvNome(e.to_user))}</b> · ${esc(entCampNome(e.campaign_id))} · aguardando`;btns=`<button data-ent="cancelar" data-id="${e.id}">Cancelar</button>`}
 else{info=`${e.status=='recusada'?'<b>'+esc(nvNome(e.to_user))+' recusou</b>':'<b>você cancelou</b>'} · ${esc(entCampNome(e.campaign_id))}`;btns=`<button class="pri" data-ent="devolver" data-id="${e.id}">Receber de volta…</button>`}
 return `<div class="nvrow entrow"><span class="nvico">${tipo=='dev'?'↩️':'🎁'}</span><div class="nvtx"><b>${nome}</b><small>${info}</small>${sub?`<small>${esc(sub)}</small>`:''}${e.nota&&tipo=='rec'?`<small class="entnota">“${esc(e.nota)}”</small>`:''}</div>${btns}</div>`}
function entInbox(){
 const R=entRecebidas(),E=entEnviadas(),V=entDevolvidas();
 entDlg('🎁 Entregas',`${R.length?`<div class="nvsec">Para você</div>${R.map(e=>entCard(e,'rec')).join('')}`:''}
  ${V.length?`<div class="nvsec">Devolvidas a você</div>${V.map(e=>entCard(e,'dev')).join('')}`:''}
  ${E.length?`<div class="nvsec">Enviadas (aguardando)</div>${E.map(e=>entCard(e,'env')).join('')}`:''}
  ${R.length||V.length||E.length?'':'<div class="nvvazio">Nenhuma entrega pendente. Para entregar um item, use o botão 🎁 no inventário da ficha.</div>'}`,'inbox')}

/* ---------- escolher a ficha que fica com o item ---------- */
async function entDestinos(camp,padrao){
 const eu=entEu(),G={mine:[],other:[],loc:[]};
 try{
  const [rl,rp]=await Promise.all([NV.sb.from('characters').select('id,owner_id,kind,nome:data->>nome').eq('campaign_id',camp),NV.sb.rpc('my_char_perms',{p_camp:camp})]);
  if(rl.error)throw rl.error;if(rp.error)throw rp.error;
  const ed=new Set((rp.data||[]).filter(x=>x.can_edit).map(x=>x.character_id));
  (rl.data||[]).filter(r=>ed.has(r.id)).forEach(r=>{const o={v:'n:'+r.id,l:(r.nome||'Sem nome')+(r.kind=='npc'?' (NPC)':'')};(r.owner_id==eu?G.mine:G.other).push(o)})
 }catch(e){console.warn('destinos:',e)}
 FX.fichas.filter(f=>!ehNuvem(f)).forEach(f=>G.loc.push({v:'l:'+f.id,l:(f.nome||'Sem nome')}));
 const todos=[...G.mine,...G.other,...G.loc];
 let sel=todos.find(x=>x.v=='n:'+padrao||x.v=='l:'+padrao);if(!sel)sel=G.mine[0]||G.other[0]||G.loc[0];
 return {G,sel:sel?sel.v:'',vazio:!todos.length}}
async function entEscolher(id){
 const e=ENT.lista.find(x=>x.id==id);if(!e)return;const dev=e.status!='pendente',it=e.item||{};
 entDlg(dev?'↩️ Receber de volta':'🎁 Aceitar entrega',`<div class="nvvazio">Carregando suas fichas…</div>`,'escolher');
 const D=await entDestinos(e.campaign_id,dev?e.de_ficha_id:'');
 if(ENT.tela!='escolher')return;
 const grp=(rot,L)=>L.length?`<optgroup label="${rot}">${L.map(x=>`<option value="${x.v}"${x.v==D.sel?' selected':''}>${esc(x.l)}</option>`).join('')}</optgroup>`:'';
 entDlg(dev?'↩️ Receber de volta':'🎁 Aceitar entrega',`<div class="nvrow entrow"><span class="nvico">🎁</span><div class="nvtx"><b>${esc(it.n||'Item')}${it.q>1?' ×'+it.q:''}</b><small>${dev?'devolvido':'de <b>'+esc(e.de_nome||'alguém')+'</b>'} · ${esc(entCampNome(e.campaign_id))}</small></div></div>
  ${D.vazio?'<div class="nvvazio">Você não tem nenhuma ficha onde possa colocar este item. Crie uma ficha na campanha (ou uma ficha local) e tente de novo.</div>'
  :`<div class="nvform" style="max-width:none"><label>Para qual ficha vai este item?<select id="ent-dest">${grp('Minhas fichas na campanha',D.G.mine)}${grp('Outras fichas que posso editar',D.G.other)}${grp('Fichas locais (só neste navegador)',D.G.loc)}</select></label>
  <div class="row" style="gap:8px"><button class="pri" data-ent="confirmar" data-id="${e.id}">${dev?'Receber de volta':'Aceitar'}</button><button data-ent="voltar">Voltar</button></div></div>`}`,'escolher')}

/* acha (ou baixa) a ficha escolhida; devolve o objeto da ficha ou lança erro */
async function entFicha(dest){
 const [tp,id]=[dest.slice(0,1),dest.slice(2)];
 if(tp=='l'){const f=FX.fichas.find(x=>x.id==id&&!ehNuvem(x));if(!f)throw new Error('Ficha local não encontrada.');return f}
 let f=FX.fichas.find(x=>x.id==id&&ehNuvem(x));
 if(!f||!NVMETA[id].edit){const row=await nvBaixar(id);if(!row)throw new Error('Ficha indisponível.');f=nvAplicar(row,true)}
 return f}
const entAcha=dest=>FX.fichas.find(x=>x.id==dest.slice(2));
/* põe o item na ficha e, se for da nuvem, espera salvar (refaz se alguém mexeu ao mesmo tempo) */
async function entAplicar(dest,novo){
 for(let t=0;t<5;t++){
  const f=entAcha(dest);if(!f)return false;
  if(!f.inv.some(x=>x.id==novo.id))f.inv.push(JSON.parse(JSON.stringify(novo)));
  save();if(dest[0]!='n')return true;
  await nvSincronizar();
  const g=entAcha(dest);if(g&&g.inv.some(x=>x.id==novo.id)&&NVMETA[g.id]&&nvSnap(g)==NVMETA[g.id].snap)return true;
  if(g&&NVMETA[g.id]&&!NVMETA[g.id].edit)return false;
  await new Promise(r=>setTimeout(r,600))}
 return false}
function entNovoItem(item){
 const it=JSON.parse(JSON.stringify(item||{}));it.id=uid();it.eq=false;it.q=Math.max(1,Math.round(num(it.q))||1);
 if(!it.k||String(it.k).startsWith('manual'))it.k='manual|'+uid();
 return it}
async function entConfirmar(id,dest){
 const e=ENT.lista.find(x=>x.id==id);if(!e||!dest||ENT.ocupado)return;ENT.ocupado=true;
 try{
  const dev=e.status!='pendente',f=await entFicha(dest),novo=entNovoItem(e.item);
  /* 1) reivindica a entrega no servidor (só uma tela consegue); 2) coloca na ficha */
  let q=NV.sb.from('entregas').update(dev?{devolvida:true}:{status:'aceita',destino:f.id}).eq('id',id);
  q=dev?q.eq('devolvida',false):q.eq('status','pendente');
  const {data,error}=await q.select('id');if(error)throw error;
  if(!data||!data.length){toast('Esta entrega já foi resolvida em outro lugar.');await entCarregar();entInbox();return}
  const ok=await entAplicar(dest,novo);
  await entCarregar();
  toast(ok?`✓ ${novo.n} foi para ${f.nome||'a ficha'}`:`⚠️ ${novo.n} está em ${f.nome||'a ficha'}, mas ainda não salvou na nuvem — mantenha a página aberta.`);
  if(view=='fichas')renderFichas();
  if(entTotal())entInbox();else $('entdlg').close()
 }catch(err){toast(entMsg(err))}
 finally{ENT.ocupado=false}}
async function entResolver(id,status,msg){
 try{const {data,error}=await NV.sb.from('entregas').update({status}).eq('id',id).eq('status','pendente').select('id');
  if(error)throw error;if(!data||!data.length)toast('Esta entrega já foi resolvida.');else toast(msg);
  await entCarregar();return !!(data&&data.length)}catch(err){toast(entMsg(err));return false}}

/* ---------- entregar um item da ficha ---------- */
async function entMembros(camp){
 const c=NV.camps.find(x=>x.id==camp);if(!c)return[];
 const r=await NV.sb.from('members').select('user_id').eq('campaign_id',camp);if(r.error)throw r.error;
 const ids=[...new Set([c.gm_id,...(r.data||[]).map(m=>m.user_id)])].filter(id=>id!=entEu());
 const falta=ids.filter(id=>!NV.perfis[id]);
 if(falta.length){const pr=await NV.sb.from('profiles').select('id,display_name').in('id',falta);(pr.data||[]).forEach(p=>NV.perfis[p.id]=p.display_name)}
 return ids.map(id=>({id,nome:NV.perfis[id]||'(alguém)',gm:id==c.gm_id}))}
async function entEnviarModal(f,it){
 if(!f||!it)return;
 if(!NV.sb||!NV.user)return toast('Para entregar itens, entre numa conta na aba 🏰 Campanhas.');
 const m=NVMETA[f.id],camps=m?NV.camps.filter(c=>c.id==m.camp):NV.camps;
 if(!camps.length)return toast('Você ainda não participa de nenhuma campanha.');
 if(ENT.semTabela)return toast(entMsg('relation entregas'));
 ENT.env={fid:f.id,iid:it.id,camp:camps[0].id};
 entDlg('🎁 Entregar '+esc(it.n),`<div class="nvvazio">Carregando jogadores…</div>`,'enviar');
 await entTelaEnviar(f,it,camps)}
async function entTelaEnviar(f,it,camps){
 let L=[];try{L=await entMembros(ENT.env.camp)}catch(e){toast(entMsg(e));return}
 if(ENT.tela!='enviar')return;ENT.membros=L;
 entDlg('🎁 Entregar '+esc(it.n),`<div class="nvform" style="max-width:none">
  <p class="mut" style="margin:0">De <b>${esc(f.nome||'esta ficha')}</b>. O item sai da ficha agora e só entra na do jogador quando ele aceitar (e escolher a ficha). Se ele recusar, você pode receber de volta.</p>
  ${camps.length>1?`<label>Campanha<select id="ent-camp" data-ent="camp">${camps.map(c=>`<option value="${c.id}"${c.id==ENT.env.camp?' selected':''}>${esc(nvNomeCamp(c))}</option>`).join('')}</select></label>`:`<p class="mut" style="margin:0">Campanha: <b>${esc(nvNomeCamp(camps[0]))}</b></p>`}
  ${L.length?`<label>Para quem<select id="ent-para">${L.map(p=>`<option value="${p.id}">${esc(p.nome)}${p.gm?' (mestre)':''}</option>`).join('')}</select></label>
  <label>Quantidade (você tem ${it.q})<input id="ent-q" type="number" min="1" max="${it.q}" value="1"></label>
  <label>Recado (opcional)<input id="ent-nota" maxlength="200" placeholder="Ex.: achei isto no baú, é a sua cara!"></label>
  <div class="row" style="gap:8px"><button class="pri" data-ent="enviar">Entregar</button><button data-ent="fechar">Cancelar</button></div>`
  :'<div class="nvvazio">Ninguém mais participa desta campanha ainda — convide jogadores pelo código na aba 🏰 Campanhas.</div>'}</div>`,'enviar')}
async function entEnviar(){
 const E=ENT.env;if(!E||ENT.ocupado)return;const f=FX.fichas.find(x=>x.id==E.fid),it=f&&f.inv.find(i=>i.id==E.iid);
 if(!it)return toast('O item não está mais na ficha.');
 const para=($('ent-para')||{}).value,q=clamp(Math.round(num(($('ent-q')||{}).value))||1,1,it.q),nota=(($('ent-nota')||{}).value||'').trim().slice(0,200);
 if(!para)return;ENT.ocupado=true;
 try{
  const p=JSON.parse(JSON.stringify(it));delete p.id;p.q=q;p.eq=false;
  const {error}=await NV.sb.from('entregas').insert({campaign_id:E.camp,to_user:para,de_nome:NV.nome||'',de_ficha:f.nome||'',de_ficha_id:f.id,nota,item:p});
  if(error)throw error;
  /* só depois de gravar a entrega o item sai da ficha (nunca some sem registro) */
  const it2=f.inv.find(i=>i.id==E.iid);if(it2){it2.q-=q;if(it2.q<=0)f.inv.splice(f.inv.indexOf(it2),1)}
  save();$('entdlg').close();if(view=='fichas')renderFichas();
  toast(`🎁 ${p.n}${q>1?' ×'+q:''} enviado a ${nvNome(para)} — aguardando ele aceitar`);entCarregar()
 }catch(err){toast(entMsg(err))}
 finally{ENT.ocupado=false}}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-ent]');if(!el)return;const a=el.dataset.ent,id=el.dataset.id;
 switch(a){
  case 'abrir':entInbox();break;
  case 'fechar':{const d=$('entdlg');if(d&&d.open)d.close();break}
  case 'voltar':entInbox();break;
  case 'aceitar':case 'devolver':entEscolher(id);break;
  case 'confirmar':entConfirmar(id,($('ent-dest')||{}).value);break;
  case 'recusar':entResolver(id,'recusada','Entrega recusada — o item volta para quem enviou.');break;
  case 'cancelar':entResolver(id,'cancelada','Entrega cancelada.').then(ok=>{if(ok)entInbox()});break;
  case 'enviar':entEnviar();break;
 }});
document.addEventListener('change',e=>{
 const el=e.target;if(el.id=='ent-camp'&&ENT.env){ENT.env.camp=el.value;const f=FX.fichas.find(x=>x.id==ENT.env.fid),it=f&&f.inv.find(i=>i.id==ENT.env.iid);if(f&&it)entTelaEnviar(f,it,NV.camps)}});
