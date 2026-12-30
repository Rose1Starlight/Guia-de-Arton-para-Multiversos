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
 function itens(l){let o='',ul=false;
  for(const b of l){const [t,v]=b;if(t=='li'){if(!ul){o+='<ul class="rbm">';ul=true}o+=`<li>${esc(v)}</li>`;continue}
   if(ul){o+='</ul>';ul=false}
   if(t=='pg')o+=`<div class="rbpg">p. ${v}</div>`;
   else if(t=='h3'||t=='h4')o+=`<h4 class="rbh3">${esc(v)}</h4>`;
   else if(t=='tb')o+=`<table class="sdrtb">${v.map((r,i)=>'<tr>'+r.map(c=>i||!/^[A-ZÀ-Ú][a-zà-ú]+$/.test(c)?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join('')+'</tr>').join('')}</table>`;
   else if(t=='sb')o+=`<div class="sdrsb"><b class="sdrt">📊 ${esc(v)}</b>${b[2].map(([k,x])=>`<div>${k?`<b>${esc(k)}</b> `:''}${esc(x)}</div>`).join('')}</div>`;
   else if(t=='cx')o+=`<aside class="sdrcx">${v?`<b class="sdrt">${esc(v)}</b>`:''}${itens(b[2])}</aside>`;
   else o+=`<p>${esc(v)}</p>`}
  return o+(ul?'</ul>':'')}
 const corpo=s=>itens(s.b);
 const texto=b=>b[0]=='tb'?b[1].flat().join(' · '):b[0]=='sb'?b[1]+' '+b[2].map(x=>x.join(' ')).join(' '):b[0]=='cx'?b[1]+' '+b[2].map(texto).join(' '):String(b[1]);
 function busca(){const n=nz(q.trim()),r=[];
  for(const T of SDRTXT)for(const s of T.s){let pg=s.pg;for(const b of s.b){if(b[0]=='pg'){pg=b[1];continue}const v=texto(b);
   const i=nz(v).indexOf(n);if(i<0)continue;
   r.push(`<p><button type="button" data-sdr="ir" data-v="${s.id}">${esc(T.n.split(' · ')[0])} · ${esc(s.n)} · p. ${pg}</button><br>…${esc(v.slice(Math.max(0,i-60),i+120))}…</p>`);
   if(r.length>=60)return r.join('')+'<p class="mut">Mostrando os 60 primeiros. Refine a busca.</p>'}}
  return r.join('')||'<p class="mut">Nada encontrado.</p>'}
 function render(){const c=$('vtsdrc');if(!c)return;
  if(typeof SDRTXT=='undefined'){c.innerHTML='<p class="mut">⏳ Carregando…</p>';return}
  if(q.trim().length>2){c.innerHTML=busca();return}
  c.innerHTML=SDRTXT.map(T=>`<details class="vxd" data-sk="${T.id}"${ab[T.id]?' open':''}><summary><b>${esc(T.n)}</b></summary><div class="vxcorpo">${T.s.map(s=>
   `<details class="vxd" data-sk="${s.id}"${ab[s.id]?' open':''}><summary><b>${esc(s.n)}</b> <span class="vxpg">p. ${s.pg}</span></summary><div class="vxcorpo">${ab[s.id]?corpo(s):''}</div></details>`).join('')}</div></details>`).join('')}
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
  <div class="vxbarra"><input id="sdr-q" type="search" placeholder="🔎 Buscar nos três arcos…" aria-label="Buscar em O Segredo de Ranthur"><button type="button" data-sdr="recolhe">▸ Tudo</button></div>
  <div id="vtsdrc"></div><span class="vxsz"></span>`;
  $('vtt').appendChild(w);
  ['keydown','keyup'].forEach(k=>w.addEventListener(k,e=>e.stopPropagation()));
  w.addEventListener('pointerdown',e=>{const r=!!e.target.closest('.vxsz');if(!r&&(!e.target.closest('.vxwh')||e.target.closest('button')))return;
   e.preventDefault();const x=e.clientX,y=e.clientY,X=S.x,Y=S.y,W=w.offsetWidth,H=w.offsetHeight;
   const mv=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(r){S.w=W+dx;S.h=H+dy;S.min=false}else{S.x=X+dx;S.y=Y+dy}aplica()},
    up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);salva()};
   addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
 const marca=on=>{const b=$('vtsdrb');if(b)b.setAttribute('aria-pressed',on)};
 function abre(){if(!gm()||!sdrOn())return;monta();win().hidden=false;S.min=false;aplica();marca(true);carrega()}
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
  else if(a=='ir'){const s=acha(el.dataset.v);ab[s.id]=ab[s.id.split('-')[0]]=true;q=$('sdr-q').value='';render();$('vtsdrc').querySelector(`[data-sk="${s.id}"]`).scrollIntoView({block:'start'})}});
 document.addEventListener('input',e=>{if(e.target.id=='sdr-q'){q=e.target.value;render();$('vtsdrc').scrollTop=0}});
 document.addEventListener('toggle',e=>{const d=e.target,k=d.dataset&&d.dataset.sk;if(!k)return;ab[k]=d.open;
  const c=d.querySelector(':scope>.vxcorpo');if(d.open&&c&&!c.firstChild)c.innerHTML=corpo(acha(k))},true);
 document.addEventListener('sdr-mudou',()=>{const b=$('vtsdrb');if(b)b.hidden=!gm()||!sdrOn();if(!sdrOn())fecha()});
 addEventListener('resize',()=>{if(aberta())aplica()});
})();
