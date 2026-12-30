/* 🔮 O Segredo de Ranthur (SdR) no VTT — Escudo do Mestre da Jornada Heroica de Carlos Barbosa (só o mestre).
   Texto: js/data/ranthur-texto.js (SDRTXT), baixado só na primeira abertura. Carrega DEPOIS de vtt.js. */
(function(){
 if(typeof VT=='undefined'||typeof vtLayout!='function')return;
 const S=VT.ui.sdr=Object.assign({x:120,y:96,w:520,h:0,min:false},VT.ui.sdr);
 const ab={};let q='',carga=null;
 const win=()=>$('vtsdr'),aberta=()=>!!win()&&!win().hidden,gm=()=>typeof vtGmI=='function'?vtGmI():true;
 const salva=()=>{if(typeof vtUiSalva=='function')vtUiSalva()};
 const nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const acha=id=>SDRTXT.flatMap(T=>T.s).find(s=>s.id==id);
 /* ---- grupos da janela ---- */
 const GRUPOS=[
  ['camp','📖','Campanha e como conduzir','',['a1-0','a1-2','a1-3','a1-4']],
  ['a1','🌲','Arco I · Floresta de Tollon','1º ao 10º nível'],
  ['a2','⛰️','Arco II · Montanhas Uivantes',''],
  ['a3','⚒️','Arco III · Doherimm',''],
  ['sec','📜','Missões secundárias','',['a1-8','a2-1','a3-1','a3-14']],
  ['npc','👥','NPCs e criaturas','',['a1-26','a2-19','a3-16']]];
 const FORA=new Set(GRUPOS.flatMap(g=>g[4]||[]));
 const secs=g=>g[4]?g[4].map(acha).filter(Boolean):SDRTXT.find(T=>T.id==g[0]).s.filter(s=>!FORA.has(s.id));
 const grupoDe=id=>GRUPOS.find(g=>g[4]?g[4].includes(id):g[0]==id.split('-')[0]);
 const arco=id=>SDRTXT.find(T=>T.id==id.split('-')[0]).n.split(' · ')[0];
 const ehParte=s=>/^Parte [IVX]+ - /.test(s.n)&&s.b.every(b=>b[0]=='pg'||b[0]=='h3');
 const ficha=n=>typeof AMF!='undefined'?AMF.find(a=>a.lv==SDR_LV&&nz(a.n)==nz(n)):null;
 /* trecho que sobrou de uma ficha cortada pela virada de página: some se a ficha pronta já o tem */
 const jaNaFicha=b=>{if(typeof AMF=='undefined'||!b[2][0])return false;const t=nz(b[2][0][1]).slice(0,30);
  return t.length>12&&AMF.some(a=>a.lv==SDR_LV&&nz([...a.aq,...a.hb.flat()].join(' ')).includes(t))};

 /* ---- arruma o que veio torto da extração do PDF (só na exibição) ---- */
 function arruma(l){const o=[];let loc='';
  for(const b of l){const u=o[o.length-1];
   if(b[0]=='cx'&&!b[1]&&b[2].length==1&&/^Local \d+$/.test(b[2][0][1])){loc=b[2][0][1];continue}
   if(b[0]=='h3'){const t=b[1].charAt(0).toUpperCase()+b[1].slice(1);
    if(u&&u[0]=='h3'&&/ (do|da|de|dos|das|e)$/i.test(u[1])){u[1]+=' '+t;continue}
    o.push(['h3',t,loc]);loc='';continue}
   const num=b[0]=='p'&&/^\d{1,2}\. .{1,40}$/.test(b[1])?[b[1]]:b[0]=='tb'&&b[1].flat().every(c=>/^\d{1,2}\. /.test(c))?b[1].flat():null;
   if(num){if(u&&u[0]=='nl')u[1].push(...num);else o.push(['nl',[...num]]);continue}
   o.push([...b])}
  return o}

 function fichaHTML(a,aberta){
  return `<details class="sdrfc"${aberta?' open':''}><summary><span class="sdrfn">📊 ${esc(a.n)}</span><span class="vxnd">ND ${esc(a.nd)}</span><small>${esc(a.t)}</small></summary>
  <div class="sdrfb">${amxFicha(a)}<div class="vxbt"><button type="button" data-sdr="copiar" data-v="${a.id}">📋 Copiar</button></div></div></details>`}
 function sbHTML(b){
  if(b[1].startsWith('Ficha')&&jaNaFicha(b))return '';
  const [nome,nd]=b[1].split(' · '),a=ficha(nome);
  if(a&&typeof amxFicha=='function')return fichaHTML(a);
  return `<details class="sdrfc"><summary><span class="sdrfn">📊 ${esc(nome)}</span>${nd?`<span class="vxnd">${esc(nd)}</span>`:''}</summary><div class="sdrfb">${b[2].map(([k,x])=>`<p>${k?`<b>${esc(k)}</b> `:''}${esc(x)}</p>`).join('')}</div></details>`}
 function itens(l){let o='',ul=false,h=0;
  for(const b of l){const [t,v]=b;if(t=='li'){if(!ul){o+='<ul class="rbm">';ul=true}o+=`<li>${esc(v)}</li>`;continue}
   if(ul){o+='</ul>';ul=false}
   if(t=='pg')o+=`<div class="sdrpg"><span>p. ${v}</span></div>`;
   else if(t=='h3')o+=`<h4 class="sdrh" data-h="${h++}">${esc(v)}${b[2]?`<span class="vxnd">${esc(b[2])}</span>`:''}</h4>`;
   else if(t=='h4')o+=`<h5 class="sdrh4">${esc(v)}</h5>`;
   else if(t=='nl')o+=`<ol class="sdrloc">${v.map(x=>/^(\d+)\. (.*)$/.exec(x)).sort((x,y)=>x[1]-y[1]).map(([,n,x])=>`<li><b>${n}</b>${esc(x)}</li>`).join('')}</ol>`;
   else if(t=='tb')o+=`<div class="sdrrol"><table class="sdrtb">${v.map((r,i)=>'<tr>'+r.map(c=>i||!/^[A-ZÀ-Ú][a-zà-ú]+$/.test(c)?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')+'</tr>').join('')}</table></div>`;
   else if(t=='sb')o+=sbHTML(b);
   else if(t=='cx')o+=`<aside class="sdrcx">${v?`<b class="sdrt">📌 ${esc(v)}</b>`:''}${itens(b[2])}</aside>`;
   else o+=`<p${/^[“"]/.test(v)?' class="sdrfala"':/^[^.:]{2,28}:$/.test(v)?' class="sdrlb"':''}>${esc(v)}</p>`}
  return o+(ul?'</ul>':'')}
 function corpo(s){
  const l=arruma(s.b),hs=l.filter(b=>b[0]=='h3');
  /* o primeiro título costuma repetir o nome da seção */
  if(hs[0]&&nz(hs[0][1])==nz(s.n)){l.splice(l.indexOf(hs[0]),1);hs.shift()}
  return (hs.length>2?`<nav class="sdridx" aria-label="Neste trecho">${hs.map((b,i)=>`<button type="button" data-sdr="h" data-v="${i}">${esc(b[1])}</button>`).join('')}</nav>`:'')+itens(l)}

 const secHTML=s=>ehParte(s)?`<h3 class="sdrparte">${esc(s.n.replace(' - ',' · '))}</h3>`
  :`<details class="vxd" data-sk="${s.id}"${ab[s.id]?' open':''}><summary><b>${esc(s.n)}</b><span class="grow"></span><span class="vxpg">p. ${s.pg}</span></summary><div class="vxcorpo">${ab[s.id]?corpo(s):''}</div></details>`;
 function grupoHTML(g){
  const [k,ic,n,sub]=g,id='g:'+k;let h='';
  if(k=='npc'){const L=typeof AMF!='undefined'?AMF.filter(a=>a.lv==SDR_LV):[];
   h=['Arco I','Arco II','Arco III'].map(a=>{const l=L.filter(x=>x.g.startsWith(a+' ·'));return l.length?`<h3 class="sdrparte">Fichas do ${a} (${l.length})</h3>${l.map(x=>fichaHTML(x)).join('')}`:''}).join('')
    ||'<p class="mut">⏳ Carregando as fichas…</p>';
   h+='<h3 class="sdrparte">Histórias dos personagens</h3>'+secs(g).map(s=>secHTML({...s,n:arco(s.id)+' · '+s.n})).join('')}
  else h=secs(g).map(s=>secHTML(k=='sec'?{...s,n:arco(s.id)+' · '+s.n}:s)).join('');
  return `<details class="vxd vxg sdrg sdr-${k}" data-sk="${id}"${ab[id]?' open':''}><summary><span class="sdric">${ic}</span><span class="sdrgn"><b>${n}</b>${sub?`<small>${sub}</small>`:''}</span></summary><div class="vxcorpo">${h}</div></details>`}

 /* ---- busca ---- */
 const texto=b=>b[0]=='tb'?b[1].flat().join(' · '):b[0]=='sb'?b[1]+' '+b[2].map(x=>x.join(' ')).join(' '):b[0]=='cx'?b[1]+' '+b[2].map(texto).join(' '):String(b[1]);
 function busca(){const n=nz(q.trim()),r=[];let tot=0;
  for(const T of SDRTXT)for(const s of T.s){let pg=s.pg;for(const b of s.b){if(b[0]=='pg'){pg=b[1];continue}const v=texto(b),vn=nz(v),i=vn.indexOf(n);if(i<0)continue;
   if(++tot>60)continue;
   const de=Math.max(0,i-70),ate=i+n.length+130,m=vn.length==v.length;
   r.push(`<div class="sdrhit"><div class="sdrhc"><span>${esc(T.n.split(' · ')[0])} › ${esc(s.n)}</span><span class="vxpg">p. ${pg}</span></div><p>${de?'…':''}${m?esc(v.slice(de,i))+'<mark>'+esc(v.slice(i,i+n.length))+'</mark>'+esc(v.slice(i+n.length,ate)):esc(v.slice(de,ate))}${ate<v.length?'…':''}</p><button type="button" data-sdr="ir" data-v="${s.id}">📜 Abrir o trecho</button></div>`)}}
  return tot?`<p class="mut">${tot} resultado(s)${tot>60?': mostrando os 60 primeiros, refine a busca':''}</p>${r.join('')}`:'<p class="mut">Nada encontrado.</p>'}
 function render(){const c=$('vtsdrc');if(!c)return;
  if(typeof SDRTXT=='undefined'){c.innerHTML='<p class="mut">⏳ Carregando…</p>';return}
  const y=c.scrollTop;
  c.innerHTML=q.trim().length>2?busca():GRUPOS.map(grupoHTML).join('');
  c.scrollTop=y}
 function carrega(){if(typeof SDRTXT!='undefined')return render();
  carga=carga||new Promise((ok,er)=>{const s=document.createElement('script');s.src='js/data/ranthur-texto.js?v=f8559ae3';s.onload=ok;s.onerror=()=>{s.remove();carga=null;er()};document.head.appendChild(s)});
  carga.then(render,()=>{const c=$('vtsdrc');if(c)c.innerHTML='<p class="mut">Não consegui carregar o texto. Feche e abra de novo.</p>'})}
 function aplica(){const w=win(),pr=w.parentElement.getBoundingClientRect();if(!pr.width)return;
  S.w=Math.min(Math.max(300,S.w),Math.max(300,pr.width-12));
  S.x=Math.min(Math.max(0,S.x),Math.max(0,pr.width-S.w));S.y=Math.min(Math.max(0,S.y),Math.max(0,pr.height-48));
  Object.assign(w.style,{left:S.x+'px',top:S.y+'px',width:S.w+'px',maxHeight:Math.max(180,pr.height-S.y-8)+'px',height:S.min||!S.h?'':Math.max(180,S.h)+'px'});
  w.classList.toggle('min',!!S.min)}
 function monta(){if(win()||!$('vtt'))return;const w=document.createElement('div');w.id='vtsdr';w.hidden=true;
  w.innerHTML=`<div class="vxwh"><b>🔮 O Segredo de Ranthur</b><span class="grow"></span><button type="button" data-sdr="min" title="Minimizar">▁</button><button type="button" data-sdr="fechar" title="Fechar">✕</button></div>
  <div class="vxbarra"><input id="sdr-q" type="search" placeholder="🔎 Buscar nos três arcos…" aria-label="Buscar em O Segredo de Ranthur"><button type="button" data-sdr="recolhe" title="Fechar todos os grupos e trechos">▸ Tudo</button></div>
  <div id="vtsdrc"></div><span class="vxsz"></span>`;
  $('vtt').appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  w.addEventListener('pointerdown',e=>{const r=!!e.target.closest('.vxsz');if(!r&&(!e.target.closest('.vxwh')||e.target.closest('button')))return;
   e.preventDefault();const x=e.clientX,y=e.clientY,X=S.x,Y=S.y,W=w.offsetWidth,H=w.offsetHeight;
   const mv=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(r){S.w=W+dx;S.h=H+dy;S.min=false}else{S.x=X+dx;S.y=Y+dy}aplica()},
    up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
   addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
 const marca=on=>{const b=$('vtsdrb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){if(!gm()||!sdrOn())return;monta();win().hidden=false;S.min=false;aplica();marca(true);carrega();
  if(typeof carregaAmeacas=='function'&&!window.AMF_OK)carregaAmeacas().then(()=>{if(aberta())render()}).catch(()=>{})}
 function fecha(){if(win())win().hidden=true;marca(false)}
 const _lay=vtLayout;
 vtLayout=function(){const r=_lay.apply(this,arguments),l=$('vtfl-left');
  if(l&&!$('vtsdrb')){const b=document.createElement('button');b.id='vtsdrb';b.type='button';b.dataset.sdr='abrir';b.setAttribute('aria-pressed','false');
   b.title='O Segredo de Ranthur: Escudo do Mestre com os três arcos (só o mestre)';b.innerHTML='🔮<span class="vtl"> SdR</span>';b.hidden=!gm()||!sdrOn();l.insertBefore(b,$('vtpb'))}
  return r};
 const _pn=vtPainel;vtPainel=function(){const r=_pn.apply(this,arguments),b=$('vtsdrb');if(b)b.hidden=!gm()||!sdrOn();if(!gm()||!sdrOn())fecha();return r};
 const _fe=vtFechar;vtFechar=function(){fecha();return _fe.apply(this,arguments)};
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-sdr]');if(!el)return;const a=el.dataset.sdr;
  if(a=='abrir')aberta()?fecha():abre();
  else if(a=='fechar')fecha();
  else if(a=='min'){S.min=!S.min;aplica();salva()}
  else if(a=='recolhe'){for(const k in ab)delete ab[k];q=$('sdr-q').value='';render()}
  else if(a=='ir'){const id=el.dataset.v;ab['g:'+grupoDe(id)[0]]=ab[id]=true;q=$('sdr-q').value='';render();
   const d=$('vtsdrc').querySelector(`[data-sk="${id}"]`);if(d)d.scrollIntoView({block:'start'})}
  else if(a=='h'){const t=el.closest('.vxcorpo').querySelector(`.sdrh[data-h="${el.dataset.v}"]`);if(t)t.scrollIntoView({block:'start',behavior:'smooth'})}
  else if(a=='copiar'){const x=AMF.find(z=>z.id==el.dataset.v);if(!x)return;const t=amxTexto(x);navigator.clipboard.writeText(t).then(()=>toast(x.n+' copiado'),()=>prompt('Copie:',t))}});
 document.addEventListener('input',e=>{if(e.target.id=='sdr-q'){q=e.target.value;render();$('vtsdrc').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target,k=d.dataset&&d.dataset.sk;if(!k)return;ab[k]=d.open;
  const c=d.querySelector(':scope>.vxcorpo');const sc=acha(k);if(sc&&d.open&&c&&!c.firstChild)c.innerHTML=corpo(sc)},true);
 document.addEventListener('sdr-mudou',()=>{const b=$('vtsdrb');if(b)b.hidden=!gm()||!sdrOn();if(!sdrOn())fecha()});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
