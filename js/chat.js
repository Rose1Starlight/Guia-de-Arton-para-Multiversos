/* =====================================================================
   MESA — chat de rolagens (js/dados.js é o motor de dados)
   • Digite rolagens no estilo Rollem / Dice Maiden:  2d6+3 · d20 vant · 4d6k3 · 1d20+@luta ca19 x3 ; dano: 1d8+@for
   • Rolagens da ficha (atributos, perícias, ataques, macros, magias) aparecem aqui também.
   • Em campanha online as rolagens vão para a mesa (todos veem) ou só para o mestre,
     conforme o seletor; fora de campanha, tudo fica só na sua tela.
   • Servidor: tabela "rolagens" (supabase/mesa-rolagens.sql) — o RLS esconde as ocultas de quem não é mestre.
   ===================================================================== */
const CH={cid:null,msgs:[],ids:new Set(),open:false,unread:0,canal:null,poll:0,seq:0,
 vis:(()=>{try{const v=localStorage.getItem('arton_chat_vis');return v=='gm'||v=='eu'?v:'todos'}catch(e){return 'todos'}})(),
 alias:(()=>{try{return JSON.parse(localStorage.getItem('arton_chat_alias')||'{}')||{}}catch(e){return {}}})(),
 sel:(()=>{try{return localStorage.getItem('arton_chat_mesa')||'auto'}catch(e){return 'auto'}})(),
 bg:{},nl:{},hist:[]};
const chSalvaAlias=()=>{try{localStorage.setItem('arton_chat_alias',JSON.stringify(CH.alias))}catch(e){}};
const chHora=d=>new Date(d||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});

/* campanha "ativa": a da ficha aberta (se for de campanha) ou a campanha aberta na aba Campanhas */
function chCid(){
 if(typeof NV=='undefined'||!NV.sb||!NV.user)return null;
 if(typeof VT!='undefined'&&VT.alvo!==undefined)return VT.alvo||null;   /* mesa escolhida no seletor do VTT ('' = pessoal) */
 try{const f=(typeof view!='undefined'&&view=='fichas')?cur():null;if(f&&ehNuvem(f))return NVMETA[f.id].camp}catch(e){}
 return NV.camp?NV.camp.id:null}
const chCampNome=cid=>{try{return nvNomeCamp(NV.camps.find(c=>c.id==cid)||(NV.camp&&NV.camp.id==cid?NV.camp:null))}catch(e){return 'Campanha'}};
const chGmId=cid=>{try{return (NV.camps.find(c=>c.id==cid)||{}).gm_id}catch(e){return null}};


/* ---------- escolha da mesa do chat (independente da Jukebox) ----------
   sel: 'auto' = segue a ficha/campanha aberta · 'local' = só nesta tela · <id> = mesa escolhida */
function mesaSelValida(sel){const C=(typeof NV!='undefined'&&NV.camps)||[];return sel&&sel!='auto'&&sel!='local'&&C.some(c=>c.id==sel)}
function mesaCidDe(sel){if(typeof NV=='undefined'||!NV.sb||!NV.user)return null;
 if(sel=='local')return null;if(mesaSelValida(sel))return sel;return chCid()}
const chMesaCid=()=>mesaCidDe(CH.sel);
function mesaOpcoes(nl){nl=nl||{};const C=(typeof NV!='undefined'&&NV.camps)||[],me=typeof NV!='undefined'&&NV.user?NV.user.id:null;
 return '<option value="auto">🔄 Automática (campanha aberta)</option><option value="local">💻 Só local (sem mesa)</option>'+
  C.map(c=>`<option value="${esc(c.id)}">${esc(nvNomeCamp(c))} · ${c.gm_id==me?'Mestre':'Jogador'}${nl[c.id]?' 🔴 '+nl[c.id]+' nova(s)':''}</option>`).join('')}
function mesaSelFill(el,sel,nl){if(!el)return;const h=mesaOpcoes(nl);if(el._h!==h){el._h=h;el.innerHTML=h}
 const v=sel=='auto'||sel=='local'||mesaSelValida(sel)?sel:'auto';if(el.value!=v)el.value=v;
 el.disabled=typeof NV=='undefined'||!NV.user;el.title=el.disabled?'Entre na sua conta (aba Campanhas) para escolher uma mesa':'Escolha a mesa'}
function chEscolheMesa(v){CH.sel=v;try{localStorage.setItem('arton_chat_mesa',v)}catch(e){}chSync();chCab()}

/* ---------- variáveis da ficha atual (@for, @luta…) ---------- */
/* personagem do chat: 'auto' = ficha aberta · ou o id de uma ficha escolhida no seletor 🧙 (vale para @variáveis, /m, /gastar e o nome nas rolagens) */
try{CH.pj=localStorage.getItem('arton_chat_pj')||'auto'}catch(e){CH.pj='auto'}
/* modo 'token': segue o token selecionado na mesa tática (guarda o último selecionado ao clicar no vazio) */
function chToken(){try{if(typeof VT=='undefined'||!VT.open||!VT.tokens)return null;
 const ach=id=>VT.tokens.find(x=>x.id==id)||null;let t=ach(VT.sel);if(t)CH.tkUlt=t.id;else t=ach(CH.tkUlt);return t}catch(e){return null}}
