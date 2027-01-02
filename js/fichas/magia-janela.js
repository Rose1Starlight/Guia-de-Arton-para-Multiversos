/* =====================================================================
   JANELA DE LANÇAR MAGIA — abre ao clicar em “Lançar” (aba Magias da ficha e mini-ficha do VTT),
   igual à janela de modificadores das perícias.
   Nela dá para:
   • marcar APRIMORAMENTOS da magia (cada um com seu custo em PM e o dano extra que ele dá);
   • somar ou reduzir PM (ajuste manual) e adicionar modificadores prontos (Foco em Magia, Magia Ampliada, Acelerada…);
   • bônus ou penalidade no dano (número ou dado: +2, −1, +1d6) e na CD;
   • “pela metade” no custo e 🎯 rolar o valor máximo possível (todos os dados do dano no máximo);
   • ➕ macros da ficha e macros de chat (atalhos /def) que somam dados/bônus no dano e gastam o custo delas;
   • observação que vai no detalhe da rolagem.
   O custo é descontado (temporários primeiro; PM + contadores da magia + custo das macros, tudo ou nada) e o dano vai para o chat/mesa.
   Liga/desliga no mesmo botão “🪟 Janela de modificadores” da barra de rolagem. Desligada, “Lançar” gasta o custo base e rola o dano direto.
   Usa o modelo de custo/dano da calculadora (magModel em js/fichas/calc.js).
   ===================================================================== */
const MJ={f:null,p:null,M:null,ml:[],depois:null};
/* modificadores do catálogo (MPRE) que a ficha já tem como poder, magia ou item: entram na tabela desmarcados */
function mjNaFicha(f){const nomes=[...(f.pod||[]).map(x=>({n:x.n,o:'poder'})),...(f.inv||[]).map(x=>({n:x.n,o:'item'})),...(f.mag||[]).map(x=>({n:x.n,o:'magia'}))];
 const out=[],vistos=new Set();
 MPRE_F.forEach(([lbl,m])=>{const nm=norm(m.n);if(vistos.has(nm))return;
  const hit=nomes.find(x=>{const k=norm(String(x.n||''));return k==nm||(nm.length>=6&&k.includes(nm))});
  if(!hit)return;vistos.add(nm);
  out.push({n:m.n,on:false,v:m.v||0,dice:'',cd:m.cd||0,lim:m.lim||0,key:m.key,auto:true,origem:hit.o})});
 return out}
const mjV=id=>{const e=document.getElementById(id);return e?e.value:''};
const mjInt=v=>{let t=String(v||'').replace(/[−–—]/g,'-').replace(',','.');
 if(t.includes('@')&&typeof rmResolve=='function'){const r=rmResolve(t);t=r.txt.replace(/\+-/g,'-')}
 const c=typeof rmConta=='function'?rmConta(t):null;return c!==null?c:(Math.round(parseFloat(t))||0)};

/* lançamento direto (janela desligada): custo base + dano base */
function mjDireto(f,p,depois,opt){
 const g=opt&&opt.livre?'item (sem PM)':gastarRec(f,p);if(g===false)return;
 recAtualiza(f);
 let D;try{D=derive(f)}catch(e){D={cd:'?'}}
 if(DM_ALT[p.n]||p.n=='Mata-Dragão'){
  const mm=magModel({...f,calc:{m:{ci:p.ci,base:'',ap:{},mods:[],flat:0,extra:'',limExtra:0,src:p.id}}},D),x=mm.L.map(l=>({l,r:rdice(l.dice,l.flat)}));
  logRoll('Magia: '+p.n,`${g} · CD ${D.cd}`,x[0].l.alt?opTxt(x):x[0].r.det,x[0].l.alt?x[0].l.altTot:x[0].r.tot);
  if(depois)depois();return}
 let tot=0;const det=[];
 dmDe(p).forEach(s=>{const m=String(s).match(/^([\dd+\- ]+?)\s*([A-Za-zçãéíóúêôáà]*)$/i),r=rolar(m?m[1]:s);tot+=r.tot;det.push(r.det+(m&&m[2]?' '+m[2]:''))});
 logRoll('Magia: '+p.n,`${g} · CD ${D.cd}`,det.join(' + ')||'sem rolagem de dano',det.length?tot:'CD '+D.cd);
 document.dispatchEvent(new CustomEvent('arton:magia',{detail:{f,p}}));
 if(depois)depois()}

