/* =====================================================================
   CAMPANHAS ONLINE — contas, campanhas, fichas na nuvem e permissões
   Backend: Supabase (js/config-nuvem.js + supabase/schema.sql).
   As permissões são aplicadas pelo SERVIDOR (RLS). Este arquivo só mostra
   e pede; mesmo que alguém altere o JavaScript, o banco recusa.

   Como se encaixa no resto do app:
   • Fichas de campanha ficam em FX.fichas (a mesma tela de ficha serve),
     marcadas em NVMETA[id] (js/fichas/base.js). Elas NÃO vão para o
     localStorage e não aparecem na lateral de fichas locais.
   • save() → saveNow() → nvAposSalvar() → envia as alterações (debounce).
   • Ficha só de leitura: campos desabilitados + cliques bloqueados + o
     servidor recusa qualquer gravação.
   ===================================================================== */
const NV={sb:null,estado:'iniciando',user:null,nome:'',camps:[],camp:null,membros:[],perfis:{},lista:[],grants:[],perm:{},
 canal:null,modo:'entrar',login:'',conta:false,form:{},chk:{},ocupado:false,erro:'',sync:'ok',syncMsg:'',dlg:null,tsync:0,trec:0,poll:0,emSync:false,denovo:false};
const NV_LISTA='id,owner_id,kind,rev,updated_at,nome:data->>nome,jog:data->>jog,raca:data->>raca,div:data->>div,classes:data->classes,imgv:data->>imgv,imgp:data->imgPos';
const NV_LOGIN_RE=/^[a-z0-9_.]{3,20}$/;
const nvDom=()=>String((window.NUVEM_CFG||{}).dominioLogin||'login.guiadearton.app').replace(/^@/,'');
const nvSint=e=>!!e&&String(e).toLowerCase().endsWith('@'+nvDom().toLowerCase());   // e-mail "de mentira" criado para contas só com login
const nvEmailSint=()=>'u'+Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b=>b.toString(16).padStart(2,'0')).join('')+'@'+nvDom();
const nvTemProv=p=>!!NV.user&&((NV.user.app_metadata&&NV.user.app_metadata.providers)||[]).includes(p)||!!NV.user&&(NV.user.identities||[]).some(i=>i.provider==p);
const nvEhMestre=()=>!!(NV.camp&&NV.user&&NV.camp.gm_id==NV.user.id);
const nvNome=id=>NV.perfis[id]||'(alguém)';
function nvMsg(e){const m=String((e&&e.message)||e||'Erro desconhecido');
 const t=[[/Invalid login credentials/i,'Login/e-mail ou senha incorretos.'],[/profiles_username_uq|duplicate key.*username/i,'Esse login já está em uso.'],[/profiles_username_fmt/i,'Login inválido: use 3 a 20 letras minúsculas, números, _ ou .'],[/provider is not enabled|Unsupported provider/i,'O login com Discord ainda não foi ativado neste projeto (veja supabase/COMO-CONFIGURAR.md).'],[/Manual linking is disabled/i,'Vincular contas está desligado no Supabase (Authentication → Sign In / Providers → Allow manual linking).'],[/already registered|already been registered|email_exists/i,'Esse e-mail já tem conta. Use “Entrar”.'],
  [/Email not confirmed/i,'Confirme seu e-mail antes de entrar (veja a caixa de entrada).'],[/at least \d+ characters/i,'A senha precisa ter pelo menos 6 caracteres.'],
  [/valid email|Unable to validate email/i,'E-mail inválido.'],[/rate limit/i,'Muitas tentativas. Espere um pouco e tente de novo.'],
  [/Failed to fetch|NetworkError|Load failed/i,'Sem conexão com o servidor. Verifique sua internet.'],[/row-level security|permission denied/i,'Você não tem permissão para isso.']];
 for(const [r,x] of t)if(r.test(m))return x;return m}

/* ---------- início / sessão ---------- */
function nvInit(){
 const c=window.NUVEM_CFG||{};
 if(!c.url||!c.key){NV.estado='semconfig';return}
 if(!window.supabase||!supabase.createClient){NV.estado='semlib';return}
 try{NV.sb=supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true}})}catch(e){NV.estado='semlib';return}
 NV.estado='carregando';
 NV.sb.auth.onAuthStateChange((ev,ses)=>{setTimeout(()=>nvSessao(ses),0)});   // sem await dentro do callback (evita travar o cliente)
 NV.poll=setInterval(()=>{if(NV.camp&&!document.hidden)nvAgendaRecarga();if(NV.user&&!document.hidden&&typeof entCarregar=='function')entCarregar().catch(()=>{})},90000);   // plano B se o tempo real cair (poupa egress)
}
async function nvSessao(ses){
 try{
  if(ses&&ses.user){
   if(NV.user&&NV.user.id==ses.user.id){NV.user=ses.user;if(view=='campanhas'&&NV.conta)nvRender();return}
   NV.user=ses.user;NV.estado='logado';NV.erro='';NV.aviso='';NV.modo='entrar';
   const {data}=await NV.sb.from('profiles').select('display_name,username').eq('id',ses.user.id).maybeSingle();
   NV.nome=(data&&data.display_name)||(!nvSint(ses.user.email)&&String(ses.user.email||'').split('@')[0])||'Jogador';NV.login=(data&&data.username)||'';NV.perfis[ses.user.id]=NV.nome;NV.conta=false;
   if(sessionStorage.getItem('nv_voltar')){sessionStorage.removeItem('nv_voltar');if(view!='campanhas')go('campanhas')}
   await nvCarregarCamps();
   if(typeof entIniciar=='function')entIniciar();   // entregas de itens (js/entregas.js)
   if(typeof vcAgendar=='function')vcAgendar(800);   // fichas locais vinculadas (js/vinculo.js)
   if(typeof scIniciar=='function')scIniciar();   // fichas sincronizadas entre aparelhos (js/sync-contas.js)
  }else{nvLimpar();NV.estado='deslogado';NV.modo='entrar'}
 }catch(e){NV.erro=nvMsg(e)}
 if(view=='campanhas')nvRender();
}
function nvLimpar(){
 nvDesassinar();clearTimeout(NV.tsync);if(typeof scParar=='function')scParar();if(typeof entParar=='function')entParar();if(typeof vcParar=='function')vcParar();
 FX.fichas=FX.fichas.filter(f=>!ehNuvem(f));Object.keys(NVMETA).forEach(k=>delete NVMETA[k]);
 if(!cur())FX.ativa=(FX.fichas[0]||{}).id||'';
 Object.assign(NV,{user:null,nome:'',login:'',conta:false,camps:[],camp:null,membros:[],perfis:{},lista:[],grants:[],perm:{},dlg:null});
 if(view=='fichas')renderFichas();
}
async function nvCarregarCamps(){
 const {data,error}=await NV.sb.from('campaigns').select('*').order('created_at');
 if(error)throw error;NV.camps=data||[];
}