const chTokPode=t=>{try{return !!t&&(VT.gm||!VT.cid||vtPode(t))}catch(e){return false}};
/* token de ameaça (t.am) sem ficha: variáveis tiradas do bestiário (atributos “For –2, Des 2…”, Fort/Ref/Vont, perícias, iniciativa) */
function chAmVars(t){try{if(!t||!t.am||typeof AMF=='undefined')return null;if(!window.AMF_OK){if(window.carregaAmeacas)carregaAmeacas().catch(()=>{});return null}const a=AMF.find(x=>x.id==t.am);if(!a)return null;
 const n=v=>{const m=String(v==null?'':v).replace(/[–−]/g,'-').match(/-?\d+/);return m?+m[0]:null},V={};
 const sl=x=>DXN(x).replace(/[^a-z0-9_]/g,''),put=(k,l,v)=>{if(v==null)return;V[k]=v;if(l)V[sl(l)]=v};
 String(a.at||'').split(',').forEach(x=>{const m=x.trim().match(/^(\S+)\s+(.+)$/);if(!m)return;const at=ATR.find(r=>DXN(r[2])==DXN(m[1])||DXN(r[1]).startsWith(DXN(m[1])));if(at)put(at[0],at[1],n(m[2]))});
 put('fort','fortitude',n(a.fo));put('refl','reflexos',n(a.re));put('vont','vontade',n(a.vo));put('inic','iniciativa',n(a.ini));put('perc','percepcao',n(a.pc));
 String(a.pe||'').split(',').forEach(x=>{const m=x.trim().match(/^(.+?)\s*([+\-–−]\s*\d+)/);if(!m)return;const k=PER.find(r=>DXN(r[1])==DXN(m[1].trim()));if(k)put(k[0],k[1],n(m[2]))});
 V.def=+t.def||n(a.df)||0;V.pv=+t.pv||0;V.pm=+t.pm||0;V.pvmax=+t.pvm||V.pv;V.pmmax=+t.pmm||0;return V}catch(e){return null}}
/* resolve quem rola: {f:ficha, t:token|null, vars:{…}|null (ameaça sem ficha), nota:aviso} */
function chAlvo(){try{
 if(CH.pj=='token'){const t=chToken(),nm=t?(t.hNome?'???':(t.nome||'Token')):'';
  if(!t)return {f:cur(),t:null,nota:'nenhum token selecionado'};
  const f=vtFicha(t);
  if(!chTokPode(t))return {f:cur(),t:null,nota:nm+' não é seu'};
  if(!f){const V=chAmVars(t);if(V)return {f:null,t,vars:V,nota:''};return {f:cur(),t:null,nota:nm+' sem ficha'}}
  return {f,t,nota:''}}
 if(CH.pj&&CH.pj!='auto'){const f=FX.fichas.find(x=>x.id==CH.pj);if(f)return {f,t:null,nota:''}}
 return {f:cur(),t:null,nota:''}}catch(e){return {f:null,t:null,nota:''}}}
const chFicha=()=>chAlvo().f;
function chPjFill(){const el=$('chpj');if(!el)return;let L=[],ab=null;try{L=FX.fichas||[];ab=cur()}catch(e){}
 const emVtt=typeof VT!='undefined'&&VT.open;let tk='🎯 Token selecionado';
 if(!emVtt)tk+=' (abra a mesa tática)';else if(CH.pj=='token'){const A=chAlvo(),t=chToken();tk+=t?' — '+(t.hNome?'???':(t.nome||'Token'))+(A.vars?' (ameaça: atributos do bestiário)':A.nota?' ('+A.nota+(A.f?' → usa '+(A.f.nome||'ficha'):'')+')':''):' (nenhum)'}
 const h='<option value="auto">📂 Ficha aberta'+(ab&&ab.nome?' — '+esc(ab.nome):' (nenhuma)')+'</option><option value="token">'+esc(tk)+'</option>'+L.map(f=>`<option value="${esc(f.id)}">${esc(f.nome||'Sem nome')}</option>`).join('');
 if(el._h!==h){el._h=h;el.innerHTML=h}
 const v=CH.pj=='token'||(CH.pj!='auto'&&L.some(f=>f.id==CH.pj))?CH.pj:'auto';if(el.value!==v)el.value=v}
function chEscolhePj(v){CH.pj=v||'auto';try{localStorage.setItem('arton_chat_pj',CH.pj)}catch(e){}chPjFill();const A=chAlvo(),f=A.f;toast(CH.pj=='token'?(A.t?'🎯 Rolando como '+(A.t.hNome?'o token':(A.t.nome||'token')):'🎯 Segue o token selecionado'+(A.nota?' ('+A.nota+')':'')):f?'🧙 Rolando como '+(f.nome||'personagem'):'Nenhuma ficha selecionada')}
const chPosGasto=()=>{try{if(typeof vtSync=='function'&&typeof VT!='undefined'&&VT.open)vtSync()}catch(e){}};   /* depois de gastar PV/PM, o token acompanha a ficha */
function chSubst(){const A=chAlvo(),f=A.f;if(A.vars)return e=>mcSubst(e,A.vars);if(!f)return null;let V;try{V=mcVars(f,derive(f));
  if(A.t&&typeof vtLe=='function'){const r=vtLe(f,A.t);Object.assign(V,{def:r.def,pvmax:r.pvm,pmmax:r.pmm,pv:+A.t.pv||0,pm:+A.t.pm||0})}}catch(e){return null}return e=>mcSubst(e,V)}   /* no modo 🎯: Defesa, PV e PM do TOKEN (com condições e efeitos) */
const chPersonagem=()=>{try{const A=chAlvo();if(A.t)return A.t.hNome?'???':String(A.t.nome||(A.f&&A.f.nome)||'').slice(0,120);return A.f&&A.f.nome?String(A.f.nome).slice(0,120):''}catch(e){return ''}};   /* token com nome oculto → ??? (a mesa toda vê) */

/* ---------- apagar o histórico SÓ PARA MIM ----------
   Não mexe no banco: guarda neste navegador (por conta e por mesa) até onde a pessoa apagou. Os outros continuam vendo tudo. */
