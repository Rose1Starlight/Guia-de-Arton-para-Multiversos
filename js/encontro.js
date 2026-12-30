/* =====================================================================
   ⚔️ ENCONTRO (js/encontro.js, css/encontro.css)
   Painel do mestre que liga as peças que já existiam:
   1) Monta o encontro: busca ameaças (todas as fichas de AMF), escolhe a quantidade e vê o XP total.
   2) 🗺️ Coloca todas no VTT (tokens numerados, ocultos, já rolando iniciativa — opções do painel).
   3) XP automático: quando um token de ameaça chega a 0 PV (js/automacao-mesa.js), o XP dele entra no “pote”.
      Regra do Escudo do Mestre: XP = ND × 1000 por criatura; ND ≤ nível − 5 não dá XP; dividido pelos personagens.
   4) ⭐ Dar XP às fichas escolhidas (e avisa quem já pode subir de nível).
   5) 💎 Sortear o tesouro de cada derrotado (Tabela 8-1 do Escudo do Mestre) e entregar o dinheiro e os itens às fichas.
   Abrir: botão ⚔️ Encontro no topo (e no VTT, ao lado de 🐉 Ameaça) ou  encAbre().
   Salva em localStorage (arton_enc). Nada muda no Supabase.
   ===================================================================== */