/* ---------- conta ---------- */
const nvVal=id=>(($(id)||{}).value||'').trim();
async function nvLoginLivre(l){const {data,error}=await NV.sb.rpc('login_disponivel',{p:l});if(error)throw error;return !!data}
async function nvEntrar(){
 const criar=NV.modo=='criar',senha=($('nv-senha')||{}).value||'';
 NV.erro='';NV.aviso='';
 if(criar){
  NV.form={nome:nvVal('nv-nome'),login:nvVal('nv-login').toLowerCase(),email:nvVal('nv-email')};
  const {nome,login,email}=NV.form;
  if(!login&&!email){NV.erro='Informe um login, um e-mail ou os dois.';return nvRender()}
  if(login&&!NV_LOGIN_RE.test(login)){NV.erro='Login inválido: use 3 a 20 letras minúsculas, números, _ ou .';return nvRender()}
  if(senha.length<6){NV.erro='A senha precisa ter pelo menos 6 caracteres.';return nvRender()}
 }else{
  NV.form={ident:nvVal('nv-ident')};
  if(!NV.form.ident||!senha){NV.erro='Preencha login (ou e-mail) e senha.';return nvRender()}
 }
 NV.ocupado=true;nvRender();
 try{
  if(criar){
   const {nome,login,email}=NV.form;
   if(login&&!(await nvLoginLivre(login))){NV.erro='Esse login já está em uso. Escolha outro.';NV.ocupado=false;return nvRender()}
   const {data,error}=await NV.sb.auth.signUp({email:email||nvEmailSint(),password:senha,options:{data:{display_name:nome||login||email.split('@')[0],username:login||undefined}}});
   if(error)throw error;
   if(!data.session){
    NV.aviso=email?'Conta criada! Confirme o e-mail que enviamos e depois entre.':'Conta criada, mas o servidor exige confirmação de e-mail e contas só com login não conseguem confirmar. Avise o administrador (veja supabase/COMO-CONFIGURAR.md, passo 4).';
    NV.modo='entrar';NV.form={ident:login||email}
   }else NV.form={}
  }else{
   let email=NV.form.ident;
   if(!email.includes('@')){
    const {data,error}=await NV.sb.rpc('email_do_login',{p:email.toLowerCase()});if(error)throw error;
    if(!data)throw new Error('Invalid login credentials');email=data
   }
   const {error}=await NV.sb.auth.signInWithPassword({email,password:senha});if(error)throw error;NV.form={}
  }
 }catch(e){NV.erro=nvMsg(e)}
 NV.ocupado=false;nvRender();
}
async function nvDiscord(vincular){
 if(location.protocol=='file:'){NV.erro='O login com Discord só funciona com o site publicado (endereço http/https), não abrindo o arquivo direto do computador.';return nvRender()}
 try{
  sessionStorage.setItem('nv_voltar','1');
  const o={redirectTo:location.origin+location.pathname,scopes:'identify email'};
  const {error}=vincular?await NV.sb.auth.linkIdentity({provider:'discord',options:o}):await NV.sb.auth.signInWithOAuth({provider:'discord',options:o});
  if(error)throw error
 }catch(e){sessionStorage.removeItem('nv_voltar');NV.erro=nvMsg(e);if(NV.user)toast(NV.erro);nvRender()}
}
/* verificação de login livre enquanto digita (atualiza só o aviso, sem redesenhar a tela) */
let nvTChk=0;
function nvChecaLogin(inp){
 const id=inp.id,st=$(id+'-st');if(!st)return;clearTimeout(nvTChk);
 const v=inp.value.trim().toLowerCase();
 if(!v){st.className='nvst';st.textContent='';return}
 if(!NV_LOGIN_RE.test(v)){st.className='nvst bad';st.textContent='Use 3 a 20 letras minúsculas, números, _ ou .';return}
 if(NV.user&&v==NV.login){st.className='nvst';st.textContent='Este já é o seu login.';return}
 st.className='nvst';st.textContent='Verificando…';
 nvTChk=setTimeout(async()=>{try{const ok=await nvLoginLivre(v);if(inp.value.trim().toLowerCase()!=v)return;st.className='nvst '+(ok?'ok':'bad');st.textContent=ok?'✓ Login disponível':'✗ Esse login já está em uso'}catch(e){st.className='nvst';st.textContent=''}},350)}

/* ---------- minha conta (login, e-mail, senha, Discord) ---------- */
async function nvSalvarLogin(){
 const v=nvVal('nv-clogin').toLowerCase();
 if(!NV_LOGIN_RE.test(v))return toast('Login inválido: use 3 a 20 letras minúsculas, números, _ ou .');
 if(v==NV.login)return toast('Esse já é o seu login.');
 await nvAcao(async()=>{
  if(!(await nvLoginLivre(v)))throw new Error('Esse login já está em uso.');
  const {error}=await NV.sb.from('profiles').update({username:v}).eq('id',NV.user.id);if(error)throw error;
  NV.login=v;nvRender()},'Login salvo.')}
async function nvSalvarEmail(){
 const e=nvVal('nv-cemail');if(!e||!e.includes('@'))return toast('Digite um e-mail válido.');
 await nvAcao(async()=>{const {error}=await NV.sb.auth.updateUser({email:e},{emailRedirectTo:location.origin+location.pathname});if(error)throw error;
  const {data}=await NV.sb.auth.getUser();if(data&&data.user)NV.user=data.user;nvRender()},'Enviamos um link de confirmação para esse e-mail. O e-mail só passa a valer depois de clicar nele.')}
async function nvSalvarSenha(){
 const a=($('nv-csenha')||{}).value||'',b=($('nv-csenha2')||{}).value||'';
 if(a.length<6)return toast('A senha precisa ter pelo menos 6 caracteres.');
 if(a!=b)return toast('As duas senhas não são iguais.');
 await nvAcao(async()=>{const {error}=await NV.sb.auth.updateUser({password:a});if(error)throw error;$('nv-csenha').value='';$('nv-csenha2').value=''},'Senha salva.')}
function nvHConta(){
 const u=NV.user,sint=nvSint(u.email),pend=u.new_email&&!nvSint(u.new_email)?u.new_email:'',disc=nvTemProv('discord'),temSenha=nvTemProv('email');
 const emailAtual=sint||!u.email?'<span class=\"mut\">nenhum</span>':esc(u.email);
 return `<div class=\"card nvconta\"><div class=\"nvtop\"><h2>👤 Minha conta</h2><span class=\"grow\"></span><button class=\"mini\" data-nv=\"conta-fechar\">✕ Fechar</button></div>
 <h3>Login</h3><p class=\"mut\">Nome de usuário para entrar (sem diferenciar maiúsculas). Atual: <b>${NV.login?esc(NV.login):'nenhum'}</b></p>
 <div class=\"nvinline\"><input id=\"nv-clogin\" maxlength=\"20\" autocapitalize=\"off\" autocomplete=\"username\" placeholder=\"${NV.login?'novo login':'escolha um login'}\"><button class=\"pri\" data-nv=\"salvar-login\">${NV.login?'Trocar login':'Criar login'}</button></div><div class=\"nvst\" id=\"nv-clogin-st\"></div>
 <h3>E-mail</h3><p class=\"mut\">Atual: ${emailAtual}${pend?` · <i>aguardando confirmação de ${esc(pend)}</i>`:''}</p>
 <div class=\"nvinline\"><input id=\"nv-cemail\" type=\"email\" autocomplete=\"email\" placeholder=\"${sint||!u.email?'adicionar e-mail':'novo e-mail'}\"><button class=\"pri\" data-nv=\"salvar-email\">${sint||!u.email?'Adicionar e-mail':'Trocar e-mail'}</button></div>
 ${sint?'<p class=\"mut\">Sem e-mail você não consegue recuperar a senha. Ao confirmar o novo e-mail, você continua podendo entrar pelo login.</p>':''}
 <h3>Senha</h3>${temSenha?'':'<p class=\"mut\">Sua conta entra só pelo Discord. Defina uma senha para também poder entrar com login ou e-mail'+(u.email?'.':' (adicione um e-mail antes).')+'</p>'}
 <div class=\"nvform\"><label>${temSenha?'Nova senha':'Senha'}<input id=\"nv-csenha\" type=\"password\" autocomplete=\"new-password\" placeholder=\"mínimo 6 caracteres\"></label><label>Repita a senha<input id=\"nv-csenha2\" type=\"password\" autocomplete=\"new-password\"></label><div><button class=\"pri\" data-nv=\"salvar-senha\">Salvar senha</button></div></div>
 <h3>Discord</h3><p class=\"mut\">${disc?'✓ Conta vinculada ao Discord. Você pode entrar com o botão do Discord.':'Vincule o Discord para entrar com um clique.'}</p>
 ${disc?'':'<button data-nv=\"vincular-discord\">Vincular Discord</button>'}</div>`}
async function nvSair(){try{await nvSincronizar()}catch(e){}await NV.sb.auth.signOut()}