const chCorteK=cid=>'arton_chat_corte_'+((typeof NV!='undefined'&&NV.user&&NV.user.id)||'')+'_'+cid;
const chCorte=cid=>{try{return localStorage.getItem(chCorteK(cid))||''}catch(e){return ''}};
const chApagada=(m,cid)=>{const c=cid&&!m.local?chCorte(cid):'';return !!c&&Date.parse(m.created_at)<=Date.parse(c)};
function chApagaPraMim(){const cid=CH.cid;
 if(cid){const ult=CH.msgs.filter(m=>!m.local).map(m=>m.created_at).sort((a,b)=>Date.parse(a)-Date.parse(b)).pop();
  if(ult)try{localStorage.setItem(chCorteK(cid),ult)}catch(e){toast('Não consegui salvar: o histórico volta ao recarregar.')}}
 CH.msgs=[];CH.ids=new Set();CH.unread=0;chRender()}

/* ---------- mensagens ---------- */
/* Dados 3D (js/dados3d.js): a mensagem de rolagem só entra no chat quando os dados param de rolar */
function chAdd(m){return window.D3D?window.D3D.chat(m,chAdd0):chAdd0(m)}
function chAdd0(m){if(chApagada(m,CH.cid))return false;if(m.id&&CH.ids.has(m.id))return false;if(m.id)CH.ids.add(m.id);CH.msgs.push(m);if(CH.msgs.length>300){const x=CH.msgs.shift();if(x.id)CH.ids.delete(x.id)}
 const mine=m.local||(NV.user&&m.user_id==NV.user.id);
 if(!CH.open&&!mine){CH.unread++}
 chRender();return true}
function chLocal(partes,texto,extra){chAdd({id:'l'+(++CH.seq),local:true,kind:partes&&partes.length&&!partes[0].txt?'roll':'msg',partes:partes||[],texto:texto||'',autor:'Você',personagem:'',created_at:new Date().toISOString(),...extra})}

async function chEnvia(kind,partes,texto,oculto,personagem){
 const cid=chMesaCid();
 if(!cid||CH.vis=='eu'&&!oculto){return chLocal(partes,texto,{personagem,aviso:cid?'só você':''})}
 if(kind=='roll'&&partes&&partes.length&&window.DADOS_DEUSES)partes=[{...partes[0],deus:DADOS_DEUSES.escolha()},...partes.slice(1)];
 const row={campaign_id:cid,autor:String(NV.nome||'Jogador').slice(0,80),personagem:personagem||'',kind,texto:texto||'',partes:partes||[],oculto:!!oculto};
 try{const {data,error}=await NV.sb.from('rolagens').insert(row).select().single();if(error)throw error;if(data)chAdd(data)}
 catch(e){chLocal(partes,texto,{personagem,aviso:'não enviado: '+(typeof nvMsg=='function'?nvMsg(e):e.message)});if(/relation|does not exist|schema cache/i.test(String(e.message)))toast('Rode supabase/mesa-rolagens.sql no Supabase para ativar a mesa.')}}

/* rolagens que vêm da ficha (logRoll) */
window.chPublicaGrupo=function(partes){
 try{
  if(chMesaCid()&&CH.vis!='eu')chEnvia('roll',partes,'',CH.vis=='gm',chPersonagem());
  else chLocal(partes,'',{personagem:chPersonagem()});
 }catch(e){chLocal(partes,'')}};

/* ---------- carregar / assinar ---------- */
async function chCarrega(cid){
 CH.msgs=CH.msgs.filter(m=>m.local);CH.ids=new Set();
 try{const {data,error}=await NV.sb.from('rolagens').select('*').eq('campaign_id',cid).order('created_at',{ascending:false}).limit(80);
  if(error)throw error;(data||[]).reverse().forEach(r=>{if(chApagada(r,cid))return;CH.ids.add(r.id);CH.msgs.push(r)});
  CH.msgs.sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at)))}
 catch(e){if(/relation|does not exist|schema cache/i.test(String(e.message))){chLocal([],'A mesa ainda não está ativada neste projeto Supabase. Rode supabase/mesa-rolagens.sql no SQL Editor.')}}
 chRender()}
function chDesassina(){if(CH.canal&&NV.sb){try{NV.sb.removeChannel(CH.canal)}catch(e){}}CH.canal=null;clearInterval(CH.poll);CH.poll=0}
function chAssina(cid){
 chDesassina();if(!NV.sb||!NV.sb.channel)return;
 try{const ch=NV.sb.channel('mesa-'+cid);
  ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'rolagens',filter:'campaign_id=eq.'+cid},p=>{if(p.new)chAdd(p.new)});
  ch.on('postgres_changes',{event:'DELETE',schema:'public',table:'rolagens',filter:'campaign_id=eq.'+cid},()=>chCarrega(cid));
  ch.subscribe();CH.canal=ch}catch(e){}
 CH.poll=setInterval(async()=>{if(document.hidden||CH.cid!=cid||(typeof VT!='undefined'&&VT.esp))return;   // plano B: busca o que chegou depois da última mensagem
  const ult=[...CH.msgs].reverse().find(m=>!m.local);let q=NV.sb.from('rolagens').select('*').eq('campaign_id',cid).order('created_at');const de=ult?ult.created_at:chCorte(cid);if(de)q=q.gt('created_at',de);
  try{const {data}=await q.limit(50);(data||[]).forEach(chAdd)}catch(e){}},15000)}

