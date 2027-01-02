/* =====================================================================
   VTT — mesa tática (js/vtt.js · css/vtt.css · supabase/vtt.sql)
   • Mapa com grade, fundo (URL), zoom e arrastar.
   • Tokens: nome, imagem, cor, tamanho, PV, PM, Defesa, deslocamento; podem vir da ficha.
   • Réguas: medir, círculo, cone, linha e quadrado (aparecem para os outros jogadores).
   • Ao arrastar um token mostra o caminho e fica vermelho se passar do deslocamento.
   • Sem campanha ativa: funciona local (localStorage). Em campanha: tabelas vtt_tokens/vtt_cenas
     (RLS: mestre mexe em tudo, jogador só nos tokens dos quais é dono) + broadcast em tempo real.
   ===================================================================== */
const VT_KEY='arton_vtt_local',VT_CORES=['#e5484d','#3e8bff','#30a46c','#f5a524','#a855f7','#14b8a6','#ec4899','#94a3b8'];
const vtCena0=()=>({m:1.5,diag:'1',diag2:false,cone:53,lw:1,bg:'',bgn:'',bgc:70,grade:true,gw:1,gc:'#969bc8',ga:35,nome:'Cena',pasta:'',cam:[],camTrav:false,ini:{on:false,l:[],t:null,r:1}});
const VT={open:false,fer:'sel',zoom:1,px:40,py:20,sel:null,tokens:[],mesa:null,ver:null,selCam:null,selCams:[],cdrag:null,claco:null,rsz:null,falta:{},cid:null,gm:true,canal:null,med:null,rem:{},alc:false,
 img:{},drag:null,pan:null,tmr:{},tb:0,tm:0,poll:0,espaco:false,cenaAberta:false};
Object.assign(VT,{rx:{},bgEnv:{},bgXfer:{},bgProg:0,askT:0,loc:{},locTent:{},locFalta:null,vis:{},mf:null,arq:'',ultT:null,sy:0});
/* preferências de interface (só deste navegador): painel, bandeja de fichas e mini-ficha */
/* ---------- cenas (v2): {ativa, pastas, cenas:{id:{…regras, cam:[mapas]}}, bib:[biblioteca de mapas]} num só registro de vtt_cenas ---------- */
Object.defineProperty(VT,'cena',{get(){return vtCenaAtual()}});
function vtBibAdd(M,src,nome,ow){if(!src)return null;let b=M.bib.find(x=>x.src==src);if(!b){b={id:vtUid(),src,nome:String(nome||'Mapa').slice(0,80),ow:ow||0};M.bib.push(b)}return b}
function vtMesaNorm(d){d=d&&typeof d=='object'?JSON.parse(JSON.stringify(d)):{};
 const M=d.cenas&&typeof d.cenas=='object'?d:{ativa:'c0',cenas:{c0:Object.assign({},d,{nome:d.nome||'Cena 1'})}};
 M.pastas=Array.isArray(M.pastas)?M.pastas:[];M.bib=Array.isArray(M.bib)?M.bib:[];M.bpastas=Array.isArray(M.bpastas)?M.bpastas:[];
 for(const k in M.cenas){const c=M.cenas[k]=Object.assign(vtCena0(),M.cenas[k]);if(!Array.isArray(c.cam))c.cam=[];
  if(c.bg){c.cam.unshift({id:'m0',src:c.bg,nome:c.bgn||'Mapa',x:vtN(c.ox,0),y:vtN(c.oy,0),w:0,ow:vtN(c.bgw,0)});vtBibAdd(M,c.bg,c.bgn,c.bgw)}
  ['bg','bgn','bgw','ox','oy'].forEach(x=>delete c[x])}
 if(!Object.keys(M.cenas).length)M.cenas.c0=Object.assign(vtCena0(),{nome:'Cena 1'});
 if(!M.cenas[M.ativa])M.ativa=Object.keys(M.cenas)[0];return M}
const vtVerId=()=>{if(!VT.mesa)VT.mesa=vtMesaNorm({});const M=VT.mesa;return (VT.gm||!VT.cid)&&VT.ver&&M.cenas[VT.ver]?VT.ver:M.ativa};
function vtCenaAtual(){const id=vtVerId();return VT.mesa.cenas[id]}
const vtToks=()=>{const id=vtVerId();return VT.tokens.filter(t=>(t.cena||'c0')==id)};
const vtUsada=k=>!!VT.mesa&&Object.values(VT.mesa.cenas).some(c=>(c.cam||[]).some(L=>L.src==k));
const vtFaltam=()=>[...new Set(VT.cena.cam.map(L=>L.src).filter(k=>VT.falta[k]))];
const vtTrav=L=>!!(L.trav||VT.cena.camTrav);
const vtAlca=(x,y,p)=>{const H=Math.max(.15,9/vtS());return Math.abs(p.x-x)<H&&Math.abs(p.y-y)<H};
function vtVer(k){if(!VT.mesa.cenas[k])return;VT.ver=k;if(!VT.cid){VT.mesa.ativa=k;vtLocalSalva()}VT.sel=null;VT.selCam=null;VT.mf=null;vtLimpaMed();vtPainel();vtDraw()}
const VT_UI_KEY='arton_vtt_ui',VT_UI0={pan:false,panW:240,band:true,bandMin:false,bandPasta:'',fc:{},cen:false,cenMin:false,mapb:false,mapMin:false,mfTab:'res',mfFs:11,mfW:280,mfH:0,mfMin:false,ab:{},fl:true};
VT.ui=Object.assign({},VT_UI0);VT.abIt=new Set();VT.mfH='';VT.bandH='';VT.mfQ='';VT.bd=false;
try{const j=localStorage.getItem(VT_UI_KEY);if(j){Object.assign(VT.ui,JSON.parse(j))}else if(innerWidth<=760){VT.ui.pan=false;VT.ui.band=false}}catch(e){}
if(!VT.ui.ab||typeof VT.ui.ab!='object')VT.ui.ab={};
/* layout único: flutuante. Quem tinha o padrão salvo migra uma vez (painéis laterais começam fechados, como no flutuante) */
if(!VT.ui.fl){VT.ui.cen=VT.ui.mapb=VT.ui.pan=false}VT.ui.fl=true;delete VT.ui.flPrev;
const vtUiSalva=()=>{try{localStorage.setItem(VT_UI_KEY,JSON.stringify(VT.ui))}catch(e){}};
function vtUiAplica(){const U=VT.ui,w=$('vtmf'),p=$('vtpan');if(!w||!p)return;vtLayout();
 U.mfFs=Math.min(22,Math.max(8,+U.mfFs||11));U.mfW=Math.max(200,+U.mfW||280);U.panW=Math.min(480,Math.max(170,+U.panW||240));
 w.style.setProperty('--mf-fs',U.mfFs+'px');w.style.width=Math.min(U.mfW,Math.max(200,innerWidth-20))+'px';w.style.height=U.mfMin||!U.mfH?'':Math.max(140,U.mfH)+'px';w.classList.toggle('min',!!U.mfMin);
 p.classList.toggle('vtmin',!U.pan);p.style.width=innerWidth>760?U.panW+'px':'';
 const ab=$('vtpabre');if(ab)ab.hidden=!!U.pan;const pb=$('vtpb');if(pb)pb.setAttribute('aria-pressed',!!U.pan);
 const bb=$('vtbandb');if(bb)bb.setAttribute('aria-pressed',!!U.band);
 const bd=$('vtband');if(bd){bd.hidden=!U.band;bd.classList.toggle('min',!!U.bandMin)}
 vtDraw()}
const vtS=()=>50*VT.zoom,vtMe=()=>(typeof NV!='undefined'&&NV.user)?NV.user.id:null;
const vtUid=()=>crypto.randomUUID?crypto.randomUUID():'t'+Date.now()+Math.random().toString(36).slice(2);
const vtCid=()=>{try{return typeof chCid=='function'?chCid():null}catch(e){return null}};
const vtN=(v,d)=>{v=+v;return isFinite(v)?v:d};
/* quem enxerga PV/PM do token: mestre, modo local e o dono (jogadores só não veem o que o mestre ocultou) */
const vtVe=t=>VT.gm||!VT.cid||(!!vtMe()&&t.owner==vtMe());
/* nome do token: quem o esconde (mestre ou dono) continua vendo; os outros veem '???' */
const vtNomeVe=t=>!t.hNome||VT.gm||!VT.cid||(!!vtMe()&&t.owner==vtMe());
const vtNm=t=>vtNomeVe(t)?(t.nome||''):'???';
const vtPode=t=>!!t&&(VT.gm||!VT.cid||(!!vtMe()&&t.owner==vtMe()));
/* aplicar DANO/CURA (só PV e PV temp.): além do mestre e do dono, qualquer jogador da mesa pode nos tokens de OUTRO jogador (aliados);
   token sem dono (ameaça / criado pelo mestre) só se o mestre marcar “Jogadores podem aplicar dano/cura” (t.pvLivre). Online, o servidor confere de novo (supabase/vtt-aliados.sql). */
const vtPodePV=t=>!!t&&(vtPode(t)||(!!VT.cid&&!!vtMe()&&(!!t.owner||!!t.pvLivre)));
function vtDist(a,b,rule){const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y),mx=Math.max(dx,dy),mn=Math.min(dx,dy);
 return rule=='euc'?Math.hypot(dx,dy):rule=='alt'?mx+Math.floor(mn/2):mx}
/* custo de MOVER um token: com a regra opcional do mestre, cada quadrado na diagonal custa 2 (reto custa 1) → max + min; sem ela, vale a regra de diagonal da cena */
const vtDistMov=(a,b)=>VT.cena.diag2?vtDist(a,b,'1')+Math.min(Math.abs(a.x-b.x),Math.abs(a.y-b.y)):vtDist(a,b,VT.cena.diag);
const vtFmt=n=>`${+n.toFixed(1)} q = ${+(n*VT.cena.m).toFixed(1)} m`;
/* ---------- token com ARTE COMPLETA (pacote T20 – Tokens ou imagem própria): é desenhado inteiro, sem o fundo, o recorte e a borda do círculo padrão.
   t.imgT = imagem da arte · t.imgTc = recortar em círculo (imagem sem transparência) · t.tpg = colocada pelo mestre.
   Token de jogador só mostra a arte própria se o mestre liberar (mesa.tokPers); se não liberou, vale só a imagem do personagem.
   Token de ameaça (t.am) usa sozinho a arte do pacote (js/data/tokens-ameacas.js), a não ser que tenha foto própria ou imgT:'' (tirada de propósito). ---------- */
const vtTPers=()=>!VT.cid||!!(VT.mesa&&VT.mesa.tokPers);
function vtTArt(t){if(!t)return '';
 if(t.imgT)return(!VT.cid||t.tpg||!t.owner||vtTPers())?t.imgT:'';
 if(t.imgT==null&&t.am&&!t.img&&typeof tkPack=='function')return tkPack(t)||'';
 return ''}
/* se a imagem falhar ao carregar, tira do cache e tenta de novo (até 3 vezes), em vez de deixar o token sem arte até recarregar a página */
function vtImg(u){if(!u)return null;let i=VT.img[u];if(!i){i=new Image();i.referrerPolicy='no-referrer';i.onload=()=>vtDraw();i.onerror=()=>{VT.imgErr=VT.imgErr||{};const n=VT.imgErr[u]=(VT.imgErr[u]||0)+1;delete VT.img[u];if(n<=3)setTimeout(()=>vtDraw(),1000*n)};i.src=u;VT.img[u]=i}return i}

/* ---------- persistência ---------- */
function vtLocalCarrega(){let s=null;try{s=JSON.parse(localStorage.getItem(VT_KEY)||'null')}catch(e){}VT.mesa=vtMesaNorm(s&&(s.mesa||s.cena));VT.tokens=s&&Array.isArray(s.tokens)?s.tokens:[]}
function vtLocalSalva(){try{localStorage.setItem(VT_KEY,JSON.stringify({mesa:VT.mesa,tokens:VT.tokens}))}catch(e){toast('Sem espaço para salvar o mapa local (imagem muito grande?).')}}
const vtDeRow=r=>Object.assign({},r.d||{},{id:r.id,owner:r.owner_id,oculto:!!r.oculto});
const vtParaRow=(t,cid)=>{const d=Object.assign({},t);delete d.id;delete d.owner;delete d.oculto;return{id:t.id,campaign_id:cid||VT.cid,owner_id:t.owner||null,oculto:!!t.oculto,d}};
function vtErro(e){const m=String((e&&e.message)||e);toast(/relation|does not exist|schema cache/i.test(m)?'Rode supabase/vtt.sql no Supabase para ativar o VTT online.':(typeof nvMsg=='function'?nvMsg(e):m))}
function vtSalvaT(t,agora){if(VT.esp)return;if(!VT.cid){vtLocalSalva();return}clearTimeout(VT.tmr[t.id]);const cid=VT.cid;   /* guarda a mesa de origem: dá para trocar de mesa antes do atraso */
 const f=async()=>{try{const {error}=vtPode(t)?await NV.sb.from('vtt_tokens').upsert(vtParaRow(t,cid)):await NV.sb.rpc('vtt_aplica_pv',{p_id:t.id,p_pv:vtN(t.pv,0),p_pvt:vtN(t.pvt,0)});if(error)throw error}catch(e){vtErro(e)}};
 if(agora)f();else VT.tmr[t.id]=setTimeout(f,300)}
function vtSalvaC(){if(VT.esp)return;if(!VT.cid){vtLocalSalva();return}if(!VT.gm)return;clearTimeout(VT.tmr.c);const cid=VT.cid,M=VT.mesa;
 VT.tmr.c=setTimeout(async()=>{try{const {error}=await NV.sb.from('vtt_cenas').upsert({campaign_id:cid,data:M});if(error)throw error}catch(e){vtErro(e)}},400)}
/* poupa egress: o "plano B" NÃO rebaixa mais os tokens (cada um leva a imagem embutida). Só consulta os ids (leve);
   se a lista mudou, ou o tempo real caiu há mais de 5 min, aí sim faz a carga completa. */
async function vtPollLeve(){const c=VT.cid;if(!c)return;
 try{const r=await NV.sb.from('vtt_tokens').select('id').eq('campaign_id',c);if(r.error||VT.cid!=c)return;
  const ids=new Set((r.data||[]).map(x=>x.id)),n=VT.tokens.length;
  VT.tokens=VT.tokens.filter(t=>ids.has(t.id));
  const novo=(r.data||[]).some(x=>!VT.tokens.some(t=>t.id==x.id));
  if(VT.tokens.length!=n){if(!VT.tokens.some(t=>t.id==VT.sel))VT.sel=null;vtPainel(true);vtDraw()}
  if(novo||(!VT.rtOk&&Date.now()-(VT.fullT||0)>300000))await vtCarrega()}catch(e){}}
async function vtCarrega(){const c=VT.cid;VT.fullT=Date.now();if(!c)return;
 try{const [a,b]=await Promise.all([NV.sb.from('vtt_cenas').select('data').eq('campaign_id',c).maybeSingle(),NV.sb.from('vtt_tokens').select('*').eq('campaign_id',c)]);
  if(a.error)throw a.error;if(b.error)throw b.error;if(VT.cid!=c)return;
  VT.mesa=vtMesaNorm(a.data&&a.data.data);VT.tokens=(b.data||[]).map(vtDeRow);
  if(!VT.tokens.some(t=>t.id==VT.sel))VT.sel=null;vtPainel(true);vtDraw()}catch(e){vtErro(e)}}
function vtDesassina(){if(VT.canal&&NV.sb){try{NV.sb.removeChannel(VT.canal)}catch(e){}}VT.canal=null;clearInterval(VT.poll);VT.poll=0}
function vtAssina(){vtDesassina();if(!VT.cid||!NV.sb.channel)return;const c=VT.cid,ch=NV.sb.channel('vtt-'+c),flt='campaign_id=eq.'+c;
 if(!VT.esp){   /* espectador não lê as tabelas: tokens e cena vêm só do vtt_esp_ver */
 ch.on('postgres_changes',{event:'*',schema:'public',table:'vtt_tokens',filter:flt},p=>{
  if(p.eventType=='DELETE'){VT.tokens=VT.tokens.filter(t=>t.id!=p.old.id)}
  else{const t=vtDeRow(p.new);if(VT.drag&&VT.drag.t.id==t.id)return;const i=VT.tokens.findIndex(x=>x.id==t.id),o=i<0?null:VT.tokens[i];if(i<0)VT.tokens.push(t);else VT.tokens[i]=t;
   if(o&&vtPode(t)&&(o.pv!=t.pv||o.pvt!=t.pvt))try{vtPush(t)}catch(e){}}   // dano/cura de um aliado chega também na ficha do dono
  vtPainel(true);vtDraw()});
 ch.on('postgres_changes',{event:'*',schema:'public',table:'vtt_cenas',filter:flt},p=>{if(p.new&&p.new.data&&!VT.gm){const ant=VT.cena.ini&&VT.cena.ini.t,aa=VT.mesa&&VT.mesa.ativa;VT.mesa=vtMesaNorm(p.new.data);if(aa&&aa!=VT.mesa.ativa){VT.sel=null;toast('🗺️ Nova cena: '+(VT.cena.nome||'Cena'))}const n=VT.cena.ini;if(n&&n.on&&n.t&&n.t!=ant){const tk=VT.tokens.find(x=>x.id==n.t);if(tk&&vtMe()&&tk.owner==vtMe())toast('⚔️ É a sua vez: '+tk.nome)}vtPainel(true);vtDraw()}});
 }
 ch.on('broadcast',{event:'med'},p=>{const m=p.payload;if(!m)return;if(m.t=='x')delete VT.rem[m.u];else{VT.rem[m.u]=Object.assign({},m,{ts:Date.now()});setTimeout(vtDraw,15500)}vtDraw()});
 ch.on('broadcast',{event:'mov'},p=>{const m=p.payload,t=VT.tokens.find(x=>x.id==m.id);if(t&&!(VT.drag&&VT.drag.t.id==t.id)){t.x=m.x;t.y=m.y;vtDraw()}});
 ch.on('broadcast',{event:'bgimg'},p=>vtRecebeBg(p.payload));
 ch.on('broadcast',{event:'ptr'},p=>{if(window.vtPgRecv)vtPgRecv('ptr',p.payload)});ch.on('broadcast',{event:'png'},p=>{if(window.vtPgRecv)vtPgRecv('png',p.payload)});
 ch.on('broadcast',{event:'bgask'},p=>{const m=p.payload;if(VT.gm&&m&&vtUsada('local:'+m.id))vtEnviaBg('local:'+m.id)});
 ['hnd','hndc','anm','sig'].forEach(ev=>ch.on('broadcast',{event:ev},p=>{if(window.vxRecv)vxRecv(ev,p.payload)}));   // handout, animações, sinais extras
 ch.on('broadcast',{event:'sta'},p=>{if(window.vtStRecebe)vtStRecebe(p.payload)});   // avisos do jogador (js/vtt-status.js)
 ch.subscribe(st=>{VT.rtOk=st=='SUBSCRIBED';if(VT.rtOk&&window.vtStConectou)vtStConectou()});VT.canal=ch;
 if(!VT.esp)VT.poll=setInterval(()=>{if(!document.hidden&&VT.open&&!VT.drag)vtPollLeve()},30000)}   // plano B (tokens ocultados somem aqui)
function vtEnvia(x,forca){if(!VT.canal)return;const n=Date.now();if(!forca&&n-VT.tb<50)return;VT.tb=n;
 try{VT.canal.send({type:'broadcast',event:'med',payload:x?{t:'x',u:vtMe()}:Object.assign({},VT.med,{u:vtMe(),n:NV.nome})})}catch(e){}}
function vtMov(t,forca){if(!VT.canal)return;const n=Date.now();if(!forca&&n-VT.tm<60)return;VT.tm=n;try{VT.canal.send({type:'broadcast',event:'mov',payload:{id:t.id,x:t.x,y:t.y}})}catch(e){}}

/* ---------- desenho ---------- */
function vtCamDim(L,C){const im=vtImg(vtSrc(L.src));if(!im||!im.complete||!im.naturalWidth)return null;
 const w=L.w>0?L.w:((L.ow&&/^local:/.test(L.src))?L.ow:im.naturalWidth)/(C.bgc||70);return{im,w,h:w*im.naturalHeight/im.naturalWidth}}
function vtCamDraw(g,C,S,X,Y){const marc=vtCamSel();C.cam.forEach(L=>{const d=vtCamDim(L,C);if(!d)return;const x=X(L.x),y=Y(L.y),w=d.w*S,h=d.h*S;
 g.save();if(L.fx){g.translate(2*x+w,0);g.scale(-1,1)}g.drawImage(d.im,x,y,w,h);g.restore();
 if(VT.fer=='mapa'&&marc.includes(L)){const tv=vtTrav(L);g.save();g.strokeStyle=tv?'#ff5d73':'#00d0ff';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(x,y,w,h);
  if(!tv&&marc.length==1){g.setLineDash([]);g.fillStyle='#00d0ff';g.fillRect(x+w-6,y+h-6,12,12);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(x+w-6,y+h-6,12,12)}g.restore()}})}
/* seleção de mapas: VT.selCam = o principal (o último marcado) · VT.selCams = todos os marcados.
   Quem só troca ou zera o VT.selCam continua valendo: a lista se ajusta sozinha. */
function vtCamSel(){const C=VT.cena;if(!VT.selCam){VT.selCams=[];return[]}if(!VT.selCams.includes(VT.selCam))VT.selCams=[VT.selCam];return C.cam.filter(L=>VT.selCams.includes(L.id))}
function vtCamMarca(ids){VT.selCams=ids;if(!ids.includes(VT.selCam))VT.selCam=ids.length?ids[ids.length-1]:null}
/* Shift/Ctrl + clique: marca o mapa ou desmarca, se já estava marcado */
function vtCamAlterna(id){const ids=vtCamSel().map(L=>L.id),tinha=ids.includes(id);vtCamMarca(tinha?ids.filter(x=>x!=id):[...ids,id]);if(!tinha)VT.selCam=id}
const vtCamAt=p=>{const C=VT.cena;for(let i=C.cam.length-1;i>=0;i--){const c=C.cam[i],d=vtCamDim(c,C);if(d&&p.x>=c.x&&p.x<=c.x+d.w&&p.y>=c.y&&p.y<=c.y+d.h)return c}return null};
/* Ctrl+Z dos mapas: guarda só os que vão mudar (lugar, tamanho e posição na pilha) */
function vtCamDesfaz(C,fotos){if(!(window.VX&&VX.desfaz))return;VX.desfaz(()=>{fotos.forEach(f=>{const L=C.cam.find(x=>x.id==f.id);if(L){L.x=f.x;L.y=f.y;L.w=f.w}else C.cam.splice(f.i,0,Object.assign({},f))});vtSalvaC();vtPainel();vtDraw()})}
const vtCamFoto=(C,L)=>Object.assign({},L,{i:C.cam.indexOf(L)});
function vtCamDown(p,pan,e){if(!(VT.gm||!VT.cid))return pan();const C=VT.cena,sel=vtCamSel(),mod=e.shiftKey||e.ctrlKey||e.metaKey,s=sel.length==1&&sel[0],ds=s&&vtCamDim(s,C);
 if(!mod&&ds&&!vtTrav(s)&&vtAlca(s.x+ds.w,s.y+ds.h,p)){VT.cdrag={L:s,rs:true,f:[vtCamFoto(C,s)]};return}
 const L=vtCamAt(p),ja=!!L&&sel.includes(L);
 if(mod&&!ja){VT.claco={a:p,b:p,L,x:e.clientX,y:e.clientY,mv:false};return}   // solto no lugar = marca um · arrastando = laço
 if(!L){vtCamMarca([]);vtPainel();pan();vtDraw();return}
 if(ja)VT.selCam=L.id;else vtCamMarca([L.id]);vtPainel();
 if(!vtTrav(L))VT.cdrag={L,dx:p.x-L.x,dy:p.y-L.y,x:e.clientX,y:e.clientY,mv:false,mod,f:vtCamSel().filter(c=>!vtTrav(c)).map(c=>vtCamFoto(C,c)),g:vtCamSel().filter(c=>!vtTrav(c)).map(c=>({c,x:c.x,y:c.y}))};
 else if(mod){vtCamAlterna(L.id);vtPainel()}else pan();
 vtDraw()}
