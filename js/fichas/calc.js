/* =====================================================================
   CALCULADORAS — dano de arma, dano de magia e gasto de PM
   Estado guardado na própria ficha (f.calc), então sobrevive a recarregar a página.
   ===================================================================== */
const CIRC_CUSTO=[0,1,3,6,10,15];                       // custo base em PM por círculo
const circMax=n=>n>=17?5:n>=13?4:n>=9?3:n>=5?2:1;       // maior círculo conjurável por nível de personagem
const TDANO={curapv:'PV curados',curatpv:'PV temporários',curatpm:'PM recuperados',acido:'ácido',essencia:'essência',psiquico:'psíquico',perfuracao:'perfuração',eletricidade:'eletricidade',perda:'perda de PV'};
const tdLabel=t=>TDANO[t]||t||'';
const ehCura=t=>/^cura/.test(t||'');
const pct=x=>Math.round(x*100)+'%';
const fmt=n=>Number.isInteger(n)?String(n):(Math.round(n*10)/10).toString().replace('.',',');

/* ---------- dados: leitura, estatística e rolagem ---------- */
// "2d6+3", "1d8+@for" → {dice:[{n,f,s}], flat}
function dparse(expr,D){const dice=[];let flat=0;
 String(expr??'').toLowerCase().replace(/,/g,'.').replace(/@(for|des|con|int|sab|car)/g,(m,a)=>'+'+(D?D.atr[a]:0)).replace(/\s+/g,'')
  .replace(new RegExp('([+-]?)(\\d*)d(\\d+)('+DADO_SUF+')|([+-]?\\d+)','g'),(m,s,n,fc,md,k)=>{if(fc)dice.push({n:+n||1,f:+fc,s:s=='-'?-1:1,...(md?{md}:{})});else flat+=+k;return m});
 return {dice,flat}}
// dice: [{n,f,s,m}] — m=true → os dados são multiplicados num crítico (mult)
function dstat(dice,flat,mult=1){let mn=flat,mx=flat,av=flat;
 dice.forEach(d=>{const n=d.n*(d.m?mult:1),lo=n,hi=n*d.f,mid=n*(d.f+1)/2;if(d.s<0){mn-=hi;mx-=lo;av-=mid}else{mn+=lo;mx+=hi;av+=mid}});return {mn,mx,av}}
function dtxt(dice,flat,mult=1){const g={};dice.forEach(d=>{const k=(d.s<0?'-':'+')+d.f+(d.md||'');g[k]=(g[k]||0)+d.n*(d.m?mult:1)});
 let t=Object.entries(g).map(([k,n])=>k[0]+n+'d'+k.slice(1)).join('');if(flat)t+=(flat>0?'+':'-')+Math.abs(flat);
 return (t.replace(/^\+/,'')||'0').replace(/-/g,'−')}
function rdice(dice0,flat,mult=1,maxi=false){let tot=flat;const det=[],g={};
 dice0.forEach(d=>{const k=d.s+'|'+d.f+'|'+(d.m?1:0)+'|'+(d.md||'');(g[k]=g[k]||{...d,n:0}).n+=d.n});const dice=Object.values(g);   // junta dados iguais (6d6 + 2d6 → 8d6)
 dice.forEach(d=>{const n=d.n*(d.m?mult:1);if(d.md){const x=dadoEspecial(n,d.f,d.md,maxi);tot+=d.s*x.v;det.push((d.s<0?'−':'')+x.s);return}
  const rs=Array.from({length:n},()=>maxi?d.f:dR(d.f));
  if(d.ex&&!maxi)for(let i=0;i<rs.length&&rs.length<500;i++)if(rs[i]==d.f)rs.push(dR(d.f));tot+=d.s*rs.reduce((a,b)=>a+b,0);det.push((d.s<0?'−':'')+n+'d'+d.f+'['+rs.join(',')+']')});
 if(flat)det.push((flat>0?'+':'−')+Math.abs(flat));return {tot,det:det.join(' ')||'—'}}

/* ---------- campos ---------- */
const cn=(p,v,o='')=>`<input type="number" data-c="${p}" value="${v}" ${o}>`;
const ctx=(p,v,o='')=>`<input type="text" data-c="${p}" value="${esc(v)}" ${o}>`;
const cfld=(l,b,t='')=>`<label class="fld"${t?` title="${esc(t)}"`:''}>${l}${b}</label>`;
const csel=(p,list,sel,o='')=>`<select data-c="${p}" ${o}>${list.map(([v,l])=>`<option value="${v}"${String(v)==String(sel)?' selected':''}>${l}</option>`).join('')}</select>`;

/* =====================================================================
   SIMULAÇÃO — tudo que a calculadora usa para “testar” sem mexer na ficha
   · calcFicha: ficha de teste com nível/atributos alterados (aba “🧪 Simular”)
   · cwItem: a arma escolhida (da ficha ou de QUALQUER arma do catálogo) com as melhorias e os
     encantos de teste aplicados numa cópia — o inventário não muda até você pedir
   · calcD: derive() da ficha de teste já com essa arma empunhada (efeitos, automação, passos de dano…)
   ===================================================================== */
const CW_ARMA=i=>/^Armas/.test(i.c)&&!/mágicas/.test(i.c);
const cwCopia=o=>JSON.parse(JSON.stringify(o));
function calcFicha(f){const S=f.calc.sim;if(!S||!S.on)return f;const g={...f},nv=Math.round(num(S.niv));
 if(nv>0)g.classes=[{...f.classes[0],niv:clamp(nv,1,20)}];
 if(ATR.some(([k])=>num((S.atr||{})[k]))){g.attr={...f.attr};ATR.forEach(([k])=>{const d=num(S.atr[k]);if(d)g.attr[k]={...f.attr[k],t:num(f.attr[k].t)+d}})}
 return g}
function cwBase(f,s){if(String(s).startsWith('cat:')){const i=ITEMS.find(x=>x.n===s.slice(4)&&CW_ARMA(x));return i?novoItem(i):null}return f.inv.find(i=>i.id==s&&i.tipo=='arma')||null}
/* ao trocar de arma, as listas de teste começam com o que a arma já tem */
function cwSync(f){const W=f.calc.w,s=W.src||'';if(!s||s=='custom'||s=='des'||W.ini===s)return;const b=cwBase(f,s);W.mel=b&&b.mel?cwCopia(b.mel):[];W.enc=b&&b.enc?b.enc.slice():[];W.ini=s}
function cwItem(f){const W=f.calc.w,s=W.src||'';if(!s||s=='custom'||s=='des')return null;const b=cwBase(f,s);if(!b)return null;
 const it=cwCopia(b);it.id=String(s).startsWith('cat:')?'tst':b.id;it.eq=true;it.q=1;
 if(W.ini===s){melAplicar(it,W.mel||[]);encAplicar(it,W.enc||[])}return it}
function calcD(f){const g=calcFicha(f);cwSync(f);const it=f.calc.ct=='arma'?cwItem(f):null;
 return derive(it?{...g,inv:g.inv.filter(x=>x.id!==it.id).concat([it])}:g)}
const podDL=()=>podDL.h||(podDL.h='<datalist id="cw-pods">'+[...new Set(CAT().pod.map(p=>p.n))].sort((a,b)=>a.localeCompare(b,'pt')).map(n=>`<option value="${esc(n)}">`).join('')+'</datalist>');
const cwAberto=k=>UI.cwd&&UI.cwd[k]?' open':'';

function simHTML(f){const S=f.calc.sim;
 return `<details class="card simc${S.on?' on':''}" data-cwd="sim"${cwAberto('sim')}><summary><b>🧪 Simular nível e atributos</b>${S.on?' <span class="ptag">simulação ligada</span>':''}</summary>
 <label class="chk" style="margin:8px 0"><input type="checkbox" data-c="sim.on" data-cs="1" ${S.on?'checked':''}> Usar os valores de teste abaixo (a ficha não é alterada)</label>
 <div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(96px,1fr))">${cfld('Nível (vazio = o da ficha)',cn('sim.niv',S.niv,'data-blank="1" min="1" max="20" placeholder="ficha"'))}${ATR.map(a=>cfld(a[1]+' (±)',cn('sim.atr.'+a[0],S.atr[a[0]]||0))).join('')}</div>
 
 <div class="row"><button class="mini" data-ca="simzero">Zerar simulação</button></div></details>`}

/* =====================================================================
   ARMA
   ===================================================================== */
const WPRE=[['Ataque Poderoso (−2 ataque, +5 dano)',{n:'Ataque Poderoso',atk:-2,dmg:5}],['Flanqueando (+2 ataque)',{n:'Flanqueando',atk:2}],['Investida (+2 ataque)',{n:'Investida',atk:2}],['Fúria (+2 ataque e dano)',{n:'Fúria',atk:2,dmg:2}],['Ataque Furtivo (+1d6)',{n:'Ataque Furtivo',dice:'1d6'}],['Golpe Divino (+Car ataque, +1d8)',{n:'Golpe Divino',atk:'car',dice:'1d8'}],['Passo de dano +1 (1d8 → 1d10)',{n:'Passo de dano +1',passo:1}],['Margem de ameaça +1 (19 → 18)',{n:'Ameaça +1',crit:1}],['Multiplicador de crítico +1 (×2 → ×3)',{n:'Multiplicador +1',critm:1}],['Outro bônus…',{n:'Bônus'}]];

/* ---------- 🎲 macros como modificador (Bônus e modificadores / Modificadores de custo e dano) ----------
   Um modificador com mod.mac = id da macro soma à conta as partes de DANO e bônus da macro (sem d20) —
   as mesmas regras de “➕ Adicionar macro” das rolagens. O custo da macro (PM/PV/contadores) é cobrado ao rolar o dano. */
function cMacBusca(f,id){let m=(f.macros||[]).find(x=>x.id==id);
 if(!m&&String(id).startsWith('chat:')&&typeof CH!='undefined'&&CH.alias&&CH.alias[id.slice(5)]!=null)m=rmAliasMacro(f,id.slice(5),CH.alias[id.slice(5)]);
 if(!m)return null;return rmMacroPartes(f,m,{dano:true})}
function cMacSel(f,k){let ml=[];try{ml=rmMacroLista(f,{dano:true})}catch(e){}
 const op=x=>`<option value="${esc(x.m.id)}">${esc(x.m.n)} — ${esc(((x.b||'').replace(/^\+/,'')||'só custo').replace(/-/g,'−'))}</option>`,a=ml.filter(x=>!x.m.chat),c=ml.filter(x=>x.m.chat);
 return `<select data-cadd="${k}mac" aria-label="Adicionar macro como modificador"><option value="">🎲 Macro…</option>${a.length?`<optgroup label="Macros da ficha">${a.map(op).join('')}</optgroup>`:''}${c.length?`<optgroup label="Macros de chat (/def)">${c.map(op).join('')}</optgroup>`:''}${ml.length?'':'<option value="" disabled>(nenhuma macro com dano/bônus — crie na aba Macros)</option>'}</select>`}