/* ---------- escuta em segundo plano: mensagens das OUTRAS mesas (e da atual, com o chat fechado) chegam sem abrir a campanha ---------- */
function chBgDesassina(){Object.values(CH.bg).forEach(c=>{try{NV.sb.removeChannel(c)}catch(e){}});CH.bg={}}
function chBgSync(){
 if(typeof NV=='undefined'||!NV.sb||!NV.user||!NV.sb.channel){if(Object.keys(CH.bg).length)chBgDesassina();return}
 const ids=new Set((NV.camps||[]).map(c=>c.id).filter(id=>id!=CH.cid));
 Object.keys(CH.bg).forEach(id=>{if(!ids.has(id)){try{NV.sb.removeChannel(CH.bg[id])}catch(e){}delete CH.bg[id]}});
 ids.forEach(id=>{if(CH.bg[id])return;
  try{const ch=NV.sb.channel('mesa-bg-'+id);
   ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'rolagens',filter:'campaign_id=eq.'+id},p=>{const m=p.new;if(!m||(NV.user&&m.user_id==NV.user.id))return;
    CH.nl[id]=(CH.nl[id]||0)+1;chBadge();mesaSelFill($('chsel'),CH.sel,CH.nl);
    if(!CH.open||CH.cid!=id)toast('💬 '+(m.autor||'Alguém')+' · '+chCampNome(id)+(m.kind=='roll'?' rolou os dados':': '+String(m.texto||'').slice(0,60)))});
   ch.subscribe();CH.bg[id]=ch}catch(e){}})}
function chSync(){const cid=chMesaCid();chBgSync();if(cid==CH.cid){chCab();return}
 CH.cid=cid;if(cid)delete CH.nl[cid];chDesassina();chBgSync();CH.msgs=CH.msgs.filter(m=>m.local);CH.ids=new Set();
 if(cid){chCarrega(cid);chAssina(cid)}chRender();chCab()}

/* ---------- comandos ---------- */
const CH_AJUDA=`<b>Como rolar</b> (digite e Enter)<br>
<code>2d6+3</code> · <code>d20+5</code> · <code>d%</code> · <code>4dF</code> · <code>(1d4+2)*2</code><br>
<code>4d6k3</code> mantém os 3 maiores · <code>4d6kl1</code> o menor · <code>4d6d1</code> descarta o menor · <code>4d6dh1</code> o maior<br>
<code>3d6!</code> explode no máximo · <code>3d6!5</code> explode em 5+ · <code>4d6r1</code> rerrola 1s<br>
<code>10d10&gt;=8</code> (ou <code>t8</code>) conta sucessos · <code>f1</code> falhas descontam<br>
<code>d20 vant</code> / <code>d20 desv</code> (2d20) · <code>3x 1d20+5</code> repete<br>
<code>Ataque: 1d20+5 ; Dano: 1d8+3</code> várias rolagens · <code># comentário</code><br>
<b>Crítico automático:</b> <code>ca19</code> margem de ameaça · <code>x3</code> multiplicador. Se o d20 ≥ margem, o dano seguinte (sem d20, rótulo vazio ou “dano”) multiplica os <i>dados</i>. <b>Por rolagem:</b> <code>d20+11 ; 3d6 x3 ; 1d6</code> — o <code>x3</code> no fim de uma rolagem (sem d20) vale só para ela; as outras não multiplicam.<br>
<code>@for</code> <code>@luta</code> <code>@nivel</code>… usam o <b>🧙 Personagem</b> escolhido aqui no chat: a ficha aberta (padrão), uma ficha qualquer ou o <b>🎯 token selecionado</b> na mesa tática (aí <code>@def</code>, <code>@pv</code> e <code>@pm</code> vêm do token, com condições e efeitos).<br>
<b>Comandos</b><br>
<code>/gm 1d20</code> só o mestre vê · <code>/eu 1d20</code> só você · <code>/pub 1d20</code> todos (também valem para mensagens: <code>/gm texto</code>)<br>
<code>/m Nome</code> roda uma macro do personagem escolhido · <code>/gastar 2pm 1pv 1chi</code> ou, direto, <code>-1 chi</code> · <code>3d6 ; -1 pv</code> gasta PM, PV e contadores (temporários primeiro) · <code>/def atq = 1d20+@luta ca19 ; dano: 1d8+@for</code> cria atalho (depois: <code>/atq</code>)<br>
<code>/atalhos</code> lista · <code>/undef nome</code> apaga · <code>/limpar</code> (ou 🧹) apaga o histórico só para você · <code>/limparmesa</code> (mestre) apaga o histórico da mesa<br>
Qualquer outro texto vai como mensagem de conversa.`;
const chSlug=s=>DXN(s).replace(/[^a-z0-9_]/g,'');
function chMacroFicha(nome){let f=chFicha();if(!f)return null;const n=chSlug(nome);return (f.macros||[]).find(m=>chSlug(m.n)==n)||(f.macros||[]).find(m=>chSlug(m.n).includes(n)&&n.length>2)||null}

/* macro com custo (PM/PV/contadores): desconta antes de rolar, temporários primeiro. false = recursos insuficientes */
function chMacroCusto(mc){let f=chFicha();if(!f||typeof mcCusto!='function')return true;const r=mcCusto(f,mc)!==false;chPosGasto();return r}

/* ---------- custo no chat: PM, PV e contadores (temporários primeiro; tudo ou nada) ----------
   • /gastar 2pm 1pv 1chi
   • dentro de qualquer rolagem, como trecho com sinal de menos:  3d6 ; -1 pv   ·   -2 pm   ·   1d20+@luta -1 chi
   Só vale para pm, pv ou o nome de um contador da ficha aberta (o resto continua sendo lido como dado). */
function chCustoLer(f,arg){const c={pm:0,pv:0,gc:[]},ruim=[],re=/(\d+)\s*([a-zà-ÿ_]+)|([a-zà-ÿ_]+)\s*(\d+)/gi;let m,ach=0;
 while((m=re.exec(String(arg||'')))){const q=+(m[1]||m[4]),nome=m[2]||m[3],nm=chSlug(nome);if(!q)continue;ach++;
  if(nm=='pm')c.pm+=q;else if(nm=='pv')c.pv+=q;
  else{const L=contLista(f),ct=L.find(x=>chSlug(contNome(x))==nm)||(nm.length>2?L.find(x=>chSlug(contNome(x)).includes(nm)):null);if(ct)c.gc.push({c:ct.id,q});else ruim.push(nome)}}
 return {c,ruim,ach}}