/* ponto de entrada: f = ficha, p = magia da ficha, depois = função opcional chamada após lançar (ex.: redesenhar a mini-ficha) */
function mjLancar(f,p,depois,opt){
 if(!f||!p)return;
 if(typeof RMOD!='undefined'&&!RMOD.on)return mjDireto(f,p,depois,opt);
 MJ.f=f;MJ.p=p;MJ.depois=depois||null;MJ.livre=!!(opt&&opt.livre);
 MJ.M={ci:p.ci||1,base:num(p.c)>0?'':0,ap:{},mods:[...mjNaFicha(f),...(window.MJX?MJX.lista(f,p):[])].filter(m=>!selCobre(f,m.n)),half:false,ritual:false,limExtra:0,flat:0,extra:'',rodadas:1,src:p.id};
 MJ.M.mods.forEach(m=>{if(m.n=='Cálice sagrado')m.pd=1});
 if(opt&&opt.ap)Object.assign(MJ.M.ap,opt.ap);       /* poção/pergaminho: aprimoramentos já embutidos no item */
 MJ.ml=rmMacroLista(f,{dano:true,semCusto:false});
 const d=mjDlg();{const t=document.getElementById('toast');if(t&&d.contains(t))document.body.append(t)}
 d.innerHTML=mjHTML();
 mjPrev();
 if(!d.open)d.showModal()}

function mjDlg(){let d=document.getElementById('magjan');if(d)return d;
 d=document.createElement('dialog');d.id='magjan';document.body.append(d);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-mj]');if(!b)return;const a=b.dataset.mj,i=+b.dataset.i;
  if(a=='ok')return mjOk();
  if(a=='apup'||a=='apdn'){if(MJ.livre)return;const n=Math.max(0,Math.round(num(MJ.M.ap[i]))+(a=='apup'?1:-1));MJ.M.ap[i]=n;
   const c=document.getElementById('mj-apn-'+i);if(c)c.textContent=n;const r=b.closest('.mjap');if(r)r.classList.toggle('on',n>0);mjPrev();return}
  if(a=='moddel'){MJ.M.mods.splice(i,1);mjMods();mjPrev();return}
  if(a=='chip'){const t=document.getElementById('mj-d');if(t){t.value=(t.value||'')+b.dataset.v;mjPrev()}return}
  if(a=='chipx'){const t=document.getElementById('mj-d');if(t){t.value='';mjPrev()}return}
  if(a=='chipaj'){const t=document.getElementById('mj-aj');if(t){t.value=b.dataset.v;mjPrev()}return}});
 const live=e=>{const el=e.target,m=el.dataset&&el.dataset.mjm;
  if(m){const row=el.closest('.mjmod'),mod=row&&MJ.M.mods[+row.dataset.i];if(!mod)return;
   mod[m]=el.type=='checkbox'?el.checked:(m=='v'||m=='cd')?num(el.value):el.value;mjPrev();return}
  if(el.id=='mj-half'){MJ.M.half=el.checked;mjPrev();return}
  if(el.id=='mj-add'){const i=el.value;el.value='';if(i==='')return;const pr=MPRE_F[+i];if(!pr)return;
   MJ.M.mods.push({n:pr[1].n,on:true,v:pr[1].v||0,dice:'',cd:pr[1].cd||0,lim:pr[1].lim||0,key:pr[1].key});mjMods();mjPrev();return}
  if(el.closest&&el.closest('#magjan')&&(el.id=='mj-aj'||el.id=='mj-d'||el.id=='mj-cd'||el.id=='mj-mx'||el.id=='mj-rd'||el.dataset.rml!==undefined))mjPrev()};
 d.addEventListener('input',live);d.addEventListener('change',live);
 d.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'){e.preventDefault();mjOk()}});
 return d}

