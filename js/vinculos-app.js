/* =====================================================================
   💞 VÍNCULOS — módulo carregado sob demanda por js/vtt-vinculos.js (css/vinculos.css, supabase/vinculos.sql)
   Adaptação enxuta do módulo Foundry "Stylish Relationship Tracker": cada personagem tem vínculos com
   NPCs e organizações, com categoria, rank, progresso, polaridade (positivo/negativo), status, diário e
   um mapa de constelação. Fica como janela flutuante (o mapa continua usável por baixo).
   • Online: tabela vtt_vinculos, UMA LINHA POR VÍNCULO (gravação pequena, tempo real incremental, sem reler tudo).
   • Mesa local: localStorage (arton_vinculos).
   • Gravação com atraso (350 ms) para cliques seguidos em ＋/− virarem uma só escrita.
   • O mapa é um grafo em canvas, animado só enquanto está na tela. Pastas em d.pasta.
   ===================================================================== */
/* ✦ Grafo vivo dos vínculos (estilo Obsidian): física, arrastar, zoom, foco nos vizinhos, pastas como nuvens.
   O laço dorme sozinho quando a janela fecha ou a aba some; no modo eco, para quando o grafo assenta. */
window.VNQ_GRAFO=function(){
 const cv=document.createElement('canvas');cv.className='vn-cv';cv.tabIndex=0;cv.setAttribute('aria-label','Mapa de vínculos. Arraste, use a roda para zoom e toque num nó para abrir.');
 const g=cv.getContext('2d'),P=new Map(),I=new Map(),pts=new Map();
 let N=[],E=[],cb={},raf=0,al=1,z=.8,ox=0,oy=0,hov=null,dr=null,busca='',esp=1.6,pinca=0,mexeu=0,hulls=[];
 const calmo=()=>document.documentElement.dataset.eco=='on'||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const foto=u=>{if(!u)return null;let i=I.get(u);if(!i){i=new Image();i.onload=acorda;i.src=u;I.set(u,i)}return i.complete&&i.naturalWidth?i:null};
 const cor=p=>[...p].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
 function acorda(){if(!raf)raf=requestAnimationFrame(passo)}
 function dados(nos,arestas,f){cb=f;let novo=0;
  N=nos.map(n=>{let p=P.get(n.id);if(!p){const a=Math.random()*7;p={x:Math.cos(a)*90,y:Math.sin(a)*90,vx:0,vy:0};P.set(n.id,p);novo=1}return Object.assign(p,n)});
  E=arestas.map(e=>Object.assign({},e,{A:P.get(e.a),B:P.get(e.b)})).filter(e=>e.A&&e.B);
  if(novo)al=1;acorda()}
 function fisica(){const C={};N.forEach(n=>{if(n.pasta){const c=C[n.pasta]||(C[n.pasta]={x:0,y:0,n:0});c.x+=n.x;c.y+=n.y;c.n++}});
  for(let i=0;i<N.length;i++){const a=N[i];
   for(let j=i+1;j<N.length;j++){const b=N[j],dx=a.x-b.x||.1,dy=a.y-b.y||.1,d2=Math.max(dx*dx+dy*dy,400),f=(a.pasta&&b.pasta&&a.pasta!=b.pasta?9000:5200)*esp*esp/d2*al,d=Math.sqrt(d2);
    a.vx+=dx/d*f;a.vy+=dy/d*f;b.vx-=dx/d*f;b.vy-=dy/d*f}
   const c=C[a.pasta];if(c){a.vx+=(c.x/c.n-a.x)*.025/esp*al;a.vy+=(c.y/c.n-a.y)*.025/esp*al}
   a.vx-=a.x*.006/esp*al;a.vy-=a.y*.006/esp*al}
  E.forEach(e=>{const dx=e.B.x-e.A.x,dy=e.B.y-e.A.y,d=Math.hypot(dx,dy)||1,f=(d-(190-e.w*100)*esp)*.012*al;
   e.A.vx+=dx/d*f;e.A.vy+=dy/d*f;e.B.vx-=dx/d*f;e.B.vy-=dy/d*f});
  N.forEach(n=>{if(dr&&dr.n==n){n.vx=n.vy=0;return}n.vx*=.82;n.vy*=.82;n.x+=n.vx;n.y+=n.vy});al=Math.max(.04,al*.99)}
 function passo(t){raf=0;if(!cv.isConnected||document.hidden)return;
  const W=cv.clientWidth,H=cv.clientHeight,k=devicePixelRatio||1;if(!W||!H)return acorda();
  if(cv.width!=Math.round(W*k)||cv.height!=Math.round(H*k)){cv.width=Math.round(W*k);cv.height=Math.round(H*k)}
  fisica();const s=getComputedStyle(cv),ink=s.color,bg=s.backgroundColor,eco=calmo();
  g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);g.translate(W/2+ox,H/2+oy);g.scale(z,z);
  const viz=new Set();if(hov){viz.add(hov);E.forEach(e=>{if(e.A==hov)viz.add(e.B);if(e.B==hov)viz.add(e.A)})}
  const luz=n=>busca?n.nome.toLowerCase().includes(busca)?1:.15:!hov||viz.has(n)?1:.15;
  /* pastas */
  const G={};N.forEach(n=>{if(n.pasta)(G[n.pasta]=G[n.pasta]||[]).push(n)});
  hulls=Object.entries(G).map(([nome,m])=>{const x=m.reduce((a,n)=>a+n.x,0)/m.length,y=m.reduce((a,n)=>a+n.y,0)/m.length;return{nome,x,y,r:Math.max(...m.map(n=>Math.hypot(n.x-x,n.y-y)))+52}});
  hulls.forEach(h=>{const q=cor(h.nome);g.beginPath();g.arc(h.x,h.y,h.r,0,7);g.fillStyle=`hsla(${q},80%,55%,.09)`;g.fill();g.setLineDash([4,7]);g.strokeStyle=`hsla(${q},80%,62%,.55)`;g.lineWidth=1.5;g.stroke();g.setLineDash([]);
   g.fillStyle=`hsl(${q},80%,68%)`;g.font='700 13px sans-serif';g.textAlign='center';g.fillText('📁 '+h.nome,h.x,h.y-h.r-7)});
  /* laços + faíscas correndo do personagem até o vínculo */
  E.forEach((e,i)=>{const on=hov?e.A==hov||e.B==hov:!busca;g.globalAlpha=on?(hov?.95:.55):.1;g.strokeStyle=g.fillStyle=e.cor;g.lineWidth=1+e.w*3;
   g.setLineDash(e.neg?[7,6]:[]);g.lineDashOffset=eco?0:-t/60;g.beginPath();g.moveTo(e.A.x,e.A.y);g.lineTo(e.B.x,e.B.y);g.stroke();
   if(!eco&&on&&!e.neg&&e.w)for(let j=0;j<1+Math.round(e.w*2);j++){const u=(t/2600+i*.37+j/3)%1;g.beginPath();g.arc(e.A.x+(e.B.x-e.A.x)*u,e.A.y+(e.B.y-e.A.y)*u,2.4,0,7);g.fill()}});
  g.setLineDash([]);
  N.forEach((n,i)=>{const r=n.raio*(n==hov?1.2:1),y=n.y+(eco?0:Math.sin(t/900+i*1.7)*2);n.dy=y;g.globalAlpha=luz(n);
   const forma=()=>{g.beginPath();n.org?g.roundRect(n.x-r,y-r,r*2,r*2,8):g.arc(n.x,y,r,0,7)};
   g.shadowColor=n.cor;g.shadowBlur=eco?0:n==hov?28:n.pc?18:9;forma();g.fillStyle=bg;g.fill();g.shadowBlur=0;
   const f=foto(n.img);
   if(f){g.save();forma();g.clip();const e=Math.max(2*r/f.width,2*r/f.height);g.filter=n.morto?'grayscale(1) brightness(.5)':'none';g.drawImage(f,n.x-f.width*e/2,y-f.height*e/2,f.width*e,f.height*e);g.restore()}
   else{g.fillStyle=ink;g.font=`700 ${r*.85}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n.nome.charAt(0).toUpperCase(),n.x,y);g.textBaseline='alphabetic'}
   forma();g.strokeStyle=n.cor;g.lineWidth=3;g.stroke();
   if(z>.45||n==hov||n.pc){g.font=`${n.pc?700:500} 12px sans-serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle=bg;const tx=(n.morto?'💀 ':'')+n.nome+(n.rk?' '+n.rk:'');g.strokeText(tx,n.x,y+r+15);g.fillStyle=ink;g.fillText(tx,n.x,y+r+15)}});
  g.globalAlpha=1;
  if(!eco||al>.05||dr)acorda()}
 const mundo=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left-b.width/2-ox)/z,y:(e.clientY-b.top-b.height/2-oy)/z}};
 const acha=p=>[...N].reverse().find(n=>Math.hypot(n.x-p.x,(n.dy||n.y)-p.y)<n.raio+8)||null;
 const zoom=(f,e)=>{const m=e&&mundo(e),a=z;z=Math.max(.2,Math.min(3,z*f));if(m){ox+=m.x*(a-z);oy+=m.y*(a-z)}acorda()};
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);mexeu=0;pinca=0;
  const n=acha(mundo(e));hov=n;dr={n,x:e.clientX,y:e.clientY};acorda()});
 cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,e);
  if(pts.size==2){const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinca)zoom(d/pinca);pinca=d;mexeu=9;dr=null;return}
  if(!dr){const n=acha(mundo(e));if(n!=hov){hov=n;cv.style.cursor=n?'pointer':'grab';acorda()}return}
  const dx=e.clientX-dr.x,dy=e.clientY-dr.y;mexeu+=Math.abs(dx)+Math.abs(dy);dr.x=e.clientX;dr.y=e.clientY;
  if(dr.n){dr.n.x+=dx/z;dr.n.y+=dy/z;al=Math.max(al,.35)}else{ox+=dx;oy+=dy}acorda()});
 const solta=e=>{pts.delete(e.pointerId);const d=dr;dr=null;if(!d||!d.n||e.type!='pointerup')return;
  if(mexeu<6)return cb.abre(d.n);
  /* soltou dentro da nuvem de outra pasta = mover para ela */
  const h=hulls.find(h=>h.nome!=d.n.pasta&&Math.hypot(d.n.x-h.x,d.n.y-h.y)<h.r-20);if(h&&!d.n.pc)cb.move(d.n,h.nome)};
 cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
 cv.addEventListener('pointerleave',()=>{if(!dr){hov=null;acorda()}});
 cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();zoom(e.deltaY<0?1.12:.89,e)},{passive:false});
 document.addEventListener('visibilitychange',()=>acorda());
 return{cv,dados,zoom,espaco(v){if(v!=esp){esp=v;al=1;acorda()}},busca(q){busca=q.trim().toLowerCase();acorda()},centra(){z=.8;ox=oy=0;al=1;acorda()}};
};
(function(){
 if(window.VNQ)return;
 const CAT=[['Companheiro','#c4ff3a'],['Rival','#1fb7ff'],['Mentor','#ffc42e'],['Confidente','#ff2e63'],['Enigma','#b45cff'],['Parente','#ff6b1f'],['Destino','#9a9aab']];
 const STS=[['mo','💀','Morto'],['de','❓','Desaparecido'],['fe','🩹','Ferido'],['pr','⛓️','Preso']];
 const KEY='arton_vinculos',UK='arton_vinc_ui';
 let L=[],PL=[],cid=null,dono=null,vista='blocos',ed=null,sel=null,el=null,canal=null,raf=0,rapida=false,ui={som:true,x:null,y:null},fil='';
 const T={};
 try{Object.assign(ui,JSON.parse(localStorage.getItem(UK)||'{}'))}catch(e){}
 const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const num=(v,a,b,d)=>{v=Math.floor(+v);return isFinite(v)?Math.min(b,Math.max(a,v)):d};
 const esp=()=>typeof VT!='undefined'&&!!VT.esp;
 const gm=()=>esp()||window.VX&&VX.previa?false:!cid||!!(window.papPode&&papPode(cid,'vinculos'));
 const eu=()=>cid&&typeof NV!='undefined'&&NV.user?NV.user.id:'local';
 const aviso=e=>toast('Vínculos: '+(e&&e.message||e)+(/vtt_vinculos/.test(e&&e.message||'')?' — rode supabase/vinculos.sql':''));
 const salvaUi=()=>{try{localStorage.setItem(UK,JSON.stringify(ui))}catch(e){}};
 const pode=r=>!cid||gm()||r.owner_id==eu();
 const visivel=r=>!r.oculto||gm()||r.owner_id==eu();
 const fichas=()=>{try{return typeof vtFichas=='function'?vtFichas().filter(f=>!cid||gm()||vtFichaEd(f)):[]}catch(e){return[]}};
 /* donos possíveis dos vínculos: local = fichas; campanha = os JOGADORES da campanha (mestre: todos; jogador: só os dele) */
 const donos=()=>cid?PL.filter(p=>esp()||gm()||p.uid==eu()).map(p=>({id:p.id,nome:p.nome})):fichas();
 const fichaDe=id=>{try{return(typeof FX!='undefined'?FX.fichas:[]).find(f=>f.id==id)}catch(e){}};
 /* descrição escrita pelo mestre (campo “Sobre”) — aparece para todos os jogadores que veem o vínculo */
 const descGrupo=k=>{const g=L.filter(r=>visivel(r)&&chave(r.d)==k&&(r.d.bio||'').trim());if(!g.length)return '';
  const gid=esp()?ESP.gm:cid&&typeof NV!='undefined'&&NV.camp?NV.camp.gm_id:null,m=gid?g.find(r=>r.owner_id==gid):(cid?null:g[0]);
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
  else if(esp()){const r=await espExtra('vinculos',carrega);if(r.error)return aviso(r.error);
   PL=r.pl||[];L=r.data.map(x=>Object.assign({campaign_id:cid},x))}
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
 function grava(r){if(esp())return;P[r.id]=r;clearTimeout(T[r.id]);T[r.id]=setTimeout(()=>envia(r),350)}   /* cliques seguidos viram uma escrita só */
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
  const h1=[...G].filter(([k,g])=>!q||(g[0].d.n||'').toLowerCase().includes(q)).sort((a,b)=>(a[1][0].d.n||'').localeCompare(b[1][0].d.n||'','pt')).map(([k,g])=>{const html=(()=>{
   const d=g[0].d,u=imgOk((g.find(r=>imgOk(r.d.img))||g[0]).d.img),mo=g.some(r=>(r.d.sts||[]).includes('mo'));
   return `<article class="vn-qc" draggable="true" data-k="${h(k)}" style="--cc:${corDe(d)}"><h4>${h(d.n||'Sem nome')}${ra?` <button data-a="delq" data-k="${h(k)}" class="vn-del" title="Apagar este vínculo de todos os personagens" aria-label="Apagar ${h(d.n||'vínculo')}">🗑️</button>`:''}</h4>
    <div class="vn-qf${mo?' vn-mo':''}"${u?` style="background-image:url('${u}')"`:''}>${u?'':inicial(d.n)}</div>
    <div class="vn-qa"><b>Afinidade</b>${(()=>{const t=descGrupo(k);return t?`<details class="vn-desc" open><summary>📜 Descrição</summary><p>${h(t)}</p></details>`:''})()}<div class="vn-ql">${P.map(([id,nome])=>{const r=g.find(x=>String(x.d.de)==id);
     const b=`<button data-a="par" data-k="${h(k)}" data-de="${h(id)}" title="Abrir notas e detalhes"><span>${h(nome)}${r&&r.oculto?' 🙈':''}${r&&r.d.log.some(e=>!e.auto&&!/^Rank /.test(e.tx))?' 📝':''}</span>${cora(r?r.d:{rk:0})}</button>`;
     return ra?`<div class="vn-lin">${b}${passos(k,id,nome)}</div>`:b}).join('')}</div>${ra?`<div class="vn-lin vn-todos"><span>Todos</span>${passos(k,'*','todos')}</div>`:''}</div>${seletor(k)}</article>`})();return [k,html]});
  return h1.length?emPastas(h1,`vn-q${P.length>4?' vn-muitos':''}${ra?' vn-edit':''}`):'<p class="vn-vz">Nenhum vínculo ainda.'+(gm()?' Use <b>＋ Pessoa</b> ou <b>＋ Organização</b>.':' Só o mestre adiciona vínculos.')+'</p>'}
 function par(k,de){const r=L.find(x=>visivel(x)&&chave(x.d)==k&&String(x.d.de)==de);if(r)return abre(r.id);
  const b=L.find(x=>visivel(x)&&chave(x.d)==k);if(!b)return;
  if(!gm())return toast('Só o mestre adiciona vínculos.');if(!donos().some(f=>String(f.id)==de))return toast('Esse personagem não está disponível.');
  ed=novo(b.d.tipo);Object.assign(ed.d,{de,n:b.d.n,img:b.d.img,cat:b.d.cat});agenda()}

 /* ---------- pastas: d.pasta, gravada junto do vínculo (sem mudar o banco) ---------- */
 let grafo=null,todos=false,arrasta=null,selm=false,loteCat=0,loteEsc='g';const marc=new Set();
 const novas=()=>((ui.novas=ui.novas||{})[cid||'local']=ui.novas[cid||'local']||[]);
 const pastaDe=k=>{const g=L.filter(r=>visivel(r)&&chave(r.d)==k),r=g.find(x=>x.d.de==dono&&x.d.pasta!=null)||g.find(x=>x.d.pasta!=null);return r&&r.d.pasta||''};
 const pastas=()=>[...new Set([...L.filter(visivel).map(r=>pastaDe(chave(r.d))),...novas()].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));
 function move(k,p){const g=L.filter(r=>chave(r.d)==k&&pode(r));if(!g.length)return toast('Você não pode mover este vínculo.');g.forEach(r=>{r.d.pasta=p;grava(r)});agenda()}
 const nomePasta=v=>(prompt('Nome da pasta:',v||'')||'').trim().slice(0,30);
 const seletor=k=>{if(!L.some(r=>chave(r.d)==k&&pode(r)))return '';const a=pastaDe(k);
  return `<select class="vn-mv" data-mv="${h(k)}" aria-label="Mover para pasta"><option value="">📂 Sem pasta</option>${pastas().map(p=>`<option value="=${h(p)}"${p==a?' selected':''}>📁 ${h(p)}</option>`).join('')}<option value="+">＋ Nova pasta…</option></select>`};
 function emPastas(itens,cls){const M=new Map(pastas().map(p=>[p,[]]));M.set('',[]);
  itens.forEach(([k,html])=>M.get(pastaDe(k)).push(html));
  if(M.size==1&&itens.length)return `<div class="${cls}">${M.get('').join('')}</div>`;
  return `<div class="vn-pastas">${[...M].filter(([p,a])=>a.length||(p?!fil&&novas().includes(p):!fil)).map(([p,a])=>`<details class="vn-pasta" data-p="${h(p)}"${(ui.fechadas||[]).includes(p)&&!fil?'':' open'}><summary>${p?'📁 '+h(p):'📂 Sem pasta'} <small>${a.length}</small>${p&&gm()?` <button data-a="renP" data-p="${h(p)}" aria-label="Renomear pasta">✎</button>`:''}${gm()?` <button data-a="novoEm" data-p="${h(p)}" title="Criar criatura nesta pasta">＋ Criatura</button>`:''}</summary><div class="${cls}">${a.join('')}</div></details>`).join('')}</div>`}

 /* ---------- blocos lado a lado + troca de tipo em lote ---------- */
 function blocos(){const q=fil.trim().toLowerCase(),G=new Map();
  L.filter(visivel).forEach(r=>{const k=chave(r.d);G.has(k)?G.get(k).push(r):G.set(k,[r])});
  const it=[...G].filter(([k,g])=>(g[0].d.n||'').toLowerCase().includes(q)).sort((a,b)=>(a[1][0].d.n||'').localeCompare(b[1][0].d.n||'','pt')).map(([k,g])=>{
   const meu=g.find(r=>r.d.de==dono),d=(meu||g[0]).d,u=imgOk((g.find(r=>imgOk(r.d.img))||g[0]).d.img),m=marc.has(k);
   return [k,`<button class="vn-b${m?' on':''}" data-a="bl" data-k="${h(k)}" draggable="true"${selm?` aria-pressed="${m}"`:''} style="--cc:${corDe(d)}">${av(Object.assign({},d,{img:u}))}<b>${h(d.n||'Sem nome')}</b><small>${CAT[d.cat]?CAT[d.cat][0]:''}${g.some(r=>r.d.geral)?' 🌐':''}</small>${cora(meu?meu.d:{rk:0})}</button>`]});
  const barra=!selm?'':`<div class="vn-bar vn-lote"><b>${marc.size} marcado${marc.size==1?'':'s'}</b><button data-a="marcaT">Marcar todos</button><select data-lc aria-label="Tipo de vínculo">${CAT.map((c,i)=>`<option value="${i}"${i==loteCat?' selected':''}>${c[0]}</option>`).join('')}</select><select data-le aria-label="Vale para"><option value="g"${loteEsc=='g'?' selected':''}>🌐 Geral (todos)</option><option value="i"${loteEsc=='i'?' selected':''}>Só o personagem escolhido</option></select><button class="pri" data-a="lote"${marc.size?'':' disabled'}>Mudar tipo</button></div>`;
  return barra+(it.length||novas().length?emPastas(it,'vn-bl'):'<p class="vn-vz">Nenhum vínculo ainda.</p>')}
 function lote(){let n=0;const P=pcs();
  marc.forEach(k=>{const g=L.filter(r=>chave(r.d)==k&&pode(r));
   if(loteEsc=='g')g.forEach(r=>{r.d.cat=loteCat;r.d.geral=1;grava(r);n++});
   else{let r=g.find(x=>x.d.de==dono);const b=L.find(x=>visivel(x)&&chave(x.d)==k);
    if(!r&&b&&gm()&&dono){r=novo(b.d.tipo);r.oculto=b.oculto;Object.assign(r.d,{n:b.d.n,img:b.d.img,den:(P.find(p=>p[0]==dono)||[])[1]});L.push(r)}
    if(r){g.forEach(x=>{if(x.d.geral){x.d.geral=0;grava(x)}});r.d.cat=loteCat;r.d.geral=0;grava(r);n++}}});
  toast(n?'Tipo alterado para '+CAT[loteCat][0]+'.':'Nada que você possa alterar.');marc.clear();selm=false;agenda()}

 /* ---------- visões ---------- */
 const av=(d,cls)=>{const u=imgOk(d.img),mo=(d.sts||[]).includes('mo');
  return `<span class="vn-av ${cls||''}${mo?' vn-mo':''}${d.tipo=='o'?' vn-org':''}"${u?` style="background-image:url('${u}')"`:''}>${u?'':inicial(d.n)}</span>`};
 const selos=d=>(d.sts||[]).map(k=>{const s=STS.find(x=>x[0]==k);return s?`<i title="${s[2]}">${s[1]}</i>`:''}).join('');

 function cartao(r){const d=r.d,p=pode(r),pct=0;
  return `<article class="vn-c${d.neg?' vn-neg':''}${sel==r.id?' on':''}" data-id="${h(r.id)}" data-k="${h(chave(d))}" draggable="true" style="--cc:${corDe(d)}">
  <button class="vn-ab" data-a="abre" aria-label="Abrir ${h(d.n)}">${av(d)}</button>
  <div class="vn-t"><b>${h(d.n||'Sem nome')}</b>${r.oculto?' <span title="Só você e o mestre veem">🙈</span>':''} ${selos(d)}
   <small>${d.tipo=='o'?'🏛️ ':''}${CAT[d.cat][0]} · ${d.neg?'negativo':'positivo'}</small>
   </div>
  <div class="vn-rk">${cora(d)}</div>
  ${p?`<div class="vn-bt"><button data-a="-" aria-label="Diminuir">−</button><button data-a="+" aria-label="Aumentar">＋</button><button data-a="pol" class="vn-polb${d.neg?' on':''}" title="${d.neg?'Negativo — tocar para tornar positivo':'Positivo — tocar para tornar negativo'}" aria-label="Alternar vínculo positivo ou negativo" aria-pressed="${!!d.neg}">💔</button><button data-a="del" class="vn-del" title="Apagar este vínculo" aria-label="Apagar vínculo">🗑️</button></div>`:''}${seletor(chave(d))}</article>`}

 function lista(){const q=fil.trim().toLowerCase(),A=meus().filter(r=>!q||(r.d.n||'').toLowerCase().includes(q))
   .sort((a,b)=>b.d.rk-a.d.rk||(a.d.n||'').localeCompare(b.d.n||'','pt'));
  return A.length?emPastas(A.map(r=>[chave(r.d),cartao(r)]),'vn-gr'):'<p class="vn-vz">Nenhum vínculo ainda. Use <b>＋ Pessoa</b> ou <b>＋ Organização</b>.</p>'}

 function mapa(){return `<div class="vn-mapa"><div class="vn-host"></div><label class="vn-esp">Distância<input type="range" data-esp min="1" max="3.5" step="0.1" value="${ui.esp||1.6}"></label><div class="vn-ctl"><button data-a="todos" aria-pressed="${todos}" title="Mostrar a teia de todos os personagens">🕸️ Teia toda</button><button data-a="zm" data-f="1.25" aria-label="Aproximar">＋</button><button data-a="zm" data-f="0.8" aria-label="Afastar">−</button><button data-a="centra" title="Centralizar">⌖</button></div></div>
  <p class="vn-leg">${CAT.map(c=>`<span style="--cc:${c[1]}">${c[0]}</span>`).join('')}<small>Arraste os nós. Solte um dentro de uma nuvem de pasta para movê-lo. Tracejado vermelho = negativo.</small></p>`}
 function liga(){const host=el.querySelector('.vn-host');if(!host)return;grafo=grafo||VNQ_GRAFO();host.appendChild(grafo.cv);
  const A=todos?L.filter(visivel):meus(),nos=new Map(),E=[],nomes=new Map(pcs());
  const addPc=id=>{const f=fichaDe(id)||donos().find(x=>x.id==id);nos.set('pc:'+id,{id:'pc:'+id,pc:id,nome:nomes.get(String(id))||(f&&f.nome)||'?',img:f?imgOk(f.img):'',cor:'#ffffff',raio:30,pasta:''})};
  if(dono&&!todos)addPc(dono);
  A.forEach(r=>{const d=r.d,k=chave(d),w=Math.min(1,d.rk/(d.mx||20));if(!d.de)return;if(!nos.has('pc:'+d.de))addPc(d.de);
   const n=nos.get(k)||{id:k,k,rid:r.id,nome:d.n||'?',img:'',cor:corDe(d),org:d.tipo=='o',raio:19,pasta:pastaDe(k),rk:''};
   n.img=n.img||imgOk(d.img);n.raio=Math.max(n.raio,19+w*13);if((d.sts||[]).includes('mo'))n.morto=1;
   if(!todos){n.rk='· '+rotuloRk(d);n.rid=r.id}else if(r.d.de==dono)n.rid=r.id;
   nos.set(k,n);if(!L.some(x=>x.d.solto&&chave(x.d)==k))E.push({a:'pc:'+d.de,b:k,w,neg:d.neg,cor:corDe(d)})});
  grafo.dados([...nos.values()],E,{abre:n=>{if(n.pc){if(donos().some(f=>f.id==n.pc)){dono=ui.dono=n.pc;todos=false;salvaUi();agenda()}}else abre(n.rid)},move:(n,p)=>{move(n.k,p);toast(n.nome+' → '+p)}});
  grafo.espaco(+ui.esp||1.6);grafo.busca(fil)}

 function editor(){const r=ed,d=r.d,pd=pode(r)||!L.some(x=>x.id==r.id),ro=pd?'':' disabled';
  const opts=(a,v)=>a.map((x,i)=>`<option value="${i}"${i==v?' selected':''}>${h(x[0])}</option>`).join('');
  const tk=(VT.tokens||[]).filter(t=>t.nome);
  const fs=fichas();
  return `<div class="vn-ed" style="--cc:${corDe(d)}"><div class="vn-ed-top">${av(d,'g')}<div><h3>${h(d.n||'Novo vínculo')}</h3><small>${d.tipo=='o'?'Organização':'Pessoa'} · Rank ${rotuloRk(d)}/${d.mx}</small><br>${cora(d)}</div></div>
  <label>Nome<input name="n" maxlength="60" value="${h(d.n)}"${ro}></label>
  <label>Pasta<input name="pasta" list="vn-lp" maxlength="30" placeholder="Ex.: Valkaria, Inimigos, Guilda…" value="${h(d.pasta!=null?d.pasta:pastaDe(chave(d)))}"${ro}></label><datalist id="vn-lp">${pastas().map(p=>`<option value="${h(p)}">`).join('')}</datalist>
  <div class="vn-2"><label>Categoria<select name="cat"${ro}>${opts(CAT,d.cat)}</select></label>
   <label>Polaridade<select name="neg"${ro}><option value="0"${d.neg?'':' selected'}>Positivo</option><option value="1"${d.neg?' selected':''}>Negativo (rivalidade)</option></select></label></div>
  <label class="vn-ck"><input type="checkbox" name="geral"${d.geral?' checked':''}${ro}> 🌐 Tipo geral: vale para todos os personagens</label>
  <div class="vn-2"><label>Rank (0–${d.mx})<input name="rk" type="number" min="0" max="${d.mx}" value="${d.rk}"${ro}></label>
   <label>Rank máximo<input name="mx" type="number" min="1" max="20" value="${d.mx}"${ro}></label></div>
  <label>Imagem (link, ou cole com Ctrl+V)<input name="img" value="${/^data:/.test(d.img)?'':h(d.img)}" placeholder="${/^data:/.test(d.img)?'(imagem do aparelho em uso)':'https://…'}"${ro}></label>
  ${pd?`<div class="vn-2"><label>Do aparelho<input type="file" accept="image/*" data-f></label>
   <label>Preencher de…<select data-pre><option value="">—</option>${tk.length?`<optgroup label="Tokens do mapa">${tk.map((t,i)=>`<option value="t${i}">${h(t.nome)}</option>`).join('')}</optgroup>`:''}${fs.length?`<optgroup label="Fichas">${fs.map(f=>`<option value="f${h(f.id)}">${h(f.nome||'Ficha')}</option>`).join('')}</optgroup>`:''}</select></label></div>`:''}
  ${(()=>{if(gm())return '';const t=descGrupo(chave(d));return t&&t!==(d.bio||'').trim()?`<div class="vn-gmd"><b>📜 Descrição do mestre</b><p>${h(t)}</p></div>`:''})()}
  <label>Sobre<textarea name="bio" rows="4" maxlength="2000"${ro}>${h(d.bio)}</textarea></label>
  <fieldset${ro}><legend>Situação</legend>${STS.map(s=>`<label class="vn-ck"><input type="checkbox" name="sts" value="${s[0]}"${d.sts.includes(s[0])?' checked':''}> ${s[1]} ${s[2]}</label>`).join('')}</fieldset>
  <label class="vn-ck"><input type="checkbox" name="solto"${(d.solto??L.some(x=>x.d.solto&&chave(x.d)==chave(d)))?' checked':''}${ro}> ✂️ Sem ligação: não mostrar a cordinha no mapa</label>
   <label class="vn-ck"><input type="checkbox" name="oculto"${r.oculto?' checked':''}${ro}> 🙈 Só eu e o mestre vemos este vínculo</label>
  <div class="vn-dia"><b>📖 Diário</b>${pd?'<div class="vn-2l"><input data-nota maxlength="200" placeholder="Anotar o que aconteceu…"><button data-a="nota">Registrar</button></div>':''}
   <ul>${d.log.map((e,i)=>`<li><time>${new Date(e.t).toLocaleDateString('pt-BR')}</time> ${h(e.tx)}${pd?` <button data-a="rm" data-i="${i}" aria-label="Apagar anotação">✕</button>`:''}</li>`).join('')||'<li class="mut">Sem registros.</li>'}</ul></div>
  <div class="vn-ac"><button class="pri" data-a="salva"${ro}>Salvar</button><button data-a="volta">Voltar</button>${pd&&L.some(x=>x.id==r.id)?'<button class="vn-pe" data-a="apaga">🗑️ Apagar</button>':''}</div></div>`}

 function le(){if(!ed||!el)return;const d=ed.d;
  el.querySelectorAll('.vn-ed [name]').forEach(e=>{if(e.disabled)return;const k=e.name;
   if(k=='sts'){return}
   if(k=='geral')d.geral=e.checked?1:0;
   else if(k=='oculto')ed.oculto=e.checked;
   else if(k=='solto')d.solto=e.checked?1:0;
   else if(k=='cat')d.cat=num(e.value,0,CAT.length-1,0);
   else if(k=='neg')d.neg=e.value=='1'?1:0;
   else if(k=='n'||k=='bio'||k=='pasta')d[k]=e.value;
   else if(k=='img'){if(e.value.trim()||!/^data:/.test(d.img))d.img=e.value.trim()}
   else d[k]=+e.value});
  const cs=[...el.querySelectorAll('.vn-ed [name=sts]')];if(cs.length&&!cs[0].disabled)d.sts=cs.filter(c=>c.checked).map(c=>c.value);
  d.mx=num(d.mx,1,20,20);d.stp=1;d.rk=num(d.rk,0,d.mx,0);d.pg=0}

 /* ---------- imagem no vínculo aberto: arquivo, preenchimento ou Ctrl+V ---------- */
 function poeImg(src){if(!ed||!el)return;le();ed.d.img=src;
  const i=el.querySelector('.vn-ed [name=img]');if(i)i.value=/^data:/.test(src)?'':src;   /* senão o link antigo volta no redesenho */
  agenda()}
 async function cola(e){const c=el&&ed&&el.querySelector('.vn-ed [name=img]');if(!c||c.disabled||!e.clipboardData)return;
  const a=document.activeElement,campo=a&&a.matches&&a.matches('input,textarea,[contenteditable]');
  if(campo&&!el.contains(a))return;   /* digitando fora da janela (chat etc.) */
  const it=[...e.clipboardData.items].find(x=>x.kind=='file'&&x.type.startsWith('image/')),tx=e.clipboardData.getData('text/plain').trim();
  if(!it&&(campo||!/^(https?:\/\/|data:image\/)\S+$/.test(tx)))return;
  e.preventDefault();e.stopImmediatePropagation();const alvo=ed;
  const u=it?URL.createObjectURL(it.getAsFile()):'';
  const img=u||/^data:/.test(tx)?await reduz(u||tx,300):tx;if(u)URL.revokeObjectURL(u);
  if(ed!==alvo)return;
  if(!img)return toast('Não consegui ler essa imagem.');
  poeImg(img);toast('Imagem colada. Toque em Salvar para guardar.')}

 /* ---------- janela ---------- */
 function corpo(){
  const fs=donos();if(!dono||!fs.some(f=>f.id==dono))dono=ui.dono&&fs.some(f=>f.id==ui.dono)?ui.dono:(fs[0]&&fs[0].id)||null;
  if(!fs.length&&!pcs().length)return cid?'<p class="vn-vz">Esta campanha ainda não tem jogadores. Convide-os na aba Campanhas.</p>':'<p class="vn-vz">Crie uma ficha (aba Fichas ou Campanhas) para ter vínculos.</p>';
  if(ed)return editor();
  return `<div class="vn-bar"><select data-dono aria-label="Personagem">${fs.map(f=>`<option value="${h(f.id)}"${f.id==dono?' selected':''}>${h(f.nome||'Sem nome')}</option>`).join('')}</select>
   ${gm()?'<button data-a="novoP">＋ Pessoa</button><button data-a="novoO">＋ Organização</button>':''}</div>
   <div class="vn-bar"><div class="vn-tabs"><button data-a="v" data-v="blocos" aria-pressed="${vista=='blocos'}">▤ Blocos</button><button data-a="v" data-v="quadro" aria-pressed="${vista=='quadro'}">▦ Quadro</button><button data-a="v" data-v="lista" aria-pressed="${vista=='lista'}">☰ Lista</button><button data-a="v" data-v="mapa" aria-pressed="${vista=='mapa'}">✦ Mapa</button></div>
   <input type="search" data-fil placeholder="${vista=='mapa'?'Procurar no mapa…':'Filtrar…'}" value="${h(fil)}" aria-label="Filtrar vínculos"></div>
   ${vista=='quadro'&&gm()?`<button data-a="rapida" aria-pressed="${rapida}">${rapida?'✓ Concluir edição':'✎ Editar várias afinidades'}</button>`:''}
   ${vista=='blocos'&&!esp()?`<div class="vn-bar"><button data-a="selm" aria-pressed="${selm}">${selm?'✕ Cancelar seleção':'☑ Selecionar vários'}</button>${gm()?'<button data-a="novaP">＋ Pasta</button>':''}</div>`:''}
   <div class="vn-cx">${vista=='blocos'?blocos():vista=='quadro'?quadro():vista=='lista'?lista():mapa()}</div>`}
 function desenha(){raf=0;if(!el)return;
  const foco=document.activeElement,fn=foco&&foco.matches&&foco.matches('[data-fil]'),pos=fn?foco.selectionStart:0,sc=el.querySelector('.vn-cx'),y=sc?sc.scrollTop:0;
  /* editor aberto: guarda o que foi digitado ANTES de redesenhar (senão atualizações em tempo real apagam os textos) */
  let eds=0,nota='',fm=null;
  if(ed){le();const ee=el.querySelector('.vn-ed');eds=ee?ee.scrollTop:0;const nt=el.querySelector('[data-nota]');nota=nt?nt.value:'';
   if(foco&&foco.closest&&foco.closest('.vn-ed')&&(foco.name||foco.matches('[data-nota]')))fm={s:foco.name?'[name="'+foco.name+'"]':'[data-nota]',a:foco.selectionStart,b:foco.selectionEnd}}
  el.classList.toggle('vn-largo',vista!='lista'&&!ed);el.classList.toggle('vn-emapa',vista=='mapa'&&!ed);
  const b=el.querySelector('.vn-corpo');b.innerHTML=corpo();liga();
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
  addEventListener('paste',cola,true);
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
  el.addEventListener('input',e=>{if(e.target.matches('[data-esp]')){ui.esp=+e.target.value;salvaUi();grafo.espaco(ui.esp)}
   else if(e.target.matches('[data-fil]')){fil=e.target.value;agenda()}});
  el.addEventListener('change',async e=>{const t=e.target;
   if(t.matches('[data-lc]'))loteCat=+t.value;
   else if(t.matches('[data-le]'))loteEsc=t.value;
   else if(t.matches('[data-mv]')){const v=t.value,p=v=='+'?nomePasta():v.slice(1);if(v!='+'||p)move(t.dataset.mv,p);else agenda()}
   else if(t.matches('[data-dono]')){dono=ui.dono=t.value;salvaUi();agenda()}
   else if(t.matches('[data-f]')&&t.files[0]){le();const u=URL.createObjectURL(t.files[0]);const img=await reduz(u,300)||'';URL.revokeObjectURL(u);poeImg(img)}
   else if(t.matches('[data-pre]')&&t.value){le();const v=t.value;let n='',im='';
    if(v[0]=='t'){const k=(VT.tokens||[]).filter(x=>x.nome)[+v.slice(1)];if(k){n=k.nome;im=k.img||''}}
    else{const f=fichaDe(v.slice(1));if(f){n=f.nome;im=f.img||''}}
    if(n&&!ed.d.n)ed.d.n=n;if(im)poeImg(/^data:/.test(im)&&im.length>20000?await reduz(im,300):im);else agenda()}
   else if(t.matches('.vn-ed select,.vn-ed input[type=checkbox]')){le();agenda()}});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),c=e.target.closest('[data-id]');
   if(!b){if(c&&!ed&&c.matches('.vn-no')){sel=c.dataset.id;abre(sel)}return}
   const a=b.dataset.a,card=b.closest('[data-id]'),r=card&&L.find(x=>x.id==card.dataset.id);
   if(a=='fecha')return fecha();
   if(a=='bl'){const k=b.dataset.k;if(selm){marc.has(k)?marc.delete(k):marc.add(k);return agenda()}
    const r=L.find(x=>visivel(x)&&chave(x.d)==k&&x.d.de==dono)||(!gm()&&L.find(x=>visivel(x)&&chave(x.d)==k));return r?abre(r.id):par(k,String(dono))}
   if(a=='selm'){selm=!selm;marc.clear();return agenda()}
   if(a=='marcaT'){el.querySelectorAll('.vn-b').forEach(x=>marc.add(x.dataset.k));return agenda()}
   if(a=='lote')return lote();
   if(a=='novaP'){const p=nomePasta();if(p&&!pastas().includes(p)){novas().push(p);salvaUi();agenda()}return}
   if(a=='novoEm'){e.preventDefault();if(!dono||!gm())return toast('Escolha um personagem primeiro.');ed=novo('p');ed.d.pasta=b.dataset.p;return agenda()}
   if(a=='todos'){todos=!todos;grafo.centra();return agenda()}
   if(a=='zm')return grafo.zoom(+b.dataset.f);
   if(a=='centra')return grafo.centra();
   if(a=='renP'){e.preventDefault();const de=b.dataset.p,p=nomePasta(de);if(p&&gm()){const i=novas().indexOf(de);if(i>=0){novas()[i]=p;salvaUi()}agenda()}if(p&&gm())[...new Set(L.filter(r=>pastaDe(chave(r.d))==de).map(r=>chave(r.d)))].forEach(k=>move(k,p));return}
   if(a=='som'){ui.som=!ui.som;salvaUi();b.textContent=ui.som?'🔔':'🔕';return}
   if(a=='aj'){const {k,de,s}=b.dataset;(de=='*'?pcs().map(p=>p[0]):[de]).forEach(id=>ajusta(k,id,+s));return}
   if(a=='polq')return polq(b.dataset.k,b.dataset.de);
   if(a=='pol'){if(r&&pode(r))inverte(r);return}
   if(a=='del'){if(r&&pode(r)&&confirm('Apagar o vínculo com “'+(r.d.n||'?')+'”?'))apaga(r);return}
   if(a=='delq'){if(!gm())return;const k=b.dataset.k,g=L.filter(x=>chave(x.d)==k);if(g.length&&confirm('Apagar “'+(g[0].d.n||'?')+'” de TODOS os personagens ('+g.length+' vínculo'+(g.length>1?'s':'')+')?'))g.forEach(apaga);return}
   if(a=='rapida'){rapida=!rapida;return agenda()}
   if(a=='par')return par(b.dataset.k,b.dataset.de);
   if(a=='v'){vista=b.dataset.v;selm=false;marc.clear();return agenda()}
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
    if(i>=0){const k=chave(L[i].d);L.forEach(x=>{if(x.id!=r0.id&&chave(x.d)==k&&pode(x)){x.d.n=r0.d.n;x.d.img=r0.d.img;x.d.solto=r0.d.solto;x.d.pasta=r0.d.pasta=(r0.d.pasta||'').trim();if(r0.d.geral){x.d.cat=r0.d.cat;x.d.geral=1}else x.d.geral=0;grava(x)}})}
    const f=donos().find(x=>String(x.id)==String(r0.d.de))||fichaDe(r0.d.de);if(f)r0.d.den=f.nome;
    i<0?L.push(r0):L[i]=r0;grava(r0);sel=r0.id;ed=null}
   agenda()});
  el.addEventListener('toggle',e=>{const t=e.target;if(!t.matches('.vn-pasta')||fil)return;const F=new Set(ui.fechadas||[]);t.open?F.delete(t.dataset.p):F.add(t.dataset.p);ui.fechadas=[...F];salvaUi()},true);
  el.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-k][draggable]');if(c){arrasta=c.dataset.k;e.dataTransfer.setData('text/plain','vnq:'+arrasta);e.dataTransfer.effectAllowed='copyMove'}});
  el.addEventListener('dragover',e=>{if(arrasta&&e.target.closest('.vn-pasta'))e.preventDefault()});
  el.addEventListener('drop',e=>{const p=e.target.closest('.vn-pasta');if(p&&arrasta){e.preventDefault();move(arrasta,p.dataset.p)}arrasta=null});
  el.addEventListener('keydown',e=>{if(e.key=='Escape'){ed?(ed=null,agenda()):fecha()}
   else if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('.vn-no')){e.preventDefault();abre(e.target.dataset.id)}
   else if(e.key=='Enter'&&e.target.matches&&e.target.matches('[data-nota]')){e.preventDefault();el.querySelector('[data-a=nota]').click()}})}
 function abre(id){const r=L.find(x=>x.id==id);if(r){ed=clone(r);sel=id;agenda()}}

 async function mostra(){
  if(el)return;cid=(typeof VT!='undefined'&&VT.cid)||null;L=[];PL=[];ed=null;monta();desenha();await carrega();
  if(cid&&!esp()&&NV.sb.channel&&el)canal=NV.sb.channel('vinc-'+cid).on('postgres_changes',{event:'*',schema:'public',table:'vtt_vinculos',filter:'campaign_id=eq.'+cid},aplicaRemoto).subscribe()}
 function fecha(){if(!el)return;removeEventListener('paste',cola,true);Object.values(P).forEach(envia);   /* o que estava na fila sai na hora */
  if(canal){try{NV.sb.removeChannel(canal)}catch(e){}canal=null}
  cancelAnimationFrame(raf);raf=0;el.remove();el=null;ed=null}
 /* arrastar um vínculo para o mapa cria o token (mestre, ou mesa local); vínculo oculto vira token oculto */
 function noMapa(k,p){const g=L.filter(r=>visivel(r)&&chave(r.d)==k);if(!g.length)return;
  const d=g[0].d,nome=d.n||'Sem nome',img=imgOk((g.find(r=>imgOk(r.d.img))||g[0]).d.img),x=Math.round(p.x-.5),y=Math.round(p.y-.5);
  const ex=vtToks().find(t=>t.nome==nome);
  if(ex){ex.x=x;ex.y=y;VT.sel=ex.id;vtMov(ex,true);vtSalvaT(ex,true);vtPainel();vtDraw();return toast(nome+' já estava no mapa e foi movido.')}
  vtNovo({nome,img,x,y,oculto:g.every(r=>r.oculto)});toast('💞 '+nome+' entrou no mapa')}
 document.addEventListener('drop',e=>{const s=e.dataTransfer&&e.dataTransfer.getData('text/plain')||'';
  if(!s.startsWith('vnq:')||e.target.id!='vtcv'||!(VT.gm||!VT.cid))return;e.preventDefault();e.target.classList.remove('vtdrop');noMapa(s.slice(4),vtPt(e))});
 window.VNQ={alterna(){el?fecha():mostra()},fecha,abre:mostra};
})();