function chCustoMsg(f,g,visForcada){const vis=visForcada||CH.vis,txt='💸 '+(f.nome||'Ficha')+': '+g;
 if(vis=='eu'||!chMesaCid())chLocal([],txt);else chEnvia('msg',[],txt,vis=='gm',chPersonagem())}
function chGastar(arg){let f=chFicha();if(!f)return chLocal([],'Escolha um personagem no chat (🧙) ou abra uma ficha para gastar recursos.');
 const r=chCustoLer(f,arg);
 if(!r.ach)return chLocal([],'Use: /gastar 2pm 1pv 1chi   (pm, pv ou o nome de um contador)');
 if(r.ruim.length)return chLocal([],'Recurso não encontrado na ficha: '+r.ruim.join(', ')+'. Use pm, pv ou o nome de um contador.');
 const g=gastarCusto(f,r.c);if(g===false)return chLocal([],'Recursos insuficientes: nada foi gasto.');
 recAtualiza(f);chPosGasto();chCustoMsg(f,g)}
/* separa os trechos de custo (“-1 pv”, “-2 pm -1 chi”) do resto da rolagem. Não gasta nada. */
const CH_CUSTO_RE=/^(?:(.*?\S)\s+)?((?:[-−–]\s*\d+\s*[a-zà-ÿ_]+[\s,]*)+)$/i;
function chCustoSep(texto){let f=chFicha();if(!f||!/[-−–]\s*\d+\s*[a-zà-ÿ_]/i.test(String(texto||'')))return null;
 const custo=[],resto=[];
 String(texto).split(/;|\n/).forEach(sg=>{sg=sg.trim();const h=sg.indexOf('#'),com=h<0?'':sg.slice(h),m=(h<0?sg:sg.slice(0,h).trim()).match(CH_CUSTO_RE);   /* o que vem depois de # é anotação, não custo */
  if(m){const r=chCustoLer(f,m[2].replace(/[-−–]/g,' '));if(r.ach&&!r.ruim.length){custo.push(r.c);const sobra=[m[1],com].filter(Boolean).join(' ');if(sobra)resto.push(sobra);return}}
  resto.push(sg)});
 if(!custo.length)return null;
 const c={pm:0,pv:0,gc:[]};custo.forEach(x=>{c.pm+=x.pm;c.pv+=x.pv;c.gc.push(...x.gc)});
 return {f,c,resto:resto.map(x=>x.trim()).filter(Boolean).join(' ; ')}}

function chRodar(texto,ocultoForcado,visForcada,extra){
 const cs=chCustoSep(texto);   /* trechos “-1 pv”, “-2 pm”, “-1 chi”: gasta antes de rolar */
 if(cs){const g=gastarCusto(cs.f,cs.c);if(g===false)return chLocal([],'Recursos insuficientes: nada foi gasto e a rolagem não saiu.');
  recAtualiza(cs.f);chPosGasto();chCustoMsg(cs.f,g,visForcada);texto=cs.resto;if(!texto)return}
 const sub=chSubst();let partes;
 try{partes=dxLinha(texto,{subst:sub,ca:extra&&extra.ca,cm:extra&&extra.cm,modo:extra&&extra.modo})}catch(e){return chLocal([],'⚠️ '+e.message,{erro:true})}
 const vis=visForcada||CH.vis,oculto=ocultoForcado!=null?ocultoForcado:vis=='gm';
 const f=chFicha();
 if(vis=='eu'||!chMesaCid())chLocal(partes,'',{personagem:chPersonagem()});
 else chEnvia('roll',partes,'',oculto,chPersonagem())}