/* ---------- formulário ---------- */
function mjModsHTML(){const M=MJ.M;
 return M.mods.map((m,i)=>`<tr class="mjmod" data-i="${i}"><td class="mjck"><input type="checkbox" data-mjm="on" ${m.on?'checked':''} aria-label="Ativo"></td><td><input type="text" class="mjtx" data-mjm="n" value="${esc(m.n)}" placeholder="Nome" aria-label="Nome">${m.auto?`<small class="mjsrc" title="Encontrado na ficha como ${m.origem}">${{item:'📦',magia:'✨',melhoria:'🔨',material:'💎'}[m.origem]||'⭐'} ${m.origem} da ficha</small>`:''}${m.nota?`<small class="mjnota">${esc(m.nota)}</small>`:''}</td><td><input type="number" class="mjnum" data-mjm="v" value="${num(m.v)}" step="1" aria-label="PM"></td><td><input type="text" class="mjtx" data-mjm="dice" value="${esc(m.dice||'')}" placeholder="+1d6" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dano"></td><td><input type="number" class="mjnum" data-mjm="cd" value="${num(m.cd)}" step="1" aria-label="CD"></td><td class="mjdel"><button class="mini" data-mj="moddel" data-i="${i}" aria-label="Remover">✕</button></td></tr>`).join('')
  ||'<tr><td colspan="6" class="mjvazio">Nenhum modificador. Use “＋ Adicionar” para Foco em Magia, Ampliada, Acelerada…</td></tr>'}
function mjMods(){const e=document.getElementById('mj-mods');if(e)e.innerHTML=mjModsHTML()}
function mjHTML(){const f=MJ.f,p=MJ.p,meta=[MTIPO[p.t]||'',(p.ci||1)+'º círculo',EXEC[p.e]||'',p.al?ALC[p.al]||p.al:'',p.av,p.du?(DUR[p.du]||p.du):'',p.rs&&'Resist.: '+p.rs].filter(Boolean).join(' · ');
 const aps=(p.ap||[]).map((a,i)=>{const pa=apParse(a),n=Math.max(0,Math.round(num(MJ.M.ap[i])));
  return `<tr class="mjap${n>0?' on':''}" data-i="${i}"><td class="mjqt"><button data-mj="apdn" data-i="${i}" aria-label="Menos um">−</button><b id="mj-apn-${i}">${n}</b><button data-mj="apup" data-i="${i}" aria-label="Mais um">＋</button></td><td class="mjef">${esc(pa.txt)}${pa.dano.length?` <i class="ptag" title="Detectado automaticamente — confira o texto">+${pa.dano.map(d=>esc(d.expr+(d.tipo?' '+tdLabel(d.tipo):''))).join(', ')}</i>`:''}</td><td class="mjpm">${pa.cost>=0?'+':'−'}${Math.abs(pa.cost)}</td></tr>`}).join('');
 const chipsPM=['−2','−1','+1','+2'],chipsDano=['+1','+2','+5','−1','−2','+1d4','+1d6'];
 return `<div class="topo mjtopo"><div><h2>✨ ${esc(p.n)}</h2><p class="rmbase">${esc(meta)}${dmDe(p).length?` · Dano: <code>${esc(dmDe(p).join(DM_ALT[p.n]?' ou ':' + '))}</code>`:''}</p></div><button data-fechar aria-label="Fechar">✕</button></div>
 ${selNaoMemorizada(f,p)?'<p class="dica">⚠️ Esta magia não está entre as memorizadas no grimório.</p>':''}
 <div class="mjsec">Aprimoramentos <small>marque quantas vezes quiser</small></div>
 ${aps?`<table class="mjt"><thead><tr><th>Qtd</th><th>Efeito</th><th>PM</th></tr></thead><tbody>${aps}</tbody></table>`:'<p class="dica">Esta magia não tem aprimoramentos cadastrados. Use os modificadores abaixo.</p>'}
 <div class="mjsec">Modificadores <span class="acc"><select id="mj-add" aria-label="Adicionar modificador"><option value="">＋ Adicionar…</option>${(()=>{let i=0;return MPRE.map(g=>`<optgroup label="${esc(g[0])}">${g[1].map(x=>`<option value="${i++}">${esc(x[0])}</option>`).join('')}</optgroup>`).join('')})()}</select></span></div>
 <table class="mjt mjmt"><thead><tr><th></th><th>Nome</th><th>PM</th><th>Dano</th><th>CD</th><th></th></tr></thead><tbody id="mj-mods">${mjModsHTML()}</tbody></table>
 <div class="mjsec">Ajustes</div>
 <div class="mjgrid">
  <div class="mjcampo"><label class="fld">Ajuste de PM <small>(negativo reduz)</small><input id="mj-aj" type="text" inputmode="numeric" autocomplete="off" placeholder="ex.: −1, +2, +@int" data-rml></label><div class="rmchips">${chipsPM.map(c=>`<button data-mj="chipaj" data-v="${c}">${c} PM</button>`).join('')}</div></div>
  <div class="mjcampo"><label class="fld">Bônus no dano <small>(número, dado ou @atributo)</small><input id="mj-d" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex.: +2, +1d6, +@int" data-rml></label><div class="rmchips">${chipsDano.map(c=>`<button data-mj="chip" data-v="${c}">${c}</button>`).join('')}<button data-mj="chipx">limpar</button></div></div>
  <div class="mjcampo"><label class="fld">Bônus na CD<input id="mj-cd" type="text" inputmode="numeric" autocomplete="off" placeholder="ex.: +1, −2, +@int" data-rml></label></div>
 </div>
 <div class="mjchecks">
  <label class="mjck2"><input type="checkbox" id="mj-half" data-rml-half> Custo pela metade</label>
  <label class="mjck2"><input type="checkbox" id="mj-mx" data-rml> 🎯 Valor máximo dos dados</label>
  <label class="mjck2"><input type="checkbox" id="mj-rd" data-rml ${dmDe(p).length||p.n=='Sonho'?'checked':''}> Rolar o dano / efeito</label>
 </div>
 ${window.MJX?MJX.sitHTML(p):''}
 ${rmMacHTML(f,MJ.ml)}
 <label class="fld">Observação <small>(aparece no detalhe da rolagem)</small><input id="mj-o" type="text" autocomplete="off" placeholder="ex.: Bênção, em área, a pedido do mestre"></label>
 <div class="rmprev mjresumo" id="mj-p"></div>
 <div class="acoes mjacoes"><button data-fechar>Cancelar</button><button class="pri" data-mj="ok" id="mj-ok">✨ Lançar</button></div>`}