/* ---------- campanha: abrir / recarregar ---------- */
async function nvAbrirCamp(id){
 NV.camp=NV.camps.find(c=>c.id==id)||null;if(!NV.camp)return;
 NV.ocupado=true;nvRender();
 try{await nvRecarga();nvAssinar(id)}catch(e){toast(nvMsg(e));NV.camp=null}
 NV.ocupado=false;nvRender();
}
function nvFecharCamp(){nvDesassinar();NV.camp=null;NV.lista=[];NV.grants=[];NV.membros=[];nvRender()}
async function nvRecarga(){
 if(!NV.camp)return;const cid=NV.camp.id,sb=NV.sb;
 const [rc,rm,rl,rg,rp]=await Promise.all([
  sb.from('campaigns').select('*').eq('id',cid).maybeSingle(),
  sb.from('members').select('*').eq('campaign_id',cid),
  sb.from('characters').select(NV_LISTA).eq('campaign_id',cid).order('created_at'),
  sb.from('grants').select('character_id,user_id,can_view,can_edit').eq('campaign_id',cid),
  sb.rpc('my_char_perms',{p_camp:cid})]);
 for(const r of [rc,rm,rl,rg,rp])if(r.error)throw r.error;
 if(!rc.data){   // campanha apagada ou você foi removido
  toast('Você não tem mais acesso a esta campanha.');
  FX.fichas.filter(f=>ehNuvem(f)&&NVMETA[f.id].camp==cid).forEach(f=>nvTirar(f.id));
  nvDesassinar();NV.camp=null;await nvCarregarCamps();if(view=='fichas')go('campanhas');else nvRender();return}
 NV.camp=rc.data;const i=NV.camps.findIndex(c=>c.id==cid);if(i>=0)NV.camps[i]=rc.data;else NV.camps.push(rc.data);
 NV.membros=rm.data||[];NV.lista=rl.data||[];NV.grants=rg.data||[];
 NV.perm=Object.fromEntries((rp.data||[]).map(r=>[r.character_id,!!r.can_edit]));
 const ids=[...new Set([NV.camp.gm_id,...NV.membros.map(m=>m.user_id),...NV.lista.map(x=>x.owner_id).filter(Boolean)])];
 const pr=await sb.from('profiles').select('id,display_name').in('id',ids);
 (pr.data||[]).forEach(p=>NV.perfis[p.id]=p.display_name);
 await nvReconciliar();
 if(typeof vcAgendar=='function')vcAgendar(600);
 if(view=='campanhas'&&!NV.ocupado)nvRender();
 if(NV.dlg&&NV.dlg.startsWith('perm:')&&$('nvdlg').open)nvDlgPerm(NV.dlg.slice(5));
}
const nvAgendaRecarga=()=>{clearTimeout(NV.trec);NV.trec=setTimeout(()=>nvRecarga().catch(e=>console.warn('nuvem:',e)),400)};
function nvAssinar(cid){
 nvDesassinar();if(!NV.sb.channel)return;
 try{
  const ch=NV.sb.channel('camp-'+cid);
  [['characters','campaign_id=eq.'+cid],['grants','campaign_id=eq.'+cid],['members','campaign_id=eq.'+cid],['campaigns','id=eq.'+cid]]
   .forEach(([table,filter])=>ch.on('postgres_changes',{event:'*',schema:'public',table,filter},nvAgendaRecarga));
  ch.subscribe();NV.canal=ch;
 }catch(e){console.warn('Tempo real indisponível, usando atualização periódica.',e)}
}
function nvDesassinar(){if(NV.canal&&NV.sb){try{NV.sb.removeChannel(NV.canal)}catch(e){}}NV.canal=null}

/* ---------- fichas na memória ---------- */
function nvDados(f){const c=JSON.parse(JSON.stringify(f));delete c.id;delete c.vinc;c.pasta='';return c}
const nvSnap=f=>JSON.stringify(nvDados(f));
function nvMontar(row){const f=fill(JSON.parse(JSON.stringify(row.data||{})),blank());f.id=row.id;f.pasta='';return f}
function nvAplicar(row,edit){
 const f=nvMontar(row),i=FX.fichas.findIndex(x=>x.id==row.id);
 NVMETA[row.id]={camp:row.campaign_id,kind:row.kind,owner:row.owner_id,rev:row.rev,edit:!!edit,snap:nvSnap(f)};
 if(i>=0)FX.fichas[i]=f;else FX.fichas.push(f);
 return f}
function nvTirar(id){
 FX.fichas=FX.fichas.filter(x=>x.id!=id);delete NVMETA[id];
 if(FX.ativa==id)FX.ativa=(FX.fichas.find(x=>!ehNuvem(x))||{}).id||''}
async function nvBaixar(id){
 const {data,error}=await NV.sb.from('characters').select('id,campaign_id,owner_id,kind,rev,data').eq('id',id).maybeSingle();
 if(error)throw error;return data}
function nvRedesenha(id){
 if(view!='fichas'||FX.ativa!=id)return;
 const a=document.activeElement;
 if(a&&a.closest&&a.closest('#fx .fmain')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){a.addEventListener('focusout',()=>setTimeout(()=>{if(FX.ativa==id)renderFichas()},50),{once:true});return}
 renderFichas()}
/* compara o que o servidor tem (lista) com o que está na memória */
async function nvReconciliar(){
 const cid=NV.camp.id;
 for(const f of FX.fichas.filter(x=>ehNuvem(x)&&NVMETA[x.id].camp==cid)){
  const m=NVMETA[f.id],r=NV.lista.find(x=>x.id==f.id);
  if(!r){const ativa=FX.ativa==f.id;nvTirar(f.id);if(ativa){toast('Esta ficha foi removida ou você perdeu o acesso a ela.');if(view=='fichas')go('campanhas')}continue}
  const edit=!!NV.perm[f.id],mudouEdit=edit!=m.edit;m.edit=edit;m.kind=r.kind;m.owner=r.owner_id;
  const limpa=nvSnap(f)==m.snap;
  if(r.rev>m.rev&&(limpa||!edit)){/* só leitura: sempre aceita a versão do servidor */const row=await nvBaixar(f.id);if(row){nvAplicar(row,edit);nvRedesenha(f.id)}}
  else if(mudouEdit)nvRedesenha(f.id);
 }
}

/* ---------- sincronização (ficha → nuvem) ---------- */
const nvStatTxt=()=>NV.sync=='salvando'?'· salvando…':NV.sync=='erro'?'· ⚠️ não salvou ('+NV.syncMsg+')':'· ✓ salvo';
function nvStatus(s,msg){NV.sync=s;NV.syncMsg=msg||'';document.querySelectorAll('.nvstat').forEach(e=>e.textContent=nvStatTxt())}
function nvAposSalvar(){
 if(!NV.sb||!FX.fichas.some(ehNuvem))return;
 clearTimeout(NV.tsync);NV.tsync=setTimeout(nvSincronizar,700)}
const nvPendente=()=>FX.fichas.some(f=>ehNuvem(f)&&NVMETA[f.id].edit&&nvSnap(f)!=NVMETA[f.id].snap);
async function nvSincronizar(){
 if(!NV.sb)return;
 if(NV.emSync){NV.denovo=true;return}
 NV.emSync=true;
 try{
  for(const f of FX.fichas.filter(ehNuvem)){
   const m=NVMETA[f.id],s=nvSnap(f);if(s===m.snap)continue;
   if(!m.edit){nvReverter(f);continue}                      // só leitura: desfaz qualquer alteração local
   nvStatus('salvando');
   const {data,error}=await NV.sb.from('characters').update({data:nvDados(f)}).eq('id',f.id).eq('rev',m.rev).select('rev').maybeSingle();
   if(error)throw error;
   if(!data){await nvConflito(f);continue}
   m.rev=data.rev;m.snap=s;
  }
  nvStatus('ok');if(typeof vcAgendar=='function')vcAgendar(500);
 }catch(e){nvStatus('erro',nvMsg(e));clearTimeout(NV.tsync);NV.tsync=setTimeout(nvSincronizar,8000)}
 finally{NV.emSync=false;if(NV.denovo){NV.denovo=false;nvAposSalvar()}}
}
function nvReverter(f){
 const m=NVMETA[f.id],o=JSON.parse(m.snap);o.id=f.id;
 const i=FX.fichas.findIndex(x=>x.id==f.id);if(i>=0)FX.fichas[i]=o;nvRedesenha(f.id)}