/* arrasta o mapa segurado; os outros marcados andam a mesma distância */
function vtCamMove(p,e){const c=VT.cdrag,L=c.L,sn=v=>e.shiftKey?Math.round(v*2)/2:Math.round(v*100)/100;
 if(c.rs){L.w=Math.max(.5,sn(p.x-L.x));vtDraw();return}
 if(!c.mv&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<4)return;c.mv=true;
 const o=c.g.find(m=>m.c===L),dx=sn(p.x-c.dx)-o.x,dy=sn(p.y-c.dy)-o.y;c.g.forEach(m=>{m.c.x=+(m.x+dx).toFixed(3);m.c.y=+(m.y+dy).toFixed(3)});vtDraw()}
/* clique sem arrastar: com Shift/Ctrl desmarca; sem eles, deixa marcado só o clicado */
function vtCamSolta(cancelado){const c=VT.cdrag;VT.cdrag=null;
 if(!c.rs&&!c.mv&&!cancelado){if(c.mod)vtCamAlterna(c.L.id);else vtCamMarca([c.L.id])}
 if((c.rs||c.mv)&&!cancelado){vtCamDesfaz(VT.cena,c.f);vtSalvaC()}vtPainel(true);vtDraw()}
/* laço: entra quem tem o centro dentro do retângulo (soma aos já marcados) */
function vtCamLacoFim(cancelado){const k=VT.claco;VT.claco=null;
 if(!cancelado){if(!k.mv){if(k.L)vtCamAlterna(k.L.id)}
  else{const C=VT.cena,x0=Math.min(k.a.x,k.b.x),x1=Math.max(k.a.x,k.b.x),y0=Math.min(k.a.y,k.b.y),y1=Math.max(k.a.y,k.b.y),ids=vtCamSel().map(L=>L.id);
   C.cam.forEach(L=>{const d=vtCamDim(L,C);if(!d||ids.includes(L.id))return;const cx=L.x+d.w/2,cy=L.y+d.h/2;if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1)ids.push(L.id)});vtCamMarca(ids)}}
 vtPainel(true);vtDraw()}
/* luz ambiente da cena: cor multiplicada sobre o mapa e os tokens (nomes, réguas e janelas ficam de fora) */
const VT_AMB={'':['Dia (sem filtro)'],tarde:['🌇 Entardecer','#ffb066'],noite:['🌙 Noite','#4a5ca8'],verm:['🔴 Vermelho','#ff4a3d'],verde:['🧪 Verde (tóxico)','#6fdc6a'],frio:['❄️ Frio','#8fd0ff'],roxo:['🔮 Roxo (mágico)','#b070ff'],cor:['🎨 Cor personalizada']};
function vtAmbiente(g,C,w,h){const c=C.amb=='cor'?C.ambC||'#ff4a3d':(VT_AMB[C.amb]||[])[1];if(!c)return;g.save();g.globalCompositeOperation='multiply';g.globalAlpha=Math.max(.1,Math.min(1,vtN(C.ambF,70)/100));g.fillStyle=c;g.fillRect(0,0,w,h);g.restore()}
/* resolução do mapa: a névoa e a luz (vtt-visao.js) precisam usar a MESMA */
/* ⚡ qualidade do desenho, por aparelho: auto | alta | media | leve. "auto" vira leve em máquina com pouca memória ou poucos núcleos */
function vtQualEscolha(){if(VT.qual===undefined){try{VT.qual=localStorage.getItem('vtt-qualidade')}catch(e){}if(!['alta','media','leve'].includes(VT.qual))VT.qual='auto'}return VT.qual}
function vtQual(){const q=vtQualEscolha();if(q!='auto')return q;return (navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4?'leve':'media'}
function vtQualMuda(q){VT.qual=['alta','media','leve'].includes(q)?q:'auto';try{localStorage.setItem('vtt-qualidade',VT.qual)}catch(e){}}
function vtDpr(){const q=vtQual();return Math.min(window.devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:3,q=='leve'?1:q=='media'?1.5:3)}
function vtDraw(){if(!VT.open)return;const cv=$('vtcv');if(!cv)return;const r=cv.getBoundingClientRect(),d=vtDpr();
 if(cv.width!=Math.round(r.width*d)||cv.height!=Math.round(r.height*d)){cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)}
 const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);
 const S=vtS(),C=VT.cena,X=x=>x*S+VT.px,Y=y=>y*S+VT.py;
 vtCamDraw(g,C,S,X,Y);
 if(window.vxBaixo)try{vxBaixo(g,S,X,Y,r)}catch(e){}   // gancho: terreno, objetos, desenhos, áreas fixas (js/vtt-combate.js e js/vtt-visao.js)
 if(C.grade&&S>=10){g.save();g.strokeStyle=C.gc||'#969bc8';g.globalAlpha=Math.max(.05,Math.min(1,vtN(C.ga,35)/100));g.lineWidth=Math.max(.5,Math.min(8,vtN(C.gw,1)||1));g.beginPath();
  for(let x=((VT.px%S)+S)%S;x<r.width;x+=S){g.moveTo(Math.round(x)+.5,0);g.lineTo(Math.round(x)+.5,r.height)}
  for(let y=((VT.py%S)+S)%S;y<r.height;y+=S){g.moveTo(0,Math.round(y)+.5);g.lineTo(r.width,Math.round(y)+.5)}g.stroke();g.restore()}
 const sel=VT.tokens.find(t=>t.id==VT.sel);
 if(sel&&VT.alc){const cx=X(sel.x+sel.tam/2),cy=Y(sel.y+sel.tam/2);   // alcances: curto 9 m, médio 30 m, longo 90 m (só a borda preta)
  g.save();g.strokeStyle='#000';g.lineWidth=1.5;g.font='700 11px sans-serif';g.textAlign='center';g.textBaseline='bottom';
  [['Curto',9],['Médio',30],['Longo',90]].forEach(([n,m])=>{const R=m/C.m*S;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
   if(cy-R>14&&cy-R<r.height&&cx>0&&cx<r.width){g.fillStyle='#000';g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.strokeText(`${n} ${m} m`,cx,cy-R-2);g.fillText(`${n} ${m} m`,cx,cy-R-2);g.strokeStyle='#000';g.lineWidth=1.5}});g.restore()}
 const NMS=[],FC=new Map();
 /* token ligado a uma ficha usa AO VIVO a imagem da ficha (com o mesmo zoom e enquadramento); a miniatura guardada no token (t.img) é só reserva e é o que os outros jogadores recebem */
 const vfi=t=>{if(!t.char||t.imgF===false)return null;if(!FC.has(t.char)){let f=null;try{f=vtFicha(t)}catch(e){}FC.set(t.char,f&&typeof f.img=='string'&&/^(https?:|data:image)/.test(f.img)?f:null)}return FC.get(t.char)};
 vtToks().forEach(t=>{if(t.oculto&&!VT.gm)return;const s=t.tam*S,x=X(t.x),y=Y(t.y);if(x>r.width||y>r.height||x+s<0||y+s<0)return;
  g.save();g.globalAlpha=t.oculto?.45:1;const alt=typeof vtAltDe=='function'?vtAltDe(t):null,tu=alt?alt.src:vtTArt(t),ti=tu?vtImg(tu):null,TA=ti&&ti.complete&&ti.naturalWidth?ti:null;
  if(TA){g.save();if(t.imgTc||alt){g.beginPath();g.arc(x+s/2,y+s/2,s/2-1,0,7);g.clip()}if(t.fx){g.translate(2*x+s,0);g.scale(-1,1)}g.imageSmoothingQuality='high';
   const Q=vtFitArt(TA,s,x,y,alt);g.drawImage(TA,Q.x,Q.y,Q.w,Q.h);g.restore();
   if(t.imgTc||t.id==VT.sel){g.beginPath();g.arc(x+s/2,y+s/2,t.imgTc?s/2-1:s/2,0,7);g.lineWidth=t.id==VT.sel?4:2;g.strokeStyle=t.id==VT.sel?'#ffd24a':'rgba(0,0,0,.7)';g.stroke()}}   // arte completa: só o anel de seleção (e um fio escuro quando a imagem foi recortada em círculo)
  else{g.beginPath();g.arc(x+s/2,y+s/2,s/2-2,0,7);g.fillStyle=t.cor||'#556';g.fill();
  let ff=vfi(t),im=vtImg(ff?ff.img:t.img);if(ff&&!(im&&im.complete&&im.naturalWidth)&&t.img){im=vtImg(t.img);ff=null}
  if(im&&im.complete&&im.naturalWidth){g.save();g.clip();g.imageSmoothingQuality='high';if(t.fx){g.translate(2*x+s,0);g.scale(-1,1)}const pp=ff?imgP(ff.imgPos):{x:50,y:50},k=Math.max(s/im.naturalWidth,s/im.naturalHeight)*(ff?imgZ(ff):1),dw=im.naturalWidth*k,dh=im.naturalHeight*k;g.drawImage(im,x+(s-dw)*pp.x/100,y+(s-dh)*pp.y/100,dw,dh);g.restore()}
  else{g.fillStyle='#fff';g.font=`700 ${s*.45}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText((vtNm(t)||'?').trim().charAt(0).toUpperCase(),x+s/2,y+s/2)}
  g.beginPath();g.arc(x+s/2,y+s/2,s/2-2,0,7);g.lineWidth=t.id==VT.sel?4:2;g.strokeStyle=t.id==VT.sel?'#ffd24a':'rgba(0,0,0,.7)';g.stroke()}
  if(t.id==VT.sel){g.save();g.globalAlpha=1;const cx=x+s/2,cy=y+s/2;   // SELECIONADO: miolo dourado translúcido + anel preto grosso + anel dourado brilhante (aparece em qualquer fundo)
   g.fillStyle='rgba(255,210,74,.18)';g.beginPath();g.arc(cx,cy,s/2,0,7);g.fill();
   g.strokeStyle='#000';g.lineWidth=8;g.beginPath();g.arc(cx,cy,s/2+2,0,7);g.stroke();
   g.shadowColor='#ffd24a';g.shadowBlur=18;g.strokeStyle='#ffd24a';g.lineWidth=5;g.beginPath();g.arc(cx,cy,s/2+2,0,7);g.stroke();g.restore()}
  if(C.ini&&C.ini.on&&C.ini.t==t.id){g.save();g.globalAlpha=1;const cx=x+s/2,cy=y+s/2;   // VEZ NA INICIATIVA: anel verde grosso com brilho + faixa "▼ VEZ" acima do nome
   g.strokeStyle='#000';g.lineWidth=9;g.beginPath();g.arc(cx,cy,s/2+7,0,7);g.stroke();
   g.shadowColor='#3ddc84';g.shadowBlur=22;g.strokeStyle='#3ddc84';g.lineWidth=5;g.setLineDash([]);g.beginPath();g.arc(cx,cy,s/2+7,0,7);g.stroke();g.shadowBlur=0;
   const fs=S>=30?13:11,tx='▼ VEZ';g.font='800 '+fs+'px sans-serif';const w=g.measureText(tx).width+14,h=fs+7,px=cx-w/2,py=y-20-h;
   g.fillStyle='#3ddc84';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();if(g.roundRect)g.roundRect(px,py,w,h,h/2);else g.rect(px,py,w,h);g.fill();g.stroke();
   g.fillStyle='#04210f';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,cx,py+h/2+.5);g.restore()}
  if(t.pvm>0&&t.pv<=0){g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(x+s/2,y+s/2,s/2-2,0,7);g.fill();g.fillStyle='#fff';g.font=`700 ${s*.5}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('✕',x+s/2,y+s/2)}
  const ve=vtVe(t),nums=ve||!t.hN;const bar=(yy,h,v,m,cor,tv,tcor)=>{if(!(m>0))return;tv=Math.max(0,tv||0);const tot=Math.max(m,v+tv),w=s-4;g.fillStyle='rgba(0,0,0,.65)';g.fillRect(x+2,yy,w,h);const tw=tv>0?w*tv/tot:0;if(tv>0){g.fillStyle=tcor;g.fillRect(x+2,yy,tw,h)}   // camada temporária na mesma barra, à esquerda
   g.fillStyle=cor;g.fillRect(x+2+tw,yy,w*Math.max(0,Math.min(1,v/tot)),h);
   if(S>=36&&nums){g.fillStyle='#fff';g.font='700 '+(h-1)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(v+(tv>0?'+'+tv:'')+'/'+m,x+s/2,yy+h/2+.5)}};
  const bh=S>=36?9:5,pc=t.pvm>0?t.pv/t.pvm:1;
  const mPV=(ve||!t.hPV)&&t.pvm>0,mPM=(ve||!t.hPM)&&t.pmm>0;   // barras DENTRO do quadrado do token, coladas na borda de baixo (PV em cima, PM embaixo)
  let by=y+s-2-((mPV?bh+1:0)+(mPM?bh+1:0))+1;
  if(mPV){bar(by,bh,t.pv,t.pvm,pc>.5?'#30a46c':pc>.25?'#f5a524':'#e5484d',t.pvt,'#22d3ee');by+=bh+1}
  if(mPM){bar(by,bh,t.pm,t.pmm,'#3e8bff',t.pmt,'#f5c542');by+=bh+1}
  if(t.def>0){const dr=Math.max(5,Math.min(10,S*.2)),dx=x+s-dr*.6,dy=y+dr*.8;   // bolinha de Defesa: 10 px com zoom normal/aproximado; ao afastar encolhe junto com a célula (mín. 5 px) em vez de cobrir o token
   g.fillStyle='#1e3a8a';g.strokeStyle='#fff';g.lineWidth=dr>=8?1.5:1;g.beginPath();g.arc(dx,dy,dr,0,7);g.fill();g.stroke();
   if(dr>=7){g.fillStyle='#fff';g.font='700 '+Math.round(dr*1.1)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ve||!t.hDef?t.def:'?',dx,dy+.5)}}
  {const nm=(t.hNome&&vtNomeVe(t)?'🙈 ':'')+vtNm(t);if(nm){const fs=S>=30?12:10;g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.font='700 '+fs+'px sans-serif';g.textAlign='center';NMS.push({nm,x:x+s/2,y:y-4,fs,a:t.oculto?.45:1})}}   // nome sempre acima do token (desenhado numa 2ª passada, por cima de todos os tokens e barras)
  if(t.id==VT.sel&&VT.fer=='sel'&&vtPode(t)){g.globalAlpha=1;g.fillStyle='#ffd24a';g.strokeStyle='#000';g.lineWidth=1;g.fillRect(x+s-5,y+s-5,10,10);g.strokeRect(x+s-5,y+s-5,10,10)}   // alça: redimensionar
  g.restore()});
 vtAmbiente(g,C,r.width,r.height);
 NMS.forEach(o=>{g.save();g.globalAlpha=o.a;g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=3;g.lineJoin='round';g.font='700 '+o.fs+'px sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.strokeText(o.nm,o.x,o.y);g.fillText(o.nm,o.x,o.y);g.restore()});
 if(window.vxAlto)try{vxAlto(g,S,X,Y,r)}catch(e){}   // gancho: condições, auras, alvo, seleção, notas
 const rot=(x,y,txt,cor)=>{g.save();g.font='700 12px sans-serif';const w=g.measureText(txt).width+12;g.fillStyle='rgba(8,8,20,.85)';g.fillRect(x+8,y-26,w,22);g.strokeStyle=cor;g.lineWidth=1;g.strokeRect(x+8,y-26,w,22);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(txt,x+14,y-15);g.restore()};
 const forma=(m,cor,quem)=>{const a={x:X(m.a.x),y:Y(m.a.y)},b={x:X(m.b.x),y:Y(m.b.y)},dx=m.b.x-m.a.x,dy=m.b.y-m.a.y,L=Math.hypot(dx,dy),th=Math.atan2(dy,dx);let tx;
  g.save();g.fillStyle=cor+'44';g.strokeStyle=cor;g.lineWidth=2;
  if(m.t=='regua'){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();tx=vtFmt(vtDist(m.a,m.b,C.diag))}
  else if(m.t=='circ'){g.beginPath();g.arc(a.x,a.y,L*S,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();tx='raio '+vtFmt(L)}
  else if(m.t=='cone'){const h=C.cone*Math.PI/360;g.beginPath();g.moveTo(a.x,a.y);g.arc(a.x,a.y,L*S,th-h,th+h);g.closePath();g.fill();g.stroke();tx='cone '+vtFmt(L)}
  else if(m.t=='linha'){const w=C.lw*S;g.translate(a.x,a.y);g.rotate(th);g.fillRect(0,-w/2,L*S,w);g.strokeRect(0,-w/2,L*S,w);tx='linha '+vtFmt(L)+' × '+C.lw+' q'}
  else{g.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);g.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);tx=`${+Math.abs(dx).toFixed(1)} × ${+Math.abs(dy).toFixed(1)} q (${+(Math.abs(dx)*C.m).toFixed(1)} × ${+(Math.abs(dy)*C.m).toFixed(1)} m)`}
  g.restore();g.fillStyle=cor;g.beginPath();g.arc(a.x,a.y,4,0,7);g.fill();rot(b.x,b.y,(quem?quem+': ':'')+tx,cor);return tx};
 if(VT.claco&&VT.claco.mv){const k=VT.claco,x=X(Math.min(k.a.x,k.b.x)),y=Y(Math.min(k.a.y,k.b.y)),w=Math.abs(k.b.x-k.a.x)*S,h=Math.abs(k.b.y-k.a.y)*S;
  g.save();g.strokeStyle='#00d0ff';g.fillStyle='rgba(0,208,255,.12)';g.setLineDash([4,3]);g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);g.restore()}
 let info='';
 if(VT.med)info=forma(VT.med,'#00d0ff');
 Object.values(VT.rem).forEach(m=>{if(Date.now()-m.ts<15000)forma(m,'#ff2bd6',m.n||'Jogador')});
 if(VT.drag){const t=VT.drag.t,o=VT.drag.o,n=vtDistMov(o,t),a={x:o.x+t.tam/2,y:o.y+t.tam/2},b={x:t.x+t.tam/2,y:t.y+t.tam/2},M=window.VX&&VX.deslModo?VX.deslModo(t):{v:t.desl,r:''},ex=M.v>0&&n*C.m>M.v+1e-6;
  g.save();g.strokeStyle=ex?'#ff5d73':'#3ddc84';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke();g.restore();
  info='Deslocamento '+(M.r?M.r+' ':'')+vtFmt(n)+(M.v>0?` / ${M.v} m`:'')+(C.diag2?' (diagonal ×2)':'')+(ex?' — passou do limite':'');rot(X(b.x),Y(b.y),info,ex?'#ff5d73':'#3ddc84')}
 const i=$('vtinfo');if(i)i.textContent=info}

/* ---------- interação ---------- */
const vtPt=e=>{const r=$('vtcv').getBoundingClientRect(),S=vtS();return{x:(e.clientX-r.left-VT.px)/S,y:(e.clientY-r.top-VT.py)/S}};
/* tokens menores que 1 quadrado ficam no centro do quadrado; os demais encaixam pelo canto */
const vtEnc=(v,tam)=>tam<1?Math.floor(v+tam/2)+(1-tam)/2:Math.round(v);
const vtSn=p=>({x:Math.round(p.x*2)/2,y:Math.round(p.y*2)/2});
const vtHit=p=>{const T=vtToks();for(let i=T.length-1;i>=0;i--){const t=T[i];if(t.oculto&&!VT.gm)continue;if(p.x>=t.x&&p.x<=t.x+t.tam&&p.y>=t.y&&p.y<=t.y+t.tam)return t}return null};
function vtLigaCanvas(cv){
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p=vtPt(e),pan=()=>{VT.pan={x:e.clientX,y:e.clientY,px:VT.px,py:VT.py}};
  if(e.button==1||e.button==2||VT.espaco)return pan();
  if(VT.fer=='mapa')return vtCamDown(p,pan,e);
  if(VT.fer=='sel'){const ts=VT.tokens.find(x=>x.id==VT.sel);if(ts&&vtPode(ts)&&vtAlca(ts.x+ts.tam,ts.y+ts.tam,p)){VT.rsz=ts;VT.rszO=ts.tam;return}const t=vtHit(p);VT.sel=t?t.id:null;vtPainel();
   if(t&&vtPode(t))VT.drag={t,o:{x:t.x,y:t.y},dx:p.x-t.x,dy:p.y-t.y};else if(!t)pan();vtDraw();return}
  const a=vtSn(p);VT.med={t:VT.fer,a,b:a};vtEnvia();vtDraw()});
 cv.addEventListener('pointermove',e=>{
  if(VT.pan){VT.px=VT.pan.px+e.clientX-VT.pan.x;VT.py=VT.pan.py+e.clientY-VT.pan.y;vtDraw();return}
  const p=vtPt(e);
  if(VT.rsz){const t=VT.rsz;t.tam=Math.max(.5,Math.min(10,Math.round(Math.max(p.x-t.x,p.y-t.y)*2)/2));vtDraw();return}
  if(VT.claco){const k=VT.claco;k.b=p;if(Math.hypot(e.clientX-k.x,e.clientY-k.y)>=4)k.mv=true;vtDraw();return}
  if(VT.cdrag){vtCamMove(p,e);return}
  if(VT.drag){const d=VT.drag;d.t.x=vtEnc(p.x-d.dx,d.t.tam);d.t.y=vtEnc(p.y-d.dy,d.t.tam);vtMov(d.t);vtDraw();return}
  if(VT.med&&e.buttons){VT.med.b=vtSn(p);vtEnvia();vtDraw()}});
 const fim=e=>{const canc=e.type=='pointercancel';if(VT.claco)vtCamLacoFim(canc);if(VT.rsz){const t=VT.rsz;VT.rsz=null;t.x=vtEnc(t.x,t.tam);t.y=vtEnc(t.y,t.tam);vtMov(t,true);vtSalvaT(t,true);vtPainel(true);vtDraw()}if(VT.cdrag)vtCamSolta(canc);
  if(VT.drag){const t=VT.drag.t,m=t.x!=VT.drag.o.x||t.y!=VT.drag.o.y;VT.drag=null;if(m){vtMov(t,true);vtSalvaT(t,true)}vtPainel();vtDraw()}
  if(VT.med){vtEnvia(false,true)}VT.pan=null};
 cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',fim);
 cv.addEventListener('dblclick',e=>{const t=vtHit(vtPt(e));if(t&&vtFicha(t))vtDuploToken(t)});
 cv.addEventListener('dragover',e=>{if(VT.gm||!VT.cid||e.dataTransfer.types.includes('application/x-emg')){e.preventDefault();cv.classList.add('vtdrop')}});cv.addEventListener('dragleave',()=>cv.classList.remove('vtdrop'));
 cv.addEventListener('drop',e=>{cv.classList.remove('vtdrop');const g=e.dataTransfer.getData('text/plain')||'';
  if(g.startsWith('emg:')){e.preventDefault();const t=vtHit(vtPt(e));if(t)EMG.escolher([t],g.slice(4));else toast('Solte o efeito em cima de um token.');return}
  if(!(VT.gm||!VT.cid))return;e.preventDefault();
  if([...(e.dataTransfer.items||[])].some(i=>{const x=i.webkitGetAsEntry&&i.webkitGetAsEntry();return x&&x.isDirectory})){vtLeSolto(e.dataTransfer).then(it=>vtImportaMapas(it,''));return}
  const s=e.dataTransfer.getData('text/plain')||'',fls=[...(e.dataTransfer.files||[])].filter(x=>/^image\//.test(x.type));
  if(s.startsWith('vtbib:')){const b=VT.mesa.bib.find(x=>x.id==s.slice(6));if(b)vtCamAdd(b,vtPt(e))}else if(fls.length>1)vtArqVarios(fls);else if(fls.length){VT.arq='bg';vtArq(fls[0])}});
 cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,S0=vtS(),wx=(mx-VT.px)/S0,wy=(my-VT.py)/S0;
  VT.zoom=Math.min(4,Math.max(.2,VT.zoom*(e.deltaY<0?1.12:1/1.12)));const S1=vtS();VT.px=mx-wx*S1;VT.py=my-wy*S1;vtDraw()},{passive:false})}