/* ---------- leitura + modelo ---------- */
function mjLe(){
 const aj=mjInt(mjV('mj-aj')),cd=mjInt(mjV('mj-cd')),d=rmNorm(mjV('mj-d'));
 if(!d.ok)return {err:'⚠️ Bônus de dano: use número ou dado, ex.: +2, −1, +1d6'};
 const ms=MJ.ml.filter(x=>{const i=document.querySelector('#magjan [data-rmmac="'+x.m.id+'"]');return i&&i.checked});
 const extra=rmNorm(d.v+ms.map(x=>x.b).join(''));
 if(!extra.ok)return {err:'⚠️ Não consegui somar as macros marcadas'};
 const q=id=>{const e=document.getElementById(id);return !!(e&&e.checked)};
 return {aj,cd,ms,extra:extra.v||'',max:q('mj-mx'),rolar:q('mj-rd'),obs:mjV('mj-o').trim()}}
function mjModelo(L){const f=MJ.f,p=MJ.p,D=derive(f),M=MJ.M;
 const mods=[...M.mods];if(L.aj||L.cd)mods.push({n:L.aj?'Ajuste de PM':'Bônus na CD',on:true,v:L.aj,cd:L.cd,dice:'',lim:0});
 const on=mods.filter(m=>m.on),ax=window.MJX?MJX.apx(p,M):0;
 if(ax)mods.push({n:'PM só para aprimoramentos',on:true,v:-ax,cd:0,dice:'',lim:0});
 const m2={...M,mods,extra:L.extra,flat:0,half:M.half||on.some(m=>m.half)};
 const mm=magModel({...f,calc:{m:m2}},D);
 /* +N por dado (e “um dado a mais do mesmo tipo”) depois de somar aprimoramentos e extras */
 const pd=on.reduce((a,m)=>a+(m.pd||0),0),md=on.reduce((a,m)=>a+(+m.maisDado||0),0),cd_=on.reduce((a,m)=>a+(+m.curaDado||0),0),ps=on.reduce((a,m)=>a+(+m.passo||0),0);
 mm.L.forEach(l=>{const mais=l.cura?cd_:md;if(mais&&l.dice[0])l.dice.push({...l.dice[0],n:mais});
  if(ps&&!l.cura&&typeof passoDano=='function')l.dice=l.dice.map(d=>{const x=dparse(passoDano('1d'+d.f,ps),D).dice[0];return x?{...d,n:d.n*x.n,f:x.f}:d});
  if(pd)l.flat+=pd*l.dice.reduce((a,d)=>a+d.n,0);
  l.txt=dtxt(l.dice,l.flat);l.st=dstat(l.dice,l.flat)});
 mm.caos=on.some(m=>m.caos);
 if(ax)mm.exced=mm.bruto-ax>mm.lim;
 if(!num(p.c)&&mm.bruto<=0&&!M.half)mm.fin=0;              /* magia sem custo (personalizada): não cobra o mínimo de 1 PM */
 mm.maxi=!!(mm.maxi||L.max);
 const mc=L.ms.map(x=>x.m);
 mm.pmMac=mc.reduce((a,m)=>a+Math.max(0,Math.round(num(m.cpm))),0);
 mm.pvMac=mc.reduce((a,m)=>a+Math.max(0,Math.round(num(m.cpv))),0);
 mm.tot=mm.fin+mm.pmMac;
 return mm}