async function nvConflito(f){          // 0 linhas atualizadas: alguém mexeu antes, ou perdi a permissão
 const row=await nvBaixar(f.id);
 if(!row){const ativa=FX.ativa==f.id;nvTirar(f.id);toast('Esta ficha não existe mais ou você perdeu o acesso.');if(ativa&&view=='fichas')go('campanhas');return}
 const p=await NV.sb.rpc('my_char_perms',{p_camp:row.campaign_id}),edit=!!((p.data||[]).find(x=>x.character_id==row.id)||{}).can_edit;
 nvAplicar(row,edit);nvRedesenha(row.id);
 toast(edit?'⚠️ Outra pessoa alterou esta ficha ao mesmo tempo. Carreguei a versão mais nova — refaça sua última alteração.':'Você não pode mais editar esta ficha.');
}
addEventListener('beforeunload',e=>{if(NV.sb&&nvPendente()){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NV.camp)nvAgendaRecarga()});

/* ---------- abrir / criar / enviar / excluir fichas ---------- */
async function nvAbrirFicha(id){
 try{
  const f0=FX.fichas.find(x=>x.id==id);
  if(!(f0&&ehNuvem(f0)&&nvSnap(f0)!=NVMETA[id].snap)){      // mantém alterações ainda não enviadas
   const row=await nvBaixar(id);if(!row){toast('Ficha indisponível.');return}
   nvAplicar(row,!!NV.perm[id]);
  }
  FX.ativa=id;go('fichas');
 }catch(e){toast(nvMsg(e))}
}
async function nvCriar(f,kind,owner){
 const {data,error}=await NV.sb.from('characters').insert({campaign_id:NV.camp.id,owner_id:kind=='pc'?(owner||null):null,kind,data:nvDados(f)}).select('id').single();
 if(error)throw error;await nvRecarga();return data.id}
async function nvExcluir(id){
 const r=NV.lista.find(x=>x.id==id),f=FX.fichas.find(x=>x.id==id),nome=(r&&r.nome)||(f&&f.nome)||'esta ficha';
 if(!confirm(`Excluir a ficha “${nome}” da campanha? Isso apaga para todos e não pode ser desfeito.`))return;
 try{
  const {data,error}=await NV.sb.from('characters').delete().eq('id',id).select('id');
  if(error)throw error;if(!data||!data.length)throw new Error('Você não tem permissão para excluir esta ficha.');
  nvTirar(id);toast('Ficha excluída.');await nvRecarga();if(view=='fichas')go('campanhas');else nvRender();
 }catch(e){toast(nvMsg(e))}
}
function nvCopiarLocal(){
 const f=cur();if(!f||!ehNuvem(f))return;
 const c=nvDados(f);c.id=uid();c.nome=(f.nome||'Ficha')+' (cópia)';fill(c,blank());
 FX.fichas.push(c);FX.ativa=c.id;save();renderFichas();toast('Cópia criada nas suas fichas locais.')}

/* ---------- ações em campanhas ---------- */
/* apelido da campanha: fica nos dados da própria conta (user_metadata), então só o jogador vê e vale em todos os aparelhos */
const nvApelidos=()=>(NV.user&&NV.user.user_metadata&&NV.user.user_metadata.apelidos_camp)||{};
const nvNomeCamp=c=>c?((c.gm_id!=(NV.user&&NV.user.id)&&nvApelidos()[c.id])||c.name||'Campanha'):'Campanha';
async function nvApelidarCamp(cid){
 const c=NV.camps.find(x=>x.id==cid)||(NV.camp&&NV.camp.id==cid?NV.camp:null);if(!c)return;
 let n=prompt('Apelido para "'+c.name+'" (só você vê; deixe vazio para voltar ao nome original):',nvApelidos()[cid]||'');
 if(n===null)return;n=n.trim().slice(0,80);
 await nvAcao(async()=>{const todos={...nvApelidos()};if(n&&n!=c.name)todos[cid]=n;else delete todos[cid];
  const {data,error}=await NV.sb.auth.updateUser({data:{apelidos_camp:todos}});if(error)throw error;
  if(data&&data.user)NV.user=data.user;nvRender()},n&&n!=c.name?'Apelido salvo.':'Voltou ao nome original.')}
async function nvAcao(fn,ok){try{await fn();if(ok)toast(ok)}catch(e){toast(nvMsg(e))}}
function nvUuid(){return crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))}
async function nvCriarCamp(){
 const n=(($('nv-cnome')||{}).value||'').trim();if(!n)return toast('Dê um nome à campanha.');
 await nvAcao(async()=>{
  /* grava e só depois lê: pedir a linha no mesmo comando esbarra na regra de leitura (RLS), que ainda não enxerga a campanha nova */
  const id=nvUuid(),ins=await NV.sb.from('campaigns').insert({id,name:n});if(ins.error)throw ins.error;
  const {data,error}=await NV.sb.from('campaigns').select('*').eq('id',id).single();if(error)throw error;
  NV.camps.push(data);await nvAbrirCamp(data.id)})}
async function nvEntrarCamp(){
 const c=(($('nv-codigo')||{}).value||'').trim();if(!c)return toast('Digite o código de convite.');
 await nvAcao(async()=>{const {data,error}=await NV.sb.rpc('join_campaign',{p_code:c});if(error)throw error;
  await nvCarregarCamps();await nvAbrirCamp(data)},'Você entrou na campanha!')}
async function nvRenomearCamp(){
 const c=NV.camp;if(!c||!nvEhMestre())return;
 const n=(prompt('Novo nome da campanha:',c.name)||'').trim().slice(0,80);if(!n||n==c.name)return;
 await nvAcao(async()=>{const {error}=await NV.sb.from('campaigns').update({name:n}).eq('id',c.id);if(error)throw error;
  c.name=n;const k=NV.camps.find(x=>x.id==c.id);if(k)k.name=n;await nvRecarga();nvRender()},'Campanha renomeada.')}
async function nvPermGeral(chave,valor){
 const c=NV.camp,p={};p[chave]=valor;
 if(chave=='geral_editar_pcs'&&valor)p.geral_ver_pcs=true;
 if(chave=='geral_editar_npcs'&&valor)p.geral_ver_npcs=true;
 if(chave=='geral_ver_pcs'&&!valor)p.geral_editar_pcs=false;
 if(chave=='geral_ver_npcs'&&!valor)p.geral_editar_npcs=false;
 await nvAcao(async()=>{const {error}=await NV.sb.from('campaigns').update(p).eq('id',c.id);if(error)throw error;await nvRecarga()})}
async function nvSetGrant(charId,userId,estado){
 await nvAcao(async()=>{
  if(!estado){const {error}=await NV.sb.from('grants').delete().eq('character_id',charId).eq('user_id',userId);if(error)throw error}
  else{const {error}=await NV.sb.from('grants').upsert({character_id:charId,user_id:userId,campaign_id:NV.camp.id,can_view:estado!='n',can_edit:estado=='e'},{onConflict:'character_id,user_id'});if(error)throw error}
  await nvRecarga()})}
async function nvDonoTipo(charId,kind,owner){
 await nvAcao(async()=>{
  const {data,error}=await NV.sb.from('characters').update({kind,owner_id:kind=='pc'?(owner||null):null}).eq('id',charId).select('rev').maybeSingle();
  if(error)throw error;if(!data)throw new Error('Não foi possível alterar.');
  if(NVMETA[charId])NVMETA[charId].rev=data.rev;           // a nossa cópia continua válida
  await nvRecarga()},'Atualizado.')}