const cEhMac=m=>!!(m&&(m.mac||m.fx!==undefined));
/* resolve o modificador: macro salva (m.mac) ou macro escrita na hora (m.fx) */
function cMacRes(f,m){if(m.mac)return cMacBusca(f,m.mac);
 if(m.fx===undefined)return null;return rmMacroPartes(f,{id:'fx',n:m.n||'Macro',x:String(m.fx||''),cpm:0,cpv:0,gc:[]},{dano:true})}
function cMacRow(f,k,m,i){const r=cMacRes(f,m),pre=`${k}.mods.${i}`,del=k=='w'?'wdel':'mdel',fx=m.fx!==undefined&&!m.mac,
 ck=`<input type="checkbox" data-c="${pre}.on" ${m.on?'checked':''} aria-label="Ativo">`,
 x=`<button class="mini cdel" data-ca="${del}" data-id="${i}" title="Remover este modificador" aria-label="Remover">🗑 Remover</button>`,
 mult=k=='w'?`<label class="x" title="Marque se os dados desta macro devem ser multiplicados no crítico"><input type="checkbox" data-c="${pre}.mult" ${m.mult?'checked':''}>×crít</label>`:'';
 if(fx)return `<div class="${k=='w'?'wmw':''}"><div class="wm wmmac">${ck}<input type="text" data-c="${pre}.n" value="${esc(m.n||'')}" placeholder="Nome (opcional)" aria-label="Nome" style="max-width:150px">
  <input type="text" class="fxin" data-c="${pre}.fx" value="${esc(m.fx||'')}" placeholder="Escreva a macro: 1d6+@for · Dano: 2d8+@car" aria-label="Fórmula da macro" spellcheck="false">
  <code class="fxprev" data-fxprev="${k}:${i}">${fxPrev(f,m)}</code>${mult}<button class="mini" data-ca="mfxsave" data-id="${k}:${i}" title="Guarda esta fórmula na aba Macros">💾 Salvar</button>${x}</div></div>`;
 if(!r)return `<div class="${k=='w'?'wmw':''}"><div class="wm wmmac">${ck}<b>🎲 ${esc(m.n||'Macro')}</b><small class="mcbad">macro não encontrada (foi apagada?)</small>${x}</div></div>`;
 const cu=mcTemCusto(r.m)?` <small class="mut2">· gasta ${esc(typeof custoRotM=='function'?custoRotM(f,r.m):'custo')}</small>`:'';
 return `<div class="${k=='w'?'wmw':''}"><div class="wm wmmac">${ck}<b>🎲 ${esc(r.m.n)}</b><code>${esc((r.b||'—').replace(/^\+/,'').replace(/-/g,'−'))}</code>${cu}${mult}${x}</div></div>`}
function fxPrev(f,m){const r=cMacRes(f,m);return r&&r.b?'= '+esc(r.b.replace(/^\+/,'').replace(/-/g,'−')):'<span class="mut2">sem dano/bônus</span>'}

/* vários d20 no ataque: mesmo motor da janela de modificadores (d20() em base.js) */
const CW_POOL=[['','Só 1d20 (usa vantagem/desvantagem)'],['kh1','Pegar o melhor'],['kl1','Pegar o pior'],['dl1','Descartar o menor'],['dh1','Descartar o maior']];
const cwPool=W=>{const r=W.pool||'';return CW_POOL.some(p=>p[0]&&p[0]==r)?{n:clamp(Math.round(num(W.pn))||2,2,10),r}:null};
const cwPoolTxt=p=>p.n+'d20'+p.r;
const cwPoolLbl=p=>RPOOL_L[p.r.slice(0,2)](p.n);
/* chance de acertar/crítico com n d20. kh1/kl1 (e dl1/dh1 com 2 dados) = um dado só → conta exata.
   dl1/dh1 com 3+ dados somam os que ficam → simulação com semente fixa (resultado estável, marcado como aproximado). */
const CW_SIM={};
function cwPoolDist(M,po){const n=po.n,r=po.r,um=r=='kh1'||r=='kl1'||n==2;let ph=0,pc=0;
 if(um){const alto=r=='kh1'||r=='dl1',N=Math.pow(20,n);
  for(let d=1;d<=20;d++){const w=alto?(Math.pow(d,n)-Math.pow(d-1,n))/N:(Math.pow(21-d,n)-Math.pow(20-d,n))/N,hit=d==20||(d!=1&&d+M.atk>=M.def);
   if(hit){ph+=w;if(d>=M.critA)pc+=w}}
  return {ph,pc,apx:false}}
 const k=n+r;let S=CW_SIM[k];
 if(!S){const T=60000,tot=new Int16Array(T),mx=new Int8Array(T);let a=0x9E3779B9;
  const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  for(let i=0;i<T;i++){const rs=Array.from({length:n},()=>1+Math.floor(rnd()*20)),dr=mcDrop(rs,r),kp=rs.filter((_,j)=>!dr.has(j));tot[i]=kp.reduce((x,y)=>x+y,0);mx[i]=Math.max(...kp)}
  S=CW_SIM[k]={tot,mx,T}}
 for(let i=0;i<S.T;i++)if(S.tot[i]+M.atk>=M.def){ph++;if(S.mx[i]>=M.critA)pc++}
 return {ph:ph/S.T,pc:pc/S.T,apx:true}}

function armaModel(f,D){const W=f.calc.w,def0=(D.atq[1]||D.atq[0]).id,it=cwItem(f);
 const sid=W.src=='custom'?'custom':it?it.id:(W.src&&D.atq.some(a=>a.id==W.src)?W.src:def0),src=sid=='custom'?null:D.atq.find(a=>a.id==sid)||D.atq.find(a=>a.id==def0);let b;
 if(src)b={xd:src.xd||[],n:src.n,dano:src.dano||'',flat:src.flat,fp:src.fp,atk:src.bAtq,sk:src.sk,critA:src.critA||20,critM:src.critM||2,tipo:src.tdano,auto:src.mods||[]};
 else{const a=W.datr?D.atr[W.datr]:0,fp=[];if(a)fp.push([ATRN[W.datr][2],a]);if(num(W.bd))fp.push(['bônus',num(W.bd)]);
  b={n:'Arma personalizada',dano:W.dano,flat:a+num(W.bd),fp,atk:(D.sk[W.atq]?D.sk[W.atq].tot:0)+num(W.ba),sk:W.atq,critA:clamp(Math.round(num(W.critA))||20,2,20),critM:Math.max(2,Math.round(num(W.critM))||2),tipo:'',auto:[]}}
 const on=(W.mods||[]).filter(m=>m.on),sum=k=>on.reduce((a,m)=>a+num(m[k]),0);
 b.critA=clamp(b.critA-sum('crit'),2,20);b.critM=Math.max(2,b.critM+sum('critm'));
 if(sum('passo')&&typeof passoDano=='function')b.dano=passoDano(b.dano,sum('passo'));
 const bd=dparse(b.dano,D),dice=bd.dice.map(d=>({...d,m:true}));
 (b.xd||[]).forEach(x=>{const e=dparse(x.d,D);e.dice.forEach(d=>dice.push({...d,m:!!x.mult}));bd.flat+=e.flat});
 let flat=num(b.flat)+bd.flat+on.reduce((a,m)=>a+num(m.dmg),0);
 on.forEach(m=>{const e=dparse(m.dice,D);e.dice.forEach(d=>dice.push({...d,m:!!m.mult}));flat+=e.flat});
 const macs=[];on.filter(cEhMac).forEach(m=>{const r=cMacRes(f,m);if(!r)return;macs.push(r.m);if(r.b){const e=dparse(r.b,D);e.dice.forEach(d=>dice.push({...d,m:!!m.mult}));flat+=e.flat}});
 return {macs,sid,b,on,it,atk:b.atk+on.reduce((a,m)=>a+num(m.atk),0),dice,flat,critA:b.critA,critM:b.critM,pool:cwPool(W),def:num(W.def),rd:Math.max(0,num(W.rd)),mult:num(W.mult),n:Math.max(1,Math.round(num(W.n))||1)}}

function armaStats(M){const N=dstat(M.dice,M.flat,1),C=dstat(M.dice,M.flat,M.critM),ap=v=>Math.max(0,Math.floor(v*M.mult)-M.rd);
 const po=M.pool,md=po?'n':RM.m,wt=md=='v'?d=>(2*d-1)/400:md=='d'?d=>(41-2*d)/400:()=>1/20;   // vantagem/desvantagem do modo de rolagem (vários d20 tem prioridade)
 let ph=0,pc=0,apx=false;
 if(po){const q=cwPoolDist(M,po);ph=q.ph;pc=q.pc;apx=q.apx}
 else for(let d=1;d<=20;d++){const hit=d==20||(d!=1&&d+M.atk>=M.def);if(hit){ph+=wt(d);if(d>=M.critA)pc+=wt(d)}}
 const t=S=>({mn:ap(S.mn),av:ap(S.av),mx:ap(S.mx)}),tN=t(N),tC=t(C);
 return {N,C,tN,tC,ph,pc,md,apx,po,esp:((ph-pc)*tN.av+pc*tC.av)*M.n,alvo:M.mult!=1||M.rd>0}}

function armaRolar(f,D,modo){const M=armaModel(f,D);let crit=modo=='crit',hit=true,pre='';
 if(modo=='atq'){const x20=d20(rmodo(),M.pool),d=x20.r,tot=d+M.atk,nat=x20.un?d:0,f20=x20.f||'1d20';   // nat = valor do dado só quando ficou um d20 (20 acerta sempre, 1 erra sempre)
  hit=nat==20||(nat!=1&&tot>=M.def);crit=hit&&x20.mx>=M.critA;
  pre=`${f20}${sgn(M.atk)}=${tot} (${x20.txt}) vs Defesa ${M.def}`;
  if(!hit)return logRoll('Ataque: '+M.b.n+' — erra',`${f20}${sgn(M.atk)} vs Defesa ${M.def}`,`${x20.txt}${nat==1?' · falha crítica':''}`,tot,'fail')}
 if(!M.dice.length&&!M.flat)return toast('Esta arma não tem dano definido');
 for(const mc of M.macs||[])if(mcTemCusto(mc)&&mcCusto(f,mc)===false)return;   // custo das macros-modificador (PM/PV/contadores)
 const x=rdice(M.dice,M.flat,crit?M.critM:1),fin=Math.max(0,Math.floor(x.tot*M.mult)-M.rd);
 const tp=M.b.tipo&&M.b.tipo!='—'?' · '+M.b.tipo:'';
 logRoll((modo=='atq'?'Ataque: ':crit?'Dano crítico: ':'Dano: ')+M.b.n+(modo=='atq'?(crit?' — CRÍTICO':' — acerta'):''),
  (pre?pre+' → ':'')+dtxt(M.dice,M.flat,crit?M.critM:1),x.det+(M.mult!=1?` ×${M.mult}`:'')+(M.rd?` −RD ${M.rd}`:'')+tp,fin,crit?'crit':'')}