function vtFerr(f){if(f=='mapa'&&!(VT.gm||!VT.cid))return;VT.fer=f;document.querySelectorAll('#vtt [data-vtf]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vtf==f));if(f=='sel'&&VT.med){VT.med=null;vtEnvia(true)}vtDraw()}
function vtLimpaMed(){if(VT.med){VT.med=null;vtEnvia(true);vtDraw()}}

/* ---------- tokens ---------- */
/* duplicar: cópia SEM ficha vinculada (não mexe em PV/PM da ficha); fica fora da iniciativa */
function vtDup(o){if(!vtPode(o))return;let nome=String(o.nome||'Token').replace(/\s*\(\d+\)$/,''),n=2;while(VT.tokens.some(x=>x.nome==nome+' ('+n+')'))n++;
 let x=o.x+o.tam,y=o.y,k=0;while(k++<30&&vtToks().some(q=>q.x==x&&q.y==y))x+=1;
 const c=Object.assign({},JSON.parse(JSON.stringify(o)),{id:vtUid(),nome:nome+' ('+n+')',char:'',x,y,ini:null,owner:VT.cid?(VT.gm?null:vtMe()):null});
 VT.tokens.push(c);VT.sel=c.id;vtSalvaT(c,true);vtPainel();vtDraw();toast('⧉ Token duplicado (sem ficha): '+c.nome)}
function vtNovo(extra){const r=$('vtcv').getBoundingClientRect(),S=vtS();
 const t=Object.assign({id:vtUid(),cena:vtVerId(),nome:'Token',cor:VT_CORES[VT.tokens.length%VT_CORES.length],img:'',tam:1,x:Math.floor((r.width/2-VT.px)/S),y:Math.floor((r.height/2-VT.py)/S),pv:0,pvm:0,pvt:0,pm:0,pmm:0,pmt:0,def:0,desl:9,char:'',oculto:false,owner:VT.cid?(VT.gm?null:vtMe()):null},extra||{});
 t.x=vtEnc(t.x,t.tam);t.y=vtEnc(t.y,t.tam);
 VT.tokens.push(t);VT.sel=t.id;vtSalvaT(t,true);vtPainel();vtDraw();return t}
/* pasta (caminho) onde a ficha está — mesma organização da lateral de fichas / da aba Campanhas */
function vtPastaDe(f){try{
 if(ehNuvem(f)){const r=(NV.lista||[]).find(x=>x.id==f.id),id=r&&cpPastaDe(r);return id?cpCaminho(id):''}
 return f.pasta&&pastaPor(f.pasta)?caminhoPasta(f.pasta):''}catch(e){return ''}}
function vtGrupos(L){const m=new Map();L.forEach(f=>{const k=vtPastaDe(f);if(!m.has(k))m.set(k,[]);m.get(k).push(f)});
 return [...m.entries()].sort((a,b)=>!a[0]?-1:!b[0]?1:a[0].localeCompare(b[0],'pt'))}
const vtOpts=(L,sel)=>vtGrupos(L).map(([p,a])=>{const o=a.map(x=>`<option value="${x.id}"${sel==x.id?' selected':''}>${VT.cid&&vtFichaLocal(x)?'💾 ':''}${esc(x.nome||'Sem nome')}</option>`).join('');return p?`<optgroup label="📁 ${esc(p)}">${o}</optgroup>`:o}).join('');
/* fora de campanha: fichas locais. Em campanha: as fichas DA campanha + as suas fichas locais (ficam só neste navegador;
   os outros jogadores veem apenas o token, nunca a ficha). */
const vtFichaLocal=f=>!!f&&!ehNuvem(f);
const vtFichas=()=>(typeof FX!='undefined'?FX.fichas:[]).filter(f=>VT.cid?(ehNuvem(f)?NVMETA[f.id].camp==VT.cid:true):!ehNuvem(f));
function vtDaFicha(f,t){let d=null;try{d=derive(f)}catch(e){}t=t||{};
 Object.assign(t,{nome:f.nome||'?',pv:vtN(f.pv&&f.pv.v,0),pvt:vtN(f.pv&&f.pv.t,0),pvm:d?d.pvMax:vtN(f.pv&&f.pv.max,0),pm:vtN(f.pm&&f.pm.v,0),pmt:vtN(f.pm&&f.pm.t,0),pmm:d?d.pmMax:vtN(f.pm&&f.pm.max,0),def:d?d.def:10,desl:vtDesl(f,d),char:f.id});
 return t}
function vtAddFicha(id,pos){const f=vtFichas().find(x=>x.id==id);if(!f)return;const m=VT.cid&&NVMETA[f.id];
 const t=vtNovo(Object.assign(vtDaFicha(f,{owner:VT.cid?(VT.gm?(m&&m.owner)||null:vtMe()):null,cor:VT_CORES[VT.tokens.length%VT_CORES.length]}),pos||{}));vtPuxaImg(f,t)}
/* soltar uma ficha da bandeja no mapa (p = ponto do mapa; sem p = clique → centro da tela) */
function vtSolta(id,p){const f=vtFichas().find(x=>x.id==id);if(!f)return;
 if(!VT.gm&&VT.cid&&!vtFichaEd(f)){toast('Você só pode colocar no mapa as fichas que pode editar.');return}
 const ex=vtToks().find(t=>t.char==id&&(!t.oculto||VT.gm||!VT.cid));
 if(ex){VT.sel=ex.id;
  if(p&&vtPode(ex)){ex.x=vtEnc(p.x-ex.tam/2,ex.tam);ex.y=vtEnc(p.y-ex.tam/2,ex.tam);vtMov(ex,true);vtSalvaT(ex,true)}
  else toast(vtPode(ex)?'Esta ficha já está no mapa — arraste-a até o ponto desejado.':'Esta ficha já está no mapa.');
  vtPainel();vtDraw();return}
 vtAddFicha(id,p?{x:Math.round(p.x-.5),y:Math.round(p.y-.5)}:null);toast('📜 '+(f.nome||'Ficha')+' entrou no mapa')}

/* ---------- pastas na bandeja: locais (💾) e da campanha (🏰) ----------
   Chave de grupo: 'L:'+idPastaLocal  ·  'C:'+idPastaDaCampanha  ·  'L:' / 'C:' = “sem pasta”.
   Pastas locais: FX.pastas (js/fichas/pastas.js). Pastas da campanha: CPD (js/camp-pastas.js; organização só sua, neste navegador). */
const vtNvOk=()=>!!(VT.cid&&typeof NV!='undefined'&&NV.camp&&NV.camp.id==VT.cid&&typeof cpC=='function');
function vtChave(f){try{
 if(ehNuvem(f)){const r=(NV.lista||[]).find(x=>x.id==f.id),pid=r&&vtNvOk()?cpPastaDe(r):'';return 'C:'+(pid||'')}
 return 'L:'+(f.pasta&&pastaPor(f.pasta)?f.pasta:'')}catch(e){return ehNuvem(f)?'C:':'L:'}}
const vtDest=k=>{const r=k[0],pid=k.slice(2),p=r=='C'&&pid&&vtNvOk()?cpPasta(pid):null;return{r,pid,s:p?p.s:'meus'}};
/* todos os destinos possíveis, na ordem em que aparecem (locais primeiro, depois da campanha) */
function vtDestinos(){const out=[],cp=VT.cid,N=c=>c?c.split(' › ').length:0;
 const tag=cp?'💾 ':'';
 if(!cp){out.push({k:'L:',r:'L',c:'',nome:'Sem pasta',n:0,tag});
 FX.pastas.map(p=>({id:p.id,c:caminhoPasta(p.id)})).sort((a,b)=>a.c.localeCompare(b.c,'pt'))
  .forEach(x=>out.push({k:'L:'+x.id,r:'L',c:x.c,nome:x.c.split(' › ').pop(),n:N(x.c),tag}))}
 if(cp){out.push({k:'C:',r:'C',s:'meus',c:'',nome:'Sem pasta',n:0,tag:'🏰 '});
  if(vtNvOk()){const ord=['meus','pcs','npc'];
   cpC().p.map(p=>({p,c:cpCaminho(p.id)})).sort((a,b)=>ord.indexOf(a.p.s)-ord.indexOf(b.p.s)||a.c.localeCompare(b.c,'pt'))
    .forEach(x=>out.push({k:'C:'+x.p.id,r:'C',s:x.p.s,c:x.c,nome:x.c.split(' › ').pop(),n:N(x.c),tag:'🏰 '+(x.p.s!='meus'?'['+CP_SEC[x.p.s]+'] ':'')}))}}
 return out}
/* o que dá para fazer com a ficha f soltando-a no destino k: mv = mover · cp = duplicar */
function vtOps(f,k){const D=vtDest(k),cl=ehNuvem(f),o={mv:false,cp:false};
 if(D.r=='L'){if(!cl&&vtChave(f)!=k)o.mv=true;o.cp=true;return o}
 if(!vtNvOk())return o;
 const gm=nvEhMestre(),pode=D.s=='meus'||(D.s=='npc'&&gm);
 if(cl){const r=(NV.lista||[]).find(x=>x.id==f.id);if(r&&vtChave(f)!=k&&(!D.pid||cpSecDe(r)==D.s))o.mv=true}
 o.cp=pode;return o}
async function vtBandPor(id,k,copiar){
 const f=FX.fichas.find(x=>x.id==id);if(!f)return;const D=vtDest(k),o=vtOps(f,k),dst=vtDestinos().find(d=>d.k==k),nome=dst?(dst.c||'Sem pasta'):'pasta';
 let cp=!!copiar;
 if(!cp){if(vtChave(f)==k){toast('A ficha já está nessa pasta (segure Ctrl/Alt ao soltar, ou use ⇄, para duplicar).');return}
  if(!o.mv){if(o.cp)cp=true;else{toast('Essa ficha não pode ir para essa pasta.');return}}}
 if(cp&&!o.cp){toast(D.r=='C'&&D.s=='pcs'?'Não dá para duplicar para uma pasta de “Personagens dos jogadores”. Use uma pasta sua ou de NPCs.':'Não dá para duplicar para essa pasta.');return}
 try{
  if(!cp){
   if(D.r=='L')moverItem('f:'+id,{pasta:D.pid});else cpMover('f:'+id,{pasta:D.pid});
   toast(`📁 ${f.nome||'Ficha'} → ${nome}`)}
  else{
   const nm=(f.nome||'Ficha')+' (cópia)';
   if(D.r=='L'){const c=ehNuvem(f)?fill(nvDados(f),blank()):JSON.parse(JSON.stringify(f));delete c.vinc;c.id=uid();c.nome=nm;c.pasta=D.pid;
    FX.fichas.push(c);save();if(typeof fbarRender=='function')fbarRender();
    if(D.pid){const q=pastaPor(D.pid);if(q){q.o=true;save()}}
    toast(`⧉ Cópia criada em ${nome}`+(ehNuvem(f)?' (ficha local)':''))}
   else{const c=ehNuvem(f)?nvDados(f):JSON.parse(JSON.stringify(f));delete c.vinc;c.nome=nm;c.pasta='';
    const novo=await nvCriar(c,D.s=='npc'?'npc':'pc',NV.user.id);
    if(D.pid)cpMover('f:'+novo,{pasta:D.pid});
    toast(`⧉ Cópia criada na campanha — ${nome}`+(ehNuvem(f)?'':' (a ficha local continua com você)'))}}
 }catch(e){toast(typeof nvMsg=='function'?nvMsg(e):String(e&&e.message||e))}
 VT.bandH='';vtBand();if(typeof vtPainel=='function')vtPainel(true)}

/* ---------- bandeja de fichas (arraste para o mapa ou para uma pasta) ---------- */
function vtBand(){const b=$('vtband');if(!b||VT.bd)return;const U=VT.ui;if(!U.band){b.hidden=true;return}b.hidden=false;
 const L=vtFichas().filter(f=>!VT.cid||(ehNuvem(f)&&(VT.gm||vtFichaEd(f)))),dests=vtDestinos(),porK=new Map(dests.map(d=>[d.k,[]]));
 L.forEach(f=>{let k=vtChave(f);if(!porK.has(k)){k=ehNuvem(f)?'C:':'L:';if(!porK.has(k))porK.set(k,[])}porK.get(k).push(f)});
 let grupos=[...porK.keys()].map(k=>{const d=dests.find(x=>x.k==k)||{k,c:'',nome:'Sem pasta',tag:k[0]=='C'?'🏰 ':''};return Object.assign({},d,{fichas:porK.get(k)})});
 if(U.bandPasta&&!grupos.some(g=>g.k==U.bandPasta))U.bandPasta='';
 const so=U.bandPasta;if(so)grupos=grupos.filter(g=>g.k==so);
 const pd=L.length<=30,no=new Set(VT.tokens.map(t=>t.char).filter(Boolean)),rotulo=g=>g.tag+(g.c||'Sem pasta');
 const card=f=>{let sub=(f.classes||[]).filter(c=>c.n).map(c=>c.n).join('/')||'—',nv=(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0);sub+=' · nv '+nv;
  if(pd){const v=vtLe(f);if(v.pvm>0)sub+=` · PV ${v.pv}/${v.pvm}`}
  const im=typeof f.img=='string'&&/^(https?:|data:image)/.test(f.img)&&f.img.length<400000?f.img.replace(/'/g,'%27').replace(/"/g,'%22'):'',pos=f.imgPos||{x:50,y:50};
  return `<div class="vtbc${no.has(f.id)?' no':''}" data-id="${f.id}" data-nm="${esc(norm([f.nome,sub].join(' ')))}" title="Arraste até o mapa para colocar a ficha (ou clique duas vezes). Arraste até uma pasta para mover — com Ctrl/Alt, duplica."><span class="vtbav"${im?` style="background-image:url('${im}');background-position:${+pos.x||50}% ${+pos.y||50}%"`:''}>${im?'':esc((f.nome||'?').trim().charAt(0).toUpperCase())}</span><span class="vtbn"><b>${VT.cid&&vtFichaLocal(f)?'<span class="vtloc" title="Ficha local: fica só neste navegador (os outros jogadores veem apenas o token)">💾</span> ':''}${esc(f.nome||'Sem nome')}</b><small>${esc(sub)}</small></span>${no.has(f.id)?'<i title="Já tem token no mapa">no mapa</i>':''}<button class="vtbmv" data-vtb="band-mv" data-k="${f.id}" title="Mover ou duplicar para uma pasta" aria-label="Mover ou duplicar ${esc(f.nome||'ficha')} para uma pasta">⇄</button></div>`};
 const mostra=grupos.length>1;
 const h=`<div class="vtbh"><b>📜 Fichas — arraste para o mapa ou para uma pasta</b><select data-vtbp aria-label="Filtrar por pasta"><option value="">📁 Todas as pastas</option>${dests.filter(d=>porK.has(d.k)).map(d=>`<option value="${esc(d.k)}"${so==d.k?' selected':''}>${esc(rotulo(d))}</option>`).join('')}</select>
  <button data-vtb="band-pasta" title="Criar uma pasta (local ou da campanha)">📁＋ Pasta</button>
  <input type="search" data-vtbq placeholder="Buscar ficha…" value="${esc(VT.bq||'')}" aria-label="Buscar ficha"><span class="grow"></span><button data-vtb="band-min" title="${U.bandMin?'Mostrar':'Recolher'} a lista">${U.bandMin?'▾':'▴'}</button></div>
  <div class="vtbl">${grupos.map(g=>`<div class="vtbg${g.fichas.length?'':' vz'}${(U.fcb||{})[g.k]&&(mostra||g.c)?' fechada':''}" data-pk="${esc(g.k)}">${mostra||g.c?`<button type="button" class="vtbgn vtbfold" data-vtb="band-fold" data-id="${esc(g.k)}" aria-expanded="${!(U.fcb||{})[g.k]}" title="Abrir ou minimizar a pasta">${(U.fcb||{})[g.k]?'▸':'▾'} ${esc(rotulo(g))} <small>${g.fichas.length}</small></button>`:''}${g.fichas.map(card).join('')||'<span class="vtbgv mut">vazia</span>'}</div>`).join('')||'<span class="mut vtbvz">Nenhuma ficha disponível'+(VT.cid?' (crie uma na aba 🏰 Campanhas ou na aba 📜 Fichas).':' — crie uma na aba Fichas.')+'</span>'}</div>`;
 if(h===VT.bandH)return;VT.bandH=h;const sc=b.querySelector('.vtbl'),x=sc?sc.scrollLeft:0;b.innerHTML=h;const n=b.querySelector('.vtbl');if(n)n.scrollLeft=x;if(VT.bq)vtBandFiltra()}
function vtBandFiltra(){const q=norm(String(VT.bq||'').trim());document.querySelectorAll('#vtband .vtbc').forEach(c=>c.hidden=!!q&&!c.dataset.nm.includes(q));
 document.querySelectorAll('#vtband .vtbg').forEach(g=>g.hidden=!!q&&![...g.querySelectorAll('.vtbc')].some(c=>!c.hidden))}
/* arrastar uma ficha da bandeja (mouse e dedo): soltar no mapa = token · soltar sobre uma pasta da bandeja = mover (Ctrl/Alt = duplicar) */
function vtBandArrasta(e,card){if(e.button>0)return;const id=card.dataset.id,x0=e.clientX,y0=e.clientY,cv=$('vtcv');let g=null,mov=false;
 const sobre=ev=>{const r=cv.getBoundingClientRect();return ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom};
 const pasta=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY);return el&&el.closest?el.closest('#vtband .vtbg[data-pk]'):null};
 const cop=ev=>ev.ctrlKey||ev.altKey||ev.metaKey;
 const marca=ev=>{document.querySelectorAll('#vtband .vtalvo').forEach(x=>x.classList.remove('vtalvo'));const p=sobre(ev)?null:pasta(ev);if(p)p.classList.add('vtalvo');if(g)g.classList.toggle('vtcopia',!!p&&cop(ev))};
 const mv=ev=>{if(!mov&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>7){mov=true;VT.bd=true;g=card.cloneNode(true);g.className='vtghost';card.classList.add('drag');document.body.appendChild(g)}
  if(mov){g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';cv.classList.toggle('vtdrop',sobre(ev));marca(ev)}};
 const fim=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);
  const alvo=mov&&ev.type!='pointercancel'&&!sobre(ev)?pasta(ev):null,copia=cop(ev);
  document.querySelectorAll('#vtband .vtalvo').forEach(x=>x.classList.remove('vtalvo'));
  if(g)g.remove();card.classList.remove('drag');cv.classList.remove('vtdrop');VT.bd=false;
  if(ev.type=='pointercancel')return;
  if(mov){if(sobre(ev))vtSolta(id,vtPt(ev));else if(alvo){vtBandPor(id,alvo.dataset.pk,copia);return}vtBand()}
  else{const ag=Date.now(),u=VT.bandClq;   /* clique simples não faz nada: o token só entra no mapa com clique duplo (ou arrastando) */
   if(u&&u.id==id&&ag-u.t<450){VT.bandClq=null;vtSolta(id,null)}else VT.bandClq={id,t:ag}}};
 addEventListener('pointermove',mv);addEventListener('pointerup',fim);addEventListener('pointercancel',fim)}

/* ---------- diálogos: nova pasta · mover/duplicar ficha ---------- */
function vtPaiOpts(r,s){const L=r=='C'?(vtNvOk()?cpC().p.filter(p=>p.s==s).map(p=>({id:p.id,c:cpCaminho(p.id)})):[]):FX.pastas.map(p=>({id:p.id,c:caminhoPasta(p.id)}));
 return '<option value="">— raiz (sem pasta-mãe) —</option>'+L.sort((a,b)=>a.c.localeCompare(b.c,'pt')).map(x=>`<option value="${x.id}">📁 ${esc(x.c)}</option>`).join('')}
function vtPastaDlg(){if(VT.cid&&!vtNvOk()){toast('As pastas desta campanha ainda estão carregando. Tente de novo em instantes.');return}
 const camp=!!VT.cid;
 modal(`<div class="topo"><h2>📁 Nova pasta</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <label class="fld">Nome da pasta<input id="vtp-n" maxlength="60" value="Nova pasta" autocomplete="off"></label>
 <label class="fld">Dentro de<select id="vtp-p">${vtPaiOpts(camp?'C':'L',camp?'meus':'')}</select></label>
 <p class="mut" style="font-size:12px;margin:6px 0 0">${camp?'Pastas da campanha são só a sua organização (ficam salvas na sua conta; os outros participantes não veem nem são afetados). ':''}Depois é só arrastar as fichas da bandeja para dentro da pasta (Ctrl/Alt ao soltar = duplicar) ou usar o botão ⇄ do cartão.</p>
 <div class="acoes"><button class="pri" data-vtp="pasta-ok">Criar pasta</button><button data-fechar>Cancelar</button></div>`);
 const i=$('vtp-n');if(i){i.focus();i.select()}}
function vtPastaOk(){const n=($('vtp-n').value||'').trim()||'Nova pasta',r=VT.cid?'C':'L',s=r=='C'?'meus':'',pai=$('vtp-p').value;
 if(r=='C'){if(!vtNvOk())return;const c=cpC();c.p.push({id:uid(),n,p:pai||'',o:true,s});if(pai){const q=cpPasta(pai);if(q)q.o=true}cpSalvar();if(typeof cpRedesenha=='function')cpRedesenha()}
 else{FX.pastas.push({id:uid(),n,p:pai||'',o:true});if(pai){const q=pastaPor(pai);if(q)q.o=true}save();if(typeof fbarRender=='function')fbarRender()}
 $('modal').close();VT.bandH='';vtBand();toast('📁 Pasta criada: '+n)}
function vtMvDlg(id){const f=FX.fichas.find(x=>x.id==id);if(!f)return;const ds=vtDestinos(),atual=vtChave(f);let ult='';
 const linhas=ds.map(d=>{const o=vtOps(f,d.k),ja=d.k==atual,bm=o.mv&&!ja?`<button data-vtp="mv" data-id="${id}" data-k="${esc(d.k)}" data-op="mv">⇄ Mover</button>`:'',bc=o.cp?`<button data-vtp="mv" data-id="${id}" data-k="${esc(d.k)}" data-op="cp">⧉ Duplicar</button>`:'';
  if(!bm&&!bc)return '';
  const cab=VT.cid&&d.r!=ult?`<div class="vtpsec">${d.r=='L'?'💾 Pastas locais':'🏰 Pastas da campanha'}</div>`:'';ult=d.r;
  return cab+`<div class="vtpr${ja?' atual':''}" style="padding-left:${d.n*14}px"><span class="vtpn">${d.n?'📁':'🗂️'} ${esc(d.nome)}${d.s&&d.s!='meus'?` <small class="mut">${esc(CP_SEC[d.s])}</small>`:''}${ja?' <small class="mut">· está aqui</small>':''}</span><span class="grow"></span>${bm}${bc}</div>`}).join('');
 modal(`<div class="topo"><h2>⇄ ${esc(f.nome||'Ficha')}</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <p class="mut" style="font-size:12px;margin:0 0 8px">Escolha a pasta. <b>Duplicar</b> cria uma cópia na pasta e mantém a original${VT.cid?' — entre fichas locais e da campanha, só dá para duplicar (a original fica onde está)':''}.</p>
 <div class="vtplist">${linhas||'<p class="mut">Nenhuma pasta disponível. Crie uma em “📁＋ Pasta”.</p>'}</div>
 <div class="acoes"><button data-vtp="nova">📁＋ Nova pasta</button><button data-fechar>Fechar</button></div>`)}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('#modal [data-vtp]');if(!el)return;const a=el.dataset.vtp;
 if(a=='pasta-ok')vtPastaOk();
 else if(a=='nova')vtPastaDlg();
 else if(a=='mv'){$('modal').close();vtBandPor(el.dataset.id,el.dataset.k,el.dataset.op=='cp')}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||el.dataset.vtp!='r'||!el.closest('#modal'))return;
 const r=$('vtp-r').value;$('vtp-sw').hidden=r!='C';$('vtp-p').innerHTML=vtPaiOpts(r,r=='C'?$('vtp-s').value:'')});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='vtp-n'){e.preventDefault();vtPastaOk()}});

/* layout flutuante (único): os botões da barra do topo são MOVIDOS para barras flutuantes (topo, esquerda, direita, canto).
   Eventos são delegados em #vtt, então nada mais muda. */
function vtLayout(){const d=$('vtt'),bar=d&&d.querySelector('.vtbar');if(!d||!bar)return;
 if(VT.flOn){d.classList.add('vtfl');return}
 VT.flOn=true;
 const q=s=>bar.querySelector(s),mk=(id,els)=>{const e=document.createElement('div');e.id=id;e.className='vtflp';els.filter(Boolean).forEach(x=>e.appendChild(x));d.appendChild(e)};
 mk('vtfl-tl',[q('.vtlogo'),q('#vtctx'),q('[data-vtb="fechar"]')]);
 mk('vtfl-top',[q('[data-vtb="novo"]'),q('#vtfic'),q('#vtinib'),q('#vtalc'),q('[data-vtb="jukebox"]')]);
 mk('vtfl-left',[q('#vtcenb'),q('#vtmapbb'),q('#vtbandb'),q('[data-vtb="scriptorium"]'),q('#vtpb')]);
 mk('vtfl-right',[q('.vtferr'),q('.vtzoom')]);
 mk('vtfl-br',[q('#vtinfo')]);
 d.classList.add('vtfl');vtDraw()}

