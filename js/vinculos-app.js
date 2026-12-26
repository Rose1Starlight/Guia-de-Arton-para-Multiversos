/* =====================================================================
   💞 VÍNCULOS — módulo carregado sob demanda por js/vtt-vinculos.js (css/vinculos.css, supabase/vinculos.sql)
   Adaptação enxuta do módulo Foundry "Stylish Relationship Tracker": cada personagem tem vínculos com
   NPCs e organizações, com categoria, rank, progresso, polaridade (positivo/negativo), status, diário e
   um mapa de constelação. Fica como janela flutuante (o mapa continua usável por baixo).
   • Online: tabela vtt_vinculos, UMA LINHA POR VÍNCULO (gravação pequena, tempo real incremental, sem reler tudo).
   • Mesa local: localStorage (arton_vinculos).
   • Gravação com atraso (350 ms) para cliques seguidos em ＋/− virarem uma só escrita.
   • Sem animação contínua, sem laços de desenho: o mapa é um SVG montado só quando algo muda.
   ===================================================================== */
(function(){
 if(window.VNQ)return;
 const CAT=[['Companheiro','#c4ff3a'],['Rival','#1fb7ff'],['Mentor','#ffc42e'],['Confidente','#ff2e63'],['Enigma','#b45cff'],['Parente','#ff6b1f'],['Destino','#9a9aab']];
 const STS=[['mo','💀','Morto'],['de','❓','Desaparecido'],['fe','🩹','Ferido'],['pr','⛓️','Preso']];
 const KEY='arton_vinculos',UK='arton_vinc_ui';
 let L=[],PL=[],cid=null,dono=null,vista='quadro',ed=null,sel=null,el=null,canal=null,raf=0,rapida=false,ui={som:true,x:null,y:null},fil='';
 const T={};
 try{Object.assign(ui,JSON.parse(localStorage.getItem(UK)||'{}'))}catch(e){}
 const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const num=(v,a,b,d)=>{v=Math.floor(+v);return isFinite(v)?Math.min(b,Math.max(a,v)):d};
 const gm=()=>window.VX&&VX.previa?false:!cid||!!(window.papPode&&papPode(cid,'vinculos'));
 const eu=()=>cid&&typeof NV!='undefined'&&NV.user?NV.user.id:'local';
 const aviso=e=>toast('Vínculos: '+(e&&e.message||e)+(/vtt_vinculos/.test(e&&e.message||'')?' — rode supabase/vinculos.sql':''));
 const salvaUi=()=>{try{localStorage.setItem(UK,JSON.stringify(ui))}catch(e){}};
 const pode=r=>!cid||gm()||r.owner_id==eu();
 const visivel=r=>!r.oculto||gm()||r.owner_id==eu();
 const fichas=()=>{try{return typeof vtFichas=='function'?vtFichas().filter(f=>!cid||gm()||vtFichaEd(f)):[]}catch(e){return[]}};
 /* donos possíveis dos vínculos: local = fichas; campanha = os JOGADORES da campanha (mestre: todos; jogador: só os dele) */
 const donos=()=>cid?PL.filter(p=>gm()||p.uid==eu()).map(p=>({id:p.id,nome:p.nome})):fichas();
 const fichaDe=id=>{try{return(typeof FX!='undefined'?FX.fichas:[]).find(f=>f.id==id)}catch(e){}};
 /* descrição escrita pelo mestre (campo “Sobre”) — aparece para todos os jogadores que veem o vínculo */
 const descGrupo=k=>{const g=L.filter(r=>visivel(r)&&chave(r.d)==k&&(r.d.bio||'').trim());if(!g.length)return '';
  const gid=cid&&typeof NV!='undefined'&&NV.camp?NV.camp.gm_id:null,m=gid?g.find(r=>r.owner_id==gid):(cid?null:g[0]);
  return ((m||(cid&&!gid?g[0]:null)||{d:{}}).d.bio||'').trim()};
 const meus=()=>L.filter(r=>r.d.de==dono&&visivel(r));
 const novo=tipo=>({id:crypto.randomUUID(),campaign_id:cid,owner_id:eu(),oculto:false,
  d:{de:dono,tipo:tipo||'p',n:'',img:'',cat:0,neg:0,rk:0,pg:0,mx:20,stp:1,bio:'',sts:[],log:[]}});
 const clone=r=>JSON.parse(JSON.stringify(r));
 const corDe=d=>d.neg?'#ff3b4e':(CAT[d.cat]?CAT[d.cat][1]:CAT[0][1]);
 const imgOk=u=>typeof u=='string'&&/^(https?:|data:image\/)/.test(u)&&u.length<120000?u.replace(/['"()\\\s]/g,c=>encodeURIComponent(c)):'';
 const inicial=n=>h((n||'?').trim().charAt(0).toUpperCase());
 const rotuloRk=d=>(d.neg&&d.rk?'−':'')+d.rk;

 /* ---------- armazenamento ---------- */
 const localSalva=()=>{try{localStorage.setItem(KEY,JSON.stringify(L.map(r=>({id:r.id,owner_id:r.owner_id,oculto:r.oculto,d:r.d}))));return true}catch(e){aviso('sem espaço no navegador; use menos imagens');return false}};
 async function carrega(){
  if(!cid){try{L=(JSON.parse(localStorage.getItem(KEY))||[]).filter(r=>r&&r.d)}catch(e){L=[]}}
  else{await jogadores();const {data,error}=await NV.sb.from('vtt_vinculos').select('id,owner_id,oculto,d').eq('campaign_id',cid);
   if(error)return aviso(error);L=data.map(r=>Object.assign({campaign_id:cid},r))}
  agenda()}
 /* jogadores da campanha (tabela members) + os personagens deles; funciona mesmo que o jogador não enxergue as fichas dos outros */
 async function jogadores(){PL=[];
  try{const c=(NV.camps||[]).find(x=>x.id==cid)||(NV.camp&&NV.camp.id==cid?NV.camp:null),gmId=c&&c.gm_id;
   const [rm,rc]=await Promise.all([NV.sb.from('members').select('user_id').eq('campaign_id',cid),
    NV.sb.from('characters').select('id,owner_id,kind,nome:data->>nome').eq('campaign_id',cid).eq('kind','pc')]);
   if(rm.error)throw rm.error;
   const cs=rc.error?[]:(rc.data||[]),mem=[...new Set((rm.data||[]).map(m=>m.user_id))].filter(u=>u!=gmId);
   const ids=[...new Set([...mem,...cs.map(x=>x.owner_id).filter(Boolean)])],falta=ids.filter(u=>!(NV.perfis||{})[u]);
   if(falta.length){const pr=await NV.sb.from('profiles').select('id,display_name').in('id',falta);(pr.data||[]).forEach(q=>NV.perfis[q.id]=q.display_name)}
   const nm=u=>(NV.perfis||{})[u]||'Jogador';
   mem.forEach(u=>{const mine=cs.filter(x=>x.owner_id==u);
    if(mine.length)mine.forEach(x=>PL.push({id:x.id,uid:u,nome:(x.nome||'').trim()||nm(u),jog:nm(u)}));
    else PL.push({id:'u:'+u,uid:u,nome:nm(u),jog:nm(u)})});
   cs.filter(x=>!mem.includes(x.owner_id)).forEach(x=>PL.push({id:x.id,uid:x.owner_id,nome:(x.nome||'').trim()||'Sem nome',jog:x.owner_id?nm(x.owner_id):''}))
  }catch(e){aviso(e)}}
 const P={};   /* gravações pendentes (id → vínculo) */
 async function envia(r){delete P[r.id];clearTimeout(T[r.id]);delete T[r.id];
  if(!cid){localSalva();return}
  const {error}=await NV.sb.from('vtt_vinculos').upsert({id:r.id,campaign_id:cid,owner_id:r.owner_id,oculto:r.oculto,d:r.d});if(error)aviso(error)}
 function grava(r){P[r.id]=r;clearTimeout(T[r.id]);T[r.id]=setTimeout(()=>envia(r),350)}   /* cliques seguidos viram uma escrita só */
 async function apaga(r){L=L.filter(x=>x.id!=r.id);delete P[r.id];clearTimeout(T[r.id]);delete T[r.id];
  if(cid){const {error}=await NV.sb.from('vtt_vinculos').delete().eq('id',r.id);if(error)aviso(error)}else localSalva();agenda()}
 function aplicaRemoto(p){const id=(p.new&&p.new.id)||(p.old&&p.old.id);if(!id)return;
  if(p.eventType=='DELETE'){L=L.filter(x=>x.id!=id)}
  else if(!(ed&&ed.id==id)&&!T[id]){const r=Object.assign({campaign_id:cid},p.new),i=L.findIndex(x=>x.id==id);i<0?L.push(r):L[i]=r}
  agenda()}

 /* ---------- som e comemoração (sintetizados: nenhum arquivo de áudio) ---------- */
 let ac=null;
 function som(sobe){if(!ui.som)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime;
  (sobe?[523,659,784]:[392,294]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;
   g.gain.setValueAtTime(0,t+i*.11);g.gain.linearRampToValueAtTime(.12,t+i*.11+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.11+.32);
   o.connect(g).connect(ac.destination);o.start(t+i*.11);o.stop(t+i*.11+.34)})}catch(e){}}
 function celebra(r,sobe){som(sobe);if(!el||document.documentElement.dataset.eco=='on')return;
  const d=document.createElement('div');d.className='vn-up'+(sobe?'':' vn-dn');d.style.setProperty('--cc',corDe(r.d));
  d.innerHTML=(sobe?'💞 Vínculo subiu!':'💔 Vínculo caiu')+'<b>'+h(r.d.n||'?')+' · Rank '+rotuloRk(r.d)+'</b>';el.appendChild(d);setTimeout(()=>d.remove(),2400)}

 /* ---------- regras do rank ---------- */
 function inverte(r){const d=r.d;d.neg=d.neg?0:1;d.log.unshift({t:Date.now(),tx:'Vínculo '+(d.neg?'negativo (rivalidade)':'positivo'),auto:1});d.log.length=Math.min(d.log.length,40);grava(r);agenda()}
 function muda(r,dir){const d=r.d;let rk=d.rk;
  if(dir>0){if(rk>=d.mx)return;rk++}else{if(rk<=0)return;rk--}
  const mudouRk=rk!=d.rk;d.rk=rk;d.pg=0;
  if(mudouRk){d.log.unshift({t:Date.now(),tx:'Rank '+rotuloRk(d)+(dir>0?' ▲':' ▼')});d.log.length=Math.min(d.log.length,40);celebra(r,dir>0)}
  grava(r);agenda()}

 /* ---------- imagem pequena (JPEG 160 px) ---------- */
 const reduz=(src,k)=>new Promise(ok=>{const i=new Image();i.crossOrigin='anonymous';i.referrerPolicy='no-referrer';
  i.onload=()=>{try{const e=Math.min(1,k/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,i.width*e);c.height=Math.max(1,i.height*e);
   c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.72))}catch(x){ok(/^https?:/.test(src)?src:'')}};
  i.onerror=()=>ok(/^https?:/.test(src)?src:'');i.src=src});

 /* ---------- corações: 5 por volta; do 6 em diante o 1º muda de cor, e assim por diante ---------- */
 const CORES=['#ff2e4d','#b45cff','#ffc42e','#2ee6ff'],CNEG=['#7a0f2b','#4b1a78','#9a5200','#0f5f78'];
 const HP='M12 21C5 15.5 2 12 2 8.2 2 5.3 4.2 3 7 3c2 0 3.900 1.200 5 3 1.100-1.800 3-3 5-3 2.800 0 5 2.300 5 5.200 0 3.800-3 7.300-10 12.800Z';
 function cora(d){const r=d.rk||0,t=r?Math.floor((r-1)/5):0,n=r?(r-1)%5+1:0,C=d.neg?CNEG:CORES;
  let s='';for(let i=0;i<5;i++){const c=i<n?C[t%4]:t?C[(t-1)%4]:'';
   s+=d.neg?`<svg viewBox="0 0 24 24" class="vn-quebrado"><path d="${HP}" fill="${c||'none'}" stroke="${c?'#ff5a6e':'#777'}" stroke-width="2" stroke-dasharray="${c?'0':'3 2'}"/>${c?'<path d="M13 4l-3 6 4 3-3 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>':''}</svg>`:`<svg viewBox="0 0 24 24"><path d="${HP}" fill="${c||'none'}" stroke="${c||'#777'}" stroke-width="2"/></svg>`}
  const tx='Afinidade '+rotuloRk({rk:r,neg:d.neg});return `<span class="vn-cor" role="img" aria-label="${tx}" title="${tx}">${s}</span>`}

 /* ---------- quadro: um cartão por NPC, com a afinidade de cada personagem ---------- */
 const chave=d=>d.tipo+'|'+String(d.n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 function pcs(){const M=new Map();
  if(cid)PL.forEach(p=>M.set(String(p.id),p.nome));
  else try{vtFichas().forEach(f=>M.set(String(f.id),f.nome||'Sem nome'))}catch(e){}
  L.filter(visivel).forEach(r=>{if(r.d.de&&!M.has(String(r.d.de))&&r.d.den)M.set(String(r.d.de),r.d.den)});
  return [...M].sort((a,b)=>a[1].localeCompare(b[1],'pt'))}
 /* edição rápida (mestre): ±1 num personagem ou em todos do cartão; abaixo de 0 vira negativo; cria o vínculo se faltar */
 function ajusta(k,de,dir){const b=L.find(x=>visivel(x)&&chave(x.d)==k);if(!b||!gm())return;
  let r=L.find(x=>visivel(x)&&chave(x.d)==k&&String(x.d.de)==de);const novoR=!r;
  if(novoR){r=novo(b.d.tipo);r.oculto=b.oculto;Object.assign(r.d,{de,den:(pcs().find(p=>p[0]==de)||[])[1],n:b.d.n,img:b.d.img,cat:b.d.cat})}
  const d=r.d,v=d.neg?-d.rk:d.rk,w=Math.max(-d.mx,Math.min(d.mx,v+dir));if(w==v)return;
  if(novoR)L.push(r);d.neg=w<0?1:0;d.rk=Math.abs(w);d.pg=0;
  const u=d.log[0];if(u&&u.auto&&Date.now()-u.t<60000)d.log.shift();   /* cliques seguidos = uma linha no diário */
  d.log.unshift({t:Date.now(),tx:'Rank '+rotuloRk(d)+(dir>0?' ▲':' ▼'),auto:1});d.log.length=Math.min(d.log.length,40);
  grava(r);agenda()}
 const passos=(k,de,quem)=>`<span class="vn-pm"><button data-a="aj" data-k="${h(k)}" data-de="${h(de)}" data-s="-1" aria-label="Diminuir ${h(quem)}">−</button><button data-a="aj" data-k="${h(k)}" data-de="${h(de)}" data-s="1" aria-label="Aumentar ${h(quem)}">＋</button>${de=='*'?'':`<button data-a="polq" data-k="${h(k)}" data-de="${h(de)}" class="vn-polb" title="Alternar positivo/negativo" aria-label="Alternar vínculo positivo ou negativo de ${h(quem)}">💔</button>`}</span>`;

 function polq(k,de){if(!gm())return;let r=L.find(x=>visivel(x)&&chave(x.d)==k&&String(x.d.de)==de);if(!r){const b=L.find(x=>visivel(x)&&chave(x.d)==k);if(!b)return;r=novo(b.d.tipo);r.oculto=b.oculto;Object.assign(r.d,{de,den:(pcs().find(p=>p[0]==de)||[])[1],n:b.d.n,img:b.d.img,cat:b.d.cat});L.push(r)}inverte(r)}
 function quadro(){const ra=rapida&&gm();const G=new Map(),P=pcs(),q=fil.trim().toLowerCase();
  L.filter(visivel).forEach(r=>{const k=chave(r.d);G.has(k)?G.get(k).push(r):G.set(k,[r])});
  const h1=[...G].filter(([k,g])=>!q||(g[0].d.n||'').toLowerCase().includes(q)).sort((a,b)=>(a[1][0].d.n||'').localeCompare(b[1][0].d.n||'','pt')).map(([k,g])=>{
   const d=g[0].d,u=imgOk((g.find(r=>imgOk(r.d.img))||g[0]).d.img),mo=g.some(r=>(r.d.sts||[]).includes('mo'));
   return `<article class="vn-qc"><h4>${h(d.n||'Sem nome')}${ra?` <button data-a="delq" data-k="${h(k)}" class="vn-del" title="Apagar este vínculo de todos os personagens" aria-label="Apagar ${h(d.n||'vínculo')}">🗑️</button>`:''}</h4>
    <div class="vn-qf${mo?' vn-mo':''}"${u?` style="background-image:url('${u}')"`:''}>${u?'':inicial(d.n)}</div>
    <div class="vn-qa"><b>Afinidade</b>${(()=>{const t=descGrupo(k);return t?`<details class="vn-desc" open><summary>📜 Descrição</summary><p>${h(t)}</p></details>`:''})()}<div class="vn-ql">${P.map(([id,nome])=>{const r=g.find(x=>String(x.d.de)==id);
     const b=`<button data-a="par" data-k="${h(k)}" data-de="${h(id)}" title="Abrir notas e detalhes"><span>${h(nome)}${r&&r.oculto?' 🙈':''}${r&&r.d.log.some(e=>!e.auto&&!/^Rank /.test(e.tx))?' 📝':''}</span>${cora(r?r.d:{rk:0})}</button>`;
     return ra?`<div class="vn-lin">${b}${passos(k,id,nome)}</div>`:b}).join('')}</div>${ra?`<div class="vn-lin vn-todos"><span>Todos</span>${passos(k,'*','todos')}</div>`:''}</div></article>`}).join('');
  return h1?`<div class="vn-q${P.length>4?' vn-muitos':''}${ra?' vn-edit':''}">${h1}</div>`:'<p class="vn-vz">Nenhum vínculo ainda.'+(gm()?' Use <b>＋ Pessoa</b> ou <b>＋ Organização</b>.':' Só o mestre adiciona vínculos.')+'</p>'}
 function par(k,de){const r=L.find(x=>visivel(x)&&chave(x.d)==k&&String(x.d.de)==de);if(r)return abre(r.id);
  const b=L.find(x=>visivel(x)&&chave(x.d)==k);if(!b)return;
  if(!gm())return toast('Só o mestre adiciona vínculos.');if(!donos().some(f=>String(f.id)==de))return toast('Esse personagem não está disponível.');
  ed=novo(b.d.tipo);Object.assign(ed.d,{de,n:b.d.n,img:b.d.img,cat:b.d.cat});agenda()}

 /* ---------- visões ---------- */
 const av=(d,cls)=>{const u=imgOk(d.img),mo=(d.sts||[]).includes('mo');
  return `<span class="vn-av ${cls||''}${mo?' vn-mo':''}${d.tipo=='o'?' vn-org':''}"${u?` style="background-image:url('${u}')"`:''}>${u?'':inicial(d.n)}</span>`};
 const selos=d=>(d.sts||[]).map(k=>{const s=STS.find(x=>x[0]==k);return s?`<i title="${s[2]}">${s[1]}</i>`:''}).join('');

 function cartao(r){const d=r.d,p=pode(r),pct=0;
  return `<article class="vn-c${d.neg?' vn-neg':''}${sel==r.id?' on':''}" data-id="${h(r.id)}" style="--cc:${corDe(d)}">
  <button class="vn-ab" data-a="abre" aria-label="Abrir ${h(d.n)}">${av(d)}</button>
  <div class="vn-t"><b>${h(d.n||'Sem nome')}</b>${r.oculto?' <span title="Só você e o mestre veem">🙈</span>':''} ${selos(d)}
   <small>${d.tipo=='o'?'🏛️ ':''}${CAT[d.cat][0]} · ${d.neg?'negativo':'positivo'}</small>
   </div>
  <div class="vn-rk">${cora(d)}</div>
  ${p?`<div class="vn-bt"><button data-a="-" aria-label="Diminuir">−</button><button data-a="+" aria-label="Aumentar">＋</button><button data-a="pol" class="vn-polb${d.neg?' on':''}" title="${d.neg?'Negativo — tocar para tornar positivo':'Positivo — tocar para tornar negativo'}" aria-label="Alternar vínculo positivo ou negativo" aria-pressed="${!!d.neg}">💔</button><button data-a="del" class="vn-del" title="Apagar este vínculo" aria-label="Apagar vínculo">🗑️</button></div>`:''}</article>`}

 function lista(){const q=fil.trim().toLowerCase(),A=meus().filter(r=>!q||(r.d.n||'').toLowerCase().includes(q))
   .sort((a,b)=>b.d.rk-a.d.rk||(a.d.n||'').localeCompare(b.d.n||'','pt'));
  const P=A.filter(r=>r.d.tipo!='o'),O=A.filter(r=>r.d.tipo=='o');
  return (P.length?`<div class="vn-gr">${P.map(cartao).join('')}</div>`:'')+
   (O.length?`<h4 class="vn-h">🏛️ Organizações</h4><div class="vn-gr">${O.map(cartao).join('')}</div>`:'')||
   '<p class="vn-vz">Nenhum vínculo ainda. Use <b>＋ Pessoa</b> ou <b>＋ Organização</b>.</p>'}

 function mapa(){const A=meus().sort((a,b)=>a.d.cat-b.d.cat||(a.d.n||'').localeCompare(b.d.n||'','pt')),n=A.length,f=fichaDe(dono)||donos().find(x=>x.id==dono),S=[];
  const cu=f&&imgOk(f.img);
  S.push(`<circle cx="0" cy="0" r="52" fill="var(--card)" stroke="var(--ac)" stroke-width="3"/>`);
  S.push(cu?`<clipPath id="vncc"><circle r="48"/></clipPath><image href="${cu}" x="-48" y="-48" width="96" height="96" preserveAspectRatio="xMidYMid slice" clip-path="url(#vncc)"/>`:
   `<text y="12" text-anchor="middle" font-size="34" fill="var(--ink)">${inicial(f&&f.nome)}</text>`);
  let nos='',li='';
  A.forEach((r,i)=>{const d=r.d,a=n?i/n*Math.PI*2-Math.PI/2:0,R=250-(d.rk/d.mx)*130,x=Math.round(Math.cos(a)*R),y=Math.round(Math.sin(a)*R),c=corDe(d),u=imgOk(d.img),mo=(d.sts||[]).includes('mo');
   li+=`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="${d.neg?'#ff3b4e':c}" stroke-width="${(1+d.rk/d.mx*3).toFixed(1)}" ${d.neg?'stroke-dasharray="6 5"':''} opacity=".7"/>`;
   const forma=d.tipo=='o'?`<rect x="-28" y="-28" width="56" height="56" rx="10" fill="var(--card)" stroke="${c}" stroke-width="3"/>`:`<circle r="28" fill="var(--card)" stroke="${c}" stroke-width="3"/>`;
   nos+=`<g class="vn-no${sel==r.id?' on':''}" data-id="${h(r.id)}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${h(d.n)}">${forma}${u?`<clipPath id="vnc${i}"><${d.tipo=='o'?'rect x="-25" y="-25" width="50" height="50" rx="8"':'circle r="25"'}/></clipPath><image href="${u}" x="-25" y="-25" width="50" height="50" preserveAspectRatio="xMidYMid slice" clip-path="url(#vnc${i})"${mo?' opacity=".35"':''}/>`:`<text y="7" text-anchor="middle" font-size="20" fill="var(--ink)">${inicial(d.n)}</text>`}
    ${mo?'<text y="9" text-anchor="middle" font-size="28" fill="#ff3b4e">✕</text>':''}
    <rect x="-34" y="31" width="68" height="17" rx="8" fill="var(--bg)" opacity=".8"/><text y="44" text-anchor="middle" font-size="11" fill="var(--ink)">${h((d.n||'?').slice(0,11))}</text>
    <circle cx="22" cy="-22" r="11" fill="${c}"/><text x="22" y="-18" text-anchor="middle" font-size="12" font-weight="700" fill="#06060c">${rotuloRk(d)}</text></g>`});
  return `<svg class="vn-sv" viewBox="-310 -310 620 620" role="img" aria-label="Mapa de vínculos"><circle r="120" class="vn-an"/><circle r="185" class="vn-an"/><circle r="250" class="vn-an"/>${li}${S.join('')}${nos}</svg>
   <p class="vn-leg">${CAT.map((c,i)=>A.some(r=>r.d.cat==i)?`<span style="--cc:${c[1]}">${c[0]}</span>`:'').join('')}<small>Quanto mais perto do centro, maior o rank. Tracejado vermelho = negativo.</small></p>`}

 function editor(){const r=ed,d=r.d,pd=pode(r)||!L.some(x=>x.id==r.id),ro=pd?'':' disabled';
  const opts=(a,v)=>a.map((x,i)=>`<option value="${i}"${i==v?' selected':''}>${h(x[0])}</option>`).join('');
  const tk=(VT.tokens||[]).filter(t=>t.nome);
  const fs=fichas();
  return `<div class="vn-ed" style="--cc:${corDe(d)}"><div class="vn-ed-top">${av(d,'g')}<div><h3>${h(d.n||'Novo vínculo')}</h3><small>${d.tipo=='o'?'Organização':'Pessoa'} · Rank ${rotuloRk(d)}/${d.mx}</small><br>${cora(d)}</div></div>
  <label>Nome<input name="n" maxlength="60" value="${h(d.n)}"${ro}></label>
  <div class="vn-2"><label>Categoria<select name="cat"${ro}>${opts(CAT,d.cat)}</select></label>
   <label>Polaridade<select name="neg"${ro}><option value="0"${d.neg?'':' selected'}>Positivo</option><option value="1"${d.neg?' selected':''}>Negativo (rivalidade)</option></select></label></div>
  <div class="vn-2"><label>Rank (0–${d.mx})<input name="rk" type="number" min="0" max="${d.mx}" value="${d.rk}"${ro}></label>
   <label>Rank máximo<input name="mx" type="number" min="1" max="20" value="${d.mx}"${ro}></label></div>
  <label>Imagem (link)<input name="img" value="${/^data:/.test(d.img)?'':h(d.img)}" placeholder="${/^data:/.test(d.img)?'(imagem do aparelho em uso)':'https://…'}"${ro}></label>
  ${pd?`<div class="vn-2"><label>Do aparelho<input type="file" accept="image/*" data-f></label>
   <label>Preencher de…<select data-pre><option value="">—</option>${tk.length?`<optgroup label="Tokens do mapa">${tk.map((t,i)=>`<option value="t${i}">${h(t.nome)}</option>`).join('')}</optgroup>`:''}${fs.length?`<optgroup label="Fichas">${fs.map(f=>`<option value="f${h(f.id)}">${h(f.nome||'Ficha')}</option>`).join('')}</optgroup>`:''}</select></label></div>`:''}
  ${(()=>{if(gm())return '';const t=descGrupo(chave(d));return t&&t!==(d.bio||'').trim()?`<div class="vn-gmd"><b>📜 Descrição do mestre</b><p>${h(t)}</p></div>`:''})()}
  <label>Sobre<textarea name="bio" rows="4" maxlength="2000"${ro}>${h(d.bio)}</textarea></label>
  <fieldset${ro}><legend>Situação</legend>${STS.map(s=>`<label class="vn-ck"><input type="checkbox" name="sts" value="${s[0]}"${d.sts.includes(s[0])?' checked':''}> ${s[1]} ${s[2]}</label>`).join('')}</fieldset>
  <label class="vn-ck"><input type="checkbox" name="oculto"${r.oculto?' checked':''}${ro}> 🙈 Só eu e o mestre vemos este vínculo</label>
  <div class="vn-dia"><b>📖 Diário</b>${pd?'<div class="vn-2l"><input data-nota maxlength="200" placeholder="Anotar o que aconteceu…"><button data-a="nota">Registrar</button></div>':''}
   <ul>${d.log.map((e,i)=>`<li><time>${new Date(e.t).toLocaleDateString('pt-BR')}</time> ${h(e.tx)}${pd?` <button data-a="rm" data-i="${i}" aria-label="Apagar anotação">✕</button>`:''}</li>`).join('')||'<li class="mut">Sem registros.</li>'}</ul></div>
  <div class="vn-ac"><button class="pri" data-a="salva"${ro}>Salvar</button><button data-a="volta">Voltar</button>${pd&&L.some(x=>x.id==r.id)?'<button class="vn-pe" data-a="apaga">🗑️ Apagar</button>':''}</div></div>`}

 function le(){if(!ed||!el)return;const d=ed.d;
  el.querySelectorAll('.vn-ed [name]').forEach(e=>{if(e.disabled)return;const k=e.name;
   if(k=='sts'){return}
   if(k=='oculto')ed.oculto=e.checked;
   else if(k=='cat')d.cat=num(e.value,0,CAT.length-1,0);
   else if(k=='neg')d.neg=e.value=='1'?1:0;
   else if(k=='n'||k=='bio')d[k]=e.value;
   else if(k=='img'){if(e.value.trim()||!/^data:/.test(d.img))d.img=e.value.trim()}
   else d[k]=+e.value});
  const cs=[...el.querySelectorAll('.vn-ed [name=sts]')];if(cs.length&&!cs[0].disabled)d.sts=cs.filter(c=>c.checked).map(c=>c.value);
  d.mx=num(d.mx,1,20,20);d.stp=1;d.rk=num(d.rk,0,d.mx,0);d.pg=0}

 /* ---------- janela ---------- */
 function corpo(){
  const fs=donos();if(!dono||!fs.some(f=>f.id==dono))dono=ui.dono&&fs.some(f=>f.id==ui.dono)?ui.dono:(fs[0]&&fs[0].id)||null;
  if(!fs.length&&!pcs().length)return cid?'<p class="vn-vz">Esta campanha ainda não tem jogadores. Convide-os na aba Campanhas.</p>':'<p class="vn-vz">Crie uma ficha (aba Fichas ou Campanhas) para ter vínculos.</p>';
  if(ed)return editor();
  return `<div class="vn-bar"><select data-dono aria-label="Personagem">${fs.map(f=>`<option value="${h(f.id)}"${f.id==dono?' selected':''}>${h(f.nome||'Sem nome')}</option>`).join('')}</select>
   ${gm()?'<button data-a="novoP">＋ Pessoa</button><button data-a="novoO">＋ Organização</button>':''}</div>
   <div class="vn-bar"><div class="vn-tabs"><button data-a="v" data-v="quadro" aria-pressed="${vista=='quadro'}">▦ Quadro</button><button data-a="v" data-v="lista" aria-pressed="${vista=='lista'}">☰ Lista</button><button data-a="v" data-v="mapa" aria-pressed="${vista=='mapa'}">✦ Mapa</button></div>
   ${vista!='mapa'?`<input type="search" data-fil placeholder="Filtrar…" value="${h(fil)}" aria-label="Filtrar vínculos">`:''}</div>
   ${vista=='quadro'&&gm()?`<button data-a="rapida" aria-pressed="${rapida}">${rapida?'✓ Concluir edição':'✎ Editar várias afinidades'}</button>`:''}
   <div class="vn-cx">${vista=='quadro'?quadro():vista=='lista'?lista():mapa()}</div>`}
 function desenha(){raf=0;if(!el)return;
  const foco=document.activeElement,fn=foco&&foco.matches&&foco.matches('[data-fil]'),pos=fn?foco.selectionStart:0,sc=el.querySelector('.vn-cx'),y=sc?sc.scrollTop:0;
  /* editor aberto: guarda o que foi digitado ANTES de redesenhar (senão atualizações em tempo real apagam os textos) */
  let eds=0,nota='',fm=null;
  if(ed){le();const ee=el.querySelector('.vn-ed');eds=ee?ee.scrollTop:0;const nt=el.querySelector('[data-nota]');nota=nt?nt.value:'';
   if(foco&&foco.closest&&foco.closest('.vn-ed')&&(foco.name||foco.matches('[data-nota]')))fm={s:foco.name?'[name="'+foco.name+'"]':'[data-nota]',a:foco.selectionStart,b:foco.selectionEnd}}
  el.classList.toggle('vn-largo',vista=='quadro'&&!ed);
  const b=el.querySelector('.vn-corpo');b.innerHTML=corpo();
  const n=el.querySelector('.vn-cx');if(n)n.scrollTop=y;
  if(ed){const ee=el.querySelector('.vn-ed');if(ee)ee.scrollTop=eds;const nt=el.querySelector('[data-nota]');if(nt)nt.value=nota;
   if(fm){const f=el.querySelector('.vn-ed '+fm.s);if(f){f.focus();try{f.setSelectionRange(fm.a,fm.b)}catch(x){}}}}
  if(fn){const f=el.querySelector('[data-fil]');if(f){f.focus();f.setSelectionRange(pos,pos)}}
  el.querySelector('[data-a=som]').textContent=ui.som?'🔔':'🔕'}
 function agenda(){if(!raf&&el)raf=requestAnimationFrame(desenha)}

 function monta(){
  el=document.createElement('section');el.id='vnq';el.setAttribute('role','dialog');el.setAttribute('aria-label','Vínculos');
  el.innerHTML='<header class="vn-cab"><b>💞 Vínculos</b><span class="grow"></span><button data-a="som" title="Som ao subir/descer de rank">🔔</button><button data-a="fecha" aria-label="Fechar">✕</button></header><div class="vn-corpo"></div><div class="vn-rz" title="Arraste para mudar o tamanho (duplo clique volta ao automático)" aria-label="Redimensionar"></div>';
  (document.getElementById('vtt')||document.body).appendChild(el);
  if(ui.x!=null&&innerWidth>700){el.style.left=Math.min(ui.x,innerWidth-120)+'px';el.style.top=Math.min(Math.max(ui.y,0),innerHeight-80)+'px'}
  const tam=(w,h)=>{el.style.width=w+'px';el.style.height=h+'px';el.style.maxHeight='none';el.classList.add('vn-fixo')};
  if(ui.w&&ui.h&&innerWidth>700)tam(Math.min(ui.w,innerWidth-10),Math.min(ui.h,innerHeight-10));
  /* redimensionar pelo canto inferior direito (qualquer tamanho; duplo clique = automático) */
  const rz=el.querySelector('.vn-rz');
  rz.addEventListener('pointerdown',e=>{if(innerWidth<=700)return;e.preventDefault();e.stopPropagation();rz.setPointerCapture(e.pointerId);
   const r=el.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,w0=r.width,h0=r.height;
   const mv=ev=>{tam(Math.max(260,Math.min(innerWidth-r.left,w0+ev.clientX-x0)),Math.max(180,Math.min(innerHeight-r.top,h0+ev.clientY-y0)))};
   const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);const q=el.getBoundingClientRect();ui.w=Math.round(q.width);ui.h=Math.round(q.height);salvaUi()};
   rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up)});
  rz.addEventListener('dblclick',()=>{el.style.width=el.style.height=el.style.maxHeight='';el.classList.remove('vn-fixo');delete ui.w;delete ui.h;salvaUi()});
  ['keydown','keyup'].forEach(k=>el.addEventListener(k,e=>e.stopPropagation()));
  el.addEventListener('contextmenu',e=>e.stopPropagation());
  /* arrastar pelo cabeçalho */
  el.querySelector('.vn-cab').addEventListener('pointerdown',e=>{if(e.target.closest('button')||innerWidth<=700)return;
   const r=el.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
   const mv=ev=>{el.style.left=Math.max(0,Math.min(innerWidth-120,ev.clientX-dx))+'px';el.style.top=Math.max(0,Math.min(innerHeight-60,ev.clientY-dy))+'px'};
   const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);ui.x=parseInt(el.style.left);ui.y=parseInt(el.style.top);salvaUi()};
   addEventListener('pointermove',mv);addEventListener('pointerup',up)});
  el.addEventListener('input',e=>{if(e.target.matches('[data-fil]')){fil=e.target.value;agenda()}});
  el.addEventListener('change',async e=>{const t=e.target;
   if(t.matches('[data-dono]')){dono=ui.dono=t.value;salvaUi();agenda()}
   else if(t.matches('[data-f]')&&t.files[0]){le();const u=URL.createObjectURL(t.files[0]);ed.d.img=await reduz(u,300)||'';URL.revokeObjectURL(u);agenda()}
   else if(t.matches('[data-pre]')&&t.value){le();const v=t.value;let n='',im='';
    if(v[0]=='t'){const k=(VT.tokens||[]).filter(x=>x.nome)[+v.slice(1)];if(k){n=k.nome;im=k.img||''}}
    else{const f=fichaDe(v.slice(1));if(f){n=f.nome;im=f.img||''}}
    if(n&&!ed.d.n)ed.d.n=n;if(im)ed.d.img=/^data:/.test(im)&&im.length>20000?await reduz(im,300):im;agenda()}
   else if(t.matches('.vn-ed select,.vn-ed input[type=checkbox]')){le();agenda()}});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),c=e.target.closest('[data-id]');
   if(!b){if(c&&!ed&&c.matches('.vn-no')){sel=c.dataset.id;abre(sel)}return}
   const a=b.dataset.a,card=b.closest('[data-id]'),r=card&&L.find(x=>x.id==card.dataset.id);
   if(a=='fecha')return fecha();
   if(a=='som'){ui.som=!ui.som;salvaUi();b.textContent=ui.som?'🔔':'🔕';return}
   if(a=='aj'){const {k,de,s}=b.dataset;(de=='*'?pcs().map(p=>p[0]):[de]).forEach(id=>ajusta(k,id,+s));return}
   if(a=='polq')return polq(b.dataset.k,b.dataset.de);
   if(a=='pol'){if(r&&pode(r))inverte(r);return}
   if(a=='del'){if(r&&pode(r)&&confirm('Apagar o vínculo com “'+(r.d.n||'?')+'”?'))apaga(r);return}
   if(a=='delq'){if(!gm())return;const k=b.dataset.k,g=L.filter(x=>chave(x.d)==k);if(g.length&&confirm('Apagar “'+(g[0].d.n||'?')+'” de TODOS os personagens ('+g.length+' vínculo'+(g.length>1?'s':'')+')?'))g.forEach(apaga);return}
   if(a=='rapida'){rapida=!rapida;return agenda()}
   if(a=='par')return par(b.dataset.k,b.dataset.de);
   if(a=='v'){vista=b.dataset.v;return agenda()}
   if(a=='+'||a=='-'){if(r&&pode(r))muda(r,a=='+'?1:-1);return}
   if(a=='abre'){if(r)abre(r.id);return}
   if(a=='novoP'||a=='novoO'){if(!dono||!gm())return;ed=novo(a=='novoO'?'o':'p');return agenda()}
   if(!ed)return;
   le();
   if(a=='volta'){ed=null}
   else if(a=='nota'){const i=el.querySelector('[data-nota]'),tx=i&&i.value.trim();if(tx){ed.d.log.unshift({t:Date.now(),tx});ed.d.log.length=Math.min(ed.d.log.length,40)}}
   else if(a=='rm'){ed.d.log.splice(+b.dataset.i,1)}
   else if(a=='apaga'){if(confirm('Apagar o vínculo com “'+(ed.d.n||'?')+'”?')){const r0=ed;ed=null;apaga(r0);return}}
   else if(a=='salva'){if(!ed.d.n.trim())return toast('Dê um nome ao vínculo.');
    const i=L.findIndex(x=>x.id==ed.id),r0=ed;
    if(i>=0){const k=chave(L[i].d);L.forEach(x=>{if(x.id!=r0.id&&chave(x.d)==k&&pode(x)){x.d.n=r0.d.n;x.d.img=r0.d.img;grava(x)}})}
    const f=donos().find(x=>String(x.id)==String(r0.d.de))||fichaDe(r0.d.de);if(f)r0.d.den=f.nome;
    i<0?L.push(r0):L[i]=r0;grava(r0);sel=r0.id;ed=null}
   agenda()});
  el.addEventListener('keydown',e=>{if(e.key=='Escape'){ed?(ed=null,agenda()):fecha()}
   else if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('.vn-no')){e.preventDefault();abre(e.target.dataset.id)}
   else if(e.key=='Enter'&&e.target.matches&&e.target.matches('[data-nota]')){e.preventDefault();el.querySelector('[data-a=nota]').click()}})}
 function abre(id){const r=L.find(x=>x.id==id);if(r){ed=clone(r);sel=id;agenda()}}

 async function mostra(){
  if(el)return;cid=(typeof VT!='undefined'&&VT.cid)||null;L=[];PL=[];ed=null;monta();desenha();await carrega();
  if(cid&&NV.sb.channel&&el)canal=NV.sb.channel('vinc-'+cid).on('postgres_changes',{event:'*',schema:'public',table:'vtt_vinculos',filter:'campaign_id=eq.'+cid},aplicaRemoto).subscribe()}
 function fecha(){if(!el)return;Object.values(P).forEach(envia);   /* o que estava na fila sai na hora */
  if(canal){try{NV.sb.removeChannel(canal)}catch(e){}canal=null}
  cancelAnimationFrame(raf);raf=0;el.remove();el=null;ed=null}
 window.VNQ={alterna(){el?fecha():mostra()},fecha,abre:mostra};
})();