(function(){
 'use strict';
 const KEY='arton_enc';
 const E={q:'',lista:[],pool:[],jog:4,nivel:1,opt:{oculto:true,num:true,ini:true,hN:true},aberto:false,min:false,ficSel:null,res:'',tes:null};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)Object.assign(E,{lista:s.lista||[],pool:s.pool||[],jog:s.jog||4,nivel:s.nivel||1,opt:Object.assign(E.opt,s.opt||{})})}catch(e){}
 const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify({lista:E.lista,pool:E.pool,jog:E.jog,nivel:E.nivel,opt:E.opt}))}catch(e){}};
 const $e=id=>document.getElementById(id);
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const nm=s=>{const v=parseFloat(String(s==null?'':s).replace(/[–−]/g,'-').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return isFinite(v)?v:0};
 const nd=s=>{s=String(s==null?'':s).trim();if(s==='S')return 21;if(s==='S+')return 22;const m=s.match(/^(\d+)\/(\d+)$/);return m?m[1]/m[2]:nm(s)};
 const ndTxt=v=>v>=22?'S+':v>=21?'S':v==.5?'1/2':v==.25?'1/4':v==.125?'1/8':String(v);
 const ficha=id=>AMF.find(a=>a.id==id);
 const gm=()=>typeof vtGmI=='function'?vtGmI():true;
 const log=(nome,d)=>{if(window.ArtonEv)ArtonEv(nome,d)};

 /* ---------- cálculos ---------- */
 const xpDe=(n,niv)=>{const v=nd(n);return v<=niv-5?0:Math.floor(v*1000)};
 const totalLista=()=>E.lista.reduce((s,l)=>{const a=ficha(l.id);return s+(a?xpDe(a.nd,E.nivel)*l.q:0)},0);
 const totalPool=()=>E.pool.reduce((s,p)=>s+p.xp,0);
 const nivelDoXP=xp=>{let n=1;while(n<20&&xp>=XPT(n+1))n++;return n};

 /* fichas candidatas a receber XP/tesouro */
 function fichas(){
  let L=[];try{L=typeof vtFichas=='function'&&typeof VT!='undefined'&&VT.open?vtFichas():FX.fichas.filter(f=>!ehNuvem(f))}catch(e){L=FX.fichas||[]}
  return L.filter(f=>{try{return typeof vtFichaEd=='function'?vtFichaEd(f):!ehNuvem(f)||NVMETA[f.id].edit}catch(e){return true}})}
 function fichasNoMapa(){try{const ids=new Set((VT.tokens||[]).filter(t=>t.char).map(t=>t.char));return fichas().filter(f=>ids.has(f.id))}catch(e){return[]}}
 function selecionadas(){const todas=fichas();if(E.ficSel==null){const m=fichasNoMapa();E.ficSel=(m.length?m:todas).map(f=>f.id)}return todas.filter(f=>E.ficSel.includes(f.id))}

 /* ---------- colocar no VTT ---------- */
 const TAMN={'Minúsculo':.5,'Pequeno':1,'Médio':1,'Grande':2,'Enorme':3,'Colossal':4};
 const tamDe=a=>TAMN[(String(a.t).match(/(Minúsculo|Pequeno|Médio|Grande|Enorme|Colossal)\s*$/)||[])[1]]||1;
 const deslDe=a=>{const seg=String(a.ds||'').split(',').map(s=>s.trim()),p=seg.find(s=>/^\d/.test(s))||seg[0]||'',m=p.match(/(\d+(?:[.,]\d+)?)\s*m\b/);return m?nm(m[1]):9};
 function noVTT(){
  if(typeof VT=='undefined'||!VT.open){res('Abra o 🗺️ VTT primeiro: os tokens nascem no mapa aberto.');return}
  if(!gm()){res('Só o mestre coloca ameaças no mapa.');return}
  if(!E.lista.length){res('Escolha ao menos uma ameaça.');return}
  const r=$e('vtcv').getBoundingClientRect(),S=vtS();let cx=Math.floor((r.width/2-VT.px)/S),cy=Math.floor((r.height/2-VT.py)/S),total=0;const ids=[];
  E.lista.forEach(l=>{const a=ficha(l.id);if(!a)return;const ex=VT.tokens.filter(t=>t.am==a.id).length,tam=tamDe(a),passo=Math.max(1,Math.ceil(tam)),porLinha=Math.max(1,Math.floor(8/passo));
   for(let i=0;i<l.q;i++){
    const n=E.opt.num&&(l.q>1||ex>0)?' '+(ex+i+1):'';
    const t=vtNovo({nome:a.n+n,am:a.id,imod:nm(a.ini),cor:'#c0392b',tam,x:cx+(i%porLinha)*passo,y:cy+Math.floor(i/porLinha)*passo,pv:nm(a.pv),pvm:nm(a.pv),pm:nm(a.pm),pmm:nm(a.pm),def:nm(a.df),desl:deslDe(a),oculto:!!E.opt.oculto,hN:!!E.opt.hN,owner:null});
    ids.push(t.id);total++}
   cy+=Math.ceil(l.q/Math.max(1,Math.floor(8/Math.max(1,Math.ceil(tamDe(a)))))) *Math.max(1,Math.ceil(tamDe(a)))+1});
  if(E.opt.ini){const rs=[];ids.forEach(id=>{const t=VT.tokens.find(x=>x.id==id);if(!t)return;const d=1+Math.floor(Math.random()*20),m=nm(t.imod);t.ini=d+m;rs.push({t,d,m});vtSalvaT(t,true)});
   try{if(typeof vtIniPub=='function')vtIniPub(rs)}catch(e){}vtIniAdd(ids);vtIniOrdena()}
  try{vtPainel();vtDraw()}catch(e){}
  res(`${total} token(s) no mapa${E.opt.ini?', com iniciativa rolada':''}${E.opt.oculto?' (ocultos: libere com a tecla H)':''}.`);
  log('nota',{txt:`Encontro iniciado: ${E.lista.map(l=>l.q+'× '+(ficha(l.id)||{}).n).join(', ')}`})}

 /* ---------- XP dos derrotados ---------- */
 document.addEventListener('arton:pv0',ev=>{
  const d=ev.detail||{},t=d.t;if(!t||!t.am||t.xpDado)return;
  const a=ficha(t.am);if(!a)return;
  t.xpDado=true;try{vtSalvaT(t)}catch(e){}
  const xp=xpDe(a.nd,E.nivel);
  E.pool.push({tid:t.id,aid:a.id,n:t.nome||a.n,nd:a.nd,xp});salva();
  if(window.ArtonEv)ArtonEv('nota',{txt:`${t.nome||a.n} derrotado (ND ${a.nd}): +${xp.toLocaleString('pt-BR')} XP no pote`});
  if(E.aberto)desenha()});

 /* ---------- dar XP ---------- */
 function daXP(){
  const fs=selecionadas();if(!fs.length){res('Marque as fichas que recebem o XP.');return}
  const tot=totalPool();if(!tot){res('O pote de XP está vazio.');return}
  const cada=Math.floor(tot/fs.length),avisos=[];
  fs.forEach(f=>{const antes=derive(f).nivel;f.xp=(num(f.xp)||0)+cada;const nx=nivelDoXP(f.xp);if(nx>antes)avisos.push(`${f.nome||'Personagem'} já pode ir ao nível ${nx}`)});
  try{save();renderFichas()}catch(e){}
  log('xp',{total:tot,cada,fichas:fs.map(f=>f.nome||'?'),avisos});
  E.pool=[];salva();
  res(`+${cada.toLocaleString('pt-BR')} XP para ${fs.length} ficha(s).`+(avisos.length?' ⬆️ '+avisos.join(' · '):''))}
 const num=v=>{v=+v;return isFinite(v)?v:0};

 /* ---------- tesouro ---------- */
 /* dinheiro em "tibares de cobre" (TC=1, T$=10, TO=100), a unidade que addC espera */
 function paraTC(txt){
  if(!txt)return 0;let m=String(txt).match(/total T\$\s*([\d.]+)/);if(m)return Math.round(nm(m[1].replace(/\./g,''))*10);
  m=String(txt).match(/^([\d.]+)\s*(TC|T\$|TO)/);if(!m)return 0;const q=nm(m[1].replace(/\./g,''));return Math.round(q*({TC:1,'T$':10,TO:100}[m[2]]))}
 const T81ok=nd=>typeof T81!='undefined'&&T81[nd];
 function tesouroDe(a,mod){
  const t=T81ok(a.nd);if(!t)return{tc:0,itens:[],sem:true};
  const vezes=mod=='dobro'?2:1;let tc=0;const itens=[];
  for(let i=0;i<vezes;i++){
   const [,vd]=msRoll(t[0]),[,vi]=msRoll(t[1]);let din=msDinheiro(vd),v=paraTC(din);if(mod=='metade')v=Math.floor(v/2);tc+=v;
   const it=msItem(vi);if(it)itens.push(it)}
  return{tc,itens}}
 function sorteia(){
  if(typeof msRoll!='function'||typeof msItem!='function'){res('O Escudo do Mestre não está carregado.');return}
  if(!E.pool.length){res('Nenhum derrotado ainda: o tesouro sai dos tokens de ameaça que chegam a 0 PV.');return}
  const mod=($e('enc-mod')||{}).value||'padrao';let tc=0,itens=[];const det=[];
  E.pool.forEach(p=>{if(p.tes)return;const a=ficha(p.aid);if(!a)return;const r=tesouroDe(a,mod);p.tes=r;tc+=r.tc;itens.push(...r.itens);det.push(`${p.n}: ${r.sem?'sem tabela':fmtTC(r.tc)+(r.itens.length?' + '+r.itens.length+' item(ns)':'')}`)});
  E.tes={tc:(E.tes?E.tes.tc:0)+tc,itens:[...(E.tes?E.tes.itens:[]),...itens]};salva();
  res('Tesouro sorteado: '+det.join(' · '));desenha()}
 const fmtTC=tc=>{const ts=Math.floor(tc/10),r=tc%10;return `T$ ${ts.toLocaleString('pt-BR')}${r?','+r:''}`};
 function entrega(){
  if(!E.tes||(!E.tes.tc&&!E.tes.itens.length)){res('Sorteie o tesouro antes.');return}
  const fs=selecionadas();if(!fs.length){res('Marque as fichas que recebem.');return}
  const quem=(($e('enc-item')||{}).value)||fs[0].id,porCabeca=Math.floor(E.tes.tc/fs.length);
  fs.forEach(f=>{f.din=addC(f.din||{},porCabeca)});
  const dest=fs.find(f=>f.id==quem)||fs[0];
  E.tes.itens.forEach(txt=>{const it={id:uid(),k:'manual|'+uid(),n:String(txt).split(' — ou — ')[0].split(' ou ')[0].replace(/^(Diverso|Equipamento):\s*/,'').slice(0,80),c:'Tesouro',tipo:'item',q:1,esp:1,p:null,eq:false,car:true,d:'Tesouro de encontro: '+txt};guardarItem(dest,it)});
  try{save();renderFichas()}catch(e){}
  log('tesouro',{dinheiro:fmtTC(E.tes.tc),porCabeca:fmtTC(porCabeca),fichas:fs.map(f=>f.nome||'?'),itens:E.tes.itens,com:dest.nome||'?'});
  res(`Entregue: ${fmtTC(porCabeca)} para cada uma das ${fs.length} ficha(s)`+(E.tes.itens.length?` e ${E.tes.itens.length} item(ns) para ${dest.nome||'a ficha'}`:'')+'.');
  E.tes=null;E.pool.forEach(p=>delete p.tes);salva();desenha()}

 /* ---------- painel ---------- */
 const res=t=>{E.res=t;const o=$e('enc-res');if(o)o.textContent=t;if(typeof toast=='function'&&t)toast(t)};
 function lista(){
  if(!window.AMF_OK){return'<p class="mut">Carregando as fichas de ameaças…</p>'}
  const q=typeof norm=='function'?norm(E.q.trim()):E.q.trim().toLowerCase();if(!q)return'<p class="mut">Digite o nome, tipo ou ND (ex.: “goblin”, “ND 5”).</p>';
  const ndq=(q.match(/^nd\s*(\S+)$/)||[])[1];
  const r=AMF.filter(a=>!amOculta(a)).filter(a=>ndq?String(a.nd)===ndq:q.split(' ').every(w=>(a._b||(a._b=(typeof norm=='function'?norm:s=>s.toLowerCase())([a.n,a.t,a.g,a.lv||'Ameaças de Arton'].join(' ')))).includes(w))).sort((a,b)=>nd(a.nd)-nd(b.nd)||a.n.localeCompare(b.n,'pt')).slice(0,12);
  return r.map(a=>`<div class="enc-r"><span><b>${esc(a.n)}</b> <small>ND ${esc(a.nd)} · PV ${esc(a.pv)} · ${esc(a.t)}</small></span><button type="button" data-enc="add" data-id="${a.id}" title="Adicionar ao encontro">＋</button></div>`).join('')||'<p class="mut">Nada encontrado.</p>'}
 function desenha(){
  const p=$e('encp');if(!p)return;const b=p.querySelector('.enc-b');if(!b)return;
  const fs=fichas(),sel=selecionadas(),tot=totalLista(),pool=totalPool();
  const foco=document.activeElement&&document.activeElement.id,sy=b.scrollTop;
  b.innerHTML=`
  <div class="enc-s"><b>1 · Montar</b>
   <div class="enc-f"><input id="enc-q" type="search" placeholder="🔎 Buscar ameaça (nome, tipo, “ND 5”)" value="${esc(E.q)}" autocomplete="off"></div>
   <div class="enc-l">${lista()}</div>
   ${E.lista.length?`<div class="enc-sel">${E.lista.map(l=>{const a=ficha(l.id);return a?`<div class="enc-r"><span>${l.q}× <b>${esc(a.n)}</b> <small>ND ${esc(a.nd)} · ${xpDe(a.nd,E.nivel).toLocaleString('pt-BR')} XP</small></span><span><button type="button" data-enc="menos" data-id="${l.id}">−</button><button type="button" data-enc="mais" data-id="${l.id}">＋</button><button type="button" data-enc="tira" data-id="${l.id}" title="Tirar">✕</button></span></div>`:''}).join('')}</div>`:''}
   <div class="enc-f"><label>Nível do grupo <input id="enc-niv" type="number" min="1" max="20" value="${E.nivel}"></label><label>Personagens <input id="enc-jog" type="number" min="1" max="12" value="${E.jog}"></label></div>
   <p class="enc-tot">XP do encontro: <b>${tot.toLocaleString('pt-BR')}</b> · <b>${Math.floor(tot/Math.max(1,E.jog)).toLocaleString('pt-BR')}</b> por personagem</p>
   <div class="enc-f enc-o"><label><input type="checkbox" data-eo="oculto"${E.opt.oculto?' checked':''}> 🙈 ocultos</label><label><input type="checkbox" data-eo="hN"${E.opt.hN?' checked':''}> PV oculto</label><label><input type="checkbox" data-eo="num"${E.opt.num?' checked':''}> numerar</label><label><input type="checkbox" data-eo="ini"${E.opt.ini?' checked':''}> rolar iniciativa</label></div>
   <div class="enc-f"><button type="button" class="pri" data-enc="vtt">🗺️ Colocar no VTT</button><button type="button" data-enc="limpa">Limpar lista</button></div></div>
  <div class="enc-s"><b>2 · Durante o combate</b>
   <p class="mut">Quando uma ameaça chega a 0 PV no VTT, o XP dela entra aqui sozinho.</p>
   ${E.pool.length?`<div class="enc-sel">${E.pool.map((x,i)=>`<div class="enc-r"><span>💀 <b>${esc(x.n)}</b> <small>ND ${esc(x.nd)}${x.tes?' · 💎 '+(x.tes.sem?'sem tabela':fmtTC(x.tes.tc)+(x.tes.itens.length?' +'+x.tes.itens.length+' item(ns)':'')):''}</small></span><span><small>${x.xp.toLocaleString('pt-BR')} XP</small> <button type="button" data-enc="tpool" data-i="${i}" title="Tirar do pote">✕</button></span></div>`).join('')}</div>`:'<p class="mut">Nenhum derrotado ainda.</p>'}
   <p class="enc-tot">Pote de XP: <b>${pool.toLocaleString('pt-BR')}</b></p></div>
  <div class="enc-s"><b>3 · Recompensa</b>
   <div class="enc-fx">${fs.length?fs.map(f=>`<label><input type="checkbox" data-ef="${f.id}"${sel.includes(f)?' checked':''}> ${esc(f.nome||'Sem nome')} <small>nv ${derive(f).nivel}</small></label>`).join(''):'<span class="mut">Nenhuma ficha disponível.</span>'}</div>
   <div class="enc-f"><button type="button" class="pri" data-enc="xp">⭐ Dar XP (${sel.length?Math.floor(pool/sel.length).toLocaleString('pt-BR'):0} cada)</button></div>
   <div class="enc-f"><label>Tesouro <select id="enc-mod"><option value="padrao">Padrão</option><option value="metade">Metade</option><option value="dobro">Dobro</option></select></label><button type="button" data-enc="tes">💎 Sortear tesouro</button></div>
   ${E.tes?`<p class="enc-tot">Sorteado: <b>${fmtTC(E.tes.tc)}</b> (${fmtTC(Math.floor(E.tes.tc/Math.max(1,sel.length)))} cada)${E.tes.itens.length?`<br><small>${E.tes.itens.map(esc).join('<br>')}</small>`:''}</p>
   <div class="enc-f"><label>Itens para <select id="enc-item">${sel.map(f=>`<option value="${f.id}">${esc(f.nome||'Sem nome')}</option>`).join('')}</select></label><button type="button" class="pri" data-enc="ent">🎁 Entregar às fichas</button></div>`:''}</div>
  <p class="mut" id="enc-res">${esc(E.res)}</p>`;
  b.scrollTop=sy;if(foco=='enc-q'){const q=$e('enc-q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}}
 function monta(){
  if($e('encp'))return;const p=document.createElement('div');p.id='encp';p.hidden=true;
  p.innerHTML='<div class="enc-h"><b>⚔️ Encontro</b><span class="grow"></span><button type="button" data-enc="min" title="Minimizar">▁</button><button type="button" data-enc="fecha" title="Fechar">✕</button></div><div class="enc-b"></div>';
  document.body.appendChild(p);
  p.addEventListener('click',e=>{const b=e.target.closest('[data-enc]');if(!b)return;const a=b.dataset.enc,id=b.dataset.id;
   if(a=='fecha')return fecha();
   if(a=='min'){p.classList.toggle('min');return}
   if(a=='add'){const l=E.lista.find(x=>x.id==id);if(l)l.q++;else E.lista.push({id:+id,q:1});salva();return desenha()}
   if(a=='mais'||a=='menos'){const l=E.lista.find(x=>x.id==id);if(!l)return;l.q=Math.max(1,l.q+(a=='mais'?1:-1));salva();return desenha()}
   if(a=='tira'){E.lista=E.lista.filter(x=>x.id!=id);salva();return desenha()}
   if(a=='limpa'){E.lista=[];salva();return desenha()}
   if(a=='tpool'){E.pool.splice(+b.dataset.i,1);E.tes=null;salva();return desenha()}
   if(a=='vtt')return noVTT();if(a=='xp')return daXP();if(a=='tes')return sorteia();if(a=='ent')return entrega()});
  p.addEventListener('input',e=>{const t=e.target;
   if(t.id=='enc-q'){E.q=t.value;const l=p.querySelector('.enc-l');if(l)l.innerHTML=lista();return}
   if(t.id=='enc-niv'){E.nivel=Math.max(1,Math.min(20,+t.value||1));salva();const tt=p.querySelector('.enc-tot');return}
   if(t.id=='enc-jog'){E.jog=Math.max(1,+t.value||1);salva();return}});
  p.addEventListener('change',e=>{const t=e.target;
   if(t.dataset.eo){E.opt[t.dataset.eo]=t.checked;salva();return}
   if(t.dataset.ef){E.ficSel=selecionadas().map(f=>f.id).filter(x=>x!=t.dataset.ef);if(t.checked)E.ficSel.push(t.dataset.ef);desenha();return}
   if(t.id=='enc-niv')desenha()});
  ['keydown','keyup'].forEach(k=>p.addEventListener(k,e=>e.stopPropagation()))}
 function abre(){monta();const p=$e('encp');p.hidden=false;p.classList.remove('min');E.aberto=true;E.ficSel=null;
  if(window.carregaAmeacas&&!window.AMF_OK)carregaAmeacas().then(desenha).catch(()=>{});desenha()}
 function fecha(){const p=$e('encp');if(p)p.hidden=true;E.aberto=false}
 window.encAbre=abre;window.encFecha=fecha;
 document.addEventListener('amf-pronto',()=>{if(E.aberto)desenha()});

 /* ---------- botões de entrada (topo e VTT) ---------- */
 function botoes(){
  const h=document.querySelector('.hbtn');if(h&&!$e('encb')){const b=document.createElement('button');b.id='encb';b.type='button';b.title='Montar o encontro, dar XP e tesouro';b.textContent='⚔️ Encontro';b.addEventListener('click',()=>E.aberto?fecha():abre());h.insertBefore(b,h.firstChild)}
  const v=$e('vtt');if(v&&!$e('encv')&&gm()){const ref=[...v.querySelectorAll('button')].find(x=>/Ameaça/.test(x.textContent)&&x.offsetParent!==null);
   if(ref){const b=document.createElement('button');b.id='encv';b.type='button';b.textContent='⚔️ Encontro';b.title='Montar o encontro, dar XP e tesouro';b.addEventListener('click',()=>E.aberto?fecha():abre());ref.after(b)}}}
 let agenda=0;botoes();new MutationObserver(()=>{if(agenda)return;agenda=setTimeout(()=>{agenda=0;botoes()},400)}).observe(document.body,{childList:true,subtree:true});
})();