/* arrastar com o DEDO (ou caneta) mapas da biblioteca, cenas e pastas: segure ~0,3 s e arraste (o arrastar nativo do HTML5 só funciona com mouse).
   Solta sobre o mapa (mapa da biblioteca → cena aberta), sobre o nome de uma cena ou sobre uma pasta — mesma lógica do mouse. */
function vtToqueArrasta(e,el){const D=VT.dnd;if(!D)return;const tipo=el.dataset.bib?'bib':el.dataset.cn?'cn':el.dataset.pf?'pf':'';if(!tipo)return;
 const x0=e.clientX,y0=e.clientY,cv=$('vtcv'),drg=el.getAttribute('draggable');let on=false,g=null,tm=null;
 el.setAttribute('draggable','false');
 const nome=(tipo=='bib'?'🖼️ ':tipo=='cn'?'🗺️ ':'📁 ')+((el.querySelector(tipo=='cn'?'b':tipo=='bib'?'small':'.vtpt')||el).textContent||'').replace(/\s+/g,' ').trim().slice(0,30);
 const sobreCv=ev=>{const r=cv.getBoundingClientRect();return tipo=='bib'&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom};
 const alvo=ev=>D.zonaEl(document.elementFromPoint(ev.clientX,ev.clientY));
 const noTm=ev=>{if(on)ev.preventDefault()},noCtx=ev=>ev.preventDefault();
 const lim=()=>{clearTimeout(tm);removeEventListener('pointermove',mv);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);removeEventListener('touchmove',noTm);removeEventListener('contextmenu',noCtx,true);
  if(g)g.remove();cv.classList.remove('vtdrop');D.limpa();el.classList.remove('drag');if(drg===null)el.removeAttribute('draggable');else el.setAttribute('draggable',drg)};
 const ini=()=>{on=true;g=document.createElement('div');g.className='vtghost vtghostt';g.textContent=nome;document.body.appendChild(g);g.style.left=x0+'px';g.style.top=y0+'px';el.classList.add('drag');
  if(tipo=='bib')VT.bibDrag=el.dataset.bib;else if(tipo=='cn')VT.cnDrag=el.dataset.cn;else VT.pfDrag={id:el.dataset.pf,cn:!!el.closest('#vtcen')};
  try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}};
 const mv=ev=>{if(ev.pointerId!=e.pointerId)return;if(!on){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>10)lim();return}
  g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';cv.classList.toggle('vtdrop',sobreCv(ev));
  const z=sobreCv(ev)?null:alvo(ev);D.limpa();if(z)z.classList.add('vtdropz')};
 const fim=ev=>{if(ev.pointerId!=e.pointerId)return;const fez=on,canc=ev.type=='pointercancel',z=fez&&!canc&&!sobreCv(ev)?alvo(ev):null,noMapa=fez&&!canc&&sobreCv(ev),b=tipo=='bib'&&VT.mesa.bib.find(x=>x.id==el.dataset.bib);
  lim();
  if(fez){const k=h=>{if(el.contains(h.target)||h.target.contains(el)){h.stopPropagation();h.preventDefault();removeEventListener('click',k,true)}};addEventListener('click',k,true);setTimeout(()=>removeEventListener('click',k,true),400);
   if(noMapa&&b)vtCamAdd(b,vtPt(ev));else if(z)D.solta(z);VT.cnDrag=VT.bibDrag=VT.pfDrag=null;vtPainel()}};
 addEventListener('pointermove',mv);addEventListener('pointerup',fim);addEventListener('pointercancel',fim);addEventListener('touchmove',noTm,{passive:false});addEventListener('contextmenu',noCtx,true);
 tm=setTimeout(ini,320)}

/* ---------- imagens guardadas no aparelho (IndexedDB; nada vai para o servidor) ---------- */
function vtDb(){return new Promise((ok,no)=>{try{const q=indexedDB.open('arton_vtt_img',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}})}
async function vtDbPut(k,v){const db=await vtDb();return new Promise((ok,no)=>{const tx=db.transaction('img','readwrite');tx.objectStore('img').put(v,k);tx.oncomplete=()=>ok();tx.onerror=()=>no(tx.error)})}
async function vtDbGet(k){const db=await vtDb();return new Promise((ok,no)=>{const q=db.transaction('img').objectStore('img').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
function vtSrc(b){if(!b)return '';if(!/^local:/.test(b))return b;if(VT.loc[b])return VT.loc[b];
 if(!VT.locTent[b]){VT.locTent[b]=1;const f=()=>{VT.falta[b]=1;VT.askT=0;vtPainel(true);vtDraw()};
  vtDbGet('bg:'+b.slice(6)).then(v=>{if(v){VT.loc[b]=URL.createObjectURL(v);delete VT.falta[b];vtPainel(true);vtDraw()}else f()}).catch(f)}return ''}
/* reduz para um quadradinho (128 px) — usado nas imagens de token, que são pequenas o bastante para sincronizar */
function vtRedu(src,pos,n,z){n=n||256;pos=pos||{x:50,y:50};z=z||1;return new Promise(ok=>{const i=new Image();if(/^https?:/.test(src))i.crossOrigin='anonymous';i.onload=()=>{const k=Math.max(n/i.naturalWidth,n/i.naturalHeight)*z,w=i.naturalWidth*k,h=i.naturalHeight*k,c=document.createElement('canvas');c.width=c.height=n;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(i,(n-w)*pos.x/100,(n-h)*pos.y/100,w,h);try{let o=c.toDataURL('image/webp',.93);if(!o.startsWith('data:image/webp'))o=c.toDataURL('image/jpeg',.92);ok(o)}catch(e){ok('')}};i.onerror=()=>ok('');i.src=src})}
/* reduz imagens grandes (memória: uma foto de 4000×3000 ocupa ~48 MB decodificada). Menor que `max` ou falha → devolve o arquivo como está */
function vtReduBlob(file,max){return new Promise(ok=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);const W=i.naturalWidth,H=i.naturalHeight,k=Math.min(1,max/Math.max(W,H));if(!W||!H||k>=1){ok(file);return}const c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);try{c.toBlob(b=>ok(b&&b.size<file.size*1.5?b:file),'image/webp',.92)}catch(e){ok(file)}};i.onerror=()=>{URL.revokeObjectURL(u);ok(file)};i.src=u})}
/* mapas na Cloudinary (opcional): com cloudName + cloudPreset em js/config-nuvem.js a imagem vira um link, que todos abrem direto */
const vtCloudOn=()=>!!(window.NUVEM_CFG&&NUVEM_CFG.cloudName&&NUVEM_CFG.cloudPreset);
/* até 2560 px; arquivo pesado vira WebP (ou JPEG, se o navegador não souber gerar WebP) */
async function vtCloudPrepara(file){const b=await vtReduBlob(file,2560);if(b.size<=15e5||file.type=='image/gif')return b;
 const bmp=await createImageBitmap(b),c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;const g=c.getContext('2d');g.drawImage(bmp,0,0);
 const sai=(t,q)=>new Promise(ok=>c.toBlob(ok,t,q));let r=await sai('image/webp',.86);
 if(!r||r.type!='image/webp'){g.globalCompositeOperation='destination-over';g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);r=await sai('image/jpeg',.86)}
 return r&&r.size<b.size?r:b}
async function vtCloudEnvia(file){const d=new FormData();d.append('file',await vtCloudPrepara(file));d.append('upload_preset',NUVEM_CFG.cloudPreset);
 const r=await fetch('https://api.cloudinary.com/v1_1/'+encodeURIComponent(NUVEM_CFG.cloudName)+'/image/upload',{method:'POST',body:d}),j=await r.json().catch(()=>({}));
 if(!r.ok||!j.secure_url)throw new Error((j.error&&j.error.message)||('erro '+r.status));return j.secure_url}
/* vários mapas de uma vez: entram só na biblioteca (na cena ficariam empilhados); o mestre põe os que quiser */
/* ---------- arrastar arquivos e PASTAS do aparelho para a biblioteca de mapas ---------- */
const vtEhImg=f=>!!f&&(/^image\//.test(f.type)||/\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(f.name));
/* chamar dentro do evento drop (as entradas somem depois): devolve uma promessa de [{file, cam:['Pasta','Subpasta']}] */
function vtLeSolto(dt){
 const ent=[...(dt.items||[])].filter(i=>i.kind=='file').map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()),soltos=[...(dt.files||[])];
 if(!ent.some(e=>e&&e.isDirectory))return Promise.resolve(soltos.map(file=>({file,cam:[]})));
 const out=[];
 const anda=async(e,cam)=>{
  if(e.isFile){try{out.push({file:await new Promise((ok,no)=>e.file(ok,no)),cam})}catch(x){console.warn(e.name,x)}return}
  const r=e.createReader(),L=[];
  for(;;){const p=await new Promise((ok,no)=>r.readEntries(ok,no));if(!p.length)break;L.push(...p)}   /* o navegador entrega de 100 em 100 */
  L.sort((a,b)=>a.name.localeCompare(b.name,'pt',{numeric:true}));
  for(const x of L)await anda(x,[...cam,e.name])};
 return (async()=>{for(const e of ent)if(e)try{await anda(e,[])}catch(x){console.warn(e.name,x)}return out})()}
/* pasta da biblioteca pelo caminho, reaproveitando as de mesmo nome; devolve o id */
function vtPastaPorCam(M,cam,base){let pai=base||'';
 for(const n of cam){const nome=String(n).trim().slice(0,40)||'Pasta';
  let p=M.bpastas.find(x=>x.nome.toLowerCase()==nome.toLowerCase()&&(x.pai||'')==pai);
  if(!p){p={id:vtUid(),nome,...(pai?{pai}:{})};M.bpastas.push(p)}
  pai=p.id}
 return pai}
/* itens = [{file, cam}] · base = pasta onde soltou ('' = raiz). Só cria pastas que têm imagem */
async function vtImportaMapas(itens,base){
 const L=itens.filter(i=>vtEhImg(i.file));
 if(!L.length){toast('Nenhuma imagem encontrada no que foi solto.');return}
 return vtArqVarios(L.map(i=>i.file),L.map(i=>i.cam),base)}
async function vtArqVarios(files,cams,base){VT.arq='';const M=VT.mesa,L=files.filter(f=>cams?true:vtEhImg(f));let ok=0,locais=0,erro='';
 const guarda=(src,file,ow,i)=>{const b=vtBibAdd(M,src,file.name.replace(/\.[^.]+$/,''),ow);if(b&&(base||cams))b.pasta=vtPastaPorCam(M,cams?cams[i]:[],base)};
 for(let i=0;i<L.length;i++){const file=L[i];toast(`🖼️ Importando mapa ${i+1} de ${L.length}…`);
  try{const id=vtUid(),key='local:'+id,u=URL.createObjectURL(file),x=await vtPrepara(u);URL.revokeObjectURL(u);if(!x.ow)continue;
   if(vtCloudOn()){try{guarda(await vtCloudEnvia(file),file,x.ow,i);ok++;continue}catch(e){console.warn(file.name,e);erro=e.message;locais++}}
   const fb=await vtReduBlob(file,2560);await vtDbPut('bg:'+id,fb);
   if(x.data)VT.bgXfer[id]=x.data;VT.locTent[key]=1;VT.loc[key]=URL.createObjectURL(fb);
   guarda(key,file,x.ow,i);ok++}catch(e){console.warn(file.name,e)}}
 VT.ui.mapMin=false;vtUiSalva();vtSalvaC();vtPainel();vtDraw();
 toast(locais?`⚠️ ${locais} mapa(s) ficaram só neste aparelho: a nuvem recusou (${erro}).`:ok==L.length?`🖼️ ${ok} mapas na biblioteca — arraste ou toque em ＋ para pôr na cena.`:`⚠️ ${ok} de ${L.length} mapas importados (não consegui ler ou guardar os outros).`)}
async function vtArq(file){const a=VT.arq,K=VT.arqK;VT.arq='';if(!file)return;
 if(a=='tok'){const t=VT.tokens.find(x=>x.id==VT.sel);if(!t||!vtPode(t))return;const u=URL.createObjectURL(file),d=await vtRedu(u);URL.revokeObjectURL(u);
  if(d){t.img=d;t.imgF=false;if(t.imgT){t.imgT='';delete t.imgTc;delete t.tpg}vtSalvaT(t,true);vtPainel();vtDraw()}else toast('Não consegui ler essa imagem.');return}
 if(a=='bg'&&vtCloudOn()){const u=URL.createObjectURL(file),m=await vtPrepara(u);URL.revokeObjectURL(u);
  if(m.ow){toast('☁️ Enviando o mapa…');
   try{const url=await vtCloudEnvia(file);vtCamAdd(vtBibAdd(VT.mesa,url,file.name.replace(/\.[^.]+$/,''),m.ow));vtSalvaC();vtPainel();vtDraw();return}
   catch(e){console.warn(e);toast('⚠️ A nuvem recusou o mapa ('+e.message+'). Ficou só neste aparelho.')}}}
 let key,x=null;if(a=='bg'){const id=vtUid();key='local:'+id;const u=URL.createObjectURL(file);x=await vtPrepara(u);URL.revokeObjectURL(u);if(x.data)VT.bgXfer[id]=x.data}else{key=K;if(!/^local:/.test(key||''))return}
 const fb=await vtReduBlob(file,2560);   /* guarda/mostra no máx. 2560 px (a escala do mapa segue a largura original `ow`) */
 try{await vtDbPut('bg:'+key.slice(6),fb)}catch(e){toast('Não foi possível guardar a imagem neste aparelho.');return}
 VT.locTent[key]=1;VT.loc[key]=URL.createObjectURL(fb);delete VT.falta[key];
 if(a=='bg'){vtCamAdd(vtBibAdd(VT.mesa,key,file.name.replace(/\.[^.]+$/,''),x&&x.ow));if(VT.cid&&VT.canal){if(x&&x.data){VT.bgEnv={};vtEnviaBg(key)}else toast('Não consegui preparar a imagem para os jogadores; use um link ou peça que escolham o arquivo.')}}vtPainel();vtDraw()}
/* põe um mapa da biblioteca na cena aberta (p = canto do mapa; sem p = centro da tela, ou 0,0 se a cena está vazia) */
function vtCamAdd(b,p,k){if(!b||!(VT.gm||!VT.cid))return;const M=VT.mesa,cv=vtVerId();k=k&&M.cenas[k]?k:cv;const C=M.cenas[k],r=$('vtcv').getBoundingClientRect(),S=vtS();
 if(!p){if(k!=cv||!C.cam.length){let x=0,y=0;C.cam.forEach(L=>{const d=vtCamDim(L,C);x=Math.max(x,L.x+(d?d.w:0));if(!d)x=Math.max(x,L.x+10);y=Math.min(y,L.y)});p={x:Math.ceil(x),y}}   // outra cena: encosta à direita dos mapas que já estão lá
  else p={x:(r.width/2-VT.px)/S,y:(r.height/2-VT.py)/S}}
 const L={id:vtUid(),src:b.src,nome:b.nome,x:Math.round(p.x),y:Math.round(p.y),w:0,ow:b.ow||0};C.cam.push(L);if(k==cv)VT.selCam=L.id;vtSalvaC();vtPainel();vtDraw();
 toast(k==cv?'🧩 Mapa na cena — use a ferramenta 🧩 Mapas (M) para mover e redimensionar.':`🧩 ${b.nome||'Mapa'} → cena “${C.nome||'Cena'}” (${C.cam.length} mapa${C.cam.length>1?'s':''})`)}