/* ---------- expulsar · sair · excluir (cada um confirma numa janela própria) ---------- */
function nvDlgExpulsar(u){
 nvDlg('expulsar','Expulsar '+esc(nvNome(u))+'?',`<p>Ele perde o acesso à campanha e às fichas. As fichas dele continuam na mesa, com você.</p>
  <label class="nvchk"><input type="checkbox" id="nv-trocar" checked> Gerar outro código de convite, para ele não voltar com o antigo</label>
  <div class="nvacoes"><button data-nv="fechar">Cancelar</button><button class="nvperigo" data-nv="membro-rem-ok" data-id="${u}">Expulsar</button></div>`)}
async function nvRemoverMembro(uid_){
 const trocar=!!($('nv-trocar')&&$('nv-trocar').checked);nvFechar();
 await nvAcao(async()=>{const cid=NV.camp.id;
  let r=await NV.sb.from('grants').delete().eq('campaign_id',cid).eq('user_id',uid_);if(r.error)throw r.error;
  r=await NV.sb.from('members').delete().eq('campaign_id',cid).eq('user_id',uid_).select('user_id');if(r.error)throw r.error;
  if(!r.data||!r.data.length)throw new Error('Não foi possível expulsar. Só o mestre pode fazer isso.');
  if(trocar){const c=await NV.sb.rpc('regenerate_invite',{p_camp:cid});if(c.error)throw c.error}
  await nvRecarga()},trocar?'Jogador expulso e código trocado.':'Jogador expulso.')}
const nvCampDe=cid=>NV.camps.find(c=>c.id==cid)||(NV.camp&&NV.camp.id==cid?NV.camp:null);
/* depois de sair ou excluir: tira as fichas dessa campanha deste aparelho e volta para a lista */
async function nvLargar(cid){
 FX.fichas.filter(f=>ehNuvem(f)&&NVMETA[f.id].camp==cid).forEach(f=>nvTirar(f.id));
 if(NV.camp&&NV.camp.id==cid)nvFecharCamp();await nvCarregarCamps();nvRender()}
function nvDlgSair(cid){const c=nvCampDe(cid);if(!c)return;
 nvDlg('sair','Sair de '+esc(c.name)+'?',`<p>Você perde o acesso às fichas dela. Para voltar, vai precisar do código de convite.</p>
  <div class="nvacoes"><button data-nv="fechar">Cancelar</button><button class="nvperigo" data-nv="camp-sair-ok" data-id="${c.id}">Sair da campanha</button></div>`)}
async function nvSairCamp(cid){nvFechar();
 await nvAcao(async()=>{await nvSincronizar();
  const {data,error}=await NV.sb.from('members').delete().eq('campaign_id',cid).eq('user_id',NV.user.id).select('user_id');if(error)throw error;
  if(!data||!data.length)throw new Error('Não foi possível sair da campanha.');
  await nvLargar(cid)},'Você saiu da campanha.')}
function nvDlgExcluirCamp(cid){const c=nvCampDe(cid);if(!c)return;
 nvDlg('excluir','Excluir '+esc(c.name)+'?',`<p>Apaga a campanha para todos, com <b>todas as fichas</b> dela. Não dá para desfazer.</p>
  <div class="nvform" style="max-width:none"><label>Para confirmar, digite o nome da campanha<input id="nv-confirma" autocomplete="off" data-nome="${esc(c.name)}" placeholder="${esc(c.name)}"></label></div>
  <div class="nvacoes"><button data-nv="fechar">Cancelar</button><button class="nvperigo" data-nv="camp-del-ok" data-id="${c.id}" id="nv-del-ok" disabled>Excluir campanha</button></div>`)}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id=='nv-confirma')$('nv-del-ok').disabled=t.value.trim().toLowerCase()!=t.dataset.nome.trim().toLowerCase()});
async function nvExcluirCamp(cid){nvFechar();
 await nvAcao(async()=>{const {data,error}=await NV.sb.from('campaigns').delete().eq('id',cid).select('id');if(error)throw error;
  if(!data||!data.length)throw new Error('Só o mestre pode excluir a campanha.');
  await nvLargar(cid)},'Campanha excluída.')}
async function nvNovoCodigo(){
 if(!confirm('Gerar um código novo? O código antigo deixa de funcionar (quem já entrou continua na campanha).'))return;
 await nvAcao(async()=>{const {error}=await NV.sb.rpc('regenerate_invite',{p_camp:NV.camp.id});if(error)throw error;await nvRecarga()},'Código novo gerado.')}
async function nvConvites(aberto){
 await nvAcao(async()=>{const {error}=await NV.sb.from('campaigns').update({convites_abertos:aberto}).eq('id',NV.camp.id);if(error)throw error;await nvRecarga()})}
async function nvRenomear(){
 const n=(prompt('Seu nome nas campanhas:',NV.nome)||'').trim().slice(0,40);if(!n||n==NV.nome)return;
 await nvAcao(async()=>{const {error}=await NV.sb.from('profiles').update({display_name:n}).eq('id',NV.user.id);if(error)throw error;
  NV.nome=n;NV.perfis[NV.user.id]=n;if(NV.camp)await nvRecarga();else nvRender()},'Nome atualizado.')}

/* ---------- telas ---------- */
const nvNiv=r=>Array.isArray(r.classes)?r.classes.reduce((a,c)=>a+(+(c&&c.niv)||0),0):0;
/* "Raça Classe de Deus - nv N - Jogador: Nome" (partes vazias somem) */
const nvSub=(r,dono)=>{const dv=String(r.div||'').split(/\s*,\s*/).filter(Boolean).join(' e '),a=[String(r.raca||'').trim(),nvCls(r)!='—'?nvCls(r):''].filter(Boolean).join(' ')||'—';
 return esc(a+(dv?' de '+dv:''))+' - nv '+nvNiv(r)+(dono?' - Jogador: '+esc(dono):'')};
const nvCls=r=>(Array.isArray(r.classes)?r.classes.filter(c=>c&&c.n).map(c=>c.n).join('/'):'')||'—';
function nvRender(){
 const el=$('cmp');if(!el)return;$('cont').textContent='Campanhas online';
 let h='';
 if(NV.estado=='semconfig')h=nvHSemConfig();
 else if(NV.estado=='semlib')h=`<div class="card"><h2>☁️ Campanhas online</h2><p>Não consegui carregar a biblioteca do Supabase (talvez sem internet ou bloqueada). Recarregue a página com conexão.</p></div>`;
 else if(NV.estado=='iniciando'||NV.estado=='carregando')h=`<div class="card"><h2>☁️ Campanhas online</h2><p class="mut">Conectando…</p></div>`;
 else if(NV.estado=='deslogado')h=nvHLogin();
 else h=NV.camp?nvHCamp():nvHLista();
 el.innerHTML=h;
}
function nvHSemConfig(){return `<div class="card"><h2>☁️ Campanhas online</h2>
 <p>Aqui o <b>mestre</b> cria campanhas, convida os jogadores e controla quem vê e quem edita cada ficha — tudo salvo online e sincronizado em tempo real. Para ligar este recurso é preciso um projeto gratuito no <b>Supabase</b>:</p>
 <ol><li>Crie o projeto em supabase.com.</li><li>Abra <b>SQL Editor</b>, cole o conteúdo de <code>supabase/schema.sql</code> e clique em <b>Run</b>.</li><li>Copie a <b>Project URL</b> e a chave <b>anon / publishable</b> (Project Settings → API) para <code>js/config-nuvem.js</code>.</li><li>Publique o site (GitHub Pages, Netlify…) e passe o endereço para os jogadores.</li></ol>
 <p class="mut">Passo a passo completo em <code>supabase/COMO-CONFIGURAR.md</code>. Sem configurar, o site continua funcionando offline como sempre.</p></div>`}
