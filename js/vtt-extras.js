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
function mostraHandout(m){let o=$('vxhnd');if(o)o.remove();o=document.createElement('div');o.id='vxhnd';
 o.innerHTML=`<div class="vxhc"><button type="button" class="vxhx" aria-label="Fechar">✕</button>${m.t?`<h3>${esc2(m.t)}</h3>`:''}${url(m.i)?`<img src="${esc2(m.i)}" alt="" referrerpolicy="no-referrer">`:''}${m.x?`<div class="vxht">${esc2(m.x)}</div>`:''}</div>`;
 o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.vxhx'))o.remove()});($('vtt')||document.body).appendChild(o)}
VX.handout=(t,x,i)=>{const m={t:String(t||'').slice(0,80),x:String(x||'').slice(0,2000),i:url(i)?String(i).slice(0,600):''};
 if(!m.t&&!m.x&&!m.i){toast('Nada para mostrar.');return}
 mostraHandout(m);if(VT.canal){try{VT.canal.send({type:'broadcast',event:'hnd',payload:m})}catch(e){}toast('📢 Enviado aos jogadores.')}else toast('📢 Mostrado (sem campanha ativa, só você vê).')};
function abreHandout(){if(!edita()){toast('Só o mestre mostra algo aos jogadores.');return}
 const bib=(VT.mesa.bib||[]).filter(b=>url(b.src)),w=VX.janela('vxw-hnd','📢 Mostrar aos jogadores','',360);
 w.querySelector('.vxb').innerHTML=`<div class="vxrow"><input id="ht" placeholder="Título (opcional)" maxlength="80" style="flex:1"></div>
  <textarea id="hx" rows="5" maxlength="2000" placeholder="Texto (opcional)" style="width:100%"></textarea>
  <div class="vxrow"><input id="hi" placeholder="Link de imagem (https://…)" style="flex:1"></div>
  ${bib.length?`<div class="vxrow"><label>ou da biblioteca <select id="hb"><option value="">—</option>${bib.map(b=>`<option value="${esc2(b.src)}">${esc2(b.nome||'Imagem')}</option>`).join('')}</select></label></div>`:''}
  <small class="mut">Imagens enviadas do seu aparelho não chegam aos jogadores: use um link.</small>
  <div class="vxrow"><button type="button" id="hs" class="pri">📢 Mostrar a todos</button></div>`;
 w.onclick=e=>{if(e.target.id=='hs'){const g=k=>w.querySelector(k);VX.handout(g('#ht').value,g('#hx').value,g('#hi').value.trim()||(g('#hb')?g('#hb').value:''))}}}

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
async function importaUvtt(file){const j=JSON.parse(await file.text());
 if(!j||!j.resolution||!j.resolution.pixels_per_grid)throw new Error('Não parece um arquivo UVTT (falta “resolution”).');
 const res=j.resolution,ppg=+res.pixels_per_grid||70,M=VT.mesa,k=uid(),nome=file.name.replace(/\.[^.]+$/,'').slice(0,50),C=Object.assign(vtCena0(),{nome:nome+' (UVTT)'});
 C.bgc=ppg;M.cenas[k]=C;vtVer(k);
 const org=res.map_origin||{x:0,y:0},ox=+org.x||0,oy=+org.y||0,r2=v=>Math.round(v*100)/100,P=p=>({x:r2((+p.x||0)-ox),y:r2((+p.y||0)-oy)});
 const par=[];let cortou=false;
 const poli=A=>(A||[]).forEach(L=>{if(!Array.isArray(L))return;for(let i=0;i+1<L.length;i++){if(par.length>=1500){cortou=true;return}par.push({a:P(L[i]),b:P(L[i+1]),t:'p',ab:false})}});
 poli(j.line_of_sight);poli(j.objects_line_of_sight);
 (j.portals||[]).forEach(p=>{if(!p.bounds||p.bounds.length<2||par.length>=1600)return;par.push({a:P(p.bounds[0]),b:P(p.bounds[1]),t:'d',ab:!p.closed})});
 C.par=par;
 const luz=[];(j.lights||[]).slice(0,120).forEach(l=>{if(!l.position)return;const rg=(+l.range||4)*C.m,c=String(l.color||'ffffffff'),cor=/^[0-9a-f]{8}$/i.test(c)?'#'+c.slice(2):'#ffd9a0';
  luz.push({id:uid(),x:r2((+l.position.x||0)-ox),y:r2((+l.position.y||0)-oy),r:r2(rg/2),d:r2(rg/2),cor,on:true})});
 if(luz.length)C.luz=luz;
 if(j.image){const blob=b64Blob(j.image,'image/png'),f=new File([blob],nome+'.png',{type:'image/png'});VT.arq='bg';await vtArq(f)}
 VX.salvaC();
 toast(`🗺️ UVTT importado: ${par.length} paredes/portas, ${luz.length} luz(es)${cortou?' (limitado a 1500 paredes)':''}. Ligue 🌫️ névoa/visão dinâmica para usar.`)}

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
   🎲 DADOS 3D
   ===================================================================== */
const D3={on:LS('arton_vtt_d3d',true)};
function dado3d(m){if(!D3.on||!VT.open||!m||m.kind!='roll')return;const rec=m.local||(m.created_at&&Date.now()-Date.parse(m.created_at)<6000);if(!rec)return;
 const P=(m.partes||[]).filter(p=>/^-?\d{1,4}$/.test(String(p.total))).slice(0,3);if(!P.length)return;
 let o=$('vxd3');if(!o){o=document.createElement('div');o.id='vxd3';$('vtt').appendChild(o)}
 const el=document.createElement('div');el.className='vxdg';
 el.innerHTML=P.map((p,i)=>{const c=/crit|ok/.test(p.cls||'')?'ok':/fail/.test(p.cls||'')?'fail':'';return `<div class="vxdc ${c}" style="animation-delay:${i*90}ms"><div class="vxcub" style="animation-duration:${1.1+i*.15}s"><b class="f1">${esc2(p.total)}</b><b class="f2">${1+Math.floor(Math.random()*20)}</b><b class="f3">${1+Math.floor(Math.random()*20)}</b><b class="f4">${1+Math.floor(Math.random()*20)}</b><b class="f5">${1+Math.floor(Math.random()*20)}</b><b class="f6">${1+Math.floor(Math.random()*20)}</b></div></div>`}).join('');
 o.appendChild(el);setTimeout(()=>el.remove(),2600)}
const chAdd0=window.chAdd;
if(typeof chAdd0=='function')window.chAdd=function(m){const r=chAdd0.apply(this,arguments);try{if(r!==false)dado3d(m)}catch(e){}return r};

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
 gm?['👁 Ver como jogador',()=>previa(true)]:(VX.previa?['↩ Voltar a ver como mestre',()=>previa(false)]:null),
 gm?['💾 Exportar esta cena (.json)',()=>exporta(false)]:null,
 gm?['💾 Exportar a mesa inteira (.json)',()=>exporta(true)]:null,
 gm?['📥 Importar cena ou mesa (.json)…',importar]:null,
 gm?['🗺️ Importar mapa UVTT (.dd2vtt / .uvtt)…',()=>pedeArquivo('.dd2vtt,.uvtt,.df2vtt,.json',importaUvtt)]:null,
 '-',
 [D3.on?'🎲 Dados 3D: ligados (clique para desligar)':'🎲 Dados 3D: desligados (clique para ligar)',()=>{D3.on=!D3.on;LSs('arton_vtt_d3d',D3.on);toast(D3.on?'🎲 Dados 3D ligados.':'Dados 3D desligados.')}]])}