function chComando(raw){const t=raw.trim();if(!t)return;
 let m;
 if(t[0]=='/'||t[0]=='!'){
  const [cmd,...resto]=t.slice(1).split(/\s+/);const c=DXN(cmd),arg=resto.join(' ');
  if(c=='ajuda'||c=='help'||c=='?'){return chLocal([],'',{html:CH_AJUDA})}
  if(c=='dado'||c=='dados'){if(!window.DADOS_DEUSES)return;if(!arg)return DADOS_DEUSES.abrir();if(!DADOS_DEUSES.escolhe(arg))chLocal([],'Deus não encontrado. Digite /dado para ver os 20.');return}
  if(c=='limpar'){chApagaPraMim();return}
  if(c=='limparmesa'){if(!CH.cid)return chLocal([],'Não há mesa aberta.');if(!confirm('Apagar TODO o histórico de rolagens desta mesa? (só o mestre consegue)'))return;
   NV.sb.from('rolagens').delete().eq('campaign_id',CH.cid).then(({error})=>{if(error)toast(typeof nvMsg=='function'?nvMsg(error):error.message);else{toast('Histórico da mesa apagado');chCarrega(CH.cid)}});return}
  /* /gm, /eu e /pub servem para rolagens E para mensagens de conversa (sem dados no texto) */
  const msgVis=(txt,v)=>{const cid=chMesaCid();if(!cid||v=='eu')return chLocal([],txt);chEnvia('msg',[],txt.slice(0,1000),v=='gm',chPersonagem())};
  if(c=='gm'||c=='s'||c=='sussurro')return !arg?chLocal([],'Use: /gm 1d20+5  ou  /gm texto'):DX_TEM_DADO.test(arg)?chRodar(arg,true,'gm'):msgVis(arg,'gm');
  if(c=='eu'||c=='me')return !arg?chLocal([],'Use: /eu 1d20+5  ou  /eu texto'):DX_TEM_DADO.test(arg)?chRodar(arg,false,'eu'):msgVis(arg,'eu');
  if(c=='pub'||c=='todos')return !arg?chLocal([],'Use: /pub 1d20+5  ou  /pub texto'):DX_TEM_DADO.test(arg)?chRodar(arg,false,'todos'):msgVis(arg,'todos');
  if(c=='r'||c=='roll'||c=='rolar')return arg?chRodar(arg):chLocal([],'Use: /r 2d6+3');
  if(c=='def'){const d=arg.match(/^([^\s=]+)\s*=\s*(.+)$/);if(!d)return chLocal([],'Use: /def nome = expressão   (ex.: /def atq = 1d20+@luta ca19 ; dano: 1d8+@for)');
   const k=chSlug(d[1]);if(!k)return chLocal([],'Nome inválido.');CH.alias[k]=d[2].trim();chSalvaAlias();return chLocal([],`Atalho /${k} salvo.`)}
  if(c=='undef'){const k=chSlug(arg);if(CH.alias[k]){delete CH.alias[k];chSalvaAlias();return chLocal([],`Atalho /${k} apagado.`)}return chLocal([],'Atalho não encontrado.')}
  if(c=='atalhos'||c=='macros'){const L=Object.entries(CH.alias).map(([k,v])=>`<code>/${esc(k)}</code> = ${esc(v)}`);let fm='';try{const f=chFicha();if(f&&(f.macros||[]).length)fm='<br><b>Macros da ficha</b> (use /m nome): '+f.macros.map(x=>esc(x.n)).join(', ')}catch(e){}
   return chLocal([],'',{html:(L.length?'<b>Seus atalhos</b><br>'+L.join('<br>'):'Você ainda não tem atalhos. Crie com <code>/def nome = expressão</code>.')+fm})}
  if(c=='gastar'||c=='gasto')return chGastar(arg);
  if(c=='m'||c=='macro'){const mc=chMacroFicha(arg);if(!mc)return chLocal([],'Macro não encontrada na ficha aberta. Veja /atalhos.');if(!chMacroCusto(mc))return chLocal([],'Recursos insuficientes para usar a macro “'+mc.n+'”.');return chRodar(mc.x,null,null,{ca:mc.ca,cm:mc.cm,modo:mc.modo=='n'||mc.modo=='v'||mc.modo=='d'?mc.modo:undefined})}
  if(CH.alias[c])return chRodar(CH.alias[c]+(arg?' '+arg:''));
  const mc=chMacroFicha(cmd);if(mc&&!chMacroCusto(mc))return chLocal([],'Recursos insuficientes para usar a macro “'+mc.n+'”.');if(mc)return chRodar(mc.x+(arg?' '+arg:''),null,null,{ca:mc.ca,cm:mc.cm});
  /* desconhecido: tenta rolar o texto sem a barra (ex.: "/2d6") */
  if(DX_TEM_DADO.test(t))return chRodar(t.slice(1));
  return chLocal([],`Comando desconhecido: /${cmd}. Digite /ajuda.`)}
 /* texto sem barra: atalho por nome? rolagem? conversa? */
 const p1=t.split(/\s+/)[0],k=chSlug(p1);
 if(CH.alias[k]&&!DX_TEM_DADO.test(p1))return chRodar(CH.alias[k]+' '+t.slice(p1.length));
 if(/^\s*(?:rolar|roll|r)\s+\S/i.test(t)||(/(?:^|[^a-zà-ÿ0-9])\d*d(?:%|f|\d+)(?![a-zà-ÿ]{2})/i.test(t)&&!/[a-zà-ÿ]{4,}\s+[a-zà-ÿ]{3,}\s+[a-zà-ÿ]{3,}/i.test(t))||/^\s*\d{1,2}\s*x\s+\S/i.test(t)||chCustoSep(t))return chRodar(t);
 /* conversa */
 const cid=chMesaCid();
 if(!cid||CH.vis=='eu')return chLocal([],t);
 chEnvia('msg',[],t.slice(0,1000),CH.vis=='gm',chPersonagem())}   /* 🔒 Só o mestre: a mensagem também fica oculta dos jogadores */