function nvHLogin(){const criar=NV.modo=='criar',F=NV.form||{};
 return `<div class="card"><h2>🏰 ${criar?'Criar conta':'Entrar'}</h2>${NV.aviso?`<p class="mut">${esc(NV.aviso)}</p>`:''}
 <div class="nvform"><button class="nvdisc" data-nv="discord"${NV.ocupado?' disabled':''}>Entrar com Discord</button><div class="nvou"><span>ou</span></div>
 ${criar?`<label>Seu nome nas campanhas<input id="nv-nome" maxlength="40" autocomplete="nickname" placeholder="ex.: Ana" value="${esc(F.nome||'')}"></label>
 <label>Login <small>(opcional se informar e-mail)</small><input id="nv-login" maxlength="20" autocapitalize="off" autocomplete="username" placeholder="ex.: ana_mago" value="${esc(F.login||'')}"></label><div class="nvst" id="nv-login-st"></div>
 <label>E-mail <small>(opcional se informar login — dá para adicionar depois)</small><input id="nv-email" type="email" autocomplete="email" value="${esc(F.email||'')}"></label>`
 :`<label>Login ou e-mail<input id="nv-ident" autocapitalize="off" autocomplete="username" value="${esc(F.ident||'')}"></label>`}
 <label>Senha<input id="nv-senha" type="password" autocomplete="${criar?'new-password':'current-password'}" placeholder="${criar?'mínimo 6 caracteres':''}"></label>
 <div class="nverr">${esc(NV.erro)}</div>
 <div class="nvinline"><button class="pri" data-nv="login"${NV.ocupado?' disabled':''}>${criar?'Criar conta':'Entrar'}</button>
 <button data-nv="modo" data-id="${criar?'entrar':'criar'}">${criar?'Já tenho conta':'Criar conta'}</button></div></div>
 <p class="mut" style="margin-top:12px">Suas fichas locais (aba Fichas) continuam só no seu navegador. As fichas de campanha ficam online.</p></div>`}
function nvHLista(){
 return `<div class="nvtop"><h2>🏰 Suas campanhas</h2><span class="grow"></span><span class="mut">${esc(NV.nome)}</span>
  <button class="mini" data-nv="renomear" title="Mudar seu nome">✎</button><button class="mini" data-nv="conta" title="Login, e-mail, senha e Discord">👤 Conta</button><button class="mini" data-nv="sair">Sair</button></div>
 ${NV.conta?nvHConta():''}
 ${NV.erro?`<div class="nverr">${esc(NV.erro)}</div>`:''}
 <div class="nvgrid">${NV.camps.map(c=>{const gm=c.gm_id==NV.user.id;return `<div class="nvcartao"><button class="nvcamp" data-nv="camp" data-id="${c.id}"><b>${esc(nvNomeCamp(c))}</b><span><span class="nvbadge${gm?' gm':''}">${gm?'Mestre':'Jogador'}</span></span></button>
  <button class="nvx" data-nv="${gm?'camp-del':'camp-sair'}" data-id="${c.id}">${gm?'🗑 Excluir':'🚪 Sair'}</button>${gm?'':`<button class="nvx nvap" data-nv="camp-apelido" data-id="${c.id}" title="Dar um apelido (só você vê)">🏷️ Apelido</button>`}</div>`}).join('')||'<div class="nvvazio">Você ainda não está em nenhuma campanha.</div>'}</div>
 <div class="card" style="margin-top:16px"><h3>Criar campanha (você será o mestre)</h3><div class="nvinline"><input id="nv-cnome" maxlength="80" placeholder="Nome da campanha"><button class="pri" data-nv="camp-nova">＋ Criar</button></div></div>
 <div class="card"><h3>Entrar com código de convite</h3><div class="nvinline"><input id="nv-codigo" maxlength="20" placeholder="código do mestre" autocapitalize="off"><button data-nv="camp-entrar">Entrar</button></div></div>`}
function nvLinha(r,caminho){
 const ed=!!NV.perm[r.id],gm=nvEhMestre(),meu=r.owner_id==NV.user.id,dono=r.owner_id&&!meu?nvNome(r.owner_id):'';
 return `<div class="nvrow" draggable="true" data-cpdrag="f:${r.id}" data-cpdrop="f:${r.id}"><span class="nvico" data-cid="${r.id}">${r.kind=='npc'?'👹':'🧙'}</span><div class="nvtx"><b>${esc(r.nome||'Sem nome')}</b><small>${nvSub(r,dono)}${caminho?` · <span class="cppath">📁 ${esc(caminho)}</span>`:''}</small></div>
 <span class="nvb ${ed?'ed':'ro'}">${ed?'✏️ pode editar':'👁 só leitura'}</span>
 <button class="pri" data-nv="abrir" data-id="${r.id}">Abrir</button>
 ${gm?`<button data-nv="perm" data-id="${r.id}" title="Permissões desta ficha" aria-label="Permissões">🔑</button>`:''}
 ${gm||meu?`<button data-nv="del" data-id="${r.id}" title="Excluir ficha" aria-label="Excluir">🗑</button>`:''}
 <button class="cpmvb" data-cp="mover" data-id="f:${r.id}" title="Mover para uma pasta" aria-label="Mover ${esc(r.nome||'ficha')} para uma pasta">⇄</button></div>`}
function nvHCamp(){
 const c=NV.camp,gm=nvEhMestre(),L=NV.lista;
 const chk=(k,l)=>`<input type="checkbox" data-nvg="${k}" ${c[k]?'checked':''} aria-label="${l}">`;
 return `<div class="nvtop"><button data-nv="voltar-lista">← Campanhas</button><h2>${esc(nvNomeCamp(c))}</h2>${gm?'':`<button class="mini" data-nv="camp-apelido" data-id="${c.id}" title="Dar um apelido (só você vê)" aria-label="Dar um apelido à campanha">🏷️</button>`}${gm?`<button class="mini" data-nv="camp-ren" title="Renomear a campanha" aria-label="Renomear a campanha">✎</button>`:''}<span class="nvbadge${gm?' gm':''}">${gm?'Mestre':'Jogador'}</span><span class="grow"></span><button class="nvperigo leve" data-nv="${gm?'camp-del':'camp-sair'}" data-id="${c.id}">${gm?'🗑 Excluir campanha':'🚪 Sair da campanha'}</button><button class="pri" data-nv="vtt">🗺️ Mesa tática</button>
  <span class="mut nvstat">${nvStatTxt()}</span></div>
 ${NV.ocupado?'<p class="mut">Carregando…</p>':''}
 ${gm?`<div class="card"><h3>Convite</h3><div class="nvinline"><span class="nvcode">${esc(c.invite_code)}</span><button data-nv="copiar-codigo">Copiar</button><button data-nv="novo-codigo">Gerar outro</button>
   <label class="nvinline" style="gap:6px"><input type="checkbox" data-nvc="convites" ${c.convites_abertos?'checked':''} style="width:auto"> aceitando jogadores novos</label></div>
   <p class="mut">Passe este código aos jogadores: eles criam conta, clicam em “Entrar com código” e pronto.</p></div>
  <div class="card"><h3>Permissões gerais dos jogadores</h3>
   <table class="nvgeral"><tr><th></th><th>Ver</th><th>Editar</th></tr>
   <tr><td>Fichas de personagens (PCs) de outros jogadores</td><td>${chk('geral_ver_pcs','Ver PCs')}</td><td>${chk('geral_editar_pcs','Editar PCs')}</td></tr>
   <tr><td>Fichas de NPCs</td><td>${chk('geral_ver_npcs','Ver NPCs')}</td><td>${chk('geral_editar_npcs','Editar NPCs')}</td></tr></table>
   <p class="mut">Cada jogador sempre vê e edita a própria ficha. Para abrir exceções (liberar ou bloquear <i>um</i> jogador em <i>uma</i> ficha), use o botão 🔑 da ficha — a exceção vence a regra geral.</p></div>`:''}
 ${typeof rcCardHTML=='function'?rcCardHTML(c,gm):''}
 <div class="card"><h3>Participantes</h3>
  <div class="nvgente"><span class="nvpess">👑 <b>${esc(nvNome(c.gm_id))}</b> <small>mestre</small></span>
  ${NV.membros.map(m=>`<span class="nvpess">${esc(nvNome(m.user_id))}${m.user_id==NV.user.id?' <small>(você)</small>':''}${gm?`<button data-nv="membro-rem" data-id="${m.user_id}" title="Expulsar da campanha" aria-label="Expulsar ${esc(nvNome(m.user_id))}">✕ expulsar</button>`:''}</span>`).join('')}</div>
  ${NV.membros.length?'':'<div class="nvvazio">Ninguém entrou ainda.</div>'}</div>
 <div class="nvtop" style="margin-top:6px"><h2>📜 Fichas</h2><span class="grow"></span><button class="pri" data-nv="ficha-nova">＋ Nova ficha</button><button data-nv="ficha-local">⇪ Enviar ficha local</button></div>
 ${cpBuscaHTML()}
 <div id="cpwrap">${cpSecoes()}</div>`}