/* envio da imagem do mapa (mestre → jogadores) pelo broadcast do Realtime: passa pelo servidor mas NÃO é gravada em tabela nem em Storage */
function vtReduG(src,n){return new Promise(ok=>{const i=new Image();i.onload=()=>{const k=Math.min(1,n/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.round(i.naturalWidth*k),h=Math.round(i.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);try{ok({d:c.toDataURL('image/jpeg',.85),ow:i.naturalWidth})}catch(e){ok(null)}};i.onerror=()=>ok(null);i.src=src})}
async function vtPrepara(u){let ow=0,data='';for(const n of [2048,1600,1280,1024]){const r=await vtReduG(u,n);if(!r)break;ow=r.ow;data=r.d;if(data.length<1400000)break}return{ow,data}}
async function vtEnviaBg(key){const id=String(key).slice(6);if(!VT.canal||(VT.bgEnv[id]&&Date.now()-VT.bgEnv[id]<8000))return;VT.bgEnv[id]=Date.now();
 let d=VT.bgXfer[id];if(!d){const bl=await vtDbGet('bg:'+id).catch(()=>null);if(!bl)return;const u=URL.createObjectURL(bl),x=await vtPrepara(u);URL.revokeObjectURL(u);d=VT.bgXfer[id]=x.data}
 if(!d)return;const T=40000,n=Math.ceil(d.length/T);
 for(let i=0;i<n;i++){if(!VT.canal||!vtUsada(key))return;try{await VT.canal.send({type:'broadcast',event:'bgimg',payload:{id,i,n,d:d.slice(i*T,(i+1)*T)}})}catch(e){}await new Promise(r=>setTimeout(r,130))}}
function vtPedeBg(b){if(!VT.canal||VT.gm||!/^local:/.test(b||''))return;VT.askT=Date.now();try{VT.canal.send({type:'broadcast',event:'bgask',payload:{id:b.slice(6)}})}catch(e){}}
function vtRecebeBg(m){const k=m&&'local:'+m.id;if(!m||VT.gm||!vtUsada(k)||VT.loc[k])return;
 const r=VT.rx[m.id]||(VT.rx[m.id]={n:m.n,p:[],c:0});if(!r.p[m.i]){r.p[m.i]=m.d;r.c++}VT.bgProg=Math.round(r.c*100/r.n);
 if(r.c<r.n){vtPainel(true);return}
 delete VT.rx[m.id];try{const s=r.p.join(''),bin=atob(s.slice(s.indexOf(',')+1)),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const b=new Blob([u8],{type:'image/jpeg'});vtDbPut('bg:'+m.id,b).catch(()=>{});VT.locTent[k]=1;VT.loc[k]=URL.createObjectURL(b);delete VT.falta[k];VT.bgProg=0;vtPainel(true);vtDraw()}catch(e){VT.rx={}}}
/* chave da imagem da ficha (imagem + enquadramento + zoom): muda quando qualquer um deles muda */
const vtImgKey=f=>['q256',f.imgv||f.img.length,f.img.slice(-20),imgP(f.imgPos).x,imgP(f.imgPos).y,imgZ(f)].join('|');
/* grava no token a miniatura da imagem da ficha já enquadrada/ampliada (os outros jogadores recebem esta) e liga o token à imagem da ficha */
async function vtPuxaImg(f,t){if(!f||!f.img)return;const key=vtImgKey(f);let u=await vtRedu(f.img,imgP(f.imgPos),256,imgZ(f));if(!u&&/^https?:/.test(f.img))u=f.img;if(u){t.img=u;t.imgF=true;t.imgK=key;vtSalvaT(t,true);vtPainel(true);vtDraw()}}

/* ---------- ficha ↔ token ---------- */
const vtFicha=t=>VT.esp?(t&&window.ESP&&ESP.fichas[t.id])||null:t&&t.char?(vtFichas().find(f=>f.id==t.char)||null):null;
const vtFichaEd=f=>!!f&&!VT.esp&&(!ehNuvem(f)||!!NVMETA[f.id].edit);
const vtSg=n=>(n>=0?'+':'')+n;
/* deslocamento total = base da ficha + efeitos de Automação/Efeitos (alvo “desl”) */
const vtDesl=(f,d)=>vtN(f.desl,9)+(d&&d.E?num(d.E.desl):0);
/* voo e natação (alvos deslv, desln e natdesl): 0 = a criatura não tem. Natação igual ao deslocamento (Oceano) acompanha o total. */
const vtDeslX=(f,d,base)=>{const E=(d&&d.E)||{};return{deslV:Math.max(0,vtN(E.deslv,0)),deslN:vtN(E.natdesl,0)>0?base:Math.max(0,vtN(E.desln,0))}};
function vtLe(f,t){let d=null;try{d=derive(f)}catch(e){}const r={pv:vtN(f.pv&&f.pv.v,0),pvt:vtN(f.pv&&f.pv.t,0),pvm:d?d.pvMax:vtN(f.pv&&f.pv.max,0),pm:vtN(f.pm&&f.pm.v,0),pmt:vtN(f.pm&&f.pm.t,0),pmm:d?d.pmMax:vtN(f.pm&&f.pm.max,0),def:d?d.def:10,desl:vtDesl(f,d)};
 const X=vtDeslX(f,d,r.desl);r.deslV=X.deslV;r.deslN=X.deslN;
 if(t&&window.VX&&VX.condDef){try{r.def+=VX.condDef(t).v+(VX.efxSoma?VX.efxSoma(t,f,'def'):0);r.desl=VX.condDesl(t,r.desl+(VX.efxSoma?VX.efxSoma(t,f,'desl'):0));
  const ex=a=>VX.efxSoma?VX.efxSoma(t,f,a):0;r.deslV=VX.condDesl(t,X.deslV+ex('deslv'));r.deslN=vtN(d&&d.E&&d.E.natdesl,0)>0?r.desl:VX.condDesl(t,X.deslN+ex('desln'));if(VX.efxSoma){r.pvm+=VX.efxSoma(t,f,'pv');r.pmm+=VX.efxSoma(t,f,'pm')}}catch(e){}}   // condições do token mexem na Defesa e no deslocamento
 return r}
function vtPush(t){const f=vtFicha(t);if(!f||!vtFichaEd(f))return;f.pv.v=t.pv;f.pm.v=t.pm;f.pv.t=vtN(t.pvt,0);f.pm.t=vtN(t.pmt,0);save();VT.vis[t.id]=JSON.stringify(vtLe(f,t))}   // token → ficha (PV e PM atuais)
function vtSync(){if(VT.esp)return;let mud=false;
 if(VT.cid&&!VT.gm&&Date.now()-VT.askT>8000){const k=vtFaltam()[0];if(k)vtPedeBg(k)}   // ficha → token (PV, PM, máximos, Defesa, deslocamento)
 VT.tokens.forEach(t=>{const f=vtFicha(t);if(!f)return;const v=vtLe(f,t),k=JSON.stringify(v),prim=VT.vis[t.id]===undefined;if(VT.vis[t.id]===k)return;VT.vis[t.id]=k;
  if(prim&&VT.cid){v.pv=t.pv;v.pm=t.pm;v.pvt=vtN(t.pvt,0);v.pmt=vtN(t.pmt,0);if(vtFichaEd(f)&&(t.pv!=vtN(f.pv.v,0)||t.pm!=vtN(f.pm.v,0)||vtN(t.pvt,0)!=vtN(f.pv.t,0)||vtN(t.pmt,0)!=vtN(f.pm.t,0)))vtPush(t)}   // online: o token compartilhado vale na 1ª leitura
  if(Object.keys(v).every(x=>t[x]===v[x]))return;Object.assign(t,v);mud=true;if(vtPode(t))vtSalvaT(t)});
 if(mud){vtPainel(true);vtDraw()}}

/* ---------- iniciativa ---------- */
const vtGmI=()=>VT.gm||!VT.cid;
const vtIni=()=>VT.cena.ini||(VT.cena.ini={on:false,l:[],t:null,r:1});
function vtIniSalva(){vtSalvaC();vtIniHtml();vtDraw()}
function vtIniAdd(ids){const I=vtIni();ids.forEach(id=>{if(!I.l.includes(id))I.l.push(id)});if(!I.t&&I.l.length)I.t=I.l[0];I.on=true;vtIniSalva()}
function vtIniTurno(d){const I=vtIni();if(!I.l.length)return;let i=I.l.indexOf(I.t);if(i<0)i=0;i+=d;
 if(i>=I.l.length){i=0;I.r++}else if(i<0){if(I.r>1){I.r--;i=I.l.length-1}else i=0}I.t=I.l[i];vtIniSalva()}
function vtIniRodada(d){const I=vtIni();I.r=Math.max(1,I.r+d);I.t=I.l[0]||null;vtIniSalva()}
function vtIniOrdena(){const I=vtIni(),v=id=>{const t=VT.tokens.find(x=>x.id==id);return t&&t.ini!=null?+t.ini:-999};I.l.sort((a,b)=>v(b)-v(a));vtIniSalva()}
/* iniciativa no chat da mesa: tokens ocultos dos jogadores (ou com nome oculto) vão SEMPRE só para o mestre;
   os demais seguem o seletor do chat (👥 Todos · 🔒 Só o mestre · 🙈 Só eu). res = [{t,d,m}] (d = d20, m = modificador) */
function vtIniPub(res){try{
 if(!res||!res.length||typeof chEnvia!='function'||!vtGmI())return;
 const nm=t=>(typeof vtNm=='function'?vtNm(t):t.nome)||'Token',sg=m=>m?(m>0?'+':'−')+Math.abs(m):'';
 const mk=r=>({titulo:'⚔️ Iniciativa — '+nm(r.t),formula:'d20'+sg(r.m),detalhe:'d20 = '+r.d,total:String(r.d+r.m),cls:r.d==20?'crit':r.d==1?'fail':''});
 const oc=res.filter(r=>r.t.oculto),vis=res.filter(r=>!r.t.oculto);
 if(vis.length)chEnvia('roll',vis.map(mk),'',CH.vis=='gm','Iniciativa');
 if(oc.length)chEnvia('roll',oc.map(mk),'',true,'Iniciativa (oculta)')}catch(e){}}
function vtIniRola(){const I=vtIni(),res=[];I.l.forEach(id=>{const t=VT.tokens.find(x=>x.id==id);if(!t)return;const f=vtFicha(t);let m=0;try{if(f){const dd=derive(f);m=dd.sk.inic.tot+(window.VX&&VX.condMod?VX.condMod(t,'per','inic',dd).v:0)+(window.VX&&VX.efxMod?VX.efxMod(t,f,'per','inic',dd).v:0)}else if(t.imod!=null)m=+t.imod||0}catch(e){}   // token-ameaça: usa a Iniciativa da ficha do livro
 const d=dR(20);t.ini=d+m;res.push({t,d,m});vtSalvaT(t,true)});vtIniOrdena();I.t=I.l[0]||null;I.r=1;vtIniSalva();vtIniPub(res);toast('Iniciativas roladas (d20 + Iniciativa da ficha), ordenadas e enviadas ao chat')}
function vtIniMove(id,d){const I=vtIni(),i=I.l.indexOf(id),j=i+d;if(i<0||j<0||j>=I.l.length)return;[I.l[i],I.l[j]]=[I.l[j],I.l[i]];vtIniSalva()}
function vtIniHtml(soft){const b=$('vtini');if(!b)return;const I=vtIni(),gm=vtGmI(),ib=$('vtinib');
 if(ib){ib.hidden=!gm;ib.setAttribute('aria-pressed',!!I.on)}
 if(!I.on){b.hidden=true;vtDraw();return}
 if(soft&&b.contains(document.activeElement)&&document.activeElement.matches('input'))return;
 if(soft&&b.dataset.toque){b.dataset.pend='1';return}   /* não redesenha com o dedo na lista */
 const sx=(b.querySelector('.vtic-lista')||{}).scrollLeft||0;
 const cards=I.l.map(id=>VT.tokens.find(t=>t.id==id)).filter(t=>t&&(!t.oculto||gm)),atual=VT.tokens.find(t=>t.id==I.t),minha=atual&&VT.cid&&vtMe()&&atual.owner==vtMe();
 const bt=(a,tt,l,c)=>`<button${c?` class="${c}"`:''} data-vtb="${a}" title="${tt}">${l}</button>`;
 b.hidden=false;b.innerHTML=`<div class="vtic-ctl"><div class="vtrod"><span class="vtrn" title="Rodada atual">⚔️ <b>${I.r}</b></span><span class="vtvez">${atual?`Vez de <b>${esc(vtNm(atual))}</b>${minha?' <em>— é a sua vez!</em>':''}`:'Sem turno'}</span></div>
 ${gm?`<div class="vtfer2"><span class="vtgrp">${bt('ini-ant','Turno anterior','◀')}${bt('ini-prox','Próximo turno','Próximo ▶','pri')}</span><span class="vtgrp">${bt('ini-rm','Voltar rodada','⏮')}${bt('ini-rp','Passar rodada','⏭')}</span><span class="vtgrp">${bt('ini-add1','Adicionar o token selecionado','＋ Sel.')}${bt('ini-todos','Adicionar todos os tokens','＋ Todos')}</span><span class="vtgrp">${bt('ini-rolar','Rolar iniciativa de todos (d20 + Iniciativa da ficha)','🎲')}${bt('ini-ord','Ordenar pela iniciativa','↕')}${bt('ini-fim','Encerrar combate','⏹')}</span></div>`:''}</div>
 <div class="vtic-lista">${cards.map(t=>{const vp=vtVe(t)||!t.hPV,vn=vtVe(t)||!t.hN,pc=t.pvm>0?Math.max(0,Math.min(100,t.pv*100/t.pvm)):0,cor=pc>50?'#30a46c':pc>25?'#f5a524':'#e5484d',morto=t.pvm>0&&t.pv<=0;
  return `<div class="vtic${I.t==t.id?' atual':''}${morto?' morto':''}"><input class="vtini" type="number" data-vtini="${t.id}" value="${t.ini==null?'':t.ini}" placeholder="–" title="Iniciativa"${vtPode(t)?'':' disabled'}>
  <button class="vtav" data-vtb="ini-turno" data-id="${t.id}" title="${gm?'Dar o turno a este personagem':esc(vtNm(t))}" style="${vtTArt(t)?`background:url('${esc(vtTArt(t))}') center/contain no-repeat`:`background:${esc(t.cor||'#556')}${t.img?` url('${esc(t.img)}') center/cover`:''}`}">${t.img||vtTArt(t)?'':esc((vtNm(t)||'?').trim().charAt(0).toUpperCase())}</button>
  <div class="vtin"><b>${esc(vtNm(t))}</b>${t.pvm>0&&vp?`<span class="vtpvb"${vn?` title="PV ${t.pv}/${t.pvm}"`:''}><i style="width:${pc}%;background:${cor}"></i></span><small>${vn?`PV ${t.pv}/${t.pvm}${t.pvt>0?` <em class="vttmp">+${t.pvt}</em>`:''}`:'&nbsp;'}</small>`:'<small>&nbsp;</small>'}</div>
  ${gm?`<span class="vtmv"><button data-vtb="ini-esq" data-id="${t.id}" title="Mover para antes">‹</button><button data-vtb="ini-dir" data-id="${t.id}" title="Mover para depois">›</button><button data-vtb="ini-rem" data-id="${t.id}" title="Tirar da iniciativa">✕</button></span>`:''}</div>`}).join('')||'<span class="mut vtvz0">Nenhum token na iniciativa. Selecione um token e use “＋ Sel.” ou “＋ Todos”.</span>'}</div>`;
 const lista=b.querySelector('.vtic-lista');if(lista)lista.scrollLeft=sx;   /* mantém a posição da rolagem */
 const a=b.querySelector('.atual');if(a&&VT.ultT!=I.t){VT.ultT=I.t;try{a.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}}
 vtDraw()}

/* ordem das janelas flutuantes (mini-fichas de personagem e de ameaça) */
let vtZ=20;window.vtTopo=()=>++vtZ;
/* ---------- mini-ficha ---------- */
const vtLb=s=>String(s||'').replace(/[:;#]/g,'').slice(0,40);
const vtOb=s=>String(s||'').replace(/[:;#]/g,'').trim().slice(0,400);
/* clique em atributo/perícia/ataque da mini-ficha → (janela de modificadores, se ligada) → chat da mesa.
   Bônus de teste/ataque entra na conta do d20; bônus de dano vai na linha “dano:”; vantagem/desvantagem vira o modo do d20;
   a observação vira comentário da rolagem. Sem a janela, Shift/Alt+clique e o modo da barra de rolagem continuam valendo. */
function vtRola(t,f,tipo,k,ad){ad=ad===true?'atq':(!ad||ad===false)?'ambos':ad;if(tipo=='atq'&&window.VX&&VX.furt&&VX.furt.miniAtaque(t,k))return;let d;try{d=derive(f)}catch(e){return}const n=vtLb(t.hNome?'???':(t.nome||f.nome));let lab,mod,w=null;
 if(tipo=='atr'){lab=ATRN[k][1];mod=d.atr[k]}
 else if(tipo=='per'){if(!d.sk[k])return;const p=PER.find(x=>x[0]==k);lab=vtLb(p?p[1]:k);mod=d.sk[k].tot}
 else{w=d.atq[k];if(!w)return;if(window.VX&&VX.efxArma)w=VX.efxArma(t,f,w);if(w.bloq){toast('⚠️ Espada-Deus: exige 15 níveis em classes com Luta — o ataque erra automaticamente.');return}lab=vtLb(w.n);mod=w.bAtq}
 const cm=window.VX&&VX.condMod?VX.condMod(t,tipo,k,d,w):{v:0,n:[]},em=window.VX&&VX.efxMod?VX.efxMod(t,f,tipo,k,d,w):{v:0,dano:0,n:[]};mod+=cm.v+em.v;   // penalidades das condições do token
 const go=o=>{o=o||{};const ad2=o.ad||ad;if(w)w=rmAjusta(w,o);const ob=[vtOb(o.obs),o.max?'valor máximo':'',cm.n.length?vtOb('condições: '+cm.n.join(', ')):'',em.n.length?vtOb('efeitos: '+em.n.join(', ')):''].filter(Boolean).join(', '),md=o.modo||rmodo();
  let tx=`${n} — ${lab}: ${o.pool?o.pool.n+'d20'+o.pool.r:'1d20'}${vtSg(mod)}${o.bonus||''}`+(w?` ca${w.critA} x${w.critM}`:'')+(ob?` # ${ob}`:'')+(w&&w.danoF&&ad2!='atq'?' ; '+rmDanoVTT(w.danoF,o.dbonus,em.dano?(em.dano>0?'+':'')+em.dano:'',o.xd,o):'');
  if(ad2=='dano'&&w&&w.danoF)tx=`${n} — ${lab} (dano): ${rmRR(w.danoF,o.rr)}${o.dbonus||''}${o.xd||''}${em.dano?(em.dano>0?'+':'')+em.dano:''}`+(ob?` # ${ob}`:'');
  if(o.max)tx=rmMaxTxt(tx);   /* 🎯 valor máximo: cada dado vira seu maior resultado */
  if(typeof chRodar=='function'){chRodar(tx,undefined,undefined,{modo:md=='v'||md=='d'?md:'n'});toast('🎲 Rolagem enviada ao chat (botão “Mesa”)')}};
 rmPedir({titulo:(tipo=='atq'?'Ataque: ':tipo=='atr'?'Teste de ':'')+(w?w.n:lab),base:'1d20'+vtSg(mod),d20:true,dbase:w&&w.danoF?w.danoF:undefined,adSeg:tipo=='atq'&&!!w&&!!w.danoF,ad:ad,run:go,f,semCusto:!vtFichaEd(f),tab:w?{tipo:'atqdano',vtt:true,w,chave:'atq:'+w.id,chaveD:'dano:'+w.id}:{tipo:'teste',vtt:true,sk:tipo=='per'?k:'',chave:tipo=='per'?k:'Teste de '+lab,nome:lab},depois:()=>{vtSync();VT.mfH='';vtMF()}})}
const VT_TABS=[['res','🎯 Resumo'],['sit','🌀 Situacionais'],['tok','🎭 Token'],['pod','💠 Poderes'],['mag','✨ Magias'],['mac','🎲 Macros'],['inv','🎒 Itens'],['fab','🔨 Fabricar'],['aut','⚙️ Auto']];
const vtAz=(a,b)=>String(a).localeCompare(String(b),'pt'),vtTx=(s,n)=>{s=String(s||'');return esc(s.length>n?s.slice(0,n)+'…':s)};
/* “pasta” dentro da mini-ficha: grupo recolhível (lembra aberto/fechado) */
const vtPst=(k,nome,n,corpo)=>`<details class="vtpst" data-vtpk="${esc(k)}"${VT.ui.ab[k]===false?'':' open'}><summary>📁 ${esc(nome)} <small>${n}</small></summary>${corpo}</details>`;
const vtIt=(k,nome,sub,btn,corpo)=>`<details class="vtit" data-vtk="${esc(k)}" data-nm="${esc(norm(nome+' '+sub))}"${VT.abIt.has(k)?' open':''}><summary><span class="vtitn"><b>${esc(nome)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${btn||''}${/^(pod|mag|inv):/.test(k)?`<button class="vtusa vtchat" data-vtb="mf-chat" data-k="${esc(k)}" title="Enviar o texto ao chat, em letra pequena">💬</button>`:''}</summary>${corpo?`<div class="vtcorpo">${corpo}</div>`:''}</details>`;
const vtVazio=t=>`<p class="mut vtvz">${t}</p>`;
function vtLPod(f,ed){const gr=Object.keys(PTIPO).map(k=>[PTIPO[k],(f.pod||[]).filter(p=>(p.t||'custom')==k).sort((a,b)=>vtAz(a.n,b.n))]).filter(g=>g[1].length);
 return gr.map(([n,L])=>vtPst('pod:'+n,n,L.length,L.map(p=>vtIt('pod:'+p.id,p.n,[p.s,EXEC[p.e],p.or&&'↳ '+p.or].filter(Boolean).join(' · '),pdTem(p)?(ed?`<button class="vtusa" data-vtb="mf-usar" data-k="pod:${p.id}" title="Usar e rolar o dano (opções na janela)">💥 ${esc(custoRot(f,p)||'Dano')}</button>`:`<span class="vtcost">${esc(custoRot(f,p)||'dano')}</span>`):temCusto(p)?(ed?`<button class="vtusa" data-vtb="mf-usar" data-k="pod:${p.id}" title="Usar (gasta ${esc(custoRot(f,p))})">${esc(custoRot(f,p))}</button>`:`<span class="vtcost">${esc(custoRot(f,p))}</span>`):'',vtTx(p.d,800)+(p.f?`<small class="mut"> ${esc(p.f)}</small>`:''))).join(''))).join('')||vtVazio('Nenhum poder nesta ficha.')}
function vtLMag(f,ed,d){const cs=[...new Set((f.mag||[]).map(p=>+p.ci||0))].sort((a,b)=>a-b);
 return cs.map(c=>{const L=f.mag.filter(p=>(+p.ci||0)==c).sort((a,b)=>vtAz(a.n,b.n));return vtPst('mag:'+c,c+'º círculo',L.length,L.map(p=>{
  const meta=[MTIPO[p.t],ESC[p.es],EXEC[p.e],p.al?ALC[p.al]||p.al:'',p.av,p.ar&&'Área: '+p.ar,p.ef&&'Efeito: '+p.ef,p.du?(DUR[p.du]||p.du)+(p.ds?' ('+p.ds+')':''):'',p.rs&&'Resist.: '+p.rs,p.dm&&p.dm.length?'Dano: '+p.dm.join(' + '):''].filter(Boolean);
  return vtIt('mag:'+p.id,p.n,[MTIPO[p.t],ESC[p.es],p.or&&'↳ '+p.or].filter(Boolean).join(' · '),ed?`<button class="vtusa" data-vtb="mf-usar" data-k="mag:${p.id}" title="Lançar (gasta ${esc(custoRot(f,p)||'0 PM')}; rola o dano, se houver)">Lançar ${esc(custoRot(f,p)||'0 PM')}</button>`:`<span class="vtcost">${esc(custoRot(f,p)||'0 PM')}</span>`,
   `<div class="vtmeta">${meta.map(m=>`<span>${esc(m)}</span>`).join('')}</div>${vtTx(p.d,800)}`)}).join(''))}).join('')||vtVazio('Nenhuma magia nesta ficha.')}
function vtLMac(f,d){let V={};try{V=mcVars(f,d)}catch(e){}const gs=[...new Set((f.macros||[]).map(m=>(m.g||'').trim()))].sort((a,b)=>!a?-1:!b?1:vtAz(a,b));
 return gs.map(g=>{const L=f.macros.filter(m=>(m.g||'').trim()==g);return vtPst('mac:'+(g||'-'),g||'Sem grupo',L.length,L.map(m=>{let fm='';try{fm=mcParts(m.x,V).map(p=>`<div>${p.label?`<em>${esc(p.label)}</em> `:''}<code>${esc(p.expr||'—')}</code></div>`).join('')}catch(e){}
  return vtIt('mac:'+m.id,m.n,custoRotM(f,m),`<button class="vtusa" data-vtb="mf-mac" data-k="${m.id}" title="Rolar no chat da mesa${mcTemCusto(m)?' (gasta '+esc(custoRotM(f,m))+')':''}">🎲</button>`,(m.d?vtTx(m.d,500):'')+`<div class="vtfm">${fm}</div>`)}).join(''))}).join('')||vtVazio('Nenhuma macro. Crie macros na aba 🎲 Macros da ficha.')}
function vtLInv(f,ed){const lb=i=>i.tipo=='arma'?'Armas':i.tipo=='armadura'?'Armaduras':i.tipo=='escudo'?'Escudos':(i.c||'Itens'),gs=[...new Set((f.inv||[]).map(lb))].sort(vtAz);
 return gs.map(g=>{const L=f.inv.filter(i=>lb(i)==g).sort((a,b)=>vtAz(a.n,b.n));return vtPst('inv:'+g,g,L.length,L.map(i=>{
  const st=[i.tipo=='arma'?[i.dano||i.dd,i.critA<20?i.critA+'-20':'',i.critM?'x'+i.critM:'',i.alc&&i.alc!='—'?i.alc:''].filter(Boolean).join(' · '):'',(i.tipo=='armadura'||i.tipo=='escudo')?'Defesa +'+(i.def||0)+(i.pen?' · pen. '+i.pen:''):'',i.esp?i.esp+' esp.':''].filter(Boolean);
  return vtIt('inv:'+i.id,(i.q>1?i.q+'× ':'')+i.n,i.eq?'✔ em uso':'',window.PP&&PP.tem(i)?(ed?`<button class="vtusa" data-vtb="mf-usar" data-k="inv:${i.id}" title="${PP.verbo(i)}: aplica a magia sem gastar PM e gasta 1 unidade">${PP.ico(i)} ${PP.verbo(i)}</button>`:''):(i.gc&&i.gc.length)?(ed?`<button class="vtusa" data-vtb="mf-usar" data-k="inv:${i.id}" title="Usar (gasta ${esc(custoRot(f,i))})">${esc(custoRot(f,i))}</button>`:`<span class="vtcost">${esc(custoRot(f,i))}</span>`):i.eq?'<span class="vtcost">em uso</span>':'',(st.length?`<div class="vtmeta">${st.map(m=>`<span>${esc(m)}</span>`).join('')}</div>`:'')+vtTx(i.d,600))}).join(''))}).join('')||vtVazio('Inventário vazio.')}
const vtNomeUI=(t,pd)=>pd?`<label class="chk" title="Os outros jogadores veem '???' no lugar do nome. Você continua vendo."><input type="checkbox" data-vt="hNome"${t.hNome?' checked':''}> 🙈 Ocultar o nome deste token dos outros</label>`:'';
const vtOcultaUI=t=>`<div class="vtocul"><small>🙈 Só para o mestre — esconder dos jogadores:</small>
 <label class="chk"><input type="checkbox" data-vt="hN"${t.hN?' checked':''}> Números de PV/PM</label>
 <label class="chk"><input type="checkbox" data-vt="hPV"${t.hPV?' checked':''}> Barra de PV</label>
 <label class="chk"><input type="checkbox" data-vt="hPM"${t.hPM?' checked':''}> Barra de PM</label>
  <label class="chk"><input type="checkbox" data-vt="hDef"${t.hDef?' checked':''}> Defesa</label></div>`;
/* campos do token (nome, cor, tamanho, imagem, ficha, dono…) dentro da mini-ficha */
function vtTokCampos(t){const pd=vtPode(t),dis=pd?'':' disabled',ed=VT.gm||!VT.cid,fs=vtFichas();
 const f=(k,l,ty,ex)=>`<label>${l}<input data-vt="${k}" type="${ty||'number'}" value="${esc(t[k]==null?'':t[k])}" ${ex||''}${dis}></label>`;
 const donos=VT.cid&&VT.gm&&typeof NV!='undefined'?`<label>Dono (move o token)<select data-vt="owner"><option value="">— ninguém (só mestre) —</option>${Object.keys(NV.perfis||{}).map(u=>`<option value="${u}"${t.owner==u?' selected':''}>${esc(nvNome(u))}</option>`).join('')}</select></label>`:'';
 return `<small class="vtlig">🔗 PV, PM, Defesa e deslocamento vêm da ficha.</small>${f('nome','Nome','text')}
 <div class="vtg">${f('ini','Iniciativa')}<label>Tamanho (q)<input data-vt="tam" type="number" step="0.5" min="0.5" max="10" value="${t.tam}"${dis}></label></div>
 <div class="vtg">${f('cor','Cor','color')}<label>Ficha vinculada<select data-vt="char"${dis}><option value="">— nenhuma —</option>${vtOpts(fs,t.char)}</select></label></div>
 ${f('img','Imagem (link)','text','placeholder="https://… ou use os botões"')}
 <div class="vtbt"><button data-vtb="flip"${dis} title="Espelhar a imagem (F)">⇋ Virar</button><button data-vtb="arq-tok"${dis}>📁 Do aparelho</button><button data-vtb="img-ficha"${dis}>🖼 Da ficha</button><button data-vtb="ficha"${dis}>↻ Da ficha (dados)</button></div>${typeof tkUI=='function'?tkUI(t):''}
 <div class="vtbt">${ed?'<button data-vtb="ini-add1">⚔️ À iniciativa</button>':''}${pd?'<button data-vtb="dup" title="Cria uma cópia sem ficha vinculada (Ctrl+D)">⧉ Duplicar</button>':''}${ed||pd?'<button data-vtb="apagar">🗑 Remover token</button>':''}</div>
 ${vtNomeUI(t,pd)}${ed?`<label class="chk" title="Tecla H com o token selecionado"><input type="checkbox" data-vt="oculto"${t.oculto?' checked':''}> 🙈 Ocultar o token dos jogadores (H)</label>${vtOcultaUI(t)}`:''}${VT.cid&&VT.gm&&!t.owner?`<label class="chk" title="Token sem dono (ameaça ou criado por você): só aceita dano/cura dos jogadores se você liberar. Tokens de outros jogadores (aliados) já aceitam."><input type="checkbox" data-vt="pvLivre"${t.pvLivre?' checked':''}> 💥 Jogadores podem aplicar dano/cura neste token</label>`:''}${donos}`}
function vtMF(soft){const w=$('vtmf'),c=$('vtmfc');if(!w||!c)return;const t=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(t);if(!f||(t.oculto&&!VT.gm&&VT.cid)){w.hidden=true;return}
 if(soft&&w.contains(document.activeElement)&&document.activeElement.matches('input'))return;
 let d;try{d=derive(f)}catch(e){w.hidden=true;return}const ex=a=>window.VX&&VX.efxSoma?VX.efxSoma(t,f,a):0,ed=vtFichaEd(f),dis=ed?'':' disabled',tdis=vtPode(t)?'':' disabled',U=VT.ui,cl=(f.classes||[]).filter(c=>c.n).map(c=>c.n+' '+c.niv).join(' / ');
 const tab=VT_TABS.some(x=>x[0]==U.mfTab)&&!(VT.esp&&/^(tok|fab|aut)$/.test(U.mfTab))?U.mfTab:'res',cnt={pod:(f.pod||[]).length,mag:(f.mag||[]).length,mac:(f.macros||[]).length,inv:(f.inv||[]).length,sit:window.EMG?(EMG.miniHTML(t,f).match(/class="emg[ "]/g)||[]).length:0};
 let corpo;
 if(tab=='res')corpo=`<div class="vtg"><label>PV <small>/ ${d.pvMax+ex('pv')}</small><input data-vtmf="pv" type="number" value="${vtN(f.pv.v,0)}"${dis}></label><label>PM <small>/ ${d.pmMax+ex('pm')}</small><input data-vtmf="pm" type="number" value="${vtN(f.pm.v,0)}"${dis}></label>
 <label class="vttl">PV temp.<input data-vtmf="pvt" type="number" min="0" value="${vtN(f.pv.t,0)}"${dis}></label><label class="vttl">PM temp.<input data-vtmf="pmt" type="number" min="0" value="${vtN(f.pm.t,0)}"${dis}></label></div>${vtCtHTML(f,ed)}
 <div class="vtg"><label>Valor<input id="vtdelta" type="number" min="0" value="1"${tdis}></label><label>Em<select id="vtalvo"${tdis}><option value="pv">PV</option><option value="pm">PM</option><option value="pvt">PV temp.</option><option value="pmt">PM temp.</option></select></label></div>
 <div class="vtbt"><button data-vtb="dano"${tdis}>💥 Dano</button><button data-vtb="cura"${tdis}>💚 Cura</button></div>
 <div class="vtstat"><span>🛡 Defesa <b>${d.def}</b></span><span>👟 Desl. <b>${vtDesl(f,d)} m</b></span>${(x=>(x.deslV?`<span>🪽 Voo <b>${x.deslV} m</b></span>`:'')+(x.deslN?`<span>🏊 Nado <b>${x.deslN} m</b></span>`:''))(vtDeslX(f,d,vtDesl(f,d)))}<span>✨ CD <b>${d.cd+ex('cd')}</b></span>${vtCdsHTML(f,d,ex('cd'))}<span>RD <b>${d.rd}</b>${rdtTxt(d)?` <small>+ ${esc(rdtTxt(d))}</small>`:''}</span></div>
 <div class="vtatr">${ATR.map(([k,n,s])=>`<button data-vtb="mf-atr" data-k="${k}" title="Rolar ${n}">${s}<b>${vtSg(d.atr[k])}</b></button>`).join('')}</div>
 ${(d.atq||[]).length?`<div class="vtat">${d.atq.map((a,i)=>`<div><span><b>${esc(a.n||'Ataque')}</b><small>${vtSg(a.bAtq)} · ${esc(a.danoF||'—')} · ${a.critA}${a.critA<20?'-20':''}/x${a.critM}</small></span><button data-vtb="mf-atq" data-k="${i}" title="Rolar ataque e dano">🎲</button></div>`).join('')}</div>`:''}${typeof AX=='object'?AX.mini(f):''}
 <details class="vtpst" data-vtpk="res:per"${U.ab['res:per']===false?'':' open'}><summary>📁 Perícias</summary><div class="vtper">${PER.filter(p=>d.sk[p[0]]).map(p=>`<button data-vtb="mf-per" data-k="${p[0]}" class="${d.sk[p[0]].tr?'tr':''}">${esc(p[1])}<b>${vtSg(d.sk[p[0]].tot)}</b></button>`).join('')}</div></details>`;
 else if(tab=='sit')corpo=(window.EMG&&EMG.miniHTML(t,f))||'<p class="mut">Nenhum efeito situacional para este personagem agora.</p>';
 else if(tab=='tok')corpo=vtTokCampos(t);
 else if(tab=='fab'){let h='';try{h=fabHTML(f,d)}catch(err){h='<p class="mut">Não foi possível abrir a fabricação: '+esc(err.message)+'</p>'}corpo=`<div class="vtfab">${h}</div>`}
 else if(tab=='aut'){let h='';try{h=autHTML(f,d)}catch(err){h='<p class="mut">Não foi possível abrir a automação: '+esc(err.message)+'</p>'}corpo=`<div class="vtfab vtaut">${h}</div>`}
 else corpo=`<input type="search" class="vtmfq" data-vtmfq placeholder="Filtrar…" value="${esc(VT.mfQ)}" aria-label="Filtrar a lista"><div class="vtlista">${tab=='pod'?vtLPod(f,ed):tab=='mag'?vtLMag(f,ed,d):tab=='mac'?vtLMac(f,d):vtLInv(f,ed)}</div>`;
 const h=`<div class="vtmfh"><div><b>${esc(f.nome)}</b><small>${esc([f.raca,cl].filter(Boolean).join(' · '))}</small></div>
  <button data-vtb="mf-fs-" title="Letra menor">A−</button><span class="vtfsg" data-vtrsz="fs" title="Clique, segure e arraste para os lados para mudar o tamanho da letra">Aa</span><button data-vtb="mf-fs+" title="Letra maior">A+</button>
  <button data-vtb="mf-rm" aria-pressed="${RMOD.on}" title="Janela de modificadores antes de rolar (bônus, vantagem, observação): ${RMOD.on?'ligada':'desligada'}">🪟</button><button data-vtb="mf-min" title="${U.mfMin?'Expandir':'Minimizar'} a mini-ficha">${U.mfMin?'▢':'▁'}</button><button data-vtb="mf-full" title="Trocar para a ficha padrão">⇄</button><button data-vtb="mf-x" title="Fechar">✕</button></div>
 <div class="vtabs" role="tablist">${VT_TABS.map(([k,l])=>`<button role="tab" data-vtb="mf-tab" data-k="${k}" aria-selected="${k==tab}">${l}${k!='res'&&cnt[k]?` <small>${cnt[k]}</small>`:''}</button>`).join('')}</div>
 <div class="vtmfb">${corpo}${ed?'':'<small class="mut">🔒 Somente leitura: você não pode editar esta ficha.</small>'}</div>`;
 if(h===VT.mfH&&!w.hidden)return;VT.mfH=h;const sc=c.scrollTop;w.hidden=false;c.innerHTML=h;if(VT.esp&&window.espOculta)espOculta(c,f);c.scrollTop=sc;if(tab!='res'&&VT.mfQ)vtMfFiltra();vtUiAplica()}
function vtMfFiltra(){const c=$('vtmfc');if(!c)return;const q=norm(String(VT.mfQ||'').trim());c.querySelectorAll('.vtit').forEach(i=>i.hidden=!!q&&!i.dataset.nm.includes(q));
 c.querySelectorAll('.vtlista .vtpst').forEach(p=>p.hidden=!!q&&![...p.querySelectorAll('.vtit')].some(i=>!i.hidden))}
/* ---------- mini ficha ⇄ ficha padrão (VT.ui.fichaTipo lembra a última escolha neste navegador) ---------- */
function vtAbreFicha(t,tipo){const f=vtFicha(t);if(!f)return;
 if(tipo=='full'&&!FX.fichas.some(x=>x.id==f.id))tipo='mini';
 VT.sel=t.id;VT.ui.fichaTipo=tipo;vtUiSalva();
 if(tipo=='full'){if(window.vtMFExtraFecha)vtMFExtraFecha(t.id);if(VT.mf==t.id)VT.mf=null;vtPainel();vtMF();VTFW.abrir(f.id)}
 else{if(VTFW.estado(f.id))VTFW.fechar();VT.mf=t.id;VT.ui.mfMin=false;VT.mfH='';vtPainel();vtMF()}}
/* duplo clique no token: abre a última escolhida; com a ficha dele já aberta, troca; minimizada, só restaura */
function vtDuploToken(t){const f=vtFicha(t),cheia=VTFW.estado(f.id),w=$('vtmf'),ex=window.vtMFExtra&&vtMFExtra(t.id),princ=VT.mf==t.id&&w&&!w.hidden;
 const mini=princ||!!ex,miniMin=princ?VT.ui.mfMin:ex&&ex.mfMin;
 vtAbreFicha(t,cheia=='aberta'?'mini':mini&&!miniMin?'full':cheia=='min'?'full':mini?'mini':VT.ui.fichaTipo||'mini')}
/* usar um poder / lançar uma magia direto da mini-ficha (gasta PM; magias rolam o dano) */
function vtUsar(k){const [tipo,id]=k.split(':'),tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(!f)return;
 if(!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha.');return}
 const p=(tipo=='mag'?f.mag:tipo=='inv'?f.inv:f.pod).find(x=>x.id==id);if(!p)return;
 const fim=()=>{vtSync();VT.mfH='';vtMF()};
 if(tipo=='pod'&&typeof pdTem=='function'&&pdTem(p))return pdAbrir(f,p,fim);     /* poder com dano: janela de opções (js/fichas/poder-dano.js) */
 if(tipo=='inv'&&window.PP&&PP.tem(p))return PP.usar(f,p,fim);
 if(tipo=='mag')return mjLancar(f,p,fim);                 /* janela de lançar magia (aprimoramentos, PM, bônus, valor máximo, macros) */
 const g=gastarRec(f,p);if(g===false)return;
 toast(`${p.n}: ${g}`);
 fim()}
/* alças: clicar e segurar, depois arrastar */
function vtRsz(k,e){const x0=e.clientX,y0=e.clientY,U=VT.ui,w=$('vtmf'),fs0=+U.mfFs||11,W0=w?w.offsetWidth:280,H0=w?w.offsetHeight:300,P0=+U.panW||240;
 const mv=ev=>{const dx=ev.clientX-x0,dy=ev.clientY-y0;
  if(k=='fs')U.mfFs=Math.round(Math.min(22,Math.max(8,fs0+dx/16))*2)/2;
  else if(k=='mf'){U.mfW=Math.min(innerWidth-20,Math.max(200,W0+dx));U.mfH=Math.min(innerHeight-90,Math.max(140,H0+dy));U.mfMin=false}
  else if(k=='pan')U.panW=Math.min(480,Math.max(170,P0-dx));
  vtUiAplica()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);vtUiSalva()};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
function vtMFArrasta(e){const w=$('vtmf'),r=w.getBoundingClientRect(),pr=w.parentElement.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
 const mv=ev=>{const L=Math.min(Math.max(0,ev.clientX-dx-pr.left),Math.max(0,pr.width-80)),T=Math.min(Math.max(0,ev.clientY-dy-pr.top),Math.max(0,pr.height-40));w.style.left=L+'px';w.style.top=T+'px';w.style.maxHeight=Math.max(120,pr.height-T-8)+'px'},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up)}

/* ---------- painel lateral ---------- */
/* ---------- pastas aninhadas (pai) e minimizáveis (VT.ui.fc[id] = fechada) — cenas (tipo cn) e imagens (tipo bp) ---------- */
const vtPAz=(a,b)=>vtAz(a.nome||'',b.nome||'');
const vtPRaiz=(L,p)=>!p.pai||!L.some(q=>q.id==p.pai);
const vtPDesc=(L,id,alvo)=>{for(let k=alvo,n=0;k&&n<50;n++){if(k==id)return true;const q=L.find(x=>x.id==k);k=q&&q.pai}return false};   // alvo está dentro de id?
function vtPOpts(L,sel){const o=[],f=(p,d)=>{o.push(`<option value="${p.id}"${sel==p.id?' selected':''}>${'\u00a0\u00a0'.repeat(d)}📁 ${esc(p.nome)}</option>`);L.filter(q=>q.pai==p.id).sort(vtPAz).forEach(q=>f(q,d+1))};L.filter(p=>vtPRaiz(L,p)).sort(vtPAz).forEach(p=>f(p,0));return o.join('')}
function vtArvore(tipo,L,itens,pastaDe,render){const fc=VT.ui.fc||(VT.ui.fc={}),at=tipo=='cn'?'data-cnp':'data-bp',pre=tipo=='cn'?'pst':'bp';
 const cont=id=>itens.filter(x=>pastaDe(x)==id).length+L.filter(p=>p.pai==id).reduce((n,p)=>n+cont(p.id),0);
 const g=p=>{const fe=!!fc[p.id],fi=L.filter(q=>q.pai==p.id).sort(vtPAz),its=itens.filter(x=>pastaDe(x)==p.id);
  return `<div class="vtbg vtdz vtpf${fe?' fech':''}" ${at}="${p.id}" draggable="true" data-pf="${p.id}" title="Arraste a pasta para dentro de outra"><span class="vtbgn"><button class="vtpt" data-vtb="pf-tog" data-id="${p.id}" title="${fe?'Abrir':'Minimizar'} a pasta">${fe?'▸':'▾'} 📁 ${esc(p.nome)} <small>${cont(p.id)}</small></button><span class="vtpa">${tipo=='bp'?`<button data-vtb="arq-pasta" data-id="${p.id}" title="Importar imagens para esta pasta">📥</button>`:''}<button data-vtb="${pre}-sub" data-id="${p.id}" title="Nova pasta dentro desta">＋</button><button data-vtb="${pre}-ren" data-id="${p.id}" title="Renomear pasta">✎</button><button data-vtb="${pre}-del" data-id="${p.id}" title="Apagar pasta (o conteúdo sobe um nível)">🗑</button></span></span>${fe?'':fi.map(g).join('')+(its.map(render).join('')||(fi.length?'':'<small class="mut vtsolte">solte aqui</small>'))}</div>`};
 const sp=itens.filter(x=>!L.some(p=>p.id==pastaDe(x)));
 return L.filter(p=>vtPRaiz(L,p)).sort(vtPAz).map(g).join('')+`<div class="vtbg vtdz" ${at}="">${L.length?'<span class="vtbgn">🗂️ Sem pasta</span>':''}${sp.map(render).join('')||'<small class="mut vtsolte">solte aqui</small>'}</div>`}
/* ---------- faixas do topo: 🎬 Cenas e 🖼️ Mapas (mesmo estilo da bandeja de fichas) ---------- */
/* ordem da biblioteca de mapas (preferência deste aparelho); a lista salva continua na ordem de adição */
const VT_ORD={ad:'Adição (antigos primeiro)',rec:'Adição (recentes primeiro)',az:'Nome (A → Z)',za:'Nome (Z → A)'};
function vtBibOrd(L,o){const nm=(a,b)=>String(a.nome||'').localeCompare(String(b.nome||''),'pt',{numeric:true});
 return o=='az'?L.slice().sort(nm):o=='za'?L.slice().sort((a,b)=>nm(b,a)):o=='rec'?L.slice().reverse():L}
function vtCenasHtml(){const M=VT.mesa,cv=vtVerId(),C=VT.cena,U=VT.ui,ks=Object.keys(M.cenas).sort((a,b)=>vtAz(M.cenas[a].nome||'',M.cenas[b].nome||''));
 const chip=k=>{const c=M.cenas[k],at=k==M.ativa&&VT.cid;return `<div class="vtsc${k==cv?' on':''}" role="button" tabindex="0" draggable="true" data-cn="${k}" data-vtb="cn-ver" data-id="${k}" title="${at?'Os jogadores estão nesta cena · ':''}Clique para abrir · arraste para uma pasta · solte uma imagem aqui para mesclar"><span class="vtsci">${at?'📢':'🗺️'}</span><span class="vtbn"><b>${esc(c.nome||'Cena')}</b><small>${c.cam.length} mapa${c.cam.length==1?'':'s'} · ${VT.tokens.filter(t=>(t.cena||'c0')==k).length} tokens</small></span></div>`};
 const l=vtArvore('cn',M.pastas,ks,k=>M.cenas[k].pasta,chip);
 return `<div class="vtbh"><b>🎬 Cenas</b><button data-vtb="cn-nova">＋ Cena</button><button data-vtb="pst-nova">＋ Pasta</button><span class="vtsep"></span>
 <input data-vc="nome" type="text" maxlength="60" value="${esc(C.nome||'')}" placeholder="Nome da cena" aria-label="Nome da cena aberta">
 <select data-vc="pasta" aria-label="Pasta da cena"><option value="">🗂️ Sem pasta</option>${vtPOpts(M.pastas,C.pasta)}</select>
 ${VT.cid?(cv==M.ativa?'<small class="vtok">📢 Jogadores nesta cena</small>':'<button data-vtb="cn-ativa" class="pri">📢 Mostrar aos jogadores</button>'):''}<button data-vtb="cn-dup" title="Duplicar cena (regras e mapas, sem tokens)">⧉</button><button data-vtb="cn-del" title="Apagar cena e os tokens dela">🗑</button>
 <span class="grow"></span><button data-vtb="cen-min" title="${U.cenMin?'Mostrar':'Recolher'} a lista">${U.cenMin?'▾':'▴'}</button></div>
 <div class="vtbl">${l}</div>`}
function vtCamHtml(){const M=VT.mesa,C=VT.cena,U=VT.ui,S=C.cam.find(x=>x.id==VT.selCam),dS=S&&vtCamDim(S,C),tv=S&&vtTrav(S)?' disabled':'',marc=vtCamSel();
 const cams=C.cam.map((L,i)=>`<span class="vtcam${marc.includes(L)?' on':''}"><button class="vtcamn" data-vtb="cam-sel" data-id="${L.id}" title="Selecionar (ferramenta 🧩 Mapas) · Shift/Ctrl: marcar vários">🧩 ${esc(L.nome||'Mapa')}</button><button data-vtb="cam-trav" data-id="${L.id}" title="${L.trav?'Destravar':'Travar: não move nem muda de tamanho'}">${L.trav?'🔒':'🔓'}</button><button data-vtb="cam-up" data-id="${L.id}" title="Para a frente"${i==C.cam.length-1?' disabled':''}>▲</button><button data-vtb="cam-dn" data-id="${L.id}" title="Para trás"${i?'':' disabled'}>▼</button><button data-vtb="cam-del" data-id="${L.id}" title="Tirar da cena (continua na biblioteca)">✕</button></span>`).reverse().join('');
 const ed=marc.length>1?`<span class="vtcamed"><b>${marc.length} mapas marcados</b><button data-vtb="cam-delm" data-id="${S.id}" title="Tirar os marcados da cena (continuam na biblioteca) — atalho: Delete">✕ Tirar da cena</button></span>`:S?`<span class="vtcamed"><label>Larg.<input data-vl="w" type="number" step="0.5" min="0.5" value="${dS?+dS.w.toFixed(2):''}"${tv}></label><label>X<input data-vl="x" type="number" step="0.5" value="${S.x}"${tv}></label><label>Y<input data-vl="y" type="number" step="0.5" value="${S.y}"${tv}></label><button data-vtb="cam-orig" data-id="${S.id}" title="Tamanho original"${tv}>↺</button><button data-vtb="cam-fx" data-id="${S.id}" title="Espelhar"${tv}>⇋</button><button data-vtb="cam-del" data-id="${S.id}" title="Tirar da cena (continua na biblioteca) — atalho: Delete">✕ Tirar da cena</button></span>`:'';
 const card=b=>{const u=vtSrc(b.src);return `<div class="vtmc" draggable="true" data-bib="${b.id}" title="${esc(b.nome||'')} — arraste para o mapa, para uma cena (🎬) ou para uma pasta">${u?`<img src="${esc(u)}" alt="" draggable="false">`:'<span class="vtmci">🖼️</span>'}<small>${esc(b.nome||'Mapa')}</small><span class="vtbia"><button data-vtb="bib-add" data-id="${b.id}" title="Pôr na cena aberta">＋</button><button data-vtb="bib-del" data-id="${b.id}" title="Tirar da biblioteca">✕</button></span></div>`};
 const bp=M.bpastas,lib=M.bib.length||bp.length?vtArvore('bp',bp,vtBibOrd(M.bib,U.bibOrd),b=>b.pasta,card):'<span class="mut vtbvz">Arraste pastas ou imagens do computador para cá — as pastas são criadas com os mesmos nomes. Depois arraste a imagem para o mapa ou para uma cena.</span>';
 return `<div class="vtbh"><b>🖼️ Mapas</b><button data-vtb="arq-bg">📁 Do aparelho</button><button data-vtb="bib-link">🔗 Link</button><button data-atlas="por" title="Colocar um mapa de Arton na cena">🌍 Atlas</button><button data-vtb="bp-nova">＋ Pasta</button><button data-vtb="arq-dir" title="Importar uma pasta do aparelho com as imagens e subpastas">📂 Importar pasta</button>
  <select data-vtord aria-label="Ordenar os mapas" title="Ordenar os mapas">${Object.entries(VT_ORD).map(([v,l])=>`<option value="${v}"${(U.bibOrd||'ad')==v?' selected':''}>${l}</option>`).join('')}</select>
 <label class="chk"><input type="checkbox" data-vc="camTrav"${C.camTrav?' checked':''}> 🔒 Travar mapas da cena</label><small class="mut" title="Arraste a imagem para o mapa ou para uma cena (no celular: segure e arraste). ✕ em “Nesta cena” tira o mapa da cena sem apagar. 🧩 Mapas (M) move e redimensiona; Shift/Ctrl + clique ou laço marca vários.">Solte pastas ou imagens aqui · arraste para o mapa ou uma cena</small>
 <span class="grow"></span><button data-vtb="map-min" title="${U.mapMin?'Mostrar':'Recolher'} a lista">${U.mapMin?'▾':'▴'}</button></div>
 ${cams?`<div class="vtbh vtcamr"><small class="mut">Nesta cena:</small>${cams}${ed}</div>`:''}<div class="vtbl">${lib}</div>`}
function vtCenBand(){const b=$('vtcen'),m=$('vtmapb'),gm=VT.gm||!VT.cid,U=VT.ui;if(!b||!m)return;
 const bc=$('vtcenb'),mb=$('vtmapbb');if(bc){bc.hidden=!gm;bc.setAttribute('aria-pressed',!!U.cen)}if(mb){mb.hidden=!gm;mb.setAttribute('aria-pressed',!!U.mapb)}
 const put=(el,on,f,min)=>{el.hidden=!(gm&&on);if(el.hidden){el._h='';return}el.classList.toggle('min',!!min);const a=document.activeElement;
  if(VT.cnDrag||VT.bibDrag||VT.pfDrag||(el.contains(a)&&a.matches('input,select')))return;const h=f();if(el._h===h)return;el._h=h;
  const sc=[...el.querySelectorAll('.vtbl')].map(x=>x.scrollLeft);el.innerHTML=h;el.querySelectorAll('.vtbl').forEach((x,i)=>x.scrollLeft=sc[i]||0)};
 put(b,U.cen,vtCenasHtml,U.cenMin);put(m,U.mapb,vtCamHtml,U.mapMin)}
function vtCenaAcao(a,id){const M=VT.mesa,C=VT.cena,cv=vtVerId(),ok=()=>{vtSalvaC();vtPainel();vtDraw()};
 if(a=='cn-ver')return vtVer(id);
 if(a=='pf-tog'){const fc=VT.ui.fc||(VT.ui.fc={});fc[id]=!fc[id];vtUiSalva();vtCenBand();return}
 if(a=='cn-nova'){const n=prompt('Nome da nova cena:','Cena '+(Object.keys(M.cenas).length+1));if(n==null)return;const k=vtUid();M.cenas[k]=Object.assign(vtCena0(),{nome:n.trim().slice(0,60)||'Cena',pasta:C.pasta||'',m:C.m,diag:C.diag,diag2:C.diag2,bgc:C.bgc});vtVer(k);vtSalvaC();return}
 if(a=='cn-dup'){const k=vtUid(),c=JSON.parse(JSON.stringify(C));c.nome=(c.nome||'Cena')+' (cópia)';c.ini={on:false,l:[],t:null,r:1};c.cam.forEach(L=>L.id=vtUid());M.cenas[k]=c;vtVer(k);vtSalvaC();toast('⧉ Cena duplicada (regras e mapas; os tokens ficam na original).');return}
 if(a=='cn-ativa'){M.ativa=cv;ok();toast('📢 Os jogadores agora veem: '+(C.nome||'Cena'));return}
 if(a=='cn-del'){if(Object.keys(M.cenas).length<2){toast('Precisa haver pelo menos uma cena.');return}if(!confirm(`Apagar a cena "${C.nome}" e os tokens dela?`))return;
  const T=vtToks();T.forEach(x=>{if(VT.cid)NV.sb.from('vtt_tokens').delete().eq('id',x.id).then(r=>r.error&&vtErro(r.error))});VT.tokens=VT.tokens.filter(x=>!T.includes(x));
  delete M.cenas[cv];if(!M.cenas[M.ativa])M.ativa=Object.keys(M.cenas)[0];vtVer(M.ativa);vtSalvaC();return}
 if(a=='pst-nova'){const n=prompt('Nome da pasta de cenas:');if(n&&n.trim()){M.pastas.push({id:vtUid(),nome:n.trim().slice(0,40)});ok()}return}
 const P=M.pastas.find(x=>x.id==id);
 if(a=='pst-ren'&&P){const n=prompt('Novo nome da pasta:',P.nome);if(n&&n.trim()){P.nome=n.trim().slice(0,40);ok()}return}
 if(a=='pst-sub'&&P){const n=prompt('Nome da pasta dentro de “'+P.nome+'”:');if(n&&n.trim()){M.pastas.push({id:vtUid(),nome:n.trim().slice(0,40),pai:P.id});VT.ui.fc[P.id]=false;vtUiSalva();ok()}return}
 if(a=='pst-del'&&P){if(!confirm(`Apagar a pasta "${P.nome}"? As cenas e subpastas dela sobem um nível.`))return;const up=P.pai||'';M.pastas.forEach(x=>{if(x.pai==P.id)x.pai=up});M.pastas.splice(M.pastas.indexOf(P),1);Object.values(M.cenas).forEach(x=>{if(x.pasta==P.id)x.pasta=up});ok();return}
 const L=C.cam.find(x=>x.id==id),i=C.cam.indexOf(L);
 if(a=='cam-sel'){if(VT.cliqueMod)vtCamAlterna(id);else{VT.selCam=id;vtCamMarca([id])}vtFerr('mapa');vtPainel();return}
 if(L&&a=='cam-trav'){L.trav=!L.trav;ok();return}
 if(L&&(a=='cam-up'||a=='cam-dn')){const j=i+(a=='cam-up'?1:-1);if(j>=0&&j<C.cam.length){[C.cam[i],C.cam[j]]=[C.cam[j],C.cam[i]];ok()}return}
 if(a=='cam-delm'){const fora=vtCamSel();if(fora.length){vtCamDesfaz(C,fora.map(x=>vtCamFoto(C,x)));C.cam=C.cam.filter(x=>!fora.includes(x));vtCamMarca([]);ok();toast('🧩 '+fora.length+' mapas tirados da cena — continuam na biblioteca (arraste de volta quando quiser).')}return}
 if(L&&a=='cam-del'){const fora=[L];vtCamDesfaz(C,[vtCamFoto(C,L)]);C.cam=C.cam.filter(x=>!fora.includes(x));vtCamMarca(VT.selCams.filter(x=>C.cam.some(y=>y.id==x)));ok();toast('🧩 '+(fora.length>1?fora.length+' mapas tirados da cena — continuam':(L.nome||'Mapa')+' tirado da cena — continua')+' na biblioteca (arraste de volta quando quiser).');return}
 if(L&&!vtTrav(L)&&a=='cam-orig'){L.w=0;ok();return}
 if(L&&!vtTrav(L)&&a=='cam-fx'){L.fx=!L.fx;ok();return}
 const b=M.bib.find(x=>x.id==id);
 if(a=='bib-add'&&b)return vtCamAdd(b);
 if(a=='bib-link'){const u=(prompt('Link da imagem do mapa (https://…):')||'').trim();if(!u)return;if(!/^https?:\/\//i.test(u)){toast('Use um link que comece com https://');return}let n='Mapa';try{n=decodeURIComponent(u.split('?')[0].split('/').pop()).replace(/\.[^.]+$/,'')||n}catch(e){}vtCamAdd(vtBibAdd(M,u,n));return}
 if(a=='bp-nova'){const n=prompt('Nome da pasta de imagens:');if(n&&n.trim()){M.bpastas.push({id:vtUid(),nome:n.trim().slice(0,40)});ok()}return}
 const BP=M.bpastas.find(x=>x.id==id);
 if(a=='bp-ren'&&BP){const n=prompt('Novo nome da pasta:',BP.nome);if(n&&n.trim()){BP.nome=n.trim().slice(0,40);ok()}return}
 if(a=='bp-sub'&&BP){const n=prompt('Nome da pasta dentro de “'+BP.nome+'”:');if(n&&n.trim()){M.bpastas.push({id:vtUid(),nome:n.trim().slice(0,40),pai:BP.id});VT.ui.fc[BP.id]=false;vtUiSalva();ok()}return}
 if(a=='bp-del'&&BP){if(!confirm(`Apagar a pasta "${BP.nome}"? As imagens e subpastas dela sobem um nível.`))return;const up=BP.pai||'';M.bpastas.forEach(x=>{if(x.pai==BP.id)x.pai=up});M.bpastas.splice(M.bpastas.indexOf(BP),1);M.bib.forEach(x=>{if(x.pasta==BP.id)x.pasta=up});ok();return}
 if(a=='bib-del'&&b){if(vtUsada(b.src)&&!confirm('Este mapa está em alguma cena. Tirar só da biblioteca? (as cenas continuam com ele)'))return;M.bib=M.bib.filter(x=>x!=b);ok()}}
/* setas do painel: movem as IMAGENS dos mapas da cena (a grade e os tokens ficam parados); passo pequeno = 1/10 de quadrado; segurar repete. Mapas travados não andam. */
function vtPan(a){if(!(VT.gm||!VT.cid))return;const C=VT.cena,st=.1,dx=a=='pan-l'?-st:a=='pan-r'?st:0,dy=a=='pan-u'?-st:a=='pan-d'?st:0;let n=0;
 C.cam.forEach(L=>{if(vtTrav(L))return;L.x=+(L.x+dx).toFixed(3);L.y=+(L.y+dy).toFixed(3);n++});
 if(!n){if(!VT.panAv){VT.panAv=1;setTimeout(()=>VT.panAv=0,2500);toast(C.cam.length?'🔒 Os mapas estão travados.':'Não há mapas nesta cena.')}return}
 vtSalvaC();vtDraw()}
/* aumentar/diminuir a grade = muda a escala dos mapas da cena em relação a ela (k>1: quadrado maior, mapa menor em quadrados); tokens ficam nos mesmos quadrados */
function vtGridEsc(k){const C=VT.cena,r=$('vtcv').getBoundingClientRect(),S=vtS(),cx=(r.width/2-VT.px)/S,cy=(r.height/2-VT.py)/S;
 C.cam.forEach(L=>{const d=vtCamDim(L,C);const w=d?d.w:(L.w>0?L.w:0);if(!(w>0))return;L.w=Math.max(.5,+(w/k).toFixed(3));L.x=+(cx+(L.x-cx)/k).toFixed(3);L.y=+(cy+(L.y-cy)/k).toFixed(3)});
 vtSalvaC();vtDraw();toast(C.cam.length?'▣ Grade ajustada ao mapa':'Não há mapas nesta cena para ajustar à grade.')}
/* token ligado a uma ficha que ainda não tem imagem: usa o retrato da ficha (tenta de novo se o retrato mudar) */
function vtImgAuto(){VT.imgT=VT.imgT||{};for(const t of VT.tokens){if(!t.char||t.imgF===false||!vtPode(t))continue;const f=vtFicha(t);if(!f||!f.img)continue;const k=vtImgKey(f);if(t.imgK===k||VT.imgT[t.id]===k)continue;VT.imgT[t.id]=k;vtPuxaImg(f,t)}}
function vtPainel(soft){try{vtImgAuto()}catch(e){}vtIniHtml(soft);vtMF(soft);vtBand();vtCenBand();const p=$('vtpan');if(!p)return;if(soft&&p.contains(document.activeElement)&&document.activeElement.matches('input,select'))return;
 const t=VT.tokens.find(x=>x.id==VT.sel),C=VT.cena,ed=VT.gm||!VT.cid,fs=vtFichas();let h='<div class="vtph"><b>🎭 Painel</b><button data-vtb="painel" title="Minimizar o painel (reabrir em ☰ Painel)">»</button></div>';
 const tt=$('vttit');if(tt)tt.textContent=(VT.tit||'Mesa tática')+' · '+(C.nome||'Cena');
 const fal=vtFaltam();if(fal.length)h+=`<div class="vts vtaviso">🖼️ Esta cena usa ${fal.length>1?fal.length+' imagens guardadas':'uma imagem guardada'} só no aparelho do mestre. ${VT.cid&&!VT.gm?`⏳ Pedindo ao mestre${VT.bgProg?` — recebendo ${VT.bgProg}%`:'…'} <small>(vem direto pela conexão em tempo real, sem ser gravada no servidor; o mestre precisa estar com o VTT aberto).</small> Ou escolha você mesmo o arquivo:`:'Escolha o arquivo de novo:'} ${fal.map(k=>{const L=C.cam.find(x=>x.src==k);return `<button data-vtb="arq-bgre" data-id="${esc(k)}">📁 ${esc(L&&L.nome||'arquivo')}</button>`}).join('')}</div>`;
 if(t&&vtFicha(t)){h+=`<div class="vts"><div class="vtsh"><b>🎭 ${esc(t.nome||'Token')}</b></div><small class="vtlig">🔗 Os dados deste token ficam na mini-ficha (aba 🎭 Token).</small><div class="vtbt"><button data-vtb="mf">📜 Abrir mini-ficha</button>${vtPode(t)?'<button data-vtb="apagar" title="Tira só o token do mapa; a ficha continua guardada (Del)">🗑 Remover token</button>':''}</div></div>`}
 else if(t){const am=!!(window.vtAmTem&&vtAmTem(t)),pd=vtPode(t),lig=!!vtFicha(t),dis=pd?'':' disabled',f=(k,l,ty,ex,bl)=>`<label>${l}<input data-vt="${k}" type="${ty||'number'}" value="${esc(t[k]==null?'':t[k])}" ${ex||''}${pd&&!bl?'':' disabled'}></label>`;
  const donos=VT.cid&&VT.gm&&typeof NV!='undefined'?`<label>Dono (move o token)<select data-vt="owner"><option value="">— ninguém (só mestre) —</option>${Object.keys(NV.perfis||{}).map(u=>`<option value="${u}"${t.owner==u?' selected':''}>${esc(nvNome(u))}</option>`).join('')}</select></label>`:'';
  const mn=!!VT.ui.tokMin;h+=`<div class="vts${mn?' min':''}"><div class="vtsh"><b>🎭 ${esc(t.nome||'Token')}</b>${mn&&t.pvm>0?`<small>PV ${t.pv}/${t.pvm}${t.pvt>0?` +${t.pvt}`:''}${t.pmm>0?` · PM ${t.pm}/${t.pmm}${t.pmt>0?` +${t.pmt}`:''}`:''}</small>`:''}<button data-vtb="tok-min" title="${mn?'Expandir':'Minimizar'} o token">${mn?'▸':'▾'}</button></div>${lig?'<small class="vtlig">🔗 PV/PM sincronizados com a ficha</small>':''}${am?'<div class="vtbt"><button data-vtam="mini">📜 Mini ficha</button></div>':''}${f('nome','Nome','text')}
  <div class="vtg vtg3">${am?'':`${vtVe(t)||!(t.hPV||t.hN)?f('pv','PV')+f('pvm','PV máx.','number','',lig):''}${vtVe(t)||!(t.hPM||t.hN)?f('pm','PM')+f('pmm','PM máx.','number','',lig):''}${vtVe(t)||!(t.hPV||t.hN)?f('pvt','PV temp.','number','min="0"'):''}${vtVe(t)||!(t.hPM||t.hN)?f('pmt','PM temp.','number','min="0"'):''}${vtVe(t)||!t.hDef?f('def','Defesa','number','',lig):''}${f('desl','Desloc. (m)','number','step="1.5" min="0"',lig)}${f('deslV','Voo (m)','number','step="1.5" min="0"',lig)}${f('deslN','Nado (m)','number','step="1.5" min="0"',lig)}`}${f('ini','Iniciativa')}</div>
  <div class="vtg"><label>Tamanho (q)<input data-vt="tam" type="number" step="0.5" min="0.5" max="10" value="${t.tam}"${dis}></label>${f('cor','Cor','color')}</div>
  <label>Ficha vinculada<select data-vt="char"${dis}><option value="">— nenhuma —</option>${vtOpts(fs,t.char)}</select></label>
  ${am?'':`<div class="vtg"><label>Valor<input id="vtdelta" type="number" min="0" value="1"${dis}></label><label>Em<select id="vtalvo"><option value="pv">PV</option><option value="pm">PM</option><option value="pvt">PV temp.</option><option value="pmt">PM temp.</option></select></label></div>
  <div class="vtbt"><button data-vtb="dano"${dis}>💥 Dano</button><button data-vtb="cura"${dis}>💚 Cura</button></div>`}
  <div class="vtbt">${lig?'<button data-vtb="mf">📜 Mini-ficha</button><button data-vtb="ficha">↻ Da ficha</button>':''}${ed?'<button data-vtb="ini-add1">⚔️ À iniciativa</button>':''}</div>
  ${vtNomeUI(t,pd)}${ed?`<label class="chk" title="Tecla H com o token selecionado"><input type="checkbox" data-vt="oculto"${t.oculto?' checked':''}> 🙈 Ocultar o token dos jogadores (H)</label>${vtOcultaUI(t)}`:''}${VT.cid&&VT.gm&&!t.owner?`<label class="chk" title="Token sem dono (ameaça ou criado por você): só aceita dano/cura dos jogadores se você liberar. Tokens de outros jogadores (aliados) já aceitam."><input type="checkbox" data-vt="pvLivre"${t.pvLivre?' checked':''}> 💥 Jogadores podem aplicar dano/cura neste token</label>`:''}${donos}
  ${pd?'<div class="vtbt"><button data-vtb="dup" title="Cria uma cópia (Ctrl+D)">⧉ Duplicar token</button></div>':''}${ed||pd?'<div class="vtbt"><button data-vtb="apagar">🗑 Remover token</button></div>':''}</div>`}
 else h+='<p class="mut vtvazio">Clique num token para editar. Arraste para mover (a régua mostra o deslocamento). Duplo clique abre a ficha, se ele tiver ficha.</p>';
 h+=`<details class="vts" id="vtgrd"${VT.mgAberta===false?'':' open'}><summary>🧭 Mapa e grade</summary>
  ${ed?`<div class="vtpad" role="group" aria-label="Mover a imagem do mapa"><span></span><button data-vtb="pan-u" title="Mover a imagem do mapa para cima (segure para repetir)" aria-label="Mapa para cima">▲</button><span></span><button data-vtb="pan-l" title="Mover a imagem do mapa para a esquerda" aria-label="Mapa para a esquerda">◀</button><button data-vtb="zcentro" title="Recentralizar a vista (zoom 100%)" aria-label="Centralizar">⌂</button><button data-vtb="pan-r" title="Mover a imagem do mapa para a direita" aria-label="Mapa para a direita">▶</button><span></span><button data-vtb="pan-d" title="Mover a imagem do mapa para baixo" aria-label="Mapa para baixo">▼</button><span></span></div>`:''}
  ${ed?`<div class="vtbt"><button data-vtb="grid-menos" title="Diminuir o quadrado da grade (os mapas da cena aumentam em relação a ela)">▫ Grade −</button><button data-vtb="grid-mais" title="Aumentar o quadrado da grade (os mapas da cena diminuem em relação a ela)">▣ Grade +</button></div>
  ${ed?`<label>Luz ambiente<select data-vc="amb">${Object.entries(VT_AMB).map(([v,a])=>`<option value="${v}"${(C.amb||'')==v?' selected':''}>${a[0]}</option>`).join('')}</select></label><div class="vtg"><label>Força do filtro<input data-vc="ambF" type="range" min="10" max="100" step="5" value="${vtN(C.ambF,70)}"></label><label>Cor personalizada<input data-vc="ambC" type="color" value="${/^#[0-9a-f]{6}$/i.test(C.ambC)?C.ambC:'#ff4a3d'}"></label></div>`:''}
  <label class="chk"><input type="checkbox" data-vc="grade"${C.grade?' checked':''}> Mostrar grade</label>
  <div class="vtg vtg3"><label>Cor<input data-vc="gc" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(C.gc)?C.gc:'#969bc8')}"></label><label>Espessura<input data-vc="gw" type="number" step="0.5" min="0.5" max="8" value="${esc(C.gw)}"></label><label>Opac. %<input data-vc="ga" type="number" step="5" min="5" max="100" value="${esc(C.ga)}"></label></div>`:''}</details>`;
 if(ed){const o=(k,l,ty,ex)=>`<label>${l}<input data-vc="${k}" type="${ty||'number'}" value="${esc(C[k])}" ${ex||''}></label>`;
  h+=`<details class="vts" id="vtcena"${VT.cenaAberta?' open':''}><summary>📏 Regras de medida e grade</summary>
  <div class="vtg">${o('bgc','px da imagem por quadrado (tamanho inicial dos mapas)','number','min="5"')}${o('m','Metros por quadrado','number','step="0.1" min="0.1"')}</div>
  <label>Diagonal<select data-vc="diag">${[['1','Conta 1 quadrado'],['alt','Alternada (1, 2, 1…)'],['euc','Distância real']].map(([v,l])=>`<option value="${v}"${C.diag==v?' selected':''}>${l}</option>`).join('')}</select></label>
  <div class="vtg"><label>Cone<select data-vc="cone">${[[53,'Largura = comprimento (53°)'],[90,'90°'],[60,'60°']].map(([v,l])=>`<option value="${v}"${C.cone==v?' selected':''}>${l}</option>`).join('')}</select></label>${o('lw','Largura da linha (q)','number','step="0.5" min="0.5"')}</div>
  <label class="chk" title="Vale só para arrastar tokens; régua, círculo, cone etc. não mudam"><input type="checkbox" data-vc="diag2"${C.diag2?' checked':''}> Diagonal custa o dobro ao mover token</label>
  <div class="vtbt"><button data-vtb="limpar-tudo">🧹 Remover todos os tokens</button></div></details>`}
 const pc=$('vtpanc'),sc=pc.scrollTop;pc.innerHTML=h;pc.scrollTop=sc;const dg=$('vtgrd');if(dg)dg.addEventListener('toggle',()=>VT.mgAberta=dg.open);const dt=$('vtcena');if(dt)dt.addEventListener('toggle',()=>VT.cenaAberta=dt.open);
 const fsel=$('vtfic');if(fsel)fsel.innerHTML='<option value="">📜 Token da ficha…</option>'+vtOpts(fs,'')}
function vtAplica(k,v,id){const t=VT.tokens.find(x=>x.id==(id||VT.sel));if(!t||!(vtPode(t)||((k=='pv'||k=='pvt')&&vtPodePV(t))))return;
 if(['pv','pvm','pvt','pm','pmm','pmt','def','desl','deslV','deslN'].includes(k))v=vtN(v,0);if(k=='pvt'||k=='pmt')v=Math.max(0,v);else if(k=='ini')v=v===''||v==null?null:vtN(v,0);else if(k=='tam')v=Math.max(.5,Math.min(10,Math.round(vtN(v,1)*2)/2));else if(k=='oculto'||k=='pvLivre'||k=='hN'||k=='hNome'||k=='hPV'||k=='hPM'||k=='hDef')v=!!v;else if(k=='owner')v=v||null;
 t[k]=v;if(k=='img')t.imgF=false;   // imagem própria: o token deixa de acompanhar a ficha (botão “Da ficha” volta a ligar)
 if(k=='char'){const f=vtFicha(t);delete VT.vis[t.id];if(f){vtDaFicha(f,t);vtPush(t);if(!t.img)vtPuxaImg(f,t)}}
 if(k=='pv'||k=='pm'||k=='pvt'||k=='pmt')vtPush(t);
 if(k=='tam'){t.x=vtEnc(t.x,t.tam);t.y=vtEnc(t.y,t.tam);vtMov(t,true)}
 vtSalvaT(t);vtDraw();if(k=='ini'||k=='char'||k=='nome'||k=='tam'||k=='oculto'||k=='hN'||k=='hNome'||k=='hPV'||k=='hPM'||k=='hDef')vtPainel(true);
 if(k=='nome'||k=='tam'){const h=$('vtpan').querySelector('.vts b');if(h)h.textContent='🎭 '+(t.nome||'Token')}}
function vtAcao(a,id){const t=VT.tokens.find(x=>x.id==VT.sel),gm=vtGmI();
 if(a=='cenb'||a=='mapb'){const k=a=='cenb'?'cen':'mapb';VT.ui[k]=!VT.ui[k];vtUiSalva();vtCenBand();return}
 if(a=='cen-min'||a=='map-min'){const k=a=='cen-min'?'cenMin':'mapMin';VT.ui[k]=!VT.ui[k];vtUiSalva();vtCenBand();return}
 if(a=='tok-min'){VT.ui.tokMin=!VT.ui.tokMin;vtUiSalva();vtPainel();return}
 if(a=='dup'){const o=VT.tokens.find(x=>x.id==VT.sel);if(o)vtDup(o);return}
 if(a=='band-pasta'){vtPastaDlg();return}
 if(a=='band-fold'){const fc=VT.ui.fcb||(VT.ui.fcb={});if(fc[id])delete fc[id];else fc[id]=true;VT.bandH='';vtBand();vtUiSalva();return}
 if(a=='band-mv'){vtMvDlg(id);return}
 if(a=='band-min'){VT.ui.bandMin=!VT.ui.bandMin;VT.bandH='';vtUiAplica();vtBand();vtUiSalva();return}
 if(a=='mf-rm'){RMOD.on=!RMOD.on;try{localStorage.setItem('arton_rmod',RMOD.on?'1':'0')}catch(_){}VT.mfH='';vtMF();toast(RMOD.on?'Janela de modificadores ligada':'Janela desligada: os cliques rolam direto');return}
 if(a=='mf-min'){VT.ui.mfMin=!VT.ui.mfMin;VT.mfH='';vtMF();vtUiSalva();return}
 if(a=='mf-tab'){VT.ui.mfTab=id;VT.mfQ='';VT.mfH='';vtMF();const c=$('vtmfc');if(c)c.scrollTop=0;vtUiSalva();return}
 if(a=='mf-fs+'||a=='mf-fs-'){VT.ui.mfFs=Math.min(22,Math.max(8,(+VT.ui.mfFs||11)+(a=='mf-fs+'?.5:-.5)));vtUiAplica();vtUiSalva();return}
 if(a=='mf-chat'){vtChatMF(id);return}
 if(a=='mf-usar'){vtUsar(id);return}
 if(a=='mf-ct+'||a=='mf-ct-'){vtCtMais(id,a=='mf-ct+'?1:-1);return}
 if(a=='mf-mac'){const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk),m=f&&(f.macros||[]).find(x=>x.id==id);if(m){
   if(mcTemCusto(m)&&!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha (a macro gasta recursos).');return}
   try{mcRodar(f,derive(f),m)}catch(e){toast('Não consegui rolar esta macro.')}
   if(mcTemCusto(m)){vtSync();VT.mfH='';vtMF()}}return}   // gasta PM/PV/contadores (temporários primeiro) e atualiza a mini-ficha
 if(/^(cn|cam|bib|pst|bp|pf)-/.test(a)){if(vtGmI())vtCenaAcao(a,id);return}
 if(a=='arq-dir'){const i=document.createElement('input');i.type='file';i.multiple=true;i.webkitdirectory=true;
  i.onchange=()=>vtImportaMapas([...i.files].map(file=>({file,cam:(file.webkitRelativePath||'').split('/').slice(0,-1)})),'');i.click();return}
 if(a=='arq-pasta'){const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='image/*';
  i.onchange=()=>vtImportaMapas([...i.files].map(file=>({file,cam:[]})),id);i.click();return}
 if(a.startsWith('arq-')){VT.arq=a.slice(4);VT.arqK=id;$('vtfile').multiple=VT.arq=='bg';$('vtfile').click();return}
 if(a=='ini-abrir'){if(!gm)return;const I=vtIni();I.on=!I.on;vtIniSalva();return}
 if(a.startsWith('ini-')){if(!gm)return;const I=vtIni();
  if(a=='ini-add1'){const L=window.VX&&VX.selecionados?VX.selecionados():t?[t]:[];if(L.length)vtIniAdd(L.map(x=>x.id));else toast('Selecione um token primeiro.')}
  else if(a=='ini-todos')vtIniAdd(vtToks().map(x=>x.id));
  else if(a=='ini-prox')vtIniTurno(1);else if(a=='ini-ant')vtIniTurno(-1);else if(a=='ini-rp')vtIniRodada(1);else if(a=='ini-rm')vtIniRodada(-1);
  else if(a=='ini-rolar')vtIniRola();else if(a=='ini-ord')vtIniOrdena();
  else if(a=='ini-turno'){I.t=id;vtIniSalva()}else if(a=='ini-esq')vtIniMove(id,-1);else if(a=='ini-dir')vtIniMove(id,1);
  else if(a=='ini-rem'){I.l=I.l.filter(x=>x!=id);if(I.t==id)I.t=I.l[0]||null;vtIniSalva()}
  else if(a=='ini-fim'){if(confirm('Encerrar o combate e limpar a iniciativa?')){VT.cena.ini={on:false,l:[],t:null,r:1};vtIniSalva()}}
  return}
 if(a=='mf-x'){VT.mf=null;vtMF();return}
 if(a=='mf'){VT.mf=VT.sel;vtMF();return}
 if(a=='mf-full'){const tk=VT.tokens.find(x=>x.id==VT.mf);if(tk)vtAbreFicha(tk,'full');return}
 if(a=='mf-atr'||a=='mf-per'||a=='mf-atq'){const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(f)vtRola(tk,f,a.slice(3),id);return}
 if(a=='limpar-tudo'){if(!confirm('Remover TODOS os tokens desta cena?'))return;const T=vtToks();T.forEach(x=>{if(VT.cid)NV.sb.from('vtt_tokens').delete().eq('id',x.id).then(r=>r.error&&vtErro(r.error))});VT.tokens=VT.tokens.filter(x=>!T.includes(x));VT.sel=null;VT.cena.ini={on:false,l:[],t:null,r:1};vtSalvaC();vtLocalSalvaSeLocal();vtPainel();vtDraw();return}
 if(!t)return;
 if(a=='flip'){if(vtPode(t)){t.fx=!t.fx;vtSalvaT(t,true);vtDraw()}return}
 if(a=='dano'||a=='cura'){const al=$('vtalvo').value,n=Math.abs(vtN($('vtdelta').value,0));
  if(al=='pvt'||al=='pmt'){t[al]=vtN(t[al],0);if(a=='dano')t[al]=Math.max(0,t[al]-n);else{t[al]=Math.max(t[al],n);toast('Temporários não se acumulam: vale o maior valor')}}   // dar temporários = fica com o maior
  else{const mx=al=='pv'?t.pvm:t.pmm,tk=al+'t';
   if(a=='dano'){const ab=Math.min(vtN(t[tk],0),n);t[tk]=vtN(t[tk],0)-ab;t[al]-=n-ab}   // dano gasta os temporários primeiro
   else t[al]=mx>0?Math.min(mx,t[al]+n):t[al]+n}vtPush(t);vtSalvaT(t,true);vtPainel();vtDraw();return}
 if(a=='ficha'){const f=vtFicha(t);if(f){vtDaFicha(f,t);delete VT.vis[t.id];vtSalvaT(t,true);vtPainel();vtDraw();toast('Token atualizado pela ficha')}return}
 if(a=='img-ficha'){const f=vtFicha(t);if(f){if(f.img){t.imgK='';vtPuxaImg(f,t);toast('Token usando a imagem da ficha (acompanha zoom e posição)')}else toast('Esta ficha não tem imagem.')}return}
 if(a=='apagar'){if(!vtPode(t))return;if(!gm&&VT.cid&&!confirm('Remover o token "'+vtNm(t)+'" do mapa? A ficha não é apagada.'))return;
  VT.tokens=VT.tokens.filter(x=>x.id!=t.id);VT.sel=null;if(VT.mf==t.id)VT.mf=null;const I=vtIni();if(I.l.includes(t.id)&&gm){I.l=I.l.filter(x=>x!=t.id);if(I.t==t.id)I.t=I.l[0]||null;vtSalvaC()}
  if(VT.cid)NV.sb.from('vtt_tokens').delete().eq('id',t.id).then(r=>{if(r.error){vtErro(r.error);vtCarrega()}});else vtLocalSalva();vtPainel();vtDraw()}}
const vtLocalSalvaSeLocal=()=>{if(!VT.cid)vtLocalSalva()};

/* ---------- abrir / fechar ---------- */
function vtMontar(){if($('vtt'))return;const d=document.createElement('div');d.id='vtt';d.hidden=true;
 d.innerHTML=`<div class="vtbar"><b class="vtlogo">🗺️ <span id="vttit">Mesa tática</span></b><select id="vtctx" aria-label="Trocar de mesa: pessoal ou campanha" title="Trocar entre a sua mesa pessoal e as mesas das suas campanhas" hidden></select>
 <div class="vtferr" role="group" aria-label="Ferramentas">${[['sel','🖐 Mover','Selecionar e mover (V)'],['regua','📏 Régua','Medir distância (R)'],['circ','⭕ Círculo','Círculo/esfera (C)'],['cone','📐 Cone','Cone (K)'],['linha','➖ Linha','Linha (L)'],['quad','⬜ Quadrado','Quadrado/cubo (Q)'],['ping','📍 Ping','Ping: clique no mapa (tecla Z no cursor; mestre + Shift leva a vista de todos)'],['mapa','🧩 Mapas','Mover e redimensionar os mapas da cena (M) — só o mestre']].map(([k,l,t])=>`<button data-vtf="${k}" title="${t}" aria-pressed="${k=='sel'}"><span class="vti">${l.split(' ')[0]}</span><span class="vtl"> ${l.split(' ').slice(1).join(' ')}</span></button>`).join('')}</div>
 <button data-vtb="novo">＋<span class="vtl"> Token</span></button><select id="vtfic" aria-label="Criar token a partir de uma ficha"></select>
 <button data-vtb="ini-abrir" id="vtinib" aria-pressed="false" title="Mostrar/ocultar a iniciativa">⚔️<span class="vtl"> Iniciativa</span></button>
 <button data-vtb="cenb" id="vtcenb" aria-pressed="true" title="Mostrar/ocultar as cenas (só mestre)">🎬<span class="vtl"> Cenas</span></button><button data-vtb="mapb" id="vtmapbb" aria-pressed="true" title="Mostrar/ocultar a biblioteca de mapas (só mestre)">🖼️<span class="vtl"> Mapas</span></button>
 <button data-vtb="band" id="vtbandb" aria-pressed="true" title="Mostrar/ocultar a bandeja de fichas (arraste para o mapa)">📜<span class="vtl"> Fichas</span></button>
 <button id="vtatlasb" data-atlas="ver" title="Ver o Mapa de Arton">🌍<span class="vtl"> Atlas</span></button>
 <button data-vtb="jukebox" title="Jukebox da mesa (música, ambiência e efeitos)">🎵<span class="vtl"> Jukebox</span></button>
 <button data-vtb="scriptorium" title="Scriptorium: criar e entregar livros, cadernos e pergaminhos aos jogadores">📖<span class="vtl"> Scriptorium</span></button>
 <button data-vtb="alc" id="vtalc" aria-pressed="false" title="Círculos de alcance do token selecionado: curto 9 m, médio 30 m, longo 90 m">⭕<span class="vtl"> Alcance</span></button>
 <span class="vtzoom"><button data-vtb="zmenos" title="Diminuir zoom">−</button><button data-vtb="zcentro" title="Centralizar">⌖</button><button data-vtb="zmais" title="Aumentar zoom">＋</button></span>
 <span id="vtinfo" class="vtinfo" aria-live="polite"></span><span class="grow"></span><button data-vtb="painel" id="vtpb" class="vtpb" aria-pressed="true" title="Mostrar/minimizar o painel lateral">☰<span class="vtl"> Painel</span></button><button data-vtb="fechar" title="Fechar a mesa">✕<span class="vtl"> Fechar</span></button></div>
 <div id="vtini" hidden></div>
 <div id="vtband" hidden></div>
 <div id="vtcen" class="vtfaixa" hidden></div>
 <div id="vtmapb" class="vtfaixa" hidden></div>
 <div class="vtbody"><canvas id="vtcv"></canvas>
  <div id="vtmf" class="vtmfjan" hidden><div id="vtmfc" class="vtmfcorpo"></div><span class="vtrsz vtrsz-se" data-vtrsz="mf" title="Clique, segure e arraste para redimensionar a mini-ficha"></span></div>
  <button id="vtpabre" data-vtb="painel" title="Abrir o painel lateral" hidden>«</button>
  <aside id="vtpan"><span class="vtrsz vtrsz-l" data-vtrsz="pan" title="Clique, segure e arraste para mudar a largura do painel"></span><div id="vtpanc"></div></aside></div>
 <div class="vtdica">Roda do mouse = zoom · arraste o fundo (ou botão do meio/direito/Espaço) = mover o mapa · duplo clique no token = ficha (de novo: troca mini ⇄ padrão) · arraste uma ficha da bandeja para o mapa (ou clique duas vezes nela) · Ctrl+roda sobre a mini-ficha = tamanho da letra · Esc = apagar a medida · Del = remover token · F = virar token · alça amarela = tamanho · M = mover mapas (Shift/Ctrl + clique ou laço = vários)</div>
 <input type="file" id="vtfile" accept="image/*" hidden>`;
 document.body.appendChild(d);vtLigaCanvas($('vtcv'));
 d.addEventListener('click',e=>{VT.cliqueMod=e.shiftKey||e.ctrlKey||e.metaKey;const f=e.target.closest('[data-vtf]');if(f)return vtFerr(f.dataset.vtf);const b=e.target.closest('[data-vtb]');if(!b)return;const a=b.dataset.vtb;if(VT.mf&&b.closest('#vtmf')&&!/^(mf-|band)/.test(a)&&VT.sel!=VT.mf)VT.sel=VT.mf;
  if(a=='fechar')vtFechar();else if(a=='novo')vtNovo();else if(a=='alc'){VT.alc=!VT.alc;b.setAttribute('aria-pressed',VT.alc);vtDraw()}
  else if(a=='zmais'||a=='zmenos'){VT.zoom=Math.min(4,Math.max(.2,VT.zoom*(a=='zmais'?1.25:.8)));vtDraw()}
  else if(a=='zcentro'){VT.zoom=1;VT.px=40;VT.py=20;vtDraw()}
  else if(/^pan-/.test(a)){if(e.detail===0)vtPan(a)}   // mouse/toque movem no pointerdown (com repetição); teclado, aqui
  else if(a=='grid-mais'||a=='grid-menos'){if(VT.gm||!VT.cid)vtGridEsc(a=='grid-mais'?1.1:1/1.1)}
  else if(a=='painel'){VT.ui.pan=!VT.ui.pan;vtUiAplica();vtUiSalva()}
  else if(a=='band'){VT.ui.band=!VT.ui.band;VT.bandH='';vtUiAplica();vtBand();vtUiSalva()}
  else{e.preventDefault();vtAcao(a,b.dataset.id||b.dataset.k)}});
 d.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-vtb^="pan-"]');if(!b||e.button>0)return;const a=b.dataset.vtb;vtPan(a);let iv=0;const t0=setTimeout(()=>{iv=setInterval(()=>vtPan(a),60)},350),fim=()=>{clearTimeout(t0);clearInterval(iv);document.removeEventListener('pointerup',fim);document.removeEventListener('pointercancel',fim)};document.addEventListener('pointerup',fim);document.addEventListener('pointercancel',fim)});
 d.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!/^(gc|gw|ga|ambF|ambC)$/.test(el.dataset.vc||'')||!(VT.gm||!VT.cid))return;const k=el.dataset.vc;VT.cena[k]=k=='gc'||k=='ambC'?el.value:vtN(el.value,vtCena0()[k]);vtDraw();clearTimeout(VT.tmr.gr);VT.tmr.gr=setTimeout(vtSalvaC,400)});   // grade: cor/espessura/opacidade ao vivo
 d.addEventListener('change',e=>{const el=e.target;if(VT.mf&&el.closest&&el.closest('#vtmf')&&el.dataset.vt&&VT.sel!=VT.mf)VT.sel=VT.mf;if(el.id=='vtfile'){const fls=[...el.files];el.value='';if(VT.arq=='bg'&&fls.length>1)vtArqVarios(fls);else vtArq(fls[0]);return}
  if(el.id=='vtfic'){if(el.value)vtAddFicha(el.value);el.value='';return}
  if(el.dataset.vtord!==undefined){VT.ui.bibOrd=el.value;vtUiSalva();el.blur();vtCenBand();return}
  if(el.dataset.vtbp!==undefined){VT.ui.bandPasta=el.value;vtUiSalva();VT.bandH='';vtBand();return}
  if(el.dataset.vtini)return vtAplica('ini',el.value,el.dataset.vtini);
  if(el.dataset.vtct){const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(f&&vtFichaEd(f)){const c=(f.cont||[]).find(x=>x.id==el.dataset.vtct);if(c){c[el.dataset.vk=='max'?'max':'v']=Math.max(0,vtN(el.value,0));save();VT.mfH=''}}return}
  if(el.dataset.vtmf){const tk=VT.tokens.find(x=>x.id==VT.mf),f=vtFicha(tk);if(f&&vtFichaEd(f)){const k=el.dataset.vtmf,n=vtN(el.value,0);if(k=='pvt')f.pv.t=Math.max(0,n);else if(k=='pmt')f.pm.t=Math.max(0,n);else f[k].v=n;save();vtSync()}return}
  if(el.dataset.vl){const L=VT.cena.cam.find(x=>x.id==VT.selCam);if(L&&vtGmI()&&!vtTrav(L)){const k=el.dataset.vl;L[k]=k=='w'?Math.max(.5,vtN(el.value,1)):vtN(el.value,0);vtSalvaC();vtDraw()}return}
  if(el.dataset.vt)vtAplica(el.dataset.vt,el.type=='checkbox'?el.checked:el.value);
  else if(el.dataset.vc&&(VT.gm||!VT.cid)){const k=el.dataset.vc;VT.cena[k]=el.type=='checkbox'?el.checked:(el.type=='number'||k=='cone'?vtN(el.value,vtCena0()[k]):k=='diag'?el.value:el.value.trim());vtSalvaC();vtDraw();if(k=='nome'||k=='pasta'||k=='camTrav'){if(el.blur)el.blur();vtPainel()}}});
 d.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[draggable="true"]');if(!el||!el.dataset)return;const D=e.dataTransfer;
  if(el.dataset.cn){D.setData('text/plain','vtcn:'+el.dataset.cn);D.effectAllowed='move';VT.cnDrag=el.dataset.cn}
  else if(el.dataset.bib){D.setData('text/plain','vtbib:'+el.dataset.bib);D.effectAllowed='copyMove';VT.bibDrag=el.dataset.bib}
  else if(el.dataset.pf){D.setData('text/plain','vtpf:'+el.dataset.pf);D.effectAllowed='move';VT.pfDrag={id:el.dataset.pf,cn:!!el.closest('#vtcen')}}});
 /* arrastar cenas para as pastas · imagens para pastas da biblioteca ou para o nome de uma cena (mescla com os mapas dela) */
 const zonaEl=t=>{const c=t&&t.closest&&t.closest.bind(t);if(!c||!vtGmI())return null;
  if(VT.cnDrag)return c('#vtcen [data-cnp]');
  if(VT.pfDrag)return VT.pfDrag.cn?c('#vtcen [data-cnp]'):c('#vtmapb [data-bp]');
  if(VT.bibDrag)return c('#vtcen [data-cn]')||c('#vtmapb [data-bp]');return null},zona=e=>zonaEl(e.target);
 const limpa=()=>d.querySelectorAll('.vtdropz').forEach(x=>x.classList.remove('vtdropz'));
 d.addEventListener('dragover',e=>{const z=zona(e);if(!z)return;e.preventDefault();e.dataTransfer.dropEffect=z.dataset.cn?'copy':'move';d.querySelectorAll('.vtdropz').forEach(x=>x!=z&&x.classList.remove('vtdropz'));z.classList.add('vtdropz')});
 d.addEventListener('dragleave',e=>{const z=zona(e);if(z&&!z.contains(e.relatedTarget))z.classList.remove('vtdropz')});
 const solta=z=>{const M=VT.mesa;
  if(VT.pfDrag){const D=VT.pfDrag,L=D.cn?M.pastas:M.bpastas,f=L.find(x=>x.id==D.id),p=D.cn?z.dataset.cnp:z.dataset.bp;
   if(f&&p!==D.id&&(f.pai||'')!=p){if(p&&vtPDesc(L,f.id,p))toast('Não dá para pôr uma pasta dentro dela mesma.');else{f.pai=p;vtSalvaC();toast('📁 '+f.nome+' → '+(p?(L.find(x=>x.id==p)||{}).nome:'raiz'))}}}
  else if(VT.cnDrag){const c=M.cenas[VT.cnDrag],p=z.dataset.cnp;if(c&&(c.pasta||'')!=p){c.pasta=p;vtSalvaC();toast('📁 '+(c.nome||'Cena')+' → '+(p?(M.pastas.find(x=>x.id==p)||{}).nome:'fora das pastas'))}}
  else{const b=M.bib.find(x=>x.id==VT.bibDrag);if(b){if(z.dataset.cn)vtCamAdd(b,null,z.dataset.cn);else{const p=z.dataset.bp;if((b.pasta||'')!=p){b.pasta=p;vtSalvaC();toast('📁 '+(b.nome||'Imagem')+' → '+(p?(M.bpastas.find(x=>x.id==p)||{}).nome:'fora das pastas'))}}}}
  VT.cnDrag=VT.bibDrag=VT.pfDrag=null;limpa();vtPainel()};
 d.addEventListener('drop',e=>{const z=zona(e);if(!z)return;e.preventDefault();solta(z)});
 VT.dnd={zonaEl,solta,limpa};
 const doAparelho=e=>vtGmI()&&e.dataTransfer&&[...e.dataTransfer.types].includes('Files')&&e.target.closest&&e.target.closest('#vtmapb');
 const alvoArq=e=>e.target.closest('#vtmapb [data-bp]')||$('vtmapb');
 d.addEventListener('dragover',e=>{if(!doAparelho(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy';const z=alvoArq(e);limpa();z.classList.add('vtdropz')});
 d.addEventListener('dragleave',e=>{const m=$('vtmapb');if(m&&e.target.closest&&e.target.closest('#vtmapb')&&!m.contains(e.relatedTarget))limpa()});
 d.addEventListener('drop',e=>{if(!doAparelho(e))return;e.preventDefault();const base=alvoArq(e).dataset.bp||'';limpa();vtLeSolto(e.dataTransfer).then(it=>vtImportaMapas(it,base))});
 d.addEventListener('dragend',()=>{VT.cnDrag=VT.bibDrag=VT.pfDrag=null;limpa();vtCenBand()});
 d.addEventListener('pointerdown',e=>{const rz=e.target.closest('[data-vtrsz]');if(rz){e.preventDefault();return vtRsz(rz.dataset.vtrsz,e)}
  if(e.pointerType!='mouse'&&vtGmI()){const tc=e.target.closest('.vtmc,.vtsc,.vtpf');if(tc&&!e.target.closest('input,select')){vtToqueArrasta(e,tc);return}}
  const bc=e.target.closest('.vtbc');if(bc&&!e.target.closest('.vtbmv')){vtBandArrasta(e,bc);return}
  if(e.target.closest('.vtmfh')&&!e.target.closest('button'))vtMFArrasta(e)});
 d.addEventListener('dblclick',e=>{if(e.target.closest('.vtmfh')&&!e.target.closest('button,[data-vtrsz]')){VT.ui.mfMin=!VT.ui.mfMin;VT.mfH='';vtMF();vtUiSalva()}});
 d.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.vtmfq!==undefined){VT.mfQ=el.value;vtMfFiltra()}
  else if(el.dataset.vtbq!==undefined){VT.bq=el.value;vtBandFiltra()}});
 d.addEventListener('toggle',e=>{const el=e.target;if(!el.dataset)return;
  if(el.dataset.vtpk){VT.ui.ab[el.dataset.vtpk]=el.open;vtUiSalva();VT.mfH=''}
  else if(el.dataset.vtk){el.open?VT.abIt.add(el.dataset.vtk):VT.abIt.delete(el.dataset.vtk);VT.mfH=''}},true);
 d.addEventListener('wheel',e=>{if(e.ctrlKey&&e.target.closest('#vtmf')){e.preventDefault();VT.ui.mfFs=Math.min(22,Math.max(8,(+VT.ui.mfFs||11)+(e.deltaY<0?.5:-.5)));vtUiAplica();vtUiSalva()}},{passive:false});
 if(window.ResizeObserver)new ResizeObserver(()=>vtDraw()).observe($('vtcv'));
 window.addEventListener('resize',vtDraw)}
