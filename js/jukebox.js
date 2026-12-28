/* =====================================================================
   JUKEBOX — trilha sonora da mesa (js/jukebox.js · css/jukebox.css)
   • O mestre monta uma biblioteca de Músicas (YouTube ou áudio direto), Ambiências (camadas
     que tocam juntas, cada uma com seu volume) e Efeitos (cartões de soundboard).
   • Playlists com embaralhar/repetir. Humores rápidos por tag (Combate, Social, Mistério…).
   • Em campanha, o mestre TRANSMITE em tempo real (broadcast do Realtime — nada vai para o banco)
     e todo jogador com a campanha aberta ouve junto. “Prévia” = só o mestre ouve.
   • Várias músicas podem tocar ao mesmo tempo (＋🎵), cada uma com seu volume.
   • 🟢 SPOTIFY: links de faixa, álbum, playlist ou podcast do Spotify tocam pelo player oficial (embed). Cada aparelho toca pela PRÓPRIA conta
     do Spotify (logado no navegador = faixa inteira; sem login = prévia de 30 s). O Spotify não deixa o site controlar o volume (0 = pausa).
   • Cada aparelho tem seu próprio volume (geral e por música/ambiência) e botão de mudo. A janelinha do player
     pode ser movida, redimensionada, fechada e reaberta. Jogadores podem sugerir faixas.
   • A biblioteca fica só neste navegador (localStorage); há exportar/importar em arquivo.
   • Arquivos do PC: logado, vão para a nuvem e viram um link público — os jogadores ouvem. Destino: Cloudflare R2 (Worker em
     cloudflare/, endereço em NUVEM_CFG.r2Url) ou, se r2Url estiver vazio, Supabase Storage (supabase/jukebox.sql).
     Sem login/nuvem, ficam só no aparelho (IndexedDB) e tocam apenas para quem os adicionou.
   • No Supabase Storage, envios com mais de 7 dias são apagados pelo servidor (supabase/jukebox-limpeza.sql); o site só tira da biblioteca as faixas expiradas (jbSincNuvem).
   • Sem campanha ativa tudo funciona local. Não precisa rodar SQL.
   ===================================================================== */
const JB_LIB_KEY='arton_jukebox_lib',JB_UI_KEY='arton_jukebox_ui';
const JB_HUMORES=['Combate','Social','Mistério','Magia','Viagem','Taverna'];
const JB_ICONES=['💥','🚪','⚔️','🔥','⚡','🌩️','👣','🐺','🐉','🔔','🔮','🩸','🛡️','🏹','🎺','👻','🌊','💀','🧪','🪙'];
const jbLib0=()=>({v:1,m:[],a:[],s:[],l:[]});
const jbSt0=()=>({m:null,x:[],a:{},v:{m:80,a:70,s:90},r:0});
const JB_MAXX=5;   /* músicas extras tocando junto com a principal (total = 1 + 5) */
const JB={sel:(()=>{try{return localStorage.getItem('arton_jb_mesa')||'auto'}catch(e){return 'auto'}})(),open:false,tab:'mus',lib:jbLib0(),cid:undefined,gm:true,canal:null,bc:true,hb:0,st:jbSt0(),
 loc:{m:100,a:100,s:100,mute:false,i:{}},eng:{t:{},a:{}},sfx:{},ytq:[],ytl:false,spq:[],spl:false,spApi:null,
 blobs:{},q:'',tag:'',pl:null,sug:[],bloq:false,ctx:null,drag:false,tc:0,ytMin:false,init:false,mw:null,mpos:null,mOff:false,mv:null,nowK:''};
const jb$=id=>document.getElementById(id);
const jbUid=()=>crypto.randomUUID?crypto.randomUUID():'j'+Date.now()+Math.random().toString(36).slice(2);
const jbUrlOk=u=>/^https?:\/\/\S+$/i.test(u||'');
/* Arquivos do aparelho (PC/celular): ficam no IndexedDB deste navegador; a biblioteca guarda só 'local:ID'.
   Só tocam neste aparelho (jogadores da campanha não recebem o arquivo). */