/* ---------- diálogos ---------- */
function nvDlg(id,titulo,corpo){NV.dlg=id;const d=$('nvdlg');
 d.innerHTML=`<div class="nvd"><div class="nvdh"><h2>${titulo}</h2><button class="mini" data-nv="fechar" aria-label="Fechar">✕</button></div>${corpo}</div>`;
 if(!d.open)d.showModal()}
const nvFechar=()=>{NV.dlg=null;const d=$('nvdlg');if(d.open)d.close()};
$('nvdlg').addEventListener('close',()=>{NV.dlg=null});
function nvOptsDono(sel){return `<option value="">— sem dono —</option>`+[NV.camp.gm_id,...NV.membros.map(m=>m.user_id)].map(u=>`<option value="${u}"${u==sel?' selected':''}>${esc(nvNome(u))}${u==NV.camp.gm_id?' (mestre)':''}</option>`).join('')}
function nvDlgNova(modo){
 const gm=nvEhMestre()||!!(window.papPode&&papPode(NV.camp.id,'editar_fichas')),locais=FX.fichas.filter(f=>!ehNuvem(f));
 if(modo=='local'&&!locais.length)return toast('Você não tem fichas locais para enviar.');
 nvDlg('nova:'+modo,modo=='local'?'Enviar ficha local para a campanha':'Nova ficha',`<div class="nvform" style="max-width:none">
  ${modo=='local'?`<label>Ficha<select id="nvn-loc">${locais.map(f=>`<option value="${f.id}">${esc(f.nome||'Sem nome')}</option>`).join('')}</select></label>`:`<label>Nome do personagem<input id="nvn-nome" maxlength="80" placeholder="Novo personagem"></label>`}
  ${modo=='local'?`<label class="nvchk"><input type="checkbox" id="nvn-sync" checked> 🔗 Manter a ficha local e a da campanha sincronizadas <small>(o que mudar numa aparece na outra)</small></label>`:''}
  ${gm?`<label>Tipo<select id="nvn-tipo"><option value="npc">NPC (só o mestre, a menos que libere)</option><option value="pc">Personagem de jogador (PC)</option></select></label>
  <label>Dono (se for PC)<select id="nvn-dono">${nvOptsDono(NV.user.id)}</select></label>`:`<p class="mut">Será um personagem seu (PC).</p>`}
  ${NV.novaPasta?`<p class="mut">📁 Será criada na pasta <b>${esc(cpCaminho(NV.novaPasta.pasta))}</b>.</p>`:''}
  <button class="pri" data-nv="nova-ok" data-id="${modo}">${modo=='local'?'Enviar':'Criar e abrir'}</button></div>`);
 if(gm&&NV.novaPasta&&$('nvn-tipo'))$('nvn-tipo').value=NV.novaPasta.s=='npc'?'npc':'pc'}
async function nvNovaOk(modo){
 const gm=nvEhMestre()||!!(window.papPode&&papPode(NV.camp.id,'editar_fichas')),kind=gm?$('nvn-tipo').value:'pc',owner=gm?$('nvn-dono').value:NV.user.id;
 let f,orig=null;
 if(modo=='local'){const o=FX.fichas.find(x=>x.id==$('nvn-loc').value);if(!o)return;orig=o;f=JSON.parse(JSON.stringify(o))}
 else{f=blank();f.nome=($('nvn-nome').value||'').trim()||'Novo personagem'}
 const np=NV.novaPasta;NV.novaPasta=null;                                            // pasta de destino (js/camp-pastas.js)
 const sinc=!!(orig&&!orig.vinc&&$('nvn-sync')&&$('nvn-sync').checked&&typeof vcHash=='function'),h0=sinc?vcHash(orig):'';   // vínculo (js/vinculo.js)
 nvFechar();
 await nvAcao(async()=>{const id=await nvCriar(f,kind,owner);
  if(np&&np.pasta)cpMover('f:'+id,{pasta:np.pasta});
  if(sinc){const r=NV.lista.find(x=>x.id==id);orig.vinc={c:id,camp:NV.camp.id,rev:r?r.rev:1,h:h0};VC.estado[orig.id]={e:'ok'};save();vcAssinar()}
  await nvAbrirFicha(id)},modo=='local'?(sinc?'Ficha enviada e sincronizada com a local.':'Ficha enviada para a campanha.'):'')}
function nvDlgPerm(id){
 const r=NV.lista.find(x=>x.id==id);if(!r)return;const c=NV.camp,pc=r.kind=='pc';
 const gv=pc?c.geral_ver_pcs:c.geral_ver_npcs,ge=pc?c.geral_editar_pcs:c.geral_editar_npcs,padrao=ge?'pode ver e editar':gv?'pode ver':'não vê';
 const linhas=NV.membros.map(m=>{
  if(m.user_id==r.owner_id)return `<div class="nvmem"><span>${esc(nvNome(m.user_id))}</span><small>dono — sempre vê e edita</small></div>`;
  const g=NV.grants.find(x=>x.character_id==id&&x.user_id==m.user_id),est=!g?'':g.can_edit?'e':g.can_view?'v':'n';
  return `<div class="nvmem"><span>${esc(nvNome(m.user_id))}</span><select data-nvc="grant" data-id="${id}" data-u="${m.user_id}" aria-label="Permissão de ${esc(nvNome(m.user_id))}">
   <option value=""${est==''?' selected':''}>Padrão (${padrao})</option><option value="v"${est=='v'?' selected':''}>Pode ver</option><option value="e"${est=='e'?' selected':''}>Pode ver e editar</option><option value="n"${est=='n'?' selected':''}>Bloqueado</option></select></div>`}).join('');
 nvDlg('perm:'+id,`🔑 ${esc(r.nome||'Ficha')}`,`<div class="nvform" style="max-width:none">
  <label>Tipo<select data-nvc="tipo" data-id="${id}"><option value="pc"${pc?' selected':''}>Personagem de jogador (PC)</option><option value="npc"${!pc?' selected':''}>NPC</option></select></label>
  ${pc?`<label>Dono<select data-nvc="dono" data-id="${id}">${nvOptsDono(r.owner_id)}</select></label>`:''}</div>
  <div><div class="nvsec">Jogadores</div>${linhas||'<div class="nvvazio">Nenhum jogador na campanha ainda.</div>'}
  <p class="mut">“Padrão” segue a permissão geral da campanha para ${pc?'PCs':'NPCs'}. “Bloqueado” esconde esta ficha desse jogador mesmo que a regra geral libere.</p></div>`)}