/* seletor de mesa: 🏠 pessoal (local) + as campanhas em que você está. vtAbrir('') = pessoal · vtAbrir(idDaCampanha) = campanha · vtAbrir() = automático (campanha da ficha/aba aberta) */
function vtCtxMonta(){const s=$('vtctx');if(!s)return;let L=[];try{L=(typeof NV!='undefined'&&NV.user&&Array.isArray(NV.camps))?NV.camps:[]}catch(e){}
 s.hidden=!L.length;if(!L.length)return;
 s.innerHTML='<option value="">🏠 Pessoal (local)</option>'+L.map(c=>`<option value="${esc(c.id)}">🏰 ${esc(nvNomeCamp(c))}${c.gm_id==vtMe()?' ★':''}</option>`).join('');
 s.value=VT.cid&&L.some(c=>c.id==VT.cid)?VT.cid:''}
function vtTrocar(cid){if(!VT.open)return;vtLocalSalvaSeLocal();VT.alvo=cid||'';const r=vtAbrir(VT.alvo);if(typeof chSync=='function')try{chSync()}catch(e){}
 return r}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='vtctx')vtTrocar(e.target.value)});
async function vtAbrir(a){if(window.carregaAmeacas&&!window.AMF_OK)carregaAmeacas().catch(()=>{});VT.alvo=typeof a=='string'?a:undefined;vtMontar();VT.mfH='';VT.bandH='';vtUiAplica();VT.cid=vtCid();vtCtxMonta();VT.gm=!VT.esp&&(!VT.cid||chGmId(VT.cid)==vtMe()||!!(window.papPode&&papPode(VT.cid,'mapa')));VT.med=null;VT.rem={};VT.sel=null;VT.drag=null;VT.mf=null;VT.vis={};VT.ultT=null;
 $('vtt').hidden=false;VT.open=true;document.documentElement.dataset.vtt='1';document.body.style.overflow='hidden';VT.tit=VT.cid?'Mesa tática — '+chCampNome(VT.cid):'Mesa tática (local)';$('vttit').textContent=VT.tit;VT.ver=null;VT.selCam=null;VT.falta={};{const mb=document.querySelector('#vtt [data-vtf="mapa"]');if(mb)mb.hidden=!!VT.cid&&!VT.gm}
 if(VT.cid){VT.mesa=vtMesaNorm({});VT.tokens=[];vtPainel();vtDraw();vtAssina();await vtCarrega()}else{vtDesassina();vtLocalCarrega()}
 vtFerr('sel');vtPainel();vtDraw();vtSync();clearInterval(VT.sy);VT.sy=setInterval(vtSync,1500)}