function armaOutHTML(f,D){const M=armaModel(f,D),S=armaStats(M),n1=dtxt(M.dice,M.flat,1),nc=dtxt(M.dice,M.flat,M.critM);
 const lin=(l,fo,t)=>`<tr><th>${l}</th><td class="fo">${esc(fo)}</td><td>${t.mn}</td><td><b>${fmt(t.av)}</b></td><td>${t.mx}</td></tr>`;
 const atkParts=[[`perícia${M.b.sk?' ('+(M.b.sk=='pont'?'Pontaria':M.b.sk=='luta'?'Luta':M.b.sk)+')':''} + bônus da arma`,M.atk-M.on.reduce((a,m)=>a+num(m.atk),0)],...M.on.filter(m=>num(m.atk)).map(m=>[m.n,num(m.atk)])];
 const dmgParts=[...(M.b.fp||[]),...M.on.filter(m=>num(m.dmg)).map(m=>[m.n,num(m.dmg)]),...M.on.filter(m=>m.dice).map(m=>[m.n,m.dice])];
 return `<div class="kpis"><div class="kp"><small>Teste de ataque</small><b>${M.pool?cwPoolTxt(M.pool):'1d20'} ${sgn(M.atk)}</b></div><div class="kp"><small>Acerta Defesa ${M.def}${M.pool?' · '+cwPoolLbl(M.pool):S.md=='v'?' · vantagem':S.md=='d'?' · desvantagem':''}</small><b>${S.apx?'≈ ':''}${pct(S.ph)}</b></div><div class="kp"><small>Crítico (${M.critA<20?M.critA+'–20':'20'} · ×${M.critM})</small><b>${S.apx?'≈ ':''}${pct(S.pc)}</b></div></div>
 <table class="ct"><thead><tr><th></th><th>Fórmula</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody>
 ${lin('Dano normal',n1,S.N)}${lin(`Dano crítico`,nc,S.C)}${S.alvo?lin('Normal no alvo','',S.tN)+lin('Crítico no alvo','',S.tC):''}</tbody></table>
 <div class="esp"><span>Dano esperado${S.alvo?' (no alvo)':''}</span><b>${fmt(S.esp)}</b><small>por ${M.n>1?M.n+' ataques':'ataque'} · já considera erros e críticos</small></div>
 <div class="bk">${M.b.auto&&M.b.auto.length?`<b>⚙️ Automação</b> ${M.b.auto.map(esc).join(' · ')}<br>`:''}${M.it&&M.it.p!=null?`<b>Item</b> ${esc(M.it.n)}${(M.it.mel||[]).length||(M.it.enc||[]).length?' (com '+[melTxt(M.it),...(M.it.enc||[])].filter(Boolean).join(', ')+')':''} · ${T(M.it.p)}<br>`:''}<b>Ataque</b> ${atkParts.map(([l,v])=>`${esc(l)} ${sgn(v)}`).join(' · ')}<br><b>Dano</b> ${dmgParts.length?dmgParts.map(([l,v])=>`${esc(l)} ${typeof v=='number'?sgn(v):esc(v)}`).join(' · '):'só os dados da arma'}${M.b.tipo&&M.b.tipo!='—'?` · tipo: ${esc(M.b.tipo)}`:''}<br><small>Crítico multiplica só os dados da arma (e dados extras marcados “×crít”); bônus fixos não. Natural 20 sempre acerta, natural 1 sempre erra.${M.pool&&!(M.pool.r=='kh1'||M.pool.r=='kl1'||M.pool.n==2)?` Com ${cwPoolTxt(M.pool)} o ataque soma os d20 que ficam (sem 20/1 automáticos); o crítico vem do maior d20 mantido. Chances aproximadas (simulação).`:''} Multiplicador do alvo é aplicado antes da RD.</small></div>
 <div class="acoes"><button class="pri" data-ca="wroll" data-id="atq">⚔️ Atacar (rola ataque e dano)</button><button data-ca="wroll" data-id="dano">Só dano</button><button data-ca="wroll" data-id="crit">Dano crítico</button></div>`}

function cwSelHTML(f,M){const W=f.calc.w,inv=f.inv.filter(i=>i.tipo=='arma').sort((a,b)=>AZ(a.n,b.n)),sv=M.it?W.src:M.sid,o=(v,l)=>`<option value="${esc(v)}"${v==sv?' selected':''}>${esc(l)}</option>`;
 const cats=['Armas simples','Armas marciais','Armas exóticas','Armas de fogo'];
 return `<select data-c="w.src" data-cs="1" aria-label="Arma">
  <optgroup label="Da ficha — empunhadas">${o('des','Desarmado')}${inv.filter(i=>i.eq).map(i=>o(i.id,i.n)).join('')}</optgroup>
  ${inv.some(i=>!i.eq)?`<optgroup label="Da ficha — na mochila">${inv.filter(i=>!i.eq).map(i=>o(i.id,i.n)).join('')}</optgroup>`:''}
  ${cats.map(k=>`<optgroup label="Catálogo — ${k.replace('Armas ','').replace('de fogo','de fogo')} (testar)">${ITEMS.filter(i=>i.c==k).sort((a,b)=>AZ(a.n,b.n)).map(i=>o('cat:'+i.n,i.n)).join('')}</optgroup>`).join('')}
  <optgroup label="Outras">${o('custom','— Arma personalizada —')}</optgroup></select>`}