/* ---------- ficha de campanha aberta: faixa + somente leitura ---------- */
function nvPosRender(){
 const f=cur();if(!f||!ehNuvem(f))return;const m=NVMETA[f.id],main=document.querySelector('#fx .fmain');if(!main)return;
 const camp=NV.camps.find(c=>c.id==m.camp),quem=m.kind=='npc'?'NPC':'PC'+(m.owner?' de '+esc(nvNome(m.owner)):'');
 main.insertAdjacentHTML('afterbegin',`<div class="nvbanner ${m.edit?'ed':'ro'}"><span>☁️ <b>${esc(nvNomeCamp(camp))}</b> · ${quem} · ${m.edit?'<b>você pode editar</b> (salva sozinho)':'🔒 <b>somente leitura</b>'} <small class="nvstat">${nvStatTxt()}</small></span>
  <span class="nvbtns"><button class="mini" data-nv="voltar">← Campanha</button>${typeof vcBannerBtns=='function'?vcBannerBtns(f):''}<button class="mini" data-nv="copiar" title="Cria uma cópia só sua, nas fichas locais (sem sincronizar)">⬇ Copiar para minhas fichas</button></span></div>`);
 if(!m.edit){main.classList.add('nvro');main.querySelectorAll('input,select,textarea').forEach(i=>{if(!i.closest('.nvbanner'))i.disabled=true})}
}
const NV_LIVRE=new Set(['tab','rolla','rolls','rollclr','exp','dup']);   // ações que não alteram a ficha
function nvSoLeitura(){const f=cur();return !!(f&&ehNuvem(f)&&!NVMETA[f.id].edit)}
document.addEventListener('click',e=>{
 if(!nvSoLeitura()||!e.target.closest)return;
 const t=e.target;if(!t.closest('#v-fichas .fmain')||t.closest('.nvbanner'))return;
 const b=t.closest('button,[data-a],[data-ca],[data-rx],[data-par],[data-pa]');if(!b)return;
 if(NV_LIVRE.has(b.dataset.a)||b.dataset.pa=='side'||b.dataset.abas||b.dataset.vc)return;
 e.stopImmediatePropagation();e.preventDefault();toast('🔒 Ficha somente leitura — você não tem permissão para editar.')},true);
['paste','drop'].forEach(ev=>document.addEventListener(ev,e=>{if(nvSoLeitura()&&view=='fichas'){e.stopImmediatePropagation();e.preventDefault()}},true));

/* ---------- eventos da aba Campanhas ---------- */
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-nv]');if(!el||!el.closest('#v-campanhas,#nvdlg,#fx'))return;
 const a=el.dataset.nv,id=el.dataset.id;
 switch(a){
  case 'login':nvEntrar();break;
  case 'modo':NV.modo=id;NV.erro='';NV.aviso='';nvRender();break;
  case 'sair':nvSair();break;
  case 'discord':nvDiscord(false);break;
  case 'vincular-discord':nvDiscord(true);break;
  case 'conta':NV.conta=true;nvRender();break;
  case 'conta-fechar':NV.conta=false;nvRender();break;
  case 'salvar-login':nvSalvarLogin();break;
  case 'salvar-email':nvSalvarEmail();break;
  case 'salvar-senha':nvSalvarSenha();break;
  case 'renomear':nvRenomear();break;
  case 'camp':nvAbrirCamp(id);break;
  case 'camp-nova':nvCriarCamp();break;
  case 'camp-entrar':nvEntrarCamp();break;
  case 'voltar-lista':nvFecharCamp();break;
  case 'vtt':vtAbrir();break;
  case 'camp-apelido':nvApelidarCamp(id);break;
  case 'camp-ren':nvRenomearCamp();break;
  case 'camp-del':nvDlgExcluirCamp(id);break;
  case 'camp-del-ok':nvExcluirCamp(id);break;
  case 'camp-sair':nvDlgSair(id);break;
  case 'camp-sair-ok':nvSairCamp(id);break;
  case 'copiar-codigo':{const c=NV.camp.invite_code;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast('Código copiado: '+c),()=>toast('Código: '+c));break}
  case 'novo-codigo':nvNovoCodigo();break;
  case 'membro-rem':nvDlgExpulsar(id);break;
  case 'membro-rem-ok':nvRemoverMembro(id);break;
  case 'ficha-nova':NV.novaPasta=null;nvDlgNova('nova');break;
  case 'ficha-local':NV.novaPasta=null;nvDlgNova('local');break;
  case 'nova-ok':nvNovaOk(id);break;
  case 'abrir':nvAbrirFicha(id);break;
  case 'perm':nvDlgPerm(id);break;
  case 'del':nvExcluir(id);break;
  case 'fechar':nvFechar();break;
  case 'voltar':go('campanhas');break;
  case 'copiar':nvCopiarLocal();break;
 }});
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset;if(!d||!el.closest||!el.closest('#v-campanhas,#nvdlg'))return;
 if(d.nvg)nvPermGeral(d.nvg,el.checked);
 else if(d.nvc=='convites')nvConvites(el.checked);
 else if(d.nvc=='grant')nvSetGrant(d.id,d.u,el.value);
 else if(d.nvc=='tipo'){const r=NV.lista.find(x=>x.id==d.id);nvDonoTipo(d.id,el.value,r&&r.owner_id)}
 else if(d.nvc=='dono'){const r=NV.lista.find(x=>x.id==d.id);nvDonoTipo(d.id,r?r.kind:'pc',el.value)}});
document.addEventListener('keydown',e=>{if(e.key!='Enter'||!e.target.id)return;
 if(['nv-email','nv-senha','nv-nome','nv-ident','nv-login'].includes(e.target.id))nvEntrar();
 else if(e.target.id=='nv-clogin')nvSalvarLogin();else if(e.target.id=='nv-cemail')nvSalvarEmail();else if(e.target.id=='nv-csenha2')nvSalvarSenha();
 else if(e.target.id=='nv-cnome')nvCriarCamp();else if(e.target.id=='nv-codigo')nvEntrarCamp()});

document.addEventListener('input',e=>{const t=e.target;if(t&&(t.id=='nv-login'||t.id=='nv-clogin'))nvChecaLogin(t)});
nvInit();

/* ---------- retrato da ficha como ícone na lista da campanha ----------
   A lista só traz campos leves (imgv = carimbo da imagem, imgp = enquadramento). A imagem em si é buscada em lotes,
   reduzida a miniatura e guardada em memória por carimbo: só baixa de novo se a imagem da ficha mudar. */
NV.th=NV.th||{};
const nvChaveImg=r=>String(r.imgv||'x');
function nvMini(src){return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(1,128/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round(i.naturalHeight*k)),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);try{ok(c.toDataURL('image/webp',.8))}catch(e){ok('')}};i.onerror=()=>ok('');i.src=src})}
function nvPintaIcos(){document.querySelectorAll('.nvico[data-cid]').forEach(el=>{
 const id=el.dataset.cid,t=NV.th[id],r=(NV.lista||[]).find(x=>x.id==id);
 if(t&&t.u){const p=(r&&r.imgp)||{},x=Number.isFinite(+p.x)?+p.x:50,y=Number.isFinite(+p.y)?+p.y:50;
  if(!el.classList.contains('nvimg')){el.dataset.em=el.textContent;el.textContent=''}
  el.classList.add('nvimg');el.style.backgroundImage='url("'+t.u.replace(/["\\\s]/g,c=>encodeURIComponent(c))+'")';el.style.backgroundPosition=x+'% '+y+'%'}
 else if(el.classList.contains('nvimg')){el.classList.remove('nvimg');el.style.backgroundImage='';el.textContent=el.dataset.em||'🧙'}})}
async function nvThumbs(){
 if(NV.thBusy||!NV.sb||!Array.isArray(NV.lista))return;
 const falta=()=>NV.lista.filter(r=>!NV.th[r.id]||NV.th[r.id].k!==nvChaveImg(r));
 if(!falta().length)return;
 NV.thBusy=true;let ok=true;
 try{for(let lote=falta().slice(0,6);lote.length;lote=falta().slice(0,6)){
  const {data,error}=await NV.sb.from('characters').select('id,img:data->>img').in('id',lote.map(r=>r.id));
  if(error)throw error;
  for(const r of lote){const d=(data||[]).find(x=>x.id==r.id);let u=(d&&d.img)||'';
   if(/^data:image\//.test(u))u=await nvMini(u);else if(!/^https?:\/\/\S+$/i.test(u))u='';
   NV.th[r.id]={k:nvChaveImg(r),u}}
  nvPintaIcos()}}
 catch(e){ok=false}
 NV.thBusy=false;
 if(ok&&falta().length)setTimeout(nvThumbs,300)}
;(function(){const _r=nvRender;nvRender=function(){const x=_r.apply(this,arguments);try{nvPintaIcos();nvThumbs()}catch(e){}return x}})();