/* ---------- tela ---------- */
function chMontar(){
 if($('chatbtn'))return;
 const b=document.createElement('button');b.id='chatbtn';b.type='button';b.setAttribute('aria-label','Abrir o chat da mesa');b.innerHTML='💬 Mesa <span id="chbadge" hidden>0</span>';document.body.appendChild(b);
 const p=document.createElement('section');p.id='chat';p.hidden=true;p.setAttribute('aria-label','Chat da mesa');
 p.innerHTML=`<header><b id="chtit">💬 Mesa</b><select id="chvis" aria-label="Quem vê suas rolagens"><option value="todos">👥 Todos veem</option><option value="gm">🔒 Oculto (só o mestre)</option><option value="eu">🙈 Só eu</option></select><button type="button" id="chapaga" title="Apagar o histórico só para mim" aria-label="Apagar o histórico só para mim">🧹</button><button type="button" id="chdeus" title="Dados dos deuses (/dado nome)" aria-label="Dados dos deuses">🎲</button><button type="button" id="chd3d" title="Dados 3D: ligar/desligar a animação dos dados" aria-label="Dados 3D" aria-pressed="true">🧊</button><button type="button" id="chpos" title="Arraste o cabeçalho para mover (duplo clique: troca de canto). Este botão volta ao lugar original." aria-label="Posição do chat">⌖</button><button type="button" id="chfecha" aria-label="Fechar">✕</button></header>
 <div id="chmesa"><label>🎲 Mesa <select id="chsel" aria-label="Mesa das rolagens"></select></label><label>🧙 Personagem <select id="chpj" aria-label="Personagem que rola (de onde vêm @for, @luta…)" title="De quem vêm as @variáveis (@for, @luta…), macros (/m) e custos (/gastar): ficha aberta, uma ficha ou o token selecionado na mesa tática"></select></label></div>
 <div id="chlista" role="log" aria-live="polite"></div>
 <form id="chform" autocomplete="off"><input id="chin" type="text" placeholder="2d6+3 · d20 vant · 1d20+@luta ca19 ; dano: 1d8+@for · /ajuda" aria-label="Rolagem ou mensagem" enterkeyhint="send"><button class="pri" type="submit">🎲</button></form>
 <div id="chchips"><button type="button" data-ch="d20">d20</button><button type="button" data-ch="d20 vant">vant.</button><button type="button" data-ch="d20 desv">desv.</button><button type="button" data-ch="2d6">2d6</button><button type="button" data-ch="d%">d%</button><button type="button" data-ch="/ajuda">?</button></div>`;
 document.body.appendChild(p);
 b.onclick=()=>{if(CH.arrastou)return;chAbrir(!CH.open)};
 chPosMontar(p,b);
 $('chfecha').onclick=()=>chAbrir(false);
 $('chapaga').onclick=()=>{if(confirm('Apagar o histórico de mensagens só para você? Os outros continuam vendo.'))chApagaPraMim()};
 $('chd3d').onclick=()=>{if(!window.D3D)return;const on=D3D.alterna();$('chd3d').setAttribute('aria-pressed',on);toast(on?'🧊 Dados 3D ligados':'Dados 3D desligados')};
 $('chd3d').setAttribute('aria-pressed',!!(window.D3D&&D3D.ligado()));
 $('chsel').onchange=e=>chEscolheMesa(e.target.value);
 $('chpj').onchange=e=>chEscolhePj(e.target.value);['focus','mousedown'].forEach(ev=>$('chpj').addEventListener(ev,chPjFill));
 $('chvis').value=CH.vis;$('chvis').onchange=e=>{CH.vis=e.target.value;try{localStorage.setItem('arton_chat_vis',CH.vis)}catch(_){}chCab()};
 $('chform').onsubmit=e=>{e.preventDefault();const i=$('chin'),v=i.value;i.value='';if(v.trim())CH.hist=[...CH.hist.slice(-30),v];chComando(v);i.focus()};
 $('chchips').onclick=e=>{const x=e.target.closest('[data-ch]');if(!x)return;const v=x.dataset.ch;if(v=='/ajuda')return chComando(v);chComando(v)};
 $('chin').addEventListener('keydown',e=>{if(e.key=='ArrowUp'&&!$('chin').value&&CH.hist.length){$('chin').value=CH.hist[CH.hist.length-1]}});
}
function chAbrir(on){CH.open=on;$('chat').hidden=!on;if(on){chPosAbre();CH.unread=0;chRender();setTimeout(()=>$('chin')&&$('chin').focus(),30)}chBadge()}
function chBadge(){const e=$('chbadge');if(!e)return;const o=Object.values(CH.nl).reduce((a,b)=>a+b,0),n=(CH.open?0:CH.unread)+o;e.hidden=!n;e.textContent=n>9?'9+':n}
function chCab(){const t=$('chtit');if(!t)return;chPjFill();mesaSelFill($('chsel'),CH.sel,CH.nl);const c=CH.cid;t.textContent=c?'💬 Mesa — '+chCampNome(c):'💬 Rolador (só local)';
 const s=$('chvis');if(s){s.querySelector('[value=gm]').disabled=!c;s.querySelector('[value=todos]').disabled=!c;s.title=c?'Quem vê suas rolagens e as da sua ficha':'Entre numa campanha (aba Campanhas) para compartilhar rolagens'}
 if(!c&&s&&CH.vis!='eu'){s.value='eu'}else if(s&&s.value!=CH.vis){s.value=CH.vis}}
function chMsgHTML(m){
 const mine=m.local||(NV.user&&m.user_id==NV.user.id),gm=CH.cid&&m.user_id&&chGmId(CH.cid)==m.user_id;
 const quem=m.local?'':`<b>${esc(m.autor||'?')}</b>${gm?' <span class="chgm" title="Mestre">👑</span>':''}${m.personagem?` <span class="chpj">· ${esc(m.personagem)}</span>`:''}`;
 const meta=`${quem}${m.local&&m.personagem?`<span class="chpj">${esc(m.personagem)}</span>`:''}<time>${chHora(m.created_at)}</time>${m.oculto?'<span class="chlock" title="Só o mestre e quem rolou veem">🔒 só mestre</span>':''}${m.aviso?`<span class="chav">${esc(m.aviso)}</span>`:''}${m.local&&!m.aviso&&!m.erro&&(m.kind=='roll')?'<span class="chav">só você</span>':''}`;
 let corpo='';
 if(m.html)corpo=`<div class="chhelp">${m.html}</div>`;
 else if(m.partes&&m.partes[0]&&m.partes[0].txt)corpo=`<details class="cmtxt" open><summary>${esc(m.partes[0].titulo||'Texto')}</summary><div class="cmtxtc">${esc(m.partes[0].corpo||'')}</div></details>`;
 else if(m.kind=='roll'||(m.partes&&m.partes.length))corpo=(m.partes||[]).map((p,pi)=>{const rb=typeof vtmRollBtns=='function'?vtmRollBtns(p,m,pi):'';return `<div class="cp ${esc(p.cls||'')}${rb?' cprb':''}"><span class="ct">${esc(String(p.titulo||'Rolagem').split(' · ')[0])}</span><span class="cr">${esc(p.total)}</span><small>${rolLinhas(p.formula,p.detalhe,String(p.titulo||'').split(' · ').slice(1).join(' · '))}</small>${window.EMG?EMG.chip(p):''}${p.ac&&typeof vtmChatBtns=='function'?vtmChatBtns(p.ac,m,pi):''}${rb}</div>`}).join('');
 else corpo=`<div class="ctx${m.erro?' erro':''}">${esc(m.texto||'')}</div>`;
 return `<div class="cm${mine?' eu':''}${m.oculto?' oc':''}${m.local&&!m.html&&!m.erro?' lc':''}"><div class="chm">${meta}</div>${corpo}</div>`}