/* melhorias e encantos de teste (mesmas regras das janelas ✨ e 🔮 do inventário) */
function cwMelHTML(f,M){const W=f.calc.w,it=M.it;
 if(!it)return `<div class="card"><h3>✨ Melhorias · 🔮 Encantos · material</h3></div>`;
 const sm=W.mel||[],se=W.enc||[],has=n=>sm.some(x=>x.n==n),hasE=n=>se.includes(n);
 const encDe=n=>ITEMS.find(m=>m.n==n&&/^Encantos/.test(m.c))||{},usados=se.reduce((a,n)=>a+encSlots(encDe(n)),0);
 const bM=m=>{if(has(m.n))return '';const pr=MEL_REQ[m.n];if(pr&&!pr.every(p=>has(p)))return 'exige '+pr.map(melNome).join(', ');
  if(m.n=='Harmonizada (arma)'&&!sm.length)return 'exige outra melhoria';const ex=MEL_EXCL.find(p=>p.includes(m.n)&&has(p.find(x=>x!=m.n)));return ex?'não combina com '+ex.find(x=>x!=m.n):''};
 const bE=m=>{if(hasE(m.n))return '';const rq=encReq(m);return rq.length&&!rq.every(r=>se.some(x=>encStem(x)==r))?'exige '+rq.join(', '):''};
 const mats=melMateriais(it);
 const mRows=melLista(it).map(m=>{const on=has(m.n),bl=bM(m),s=sm.find(x=>x.n==m.n),au=melTemAuto(m.n)||(m.n=='Material Especial'&&mats.length);
  const ex=on&&m.n=='Aprimorado'?`<select data-cw="melsk" aria-label="Perícia"><option value="">Perícia…</option>${PER.slice().sort((a,b)=>AZ(a[1],b[1])).map(p=>`<option value="${p[0]}"${s.sk==p[0]?' selected':''}>${p[1]}</option>`).join('')}</select>`
   :on&&m.n=='Material Especial'?`<div class="tg" style="margin:4px 0">${mats.map(x=>`<label><input type="checkbox" data-cw="melmatchk" data-v="${esc(x.n)}"${melMats(s).includes(x.n)?' checked':''}> ${esc(matBase(x))} (+${T(x.p)})</label>`).join('')}</div>`:'';
  return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-cw="melchk" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n)}</b>${au?' <span title="Gera efeitos automáticos">⚙️</span>':''}${bl?` <small>— ${esc(bl)}</small>`:''}</label>${ex}<small class="dica">${esc(melResumo(m.txt)).slice(0,200)}</small></div>`}).join('');
 const eRows=encLista(it).map(m=>{const on=hasE(m.n),bl=bE(m);
  return `<div class="melr${on?' on':''}${bl?' off':''}"><label><input type="checkbox" data-cw="encchk" data-n="${esc(m.n)}" ${on?'checked':''} ${bl?'disabled':''}> <b>${esc(m.n.replace(/\s*\(encanto opcional\)/,' (opcional)'))}</b>${encSlots(m)>1?' <small>(conta como 2)</small>':''}${ENC_REGRAS[m.n]?' <span title="Gera efeitos automáticos">⚙️</span>':''}${bl?` <small>— ${esc(bl)}</small>`:''}</label><small class="dica">${esc(melResumo(m.txt)).replace(/\s*Pré-requisito:.*$/,'').slice(0,200)}</small></div>`}).join('');
 const efs=(it.au||[]).filter(e=>e.alvo!='grant'&&e.alvo!='mxcrit').map(e=>`${esc(alvoRot(f,e.alvo))} ${sgn(efVal(f,e.v))}`);
 const dono=!String(W.src).startsWith('cat:');
 return `<div class="card"><h3>✨ Melhorias · 🔮 Encantos · material <span class="acc mut2">${esc(it.n)}</span></h3>
 <p class="dica">Testa na arma escolhida (cópia). Efeitos marcados com ⚙️ entram no cálculo sozinhos${efs.length?': <b>'+efs.join(' · ')+'</b>':''}. ${it.p!=null?'Preço do item: <b>'+T(it.p)+'</b>.':''}</p>
 <details data-cwd="mel"${cwAberto('mel')}><summary><b>✨ Melhorias</b> ${sm.length?`<span class="ptag">${sm.length}</span>`:''}</summary><div class="mellist">${mRows||'<p class="dica">Nenhuma melhoria serve a esta arma.</p>'}</div></details>
 <details data-cwd="enc"${cwAberto('enc')}><summary><b>🔮 Encantos</b> ${usados?`<span class="ptag">${usados}</span>`:''}</summary><div class="mellist">${eRows||'<p class="dica">Nenhum encanto serve a esta arma.</p>'}</div></details>
 <div class="acoes">${dono?`<button data-ca="wapply" title="Grava estas melhorias e encantos na arma da ficha">💾 Aplicar na arma da ficha</button>`:`<button data-ca="wadd">🎒 Adicionar ao inventário</button>`}<button data-ca="wreset" title="Volta ao que a arma tem de verdade">↶ Desfazer testes</button></div></div>`}

function armaUI(f,D){const W=f.calc.w,M=armaModel(f,D),custom=M.sid=='custom';
 const mods=W.mods.map((m,i)=>cEhMac(m)?cMacRow(f,'w',m,i):`<div class="wmw"><div class="wm ww"><input type="checkbox" data-c="w.mods.${i}.on" ${m.on?'checked':''} aria-label="Ativo"><input type="text" data-c="w.mods.${i}.n" value="${esc(m.n)}" placeholder="Nome" aria-label="Nome"><label>Atq${cn(`w.mods.${i}.atk`,m.atk||0)}</label><label>Dano${cn(`w.mods.${i}.dmg`,m.dmg||0)}</label><label>Dados<input type="text" data-c="w.mods.${i}.dice" value="${esc(m.dice||'')}" placeholder="1d6"></label><label title="Margem de ameaça: +1 muda 19 para 18">Ameaça${cn(`w.mods.${i}.crit`,m.crit||0)}</label><label title="Multiplicador de crítico: +1 muda ×2 para ×3">Mult.${cn(`w.mods.${i}.critm`,m.critm||0)}</label><label title="Passos de dano: +1 muda 1d8 para 1d10">Passo${cn(`w.mods.${i}.passo`,m.passo||0)}</label><label class="x" title="Multiplicar estes dados num crítico"><input type="checkbox" data-c="w.mods.${i}.mult" ${m.mult?'checked':''}>×crít</label><button class="mini" data-ca="wdel" data-id="${i}" aria-label="Remover">✕</button></div>${m.nota?`<details class="mnota"><summary>texto do poder</summary><small class="dica">${esc(m.nota)}</small></details>`:''}</div>`).join('');
 return `${simHTML(f)}<div class="main2"><div class="col">
 <div class="card"><h3>⚔️ Arma</h3>${cfld('Arma (da ficha ou do catálogo)',cwSelHTML(f,M))}
 ${custom?`<div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${cfld('Dano (ex.: 1d8)',ctx('w.dano',W.dano))}${cfld('Ameaça (19, 18…)',cn('w.critA',W.critA,'min="2" max="20"'))}${cfld('Multiplicador',cn('w.critM',W.critM,'min="2" max="6"'))}${cfld('Perícia de ataque',csel('w.atq',[['luta','Luta'],['pont','Pontaria']],W.atq))}${cfld('Atributo no dano',csel('w.datr',[['','(nenhum)'],...ATR.map(a=>[a[0],a[2]])],W.datr))}${cfld('Bônus de ataque',cn('w.ba',W.ba))}${cfld('Bônus de dano',cn('w.bd',W.bd))}</div>`
  :``}</div>
 ${cwMelHTML(f,M)}
 <div class="card"><h3>Bônus e modificadores <span class="acc">${cMacSel(f,'w')} <button class="mini" data-ca="wfx" title="Escrever uma macro (fórmula) direto aqui">✍️ Escrever</button>${W.mods.length?' <button class="mini" data-ca="wclr" title="Remover todos os bônus e modificadores">🗑 Limpar todos</button>':''} <select data-cadd="w" aria-label="Adicionar modificador"><option value="">＋ Adicionar…</option>${WPRE.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}</select></span></h3>
 <input type="text" list="cw-pods" data-cpod="w" placeholder="＋ Poder do catálogo (anota o texto; preencha os números)…" aria-label="Poder do catálogo" style="width:100%;margin-bottom:8px">${podDL()}
 ${mods||'<p class="dica">Nenhum modificador.</p>'}</div>
 <div class="card"><h3>Alvo e rodada</h3><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${cfld('Defesa do alvo',cn('w.def',W.def))}${cfld('Redução de dano (RD)',cn('w.rd',W.rd,'min="0"'))}${cfld('Dano sofrido',csel('w.mult',[[0,'Imune (×0)'],[0.5,'Metade (×½)'],[1,'Normal (×1)'],[1.5,'Vulnerável (×1,5)'],[2,'Dobro (×2)']],W.mult))}${cfld('Ataques na rodada',cn('w.n',W.n,'min="1"'))}</div>
 <div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${cfld('🎲 Rolar vários d20 (ataque)',csel('w.pool',CW_POOL,W.pool||'','data-cs="1" aria-label="Rolar vários d20 no ataque"'),'Rola mais de um d20 no teste de ataque e fica com o melhor, o pior, ou descarta o menor/maior')}${W.pool?cfld('Quantos d20',cn('w.pn',W.pn||2,'min="2" max="10"')):''}</div>
 ${W.pool?``:''}</div>
 </div><div class="col"><div class="card"><h3>Resultado — ${esc(M.b.n)}</h3><div id="cw-out">${armaOutHTML(f,D)}</div></div>
 ${rollsCard()}</div></div>`}

/* =====================================================================
   MAGIA + PM
   ===================================================================== */
const MPRE=[['Aumentos de custo',[['Magia Ampliada (+2)',{n:'Magia Ampliada',v:2}],['Magia Acelerada (+4)',{n:'Magia Acelerada',v:4}],['Magia Discreta (+2)',{n:'Magia Discreta',v:2}],['Magia Dividida (+2)',{n:'Magia Dividida',v:2}],['Maximizar efeitos — Esp. dos Solstícios (+4)',{n:'Maximizar efeitos',v:4,key:'max'}],['Esoterismo (+2)',{n:'Esoterismo',v:2}],['Barreira Mística (+1)',{n:'Barreira Mística',v:1}]]],
 ['Reduções de custo',[['Foco em Magia (−1)',{n:'Foco em Magia',v:-1}],['Aprendeu a magia de novo — racial/divindade (−1)',{n:'Magia aprendida novamente',v:-1}],['Desejos — qareen (−1)',{n:'Desejos',v:-1}],['Desejos a pedido do amo (−2)',{n:'Desejos (amo)',v:-2}]]],
 ['Itens e melhorias (confira o livro)',[['Cajado arcano (+1 limite de PM e +1 CD)',{n:'Cajado arcano',v:0,cd:1,lim:1}],['Orbe cristalino (+1 limite de PM)',{n:'Orbe cristalino',v:0,lim:1}],['Varinha arcana (+1 CD)',{n:'Varinha arcana',v:0,cd:1}],['Tomo hermético (+2 CD na escola)',{n:'Tomo hermético',v:0,cd:2}],['Poderoso — melhoria (+1 CD)',{n:'Poderoso',v:0,cd:1}],['Medalhão de prata (−1 PM, alcance pessoal)',{n:'Medalhão de prata',v:-1}],['Cálice sagrado (−2 PM, magias divinas)',{n:'Cálice sagrado',v:-2}]]],
 ['Outros',[['CD / limite manual (teste)',{n:'Bônus manual',v:0,cd:1}],['Aprimoramento / efeito manual',{n:'Aprimoramento manual',v:0}],['Redução manual',{n:'Redução de custo',v:-1}]]]];
const MPRE_F=MPRE.flatMap(g=>g[1]);

// "+2 PM: aumenta o dano em +2d6." → {cost, txt, dano:[{expr,tipo}]}
function apParse(a){const m=String(a).match(/^\s*([+\-–−]?\d+)\s*PM/i),cost=m?parseInt(m[1].replace(/[–−]/,'-')):0,body=String(a).replace(/^[^:]*:\s*/,''),dano=[],sent=body.split(/\.\s/)[0].split(/ e o dano (?:do efeito em chamas|mínimo)/i)[0];   /* dano contínuo / mínimo não entram no golpe */
 if(/^aument/i.test(sent)&&!/^aumenta os b[ôo]nus/i.test(sent)&&/(dano|cura|regenera|PV tempor)/i.test(sent)){
  const re=/\b(?:em|e)\s+\+?(\d+d\d+(?:\+\d+)?|\d+)\b(?:\s+de\s+(\p{L}+))?/giu;let r;
  while((r=re.exec(sent))){if(r[0].startsWith('e ')&&!/^e\s+\+/.test(r[0]))continue;           // "e 2 criaturas" não conta
   let tipo=r[2]?norm(r[2]):'';if(!tipo){const pre=[...sent.slice(0,r.index).matchAll(/(?:dano|cura) de (\p{L}+)/giu)].pop();if(pre)tipo=norm(pre[1])}
   dano.push({expr:r[1],tipo})}}
 return {cost,txt:body,dano}}

/* Correções de dano por magia (vale também para cópias antigas na ficha; dano editado à mão é respeitado).
   [danos cadastrados reconhecidos, dano certo, {aprimoramento (índice 0) que TROCA o dano}] */
const DM_FIX={'cólera de azgher':[['10d6 fogo|10d8 fogo|1d4','10d6 fogo'],['10d6 fogo']],
 'Desintegrar':[['10d12 essencia|2d12 essencia','10d12 essencia'],['10d12 essencia']],
 'Muralha de Ossos':[['','4d8 corte'],['4d8 corte']],
 'Toque da Morte':[['10d8 trevas'],['10d8+10 trevas']],
 'Barragem elemental de Vectorius':[['6d6 acido|6d6 eletricidade|6d6 fogo|6d6 frio'],['6d6 acido','6d6 eletricidade','6d6 fogo','6d6 frio'],{1:['6d6 essencia','6d6 essencia','6d6 essencia','6d6 essencia']}],
 'Sonho':[['0 trevas',''],[],{0:['1d10 trevas']}],
 'Talho Invisível de Edauros':[['10d8 corte'],['10d8 corte'],{1:['6d8 corte']}],
 'Erupção Glacial':[['4d6 corte|4d6 frio'],['4d6 corte','4d6 frio'],{1:['3d6 impacto','3d6 frio']}]};
function dmDe(p,ap){const r=p&&DM_FIX[p.n],dm=(p&&p.dm)||[];if(!r||!r[0].includes(dm.join('|')))return dm;
 for(const i in r[2]||{})if(+((ap||{})[i])>0)return r[2][i];return r[1]}
/* opções separadas (não se somam) */
/* r: rótulo de cada linha · vai: em quais linhas entram os dados extras · tot: texto no lugar do total */
const DM_ALT={'Relâmpago Flamejante de Reynard':{r:['bola de fogo','relâmpago','rajada mista'],vai:e=>e.dice.some(d=>d.f==12)?[2]:[0,1],tot:'escolha a opção'},
 'Barragem elemental de Vectorius':{r:['esfera de ácido','esfera elétrica','esfera de fogo','esfera de frio'],vai:()=>[0,1,2,3],tot:'por esfera'},
 'Fúria do Panteão':{r:['nevasca','raios','siroco (corte)','siroco (fogo)','trovões'],vai:()=>[],tot:'escolha a opção'},
 'Palavra Primordial':{r:['matar, se passar no teste'],vai:()=>[0],tot:'só ao matar'}};
const opTxt=x=>x.map(o=>`${o.l.alt}: ${o.r.det}${o.l.tipo?' '+tdLabel(o.l.tipo):''} = ${o.r.tot}`).join(' · ');
const magCat=n=>CAT().mag.find(x=>x.n===n)||null;
const magSel=f=>{const s=f.calc.m.src;if(!s)return null;return String(s).startsWith('c:')?magCat(String(s).slice(2)):f.mag.find(x=>x.id==s)||null};
function magModel(f,D){const M=f.calc.m,p=magSel(f),ci=clamp(Math.round(num(M.ci))||1,1,5);
 const b0=M.base!==''&&M.base!=null&&isFinite(parseFloat(M.base));
 const base=b0?num(M.base):(p&&p.ci==ci&&p.c?p.c:CIRC_CUSTO[ci]);
 const rows=[{l:`${ci}º círculo (custo base)`,v:base}],dx=[];
 (p?p.ap||[]:[]).forEach((a,i)=>{const n=Math.max(0,Math.round(num(M.ap[i])));if(!n)return;const pa=apParse(a);
  rows.push({l:`Aprimoramento ${i+1}${n>1?' ×'+n:''}`,v:pa.cost*n,t:pa.txt.slice(0,70)});pa.dano.forEach(x=>dx.push({...x,n}))});
 const mods=(M.mods||[]).filter(m=>m.on);
 const macs=[];
 mods.forEach(m=>{if(cEhMac(m)){const r=cMacRes(f,m);if(!r)return;macs.push(r.m);const v=num(r.m.cpm);rows.push({l:'🎲 '+r.m.n,v,red:v<0});if(r.b)dx.push({expr:r.b,tipo:'',n:1});return}
  rows.push({l:m.n||'Modificador',v:num(m.v),red:num(m.v)<0});if(m.dice)dx.push({expr:m.dice,tipo:'',n:1})});
 const sb=selBonus(f,p);if(sb){const ex=rows.slice(1).filter(r=>r.v>0).reduce((a,r)=>a+r.v,0);if(ex)rows.push({l:'📖 '+sb.n,v:-Math.min(sb.v,ex),red:true})}
 if(p)selDaMagia(f,p).forEach(({n,s})=>{if(s.red)rows.push({l:'📖 '+n,v:-s.red,red:true})});
 const selCd=p?selDaMagia(f,p).reduce((a,x)=>a+num(x.s.cd),0):0;
 const bruto=rows.filter(r=>r.v>0).reduce((a,r)=>a+r.v,0),red=rows.filter(r=>r.v<0).reduce((a,r)=>a+r.v,0);
 const sub=bruto+red;let fin=Math.max(1,sub);const halfBefore=fin;if(M.half)fin=Math.max(1,Math.floor(fin/2));
 const limEf=num((D.E||{}).limpm),tl=typeof teuLim=='function'?teuLim(f,D,p):null,nvl=tl?tl.nv:D.nivel,lim=(nvl+num(M.limExtra)+limEf+mods.reduce((a,m)=>a+num(m.lim),0))*(M.ritual?2:1),cd=D.cd+selCd+mods.reduce((a,m)=>a+num(m.cd),0);
 const sust=p&&p.du=='sust';
 // linhas de dano
 const src=p?dmDe(p,M.ap):(M.dano?[M.dano]:[]);
 const L=src.map(s=>{const t=String(s).trim().split(/\s+/);let tipo='';if(t.length>1&&/^[a-zçãéíóúâêôõà]+$/i.test(t[t.length-1]))tipo=norm(t.pop());
  const e=dparse(t.join(''),D);return {raw:s,tipo,dice:e.dice.map(d=>({...d,m:false})),flat:e.flat,base:dtxt(e.dice,e.flat)}}).filter(l=>(l.dice.length||l.flat)&&!/^1d20$/i.test(l.raw.trim()));
 if(!L.length&&(dx.length||num(M.flat)||M.extra))L.push({raw:'',tipo:'',dice:[],flat:0,base:'—'});
 const alt=p&&DM_ALT[p.n];if(alt&&L.length==alt.r.length)L.forEach((l,i)=>{l.alt=alt.r[i];l.altTot=alt.tot});
 dx.forEach(x=>{const e=dparse(x.expr,D);
  const alvos=L[0]&&L[0].alt?alt.vai(e).map(i=>L[i]):[L.find(l=>l.tipo&&l.tipo==x.tipo)||L[0]];
  alvos.forEach(l=>{if(!l)return;e.dice.forEach(d=>l.dice.push({...d,n:d.n*x.n}));l.flat+=e.flat*x.n})});
 if(L[0]){L[0].flat+=num(M.flat);if(M.extra){const e=dparse(M.extra,D);e.dice.forEach(d=>L[0].dice.push(d));L[0].flat+=e.flat}}
 const maxi=mods.some(m=>m.key=='max');
 if(p&&p.n=='Mata-Dragão')L.forEach(l=>l.dice.forEach(d=>d.ex=1));   /* cada 12 rolado soma +1d12 */
 L.forEach(l=>{l.txt=dtxt(l.dice,l.flat);l.st=dstat(l.dice,l.flat);l.cura=ehCura(l.tipo)});
 return {macs,M,p,ci,base,rows,bruto,red,sub,fin,halfBefore,lim,cd,exced:bruto>lim,maxi,sust,L,nome:p?p.n:(M.nome||'Magia manual'),
  tl,nvl,circ:tl?tl.circ:circMax(D.nivel),meta:ci>(tl?tl.circ:circMax(D.nivel)),metade:p?/metade/i.test(p.rs||''):false,rs:p?p.rs:''}}

function magRolar(f,D,mm){const x=mm.L.map(l=>({l,r:rdice(l.dice,l.flat,1,mm.maxi)}));
 if(!x.length)return logRoll('Magia: '+mm.nome,`CD ${mm.cd}`,'sem rolagem de dano','CD '+mm.cd);
 const dano=x.filter(o=>!o.l.cura),cura=x.filter(o=>o.l.cura),tD=dano.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
 if(x[0].l.alt)return logRoll('Magia: '+mm.nome,`${mm.fin} PM · CD ${mm.cd}`,opTxt(x),x[0].l.altTot);
 const det=x.map(o=>`${o.r.det}${o.l.tipo?' '+tdLabel(o.l.tipo):''}`).join(' + ')+(mm.maxi?' (maximizado)':'');
 const tot=dano.length?tD:cura.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
 logRoll('Magia: '+mm.nome,`${mm.fin} PM · CD ${mm.cd}`,det+(mm.metade&&dano.length?` · passou no teste: ${Math.floor(tD/2)}`:''),tot+(dano.length||!cura.length?'':' '+tdLabel(cura[0].l.tipo)))}

function magPMHTML(f,D){const mm=magModel(f,D),pm=f.pm.v,pt=Math.max(0,num(f.pm.t)),max=derive(f).pmMax,C=f.calc;
 const falta=mm.fin>recDisp(f.pm),gasto=C.log.reduce((a,l)=>a+l.pm,0);
 return `${typeof teuComoHTML=='function'?teuComoHTML(f):''}<div class="pmh"><div class="pmn"><b>${pm}</b><span>/ ${max} PM${pt?` · +${pt} temp.`:''}</span></div><div class="bar2 pmb"><i style="width:${clamp(max>0?pm*100/max:0,0,100)}%"></i></div><small class="mut2">${falta?'⚠️ PM insuficientes para este custo':`depois de lançar: <b>${pm-Math.max(0,mm.fin-pt)}</b> PM${pt?` (temporários primeiro: ${Math.max(0,pt-mm.fin)} temp. restantes)`:''}`}</small></div>
 <table class="ct cost"><tbody>${mm.rows.map(r=>`<tr class="${r.v<0?'neg':''}"><th>${esc(r.l)}${r.t?`<small>${esc(r.t)}…</small>`:''}</th><td>${r.v>0&&r!==mm.rows[0]?'+':''}${r.v<0?'−'+Math.abs(r.v):r.v}</td></tr>`).join('')}
 ${mm.M.half?`<tr class="neg"><th>Custo pela metade<small>após aprimoramentos e reduções (arredonda para baixo)</small></th><td>${mm.halfBefore} → ${mm.fin}</td></tr>`:''}
 <tr class="tt"><th>Custo final</th><td><b>${mm.fin} PM</b></td></tr></tbody></table>
 <div class="lim${mm.exced?' bad':''}">Limite de PM por magia: <b>${mm.lim}</b> (${mm.tl?esc(mm.tl.txt):'nível '+D.nivel}${mm.lim!=(mm.nvl+num(mm.M.limExtra)+num((D.E||{}).limpm))*(mm.M.ritual?2:1)?' + itens/testes':''}${num((D.E||{}).limpm)?` ${num(D.E.limpm)>0?'+':'−'} ${Math.abs(num(D.E.limpm))} de efeitos`:''}${num(mm.M.limExtra)?` ${num(mm.M.limExtra)>0?'+':'−'} ${Math.abs(num(mm.M.limExtra))}`:''}${mm.M.ritual?' ×2 ritual':''}) — custo bruto (base + aprimoramentos + aumentos): <b>${mm.bruto}</b>${mm.exced?' ⚠️ acima do limite':' ✓'}</div>
 ${mm.meta?`<div class="lim bad">⚠️ Magia de ${mm.ci}º círculo — ${mm.tl?esc(mm.tl.txt):'no nível '+D.nivel} o maior círculo é ${mm.circ}º.</div>`:''}
 ${mm.sust?`<div class="lim">Sustentada: ${Math.max(0,Math.round(num(mm.M.rodadas)))} rodada(s) × 1 PM = <b>${Math.max(0,Math.round(num(mm.M.rodadas)))} PM</b> de manutenção · total <b>${mm.fin+Math.max(0,Math.round(num(mm.M.rodadas)))} PM</b> <button class="mini" data-ca="manter">Pagar 1 rodada (−1 PM)</button></div>`:''}
 <div class="acoes"><button class="pri" data-ca="lancar" ${falta?'disabled':''}>✨ Lançar (−${mm.fin} PM)</button><button data-ca="lancar" data-id="dano" ${falta?'disabled':''}>Lançar e rolar</button></div>
 <div class="row" style="margin-top:10px"><input type="number" min="0" id="cm-man" placeholder="PM" style="width:80px" aria-label="PM"><button data-ca="pmgas">− Gastar</button><button data-ca="pmrec">＋ Recuperar</button><span class="grow"></span><small class="mut2">gasto na cena: <b>${gasto}</b> PM</small></div>
 ${C.log.length?`<div class="plog">${C.log.slice(0,6).map(l=>`<div><span>${new Date(l.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span><b>${esc(l.n)}</b><em>−${l.pm} PM</em></div>`).join('')}<div class="row" style="margin-top:6px"><button class="mini" data-ca="pmundo">↶ Desfazer último</button><button class="mini" data-ca="pmzero">Zerar registro</button></div></div>`:''}`}

function magDmgHTML(f,D){const mm=magModel(f,D);
 if(!mm.L.length)return `<p class="dica">${mm.p?'Esta magia não tem dano/cura numérico.':'Informe o dano da magia (ex.: 6d6 fogo) para calcular.'} CD para resistir: <b>${mm.cd}</b>.</p>`;
 const rows=mm.L.map(l=>{const s=l.st,v=mm.maxi?{mn:s.mx,av:s.mx,mx:s.mx}:s;return `<tr><th>${esc(l.txt)} <small>${esc(tdLabel(l.tipo)||(l.cura?'':'dano'))}${l.base!=l.txt?` · base ${esc(l.base)}`:''}</small></th><td>${v.mn}</td><td><b>${fmt(v.av)}</b></td><td>${v.mx}</td></tr>`}).join('');
 const dm=mm.L.filter(l=>!l.cura),tot=dm.reduce((a,l)=>{const s=l.st;return {mn:a.mn+(mm.maxi?s.mx:s.mn),av:a.av+(mm.maxi?s.mx:s.av),mx:a.mx+s.mx}},{mn:0,av:0,mx:0});
 return `<table class="ct"><thead><tr><th>Efeito</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody>${rows}${dm.length>1&&!dm[0].alt?`<tr class="tt"><th>Dano total</th><td>${tot.mn}</td><td><b>${fmt(tot.av)}</b></td><td>${tot.mx}</td></tr>`:''}</tbody></table>
 ${mm.maxi?'<p class="dica">Maximizar ativo: os dados saem no valor máximo.</p>':''}
 <div class="esp"><span>CD para resistir</span><b>${mm.cd}</b><small>${mm.rs?esc(mm.rs):'sem teste de resistência'}${mm.metade&&dm.length?` · se passar: média ≈ ${fmt(Math.floor(tot.av/2))}`:''}</small></div>`}

function magUI(f,D){const M=f.calc.m,p=magSel(f),mm=magModel(f,D);
 const grp=(lista,pref,sel)=>[1,2,3,4,5].map(c=>{const g=lista.filter(x=>x.ci==c).sort((a,b)=>a.n.localeCompare(b.n,'pt',AZO));return g.length?`<optgroup label="${pref}${c}º círculo">${g.map(x=>{const v=pref?'c:'+x.n:x.id;return `<option value="${esc(v)}"${v==M.src?' selected':''}>${esc(x.n)}</option>`}).join('')}</optgroup>`:''}).join('');
 const q=norm(UI.mq2||''),cat=CAT().mag.filter(x=>!q||norm(x.n).includes(q)),cur_=String(M.src).startsWith('c:')?magCat(M.src.slice(2)):null;
 const gr=grp(f.mag,'')+`<optgroup label="— Catálogo (testar) —"></optgroup>`+grp(cat.concat(cur_&&!cat.includes(cur_)?[cur_]:[]),'Catálogo · ');
 const aps=p&&p.ap&&p.ap.length?p.ap.map((a,i)=>{const pa=apParse(a),n=Math.max(0,Math.round(num(M.ap[i])));
  return `<div class="apr${n?' on':''}"><span class="stp"><button class="mini" data-ca="apdn" data-id="${i}" aria-label="Menos">−</button><b>${n}</b><button class="mini" data-ca="apup" data-id="${i}" aria-label="Mais">+</button></span>
  <details><summary><b class="pc">${pa.cost>=0?'+':'−'}${Math.abs(pa.cost)} PM</b> ${esc(pa.txt.slice(0,96))}${pa.txt.length>96?'…':''}${pa.dano.length?`<i class="ptag" title="Detectado automaticamente — confira o texto">+${pa.dano.map(d=>d.expr+(d.tipo?' '+tdLabel(d.tipo):'')).join(' / ')}</i>`:''}</summary><p>${esc(pa.txt)}</p></details></div>`}).join('')
  :(p?'<p class="dica">Esta magia não tem aprimoramentos cadastrados.</p>':'');
 const mods=M.mods.map((m,i)=>cEhMac(m)?cMacRow(f,'m',m,i):`<div class="wm mm"><input type="checkbox" data-c="m.mods.${i}.on" ${m.on?'checked':''} aria-label="Ativo"><input type="text" data-c="m.mods.${i}.n" value="${esc(m.n)}" placeholder="Nome" aria-label="Nome"><label>PM${cn(`m.mods.${i}.v`,m.v||0)}</label><label>Dano extra<input type="text" data-c="m.mods.${i}.dice" value="${esc(m.dice||'')}" placeholder="2d6"></label><label>CD${cn(`m.mods.${i}.cd`,m.cd||0)}</label><label>Limite${cn(`m.mods.${i}.lim`,m.lim||0)}</label><button class="mini" data-ca="mdel" data-id="${i}" aria-label="Remover">✕</button></div>${m.nota?`<details class="mnota"><summary>texto do poder</summary><small class="dica">${esc(m.nota)}</small></details>`:''}`).join('');
 return `${simHTML(f)}<div class="main2"><div class="col">
 <div class="card"><h3>✨ Magia</h3><input type="search" id="cmq" placeholder="Filtrar o catálogo por nome…" value="${esc(UI.mq2||'')}" aria-label="Filtrar catálogo" style="width:100%;margin-bottom:6px">${cfld('Magia (da ficha ou do catálogo)',`<select data-c="m.src" data-cs="1"><option value="">— Magia manual —</option>${gr}</select>`)}
 <div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${cfld('Círculo',csel('m.ci',[1,2,3,4,5].map(c=>[c,`${c}º — ${CIRC_CUSTO[c]} PM`]),mm.ci,'data-cs="1"'),'O custo base depende do círculo: 1º=1, 2º=3, 3º=6, 4º=10, 5º=15 PM')}${cfld('Custo base (PM)',cn('m.base',M.base,`data-blank="1" min="0" placeholder="auto: ${mm.base}"`),'Deixe vazio para usar o custo do círculo')}
 ${p?(mm.sust?cfld('Rodadas sustentadas',cn('m.rodadas',M.rodadas,'min="0"'),'Manutenção: 1 PM por rodada'):''):cfld('Nome',ctx('m.nome',M.nome))+cfld('Dano (ex.: 6d6 fogo)',ctx('m.dano',M.dano))}</div>
 ${p&&String(M.src).startsWith('c:')?`<div class="row" style="margin-top:6px"><button class="mini" data-ca="mlearn">＋ Aprender na ficha</button><small class="mut2">magia do catálogo, ainda fora da ficha</small></div>`:''}${p?`<p class="dica">${esc(MTIPO[p.t]||'')} · ${ESC[p.es]?esc(ESC[p.es])+' · ':''}${esc(EXEC[p.e]||'')} · CD ${mm.cd}${p.rs?' · '+esc(p.rs):''}</p>`:``}</div>
 ${p?`<div class="card"><h3>Aprimoramentos <span class="acc mut2">use +/− (vale repetir quando a regra permitir)</span></h3>${aps}</div>`:''}
 <div class="card"><h3>Modificadores de custo e dano <span class="acc">${cMacSel(f,'m')} <button class="mini" data-ca="mfx" title="Escrever uma macro (fórmula) direto aqui">✍️ Escrever</button>${M.mods.length?' <button class="mini" data-ca="mclr" title="Remover todos os modificadores">🗑 Limpar todos</button>':''} <select data-cadd="m" aria-label="Adicionar modificador"><option value="">＋ Adicionar…</option>${(()=>{let i=0;return MPRE.map(g=>`<optgroup label="${g[0]}">${g[1].map(x=>`<option value="${i++}">${x[0]}</option>`).join('')}</optgroup>`).join('')})()}</select></span></h3>
 ${mods||''}
 <div class="cfg" style="margin-top:10px"><label><input type="checkbox" data-c="m.half" ${M.half?'checked':''}>Custo pela metade (Alta Arcana / Artista Completo)</label><label><input type="checkbox" data-c="m.ritual" data-cs="1" ${M.ritual?'checked':''}>Celebrar Ritual (dobra o limite de PM)</label></div>
 <div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${cfld('Bônus no limite de PM',cn('m.limExtra',M.limExtra),'Ex.: Magia Ilimitada soma o atributo-chave')}${cfld('Dano fixo extra',cn('m.flat',M.flat),'Somado ao dano da magia')}${cfld('Dados extras (ex.: 1d6)',ctx('m.extra',M.extra))}</div>
 <input type="text" list="cw-pods" data-cpod="m" placeholder="＋ Poder do catálogo (anota o texto; preencha PM/dano/CD)…" aria-label="Poder do catálogo" style="width:100%;margin-top:8px">${podDL()}
 </div>
 </div><div class="col">
 <div class="card"><h3>🔷 Gasto de PM — ${esc(mm.nome)}</h3><div id="cm-pm">${magPMHTML(f,D)}</div></div>
 <div class="card"><h3>💥 Dano / efeito</h3><div id="cm-dmg">${magDmgHTML(f,D)}</div></div>
 ${rollsCard()}</div></div>`}

/* =====================================================================
   ABA + INTERAÇÃO
   ===================================================================== */
function calcHTML(f,D0){const C=f.calc,D=calcD(f);
 return `<div class="ctabs">${[['arma','⚔️ Dano de arma'],['mag','✨ Magia, dano e gasto de PM'],['mx','🎲 Macros e dados']].map(([k,l])=>`<button data-ca="ct" data-id="${k}" aria-pressed="${C.ct==k}">${l}</button>`).join('')}</div>`+(C.ct=='mx'?mxUI(f):C.ct=='mag'?magUI(f,D):armaUI(f,D))}

function calcOut(){const f=cur();if(!f||UI.tab!='calc')return;const D=calcD(f),set=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
 document.querySelectorAll('[data-fxprev]').forEach(e=>{const [k,i]=e.dataset.fxprev.split(':'),m=(k=='w'?f.calc.w:f.calc.m).mods[+i];if(m)e.innerHTML=fxPrev(f,m)});
 if(f.calc.ct=='mx')set('cx-prev',mxPrevHTML(f));else if(f.calc.ct=='arma')set('cw-out',armaOutHTML(f,D));else{set('cm-pm',magPMHTML(f,D));set('cm-dmg',magDmgHTML(f,D))}}

function cValor(el){if(el.type=='checkbox')return el.checked;if(el.type=='number'){if(el.value===''&&el.dataset.blank)return '';return num(el.value)}return el.dataset.num?num(el.value):el.value}
function cAplicar(el,estrutural){const f=cur();if(!f)return;const p=el.dataset.c,v=cValor(el);setp(f,'calc.'+p,v);
 if(p=='m.src'){const M=f.calc.m,s=magSel(f);M.ap={};M.base='';if(s)M.ci=s.ci;M.rodadas=1}
 if(p=='w.src'){const W=f.calc.w;W.ini='';W.mel=[];W.enc=[]}
 save();if(estrutural||el.dataset.cs)renderFichas();else calcOut()}
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||el.dataset.c===undefined||el.tagName=='SELECT'||el.type=='checkbox')return;cAplicar(el,false)});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.c!==undefined){if(el.tagName=='SELECT'||el.type=='checkbox')cAplicar(el,false);return}   // texto/número já foram aplicados no evento input (reaplicar ao sair do campo recriaria o botão clicado)
 if(el.dataset.cadd){const f=cur(),i=el.value;el.value='';if(!f||i==='')return;const D=derive(f);
  if(el.dataset.cadd=='wmac'||el.dataset.cadd=='mmac'){const r=cMacBusca(f,i);if(!r)return toast('Macro não encontrada');
   if(el.dataset.cadd=='wmac')f.calc.w.mods.push({n:r.m.n,mac:i,on:true,atk:0,dmg:0,dice:'',mult:false,crit:0,critm:0,passo:0});else f.calc.m.mods.push({n:r.m.n,mac:i,on:true,v:0,dice:'',cd:0,lim:0});
   save();renderFichas();return}
  if(el.dataset.cadd=='w'){const pr={...WPRE[+i][1]};if(pr.atk==='car')pr.atk=D.atr.car;f.calc.w.mods.push({n:'',on:true,atk:0,dmg:0,dice:'',mult:false,...pr})}
  else f.calc.m.mods.push({n:'',on:true,v:0,dice:'',...MPRE_F[+i][1]});
  save();renderFichas()}});
function logPM(f,n,pm,pt){f.calc.log.unshift({t:Date.now(),n,pm,pt:pt||0});f.calc.log.length=Math.min(f.calc.log.length,30)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-ca],[data-a=calcarma],[data-a=calcmag]');if(!el||!el.closest('#v-fichas'))return;
 const f=cur();if(!f)return;const D=calcD(f),C=f.calc,a=el.dataset.ca||el.dataset.a,id=el.dataset.id;
 switch(a){
 case 'calcarma':UI.tab='calc';C.ct='arma';C.w.src=id;C.w.ini='';C.w.mel=[];C.w.enc=[];save();renderFichas();break;
 case 'calcmag':{const p=f.mag.find(x=>x.id==id);if(!p)break;UI.tab='calc';C.ct='mag';C.m.src=id;C.m.ci=p.ci;C.m.ap={};C.m.base='';C.m.rodadas=1;save();renderFichas();break}
 case 'ct':C.ct=id;save();renderFichas();break;
 case 'simzero':C.sim={on:false,niv:'',atr:{for:0,des:0,con:0,int:0,sab:0,car:0}};save();renderFichas();break
 case 'wreset':C.w.ini='';C.w.mel=[];C.w.enc=[];save();renderFichas();toast('Testes desfeitos');break
 case 'wadd':{const it=cwItem(f);if(!it)break;it.id=uid();it.eq=false;f.inv.push(it);C.w.src=it.id;C.w.ini=it.id;save();renderFichas();toast(it.n+' adicionada ao inventário');break}
 case 'wapply':{let item=f.inv.find(i=>i.id==C.w.src);if(!item)break;const mel=cwCopia(C.w.mel||[]),enc=(C.w.enc||[]).slice();
  if(item.q>1&&(mel.length||enc.length)&&!(item.mel||[]).length&&!(item.enc||[]).length){const novo=cwCopia(item);novo.id=uid();novo.q=1;novo.eq=false;item.q-=1;f.inv.push(novo);item=novo}
  melAplicar(item,mel);encAplicar(item,enc);C.w.src=item.id;C.w.ini=item.id;C.w.mel=mel;C.w.enc=enc;save();renderFichas();toast('Aplicado em '+item.n);break}
 case 'mlearn':{const p=magSel(f);if(!p)break;let n=f.mag.find(x=>x.n==p.n);if(!n){n={...cwCopia(p),id:uid()};f.mag.push(n)}C.m.src=n.id;save();renderFichas();toast(p.n+' adicionada às magias');break}
 case 'wfx':C.w.mods.push({n:'',fx:'',on:true,atk:0,dmg:0,dice:'',mult:false,crit:0,critm:0,passo:0});save();renderFichas();break;
 case 'mfx':C.m.mods.push({n:'',fx:'',on:true,v:0,dice:'',cd:0,lim:0});save();renderFichas();break;
 case 'wclr':case 'mclr':{const k=a=='wclr'?C.w:C.m,bak=k.mods.slice();if(!bak.length)break;k.mods=[];save();renderFichas();toast('Modificadores removidos',()=>{k.mods=bak;save();renderFichas()});break}
 case 'mfxsave':{const [kk,ii]=String(id).split(':'),m=(kk=='w'?C.w:C.m).mods[+ii];if(!m||!String(m.fx||'').trim())return toast('Escreva a fórmula primeiro');mcModal(f,mcNovo({n:m.n||'',x:m.fx}),true);break}
 case 'wdel':C.w.mods.splice(+id,1);save();renderFichas();break;
 case 'mdel':C.m.mods.splice(+id,1);save();renderFichas();break;
 case 'wroll':armaRolar(f,D,id);break;
 case 'apup':case 'apdn':{const k=+id;C.m.ap[k]=Math.max(0,Math.round(num(C.m.ap[k]))+(a=='apup'?1:-1));save();renderFichas();break}
 case 'lancar':{const mm=magModel(f,D),r=gastarPM(f,mm.fin);if(!r)break;logPM(f,mm.nome,mm.fin,r.t);
  for(const mc of mm.macs||[])if(num(mc.cpv)>0||(mc.gc&&mc.gc.length))gastarCusto(f,{pm:0,pv:mc.cpv,gc:mc.gc});   // o PM da macro já entrou na conta da magia
  if(id=='dano')magRolar(f,D,mm);else toast(`${mm.nome}: −${mm.fin} PM`);save();renderFichas();break}
 case 'manter':{const r=gastarPM(f,1);if(r){logPM(f,magModel(f,D).nome+' (manter)',1,r.t);toast('−1 PM (manutenção)');save();renderFichas()}break}
 case 'pmgas':{const v=Math.max(0,Math.round(num($v('cm-man'))));if(!v)break;const r=gastarPM(f,v);if(r){logPM(f,'Gasto manual',v,r.t);save();renderFichas()}break}
 case 'pmrec':{const v=Math.max(0,Math.round(num($v('cm-man'))));if(!v)break;f.pm.v=Math.min(f.pm.v+v,D.pmMax);save();renderFichas();toast('+'+v+' PM');break}
 case 'pmundo':{const l=C.log.shift();if(l){f.pm.t=num(f.pm.t)+(l.pt||0);f.pm.v=Math.min(num(f.pm.v)+l.pm-(l.pt||0),D.pmMax);save();renderFichas();toast(`Desfeito: +${l.pm} PM`)}break}
 case 'pmzero':C.log=[];save();renderFichas();break;
 }});

/* ---------- eventos: melhorias/encantos de teste, poderes do catálogo, filtro de magias, abas recolhíveis ---------- */
function cwCascata(W){let mudou=true;while(mudou){mudou=false;
 W.mel=W.mel.filter(x=>{const pr=MEL_REQ[x.n],ok=(!pr||pr.every(p=>W.mel.some(y=>y.n==p)))&&!(x.n=='Harmonizada (arma)'&&W.mel.length<2);if(!ok)mudou=true;return ok});
 W.enc=W.enc.filter(n=>{const m=ITEMS.find(x=>x.n==n&&/^Encantos/.test(x.c)),rq=m?encReq(m):[],ok=rq.every(r=>W.enc.some(x=>encStem(x)==r));if(!ok)mudou=true;return ok})}}
document.addEventListener('toggle',e=>{const d=e.target.dataset;if(!d||!d.cwd)return;(UI.cwd=UI.cwd||{})[d.cwd]=e.target.open},true);
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d||!el.closest('#v-fichas'))return;const f=cur();if(!f)return;
 if(d.cw){const W=f.calc.w,it=cwItem(f);if(!it)return;
  if(d.cw=='melchk'){if(el.checked){const x={n:d.n};W.mel.push(x);if(d.n=='Material Especial'){const m=melMateriais(it);x.mats=m.length==1?[m[0].n]:[]}}else W.mel=W.mel.filter(x=>x.n!=d.n)}
  else if(d.cw=='encchk'){if(el.checked)W.enc.push(d.n);else W.enc=W.enc.filter(x=>x!=d.n)}
  else if(d.cw=='melsk'){const x=W.mel.find(y=>y.n=='Aprimorado');if(x)x.sk=el.value}
  else if(d.cw=='melmatchk'){const x=W.mel.find(y=>y.n=='Material Especial');if(x){const l=melMats(x).filter(n=>n!=d.v);if(el.checked)l.push(d.v);x.mats=l;delete x.mat}}
  cwCascata(W);save();mantemScroll(()=>renderFichas());return}
 if(d.cpod){const v=el.value.trim();el.value='';if(!v)return;const p=CAT().pod.find(x=>x.n===v);if(!p)return toast('Poder não encontrado no catálogo');
  const nota=String(p.d||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,600);
  if(d.cpod=='w')f.calc.w.mods.push({n:p.n,on:true,atk:0,dmg:0,dice:'',mult:false,crit:0,critm:0,passo:0,nota});else f.calc.m.mods.push({n:p.n,on:true,v:p.c&&p.t!='classe'?0:0,dice:'',cd:0,lim:0,nota});
  save();renderFichas();toast('Adicionado: '+p.n+' — preencha os valores')}});
document.addEventListener('input',e=>{const el=e.target;if(el.id!='cmq')return;UI.mq2=el.value;clearTimeout(cmqT);cmqT=setTimeout(()=>{const p=el.selectionStart;renderFichas();const n=$('cmq');if(n){n.focus();n.setSelectionRange(p,p)}},250)});
let cmqT;

/* =====================================================================
   🎲 MACROS E DADOS (aba da calculadora) — digite uma rolagem e role na hora, sem salvar.
   · Usa o mesmo motor das macros da ficha (mcRodar → mcRolar), então vale tudo de lá:
     @variáveis, “Rótulo:”, ; para várias rolagens, vantagem/desvantagem, crítico automático (ca/cm).
   · Vários dados e escolher: kh (maiores) · kl (menores) · dl (descarta menores) · dh (descarta maiores).
   · Também: 3d6! (explode) · 4d6r1 (rerrola 1) · 10d10>=8 (sucessos) · d% · floor()/min()/max().
   · A fórmula digitada fica em f.calc.mx (sobrevive a recarregar); “Salvar como macro” leva para a aba Macros.
   · Não gasta custo nenhum: é um teste rápido. Macros salvas (com custo) rolam normalmente pela lista ao lado.
   ===================================================================== */
const MX_EST=()=>({x:'4d6dl1',modo:'auto',ca:20,cm:2,h:[]});
const mxEst=f=>{const C=f.calc;if(!C.mx)C.mx=MX_EST();if(!Array.isArray(C.mx.h))C.mx.h=[];return C.mx};
const MX_ATALHOS=[['Melhor de 2d20','2d20kh1'],['Pior de 2d20','2d20kl1'],['Melhor de 3d20','3d20kh1'],['4d6 sem o menor','4d6dl1'],['4d6 sem o maior','4d6dh1'],['Explode 3d6','3d6!'],['Rerrola 1s (4d6)','4d6r1'],['10d10, sucesso ≥ 8','10d10>=8']];
let mxSel=null;   // posição do cursor na fórmula (o clique num botão tira o foco do campo)

function mxAmostra(expr,modo,ca,N){let mn=Infinity,mx=-Infinity,sum=0,erro=false;mcRolar.quiet=true;
 try{for(let i=0;i<N;i++){const r=mcRolar(expr,modo,ca,1);if(r.det==='erro'){erro=true;break}sum+=r.tot;if(r.tot<mn)mn=r.tot;if(r.tot>mx)mx=r.tot}}finally{mcRolar.quiet=false}
 return erro?null:{mn,mx,av:sum/N}}
/* resolve @variáveis e mostra a fórmula + média/mín/máx estimados (simulação de 1.200 rolagens — sem crítico) */
function mxPrevHTML(f){const M=mxEst(f),V=mcVars(f,derive(f)),parts=mcParts(M.x,V),bad=[...new Set(parts.flatMap(p=>p.bad))];
 if(!parts.length)return '<small class="mut2">Escreva a fórmula, ex.: <code>4d6dl1</code> ou <code>Ataque: 3d20kh1+@luta ; Dano: 1d8+@for</code></small>';
 const modo=M.modo=='v'||M.modo=='d'?M.modo:'n',ca=clamp(Math.round(num(M.ca))||20,2,20);
 const rows=parts.map(p=>{const tem=/d(?:%|f|\d)/i.test(p.expr),st=tem?mxAmostra(p.expr,modo,ca,1200):0,fm=esc(p.expr||'—').replace(/-/g,'−');
  return `<div>${p.label?`<em>${esc(p.label)}</em> `:''}<code>${fm}</code>${p.mx>1?` <small>(crít. ×${p.mx})</small>`:''}${tem?(st?` <small class="mut2">→ média ≈ <b>${fmt(st.av)}</b> · de ${st.mn} a ${st.mx}</small>`:' <small class="mcbad">⚠️ não entendi essa rolagem</small>'):''}</div>`}).join('');
 return '<b>Resolvido:</b>'+rows+(bad.length?`<div class="mcbad">⚠️ variável desconhecida: @${esc(bad.join(', @'))}</div>`:'')}
const mxHistHTML=f=>{const h=mxEst(f).h;return h.length?'<small class="mut2">Recentes:</small> '+h.map((x,i)=>`<button class="mini mxch" data-ca="mxhist" data-id="${i}" title="${esc(x)}">${esc(x.length>34?x.slice(0,33)+'…':x)}</button>`).join(''):''};

function mxUI(f){const M=mxEst(f),D=derive(f),V=mcVars(f,D),sk=skillList(f),L=f.macros||[];mxSel=null;
 const grupos=[...new Set(L.map(m=>(m.g||'').trim()))].sort((a,b)=>!a?-1:!b?1:AZ(a,b));
 return `<div class="main2"><div class="col">
 <div class="card"><h3>🎲 Macro rápida</h3>
  <p class="dica">Digite uma rolagem e role na hora, sem salvar. <b>@</b> puxa valores da ficha (<code>@for</code>, <code>@luta</code>, <code>@nivel</code>…), <b>;</b> separa várias rolagens e <code>Rótulo:</code> dá nome a cada uma. Para <b>rolar vários dados e escolher</b>: <code>kh</code> fica com os maiores · <code>kl</code> com os menores · <code>dl</code> descarta os menores · <code>dh</code> descarta os maiores — ex.: <code>3d20kh1+@luta</code>, <code>4d6dl1</code>. Também vale <code>3d6!</code> (explode), <code>4d6r1</code> (rerrola 1), <code>10d10>=8</code> (conta sucessos), <code>d%</code> e <code>max()</code>/<code>floor()</code>.</p>
  <label class="fld">Fórmula <small class="mut2">(uma por linha ou separadas por ;)</small><textarea data-c="mx.x" id="cx-x" style="min-height:84px;font-family:var(--fm)" placeholder="Ataque: 3d20kh1+@luta&#10;Dano: 1d8+@for" spellcheck="false">${esc(M.x)}</textarea></label>
  <div class="mxrow">${csel('mx.modo',Object.entries(MCMODO),M.modo||'auto','aria-label="Vantagem / desvantagem" title="Vantagem / desvantagem do 1d20"')}
   <label class="mxn" title="Margem de ameaça (d20 ≥) para o crítico automático">Ameaça ${cn('mx.ca',M.ca||20,'min="2" max="20"')}</label>
   <label class="mxn" title="Multiplicador de crítico nos dados de dano">Crít. × ${cn('mx.cm',M.cm||2,'min="2" max="9"')}</label>
   <select id="cx-ins" aria-label="Inserir variável"><option value="">Inserir variável…</option>
    <optgroup label="Atributos">${ATR.map(a=>`<option value="@${a[0]}">${a[1]} (@${a[0]})</option>`).join('')}</optgroup>
    <optgroup label="Ficha">${[['nivel','Nível'],['meio','Meio nível'],['treino','Bônus de treino'],['cd','CD'],['def','Defesa'],['rd','RD'],['pv','PV atuais'],['pm','PM atuais']].map(([k,l])=>`<option value="@${k}">${l} (@${k})</option>`).join('')}</optgroup>
    <optgroup label="Perícias">${sk.map(s=>`<option value="@${s.k}">${esc(s.l)} (@${s.k})</option>`).join('')}</optgroup></select></div>
  <div class="mxrow mxkeep"><small class="mut2">🎯 Vários dados:</small>
   <input id="cx-n" type="number" min="2" max="50" value="2" aria-label="Quantos dados"> d <input id="cx-l" type="number" min="2" max="1000" value="20" aria-label="Lados">
   <select id="cx-t" aria-label="O que fazer"><option value="kh">ficar com os maiores</option><option value="kl">ficar com os menores</option><option value="dl">descartar os menores</option><option value="dh">descartar os maiores</option></select>
   <input id="cx-k" type="number" min="1" max="49" value="1" aria-label="Quantos" style="width:58px"><button class="mini" data-ca="mxkeep" title="Insere, por exemplo, 2d20kh1 (rola 2d20 e fica com o maior)">Inserir</button></div>
  <div class="mxrow mxat"><small class="mut2">Atalhos:</small>${MX_ATALHOS.map((a,i)=>`<button class="mini" data-ca="mxatalho" data-id="${i}" title="${esc(a[1])}">${a[0]}</button>`).join('')}</div>
  <div class="mcprev" id="cx-prev">${mxPrevHTML(f)}</div>
  <div class="acoes"><button class="pri" data-ca="mxroll">🎲 Rolar</button><button data-ca="mxsave" title="Guarda esta fórmula na aba Macros, com nome, grupo e custo">💾 Salvar como macro</button></div>
  <div class="mxrow mxh" id="cx-hist">${mxHistHTML(f)}</div></div></div>
 <div class="col"><div class="card"><h3>Macros salvas <span class="acc"><select id="mc-ex" aria-label="Adicionar exemplo"><option value="">＋ Exemplo…</option>${MC_EX.map((x,i)=>`<option value="${i}">${esc(x[0])}</option>`).join('')}</select> <button class="pri mini" data-a="mcnew">＋ Nova macro</button></span></h3>
  <div class="mxlist">${L.length?grupos.map(g=>`<div class="mcg"><div class="gh">${g?esc(g):'Sem grupo'}</div>${L.filter(m=>(m.g||'').trim()==g).map(m=>mcCard(m,V,f)).join('')}</div>`).join(''):'<p class="dica">Nenhuma macro salva.</p>'}</div></div>
  ${rollsCard()}</div></div>`}

function mxInserir(txt){const t=$('cx-x');if(!t)return;let a=t.value.length,b=a;
 if(mxSel&&mxSel[1]<=t.value.length){a=mxSel[0];b=mxSel[1]}
 else if(t.value.trim()&&!/[;\n]\s*$/.test(t.value)){txt=' ; '+txt}   // sem cursor conhecido: nova rolagem no fim
 t.setRangeText(txt,a,b,'end');mxSel=[t.selectionStart,t.selectionEnd];t.focus();t.dispatchEvent(new Event('input',{bubbles:true}))}
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.id=='cx-x')mxSel=[t.selectionStart,t.selectionEnd]});
document.addEventListener('click',e=>{const el=e.target.closest('[data-ca^=mx]');if(!el||!el.closest('#v-fichas'))return;const f=cur();if(!f)return;
 const M=mxEst(f),a=el.dataset.ca,id=el.dataset.id,ca=clamp(Math.round(num(M.ca))||20,2,20),cm=clamp(Math.round(num(M.cm))||2,2,9);
 switch(a){
 case 'mxroll':{const x=String(M.x||'').trim();if(!x)return toast('Escreva uma fórmula');
  const m=mcNovo({n:'Macro rápida',x,modo:M.modo||'auto',ca,cm});if(mcRodar(f,derive(f),m,true)===false)break;
  M.h=[x,...M.h.filter(y=>y!==x)].slice(0,8);save();const h=$('cx-hist');if(h)h.innerHTML=mxHistHTML(f);break}
 case 'mxsave':{if(!String(M.x||'').trim())return toast('Escreva uma fórmula primeiro');mcModal(f,mcNovo({x:M.x,modo:M.modo||'auto',ca,cm}),true);break}
 case 'mxkeep':{const n=clamp(Math.round(num($v('cx-n')))||2,2,50),l=clamp(Math.round(num($v('cx-l')))||20,2,1000),k=clamp(Math.round(num($v('cx-k')))||1,1,n-1),t=['kh','kl','dl','dh'].includes($v('cx-t'))?$v('cx-t'):'kh';mxInserir(`${n}d${l}${t}${k}`);break}
 case 'mxatalho':{const x=MX_ATALHOS[+id];if(x)mxInserir(x[1]);break}
 case 'mxhist':{const x=M.h[+id];if(x==null)break;const t=$('cx-x');if(t){t.value=x;t.dispatchEvent(new Event('input',{bubbles:true}))}break}
 }});
document.addEventListener('change',e=>{const el=e.target;if(el.id!='cx-ins'||!el.closest('#v-fichas'))return;const v=el.value;el.value='';if(v)mxInserir(v)});