function vtFechar(){VT.open=false;delete document.documentElement.dataset.vtt;vtDesassina();clearInterval(VT.sy);vtLocalSalvaSeLocal();if($('vtt'))$('vtt').hidden=true;VT.img={};for(const id of['vtcv','vtpgov']){const c=$(id);if(c)c.width=c.height=0}   /* libera imagens e telas da mesa */document.body.style.overflow='';
 if(VT.alvo!==undefined){VT.alvo=undefined;if(typeof chSync=='function')try{chSync()}catch(e){}}}   /* o chat volta a seguir a ficha/aba aberta */
document.addEventListener('keydown',e=>{if(!VT.open||e.target.matches('input,select,textarea')||e.target.closest?.('#vtfw'))return;const k=e.key.toLowerCase();
 if(e.code=='Space'){VT.espaco=true;e.preventDefault();return}
 if(k=='escape'){vtLimpaMed();if(VT.fer=='mapa'&&VT.selCam){vtCamMarca([]);vtPainel();vtDraw()}return}
 if((e.ctrlKey||e.metaKey)&&k=='d'){e.preventDefault();const o=VT.tokens.find(x=>x.id==VT.sel);if(o)vtDup(o);return}
 if(k=='f'){const t=VT.tokens.find(x=>x.id==VT.sel);if(t)vtAcao('flip');return}
 if(k=='h'&&!e.ctrlKey&&!e.metaKey){const t=VT.tokens.find(x=>x.id==VT.sel);if(t&&(VT.gm||!VT.cid)){vtAplica('oculto',!t.oculto,t.id);toast(t.oculto?'🙈 Token oculto dos jogadores':'👁 Token visível para todos')}return}
 const m={v:'sel',r:'regua',c:'circ',k:'cone',l:'linha',q:'quad',m:'mapa'}[k];if(m){vtFerr(m);return}
 if((k=='delete'||k=='backspace')&&VT.fer=='mapa'&&VT.selCam&&vtGmI()&&VT.cena.cam.some(x=>x.id==VT.selCam)){e.preventDefault();vtCenaAcao(vtCamSel().length>1?'cam-delm':'cam-del',VT.selCam);return}
 if(k=='delete'||k=='backspace'){const t=VT.tokens.find(x=>x.id==VT.sel);if(t&&vtPode(t))vtAcao('apagar')}});
document.addEventListener('keyup',e=>{if(e.code=='Space')VT.espaco=false});
document.addEventListener('DOMContentLoaded',()=>{const b=$('vttb');if(b)b.addEventListener('click',vtAbrir)});
if(document.readyState!='loading'){const b=$('vttb');if(b)b.addEventListener('click',vtAbrir)}
