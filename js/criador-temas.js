/* ===== Criador de temas: temas feitos pela pessoa, salvos no aparelho, com importar/exportar ===== */
(()=>{
const K='arton_temas_meus';
const FONTES=['Padrão do site','Cinzel','Cinzel Decorative','MedievalIM Fell English','IM Fell English','Uncial Antiqua','Pirata One','UnifrakturCook','Orbitron','Press Start 2P','Creepster','Dancing Script','Quicksand','Merriweather','Inter'].filter(f=>f!='MedievalIM Fell English');
const MOV={cair:'Cair',subir:'Subir',flutuar:'Flutuar',direcao:'Na direção escolhida',piscar:'Piscar',cruzar:'Atravessar',redemoinho:'Redemoinho'};
/* [chave, rótulo, tipo, padrão, extra] */
const G=[
['🎨 Cores',[['bg','Fundo','cor','#0d0b16'],['bg2','Fundo dos cartões (base)','cor','#14111f'],['card','Cartões (topo)','cor','#1d1930'],['ink','Texto','cor','#f1ecff'],['mut','Texto apagado','cor','#9d94b8'],['line','Bordas','cor','#3a3255'],['ac','Destaque 1','cor','#c9a227'],['ac2','Destaque 2','cor','#e0508a']]],
['🔤 Letras',[['ft','Títulos','op','Padrão do site',FONTES],['fc','Texto','op','Padrão do site',FONTES],['tam','Tamanho do texto (%)','num',100,[85,125]],['tit','Efeito no título','op','nenhum',{nenhum:'Nenhum',brilho:'Brilho pulsando',arco:'Cores correndo',tremor:'Tremor',flutua:'Flutuar'}]]],
['🔲 Cartões e botões',[['raio','Arredondamento','num',16,[0,32]],['borda','Espessura da borda','num',1,[0,6]],['estilo','Estilo da borda','op','solid',{solid:'Lisa',dashed:'Tracejada',dotted:'Pontilhada',double:'Dupla',ridge:'Entalhada'}],['opac','Opacidade dos cartões (%)','num',95,[20,100]],['brilho','Brilho em volta','num',0,[0,30]],['anim','Animação dos cartões','op','nenhuma',{nenhuma:'Nenhuma',pulso:'Aura pulsando',correr:'Borda mudando de cor',surgir:'Surgir ao abrir',deslizar:'Entrar deslizando',virar:'Entrar virando',saltar:'Entrar saltando'}]]],
['🖼️ Imagens',[['fundo','Fundo da tela','img','',1600],['modo','Como encaixar o fundo','op','cover',{cover:'Preencher',contain:'Inteira',tile:'Repetir lado a lado'}],['escuro','Escurecer o fundo (%)','num',40,[0,90]],['desfoque','Desfocar o fundo','num',0,[0,12]],['mexe','Movimento do fundo','op','parado',{parado:'Parado',zoom:'Zoom lento',passeio:'Passear'}],['textura','Textura dos cartões','img','',700],['faixa','Faixa do topo','img','',1400],['canto','Enfeite no canto dos cartões','img','',220],['selo','Símbolo ao lado do título','img','',180],['cursor','Cursor do mouse (computador)','img','',32]]],
['✨ Partículas',[['part','Emojis ou símbolos (ex.: 🌸✨)','txt',''],['pimg','Ou uma imagem','img','',96],['mov','Movimento','op','cair',MOV],['qtd','Quantidade','num',18,[1,50]],['ptam','Tamanho','num',20,[8,64]],['vel','Segundos por volta','num',12,[3,30]],['dir','Direção em graus (0 = direita, 90 = baixo)','num',90,[0,359]],['pgiro','Girar sozinhas','op','nao',{nao:'Não',sim:'Sim'}],['popac','Opacidade (%)','num',80,[10,100]]]],
['🖱️ Cursor',[['curs','Cursor (computador)','op','normal',{normal:'Normal',crosshair:'Mira',emoji:'Emoji abaixo'}],['cemoji','Emoji do cursor','txt','🗡️'],['ctam','Tamanho do emoji','num',32,[16,64]],['cursor2','Imagem sobre botões e links','img','',32]]],
['🐾 Seguir o mouse ou o dedo',[['seg','Efeito','op','nada',{nada:'Nenhum',rastro:'Rastro',seguidor:'Companheiro que segue',anel:'Anel mágico',lanterna:'Lanterna no escuro'}],['segtxt','Emojis','txt','✨'],['segimg','Ou uma imagem','img','',96],['segtam','Tamanho','num',22,[8,80]]]],
['💥 Ao clicar ou tocar',[['cli','Animação','op','nada',{nada:'Nenhuma',explosao:'Explosão',onda:'Ondas',subir:'Subindo',queda:'Caindo',carimbo:'Carimbo',tremer:'Tremer a tela'}],['clitxt','Emojis','txt','💥✨'],['cliimg','Ou uma imagem','img','',96],['cliqtd','Quantidade','num',10,[1,24]],['clitam','Tamanho','num',22,[10,72]],['som','Som','op','nada',{nada:'Sem som',clique:'Clique',moeda:'Moeda',magia:'Magia',tambor:'Tambor'}]]],
['🐉 Passando pela tela',[['patxt','Emojis (ex.: 🐉)','txt',''],['paimg','Ou uma imagem','img','',400],['padir','Direção','op','dir',{dir:'Esquerda → direita',esq:'Direita → esquerda',baixo:'Cima → baixo',cima:'Baixo → cima',diag:'Diagonal',sorte:'Sorteada'}],['pamov','Jeito de passar','op','reto',{reto:'Reto',onda:'Ondulando',pulo:'Pulando',giro:'Girando'}],['pacada','Aparece a cada (segundos)','num',15,[3,90]],['padur','Demora para atravessar (s)','num',8,[2,30]],['patam','Tamanho','num',64,[20,300]]]],
['🌫️ Camadas e reação',[['camada','Efeito sobre a tela','op','nada',{nada:'Nenhum',vinheta:'Vinheta',neblina:'Neblina',linhas:'Linhas de tela antiga',estrelas:'Céu estrelado',aurora:'Aurora',raios:'Relâmpagos'}],['cforca','Força do efeito (%)','num',50,[10,100]],['hover','Passar o mouse nos cartões','op','nada',{nada:'Nada',levantar:'Levantar',crescer:'Crescer',brilhar:'Brilhar',inclinar:'Inclinar'}]]]];
const CAMPOS=G.flatMap(g=>g[1]);
const PRONTOS={'Taverna':{bg:'#1a100a',bg2:'#24160d',card:'#342013',ink:'#f6e7c8',mut:'#b89c78',line:'#6b4a2b',ac:'#e8a33d',ac2:'#c2552d',ft:'Cinzel',part:'🔥',mov:'subir',qtd:10},'Floresta':{bg:'#07140d',bg2:'#0c1f14',card:'#123020',ink:'#e6f7e9',mut:'#8fb59a',line:'#2c5a3d',ac:'#7ddc6f',ac2:'#d9c25a',ft:'IM Fell English',part:'🍃',anim:'pulso',brilho:8},'Abismo':{bg:'#05020a',bg2:'#0d0618',card:'#170a29',ink:'#eadcff',mut:'#8d76ad',line:'#3d2463',ac:'#a855f7',ac2:'#ef4444',ft:'Creepster',tit:'brilho',part:'👁️',mov:'piscar',anim:'correr',brilho:14},'Dragão':{bg:'#140606',card:'#2a0c0a',bg2:'#1d0807',ac:'#ff6a2b',ac2:'#ffc53d',line:'#6e2418',ft:'Pirata One',part:'🔥',mov:'direcao',dir:285,patxt:'🐉',patam:120,pamov:'onda',cli:'explosao',clitxt:'🔥💥',seg:'rastro',segtxt:'🔥',curs:'emoji',camada:'vinheta',som:'tambor'},'Arcano':{ac:'#38bdf8',ac2:'#c084fc',part:'✦',mov:'redemoinho',cli:'onda',seg:'anel',camada:'estrelas',hover:'brilhar',som:'magia'},'Celestial':{bg:'#eef4ff',bg2:'#f8fbff',card:'#ffffff',ink:'#1c2540',mut:'#5d6a8c',line:'#c5d3f0',ac:'#2563eb',ac2:'#b7791f',ft:'Cinzel Decorative',part:'✨',mov:'flutuar',raio:24}};

/* CSS livre: não pode buscar nada na internet (um tema recebido serviria para rastrear quem usa). Só data: e #âncora */
const cssSeguro=c=>{const d=c.replace(/\\([0-9a-f]{1,6})\s?|\\([\s\S])/gi,(m,h,x)=>h?String.fromCodePoint(Math.min(parseInt(h,16),0x10ffff)):x);
 return !/@import|image-set\s*\(|src\s*\(|url\(\s*(?!["']?(data:|#))/i.test(d)};
/* tudo que vem de arquivo passa por aqui: só entra cor, número, opção e imagem em base64 */
function limpo(o){const t={id:/^meu-\w+$/.test(o&&o.id)?o.id:'meu-'+Math.random().toString(36).slice(2,9),nome:String(o&&o.nome||'Meu tema').slice(0,40)};
 for(const [k,,tp,d,x] of CAMPOS){const v=o&&o[k];
  t[k]=tp=='cor'?(/^#[0-9a-f]{6}$/i.test(v)?v:d):tp=='num'?(v!==undefined&&isFinite(v)?Math.min(x[1],Math.max(x[0],+v)):d):tp=='op'?((Array.isArray(x)?x.includes(v):Object.hasOwn(x,v))?v:d):tp=='img'?(/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+\/=]+$/i.test(v)?v:''):String(v||'').slice(0,24)}
 const c=String(o&&o.css||'').slice(0,20000);t.css=cssSeguro(c)?c:'';
 return t}
let meus=[];try{meus=JSON.parse(localStorage.getItem(K)||'[]').map(limpo)}catch(e){}
function guardar(){try{localStorage.setItem(K,JSON.stringify(meus))}catch(e){toast('Sem espaço para salvar: use imagens menores ou apague um tema')}}
function registrar(){for(let i=SKINS.length;i--;)if(String(SKINS[i][0]).startsWith('meu-'))SKINS.splice(i,1);
 meus.forEach(t=>SKINS.push([t.id,esc('🛠️ '+t.nome)]))}

const css=document.createElement('style'),fx=document.createElement('div'),fundo=document.createElement('div');
fx.id='tm-fx';fundo.id='tm-bg';fx.setAttribute('aria-hidden','true');fundo.setAttribute('aria-hidden','true');
const livre=document.createElement('style'),semCss=/[?&]semcss/.test(location.search);
document.head.append(css,livre);document.body.append(fundo,fx);
let feito='';
function pinta(){
 const t=meus.find(x=>x.id==document.documentElement.dataset.skin),sig=t?JSON.stringify(t):'';
 if(sig==feito)return;feito=sig;document.dispatchEvent(new CustomEvent('tema-pinta',{detail:t||null}));css.textContent='';livre.textContent=t&&!semCss?t.css:'';fx.textContent='';if(!t)return;
 const R=`html:root[data-skin="${t.id}"]`,u=i=>`url("${i}")`,fonte=f=>f==FONTES[0]?'':`'${f}',serif`;
 [t.ft,t.fc].filter(f=>f!=FONTES[0]).forEach(f=>{const id='tmf-'+f.replace(/ /g,'-');if(!document.getElementById(id)){const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+'&display=swap';document.head.append(l)}});
 let c=`${R}{${['bg','bg2','ink','mut','line','ac','ac2'].map(k=>`--${k}:${t[k]}`).join(';')};--card:color-mix(in srgb,${t.card} ${t.opac}%,transparent);${fonte(t.fc)?`--fd:${fonte(t.fc)};`:''}background:${t.bg};font-size:${t.tam}%}
 ${R} body{background:transparent;color:${t.ink}}
 ${R} .card{border:${t.borda}px ${t.estilo} ${t.line};border-radius:${t.raio}px;box-shadow:0 0 ${t.brilho}px ${t.ac};background:${t.textura?u(t.textura)+',':''}linear-gradient(160deg,var(--card),color-mix(in srgb,${t.bg2} ${t.opac}%,transparent));${t.textura?'background-blend-mode:soft-light,normal;':''}}
 ${R} button{border-radius:${Math.min(t.raio,20)}px}`;
 if(fonte(t.ft))c+=`${R} h1,${R} h2,${R} h3{font-family:${fonte(t.ft)}}`;
 if(t.canto)c+=`${R} .card{position:relative}${R} .card::after{content:'';position:absolute;top:4px;right:4px;width:44px;height:44px;background:${u(t.canto)} center/contain no-repeat;pointer-events:none}`;
 if(t.faixa)c+=`${R} header{background:${u(t.faixa)} center/cover}`;
 if(t.selo)c+=`${R} header .selo img{content:${u(t.selo)};object-fit:contain}`;
 if(t.cursor)c+=`${R},${R} body{cursor:${u(t.cursor)},auto}`;
 if(t.fundo)c+=`${R} #tm-bg{display:block;background:linear-gradient(rgb(0 0 0/${t.escuro}%),rgb(0 0 0/${t.escuro}%)),${u(t.fundo)} center/${t.modo=='tile'?'auto repeat':t.modo+' no-repeat'};filter:blur(${t.desfoque}px);${t.mexe=='parado'?'':`animation:tm-${t.mexe} 40s ease-in-out infinite alternate`}}`;
 const T={brilho:'tm-brilho 2s',arco:'tm-arco 5s linear',tremor:'tm-tremor .4s',flutua:'tm-flutua 3s'}[t.tit];
 if(T)c+=`${R} header h1{animation:${T} infinite}`;
 if(t.anim!='nenhuma')c+=`${R} .card{animation:${['surgir','deslizar','virar','saltar'].includes(t.anim)?`tm-${t.anim} .5s both`:t.anim=='pulso'?'tm-pulso 3s infinite':'tm-arco 8s linear infinite'}}`;
 css.textContent=c+`@media(prefers-reduced-motion:reduce){${R} *,${R} #tm-bg{animation:none!important}#tm-fx{display:none}}`;
 const s=[...new Intl.Segmenter().segment(t.part.replace(/\s/g,''))].map(x=>x.segment);
 if(t.pimg||s.length)for(let i=0;i<t.qtd;i++){const p=document.createElement(t.pimg?'img':'span');
  if(t.pimg){p.src=t.pimg;p.alt='';p.style.width=t.ptam+'px'}else{p.textContent=s[i%s.length];p.style.fontSize=t.ptam+'px'}
  const d=t.vel*(.7+Math.random()*.6);p.style.opacity=t.popac/100;p.style.rotate='0deg';if(t.pgiro=='sim')p.dataset.gira='';
  p.style.setProperty('--dx',Math.cos(t.dir*Math.PI/180));p.style.setProperty('--dy',Math.sin(t.dir*Math.PI/180));
  p.style.cssText+=`;left:${Math.random()*96}%;top:${Math.random()*96}%;animation:tm-${t.mov} ${d}s linear ${-Math.random()*d}s infinite${t.pgiro=='sim'?`,tm-gira ${d/2}s linear infinite`:''}`;fx.append(p)}
}
new MutationObserver(pinta).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']});

/* ---------- editor: painel solto, o site atrás é a prévia ---------- */
let ed=null;
const usar=id=>{gravaLS('arton_skin',id);aplicaTema();pinta()};
function campo(t,[k,l,tp,,x]){const v=t[k];
 if(tp=='cor')return `<label class="tm-l">${l}<input type="color" data-tk="${k}" value="${v}"></label>`;
 if(tp=='num')return `<label class="tm-l">${l}<input type="range" data-tk="${k}" min="${x[0]}" max="${x[1]}" value="${v}"></label>`;
 if(tp=='op')return `<label class="tm-l">${l}<select data-tk="${k}">${Object.entries(x).map(([a,b])=>{const val=Array.isArray(x)?b:a;return `<option value="${val}"${val==v?' selected':''}>${b}</option>`}).join('')}</select></label>`;
 if(tp=='txt')return `<label class="tm-l">${l}<input type="text" data-tk="${k}" value="${esc(v)}"></label>`;
 return `<div class="tm-l">${l}<div class="tm-i">${v?`<img src="${v}" alt=""><button type="button" data-ct="semimg" data-k="${k}">Tirar</button>`:''}<input type="file" accept="image/*" data-tk="${k}" aria-label="${l}"></div></div>`}
function desenha(aberto){
 const t=meus.find(x=>x.id==ed);if(!t)return fecha();
 let p=$('tm-ed');if(!p){p=document.createElement('div');p.id='tm-ed';p.setAttribute('role','dialog');p.setAttribute('aria-label','Criador de temas');document.body.append(p)}
 const ab=aberto||[...p.querySelectorAll('details')].map(d=>d.open),y=p.scrollTop;
 p.innerHTML=`<div class="tm-top"><b>🛠️ Criar tema</b><button type="button" data-ct="fechar">✓ Pronto</button></div>
 <label class="tm-l">Meus temas<select data-ct="troca">${meus.map(m=>`<option value="${m.id}"${m.id==ed?' selected':''}>${esc(m.nome)}</option>`).join('')}</select></label>
 <label class="tm-l">Nome<input type="text" data-tk="nome" maxlength="40" value="${esc(t.nome)}"></label>
 <div class="tm-b">${[['novo','＋ Novo'],['copia','⧉ Duplicar'],['sorte','🎲 Cores'],['exporta','⬇️ Exportar'],['importa','⬆️ Importar'],['apaga','🗑️ Apagar']].map(([a,b])=>`<button type="button" data-ct="${a}">${b}</button>`).join('')}</div>
 <div class="tm-b">Começar de: ${Object.keys(PRONTOS).map(n=>`<button type="button" data-ct="pronto" data-k="${n}">${n}</button>`).join('')}</div>
 ${G.map(([n,cs],i)=>`<details${ab[i]?' open':''}><summary>${n}</summary>${cs.map(c=>campo(t,c)).join('')}</details>`).join('')}
 <details${ab[G.length]?' open':''}><summary>💻 CSS (para quem programa)</summary>
 <p class="dica">Vale só enquanto este tema está em uso. Variáveis: --bg, --bg2, --card, --ink, --mut, --line, --ac, --ac2. Alvos úteis: .card, button, header, header h1, .fld, #tm-bg (fundo), #tm-fx (partículas). @keyframes funciona. Imagens só em data:.</p>
 <textarea data-css rows="10" spellcheck="false" aria-label="CSS do tema" placeholder=".card { transform: rotate(-.3deg) }">${esc(t.css)}</textarea><div class="tm-b"><button type="button" data-ct="css">▶ Aplicar CSS</button></div></details>
 <p class="dica">Tudo é salvo na hora, neste aparelho. Para usar em outro ou passar para alguém, exporte.</p><input type="file" accept=".json,application/json" data-ct="arquivo" hidden>`;
 p.scrollTop=y;
}
function novo(base){const t=limpo({...base,id:''});meus.push(t);ed=t.id;guardar();registrar();usar(t.id);desenha([1])}
function fecha(){$('tm-ed')&&$('tm-ed').remove();ed=null}
window.criadorTemas=()=>{const a=meus.find(x=>x.id==skinAtual())||meus[0];if(!a)return novo({nome:'Meu tema'});ed=a.id;usar(a.id);desenha([1])};
function muda(k,v){const i=meus.findIndex(x=>x.id==ed);meus[i]=limpo({...meus[i],[k]:v});guardar();feito='';pinta()}
async function imagem(f,max){
 const ler=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
 if(f.type=='image/gif'&&f.size<1e6&&max>32)return ler(f);   /* GIF pequeno continua animado */
 const b=await createImageBitmap(f),e=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(b.width*e));c.height=Math.max(1,Math.round(b.height*e));c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/webp',.82)}
document.addEventListener('input',e=>{const el=e.target;if(el.closest('#tm-ed')&&el.dataset.tk&&el.type!='file')muda(el.dataset.tk,el.value)});
document.addEventListener('change',async e=>{const el=e.target;if(!el.closest('#tm-ed'))return;
 if(el.dataset.ct=='troca'){ed=el.value;usar(ed);desenha()}
 else if(el.dataset.tk=='nome'){registrar();desenha()}
 else if(el.type=='file'&&el.files[0]){try{
  if(el.dataset.ct=='arquivo'){const j=JSON.parse(await el.files[0].text());const l=[].concat(j.temas||j);
   if(l.some(o=>o.css)&&!confirm('Este tema traz CSS próprio, que pode mudar qualquer parte da tela. Importar o CSS também?'))l.forEach(o=>delete o.css);
   l.forEach(o=>novo({...o,id:''}));toast('Tema importado')}
  else{muda(el.dataset.tk,await imagem(el.files[0],CAMPOS.find(c=>c[0]==el.dataset.tk)[4]));desenha()}
 }catch(x){toast('Não consegui ler esse arquivo')}}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-ct]');if(!b)return;const a=b.dataset.ct,t=meus.find(x=>x.id==ed);
 if(a=='abrir'){fechaJanela();criadorTemas()}
 else if(a=='fechar')fecha();
 else if(a=='novo')novo({nome:'Meu tema '+(meus.length+1)});
 else if(a=='copia')novo({...t,nome:t.nome+' (cópia)'});
 else if(a=='css'){const v=$('tm-ed').querySelector('[data-css]').value,antes=t.css;
  if(v.length>20000)return toast('CSS grande demais (máximo de 20 mil caracteres)');
  if(!cssSeguro(v))return toast('Tire @import, image-set e url() da internet: só data: é aceito');
  muda('css',v);
  /* se o CSS sumiu com o editor, volta ao anterior */
  const q=$('tm-ed').querySelector('[data-ct="fechar"]'),r=q.getBoundingClientRect(),st=getComputedStyle($('tm-ed'));
  if(!q.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||+st.opacity<.3){muda('css',antes);toast('Esse CSS escondia o editor, então foi desfeito')}else toast('CSS aplicado')}
 else if(a=='semimg'){muda(b.dataset.k,'');desenha()}
 else if(a=='pronto'){const o={...t,...Object.fromEntries(CAMPOS.filter(c=>c[2]!='img').map(c=>[c[0],c[3]])),...PRONTOS[b.dataset.k]};meus[meus.indexOf(t)]=limpo(o);guardar();feito='';pinta();desenha()}
 else if(a=='sorte'){const h=Math.random()*360|0,hex=(d,s,l)=>{const f=n=>{const q=(n+(h+d)/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(q-3,9-q,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
  Object.entries({bg:hex(0,.4,.06),bg2:hex(0,.4,.1),card:hex(0,.35,.15),ink:hex(0,.3,.94),mut:hex(0,.2,.66),line:hex(0,.35,.3),ac:hex(150,.8,.62),ac2:hex(60,.8,.62)}).forEach(([k,v])=>muda(k,v));desenha()}
 else if(a=='importa')$('tm-ed').querySelector('[data-ct="arquivo"]').click();
 else if(a=='exporta'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:'application/json'}));l.download='tema-'+(t.nome.replace(/[^\p{L}\p{N}]+/gu,'-')||'arton')+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)}
 else if(a=='apaga'&&confirm(`Apagar o tema “${t.nome}”?`)){meus=meus.filter(x=>x.id!=ed);guardar();registrar();usar(meus[0]?meus[0].id:'neon');if(meus[0]){ed=meus[0].id;desenha()}else fecha()}
});
const fechaJanela=()=>$('modal').close();
registrar();aplicaTema();pinta();
})();