const lig0=window.vtLigaCanvas;
window.vtLigaCanvas=function(cv){liga(cv);lig0(cv);
 const z=document.querySelector('#vtt .vtzoom');
 if(z&&!$('vxmesa')){const b=document.createElement('button');b.id='vxmesa';b.type='button';b.title='Mesa: handout, música da cena, exportar/importar, UVTT, ver como jogador, itens, dados 3D';b.innerHTML='<span class="vti">🧰</span><span class="vtl"> Mesa</span>';b.addEventListener('click',()=>menu(b));z.appendChild(b)}};
const fecha0=window.vtFechar;
window.vtFechar=function(){if(VX.previa){VX.previa=false;VT.gm=VX.gmAnt==null?true:VX.gmAnt;const b=$('vxprev');if(b)b.hidden=true}['vxw-hnd','vxw-som','vxw-item'].forEach(VX.fecha);const h=$('vxhnd');if(h)h.remove();const d=$('vxd3');if(d)d.innerHTML='';return fecha0.apply(this,arguments)};
const rv0=window.vxRecv;
window.vxRecv=function(ev,m){if(ev=='hnd'&&m&&typeof m=='object'){mostraHandout({t:String(m.t||'').slice(0,80),x:String(m.x||'').slice(0,2000),i:url(m.i)?String(m.i).slice(0,600):''});return}
 if(typeof rv0=='function')return rv0(ev,m)};
})();