function chRender(){const l=$('chlista');if(!l)return;
 const perto=l.scrollHeight-l.scrollTop-l.clientHeight<80;
 l.innerHTML=CH.msgs.length?CH.msgs.map(chMsgHTML).join(''):'<p class="dica">Digite uma rolagem, por exemplo <code>2d6+3</code> ou <code>1d20+5 ca19 ; dano: 1d8+3</code>. <code>/ajuda</code> mostra tudo.</p>';
 if(perto||CH.open)l.scrollTop=l.scrollHeight;chBadge()}

/* ---------- chat e botão “Mesa” podem ficar em qualquer canto da tela ----------
   Arraste o cabeçalho do chat (ou o botão 💬 Mesa). Duplo clique no cabeçalho troca de canto; ⌖ volta ao lugar original;
   o canto inferior direito redimensiona. Posição e tamanho ficam salvos neste navegador. */
const CH_K={pos:'arton_chat_pos',btn:'arton_chat_btn',tam:'arton_chat_tam'};
const chLer=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const chGrava=(k,v)=>{try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}catch(e){}};
function chPoe(el,x,y){const w=el.offsetWidth,h=el.offsetHeight;
 x=Math.max(0,Math.min(innerWidth-Math.min(w,innerWidth),x));y=Math.max(0,Math.min(innerHeight-Math.min(h,innerHeight),y));
 Object.assign(el.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto'});return {x,y}}
function chSolta(el){['left','top','right','bottom'].forEach(k=>el.style[k]='')}
function chArrasta(el,alca,chave,ign,antes){alca.style.touchAction='none';
 alca.addEventListener('pointerdown',e=>{if(e.button||(ign&&e.target.closest(ign)))return;
  CH.arrastou=false;
  const r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,x0=e.clientX,y0=e.clientY;let mov=false;
  const mv=ev=>{if(!mov){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<5)return;mov=true;CH.arrastou=true;if(antes)antes(r);el.classList.add('movendo')}
   chPoe(el,ev.clientX-dx,ev.clientY-dy)};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);el.classList.remove('movendo');
   if(mov){const b=el.getBoundingClientRect();chGrava(chave,{x:Math.round(b.left),y:Math.round(b.top)});setTimeout(()=>CH.arrastou=false,60)}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
function chPosMontar(p,b){
 const trava=r=>{p.style.width=r.width+'px';p.style.height=r.height+'px'};   // fixa o tamanho ao sair do canto original (no celular ele é “esticado” por CSS)
 chArrasta(p,p.querySelector('header'),CH_K.pos,'button,select,input',trava);
 chArrasta(b,b,CH_K.btn,'');
 p.querySelector('header').addEventListener('dblclick',e=>{if(e.target.closest('button,select,input'))return;   // troca de canto
  const m=12,w=p.offsetWidth,h=p.offsetHeight,C=[[m,innerHeight-h-m],[innerWidth-w-m,innerHeight-h-m],[innerWidth-w-m,m],[m,m]],r=p.getBoundingClientRect();
  let i=C.findIndex(c=>Math.abs(c[0]-r.left)<30&&Math.abs(c[1]-r.top)<30);i=(i+1)%C.length;trava(r);const q=chPoe(p,C[i][0],C[i][1]);chGrava(CH_K.pos,q)});
 $('chpos').onclick=()=>{chGrava(CH_K.pos,null);chGrava(CH_K.btn,null);chGrava(CH_K.tam,null);[p,b].forEach(chSolta);p.style.width=p.style.height='';toast('Chat de volta ao lugar original')};
 const t=chLer(CH_K.tam);if(t&&t.w&&t.h){p.style.width=Math.min(t.w,innerWidth)+'px';p.style.height=Math.min(t.h,innerHeight)+'px'}
 const bp=chLer(CH_K.btn);if(bp)chPoe(b,bp.x,bp.y);
 if(window.ResizeObserver){let tm;new ResizeObserver(()=>{if(p.hidden||p.classList.contains('movendo'))return;clearTimeout(tm);tm=setTimeout(()=>{if(p.hidden)return;if(p.style.width||p.style.height)chGrava(CH_K.tam,{w:p.offsetWidth,h:p.offsetHeight})},300)}).observe(p)}
 addEventListener('resize',()=>{[[p,CH_K.pos],[b,CH_K.btn]].forEach(([el,k])=>{if(el.style.left&&!el.hidden){const r=el.getBoundingClientRect();chPoe(el,r.left,r.top)}})})}
/* ao abrir: posição salva; sem ela, perto do botão se ele foi movido */
function chPosAbre(){const p=$('chat'),b=$('chatbtn');if(!p||!b)return;const s=chLer(CH_K.pos);
 if(s){chPoe(p,s.x,s.y);return}
 if(b.style.left){const r=b.getBoundingClientRect();p.style.width=p.style.width||'';chSolta(p);const h=p.offsetHeight,w=p.offsetWidth;let y=r.top-h-8;if(y<8)y=r.bottom+8;chPoe(p,Math.min(r.left,innerWidth-w-8),y)}}

document.addEventListener('DOMContentLoaded',()=>{chMontar();chCab();chRender();setInterval(chSync,1500)});
if(document.readyState!='loading'){chMontar();chCab();chRender();setInterval(chSync,1500)}
