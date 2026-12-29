/* =====================================================================
   🧰 VTT — EXTRAS DA MESA (js/vtt-extras.js · css/vtt-combate.css)
   • 📢 Mostrar aos jogadores: imagem/texto que abre na tela de todos (handout), também a partir das notas do mapa.
   • 🎵 Música da cena: cada cena toca uma música ou playlist do Jukebox quando o mestre a "mostra aos jogadores".
   • 💾 Exportar/importar cena (ou a mesa inteira) em arquivo .json, para backup ou para passar a outro mestre.
   • 🗺️ Importar mapa UVTT (.dd2vtt/.uvtt do Dungeondraft, DungeonAlchemist etc.): imagem + paredes + portas + luzes de uma vez.
   • 👁 Ver como jogador: o mestre vê a mesa (névoa, tokens e números ocultos) como os jogadores veem.
   • 📦 Dar item ao token (do Mercado), inclusive arrastando o item para um token no mapa.
   • 🎲 Dados 3D: um dado rolando na tela a cada rolagem do chat (liga/desliga no menu).
   Carrega DEPOIS de vtt-combate.js e vtt-visao.js.
   ===================================================================== */
(()=>{
if(typeof VT=='undefined'||typeof vtLigaCanvas!='function'||!window.VX||!VX.janela)return;
const esc2=VX.esc,num=VX.num,gmI=VX.gm,uid=VX.uid;
const edita=()=>gmI()&&!VX.previa;
const sel1=()=>VT.tokens.find(t=>t.id==VT.sel);
const url=u=>/^https?:\/\/\S+$/i.test(u||'');
const LS=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LSs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* =====================================================================
   📢 HANDOUT
   ===================================================================== */
const dataOk=u=>typeof u=='string'&&u.length<1500000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const imgOk=u=>url(u)||dataOk(u);
const imgCut=u=>url(u)?String(u).slice(0,600):dataOk(u)?u:'';
function mostraHandout(m){let o=$('vxhnd');if(o)o.remove();o=document.createElement('div');o.id='vxhnd';
 o.innerHTML=`<div class="vxhc"><button type="button" class="vxhx" aria-label="Fechar">✕</button>${m.t?`<h3>${esc2(m.t)}</h3>`:''}${imgOk(m.i)?`<img src="${esc2(m.i)}" alt="" referrerpolicy="no-referrer">`:''}${m.x?`<div class="vxht">${esc2(m.x)}</div>`:''}${m.bt?`<div class="vxhb">${m.bt}</div>`:''}</div>`;
 o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.vxhx'))o.remove()});($('vtt')||document.body).appendChild(o);return o}
/* imagem do aparelho (ou blob/arquivo): reduz para JPEG e devolve data URL pequeno o bastante para o broadcast */
async function preparaImg(src){for(const n of [1280,1024,800,640]){const r=typeof vtReduG=='function'?await vtReduG(src,n):null;if(!r)return '';if(r.d.length<900000)return r.d}return ''}
async function enviaChunks(m){const id=uid(),T=40000,d=m.i,n=Math.ceil(d.length/T);
 toast('📢 Enviando imagem aos jogadores…');
 for(let i=0;i<n;i++){if(!VT.canal)return;const p={id,i,n,d:d.slice(i*T,(i+1)*T)};if(i==0){p.t=m.t;p.x=m.x}
  try{await VT.canal.send({type:'broadcast',event:'hndc',payload:p})}catch(e){}await new Promise(r=>setTimeout(r,130))}
 toast('📢 Imagem enviada aos jogadores.')}
VX.handout=(t,x,i)=>{const m={t:String(t||'').slice(0,80),x:String(x||'').slice(0,2000),i:imgCut(i)};
 if(!m.t&&!m.x&&!m.i){toast('Nada para mostrar.');return}
 mostraHandout(m);
 if(!VT.canal){toast('📢 Mostrado (sem campanha ativa, só você vê).');return}
 if(dataOk(m.i)){enviaChunks(m);return}
 try{VT.canal.send({type:'broadcast',event:'hnd',payload:m})}catch(e){}toast('📢 Enviado aos jogadores.')};
/* qualquer fonte de imagem (link, data URL, blob, arquivo já na ficha) → handout para todos */
VX.handoutImg=async(titulo,src)=>{if(!src){toast('Sem imagem.');return}
 if(url(src)||dataOk(src)&&src.length<900000)return VX.handout(titulo,'',src);
 const d=await preparaImg(src);if(!d){toast('Não consegui preparar essa imagem para os jogadores.');return}VX.handout(titulo,'',d)};
const HX={};
function recebeChunk(m){if(!m||typeof m!='object'||typeof m.id!='string'||!(m.n>0&&m.n<=60)||!(m.i>=0&&m.i<m.n)||typeof m.d!='string'||m.d.length>40000)return;
 const r=HX[m.id]||(HX[m.id]={n:m.n,p:[],c:0,t:'',x:''});if(!r.p[m.i]){r.p[m.i]=m.d;r.c++}
 if(m.i==0){r.t=String(m.t||'').slice(0,80);r.x=String(m.x||'').slice(0,2000)}
 if(r.c<r.n)return;delete HX[m.id];const d=r.p.join('');if(dataOk(d))mostraHandout({t:r.t,x:r.x,i:d})}
function abreHandout(){if(!edita()){toast('Só o mestre mostra algo aos jogadores.');return}
 const bib=(VT.mesa.bib||[]).filter(b=>url(b.src)),w=VX.janela('vxw-hnd','📢 Mostrar aos jogadores','',360);
 w.querySelector('.vxb').innerHTML=`<div class="vxrow"><input id="ht" placeholder="Título (opcional)" maxlength="80" style="flex:1"></div>
  <textarea id="hx" rows="5" maxlength="2000" placeholder="Texto (opcional)" style="width:100%"></textarea>
  <div class="vxrow"><label class="mini pri" style="cursor:pointer">📁 Imagem do aparelho<input id="hf" type="file" accept="image/*" hidden></label><small class="mut" id="hfn"></small></div>
  <div class="vxrow"><input id="hi" placeholder="ou link de imagem (https://…)" style="flex:1"></div>
  ${bib.length?`<div class="vxrow"><label>ou da biblioteca <select id="hb"><option value="">—</option>${bib.map(b=>`<option value="${esc2(b.src)}">${esc2(b.nome||'Imagem')}</option>`).join('')}</select></label></div>`:''}
  <img id="hp" alt="" style="display:none;max-width:100%;max-height:140px;border-radius:8px;margin:4px 0">
  <small class="mut">Imagem do celular ou do PC é reduzida e enviada na hora aos jogadores (não fica gravada).</small>
  <div class="vxrow"><button type="button" id="hs" class="pri">📢 Mostrar a todos</button></div>`;
 let dados='';
 w.onchange=async e=>{if(e.target.id!='hf')return;const fl=e.target.files[0];e.target.value='';if(!fl)return;
  if(!/^image\//.test(fl.type)){toast('Escolha um arquivo de imagem.');return}
  const u=URL.createObjectURL(fl);dados=await preparaImg(u);URL.revokeObjectURL(u);
  const p=w.querySelector('#hp'),n=w.querySelector('#hfn');
  if(!dados){n.textContent='';p.style.display='none';toast('Não consegui ler essa imagem.');return}
  p.src=dados;p.style.display='block';n.textContent=fl.name.slice(0,40)};
 w.onclick=e=>{if(e.target.id=='hs'){const g=k=>w.querySelector(k);VX.handout(g('#ht').value,g('#hx').value,dados||g('#hi').value.trim()||(g('#hb')?g('#hb').value:''))}}}

/* =====================================================================
   🖼️ IMAGEM DA FICHA NO TOKEN — segurar o botão do mouse (~0,6 s) num token, ou menu do token (toque longo / botão direito)
   Mostra a imagem da ficha (inteira); o mestre tem o botão “Mostrar a todos”.
   ===================================================================== */
function imgToken(t){if(!t)return;const gm=edita();
 if(t.hNome&&typeof vtVe=='function'&&!vtVe(t)&&!gm)return;
 let f=null;try{f=typeof vtFicha=='function'?vtFicha(t):null}catch(e){}
 let art='';try{art=typeof vtTArt=='function'?vtTArt(t):''}catch(e){}
 const src=(f&&f.img)||art||t.img||'';if(!src){toast('Este token não tem imagem.');return}
 const nome=(t.hNome&&!gm?'':t.nome)||'';
 const o=mostraHandout({t:nome,x:'',i:src.startsWith('data:image/svg')?'':src,bt:gm?'<button type="button" class="pri" data-vxfi="all">📢 Mostrar a todos</button>':''});
 if(!o.querySelector('img')){const im=document.createElement('img');im.alt='';im.src=src;o.querySelector('.vxhc').insertBefore(im,o.querySelector('.vxhb')||null)}
 o.addEventListener('click',e=>{if(e.target.closest('[data-vxfi]')){VX.handoutImg(nome,src);o.remove()}})}
VX.imgToken=imgToken;
function ligaHold(cv){if(!cv||cv._vxh)return;cv._vxh=1;let tm=0,st=null;const para=()=>{clearTimeout(tm);tm=0;st=null};
 cv.addEventListener('pointerdown',e=>{para();if(e.button!==0||e.pointerType!='mouse'||VT.fer&&VT.fer!='sel')return;
  let t=null;try{t=vtHit(vtPt(e))}catch(x){}if(!t)return;st={x:e.clientX,y:e.clientY};
  tm=setTimeout(()=>{if(st){const k=t;para();imgToken(k)}},600)});
 cv.addEventListener('pointermove',e=>{if(st&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>5)para()});
 cv.addEventListener('pointerup',para);cv.addEventListener('pointercancel',para)}
const lc0=window.vtLigaCanvas;window.vtLigaCanvas=function(cv){lc0.apply(this,arguments);ligaHold(cv)};
{const c=document.getElementById('vtcv');if(c)ligaHold(c)}

/* =====================================================================
   🎵 MÚSICA DA CENA
   ===================================================================== */
function tocaSom(k){const C=VT.mesa&&VT.mesa.cenas[k],s=C&&C.som;if(!s||typeof jbTocar!='function'||typeof JB=='undefined'||!JB.gm)return;
 try{if(s.t=='0'){jbParar();return}
  if(s.t=='m'){const it=JB.lib.m.find(x=>x.id==s.id);if(it)jbTocar(it,null);return}
  if(s.t=='l'){const L=JB.lib.l.find(x=>x.id==s.id);if(!L)return;const ids=L.i.filter(id=>JB.lib.m.some(x=>x.id==id));if(!ids.length)return;const id=L.sh?ids[Math.floor(Math.random()*ids.length)]:ids[0];jbTocar(JB.lib.m.find(x=>x.id==id),L.id)}}catch(e){}}
function abreSom(){if(!edita()){toast('Só o mestre define a música da cena.');return}if(typeof JB=='undefined'){toast('O Jukebox não está carregado.');return}
 const C=VT.cena,s=C.som||{},w=VX.janela('vxw-som','🎵 Música desta cena','',340);
 const v=s.t?(s.t=='0'?'0:':s.t+':'+s.id):'';
 w.querySelector('.vxb').innerHTML=`<div class="vxrow"><label>Ao mostrar a cena aos jogadores <select id="sm"><option value="">não mexer na música</option><option value="0:"${v=='0:'?' selected':''}>🔇 parar a música</option>
  ${JB.lib.m.length?`<optgroup label="Músicas">${JB.lib.m.map(m=>`<option value="m:${esc2(m.id)}"${v=='m:'+m.id?' selected':''}>🎵 ${esc2(m.n)}</option>`).join('')}</optgroup>`:''}
  ${JB.lib.l.length?`<optgroup label="Playlists">${JB.lib.l.map(l=>`<option value="l:${esc2(l.id)}"${v=='l:'+l.id?' selected':''}>📋 ${esc2(l.n)}</option>`).join('')}</optgroup>`:''}</select></label></div>
  <div class="vxrow"><button type="button" id="sk" class="pri">Salvar</button><button type="button" id="st">▶ Tocar agora</button></div>
  <small class="mut">Em campanha, toca quando você usa “📢 Mostrar aos jogadores” na cena. No modo local, toca ao abrir a cena. A biblioteca vem do 🎵 Jukebox.</small>`;
 const le=()=>{const x=w.querySelector('#sm').value;if(!x)delete C.som;else{const [t,id]=x.split(':');C.som={t,id}}};
 w.onclick=e=>{if(e.target.id=='sk'){le();VX.salvaC();w.hidden=true;toast('🎵 Música da cena salva.')}if(e.target.id=='st'){le();tocaSom(vtVerId())}}}
const cenaAcao0=window.vtCenaAcao;
if(typeof cenaAcao0=='function')window.vtCenaAcao=function(a,id){const r=cenaAcao0.apply(this,arguments);try{if(a=='cn-ativa')tocaSom(VT.mesa.ativa)}catch(e){}return r};
const ver0=window.vtVer;
if(typeof ver0=='function')window.vtVer=function(k){const r=ver0.apply(this,arguments);try{if(!VT.cid&&VT.open)tocaSom(k)}catch(e){}return r};

/* =====================================================================
   💾 EXPORTAR / IMPORTAR
   ===================================================================== */
const limpaTok=t=>{const c=JSON.parse(JSON.stringify(t));delete c.owner;delete c.id;delete c.oculto;delete c.__x;delete c.__y;c.char='';c.oc=!!t.oculto;return c};
function baixa(nome,obj){const b=new Blob([JSON.stringify(obj)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const slug=s=>String(s||'cena').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,40)||'cena';
function exporta(tudo){if(!edita()){toast('Só o mestre exporta.');return}const M=VT.mesa;
 if(tudo){baixa('mesa-'+slug(VT.tit)+'.json',{arton_vtt:1,tipo:'mesa',mesa:M,tokens:VT.tokens.map(t=>Object.assign(limpaTok(t),{cena:t.cena||'c0'}))});toast('💾 Mesa inteira exportada.')}
 else{const id=vtVerId(),C=M.cenas[id];baixa('cena-'+slug(C.nome)+'.json',{arton_vtt:1,tipo:'cena',cena:C,tokens:vtToks().map(limpaTok)});toast('💾 Cena exportada.')}}
function novaCena(C0,toks,nomeExtra){const M=VT.mesa,k=uid(),C=Object.assign(vtCena0(),JSON.parse(JSON.stringify(C0||{})));
 C.nome=String(C.nome||'Cena').slice(0,52)+(nomeExtra||' (importada)');C.pasta='';C.ini={on:false,l:[],t:null,r:1};C.cam=(Array.isArray(C.cam)?C.cam:[]).map(L=>Object.assign({},L,{id:uid()}));
 if(C.nev&&C.nev.ops&&!Array.isArray(C.nev.ops))delete C.nev;
 M.cenas[k]=C;C.cam.forEach(L=>{if(L.src)vtBibAdd(M,L.src,L.nome,L.ow)});
 (toks||[]).slice(0,400).forEach(o=>{if(!o||typeof o!='object')return;const t=Object.assign({},o,{id:uid(),cena:k,owner:VT.cid?null:null,char:'',oculto:!!o.oc});delete t.oc;if(typeof t.x!='number'||typeof t.y!='number')return;VT.tokens.push(t);vtSalvaT(t,true)});
 return k}
function importaObj(o){if(!o||typeof o!='object'||!o.arton_vtt)throw new Error('Este arquivo não é uma cena/mesa exportada deste VTT.');
 if(o.tipo=='cena'&&o.cena){const k=novaCena(o.cena,o.tokens);vtVer(k);VX.salvaC();toast('📥 Cena importada.');return}
 if(o.tipo=='mesa'&&o.mesa&&o.mesa.cenas){const mp={};let n=0,ult=null;Object.keys(o.mesa.cenas).slice(0,30).forEach(id=>{const k=novaCena(o.mesa.cenas[id],(o.tokens||[]).filter(t=>(t.cena||'c0')==id),' (importada)');mp[id]=k;ult=k;n++});
  (o.mesa.bib||[]).forEach(b=>{if(b&&b.src)vtBibAdd(VT.mesa,b.src,b.nome,b.ow)});if(ult)vtVer(ult);VX.salvaC();toast(`📥 ${n} cena(s) importada(s).`);return}
 throw new Error('Formato não reconhecido.')}
function pedeArquivo(acc,fn){let f=$('vxfile');if(f)f.remove();f=document.createElement('input');f.type='file';f.id='vxfile';f.accept=acc;f.hidden=true;$('vtt').appendChild(f);
 f.onchange=async()=>{const a=f.files[0];f.remove();if(!a)return;if(a.size>80e6){toast('Arquivo grande demais (máx. 80 MB).');return}try{await fn(a)}catch(e){toast('⚠️ '+(e&&e.message||e))}};f.click()}
function importar(){if(!edita()){toast('Só o mestre importa.');return}pedeArquivo('.json,application/json',async a=>{if(a.size>4e6)throw new Error('Arquivo muito grande para uma cena (máx. 4 MB).');importaObj(JSON.parse(await a.text()))})}

/* ---------- UVTT (Universal VTT: .dd2vtt / .uvtt / .df2vtt) ---------- */
function b64Blob(b64,tipo){const s=atob(String(b64).replace(/^data:[^,]*,/,'').replace(/\s/g,'')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:tipo||'image/png'})}
function simplifica(L,tol){if(L.length<3)return L;const a=L[0],z=L[L.length-1],dx=z.x-a.x,dy=z.y-a.y,n=Math.hypot(dx,dy);let m=0,k=0;
 for(let i=1;i<L.length-1;i++){const d=n?Math.abs(dy*(L[i].x-a.x)-dx*(L[i].y-a.y))/n:Math.hypot(L[i].x-a.x,L[i].y-a.y);if(d>m){m=d;k=i}}
 return m>tol?[...simplifica(L.slice(0,k+1),tol).slice(0,-1),...simplifica(L.slice(k),tol)]:[a,z]}
VX.simplifica=simplifica;
async function importaUvtt(file){const j=JSON.parse(await file.text());
 if(!j||!j.resolution||!j.resolution.pixels_per_grid)throw new Error('Não parece um arquivo UVTT (falta “resolution”).');
 const res=j.resolution,ppg=+res.pixels_per_grid||70,M=VT.mesa,k=uid(),nome=file.name.replace(/\.[^.]+$/,'').slice(0,50),C=Object.assign(vtCena0(),{nome:nome+' (UVTT)'});
 C.bgc=ppg;M.cenas[k]=C;vtVer(k);
 const org=res.map_origin||{x:0,y:0},ox=+org.x||0,oy=+org.y||0,r2=v=>Math.round(v*100)/100,P=p=>({x:r2((+p.x||0)-ox),y:r2((+p.y||0)-oy)});
 /* portais primeiro (nunca são cortados pelo limite). closed:false no UVTT = janela: deixa ver, não deixa passar */
 const portas=(j.portals||[]).filter(p=>p&&p.bounds&&p.bounds.length>1).slice(0,300).map(p=>({a:P(p.bounds[0]),b:P(p.bounds[1]),t:p.closed===false?'j':'d',ab:false}));
 /* cavernas têm milhares de trechos: se passar do limite, simplifica o contorno com tolerância crescente antes de cortar */
 const linhas=[...(j.line_of_sight||[]),...(j.objects_line_of_sight||[])].filter(Array.isArray),max=1600-portas.length;
 let L2=linhas,tol=0;const conta=A=>A.reduce((n,L)=>n+Math.max(0,L.length-1),0);
 while(conta(L2)>max&&tol<.4){tol+=.05;L2=linhas.map(L=>simplifica(L,tol))}
 const par=[];L2.forEach(L=>{for(let i=0;i+1<L.length&&par.length<max;i++)par.push({a:P(L[i]),b:P(L[i+1]),t:'p',ab:false})});
 const cortou=conta(L2)>max;par.push(...portas);
 C.par=par;
 const luz=[];(j.lights||[]).slice(0,120).forEach(l=>{if(!l.position)return;const rg=(+l.range||4)*C.m,c=String(l.color||'ffffffff'),cor=/^[0-9a-f]{8}$/i.test(c)?'#'+c.slice(2):'#ffd9a0';
  luz.push({id:uid(),x:r2((+l.position.x||0)-ox),y:r2((+l.position.y||0)-oy),r:r2(rg/2),d:r2(rg/2),cor,on:true})});
 if(luz.length)C.luz=luz;
 if(j.image){const blob=b64Blob(j.image,'image/png'),f=new File([blob],nome+'.png',{type:'image/png'});VT.arq='bg';await vtArq(f)}
 VX.salvaC();
 toast(`🗺️ UVTT importado: ${par.length} paredes/portas, ${luz.length} luz(es)${cortou?' (parte das paredes ficou de fora: limite de 1600)':''}. Ligue 🌫️ névoa/visão dinâmica para usar.`)}

/* =====================================================================
   👁 VER COMO JOGADOR
   ===================================================================== */
function previa(on){if(on==VX.previa)return;
 if(on){VX.previa=true;VX.gmAnt=VT.gm;VT.gm=false;let b=$('vxprev');if(!b){b=document.createElement('button');b.id='vxprev';b.type='button';b.onclick=()=>previa(false);$('vtt').appendChild(b)}b.textContent='👁 Vendo como jogador — clique para voltar ao mestre';b.hidden=false;toast('👁 Prévia como jogador (alterações no servidor ficam bloqueadas).')}
 else{VX.previa=false;VT.gm=VX.gmAnt==null?true:VX.gmAnt;const b=$('vxprev');if(b)b.hidden=true}
 if(VX.atualizaBotoes)VX.atualizaBotoes();VX.barra&&VX.barra();try{vtPainel()}catch(e){}vtDraw()}
VX.previaToggle=()=>previa(!VX.previa);

/* =====================================================================
   📦 DAR ITEM AO TOKEN (do Mercado) — também arrastando
   ===================================================================== */
function abreItem(){const t=sel1(),f=t&&typeof vtFicha=='function'?vtFicha(t):null;
 if(!t){toast('Selecione um token com ficha.');return}if(!f){toast('Este token não tem ficha vinculada.');return}
 if(!vtFichaEd(f)){toast('Você não pode editar a ficha deste token.');return}
 if(typeof ITEMS=='undefined'||typeof addInv!='function'){toast('O catálogo de itens não está carregado.');return}
 const w=VX.janela('vxw-item','📦 Dar item a '+esc2(t.nome||f.nome),'',360);let q='';
 const lista=()=>{const s=String(q).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();let L=ITEMS;if(s)L=L.filter(i=>(i.n+' '+i.c).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().includes(s));return L.slice(0,40)};
 const corpo=()=>{w.querySelector('#vxil').innerHTML=lista().map(i=>`<div class="vxrow vxit" draggable="true" data-n="${esc2(i.n)}"><span style="flex:1"><b>${esc2(i.n)}</b> <small class="mut">${esc2(i.c)}${i.p!=null?' · T$ '+i.p:''}</small></span><button type="button" data-vxi="${esc2(i.n)}">＋</button></div>`).join('')||'<small class="mut">Nada encontrado.</small>'};
 w.querySelector('.vxb').innerHTML=`<div class="vxrow"><input id="vxiq" placeholder="Buscar item do Mercado…" style="flex:1"><label>Qtd <input id="vxqt" type="number" min="1" value="1" style="width:54px"></label></div><div id="vxil" class="vxl" style="max-height:300px;overflow:auto"></div><small class="mut">Dica: arraste um item para outro token no mapa.</small>`;
 corpo();w.oninput=e=>{if(e.target.id=='vxiq'){q=e.target.value;corpo()}};
 w.onclick=e=>{const b=e.target.closest('[data-vxi]');if(!b)return;darItem(sel1(),b.dataset.vxi,Math.max(1,parseInt(w.querySelector('#vxqt').value,10)||1))};
 w.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('.vxit');if(r){e.dataTransfer.setData('text/plain','vxitem:'+r.dataset.n+'|'+(parseInt(w.querySelector('#vxqt').value,10)||1));e.dataTransfer.effectAllowed='copy'}})}
function darItem(t,nome,q){const f=t&&vtFicha(t);if(!f||!vtFichaEd(f)){toast('Esse token não tem ficha editável.');return}const it=ITEMS.find(x=>x.n==nome);if(!it)return;
 try{addInv(f,it,q);save();VT.mfH='';try{vtMF()}catch(e){}VX.chat(`📦 ${t.nome||f.nome} recebeu ${q>1?q+'× ':''}${it.n}`)}catch(e){toast('Não consegui adicionar o item.')}}


/* =====================================================================
   ENTRADAS, MENU E LIGAÇÕES
   ===================================================================== */
function liga(cv){
 cv.addEventListener('drop',e=>{const s=e.dataTransfer&&e.dataTransfer.getData('text/plain')||'';if(!s.startsWith('vxitem:'))return;e.stopImmediatePropagation();e.preventDefault();cv.classList.remove('vtdrop');
  const t=vtHit(vtPt(e));if(!t){toast('Solte o item sobre um token.');return}const [n,q]=s.slice(7).split('|');darItem(t,n,Math.max(1,parseInt(q,10)||1))},true);
 cv.addEventListener('dragover',e=>{if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('text/plain')){e.preventDefault()}},true)}
function menu(btn){const gm=edita();VX.menu(btn,[
 gm?['📢 Mostrar imagem/texto aos jogadores…',abreHandout]:null,
 [VT.cid&&VT.gm?(VT.mesa&&VT.mesa.tokPers?'🛡️ Token personalizado dos jogadores: LIBERADO (clique para bloquear)':'🛡️ Token personalizado dos jogadores: bloqueado (clique para liberar)'):'📚 Biblioteca de tokens (T20)…',()=>{if(VT.cid&&VT.gm)window.tkPerm&&window.tkPerm();else window.tkBib&&window.tkBib()}],
 VT.cid&&VT.gm?['📚 Biblioteca de tokens (T20)…',()=>window.tkBib&&window.tkBib()]:null,
 gm?['🎵 Música desta cena…',abreSom]:null,
 ['📦 Dar item ao token selecionado…',abreItem],
 gm?'-':null,
 gm&&VT.cid?['👁 Link de espectador…',()=>window.vtEspGm&&vtEspGm()]:null,
 gm?['👁 Ver como jogador',()=>previa(true)]:(VX.previa?['↩ Voltar a ver como mestre',()=>previa(false)]:null),
 gm?['💾 Exportar esta cena (.json)',()=>exporta(false)]:null,
 gm?['💾 Exportar a mesa inteira (.json)',()=>exporta(true)]:null,
 gm?['📥 Importar cena ou mesa (.json)…',importar]:null,
 gm?['🗺️ Importar mapa UVTT (.dd2vtt / .uvtt)…',()=>pedeArquivo('.dd2vtt,.uvtt,.df2vtt,.json',importaUvtt)]:null])}
const lig0=window.vtLigaCanvas;
window.vtLigaCanvas=function(cv){liga(cv);lig0(cv);
 const z=document.querySelector('#vtt .vtzoom');
 if(z&&!$('vxmesa')){const b=document.createElement('button');b.id='vxmesa';b.type='button';b.title='Mesa: handout, música da cena, exportar/importar, UVTT, ver como jogador, itens, dados 3D';b.innerHTML='<span class="vti">🧰</span><span class="vtl"> Mesa</span>';b.addEventListener('click',()=>menu(b));z.appendChild(b)}};
const fecha0=window.vtFechar;
window.vtFechar=function(){if(VX.previa){VX.previa=false;VT.gm=VX.gmAnt==null?true:VX.gmAnt;const b=$('vxprev');if(b)b.hidden=true}['vxw-hnd','vxw-som','vxw-item'].forEach(VX.fecha);const h=$('vxhnd');if(h)h.remove();return fecha0.apply(this,arguments)};
const rv0=window.vxRecv;
window.vxRecv=function(ev,m){if(ev=='hnd'&&m&&typeof m=='object'){mostraHandout({t:String(m.t||'').slice(0,80),x:String(m.x||'').slice(0,2000),i:url(m.i)?String(m.i).slice(0,600):''});return}
 if(ev=='hndc'){recebeChunk(m);return}
 if(typeof rv0=='function')return rv0(ev,m)};
})();