function mjPrev(){const e=document.getElementById('mj-p'),b=document.getElementById('mj-ok');if(!e||!MJ.p)return;
 const L=mjLe();if(L.err){e.innerHTML='<span class="rmerr">'+L.err+'</span>';if(b)b.disabled=true;return}
 const f=MJ.f,mm=mjModelo(L),disp=recDisp(f.pm),falta=!MJ.livre&&mm.tot>disp,pt=Math.max(0,num(f.pm.t));
 const rows=[...mm.rows,...L.ms.filter(x=>num(x.m.cpm)>0).map(x=>({l:'Macro '+x.m.n,v:Math.round(num(x.m.cpm))}))];
 const cel=(r,i)=>`${r.v>0&&i>0?'+':''}${r.v<0?'−'+Math.abs(r.v):r.v}`;
 const dm=mm.L.filter(l=>!l.cura);
 const dmgRows=mm.L.map(l=>{const s=l.st,v=mm.maxi?{mn:s.mx,av:s.mx,mx:s.mx}:s;return `<tr><th>${esc(l.txt)} <small>${esc(tdLabel(l.tipo)||(l.cura?'':'dano'))}</small></th><td>${v.mn}</td><td><b>${fmt(v.av)}</b></td><td>${v.mx}</td></tr>`}).join('');
 const gcTxt=[...gcMerge(f,MJ.p).map(g=>g.q+' '+contNome(g.c)),...(mm.pvMac?[mm.pvMac+' PV']:[]),...L.ms.flatMap(x=>gcMerge(f,x.m).map(g=>g.q+' '+contNome(g.c)))].join(' · ');
 e.innerHTML=`<table class="ct cost"><tbody>${rows.map((r,i)=>`<tr class="${r.v<0?'neg':''}"><th>${esc(r.l)}</th><td>${cel(r,i)}</td></tr>`).join('')}${mm.M.half?`<tr class="neg"><th>Custo pela metade</th><td>${mm.halfBefore} → ${mm.fin}</td></tr>`:''}<tr class="tt"><th>${MJ.livre?'Custo em PM (já pago na fabricação)':'Custo final'}</th><td><b>${MJ.livre?0:mm.tot} PM</b></td></tr></tbody></table>
 ${(()=>{const t=window.MJX?MJX.testes(MJ.p,mm.tot):[];return t.length?`<div class="lim bad">🎯 Teste antes de lançar: <b>${esc(t.join(' · '))}</b></div>`:''})()}
${MJ.livre?'<small class="mut2">📜 Uso de item: não gasta PM nem contadores; gasta 1 unidade do item. Aprimoramentos vêm fixos do item.</small>':` <small class="mut2">${falta?'⚠️ PM insuficientes':`PM: ${f.pm.v}${pt?` + ${pt} temp.`:''} → depois de lançar: <b>${f.pm.v-Math.max(0,mm.tot-pt)}</b>`}${gcTxt?` · também gasta ${esc(gcTxt)}`:''}</small>`}
 <div class="lim${mm.exced?' bad':''}">Limite de PM por magia: <b>${mm.lim}</b> — custo bruto: <b>${mm.bruto}</b>${mm.exced?' ⚠️ acima do limite (você ainda pode lançar, o mestre decide)':' ✓'} · CD <b>${mm.caos?'1d20 '+(mm.cd-10>=0?'+':'−')+Math.abs(mm.cd-10):mm.cd}</b></div>
 ${dmgRows?`<table class="ct"><thead><tr><th>Efeito${mm.maxi?' (máximo)':''}</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody>${dmgRows}</tbody></table>`:''}`;
 if(b){b.disabled=falta;b.textContent=MJ.livre?'✨ Usar o item':`✨ Lançar (−${mm.tot} PM)`}}

