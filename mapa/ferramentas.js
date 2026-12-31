(()=>{
const MESES=["Caravana", "Pomo", "Keenvia", "Sirravia", "Vigília", "Prussvia", "Ceifa", "Contenda", "Clausura", "Pharstyth", "Véu", "Pyra"],FESTAS=[[1, 1, 1, "Dia do Reencontro"], [1, 15, 1, "Cerimônia do Plantio"], [3, 20, 7, "Sckharal"], [4, 6, 1, "Dia da Memória"], [5, 12, 1, "Cerimônia de Admissão da Ordem da Luz"], [7, 1, 1, "Exposição de Inventos"], [8, 11, 7, "Grande Feira"], [9, 17, 1, "Noite das Máscaras"], [10, 7, 1, "Noite das Sombras"], [12, 3, 1, "Dia da Profecia"]];
const KM=43,CH='arton_offline_v1',VEL={'4,5m':18,'6m':24,'7,5m':30,'9m':36,'12m':48,'15m':54,'18m':60},SEM=['Valk','Hedryl','Luna','Astar','Dallia','Haya','Leen'];
let S={itens:[],data:{a:1420,m:1,d:10}};try{Object.assign(S,JSON.parse(localStorage.getItem(CH))||{})}catch{}
const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(S))}catch{alert('Não consegui salvar. Use Exportar.')}};
let atual='arton',modo=null,pts=[],vel='9m',dificil=false;
const meus=L.layerGroup().addTo(map),tmp=L.layerGroup().addTo(map);
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const barra=el('<div id="fb"></div>'),cx=el('<div id="fx" hidden></div>');document.body.append(barra,cx);
[barra,cx].forEach(L.DomEvent.disableClickPropagation);
const NOMES={medir:'📏 Medir',rota:'🧭 Rota',regiao:'⬠ Região',marca:'📍 Novo local',cal:'📅 Calendário'};
for(const k in NOMES){const b=el('<button>'+NOMES[k]+'</button>');b.dataset.k=k;b.onclick=()=>usa(modo==k?null:k);barra.append(b)}
function usa(k){if(k&&typeof fecha=='function')fecha();modo=k;pts=[];tmp.clearLayers();map.closePopup();[...barra.children].forEach(b=>b.classList.toggle('on',b.dataset.k==k));
map.doubleClickZoom[k&&k!='cal'?'disable':'enable']();cx.hidden=!k;if(k)mostra()}
const km=p=>p.slice(1).reduce((s,q,i)=>s+map.distance(p[i],q)*KM,0);
const dias=d=>(d/(VEL[vel]/(dificil?2:1))).toFixed(1).replace('.',',');
const opVel=()=>'<label>Deslocamento <select id="fv">'+Object.keys(VEL).map(v=>`<option${v==vel?' selected':''}>${v}</option>`).join('')+'</select></label> <label><input type="checkbox" id="fd"'+(dificil?' checked':'')+'>Terreno difícil</label>';
function estrada(a,b){const R=D.ARTON_ROADS,N=Object.fromEntries(R.nodes.map(n=>[n.id,n.coord])),G={};
R.edges.forEach(e=>{const p=e.path||[N[e.from],N[e.to]],w=e.lengthKm??km(p);(G[e.from]??=[]).push([e.to,w,p]);(G[e.to]??=[]).push([e.from,w,[...p].reverse()])});
const perto=q=>Object.keys(G).reduce((m,i)=>map.distance(q,N[i])<map.distance(q,N[m])?i:m);
const s=perto(a),t=perto(b),dist={[s]:0},ant={},abertos=new Set([s]),feito=new Set();
while(abertos.size){const u=[...abertos].reduce((m,i)=>dist[i]<dist[m]?i:m);abertos.delete(u);feito.add(u);if(u==t)break;
for(const[v,w,p]of G[u])if(!feito.has(v)&&dist[u]+w<(dist[v]??1/0)){dist[v]=dist[u]+w;ant[v]=[u,p];abertos.add(v)}}
if(dist[t]==null)return null;let cam=[];for(let v=t;v!=s;v=ant[v][0])cam=[...ant[v][1],...cam];
return{linha:[a,N[s],...cam,N[t],b],km:dist[t]+km([a,N[s]])+km([N[t],b])}}
function desenha(){tmp.clearLayers();pts.forEach(p=>L.circleMarker(p,{radius:5,color:'#fff',fillColor:'#c62828',fillOpacity:1,interactive:false}).addTo(tmp));
if(pts.length>1)(modo=='regiao'?L.polygon:L.polyline)(pts,{color:'#ffd36b',weight:3,dashArray:'6 6',interactive:false}).addTo(tmp)}
function mostra(){if(modo=='cal')return calendario();let h='';
if(modo=='marca')h='Toque no mapa onde fica o local.';
if(modo=='regiao')h=`Clique para marcar os cantos (${pts.length}). <button id="fs">Salvar região</button>`;
if(modo=='medir')h=pts.length>1?`<b>${Math.round(km(pts))} km</b> · ${dias(km(pts))} dias<br>`+opVel():'Clique em dois ou mais pontos.';
if(modo=='rota'){h='Clique na origem e no destino (pode ser num lugar).';
if(pts.length==2){const r=atual=='arton'&&estrada(...pts),d=km(pts);desenha();
if(r)L.polyline(r.linha,{color:'#e53935',weight:4,interactive:false}).addTo(tmp);
h=(r?`Pelas estradas: <b>${Math.round(r.km)} km</b> · ${dias(r.km)} dias<br>`:'Sem rota por estrada.<br>')+`Em linha reta: ${Math.round(d)} km · ${dias(d)} dias<br>${opVel()}<br><button id="fa">Avançar o calendário (${Math.ceil(+dias(r?r.km:d).replace(',','.'))} dias)</button>`;
cx.dataset.n=Math.ceil((r?r.km:d)/(VEL[vel]/(dificil?2:1)))}}
cx.innerHTML=h+(pts.length?' <button id="fl">Limpar</button>':'');
const q=i=>cx.querySelector('#'+i);
if(q('fv'))q('fv').onchange=e=>{vel=e.target.value;mostra()};
if(q('fd'))q('fd').onchange=e=>{dificil=e.target.checked;mostra()};
if(q('fl'))q('fl').onclick=()=>usa(modo);
if(q('fa'))q('fa').onclick=()=>{anda(+cx.dataset.n);usa('cal')};
if(q('fs'))q('fs').onclick=()=>{if(pts.length<3)return alert('Marque pelo menos 3 pontos.');abre({tipo:'regiao',p:[...pts]})}}
function ponto(ll){if(!form.hidden){if(ed.tipo=='marca'){ed.p=[[ll.lat,ll.lng]];rasc.setLatLng(ll)}return}if(!modo||modo=='cal')return;const p=[ll.lat,ll.lng];map.closePopup();
if(modo=='marca')return abre({tipo:'marca',p:[p]});if(modo=='rota'&&pts.length==2)pts=[];pts.push(p);desenha();mostra()}
/* ---------- locais (meus: neste aparelho · da mesa: Supabase, via js/mapa.js) ---------- */
const G=d=>`<path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const CATS={
marcador:['Marcador','#c62828','M13 9a4 4 0 100 8 4 4 0 000-8z'],
cidade:['Cidade','#1565c0','M7 19v-7h5v7M12 19V7h7v12M6 19h14'],
vila:['Vila','#6d4c41','M6 13l7-6 7 6M8 12v7h10v-7'],
taverna:['Taverna','#b26a00','M8 8h8v11H8zM16 10h3v5h-3'],
loja:['Loja','#2e7d32','M7 11h12v8H7zM10 11V9a3 3 0 016 0v2'],
templo:['Templo','#7b4fa8','M6 11l7-4 7 4zM9 12v6M13 12v6M17 12v6M6 19h14'],
forte:['Forte','#455a64','M8 19V8h2v3h2V8h2v3h2V8h2v11z'],
masmorra:['Masmorra','#37263f','M7 19v-6a6 6 0 0112 0v6zM11 19v-7M15 19v-7'],
ruina:['Ruína','#7d6b55','M7 19V8l3 3V9M13 19v-6M18 19v-9l-2 2M6 19h14'],
porto:['Porto','#00798c','M13 9v10M10 11h6M7 14c0 7 12 7 12 0M13 6v3'],
acampamento:['Acampamento','#558b2f','M6 19l7-12 7 12zM13 19l-3 0 3-6 3 6z'],
perigo:['Perigo','#8e1f1f','M13 7l7 12H6zM13 11v3M13 17v.1'],
missao:['Missão','#a67c00','M13 7v7M13 18v.5'],
segredo:['Segredo','#333f48','M10 10c0-4 7-4 6 0 0 2-3 2-3 5M13 19v.1']};
const cat=i=>Object.hasOwn(CATS,i.cat)?CATS[i.cat]:CATS.marcador;
const pino=(c,w=30,h=44)=>`<svg width="${w}" height="${h}" viewBox="-1 -1 28 40"><path d="${GOTA}" fill="${c[1]}" stroke="#fff" stroke-width="2"/>${G(c[2])}</svg>`;
const icoLocal=c=>L.divIcon({className:'pin',html:pino(c),iconSize:[30,44],iconAnchor:[15,42],popupAnchor:[0,-40],tooltipAnchor:[0,-30]});

let ponte=null;try{if(parent!==window)ponte=parent.ArtonLocais||null}catch{}
const CM='arton_mapa_mesa';
let mesas=[],mesa=null,daMesa=[],erro='',ed=null,rasc=null;
const mestre=()=>!!(mesa&&mesa.gm);
const form=el('<form id="lf" hidden></form>');document.body.append(form);L.DomEvent.disableClickPropagation(form);L.DomEvent.disableScrollPropagation(form);

function fecha(){form.hidden=true;ed=null;if(rasc){rasc.remove();rasc=null}}
function abre(item){usa(null);ed={...item};const regiao=ed.tipo=='regiao',novo=!ed.id,comum=mesa&&mestre();
const quem=comum?(ed.mesa?(ed.visivel?'todos':'mestre'):(novo?'todos':'eu')):'eu';
const radio=(v,t,d)=>`<label class="vz"><input type="radio" name="quem" value="${v}"${v==quem?' checked':''}><span><b>${t}</b>${d}</span></label>`;
form.innerHTML=`<header><span id="lfp"></span><h3>${novo?'Novo':'Editar'} ${regiao?'região':'local'}</h3></header>
<label class="cp">Nome<input name="nome" required maxlength="80" autocomplete="off"></label>
${regiao?'':`<fieldset><legend>Categoria</legend><div class="cats">${Object.entries(CATS).map(([k,c])=>`<label><input type="radio" name="cat" value="${k}"${c==cat(ed)?' checked':''}><span>${pino(c,22,32)}${c[0]}</span></label>`).join('')}</div></fieldset>`}
<label class="cp">Descrição<textarea name="nota" rows="3" maxlength="2000"></textarea></label>
${comum?`<fieldset><legend>Quem vê</legend>${radio('todos','Toda a mesa','Os jogadores veem no mapa deles')}${radio('mestre','Só o mestre','Escondido até você revelar')}${ed.mesa?'':radio('eu','Só este aparelho','Não vai para a campanha')}</fieldset>`
:'<p class="av">Fica salvo só neste aparelho.</p>'}
<p class="av er" role="alert" hidden></p>
<footer><button type="button" data-x>Cancelar</button><button class="ok">Salvar ${regiao?'região':'local'}</button></footer>`;
form.nome.value=ed.nome||'';form.nota.value=ed.nota||'';
if(!regiao){rasc=L.marker(ed.p[0],{draggable:true,icon:icoLocal(cat(ed)),zIndexOffset:2000}).addTo(map);rasc.on('dragend',()=>{const q=rasc.getLatLng();ed.p=[[q.lat,q.lng]]})}
else rasc=L.polygon(ed.p,{color:'#ffd36b',dashArray:'6 6'}).addTo(map);
const previa=()=>{const c=regiao?null:cat({cat:form.elements.cat.value});form.querySelector('#lfp').innerHTML=c?pino(c):'⬠';if(c)rasc.setIcon(icoLocal(c))};
previa();form.onchange=e=>{if(e.target.name=='cat'){ed.cat=e.target.value;previa()}};
form.querySelector('[data-x]').onclick=fecha;form.hidden=false;if(innerWidth<600)$('p').classList.add('off');else form.nome.focus()}

form.onsubmit=async e=>{e.preventDefault();const nome=form.nome.value.trim();if(!nome)return form.nome.focus();
const item=ed,quem=form.elements.quem?.value||'eu',er=form.querySelector('.er'),ok=form.querySelector('.ok');
const n={id:item.id,mapa:item.mapa||atual,tipo:item.tipo,nome,nota:form.nota.value.trim(),p:item.p,cat:form.elements.cat?.value};
ok.disabled=true;er.hidden=true;
try{if(quem=='eu'){n.id||=Date.now();const k=S.itens.findIndex(x=>x.id==n.id);k<0?S.itens.push(n):S.itens[k]=n;salva()}
else{if(!item.mesa)n.id=crypto.randomUUID();await ponte.salva(mesa.id,n,quem=='todos');
if(item.id&&!item.mesa){S.itens=S.itens.filter(x=>x.id!=item.id);salva()}await recarrega()}
fecha();pinta()}catch(x){er.textContent=x.message||'Não consegui salvar.';er.hidden=false;ok.disabled=false}};

function popup(i){const c=el('<div></div>'),pode=!i.mesa||mestre();
c.innerHTML=`<b>${esc(i.nome)}</b><p style="white-space:pre-wrap">${esc(i.nota||'')}</p><small class="tipo">${i.tipo=='regiao'?'Região':cat(i)[0]}${i.mesa?(i.visivel?' da mesa':' escondido'):' só seu'}</small>`;
const bt=(t,f)=>{const b=el('<button type="button" class="pb"></button>');b.textContent=t;b.onclick=async()=>{try{await f()}catch(x){alert(x.message)}};c.append(b)};
if(pode){bt('Editar',()=>{map.closePopup();abre(i)});
if(i.mesa)bt(i.visivel?'Esconder':'Revelar',async()=>{await ponte.salva(mesa.id,i,!i.visivel);map.closePopup();await recarrega()});
bt('Excluir',async()=>{if(!confirm('Excluir '+i.nome+'?'))return;if(i.mesa){await ponte.apaga(mesa.id,i.id);map.closePopup();await recarrega()}else{S.itens=S.itens.filter(x=>x.id!=i.id);salva();map.closePopup();pinta()}})}
return c}

const objs=new Map();
function pinta(){const aberto=[...objs].find(([,o])=>o.isPopupOpen())?.[0];meus.clearLayers();objs.clear();const sec=$('meus');sec.innerHTML='';
if(mesas.length){const s=el('<select aria-label="Mesa"><option value="">Sem mesa (só meus locais)</option></select>');mesas.forEach(m=>s.add(new Option(m.nome+(m.gm?' (mestre)':''),m.id)));s.value=mesa?.id||'';
s.onchange=()=>{try{localStorage.setItem(CM,s.value)}catch{}fecha();abreMesa(s.value)};sec.append(s)}
if(erro){const p=el('<p class="av er"></p>');p.textContent=erro;sec.append(p)}
const busca=$('q').value.trim().toLowerCase();
for(const[titulo,itens]of[['Locais da mesa',daMesa],['Meus locais',S.itens]]){if(titulo=='Locais da mesa'&&!mesa)continue;
const h=el('<h2></h2>');h.textContent=titulo;sec.append(h);const ls=itens.filter(i=>i.mapa==atual&&Array.isArray(i.p)&&i.p.length);
if(!ls.length)sec.append(el(`<p class="av">${i0(titulo)}</p>`));
for(const i of ls){const o=(i.tipo=='marca'?L.marker(i.p[0],{icon:icoLocal(cat(i))}):L.polygon(i.p,{color:'#d81b60',fillOpacity:.2,dashArray:i.mesa&&!i.visivel?'5 5':null})).bindTooltip(esc(i.nome),{direction:'top',sticky:i.tipo!='marca'}).bindPopup(popup(i)).addTo(meus);
if(i.mesa&&!i.visivel&&o.setOpacity)o.setOpacity(.6);objs.set(i.id,o);
o.on('click',e=>{if(modo&&modo!='cal'){L.DomEvent.stop(e);ponto(e.latlng)}});
if(!i.nome.toLowerCase().includes(busca))continue;
const b=el('<button type="button"></button>');b.innerHTML=(i.tipo=='marca'?pino(cat(i),12,18):'⬠')+' '+esc(i.nome)+(i.mesa&&!i.visivel?' <i>(escondido)</i>':'');
b.onclick=()=>{$('cm').checked=true;meus.addTo(map);if(innerWidth<600)$('p').classList.add('off');map.setView(i.tipo=='marca'?i.p[0]:L.latLngBounds(i.p).getCenter());o.openPopup()};sec.append(b)}}
if(aberto!=null&&objs.has(aberto))objs.get(aberto).openPopup();
const ex=el('<button type="button">⬇ Exportar meus locais</button>'),im=el('<label>⬆ Importar <input type="file" accept=".json"></label>');
ex.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='meu-arton.json';a.click()};
im.firstElementChild.onchange=async e=>{try{const n=JSON.parse(await e.target.files[0].text());if(!Array.isArray(n.itens))throw 0;S=n;salva();pinta()}catch{alert('Arquivo inválido.')}};sec.append(ex,im)}
const i0=t=>t=='Meus locais'?'Toque em 📍 Novo local para criar o primeiro.':mestre()?'Nenhum local ainda. Crie com 📍 Novo local.':'O mestre ainda não revelou nenhum local.';

async function recarrega(){const m=mesa;if(!m){daMesa=[];return pinta()}
try{const l=await ponte.lista(m.id);if(mesa!==m)return;daMesa=l;erro=''}catch(x){erro=x.message}pinta()}
function abreMesa(id){mesa=mesas.find(m=>m.id==id)||null;daMesa=[];erro='';ponte.observa(mesa?.id,recarrega);return recarrega()}
function sincroniza(){if(!ponte)return;const i=ponte.info();mesas=i.mesas;let salvo=null;try{salvo=localStorage.getItem(CM)}catch{}
const id=i.atual||(salvo??(mesas.length==1?mesas[0].id:''));if(!form.hidden&&mesa?.id==id)return;fecha();abreMesa(id)}
const num=()=>(S.data.a-1420)*360+(S.data.m-1)*30+S.data.d-10;
function anda(n){const t=(S.data.a)*360+(S.data.m-1)*30+S.data.d-1+n;S.data={a:Math.floor(t/360),m:Math.floor(t%360/30)+1,d:t%30+1};salva()}
function calendario(){const{a,m,d}=S.data,sem=((num()%7)+7)%7,f=FESTAS.filter(x=>x[0]==m&&d>=x[1]&&d<x[1]+x[2]).map(x=>x[3]);
let g=SEM.map(s=>'<i>'+s.slice(0,3)+'</i>').join('');const ini=((sem-(d-1)%7)+7)%7;g+='<i></i>'.repeat(ini);
for(let k=1;k<=30;k++)g+=`<button data-d="${k}" class="${k==d?'on':''}">${k}${FESTAS.some(x=>x[0]==m&&k>=x[1]&&k<x[1]+x[2])?'•':''}</button>`;
cx.innerHTML=`<b>${SEM[sem]}, ${d} de ${MESES[m-1]} de ${a}</b><br>${f.join(', ')}<div class="cg">${g}</div><button data-n="-30">« mês</button><button data-n="-1">‹ dia</button><button data-n="1">dia ›</button><button data-n="30">mês »</button>`;
cx.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{anda(+b.dataset.n);calendario()});
cx.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.data.d=+b.dataset.d;salva();calendario()})}
map.on('click',e=>ponto(e.latlng));
const liga=()=>list.forEach(x=>x.m.on('click',()=>{if(modo&&modo!='cal')ponto(x.m.getLatLng())}));
$('r').after(el('<div id="meus"></div>'));
$('opts').append(el('<label><input type="checkbox" id="cm" checked>Meus</label>'));$('cm').onchange=()=>$('cm').checked?meus.addTo(map):meus.remove();
const antigo=load;load=id=>{atual=id;usa(null);fecha();antigo(id);liga();pinta()};liga();pinta();
$('q').addEventListener('input',pinta);window.locaisAbriu=sincroniza;sincroniza();
})();