const jbIsLoc=u=>/^local:[\w-]+$/.test(u||'');
const jbSrc=u=>jbIsLoc(u)?(JB.blobs[u]||''):u;
const jbDb=()=>new Promise((ok,no)=>{try{const r=indexedDB.open('arton_jukebox_files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const jbTx=async(m,fn)=>{const d=await jbDb();return new Promise((ok,no)=>{const t=d.transaction('f',m),q=fn(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})};
async function jbFilePut(file){const id=jbUid().replace(/[^\w-]/g,'');await jbTx('readwrite',s=>s.put(file,id));JB.blobs['local:'+id]=URL.createObjectURL(file);return 'local:'+id}
async function jbFileDel(u){if(!jbIsLoc(u))return;try{await jbTx('readwrite',s=>s.delete(u.slice(6)))}catch(e){}if(JB.blobs[u]){URL.revokeObjectURL(JB.blobs[u]);delete JB.blobs[u]}}
async function jbFilesLoad(){try{const d=await jbDb();await new Promise(ok=>{const t=d.transaction('f'),s=t.objectStore('f'),c=s.openCursor();c.onsuccess=()=>{const k=c.result;if(k){JB.blobs['local:'+k.key]=URL.createObjectURL(k.value);k.continue()}};t.oncomplete=ok;t.onerror=ok});jbAplicaTudo()}catch(e){}}
/* ---- arquivos do PC na nuvem (Supabase Storage): viram um link https público que TODOS na mesa conseguem tocar ---- */
const JB_BUCKET='jukebox',JB_MAXMB=50;
const JB_MIME={mp3:'audio/mpeg',ogg:'audio/ogg',oga:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4',aac:'audio/aac',flac:'audio/flac',opus:'audio/opus',webm:'audio/webm'};
const jbR2=()=>String((window.NUVEM_CFG&&window.NUVEM_CFG.r2Url)||'').trim().replace(/\/+$/,'');   /* endereço do Worker do Cloudflare R2 (vazio = usa o Supabase Storage) */
const jbNuvem=()=>typeof NV!='undefined'&&!!NV.sb&&!!NV.user&&(!!jbR2()||!!NV.sb.storage);
const jbSbPre='/storage/v1/object/public/'+JB_BUCKET+'/';
const jbIsNuvemUrl=u=>{u=String(u||'');const b=jbR2();return !!(b&&u.startsWith(b+'/f/'))||u.includes(jbSbPre)};
async function jbToken(){try{const r=await NV.sb.auth.getSession();return(r&&r.data&&r.data.session&&r.data.session.access_token)||''}catch(e){return''}}
const jbExt=n=>((String(n||'').match(/\.([a-z0-9]{2,5})$/i)||[])[1]||'').toLowerCase();
async function jbUpload(file){
 if(!jbNuvem())throw new Error('login');
 if(file.size>JB_MAXMB*1048576)throw new Error('tamanho');
 let ext=jbExt(file.name);const ct=JB_MIME[ext]||(Object.values(JB_MIME).includes(file.type)?file.type:'');
 if(!ct)throw new Error('formato');if(!JB_MIME[ext])ext=Object.keys(JB_MIME).find(k=>JB_MIME[k]==ct)||'mp3';
 const r2=jbR2();
 if(r2){   /* Cloudflare R2: o Worker confere a sessão e devolve o link público */
  const tok=await jbToken();if(!tok)throw new Error('login');
  let r;try{r=await fetch(r2+'/upload?ext='+ext,{method:'POST',headers:{authorization:'Bearer '+tok},body:file})}catch(e){throw new Error('worker-rede')}
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.url)throw Object.assign(new Error(j.error||('HTTP '+r.status)),{statusCode:r.status,r2:true});
  return j.url}
 const path=NV.user.id+'/'+jbUid().replace(/[^\w-]/g,'')+'.'+ext,st=NV.sb.storage.from(JB_BUCKET);
 const {error}=await st.upload(path,file,{contentType:ct,cacheControl:'31536000',upsert:false});if(error)throw error;
 return st.getPublicUrl(path).data.publicUrl}
function jbErroNuvem(e){const m=String((e&&(e.message||e.error))||e||''),c=e&&(e.statusCode||e.status);
 if(m=='login')return'entre na sua conta (aba 🏰 Campanhas) para enviar à nuvem';
 if(m=='tamanho')return'arquivo maior que '+JB_MAXMB+' MB';
 if(m=='formato')return'formato não aceito (use mp3, ogg, wav, m4a, aac, flac, opus ou webm)';
 if(m=='worker-rede')return'não consegui falar com o Worker do Cloudflare (confira NUVEM_CFG.r2Url em js/config-nuvem.js e se o Worker está publicado)';
 if(e&&e.r2){if(c==401)return'o Worker não aceitou sua sessão (confira SUPABASE_URL e SUPABASE_ANON_KEY no Worker; saia e entre na conta de novo)';if(c==403)return'esta conta não está autorizada no Worker (ALLOWED_USERS)';return m.slice(0,120)}
 if(/bucket not found/i.test(m)||c==404)return'falta rodar o supabase/jukebox.sql no seu projeto';
 if(/row-level security|unauthorized|policy|403|401/i.test(m)||c==401||c==403)return'sem permissão no bucket (rode o supabase/jukebox.sql e entre na conta de novo)';
 if(/exceeded|too large|413/i.test(m)||c==413)return'arquivo acima do limite do projeto no Supabase';
 return m.slice(0,120)||'erro desconhecido'}
/* apaga da nuvem o arquivo que o app enviou (só se for do próprio usuário e nenhum outro item da biblioteca usar o mesmo link) */
function jbNuvemDel(u){try{u=String(u||'');if(!u||!jbNuvem())return;
 if(['m','a','s'].some(k=>JB.lib[k].some(x=>x.u==u)))return;   /* outro item ainda usa o mesmo arquivo */
 const r2=jbR2();
 if(r2&&u.startsWith(r2+'/f/')){const key=u.slice(r2.length+3).split('?')[0];if(key.split('/')[0]!=NV.user.id)return;
  jbToken().then(t=>t&&fetch(r2+'/f/'+key,{method:'DELETE',headers:{authorization:'Bearer '+t}})).catch(()=>{});return}
 const i=u.indexOf(jbSbPre);if(i<0)return;
 const path=decodeURIComponent(u.slice(i+jbSbPre.length).split('?')[0]);if(path.split('/')[0]!=NV.user.id)return;
 const r=NV.sb.storage.from(JB_BUCKET).remove([path]);if(r&&r.catch)r.catch(()=>{})}catch(e){}}
/* Expiração (Supabase Storage): quem APAGA os arquivos com mais de 7 dias é o servidor (cron do Supabase, supabase/jukebox-limpeza.sql).
   Aqui o site só ARRUMA a biblioteca: quando você entra na conta (no máximo a cada 6 h), tira da biblioteca e das playlists as faixas cujo
   arquivo na SUA pasta da nuvem já não existe. Só mexe em arquivos da própria pasta; links do YouTube/externos e arquivos só do aparelho ficam intactos.
   JB_DIAS só alimenta o aviso na tela — o prazo de verdade é o p_dias do SQL (padrão 7). Com Worker (r2Url) isto não roda. */
const JB_DIAS=7;
async function jbSincNuvem(){
 const uid=jbMe();
 if(JB.sincando||!uid||!jbNuvem()||jbR2()||(JB.sincUid==uid&&Date.now()-JB.sincT<21600000))return;
 const pre=jbSbPre+uid+'/',doMeu=u=>String(u||'').indexOf(pre)>=0;
 const cand=new Set();['m','a','s'].forEach(k=>JB.lib[k].forEach(x=>{if(doMeu(x.u))cand.add(x.id)}));   /* só vale para o que já estava na biblioteca ANTES de listar (evita apagar um envio que acabou de chegar) */
 if(!cand.size){JB.sincUid=uid;JB.sincT=Date.now();return}
 JB.sincando=true;
 try{
  const g=await NV.sb.auth.getUser();if(!g||!g.data||!g.data.user||g.data.user.id!=uid)return;   /* sessão inválida faria a listagem vir vazia e a biblioteca seria esvaziada por engano */
  const st=NV.sb.storage.from(JB_BUCKET),existe=new Set();let completo=false;
  for(let off=0;off<10000;off+=1000){
   const {data,error}=await st.list(uid,{limit:1000,offset:off});
   if(error)throw error;(data||[]).forEach(o=>{if(o&&o.id&&o.name)existe.add(o.name)});
   if(!data||data.length<1000){completo=true;break}}
  JB.sincUid=uid;JB.sincT=Date.now();
  if(!completo)return;
  const sumiu=x=>{if(!cand.has(x.id))return false;const u=String(x.u||''),i=u.indexOf(pre);if(i<0)return false;let n='';try{n=decodeURIComponent(u.slice(i+pre.length).split('?')[0])}catch(e){return false}return !!n&&n.indexOf('/')<0&&!existe.has(n)};
  let nf=0;const ids=new Set();
  ['m','a','s'].forEach(k=>{JB.lib[k]=JB.lib[k].filter(x=>{if(sumiu(x)){nf++;ids.add(x.id);return false}return true})});
  if(!nf)return;
  JB.lib.l.forEach(l=>{l.i=l.i.filter(x=>!ids.has(x))});
  jbSave();jbRender();jbAplicaTudo();
  toast('🧹 Jukebox: '+nf+' faixa(s) da nuvem expirou(aram) (mais de '+JB_DIAS+' dias) e saiu(íram) da biblioteca.')
 }catch(e){}finally{JB.sincando=false}}
async function jbAddFiles(tp,files){const arr=JB.lib[tp];let n=0,nc=0,err='';
 for(const f of files){if(!/^audio\//.test(f.type)&&!/\.(mp3|ogg|oga|wav|m4a|aac|flac|opus|webm)$/i.test(f.name))continue;
  let u='';
  if(jbNuvem()){try{toast('☁️ Enviando “'+f.name+'”…');u=await jbUpload(f);nc++}catch(e){u='';if(!err)err=jbErroNuvem(e)}}
  else if(!err)err=jbErroNuvem(new Error('login'));
  try{if(!u)u=await jbFilePut(f);
   const nome=f.name.replace(/\.[a-z0-9]{2,4}$/i,'').replace(/[_-]+/g,' ').trim().slice(0,80)||'Arquivo';
   const it={id:jbUid(),n:nome,u};if(tp=='m'||tp=='a')it.t=[];if(tp=='a')it.v=70;if(tp=='s')Object.assign(it,{i:'💥',c:'#3e8bff',v:100,a:0,b:0,lp:false});arr.push(it);n++}catch(e){toast('Não consegui guardar “'+f.name+'” (sem espaço no navegador?).')}}
 if(n){jbSave();jbRender();const loc=n-nc;
  toast(n+' arquivo(s) adicionado(s).'+(nc?' ☁️ '+nc+' na nuvem — os jogadores ouvem.':'')+(loc?' 📁 '+loc+' só neste aparelho'+(err?' ('+err+')':'')+'.':''))}
 else toast('Escolha arquivos de áudio (mp3, ogg, wav, m4a…).')}
/* manda para a nuvem um arquivo que já estava só no aparelho */
async function jbNuvemEnviar(tp,id){const it=(JB.lib[tp]||[]).find(x=>x.id==id);if(!it||!jbIsLoc(it.u))return;
 if(!jbNuvem())return toast('Entre na sua conta (aba 🏰 Campanhas) para enviar à nuvem.');
 try{toast('Enviando para a nuvem…');const old=it.u,file=await jbTx('readonly',s=>s.get(old.slice(6)));if(!file)return toast('Não encontrei o arquivo neste aparelho (foi apagado?).');
  const f=(typeof File!='undefined'&&file instanceof File)?file:new File([file],(it.n||'faixa')+'.'+(Object.keys(JB_MIME).find(k=>JB_MIME[k]==file.type)||'mp3'),{type:file.type});
  const url=await jbUpload(f);
  ['m','a','s'].forEach(k=>JB.lib[k].forEach(x=>{if(x.u==old)x.u=url}));
  await jbFileDel(old);jbSave();jbFechaModal();jbRender();toast('☁️ Enviado! Agora os jogadores também ouvem “'+it.n+'”.')}
 catch(e){toast('Não consegui enviar: '+jbErroNuvem(e)+'.')}}
/* aviso (uma vez por sessão) quando o mestre toca, na mesa, algo que só existe no aparelho dele */
function jbAvisoLocal(extra){if(!JB.cid||!JB.bc||!JB.gm||JB.avLoc)return;
 const L=[...jbTracks().map(m=>m.u),...Object.values(JB.st.a||{}).map(l=>l.u),extra];
 if(L.some(jbIsLoc)){JB.avLoc=1;toast('📁 Esse áudio está só no seu aparelho — os jogadores não ouvem. Edite a faixa (✏️) e use “☁️ Enviar para a nuvem”.')}}
const jbMe=()=>(typeof NV!='undefined'&&NV.user)?NV.user.id:null;
const jbCl=(v,d)=>isFinite(v)?Math.min(100,Math.max(0,v)):d;
function jbYtId(u){const m=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|music\.youtube\.com\/watch\?(?:[^#]*&)?v=)([\w-]{11})/i);return m?m[1]:null}
/* Spotify: aceita https://open.spotify.com/(intl-xx/)track|album|playlist|episode|show|artist/ID e spotify:track:ID → 'track:ID' */
const JB_SPRE=/^(track|album|playlist|episode|show|artist):[A-Za-z0-9]{10,32}$/;
function jbSpId(u){u=String(u||'').trim();const m=u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/|embed\/|embed-podcast\/)*(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,32})/i)||u.match(/^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]{10,32})$/i);return m?m[1].toLowerCase()+':'+m[2]:null}
const jbSpUrl=sp=>'https://open.spotify.com/'+sp.replace(':','/');
const jbNormU=u=>{u=String(u||'').trim();return /^spotify:/i.test(u)&&jbSpId(u)?jbSpUrl(jbSpId(u)):u};
function jbFmt(s){s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
const jbMu=()=>JB.loc.mute?0:1;
const jbLI=id=>{const v=JB.loc.i&&JB.loc.i[id];return v==null?1:jbCl(+v,100)/100};   /* volume LOCAL (só deste aparelho) de uma faixa/camada */
const jbVT=m=>Math.min(1,(JB.st.v.m/100)*(JB.loc.m/100)*((m.v==null?100:m.v)/100)*jbLI(m.id))*jbMu();
const jbVA=(v,id)=>Math.min(1,(v/100)*(JB.st.v.a/100)*(JB.loc.a/100)*jbLI(id))*jbMu();
const jbVS=v=>Math.min(1,(v/100)*(JB.st.v.s/100)*(JB.loc.s/100))*jbMu();

/* ---------- persistência ---------- */
function jbLoad(){try{const j=JSON.parse(localStorage.getItem(JB_LIB_KEY)||'null');if(j&&typeof j=='object')JB.lib=Object.assign(jbLib0(),j);['m','a','s','l'].forEach(k=>{if(!Array.isArray(JB.lib[k]))JB.lib[k]=[]})}catch(e){}
 try{const u=JSON.parse(localStorage.getItem(JB_UI_KEY)||'{}');if(u.loc)Object.assign(JB.loc,u.loc);if(!JB.loc.i||typeof JB.loc.i!='object'||Array.isArray(JB.loc.i))JB.loc.i={};if(typeof u.bc=='boolean')JB.bc=u.bc;JB.ytMin=!!u.ytMin;JB.mOff=!!u.mOff;JB.mw=isFinite(+u.mw)&&+u.mw>0?+u.mw:null;JB.mpos=u.mpos&&isFinite(+u.mpos.x)&&isFinite(+u.mpos.b)?{x:+u.mpos.x,b:+u.mpos.b}:null}catch(e){}}
function jbSave(){try{localStorage.setItem(JB_LIB_KEY,JSON.stringify(JB.lib))}catch(e){toast('Sem espaço para salvar a biblioteca do Jukebox.')}}
function jbUiSave(){try{localStorage.setItem(JB_UI_KEY,JSON.stringify({loc:JB.loc,bc:JB.bc,ytMin:JB.ytMin,mw:JB.mw,mpos:JB.mpos,mOff:JB.mOff}))}catch(e){}}

/* =====================  MOTOR DE ÁUDIO  ===================== */
/* Cada faixa (a principal + as “tocando junto”) tem o seu motor E = JB.eng.t[tk]. No YouTube, cada faixa tem o seu próprio player/vídeo. */
const jbTracks=()=>[JB.st.m,...(JB.st.x||[])].filter(Boolean);
const jbTrk=tk=>jbTracks().find(x=>x.tk==tk);
/* posição alvo da música: p = posição quando t0 (relógio local) — nunca comparamos relógios de aparelhos */
function jbTarget(m){if(!m.on)return m.p||0;let t=(m.p||0)+(Date.now()-(m.t0||Date.now()))/1000;const d=jbDur(JB.eng.t[m.tk]);if(m.lp&&d>1)t%=d;return Math.max(0,t)}
function jbDur(E){if(!E)return 0;try{if(E.k=='s')return E.dur||0;return E.k=='y'?((E.yr&&E.yp.getDuration())||0):(E.a.duration||0)}catch(e){return 0}}
function jbTime(E){if(!E)return 0;try{if(E.k=='s')return E.ready?Math.max(0,Math.min(E.dur||1e9,E.pos+(E.paused?0:(Date.now()-E.tUp)/1000))):0;return E.k=='y'?((E.yr&&E.yp.getCurrentTime())||0):(E.a.currentTime||0)}catch(e){return 0}}
function jbIsPlaying(E){if(!E)return false;try{if(E.k=='s')return !!(E.ready&&!E.paused);return E.k=='y'?!!(E.yr&&E.yp.getPlayerState()==1):!E.a.paused}catch(e){return false}}
function jbSeekE(E,t){if(!E)return;try{if(E.k=='s'){if(E.col||!E.ctl)return;if(!E.started||!E.ready){E.seekTo=t;return}E.ctl.seek(Math.max(0,Math.floor(t)));return}if(E.k=='y'){if(E.yr)E.yp.seekTo(t,true)}else E.a.currentTime=t}catch(e){}}
function jbPlayE(E){if(!E)return;try{if(E.k=='s'){if(E.ctl&&E.ready&&!E.mudo){E.cmdT=Date.now();E.ctl.resume()}return}if(E.k=='y'){if(E.yr)E.yp.playVideo()}else{const p=E.a.play();if(p&&p.catch)p.catch(()=>jbBloq())}}catch(e){}}
function jbPauseE(E){if(!E)return;try{if(E.k=='s'){if(E.ctl&&E.ready){E.cmdT=Date.now();E.ctl.pause()}return}if(E.k=='y'){if(E.yr)E.yp.pauseVideo()}else E.a.pause()}catch(e){}}
function jbVolE(E,m){if(!E||!m)return;const v=jbVT(m);try{if(E.k=='s'){/* o embed do Spotify não tem volume: volume zerado/mudo = pausa */const mudo=v<=0;if(mudo&&!E.mudo){E.mudo=true;jbPauseE(E)}else if(!mudo&&E.mudo){E.mudo=false;if(m.on)jbPlayE(E)}return}if(E.k=='y'){if(E.yr)E.yp.setVolume(Math.round(v*100))}else E.a.volume=v}catch(e){}}
function jbYT(cb){if(window.YT&&YT.Player){cb();return}JB.ytq.push(cb);if(JB.ytl)return;JB.ytl=true;
 const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{try{prev&&prev()}catch(e){}JB.ytq.splice(0).forEach(f=>{try{f()}catch(e){}})};
 const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{JB.ytl=false;toast('Não consegui carregar o player do YouTube (bloqueado ou sem internet).')};document.head.appendChild(s)}
/* caixinha do vídeo de uma faixa dentro da janelinha */
function jbYWrap(E){const box=jb$('jkyts');if(!box||jb$('jkyw-'+E.tk))return;const w=document.createElement('div');w.className='jkyt';w.id='jkyw-'+E.tk;
 w.innerHTML='<div class="jkytp"></div><button data-jk="ytmin" title="Encolher/ampliar os vídeos" aria-label="Encolher ou ampliar os vídeos">⤡</button>';box.appendChild(w)}
function jbYTCria(E,id,t){const w=jb$('jkyw-'+E.tk),box=w&&w.querySelector('.jkytp');if(!box)return;
 /* O erro 153 do YouTube = embed sem Referer/origem válidos. Criamos o iframe nós mesmos, com referrerpolicy e origin explícitos. */
 const q=new URLSearchParams({enablejsapi:1,autoplay:1,controls:0,rel:0,playsinline:1,modestbranding:1,start:Math.floor(t)});
 if(/^https?:$/.test(location.protocol)){q.set('origin',location.origin);q.set('widget_referrer',location.href.split('#')[0])}
 const f=document.createElement('iframe');f.id='jkytf-'+E.tk;f.src='https://www.youtube.com/embed/'+id+'?'+q;f.allow='autoplay; encrypted-media; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';f.title='Player de música do YouTube';
 box.replaceWith(f);
 E.yp=new YT.Player(f.id,{events:{
  onReady:e=>{E.yr=true;const m=jbTrk(E.tk);jbVolE(E,m);if(!m||!m.on)e.target.pauseVideo();else e.target.playVideo();jbUiAll()},
  onStateChange:e=>{if(e.data===0)jbMEnd(E)},
  onError:e=>{const c=e&&e.data;if(c===153||c===152)toast('YouTube recusou o player (erro '+c+'). Abra o site por https:// (não direto do arquivo) e confira se nenhuma extensão bloqueia o referrer.');else if(c===101||c===150)toast('O dono deste vídeo não permite tocar fora do YouTube. Escolha outro.');jbErroFaixa(E)}}})}
/* Spotify: um embed oficial por faixa, controlado pela iFrame API (https://open.spotify.com/embed/iframe-api/v1) */
function jbSP(cb){if(JB.spApi){cb(JB.spApi);return}JB.spq.push(cb);if(JB.spl)return;JB.spl=true;
 const prev=window.onSpotifyIframeApiReady;window.onSpotifyIframeApiReady=api=>{JB.spApi=api;try{prev&&prev(api)}catch(e){}JB.spq.splice(0).forEach(f=>{try{f(api)}catch(e){}})};
 const s=document.createElement('script');s.src='https://open.spotify.com/embed/iframe-api/v1';s.async=true;s.onerror=()=>{JB.spl=false;toast('Não consegui carregar o player do Spotify (bloqueado ou sem internet).')};document.head.appendChild(s)}
function jbSWrap(E){const box=jb$('jkyts');if(!box||jb$('jkyw-'+E.tk))return;const w=document.createElement('div');w.className='jkyt jksp'+(E.col?' col':'');w.id='jkyw-'+E.tk;
 w.innerHTML='<div class="jkytp"></div><button data-jk="ytmin" title="Encolher/ampliar os players" aria-label="Encolher ou ampliar os players">⤡</button>';box.appendChild(w)}
function jbSpFim(E){if(!E||JB.eng.t[E.tk]!==E||E.col||Date.now()-(E.fimT||0)<4000)return;E.fimT=Date.now();jbMEnd(E)}
function jbSpCria(E,sp){const [tp,id]=sp.split(':');
 jbSP(api=>{if(JB.eng.t[E.tk]!==E)return;const w=jb$('jkyw-'+E.tk),alvo=w&&w.querySelector('.jkytp');if(!alvo)return;
  try{api.createController(alvo,{uri:'spotify:'+tp+':'+id,width:'100%',height:E.col?352:152},ctl=>{
   if(JB.eng.t[E.tk]!==E){try{ctl.destroy()}catch(e){}return}
   E.ctl=ctl;
   ctl.addListener('ready',()=>{if(JB.eng.t[E.tk]!==E)return;E.ready=true;jbMApply();jbUiAll()});
   ctl.addListener('playback_update',ev=>{const d=ev&&ev.data;if(!d||JB.eng.t[E.tk]!==E)return;
    const pp=E.pos,pd=E.dur,pausado=E.paused;
    E.ready=true;E.pos=(+d.position||0)/1000;E.dur=(+d.duration||0)/1000;E.paused=!!d.isPaused;E.tUp=Date.now();if(!E.paused)E.started=true;
    if(E.started&&JB.bloq&&!E.paused){JB.bloq=false;jbUiAll()}
    if(E.seekTo!=null&&E.started&&E.dur>0){const x=E.seekTo;E.seekTo=null;if(x>2&&!E.col)try{ctl.seek(Math.floor(x))}catch(e){}}
    /* fim da faixa (só faixa/episódio; álbum e playlist seguem sozinhos) */
    if(!E.col&&E.started&&E.dur>0&&(E.pos>=E.dur-0.6||(E.paused&&!pausado&&pd>0&&pp>=pd-2&&Date.now()-(E.cmdT||0)>2500)))return jbSpFim(E);
    /* o mestre apertou play/pause dentro do próprio embed → vale para a mesa */
    const m=jbTrk(E.tk);
    if(JB.gm&&m&&E.started&&!E.mudo&&!d.isBuffering&&E.paused===m.on&&Date.now()-(E.cmdT||0)>2500&&!E.fim){jbToggle(m)}})
  })}catch(e){toast('Não consegui abrir o player do Spotify.')}})}
function jbMStart(m){const E={tk:m.tk,sr:m.sr||0,k:m.y?'y':m.sp?'s':'a',fim:false};JB.eng.t[m.tk]=E;const t=jbTarget(m);
 if(m.y){jbYWrap(E);jbYT(()=>{if(JB.eng.t[E.tk]!==E)return;jbYTCria(E,m.y,t)})}
 else if(m.sp){E.col=!/^(track|episode):/.test(m.sp);E.ready=false;E.paused=true;E.started=false;E.pos=0;E.dur=0;E.tUp=Date.now();E.seekTo=(!E.col&&t>2)?t:null;jbSWrap(E);jbSpCria(E,m.sp)}
 else{const a=new Audio();E.a=a;a.preload='auto';a.loop=!!m.lp;a.volume=jbVT(m);{const src=jbSrc(m.u);if(src)a.src=src}
  a.addEventListener('ended',()=>jbMEnd(E));a.addEventListener('error',()=>jbErroFaixa(E));
  a.addEventListener('loadedmetadata',()=>{const c=jbTrk(E.tk),x=c?jbTarget(c):t;if(x>1)try{a.currentTime=Math.min(x,Math.max(0,(a.duration||x)-0.5))}catch(e){}},{once:true});
  if(m.on&&a.getAttribute('src'))jbPlayE(E)}
 setTimeout(()=>jbCheckBloq(E),2800);if(m.sp)setTimeout(()=>jbCheckBloq(E),7000)}
function jbMStop(tk){const E=JB.eng.t[tk];delete JB.eng.t[tk];
 try{if(E){if(E.k=='a'){E.a.pause();E.a.removeAttribute('src');E.a.load()}else if(E.k=='s'){if(E.ctl&&E.ctl.destroy)E.ctl.destroy()}else if(E.yp&&E.yp.destroy)E.yp.destroy()}}catch(e){}
 const w=jb$('jkyw-'+tk);if(w)w.remove()}
function jbMApply(){const T=jbTracks(),ids=new Set(T.map(x=>x.tk));
 Object.keys(JB.eng.t).forEach(tk=>{if(!ids.has(tk))jbMStop(tk)});
 T.forEach(m=>{const E=JB.eng.t[m.tk];
  if(!E){jbMStart(m);return}
  jbVolE(E,m);if(E.k=='a')E.a.loop=!!m.lp;
  if(E.k=='a'&&jbIsLoc(m.u)&&JB.blobs[m.u]&&!E.a.getAttribute('src')){E.err=false;E.a.src=JB.blobs[m.u];try{E.a.load()}catch(e){}}   /* arquivo local terminou de carregar depois da faixa */
  if((m.sr||0)!=E.sr){E.sr=m.sr||0;E.fim=false;jbSeekE(E,jbTarget(m))}
  if(m.on){if(!jbIsPlaying(E)&&!E.fim)jbPlayE(E);
   if(!JB.gm&&!E.fim&&!E.col&&(E.k!='s'||E.started)){const t=jbTarget(m),c=jbTime(E),d=jbDur(E);if(Math.abs(c-t)>3&&(!d||t<d-1))jbSeekE(E,t)}}
  else if(jbIsPlaying(E))jbPauseE(E)})}
function jbMEnd(E){if(!E||JB.eng.t[E.tk]!==E)return;const m=jbTrk(E.tk);if(!m)return;
 if(m.lp){jbSeekE(E,0);jbPlayE(E);if(JB.gm){m.p=0;m.t0=Date.now();m.on=true;jbPush()}return}
 E.fim=true;
 if(JB.gm){if(JB.st.m&&m.tk==JB.st.m.tk)jbNext(1,true);else{JB.st.x=JB.st.x.filter(z=>z.tk!=m.tk);jbPush()}}   /* extra que acabou sai da lista */
 else jbUiNow()}
function jbErroFaixa(E){if(!E||JB.eng.t[E.tk]!==E||E.err)return;E.err=true;const m=jbTrk(E.tk);toast('Não consegui tocar '+(m?'“'+m.n+'”':'a faixa')+'. O link é direto/permitido?')}
function jbBloq(){if(JB.bloq)return;JB.bloq=true;jbUiAll()}
function jbCheckBloq(E){if(JB.eng.t[E.tk]!==E)return;const m=jbTrk(E.tk);if(!m||!m.on||E.fim)return;
 try{if(E.k=='s'){if(!E.started)jbBloq()}else if(E.k=='y'){if(E.yr){const s=E.yp.getPlayerState();if(s===-1||s===5)jbBloq()}}else if(E.a.paused)jbBloq()}catch(e){}}
function jbAApply(){const A=JB.st.a,E=JB.eng.a;
 Object.keys(E).forEach(id=>{if(!A[id]){try{E[id].a.pause();E[id].a.removeAttribute('src');E[id].a.load()}catch(e){}delete E[id]}});
 Object.keys(A).forEach(id=>{const l=A[id];let e=E[id];
  if(!e||e.u!=l.u){if(e){try{e.a.pause()}catch(_){}}const a=new Audio();a.loop=true;a.preload='auto';{const src=jbSrc(l.u);if(src)a.src=src}a.addEventListener('error',()=>toast('Ambiência sem som: '+l.n+' (link inválido?)'),{once:true});e=E[id]={a,u:l.u}}
  if(jbIsLoc(l.u)&&JB.blobs[l.u]&&!e.a.getAttribute('src'))e.a.src=JB.blobs[l.u];
  e.a.volume=jbVA(l.v,id);if(e.a.paused&&e.a.getAttribute('src')){const p=e.a.play();if(p&&p.catch)p.catch(()=>jbBloq())}})}
function jbSfx(p){if(!p||!(jbUrlOk(p.u)||jbIsLoc(p.u))||!jbSrc(p.u))return;const k=p.id||p.u;(JB.sfx[k]=JB.sfx[k]||[]);
 const a=new Audio(jbSrc(p.u));a.volume=jbVS(p.v==null?100:p.v);a.loop=!!p.lp;
 const fim=()=>{const i=(JB.sfx[k]||[]).indexOf(a);if(i>=0)JB.sfx[k].splice(i,1);jbUiSfx()};
 if(p.a>0)a.addEventListener('loadedmetadata',()=>{try{a.currentTime=p.a}catch(e){}},{once:true});
 if(p.b>0&&p.b>(p.a||0))a.addEventListener('timeupdate',()=>{if(a.currentTime>=p.b){if(p.lp)a.currentTime=p.a||0;else{a.pause();fim()}}});
 a.addEventListener('ended',fim);a.addEventListener('error',fim);
 JB.sfx[k].push(a);const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{jbBloq();fim()});jbUiSfx()}
function jbSfxStop(id){Object.keys(JB.sfx).forEach(k=>{if(id&&k!=id)return;JB.sfx[k].splice(0).forEach(a=>{try{a.pause()}catch(e){}})});jbUiSfx()}
function jbApplyVols(){jbTracks().forEach(m=>jbVolE(JB.eng.t[m.tk],m));Object.keys(JB.eng.a).forEach(id=>{const l=JB.st.a[id];if(l)JB.eng.a[id].a.volume=jbVA(l.v,id)});
 Object.keys(JB.sfx).forEach(k=>JB.sfx[k].forEach(a=>{const it=JB.lib.s.find(x=>x.id==k);a.volume=jbVS(it?it.v:100)}))}
function jbAplicaTudo(){jbMApply();jbAApply();jbUiAll()}

/* =====================  ESTADO / TRANSMISSÃO  ===================== */
function jbEnvia(ev,pl){if(!JB.canal||!JB.gm&&ev!='ask'&&ev!='sug')return;try{JB.canal.send({type:'broadcast',event:ev,payload:Object.assign({f:jbMe()},pl||{})})}catch(e){}}
function jbPush(){if(!JB.gm)return;JB.st.r=(JB.st.r||0)+1;jbAvisoLocal();jbAplicaTudo();if(JB.bc)jbEnvia('st',{s:JB.st})}
function jbSnap(){jbTracks().forEach(m=>{if(m.on){m.p=jbTarget(m);m.t0=Date.now()}})}
const jbFaixa=(it,li)=>({id:it.id,n:it.n,u:it.u,y:jbYtId(it.u)||null,sp:jbSpId(it.u),on:true,p:0,t0:Date.now(),lp:false,li:li||null,tk:jbUid(),sr:0,v:100});
function jbTocar(it,li){if(!it)return;JB.st.x=JB.st.x.filter(z=>z.id!=it.id);JB.st.m=jbFaixa(it,li);jbPush()}
/* “tocar junto”: liga/desliga uma música extra que soa ao mesmo tempo que as outras */
function jbJunto(it){if(!it)return;const S=JB.st,cur=jbTracks().find(x=>x.id==it.id);
 if(cur)return jbParar(cur);
 if(!S.m)return jbTocar(it,null);
 if(S.x.length>=JB_MAXX)return toast('No máximo '+(JB_MAXX+1)+' músicas ao mesmo tempo.');
 S.x.push(jbFaixa(it,null));jbPush()}
function jbToggle(m){if(!m)return;if(m.on){m.p=jbTarget(m);m.on=false}else{m.on=true;m.t0=Date.now()}jbPush()}
function jbSeek(m,t){if(!m)return;m.p=Math.max(0,t);m.t0=Date.now();m.sr=(m.sr||0)+1;jbPush()}
function jbNext(d,auto){const m=JB.st.m;if(!m)return;const L=m.li&&JB.lib.l.find(x=>x.id==m.li);
 const fim=()=>{if(auto){m.on=false;m.p=0;jbPush()}};
 if(!L){if(auto)fim();else if(d<0)jbSeek(m,0);return}
 const ids=L.i.filter(id=>JB.lib.m.some(x=>x.id==id));if(!ids.length)return fim();
 if(d<0&&jbTarget(m)>3)return jbSeek(m,0);
 const k=ids.indexOf(m.id);let n;
 if(L.sh&&d>0){if(ids.length==1)n=0;else do{n=Math.floor(Math.random()*ids.length)}while(n==k)}
 else{n=k+d;if(n>=ids.length){if(L.lp)n=0;else return fim()}if(n<0)n=L.lp?ids.length-1:0}
 jbTocar(JB.lib.m.find(x=>x.id==ids[n]),L.id)}
/* jbParar(m) para uma faixa; jbParar() para todas as músicas */
function jbParar(m){if(!m){JB.st.m=null;JB.st.x=[]}else if(JB.st.m&&m.tk==JB.st.m.tk)JB.st.m=null;else JB.st.x=JB.st.x.filter(z=>z.tk!=m.tk);jbPush()}
function jbCamada(it){const A=JB.st.a;if(A[it.id])delete A[it.id];else A[it.id]={n:it.n,u:it.u,v:it.v==null?70:it.v};jbPush()}
function jbSfxGm(it,previa){if(!previa)jbAvisoLocal(it.u);const p={id:it.id,u:it.u,v:it.v==null?100:it.v,lp:!!it.lp,a:it.a||0,b:it.b||0,n:it.n};
 if((JB.sfx[it.id]||[]).length&&it.lp){jbSfxStop(it.id);if(!previa&&JB.bc)jbEnvia('sfxstop',{id:it.id});return}
 if(!previa&&JB.bc)jbEnvia('sfx',{x:p});jbSfx(p)}
function jbSaneM(m){if(!m||typeof m!='object'||!jbUrlOk(m.u))return null;const tk=String(m.tk||'').replace(/[^\w-]/g,'').slice(0,64);if(!tk)return null;
 return{id:String(m.id||''),n:String(m.n||'Faixa').slice(0,120),u:m.u,y:m.y&&/^[\w-]{11}$/.test(m.y)?m.y:null,sp:typeof m.sp=='string'&&JB_SPRE.test(m.sp)?m.sp:null,on:!!m.on,p:+m.p||0,t0:Date.now(),lp:!!m.lp,li:m.li?String(m.li):null,tk,sr:+m.sr||0,v:jbCl(+m.v,100)}}
function jbSane(s){const o=jbSt0();if(!s||typeof s!='object')return o;
 if(s.v){['m','a','s'].forEach(k=>{o.v[k]=jbCl(+s.v[k],o.v[k])})}
 o.m=jbSaneM(s.m);const seen=new Set(o.m?[o.m.tk]:[]);
 if(Array.isArray(s.x))s.x.slice(0,JB_MAXX+3).forEach(z=>{const q=jbSaneM(z);if(q&&!seen.has(q.tk)){seen.add(q.tk);o.x.push(q)}});
 if(s.a&&typeof s.a=='object')Object.keys(s.a).slice(0,24).forEach(id=>{const l=s.a[id];if(l&&jbUrlOk(l.u))o.a[id]={n:String(l.n||'Ambiência').slice(0,120),u:l.u,v:jbCl(+l.v,70)}});
 o.r=+s.r||0;return o}
function jbDesassina(){if(JB.canal&&typeof NV!='undefined'&&NV.sb){try{NV.sb.removeChannel(JB.canal)}catch(e){}}JB.canal=null;clearInterval(JB.hb);JB.hb=0}
function jbAssina(){jbDesassina();const cid=JB.cid;if(!cid||typeof NV=='undefined'||!NV.sb||!NV.sb.channel)return;
 try{const ch=NV.sb.channel('jukebox-'+cid),deGm=p=>!!p&&!!p.f&&p.f==chGmId(cid);
  ch.on('broadcast',{event:'st'},({payload:p})=>{if(JB.gm||!deGm(p))return;JB.st=jbSane(p.s);jbAplicaTudo()});
  ch.on('broadcast',{event:'sfx'},({payload:p})=>{if(JB.gm||!deGm(p)||!p.x)return;jbSfx({id:String(p.x.id||''),u:p.x.u,v:jbCl(+p.x.v,100),lp:!!p.x.lp,a:Math.max(0,+p.x.a||0),b:Math.max(0,+p.x.b||0)})});
  ch.on('broadcast',{event:'sfxstop'},({payload:p})=>{if(JB.gm||!deGm(p))return;jbSfxStop(p.id)});
  ch.on('broadcast',{event:'ask'},()=>{if(JB.gm&&JB.bc){jbSnap();jbEnvia('st',{s:JB.st})}});
  ch.on('broadcast',{event:'sug'},({payload:p})=>{if(!JB.gm||!p||!jbUrlOk(p.u))return;
   JB.sug.push({id:jbUid(),n:String(p.n||'').slice(0,100),u:p.u,nm:String(p.nm||'Jogador').slice(0,40)});if(JB.sug.length>30)JB.sug.shift();
   toast('💡 '+String(p.nm||'Um jogador')+' sugeriu uma faixa (Jukebox → Mesa)');jbRender()});
  ch.subscribe(s=>{if(s=='SUBSCRIBED'&&!JB.gm)jbEnvia('ask',{})});JB.canal=ch;
  JB.hb=setInterval(()=>{if(JB.gm&&JB.bc&&JB.canal){jbSnap();jbEnvia('st',{s:JB.st})}},10000)}catch(e){}}
function jbEscolheMesa(v){JB.sel=v;try{localStorage.setItem('arton_jb_mesa',v)}catch(e){}jbSync()}
function jbSync(){let cid=null;try{if(typeof mesaSelFill=='function')mesaSelFill(jb$('jkmsel'),JB.sel);if(typeof mesaCidDe=='function')cid=mesaCidDe(JB.sel);else if(typeof chCid=='function')cid=chCid()}catch(e){}
 if(!cid&&JB.cid&&JB.sel=='auto'&&typeof NV!='undefined'&&NV.user)return;            // contexto não “pisca” para local enquanto logado
 if(JB.init&&cid==JB.cid)return;JB.init=true;const ant=JB.cid;JB.cid=cid;jbDesassina();
 if(ant!==undefined&&ant!=cid){JB.st=jbSt0();jbAplicaTudo()}
 JB.gm=!cid||(typeof chGmId=='function'&&chGmId(cid)==jbMe());
 if(!JB.gm&&JB.tab!='sug')JB.tab='sug';if(JB.gm&&JB.tab=='sug')JB.tab='mus';
 jbAssina();jbRender();jbUiAll()}

/* =====================  INTERFACE  ===================== */
const jbVolHTML=()=>`<div class="jkvg"><label title="Seu volume da música">🎵<input type="range" min="0" max="100" value="${JB.loc.m}" data-jkv="m"></label><label title="Seu volume da ambiência">🌧️<input type="range" min="0" max="100" value="${JB.loc.a}" data-jkv="a"></label><label title="Seu volume dos efeitos">💥<input type="range" min="0" max="100" value="${JB.loc.s}" data-jkv="s"></label><button data-jk="mute" aria-pressed="${JB.loc.mute}" title="Silenciar só neste aparelho">${JB.loc.mute?'🔇':'🔊'}</button></div>`;
function jbMontar(){if(jb$('jkmini'))return;
 const M=document.createElement('div');M.id='jkmini';M.hidden=true;
 M.innerHTML=`<div class="jkmh"><span id="jkgrip" class="jkgrip" title="Arraste para mover a janelinha (duplo clique = tamanho e lugar originais)">⠿ 🎵</span><span class="grow"></span><button data-jk="mshrink" title="Diminuir a janelinha" aria-label="Diminuir a janelinha">−</button><button data-jk="mgrow" title="Aumentar a janelinha" aria-label="Aumentar a janelinha">＋</button><button data-jk="mhide" title="Fechar a janelinha (a música continua tocando; reabra pelo botão “🎵 Mostrar player”)" aria-label="Fechar a janelinha">✕</button></div><div id="jkyts"></div><div id="jknow"></div><div id="jkvol">${jbVolHTML()}</div><span id="jkrs" class="jkrs" title="Arraste para aumentar ou diminuir a janelinha" aria-label="Redimensionar a janelinha"></span>`;document.body.appendChild(M);
 const R=document.createElement('button');R.id='jkreo';R.hidden=true;R.dataset.jk='mshow';R.textContent='🎵 Mostrar player';R.title='Reabrir a janelinha do Jukebox (arraste para mover · duplo clique = lugar original)';document.body.appendChild(R);if(typeof mvArrasta=='function')mvArrasta(R,'jkreo');
 const P=document.createElement('section');P.id='jkbx';P.hidden=true;P.setAttribute('aria-label','Jukebox da mesa');
 P.innerHTML=`<header><b>🎵 Jukebox</b><span id="jkmode"></span><span class="grow"></span><button data-jk="mtog" title="Mostrar ou esconder a janelinha do player" aria-label="Mostrar ou esconder a janelinha do player">🪟</button><button data-jk="fechar" aria-label="Fechar">✕</button></header><div class="jkmsel"><label>🎲 Mesa <select id="jkmsel" aria-label="Mesa da Jukebox"></select></label></div><div id="jknowbig"></div><div class="jkvolbar">${jbVolHTML()}</div><nav id="jktabs"></nav><div id="jkbody"></div><div id="jkmod" hidden></div><input type="file" id="jkfile" accept="application/json,.json" class="sr" tabindex="-1" aria-hidden="true">`;document.body.appendChild(P)}
function jbTrkHTML(m){const gm=JB.gm,main=!!JB.st.m&&m.tk==JB.st.m.tk,li=m.li&&JB.lib.l.find(x=>x.id==m.li),tk=esc(m.tk);
 return`<div class="jkm" data-tk="${tk}"><div class="jkt"><b>${esc(m.n)}</b><small>${li?'📋 '+esc(li.n):main?'🎵 Música':'🎶 Tocando junto'}${m.y?' · YouTube':''}${m.sp?' · Spotify':''}</small></div><div class="jkbar${gm?' gm':''}" data-jk="seek" data-tk="${tk}"><i></i></div><div class="jktm"><span class="jkcur">0:00</span><span class="jkdur">--:--</span></div>`+
  (gm?`<div class="jkct">${main?`<button data-jk="prev" title="Anterior / início">⏮</button>`:''}<button data-jk="pp" data-tk="${tk}" class="pri" title="Tocar/pausar">${m.on?'⏸':'▶'}</button>${main?`<button data-jk="next" title="Próxima">⏭</button>`:''}<button data-jk="lp" data-tk="${tk}" aria-pressed="${!!m.lp}" title="Repetir esta faixa">🔂</button><button data-jk="stop" data-tk="${tk}" title="Parar esta música">⏹</button></div>`:`<div class="jkct mut">${m.on?'▶ Tocando':'⏸ Pausado'}</div>`)+
  (m.sp?`<div class="jkvt"><small class="mut jksvn">🟢 Spotify: o volume é o do seu aparelho/Spotify (o 🔇 daqui pausa).</small></div>`:`<div class="jkvt"><label title="Seu volume desta música (só neste aparelho)">🔉<input type="range" min="0" max="100" value="${Math.round(jbLI(m.id)*100)}" data-jkt="${esc(m.id)}" aria-label="Seu volume desta música"></label>${gm?`<label title="Volume desta música para toda a mesa">🎚️<input type="range" min="0" max="100" value="${m.v==null?100:m.v}" data-jktg="${tk}" aria-label="Volume desta música para a mesa"></label>`:''}</div>`)+`</div>`}
function jbNowHTML(){const T=jbTracks(),L=Object.keys(JB.st.a),gm=JB.gm;let h='';
 if(JB.bloq)h+=`<button class="jkbloq pri" data-jk="unlock">🔊 Toque aqui para liberar o som da mesa</button>`;
 h+=T.map(m=>jbTrkHTML(m)).join('');
 if(L.length)h+=`<div class="jkls">${L.map(id=>`<span class="jkl">🌧️ ${esc(JB.st.a[id].n)}<input type="range" min="0" max="100" value="${Math.round(jbLI(id)*100)}" data-jkt="${esc(id)}" title="Seu volume desta ambiência (só neste aparelho)" aria-label="Seu volume desta ambiência">${gm?`<button data-jk="amboff" data-id="${esc(id)}" title="Tirar esta camada" aria-label="Tirar camada">✕</button>`:''}</span>`).join('')}</div>`;
 if(!T.length&&!L.length&&!JB.bloq)h+=`<p class="mut jkvz">${gm?'Nada tocando. Escolha uma música, ambiência ou efeito abaixo.':'O mestre ainda não colocou som. Quando ele tocar algo, você ouve aqui.'}</p>`;
 return h}
/* só refaz o HTML quando a estrutura muda (ignora o valor dos controles), e nunca no meio de um arrasto */
function jbUiNow(){const h=jbNowHTML(),k=h.replace(/ value="[^"]*"/g,'');
 if(k!==JB.nowK&&!JB.drag){JB.nowK=k;const n=jb$('jknow'),b=jb$('jknowbig');if(n)n.innerHTML=h;if(b)b.innerHTML=h}
 jbTick()}
function jbMiniFix(){if(JB.mpos)return;const M=jb$('jkmini');if(!M||M.hidden||M.classList.contains('closed'))return;const r=M.getBoundingClientRect();JB.mpos={x:r.left,b:innerHeight-r.bottom}}
function jbMiniStyle(){const M=jb$('jkmini');if(!M)return;const vw=innerWidth,vh=innerHeight;
 if(JB.mw){JB.mw=Math.max(200,Math.min(JB.mw,vw-8,1100));M.style.width=JB.mw+'px'}else M.style.width='';
 if(JB.mpos){const w=M.offsetWidth||260,h=M.offsetHeight||100;JB.mpos.x=Math.max(0,Math.min(JB.mpos.x,vw-w));JB.mpos.b=Math.max(0,Math.min(JB.mpos.b,vh-h));M.style.left=JB.mpos.x+'px';M.style.bottom=JB.mpos.b+'px';M.style.transform='none'}
 else{M.style.left='';M.style.bottom='';M.style.transform=''}}
function jbUiMini(){const M=jb$('jkmini'),R=jb$('jkreo');if(!M)return;const T=jbTracks(),has=T.length>0||Object.keys(JB.st.a).length>0||JB.bloq,off=has&&JB.mOff;
 M.hidden=!has;M.classList.toggle('closed',off);M.inert=off;M.setAttribute('aria-hidden',off?'true':'false');
 M.classList.toggle('pan',JB.open);M.classList.toggle('hasyt',T.some(x=>x.y||x.sp));
 jb$('jkyts').classList.toggle('min',JB.ytMin);
 if(R){R.hidden=!(off&&!JB.open);R.textContent=JB.bloq?'🔊 Toque para liberar o som':'🎵 Mostrar player';if(!R.hidden&&R._mvAplica)R._mvAplica()}
 jbMiniStyle()}
function jbUiAll(){jbUiMini();jbUiNow();jbUiSfx();jbListSoft()}
function jbUiSfx(){document.querySelectorAll('[data-sfx]').forEach(b=>b.classList.toggle('on',((JB.sfx[b.dataset.sfx]||[]).length>0)))}
function jbTick(){document.querySelectorAll('.jkm').forEach(el=>{const m=jbTrk(el.dataset.tk),E=m&&JB.eng.t[m.tk];if(!E)return;
  const d=jbDur(E),c=jbTime(E),i=el.querySelector('.jkbar i'),a=el.querySelector('.jkcur'),z=el.querySelector('.jkdur');
  if(i)i.style.width=(d?Math.min(100,c/d*100):0)+'%';if(a)a.textContent=jbFmt(c);if(z)z.textContent=d?jbFmt(d):'--:--'})}
function jbAbrir(on){JB.open=on===undefined?!JB.open:!!on;jbMontar();jb$('jkbx').hidden=!JB.open;if(JB.open){jbSync();jbRender()}jbUiAll();
 document.querySelectorAll('#jkb').forEach(b=>b.setAttribute('aria-pressed',JB.open))}

/* ---- corpo do painel ---- */
function jbTabs(){const T=JB.gm?[['mus','🎵 Música'],['amb','🌧️ Ambiência'],['sfx','💥 Efeitos'],['lis','📋 Playlists'],['mesa','⚙️ Mesa'+(JB.sug.length?' ('+JB.sug.length+')':'')]]:[['sug','💡 Sugerir faixa']];
 return T.map(([k,l])=>`<button data-jk="tab" data-id="${k}" aria-pressed="${JB.tab==k}">${l}</button>`).join('')}
function jbTags(tp){const s=new Set(tp=='m'||tp=='a'?JB_HUMORES:[]);(JB.lib[tp]||[]).forEach(x=>(x.t||[]).forEach(t=>s.add(t)));
 return [...s].map(t=>`<button class="jkchip" data-jk="tag" data-id="${esc(t)}" aria-pressed="${JB.tag==t}">${esc(t)}</button>`).join('')}
function jbRender(){const P=jb$('jkbx');if(!P)return;
 jb$('jkmode').textContent=!JB.cid?'💻 local':JB.gm?(JB.bc?'📡 transmitindo':'🎧 prévia (só você)'):'👂 ouvindo a mesa';
 jb$('jktabs').innerHTML=jbTabs();const B=jb$('jkbody'),t=JB.tab;let h='';
 if(!JB.gm)h=jbSugForm();
 else if(t=='mus'||t=='amb')h=`<div class="jkbar2"><input id="jkq" type="search" placeholder="🔎 Buscar…" value="${esc(JB.q)}" aria-label="Buscar"><button class="pri" data-jk="add" data-id="${t}">＋ ${t=='mus'?'Música':'Ambiência'}</button><button data-jk="bulk" data-id="${t}" title="Colar vários links de uma vez">📥 Em massa</button><button data-jk="dev" data-id="${t}" title="Escolher arquivos de áudio do computador ou do celular (tocam só neste aparelho)">📁 Do aparelho</button></div><div class="jkchips">${jbTags(t=='mus'?'m':'a')}</div><div id="jklist"></div>`;
 else if(t=='sfx')h=`<div class="jkbar2"><button class="pri" data-jk="add" data-id="sfx">＋ Efeito</button><button data-jk="bulk" data-id="sfx">📥 Em massa</button><button data-jk="dev" data-id="sfx" title="Escolher arquivos de áudio do computador ou do celular (tocam só neste aparelho)">📁 Do aparelho</button><button data-jk="sfxstop" title="Parar todos os efeitos">⏹ Parar efeitos</button></div><div id="jklist"></div>`;
 else if(t=='lis')h=`<div id="jklist"></div>`;
 else if(t=='mesa')h=jbMesaHTML();
 B.innerHTML=h;jbListFill()}
function jbListSoft(){if(JB.drag||!JB.open)return;jbListFill()}
function jbListFill(){const L=jb$('jklist');if(!L||!JB.gm)return;const t=JB.tab;L.innerHTML=t=='mus'?jbListMus():t=='amb'?jbListAmb():t=='sfx'?jbListSfx():t=='lis'?jbListLis():''}
function jbFiltra(arr){const q=JB.q.trim().toLowerCase(),tg=JB.tag.toLowerCase();return arr.filter(x=>(!q||(x.n+' '+(x.t||[]).join(' ')).toLowerCase().includes(q))&&(!tg||(x.t||[]).some(t=>t.toLowerCase()==tg)))}
function jbListMus(){const a=jbFiltra(JB.lib.m),T=jbTracks();
 const top=T.length?`<div class="jkbar2"><button data-jk="mclr">⏹ Parar todas as músicas (${T.length})</button><small class="mut">＋🎵 toca uma música junto com as outras</small></div>`:'';
 if(!a.length)return top+`<p class="mut jkvz">${JB.lib.m.length?'Nada encontrado.':'Biblioteca vazia. Use “＋ Música” (link do YouTube, do Spotify ou de um arquivo de áudio) ou “📥 Em massa”.'}</p>`;
 return top+a.map(x=>{const y=jbYtId(x.u),pl=T.find(t=>t.id==x.id),on=!!pl;
  return`<div class="jkr${on?' on':''}"><button class="pri" data-jk="play" data-id="${x.id}" title="Tocar agora (troca a música principal)">${pl&&pl.on?'⏸':'▶'}</button>${y?`<img src="https://i.ytimg.com/vi/${y}/default.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<div class="jkn"><b>${esc(x.n)}</b><small>${y?'YouTube':jbSpId(x.u)?'Spotify':'áudio'}${(x.t||[]).length?' · '+x.t.map(esc).join(', '):''}</small></div><span class="jkrb"><button data-jk="junto" data-id="${x.id}" title="${on?'Parar esta música':'Tocar junto com as outras'}">${on?'⏹':'＋🎵'}</button><button data-jk="topl" data-id="${x.id}" title="Adicionar a uma playlist">＋📋</button><button data-jk="edit" data-id="${x.id}" data-t="m" title="Editar">✎</button><button data-jk="del" data-id="${x.id}" data-t="m" title="Remover">🗑</button></span></div>`}).join('')}
function jbListAmb(){const a=jbFiltra(JB.lib.a);const ativas=Object.keys(JB.st.a).length;
 const top=ativas?`<div class="jkbar2"><button data-jk="ambclr">⏹ Parar todas as camadas (${ativas})</button></div>`:'';
 if(!a.length)return top+`<p class="mut jkvz">${JB.lib.a.length?'Nada encontrado.':'Nenhuma ambiência. Use “＋ Ambiência” com o link de um áudio (chuva, taverna, floresta…). Várias podem tocar juntas.'}</p>`;
 return top+a.map(x=>{const l=JB.st.a[x.id];
  return`<div class="jkr${l?' on':''}"><button class="pri" data-jk="amb" data-id="${x.id}" title="${l?'Tirar a camada':'Ligar a camada'}">${l?'⏸':'▶'}</button><div class="jkn"><b>${esc(x.n)}</b><small>${(x.t||[]).map(esc).join(', ')||'camada de ambiência'}</small></div>${l?`<input type="range" min="0" max="100" value="${l.v}" data-jkl="${x.id}" aria-label="Volume da camada" title="Volume desta camada">`:''}<span class="jkrb"><button data-jk="edit" data-id="${x.id}" data-t="a" title="Editar">✎</button><button data-jk="del" data-id="${x.id}" data-t="a" title="Remover">🗑</button></span></div>`}).join('')}
function jbListSfx(){const a=JB.lib.s;if(!a.length)return`<p class="mut jkvz">Nenhum efeito. Use “＋ Efeito” com o link de um áudio curto (porta, trovão, rugido…). Clique no cartão para tocar; 🎧 toca só para você.</p>`;
 return`<div class="jksg">${a.map(x=>`<div class="jksc" style="--c:${esc(x.c||'#3e8bff')}"><button class="jksf${(JB.sfx[x.id]||[]).length?' on':''}" data-jk="sfx" data-sfx="${x.id}" data-id="${x.id}" title="${JB.bc&&JB.cid?'Toca para toda a mesa':'Toca só para você'}"><span>${esc(x.i||'💥')}</span><b>${esc(x.n)}</b>${x.lp?'<em>🔁</em>':''}</button><span class="jksb"><button data-jk="sfxpre" data-id="${x.id}" title="Prévia (só você ouve)">🎧</button><button data-jk="edit" data-id="${x.id}" data-t="s" title="Editar">✎</button><button data-jk="del" data-id="${x.id}" data-t="s" title="Remover">🗑</button></span></div>`).join('')}</div>`}
function jbListLis(){const Ls=JB.lib.l;if(JB.pl&&!Ls.some(x=>x.id==JB.pl))JB.pl=null;if(!JB.pl&&Ls.length)JB.pl=Ls[0].id;const L=Ls.find(x=>x.id==JB.pl);
 const lado=`<div class="jkpl">${Ls.map(x=>`<button class="jkplb" data-jk="pl" data-id="${x.id}" aria-pressed="${x.id==JB.pl}">📋 ${esc(x.n)} <small>${x.i.length}</small></button>`).join('')}<button data-jk="add" data-id="lis">＋ Nova playlist</button></div>`;
 if(!L)return lado+`<p class="mut jkvz">Crie uma playlist e adicione músicas da biblioteca.</p>`;
 const tocando=JB.st.m&&JB.st.m.li==L.id;
 const fx=L.i.map(id=>JB.lib.m.find(x=>x.id==id)).filter(Boolean);
 return lado+`<div class="jkpd"><div class="jkbar2"><button class="pri" data-jk="plplay" data-id="${L.id}" ${fx.length?'':'disabled'}>${tocando?'↻ Reiniciar':'▶ Tocar'} playlist</button><button data-jk="plsh" data-id="${L.id}" aria-pressed="${!!L.sh}" title="Ordem aleatória">🔀</button><button data-jk="pllp" data-id="${L.id}" aria-pressed="${!!L.lp}" title="Recomeçar ao fim">🔁</button><button data-jk="pladd" data-id="${L.id}">＋ Faixas</button><button data-jk="edit" data-id="${L.id}" data-t="l" title="Renomear">✎</button><button data-jk="del" data-id="${L.id}" data-t="l" title="Apagar playlist">🗑</button></div>`+
  (fx.length?fx.map((x,i)=>`<div class="jkr${tocando&&JB.st.m.id==x.id?' on':''}"><span class="jkix">${i+1}</span><div class="jkn"><b>${esc(x.n)}</b></div><span class="jkrb"><button data-jk="plup" data-id="${L.id}" data-i="${i}" title="Subir">↑</button><button data-jk="pldn" data-id="${L.id}" data-i="${i}" title="Descer">↓</button><button data-jk="plrm" data-id="${L.id}" data-i="${i}" title="Tirar da playlist">✕</button></span></div>`).join(''):'<p class="mut jkvz">Playlist vazia. Use “＋ Faixas”.</p>')+`</div>`}
function jbMesaHTML(){const V=JB.st.v;
 return`<div class="jkmesa">${JB.cid?`<label class="chk"><input type="checkbox" data-jk="bc" ${JB.bc?'checked':''}> 📡 Transmitir para a mesa</label><small class="mut">Desmarcado = <b>prévia</b>: só você ouve. Quem já estava ouvindo continua com o que estava tocando; ao marcar de novo o estado atual é enviado.</small>`:'<small class="mut">Sem campanha ativa: tudo toca só neste aparelho. Escolha uma mesa no seletor acima (ou abra uma campanha na aba 🏰 Campanhas) para transmitir aos jogadores.</small>'}
 <h4>Volumes da mesa <small class="mut">(valem para todos; cada jogador ainda ajusta o seu)</small></h4>
 <label>🎵 Música <input type="range" min="0" max="100" value="${V.m}" data-jkg="m"></label><label>🌧️ Ambiência <input type="range" min="0" max="100" value="${V.a}" data-jkg="a"></label><label>💥 Efeitos <input type="range" min="0" max="100" value="${V.s}" data-jkg="s"></label>
 <h4>💡 Sugestões dos jogadores</h4>${JB.sug.length?JB.sug.map(s=>`<div class="jkr"><div class="jkn"><b>${esc(s.n||s.u)}</b><small>${esc(s.nm)} · ${esc(s.u.slice(0,60))}</small></div><span class="jkrb"><button data-jk="sugok" data-id="${s.id}" title="Adicionar à biblioteca">＋</button><button data-jk="sugno" data-id="${s.id}" title="Dispensar">✕</button></span></div>`).join(''):'<p class="mut jkvz">Nenhuma por enquanto.</p>'}
 <h4>💾 Biblioteca</h4><div class="jkbar2"><button data-jk="exp">⬇ Exportar</button><button data-jk="imp">⬆ Importar</button></div><small class="mut">Fica só neste navegador (arquivos do aparelho não entram na exportação). Exporte para guardar ou levar a outro aparelho.</small>
 <h4>ℹ️ Links que funcionam</h4><small class="mut"><b>Música:</b> link do YouTube (o vídeo aparece numa janelinha que cada jogador pode mover, aumentar, fechar e reabrir; com <b>＋🎵</b> várias músicas tocam juntas), link do <b>Spotify</b> (faixa, álbum, playlist ou podcast — cada pessoa ouve pela própria conta: <b>logada no Spotify neste navegador</b> toca inteira, senão só a prévia de 30 s; o Spotify não deixa o site controlar o volume) ou link direto de um arquivo .mp3/.ogg/.wav. <b>Ambiência e efeitos:</b> só link direto de áudio (YouTube não vale). Serve hospedagem que permita ouvir de outro site (GitHub raw, Archive.org, Catbox, Dropbox com <code>?raw=1</code>…). Arquivos do seu computador não são compartilhados.</small></div>`}
function jbSugForm(){return`<div class="jkmesa"><p>Quer ouvir algo na mesa? Mande para o mestre um link do YouTube, do Spotify ou de um áudio. Ele decide se coloca na biblioteca.</p><label>Nome (opcional)<input id="jksn" maxlength="100"></label><label>Link<input id="jksu" placeholder="https://…"></label><div class="jkbar2"><button class="pri" data-jk="sugsend" ${JB.canal?'':'disabled'}>Enviar ao mestre</button></div>${JB.canal?'':'<small class="mut">Entre numa campanha (aba 🏰 Campanhas) para enviar sugestões.</small>'}</div>`}

/* ---- modais ---- */
function jbModal(h,ctx){const m=jb$('jkmod');m.innerHTML=`<div class="jkmc">${h}</div>`;m.hidden=false;JB.ctx=ctx;const i=m.querySelector('input,textarea');if(i)setTimeout(()=>i.focus(),30)}
function jbFechaModal(){const m=jb$('jkmod');if(m){m.hidden=true;m.innerHTML=''}JB.ctx=null}
const jbNomeTp={m:'música',a:'ambiência',s:'efeito',l:'playlist'};
function jbForm(tp,it){const novo=!it;it=it||{};const f=(l,n,v,ex='')=>`<label>${l}<input name="${n}" value="${esc(v==null?'':v)}" ${ex}></label>`;
 let h=`<h3>${novo?'Adicionar':'Editar'} ${jbNomeTp[tp]}</h3>`+f('Nome','n',it.n,'maxlength="80"');
 if(tp!='l')h+=f(tp=='m'?'Link (YouTube, Spotify ou arquivo de áudio direto)':'Link do arquivo de áudio (mp3, ogg, wav…)','u',it.u,'placeholder="https://…"')+(jbIsLoc(it.u)?'<small class="mut">📁 Arquivo do seu aparelho — toca só aqui.</small><button type="button" data-jk="cloud" title="Envia o arquivo para a nuvem; os jogadores passam a ouvir">☁️ Enviar para a nuvem (jogadores ouvem)</button>':(jbIsNuvemUrl(it.u)?'<small class="mut">☁️ Arquivo na nuvem — todos na mesa ouvem.'+(jbR2()?'':' Apagado sozinho após '+JB_DIAS+' dias.')+'</small>':''));
 if(tp=='m'||tp=='a')h+=f('Tags (separe por vírgula)','t',(it.t||[]).join(', '),'placeholder="Combate, Taverna…"');
 if(tp=='a')h+=f('Volume padrão (0–100)','v',it.v==null?70:it.v,'type="number" min="0" max="100"');
 if(tp=='s')h+=`<div class="jkg"><label>Ícone<input name="i" value="${esc(it.i||'💥')}" maxlength="4" list="jkicons"></label><label>Cor<input name="c" type="color" value="${esc(it.c||'#3e8bff')}"></label><label>Volume<input name="v" type="number" min="0" max="100" value="${it.v==null?100:it.v}"></label></div><datalist id="jkicons">${JB_ICONES.map(i=>`<option value="${i}">`).join('')}</datalist><div class="jkg"><label>Início (s)<input name="a" type="number" min="0" step="0.1" value="${it.a||0}"></label><label>Fim (s) — 0 = até o fim<input name="b" type="number" min="0" step="0.1" value="${it.b||0}"></label><label class="chk"><input name="lp" type="checkbox" ${it.lp?'checked':''}> Repetir (loop)</label></div>`;
 h+=`<div class="jkbt"><button class="pri" data-jk="msave">Salvar</button><button data-jk="mclose">Cancelar</button></div>`;jbModal(h,{k:'form',tp,id:it.id})}
async function jbTitulo(u){const y=jbYtId(u),sp=jbSpId(u);
 if(sp){const [tp,id]=sp.split(':');try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);const r=await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent('https://open.spotify.com/'+tp+'/'+id),{signal:c.signal});clearTimeout(t);const j=await r.json();if(j&&j.title)return String(j.title).slice(0,80)}catch(e){}
  return({track:'Faixa do Spotify',album:'Álbum do Spotify',playlist:'Playlist do Spotify',episode:'Episódio do Spotify',show:'Podcast do Spotify',artist:'Artista do Spotify'})[tp]||'Spotify'}
 if(y){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);const r=await fetch('https://noembed.com/embed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+y),{signal:c.signal});clearTimeout(t);const j=await r.json();if(j&&j.title)return String(j.title).slice(0,80)}catch(e){}return'Vídeo do YouTube'}
 try{const p=decodeURIComponent(new URL(u).pathname.split('/').pop()||'').replace(/\.[a-z0-9]{2,4}$/i,'').replace(/[_-]+/g,' ').trim();if(p)return p.slice(0,80)}catch(e){}return'Faixa'}
async function jbSalvaForm(){const c=JB.ctx,M=jb$('jkmod'),g=n=>{const e=M.querySelector(`[name="${n}"]`);return e?(e.type=='checkbox'?e.checked:e.value.trim()):''};const tp=c.tp;
 if(tp=='l'){const n=g('n');if(!n)return toast('Dê um nome à playlist.');if(c.id){const L=JB.lib.l.find(x=>x.id==c.id);if(L)L.n=n}else{const L={id:jbUid(),n,i:[],sh:false,lp:true};JB.lib.l.push(L);JB.pl=L.id}}
 else{const u=jbNormU(g('u'));if(!jbUrlOk(u)&&!(jbIsLoc(u)&&c.id))return toast('Cole um link que comece com http:// ou https:// (ou um link/URI do Spotify)');
  if(tp!='m'&&(jbYtId(u)||jbSpId(u)))return toast('YouTube e Spotify só funcionam em Música (o player precisa aparecer). Aqui use um link direto de áudio.');
  const n=g('n')||await jbTitulo(u),it={n,u};
  if(tp=='m'||tp=='a')it.t=String(g('t')).split(',').map(s=>s.trim()).filter(Boolean).slice(0,8);
  if(tp=='a')it.v=jbCl(+g('v'),70);
  if(tp=='s')Object.assign(it,{i:g('i')||'💥',c:g('c')||'#3e8bff',v:jbCl(+g('v'),100),a:Math.max(0,+g('a')||0),b:Math.max(0,+g('b')||0),lp:!!g('lp')});
  const arr=JB.lib[tp];if(c.id){const o=arr.find(x=>x.id==c.id);if(o)Object.assign(o,it)}else arr.push(Object.assign({id:jbUid()},it))}
 jbSave();jbFechaModal();jbRender()}
function jbBulk(tp){jbModal(`<h3>Adicionar vários — ${jbNomeTp[tp]}</h3><p class="mut">Um por linha. Formatos: <code>link</code> · <code>Nome | link</code> · <code>Nome | link | tag1, tag2</code></p><textarea rows="8" placeholder="https://…&#10;Taverna do Dragão | https://…/taverna.mp3 | Taverna"></textarea><div class="jkbt"><button class="pri" data-jk="bsave">Adicionar</button><button data-jk="mclose">Cancelar</button></div>`,{k:'bulk',tp})}
async function jbBulkSalva(){const tp=JB.ctx.tp,t=jb$('jkmod').querySelector('textarea').value;let n=0;
 for(const ln of t.split(/\n/)){const p=ln.split('|').map(s=>s.trim());let nome='',u='',tg='';
  if(jbUrlOk(jbNormU(p[0]))){u=jbNormU(p[0]);tg=p[1]||''}else{nome=p[0];u=jbNormU(p[1]);tg=p[2]||''}
  if(!jbUrlOk(u)||(tp!='m'&&(jbYtId(u)||jbSpId(u))))continue;if(!nome)nome=await jbTitulo(u);
  const it={id:jbUid(),n:nome,u};if(tp=='m'||tp=='a')it.t=tg.split(',').map(s=>s.trim()).filter(Boolean).slice(0,8);if(tp=='a')it.v=70;if(tp=='s')Object.assign(it,{i:'💥',c:'#3e8bff',v:100,a:0,b:0,lp:false});
  JB.lib[tp].push(it);n++}
 jbSave();jbFechaModal();jbRender();toast(n?n+' item(ns) adicionado(s).':'Nenhum link válido encontrado.')}
function jbToPl(id){const Ls=JB.lib.l;jbModal(`<h3>Adicionar à playlist</h3>${Ls.length?Ls.map(l=>`<button class="jkplb" data-jk="topl2" data-id="${l.id}" data-t="${id}">📋 ${esc(l.n)} <small>${l.i.length}</small></button>`).join(''):'<p class="mut">Você ainda não tem playlists.</p>'}<button data-jk="topl3" data-t="${id}">＋ Nova playlist com esta faixa</button><div class="jkbt"><button data-jk="mclose">Fechar</button></div>`,{k:'pl'})}
function jbPickTracks(lid){const L=JB.lib.l.find(x=>x.id==lid);if(!L)return;
 jbModal(`<h3>Faixas de “${esc(L.n)}”</h3><div class="jkpick">${JB.lib.m.length?JB.lib.m.map(x=>`<label class="chk"><input type="checkbox" value="${x.id}" ${L.i.includes(x.id)?'checked':''}> ${esc(x.n)}</label>`).join(''):'<p class="mut">A biblioteca de músicas está vazia.</p>'}</div><div class="jkbt"><button class="pri" data-jk="picksave">Salvar</button><button data-jk="mclose">Cancelar</button></div>`,{k:'pick',id:lid})}

/* ---- ações ---- */
function jbExporta(){const b=new Blob([JSON.stringify({app:'jukebox-arton',v:1,lib:JB.lib},null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='jukebox-arton.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function jbImporta(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result),L=j&&j.lib;if(!L||typeof L!='object')throw 0;
  const lim=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.id&&jbUrlOk(x.u)||x&&x.id&&x.i&&!x.u).slice(0,2000);
  const novo={v:1,m:lim(L.m),a:lim(L.a),s:lim(L.s),l:(Array.isArray(L.l)?L.l:[]).filter(x=>x&&x.id&&Array.isArray(x.i)).slice(0,200)};
  if(confirm('Substituir a biblioteca atual pelo arquivo?\n\nOK = substituir · Cancelar = mesclar (mantém a atual e acrescenta o que for novo)'))JB.lib=Object.assign(jbLib0(),novo);
  else['m','a','s','l'].forEach(k=>{const ids=new Set(JB.lib[k].map(x=>x.id));novo[k].forEach(x=>{if(!ids.has(x.id))JB.lib[k].push(x)})});
  jbSave();jbRender();toast('Biblioteca importada.')}catch(e){toast('Arquivo inválido.')}};r.readAsText(f)}
function jbAcao(b){const a=b.dataset.jk,id=b.dataset.id,lib=JB.lib;
 const por=(arr,i)=>arr.find(x=>x.id==i);
 switch(a){
 case'fechar':return jbAbrir(false);
 case'tab':JB.tab=id;JB.q='';JB.tag='';return jbRender();
 case'tag':JB.tag=JB.tag==id?'':id;return jbRender();
 case'add':return jbForm(id=='mus'?'m':id=='amb'?'a':id=='sfx'?'s':'l');
 case'dev':{const tp=id=='mus'?'m':id=='amb'?'a':'s',i=document.createElement('input');i.type='file';i.accept='audio/*,.mp3,.ogg,.wav,.m4a,.aac,.flac,.opus';i.multiple=true;i.onchange=()=>jbAddFiles(tp,[...i.files]);i.click();return}
 case'bulk':return jbBulk(id=='mus'?'m':id=='amb'?'a':'s');
 case'edit':{const tp=b.dataset.t,it=por(lib[tp],id);return it&&jbForm(tp,it)}
 case'del':{const tp=b.dataset.t,it=por(lib[tp],id);if(!it||!confirm('Remover “'+it.n+'” da biblioteca?'))return;lib[tp]=lib[tp].filter(x=>x.id!=id);jbFileDel(it.u);jbNuvemDel(it.u);
  if(tp=='m'){lib.l.forEach(l=>{l.i=l.i.filter(x=>x!=id)});const pm=jbTracks().find(x=>x.id==id);if(pm)jbParar(pm)}
  if(tp=='a'&&JB.st.a[id]){delete JB.st.a[id];jbPush()}jbSave();return jbRender()}
 case'cloud':{const c=JB.ctx;if(!c||!c.id)return;return jbNuvemEnviar(c.tp,c.id)}
 case'mclose':return jbFechaModal();
 case'msave':return jbSalvaForm();
 case'bsave':return jbBulkSalva();
 case'play':{const it=por(lib.m,id);if(!it)return;const cur=jbTracks().find(x=>x.id==id);if(cur&&!cur.li)return jbToggle(cur);return jbTocar(it,null)}
 case'junto':return jbJunto(por(lib.m,id));
 case'mclr':return jbParar();
 case'pp':return jbToggle(jbTrk(b.dataset.tk));
 case'prev':return jbNext(-1);
 case'next':return jbNext(1);
 case'lp':{const m=jbTrk(b.dataset.tk);if(m){m.lp=!m.lp;jbSnap();jbPush()}return}
 case'stop':{const m=jbTrk(b.dataset.tk);return m&&jbParar(m)}
 case'seek':return;
 case'amb':{const it=por(lib.a,id);return it&&jbCamada(it)}
 case'amboff':delete JB.st.a[id];return jbPush();
 case'ambclr':JB.st.a={};return jbPush();
 case'sfx':{const it=por(lib.s,id);return it&&jbSfxGm(it,false)}
 case'sfxpre':{const it=por(lib.s,id);return it&&jbSfxGm(it,true)}
 case'sfxstop':jbSfxStop();if(JB.bc)jbEnvia('sfxstop',{});return;
 case'topl':return jbToPl(id);
 case'topl2':{const L=por(lib.l,id),t=b.dataset.t;if(L&&!L.i.includes(t))L.i.push(t);jbSave();jbFechaModal();toast('Adicionada à playlist.');return jbListSoft()}
 case'topl3':{const t=b.dataset.t,it=por(lib.m,t),n=prompt('Nome da nova playlist:',it?it.n:'');if(!n)return;const L={id:jbUid(),n:n.trim().slice(0,80),i:[t],sh:false,lp:true};lib.l.push(L);JB.pl=L.id;jbSave();jbFechaModal();toast('Playlist criada.');return}
 case'pl':JB.pl=id;return jbListFill();
 case'plplay':{const L=por(lib.l,id);if(!L)return;const ids=L.i.filter(x=>por(lib.m,x));if(!ids.length)return;const k=L.sh?Math.floor(Math.random()*ids.length):0;return jbTocar(por(lib.m,ids[k]),L.id)}
 case'plsh':{const L=por(lib.l,id);if(L){L.sh=!L.sh;jbSave();jbListFill()}return}
 case'pllp':{const L=por(lib.l,id);if(L){L.lp=!L.lp;jbSave();jbListFill()}return}
 case'pladd':return jbPickTracks(id);
 case'picksave':{const L=por(lib.l,JB.ctx.id);if(!L)return;const sel=[...jb$('jkmod').querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);L.i=[...L.i.filter(x=>sel.includes(x)),...sel.filter(x=>!L.i.includes(x))];jbSave();jbFechaModal();return jbListFill()}
 case'plup':case'pldn':{const L=por(lib.l,id),i=+b.dataset.i,j=a=='plup'?i-1:i+1;
  const vis=L.i.filter(x=>por(lib.m,x));if(j<0||j>=vis.length)return;const A=vis[i],B=vis[j],ia=L.i.indexOf(A),ib=L.i.indexOf(B);L.i[ia]=B;L.i[ib]=A;jbSave();return jbListFill()}
 case'plrm':{const L=por(lib.l,id),vis=L.i.filter(x=>por(lib.m,x)),t=vis[+b.dataset.i];L.i=L.i.filter(x=>x!=t);jbSave();return jbListFill()}
 case'mute':JB.loc.mute=!JB.loc.mute;document.querySelectorAll('[data-jk="mute"]').forEach(x=>{x.setAttribute('aria-pressed',JB.loc.mute);x.textContent=JB.loc.mute?'🔇':'🔊'});jbApplyVols();return jbUiSave();
 case'unlock':JB.bloq=false;jbAplicaTudo();return;
 case'ytmin':JB.ytMin=!JB.ytMin;jb$('jkyts').classList.toggle('min',JB.ytMin);return jbUiSave();
 case'mshrink':case'mgrow':{const M=jb$('jkmini');jbMiniFix();JB.mw=(M.offsetWidth||340)+(a=='mgrow'?90:-90);jbMiniStyle();return jbUiSave()}
 case'mhide':JB.mOff=true;jbUiMini();return jbUiSave();
 case'mshow':JB.mOff=false;jbUiMini();return jbUiSave();
 case'mtog':{const M=jb$('jkmini');if(M&&M.hidden)return toast('A janelinha aparece quando houver algo tocando.');JB.mOff=!JB.mOff;jbUiMini();return jbUiSave()}
 case'bc':JB.bc=b.checked;jbUiSave();if(JB.bc){jbSnap();jbEnvia('st',{s:JB.st})}return jbRender();
 case'sugok':{const s=JB.sug.find(x=>x.id==id);if(!s)return;const it={id:jbUid(),n:s.n||'Faixa sugerida',u:s.u,t:[]};JB.sug=JB.sug.filter(x=>x.id!=id);
  (async()=>{if(!s.n)it.n=await jbTitulo(s.u);lib.m.push(it);jbSave();jbRender();toast('Adicionada à biblioteca de músicas.')})();return}
 case'sugno':JB.sug=JB.sug.filter(x=>x.id!=id);return jbRender();
 case'sugsend':{let u=jb$('jksu').value.trim(),n=jb$('jksn').value.trim();if(!jbUrlOk(u=jbNormU(u)))return toast('Cole um link que comece com http:// ou https://');
  jbEnvia('sug',{n,u,nm:(typeof NV!='undefined'&&NV.nome)||'Jogador'});jb$('jksu').value='';jb$('jksn').value='';return toast('Sugestão enviada ao mestre.')}
 case'exp':return jbExporta();
 case'imp':return jb$('jkfile').click();
 }}
document.addEventListener('click',e=>{
 const v=e.target.closest('[data-vtb="jukebox"]');if(v){e.stopPropagation();jbAbrir();return}
 const b=e.target.closest('[data-jk]');if(!b||b.type=='range'||b.dataset.jk=='bc'&&e.target!==b)return;
 if(b.dataset.jk=='seek'){if(!JB.gm)return;const m=jbTrk(b.dataset.tk),d=jbDur(m&&JB.eng.t[m.tk]);if(!m||!d)return;const r=b.getBoundingClientRect();jbSeek(m,(e.clientX-r.left)/r.width*d);return}
 if(b.dataset.jk=='bc')return;
 jbAcao(b)},true);
document.addEventListener('change',e=>{const b=e.target.closest('[data-jk="bc"]');if(b)jbAcao(b);
 if(e.target.id=='jkfile'){jbImporta(e.target.files[0]);e.target.value=''}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset&&t.dataset.jkv){JB.loc[t.dataset.jkv]=+t.value;document.querySelectorAll(`[data-jkv="${t.dataset.jkv}"]`).forEach(x=>{if(x!==t)x.value=t.value});jbApplyVols();clearTimeout(JB.us);JB.us=setTimeout(jbUiSave,400)}
 else if(t.dataset&&t.dataset.jkg&&JB.gm){JB.st.v[t.dataset.jkg]=+t.value;jbApplyVols();clearTimeout(JB.gp);JB.gp=setTimeout(jbPush,150)}
 else if(t.dataset&&t.dataset.jkt){JB.loc.i[t.dataset.jkt]=+t.value;document.querySelectorAll('[data-jkt]').forEach(x=>{if(x!==t&&x.dataset.jkt==t.dataset.jkt)x.value=t.value});jbApplyVols();clearTimeout(JB.us);JB.us=setTimeout(jbUiSave,400)}
 else if(t.dataset&&t.dataset.jktg&&JB.gm){const m=jbTrk(t.dataset.jktg);if(m){m.v=+t.value;jbApplyVols();clearTimeout(JB.tg);JB.tg=setTimeout(jbPush,150)}}
 else if(t.dataset&&t.dataset.jkl&&JB.gm){const l=JB.st.a[t.dataset.jkl];if(l){l.v=+t.value;jbApplyVols();clearTimeout(JB.lp);JB.lp=setTimeout(jbPush,150)}}
 else if(t.id=='jkq'){JB.q=t.value;jbListFill()}});
document.addEventListener('pointerdown',e=>{if(e.target.matches&&e.target.matches('#jkbx input[type=range],#jkmini input[type=range]'))JB.drag=true;if(JB.bloq){setTimeout(()=>{JB.bloq=false;jbAplicaTudo()},0)}},true);
document.addEventListener('pointerup',()=>{if(JB.drag){JB.drag=false;jbUiNow()}},true);
document.addEventListener('pointercancel',()=>{if(JB.drag){JB.drag=false;jbUiNow()}},true);
/* mover (⠿) e redimensionar (canto) a janelinha */
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('#jkgrip,#jkrs,.jkmh');if(!g||e.target.closest('button'))return;jbMiniFix();if(!JB.mpos)return;const M=jb$('jkmini');
 JB.mv={k:g.id=='jkrs'?'rs':'mv',x:e.clientX,y:e.clientY,l:JB.mpos.x,b:JB.mpos.b,w:M.offsetWidth};e.preventDefault();try{g.setPointerCapture(e.pointerId)}catch(_){}},true);
document.addEventListener('pointermove',e=>{const v=JB.mv;if(!v)return;const dx=e.clientX-v.x,dy=e.clientY-v.y;
 if(v.k=='rs')JB.mw=v.w+dx;else JB.mpos={x:v.l+dx,b:v.b-dy};jbMiniStyle()});
const jbMvFim=()=>{if(JB.mv){JB.mv=null;jbUiSave()}};
document.addEventListener('pointerup',jbMvFim,true);document.addEventListener('pointercancel',jbMvFim,true);
document.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('#jkgrip,#jkrs')){JB.mw=null;JB.mpos=null;jbMiniStyle();jbUiSave()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id=='jkmsel')jbEscolheMesa(e.target.value)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&JB.open){if(JB.ctx)jbFechaModal();else if(!e.target.matches('input,textarea,select'))jbAbrir(false)}});
function jbIniciar(){jbLoad();jbFilesLoad();jbMontar();const b=jb$('jkb');if(b)b.addEventListener('click',()=>jbAbrir());
 window.addEventListener('resize',jbMiniStyle);
 setInterval(jbSync,1500);setInterval(jbSincNuvem,8000);setInterval(jbTick,500);setInterval(()=>{if(jbTracks().length||Object.keys(JB.st.a).length)jbMApply()},2000);jbSync()}
if(document.readyState!='loading')jbIniciar();else document.addEventListener('DOMContentLoaded',jbIniciar);