/* ---------- lançar ---------- */
function mjOk(){const f=MJ.f,p=MJ.p;if(!f||!p)return;
 const L=mjLe();if(L.err){mjPrev();return}
 const mm=mjModelo(L),mc=L.ms.map(x=>x.m);
 const gc=[...(p.gc||[]),...mc.flatMap(m=>m.gc||[])],pv=mm.pvMac;
 const tp=Math.min(Math.max(0,num(f.pm.t)),mm.tot);
 const g=MJ.livre?'item (sem PM)':gastarCusto(f,{pm:mm.tot,pv,gc});if(g===false)return;          /* tudo ou nada */
 try{if(!MJ.livre&&f.calc&&Array.isArray(f.calc.log))logPM(f,mm.nome,mm.tot,tp)}catch(e){}
 const D=derive(f),notas=[];
 (p.ap||[]).forEach((a,i)=>{const n=Math.max(0,Math.round(num(MJ.M.ap[i])));if(n)notas.push((n>1?n+'× ':'')+(typeof a=='string'?a:'aprimoramento '+(i+1)))});
 MJ.M.mods.filter(m=>m.on).forEach(m=>notas.push(m.n||'modificador'));
 if(L.aj)notas.push('ajuste '+(L.aj>0?'+':'−')+Math.abs(L.aj)+' PM');
 if(L.cd)notas.push('CD '+(L.cd>0?'+':'−')+Math.abs(L.cd));
 if(L.ms.length)notas.push('macro: '+mc.map(m=>m.n).join(', '));
 if(mm.M.half)notas.push('custo pela metade');
 const ts=window.MJX?MJX.testes(p,mm.tot):[];if(ts.length)notas.push('teste: '+ts.join(' e '));
 if(mm.caos){const r=1+Math.floor(Math.random()*20);mm.cd+=r-10;notas.push('CD caótica: d20 = '+r)}
 if(mm.maxi)notas.push('valor máximo');
 if(p.n=='Desintegrar'&&L.rolar){const k=Math.max(0,Math.round(num(MJ.M.ap[0])));notas.push('se passar no teste: '+rdice(dparse((2+k)+'d12',D).dice,0,1,mm.maxi).tot+' de essência')}
 if(L.obs)notas.push(L.obs);
 const form=`${g} · CD ${mm.cd}`;
 d_fecha();
 try{document.dispatchEvent(new CustomEvent('arton:magia',{detail:{f,p}}))}catch(e){}
 try{
  const x=L.rolar?mm.L.map(l=>({l,r:rdice(l.dice,l.flat,1,mm.maxi)})):[];
  if(!x.length){logRoll('Magia: '+mm.nome,form,notas.join(' · ')||(L.rolar?'sem rolagem de dano':'sem rolar o dano'),'CD '+mm.cd)}
  else if(x[0].l.alt){logRoll('Magia: '+mm.nome,form,opTxt(x)+(notas.length?' · '+notas.join(' · '):''),x[0].l.altTot)}
  else{
   const dano=x.filter(o=>!o.l.cura),cura=x.filter(o=>o.l.cura),tD=dano.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
   const det=x.map(o=>`${o.r.det}${o.l.tipo?' '+tdLabel(o.l.tipo):''}`).join(' + ')+(mm.maxi?' (máximo)':'');
   const tot=dano.length?tD:cura.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
   logRoll('Magia: '+mm.nome,form,det+(mm.metade&&dano.length?` · passou no teste: ${Math.floor(tD/2)}`:'')+(notas.length?' · '+notas.join(' · '):''),tot+(dano.length||!cura.length?'':' '+tdLabel(cura[0].l.tipo)))}
 }finally{
  recAtualiza(f);save();
  if(MJ.depois){try{MJ.depois()}catch(e){}}}}
function d_fecha(){const d=document.getElementById('magjan');if(d&&d.open)d.close()}
