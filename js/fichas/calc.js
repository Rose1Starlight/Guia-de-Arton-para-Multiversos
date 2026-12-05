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
  .replace(/([+-]?)(\d*)d(\d+)|([+-]?\d+)/g,(m,s,n,fc,k)=>{if(fc)dice.push({n:+n||1,f:+fc,s:s=='-'?-1:1});else flat+=+k;return m});
 return {dice,flat}}
// dice: [{n,f,s,m}] — m=true → os dados são multiplicados num crítico (mult)
function dstat(dice,flat,mult=1){let mn=flat,mx=flat,av=flat;
 dice.forEach(d=>{const n=d.n*(d.m?mult:1),lo=n,hi=n*d.f,mid=n*(d.f+1)/2;if(d.s<0){mn-=hi;mx-=lo;av-=mid}else{mn+=lo;mx+=hi;av+=mid}});return {mn,mx,av}}
function dtxt(dice,flat,mult=1){const g={};dice.forEach(d=>{const k=(d.s<0?'-':'+')+d.f;g[k]=(g[k]||0)+d.n*(d.m?mult:1)});
 let t=Object.entries(g).map(([k,n])=>k[0]+n+'d'+k.slice(1)).join('');if(flat)t+=(flat>0?'+':'-')+Math.abs(flat);
 return (t.replace(/^\+/,'')||'0').replace(/-/g,'−')}
function rdice(dice0,flat,mult=1,maxi=false){let tot=flat;const det=[],g={};
 dice0.forEach(d=>{const k=d.s+'|'+d.f+'|'+(d.m?1:0);(g[k]=g[k]||{...d,n:0}).n+=d.n});const dice=Object.values(g);   // junta dados iguais (6d6 + 2d6 → 8d6)
 dice.forEach(d=>{const n=d.n*(d.m?mult:1),rs=Array.from({length:n},()=>maxi?d.f:1+Math.floor(Math.random()*d.f));tot+=d.s*rs.reduce((a,b)=>a+b,0);det.push((d.s<0?'−':'')+n+'d'+d.f+'['+rs.join(',')+']')});
 if(flat)det.push((flat>0?'+':'−')+Math.abs(flat));return {tot,det:det.join(' ')||'—'}}

/* ---------- campos ---------- */
const cn=(p,v,o='')=>`<input type="number" data-c="${p}" value="${v}" ${o}>`;
const ctx=(p,v,o='')=>`<input type="text" data-c="${p}" value="${esc(v)}" ${o}>`;
const cfld=(l,b,t='')=>`<label class="fld"${t?` title="${esc(t)}"`:''}>${l}${b}</label>`;
const csel=(p,list,sel,o='')=>`<select data-c="${p}" ${o}>${list.map(([v,l])=>`<option value="${v}"${String(v)==String(sel)?' selected':''}>${l}</option>`).join('')}</select>`;

/* =====================================================================
   ARMA
   ===================================================================== */
const WPRE=[['Ataque Poderoso (−2 ataque, +5 dano)',{n:'Ataque Poderoso',atk:-2,dmg:5}],['Flanqueando (+2 ataque)',{n:'Flanqueando',atk:2}],['Investida (+2 ataque)',{n:'Investida',atk:2}],['Fúria (+2 ataque e dano)',{n:'Fúria',atk:2,dmg:2}],['Ataque Furtivo (+1d6)',{n:'Ataque Furtivo',dice:'1d6'}],['Golpe Divino (+Car ataque, +1d8)',{n:'Golpe Divino',atk:'car',dice:'1d8'}],['Outro bônus…',{n:'Bônus'}]];

function armaModel(f,D){const W=f.calc.w,def0=(D.atq[1]||D.atq[0]).id;
 const sid=W.src&&(W.src=='custom'||D.atq.some(a=>a.id==W.src))?W.src:def0,src=sid=='custom'?null:D.atq.find(a=>a.id==sid);let b;
 if(src)b={n:src.n,dano:src.dano||'',flat:src.flat,fp:src.fp,atk:src.bAtq,sk:src.sk,critA:src.critA||20,critM:src.critM||2,tipo:src.tdano};
 else{const a=W.datr?D.atr[W.datr]:0,fp=[];if(a)fp.push([ATRN[W.datr][2],a]);if(num(W.bd))fp.push(['bônus',num(W.bd)]);
  b={n:'Arma personalizada',dano:W.dano,flat:a+num(W.bd),fp,atk:(D.sk[W.atq]?D.sk[W.atq].tot:0)+num(W.ba),sk:W.atq,critA:clamp(Math.round(num(W.critA))||20,2,20),critM:Math.max(2,Math.round(num(W.critM))||2),tipo:''}}
 const on=(W.mods||[]).filter(m=>m.on),bd=dparse(b.dano,D),dice=bd.dice.map(d=>({...d,m:true}));
 let flat=num(b.flat)+bd.flat+on.reduce((a,m)=>a+num(m.dmg),0);
 on.forEach(m=>{const e=dparse(m.dice,D);e.dice.forEach(d=>dice.push({...d,m:!!m.mult}));flat+=e.flat});
 return {sid,b,on,atk:b.atk+on.reduce((a,m)=>a+num(m.atk),0),dice,flat,critA:b.critA,critM:b.critM,def:num(W.def),rd:Math.max(0,num(W.rd)),mult:num(W.mult),n:Math.max(1,Math.round(num(W.n))||1)}}

function armaStats(M){const N=dstat(M.dice,M.flat,1),C=dstat(M.dice,M.flat,M.critM),ap=v=>Math.max(0,Math.floor(v*M.mult)-M.rd);
 let ph=0,pc=0;for(let d=1;d<=20;d++){const hit=d==20||(d!=1&&d+M.atk>=M.def);if(hit){ph++;if(d>=M.critA)pc++}}ph/=20;pc/=20;
 const t=S=>({mn:ap(S.mn),av:ap(S.av),mx:ap(S.mx)}),tN=t(N),tC=t(C);
 return {N,C,tN,tC,ph,pc,esp:((ph-pc)*tN.av+pc*tC.av)*M.n,alvo:M.mult!=1||M.rd>0}}

function armaRolar(f,D,modo){const M=armaModel(f,D);let crit=modo=='crit',hit=true,pre='';
 if(modo=='atq'){const d=1+Math.floor(Math.random()*20),tot=d+M.atk;hit=d==20||(d!=1&&tot>=M.def);crit=hit&&d>=M.critA;
  pre=`1d20${sgn(M.atk)}=${tot} (d20=${d}) vs Defesa ${M.def}`;
  if(!hit)return logRoll('Ataque: '+M.b.n+' — erra',`1d20${sgn(M.atk)} vs Defesa ${M.def}`,`d20=${d}${d==1?' · falha crítica':''}`,tot,'fail')}
 if(!M.dice.length&&!M.flat)return toast('Esta arma não tem dano definido');
 const x=rdice(M.dice,M.flat,crit?M.critM:1),fin=Math.max(0,Math.floor(x.tot*M.mult)-M.rd);
 const tp=M.b.tipo&&M.b.tipo!='—'?' · '+M.b.tipo:'';
 logRoll((modo=='atq'?'Ataque: ':crit?'Dano crítico: ':'Dano: ')+M.b.n+(modo=='atq'?(crit?' — CRÍTICO':' — acerta'):''),
  (pre?pre+' → ':'')+dtxt(M.dice,M.flat,crit?M.critM:1),x.det+(M.mult!=1?` ×${M.mult}`:'')+(M.rd?` −RD ${M.rd}`:'')+tp,fin,crit?'crit':'')}

function armaOutHTML(f,D){const M=armaModel(f,D),S=armaStats(M),n1=dtxt(M.dice,M.flat,1),nc=dtxt(M.dice,M.flat,M.critM);
 const lin=(l,fo,t)=>`<tr><th>${l}</th><td class="fo">${esc(fo)}</td><td>${t.mn}</td><td><b>${fmt(t.av)}</b></td><td>${t.mx}</td></tr>`;
 const atkParts=[[`perícia${M.b.sk?' ('+(M.b.sk=='pont'?'Pontaria':M.b.sk=='luta'?'Luta':M.b.sk)+')':''} + bônus da arma`,M.atk-M.on.reduce((a,m)=>a+num(m.atk),0)],...M.on.filter(m=>num(m.atk)).map(m=>[m.n,num(m.atk)])];
 const dmgParts=[...(M.b.fp||[]),...M.on.filter(m=>num(m.dmg)).map(m=>[m.n,num(m.dmg)]),...M.on.filter(m=>m.dice).map(m=>[m.n,m.dice])];
 return `<div class="kpis"><div class="kp"><small>Teste de ataque</small><b>1d20 ${sgn(M.atk)}</b></div><div class="kp"><small>Acerta Defesa ${M.def}</small><b>${pct(S.ph)}</b></div><div class="kp"><small>Crítico (${M.critA<20?M.critA+'–20':'20'} · ×${M.critM})</small><b>${pct(S.pc)}</b></div></div>
 <table class="ct"><thead><tr><th></th><th>Fórmula</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody>
 ${lin('Dano normal',n1,S.N)}${lin(`Dano crítico`,nc,S.C)}${S.alvo?lin('Normal no alvo','',S.tN)+lin('Crítico no alvo','',S.tC):''}</tbody></table>
 <div class="esp"><span>Dano esperado${S.alvo?' (no alvo)':''}</span><b>${fmt(S.esp)}</b><small>por ${M.n>1?M.n+' ataques':'ataque'} · já considera erros e críticos</small></div>
 <div class="bk"><b>Ataque</b> ${atkParts.map(([l,v])=>`${esc(l)} ${sgn(v)}`).join(' · ')}<br><b>Dano</b> ${dmgParts.length?dmgParts.map(([l,v])=>`${esc(l)} ${typeof v=='number'?sgn(v):esc(v)}`).join(' · '):'só os dados da arma'}${M.b.tipo&&M.b.tipo!='—'?` · tipo: ${esc(M.b.tipo)}`:''}<br><small>Crítico multiplica só os dados da arma (e dados extras marcados “×crít”); bônus fixos não. Natural 20 sempre acerta, natural 1 sempre erra. Multiplicador do alvo é aplicado antes da RD.</small></div>
 <div class="acoes"><button class="pri" data-ca="wroll" data-id="atq">⚔️ Atacar (rola ataque e dano)</button><button data-ca="wroll" data-id="dano">Só dano</button><button data-ca="wroll" data-id="crit">Dano crítico</button></div>`}

function armaUI(f,D){const W=f.calc.w,M=armaModel(f,D),custom=M.sid=='custom';
 const opts=D.atq.map(a=>[a.id,esc(a.n)+(a.id=='des'?'':' — equipada')]).concat([['custom','— Arma personalizada —']]);
 const mods=W.mods.map((m,i)=>`<div class="wm"><input type="checkbox" data-c="w.mods.${i}.on" ${m.on?'checked':''} aria-label="Ativo"><input type="text" data-c="w.mods.${i}.n" value="${esc(m.n)}" placeholder="Nome" aria-label="Nome"><label>Atq${cn(`w.mods.${i}.atk`,m.atk||0)}</label><label>Dano${cn(`w.mods.${i}.dmg`,m.dmg||0)}</label><label>Dados<input type="text" data-c="w.mods.${i}.dice" value="${esc(m.dice||'')}" placeholder="1d6"></label><label class="x" title="Multiplicar estes dados num crítico"><input type="checkbox" data-c="w.mods.${i}.mult" ${m.mult?'checked':''}>×crít</label><button class="mini" data-ca="wdel" data-id="${i}" aria-label="Remover">✕</button></div>`).join('');
 return `<div class="main2"><div class="col">
 <div class="card"><h3>⚔️ Arma</h3>${cfld('Arma da ficha',csel('w.src',opts,M.sid,'data-cs="1"'))}
 ${custom?`<div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${cfld('Dano (ex.: 1d8)',ctx('w.dano',W.dano))}${cfld('Ameaça (19, 18…)',cn('w.critA',W.critA,'min="2" max="20"'))}${cfld('Multiplicador',cn('w.critM',W.critM,'min="2" max="6"'))}${cfld('Perícia de ataque',csel('w.atq',[['luta','Luta'],['pont','Pontaria']],W.atq))}${cfld('Atributo no dano',csel('w.datr',[['','(nenhum)'],...ATR.map(a=>[a[0],a[2]])],W.datr))}${cfld('Bônus de ataque',cn('w.ba',W.ba))}${cfld('Bônus de dano',cn('w.bd',W.bd))}</div>`
  :`<p class="dica">Usa os valores da ficha (perícia, atributo, bônus da arma e efeitos ativos). Para outra arma, equipe-a no Inventário ou escolha “personalizada”.</p>`}</div>
 <div class="card"><h3>Bônus e modificadores <span class="acc"><select data-cadd="w" aria-label="Adicionar modificador"><option value="">＋ Adicionar…</option>${WPRE.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}</select></span></h3>
 ${mods||'<p class="dica">Nenhum. Adicione poderes e situações (Ataque Poderoso, Furtivo, flanquear…). Os valores são editáveis — ajuste ao seu nível.</p>'}</div>
 <div class="card"><h3>Alvo e rodada</h3><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${cfld('Defesa do alvo',cn('w.def',W.def))}${cfld('Redução de dano (RD)',cn('w.rd',W.rd,'min="0"'))}${cfld('Dano sofrido',csel('w.mult',[[0,'Imune (×0)'],[0.5,'Metade (×½)'],[1,'Normal (×1)'],[1.5,'Vulnerável (×1,5)'],[2,'Dobro (×2)']],W.mult))}${cfld('Ataques na rodada',cn('w.n',W.n,'min="1"'))}</div></div>
 </div><div class="col"><div class="card"><h3>Resultado — ${esc(M.b.n)}</h3><div id="cw-out">${armaOutHTML(f,D)}</div></div>
 <div class="card"><h3>Rolagens <span class="acc"><button class="mini" data-a="rollclr">limpar</button></span></h3><div class="rolls" id="rolls">${rollsHTML()}</div></div></div></div>`}

/* =====================================================================
   MAGIA + PM
   ===================================================================== */
const MPRE=[['Aumentos de custo',[['Magia Ampliada (+2)',{n:'Magia Ampliada',v:2}],['Magia Acelerada (+4)',{n:'Magia Acelerada',v:4}],['Magia Discreta (+2)',{n:'Magia Discreta',v:2}],['Magia Dividida (+2)',{n:'Magia Dividida',v:2}],['Maximizar efeitos — Esp. dos Solstícios (+4)',{n:'Maximizar efeitos',v:4,key:'max'}],['Esoterismo (+2)',{n:'Esoterismo',v:2}],['Barreira Mística (+1)',{n:'Barreira Mística',v:1}]]],
 ['Reduções de custo',[['Foco em Magia (−1)',{n:'Foco em Magia',v:-1}],['Aprendeu a magia de novo — racial/divindade (−1)',{n:'Magia aprendida novamente',v:-1}],['Desejos — qareen (−1)',{n:'Desejos',v:-1}],['Desejos a pedido do amo (−2)',{n:'Desejos (amo)',v:-2}]]],
 ['Outros',[['Aprimoramento / efeito manual',{n:'Aprimoramento manual',v:0}],['Redução manual',{n:'Redução de custo',v:-1}]]]];
const MPRE_F=MPRE.flatMap(g=>g[1]);

// "+2 PM: aumenta o dano em +2d6." → {cost, txt, dano:[{expr,tipo}]}
function apParse(a){const m=String(a).match(/^\s*([+\-–−]?\d+)\s*PM/i),cost=m?parseInt(m[1].replace(/[–−]/,'-')):0,body=String(a).replace(/^[^:]*:\s*/,''),dano=[],sent=body.split(/\.\s/)[0];
 if(/^aument/i.test(sent)&&/(dano|cura|regenera|PV tempor)/i.test(sent)){
  const re=/\b(?:em|e)\s+\+?(\d+d\d+(?:\+\d+)?|\d+)\b(?:\s+de\s+(\p{L}+))?/giu;let r;
  while((r=re.exec(sent))){if(r[0].startsWith('e ')&&!/^e\s+\+/.test(r[0]))continue;           // "e 2 criaturas" não conta
   let tipo=r[2]?norm(r[2]):'';if(!tipo){const pre=[...sent.slice(0,r.index).matchAll(/(?:dano|cura) de (\p{L}+)/giu)].pop();if(pre)tipo=norm(pre[1])}
   dano.push({expr:r[1],tipo})}}
 return {cost,txt:body,dano}}

const magSel=f=>{const M=f.calc.m;return M.src?f.mag.find(x=>x.id==M.src)||null:null};
function magModel(f,D){const M=f.calc.m,p=magSel(f),ci=clamp(Math.round(num(M.ci))||1,1,5);
 const b0=M.base!==''&&M.base!=null&&isFinite(parseFloat(M.base));
 const base=b0?num(M.base):(p&&p.ci==ci&&p.c?p.c:CIRC_CUSTO[ci]);
 const rows=[{l:`${ci}º círculo (custo base)`,v:base}],dx=[];
 (p?p.ap||[]:[]).forEach((a,i)=>{const n=Math.max(0,Math.round(num(M.ap[i])));if(!n)return;const pa=apParse(a);
  rows.push({l:`Aprimoramento ${i+1}${n>1?' ×'+n:''}`,v:pa.cost*n,t:pa.txt.slice(0,70)});pa.dano.forEach(x=>dx.push({...x,n}))});
 const mods=(M.mods||[]).filter(m=>m.on);
 mods.forEach(m=>{rows.push({l:m.n||'Modificador',v:num(m.v),red:num(m.v)<0});if(m.dice)dx.push({expr:m.dice,tipo:'',n:1})});
 const bruto=rows.filter(r=>r.v>0).reduce((a,r)=>a+r.v,0),red=rows.filter(r=>r.v<0).reduce((a,r)=>a+r.v,0);
 const sub=bruto+red;let fin=Math.max(1,sub);const halfBefore=fin;if(M.half)fin=Math.max(1,Math.floor(fin/2));
 const lim=(D.nivel+num(M.limExtra))*(M.ritual?2:1);
 const sust=p&&p.du=='sust';
 // linhas de dano
 const src=p?(p.dm||[]):(M.dano?[M.dano]:[]);
 const L=src.map(s=>{const t=String(s).trim().split(/\s+/);let tipo='';if(t.length>1&&/^[a-zçãéíóúâêôõà]+$/i.test(t[t.length-1]))tipo=norm(t.pop());
  const e=dparse(t.join(''),D);return {raw:s,tipo,dice:e.dice.map(d=>({...d,m:false})),flat:e.flat,base:dtxt(e.dice,e.flat)}}).filter(l=>(l.dice.length||l.flat)&&!/^1d20$/i.test(l.raw.trim()));
 if(!L.length&&(dx.length||num(M.flat)||M.extra))L.push({raw:'',tipo:'',dice:[],flat:0,base:'—'});
 dx.forEach(x=>{const e=dparse(x.expr,D),l=L.find(l=>l.tipo&&l.tipo==x.tipo)||L[0];if(!l)return;e.dice.forEach(d=>l.dice.push({...d,n:d.n*x.n}));l.flat+=e.flat*x.n});
 if(L[0]){L[0].flat+=num(M.flat);if(M.extra){const e=dparse(M.extra,D);e.dice.forEach(d=>L[0].dice.push(d));L[0].flat+=e.flat}}
 const maxi=mods.some(m=>m.key=='max');
 L.forEach(l=>{l.txt=dtxt(l.dice,l.flat);l.st=dstat(l.dice,l.flat);l.cura=ehCura(l.tipo)});
 return {M,p,ci,base,rows,bruto,red,sub,fin,halfBefore,lim,exced:bruto>lim,maxi,sust,L,nome:p?p.n:(M.nome||'Magia manual'),
  meta:ci>circMax(D.nivel),metade:p?/metade/i.test(p.rs||''):false,rs:p?p.rs:''}}

function magRolar(f,D,mm){const x=mm.L.map(l=>({l,r:rdice(l.dice,l.flat,1,mm.maxi)}));
 if(!x.length)return logRoll('Magia: '+mm.nome,`CD ${D.cd}`,'sem rolagem de dano','CD '+D.cd);
 const dano=x.filter(o=>!o.l.cura),cura=x.filter(o=>o.l.cura),tD=dano.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
 const det=x.map(o=>`${o.r.det}${o.l.tipo?' '+tdLabel(o.l.tipo):''}`).join(' + ')+(mm.maxi?' (maximizado)':'');
 const tot=dano.length?tD:cura.reduce((a,o)=>a+Math.max(0,o.r.tot),0);
 logRoll('Magia: '+mm.nome,`${mm.fin} PM · CD ${D.cd}`,det+(mm.metade&&dano.length?` · passou no teste: ${Math.floor(tD/2)}`:''),tot+(dano.length||!cura.length?'':' '+tdLabel(cura[0].l.tipo)))}

function magPMHTML(f,D){const mm=magModel(f,D),pm=f.pm.v,max=D.pmMax,C=f.calc;
 const falta=mm.fin>pm,gasto=C.log.reduce((a,l)=>a+l.pm,0);
 return `<div class="pmh"><div class="pmn"><b>${pm}</b><span>/ ${max} PM</span></div><div class="bar2 pmb"><i style="width:${clamp(max>0?pm*100/max:0,0,100)}%"></i></div><small class="mut2">${falta?'⚠️ PM insuficientes para este custo':`depois de lançar: <b>${pm-mm.fin}</b> PM`}</small></div>
 <table class="ct cost"><tbody>${mm.rows.map(r=>`<tr class="${r.v<0?'neg':''}"><th>${esc(r.l)}${r.t?`<small>${esc(r.t)}…</small>`:''}</th><td>${r.v>0&&r!==mm.rows[0]?'+':''}${r.v<0?'−'+Math.abs(r.v):r.v}</td></tr>`).join('')}
 ${mm.M.half?`<tr class="neg"><th>Custo pela metade<small>após aprimoramentos e reduções (arredonda para baixo)</small></th><td>${mm.halfBefore} → ${mm.fin}</td></tr>`:''}
 <tr class="tt"><th>Custo final</th><td><b>${mm.fin} PM</b></td></tr></tbody></table>
 <div class="lim${mm.exced?' bad':''}">Limite de PM por magia: <b>${mm.lim}</b> (nível ${D.nivel}${num(mm.M.limExtra)?` ${num(mm.M.limExtra)>0?'+':'−'} ${Math.abs(num(mm.M.limExtra))}`:''}${mm.M.ritual?' ×2 ritual':''}) — custo bruto (base + aprimoramentos + aumentos): <b>${mm.bruto}</b>${mm.exced?' ⚠️ acima do limite':' ✓'}</div>
 ${mm.meta?`<div class="lim bad">⚠️ Magia de ${mm.ci}º círculo — no nível ${D.nivel} o maior círculo é ${circMax(D.nivel)}º (1º/5º/9º/13º/17º).</div>`:''}
 ${mm.sust?`<div class="lim">Sustentada: ${Math.max(0,Math.round(num(mm.M.rodadas)))} rodada(s) × 1 PM = <b>${Math.max(0,Math.round(num(mm.M.rodadas)))} PM</b> de manutenção · total <b>${mm.fin+Math.max(0,Math.round(num(mm.M.rodadas)))} PM</b> <button class="mini" data-ca="manter">Pagar 1 rodada (−1 PM)</button></div>`:''}
 <div class="acoes"><button class="pri" data-ca="lancar" ${falta?'disabled':''}>✨ Lançar (−${mm.fin} PM)</button><button data-ca="lancar" data-id="dano" ${falta?'disabled':''}>Lançar e rolar</button></div>
 <div class="row" style="margin-top:10px"><input type="number" min="0" id="cm-man" placeholder="PM" style="width:80px" aria-label="PM"><button data-ca="pmgas">− Gastar</button><button data-ca="pmrec">＋ Recuperar</button><span class="grow"></span><small class="mut2">gasto na cena: <b>${gasto}</b> PM</small></div>
 ${C.log.length?`<div class="plog">${C.log.slice(0,6).map(l=>`<div><span>${new Date(l.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span><b>${esc(l.n)}</b><em>−${l.pm} PM</em></div>`).join('')}<div class="row" style="margin-top:6px"><button class="mini" data-ca="pmundo">↶ Desfazer último</button><button class="mini" data-ca="pmzero">Zerar registro</button></div></div>`:''}`}

function magDmgHTML(f,D){const mm=magModel(f,D);
 if(!mm.L.length)return `<p class="dica">${mm.p?'Esta magia não tem dano/cura numérico.':'Informe o dano da magia (ex.: 6d6 fogo) para calcular.'} CD para resistir: <b>${D.cd}</b>.</p>`;
 const rows=mm.L.map(l=>{const s=l.st,v=mm.maxi?{mn:s.mx,av:s.mx,mx:s.mx}:s;return `<tr><th>${esc(l.txt)} <small>${esc(tdLabel(l.tipo)||(l.cura?'':'dano'))}${l.base!=l.txt?` · base ${esc(l.base)}`:''}</small></th><td>${v.mn}</td><td><b>${fmt(v.av)}</b></td><td>${v.mx}</td></tr>`}).join('');
 const dm=mm.L.filter(l=>!l.cura),tot=dm.reduce((a,l)=>{const s=l.st;return {mn:a.mn+(mm.maxi?s.mx:s.mn),av:a.av+(mm.maxi?s.mx:s.av),mx:a.mx+s.mx}},{mn:0,av:0,mx:0});
 return `<table class="ct"><thead><tr><th>Efeito</th><th>Mín</th><th>Média</th><th>Máx</th></tr></thead><tbody>${rows}${dm.length>1?`<tr class="tt"><th>Dano total</th><td>${tot.mn}</td><td><b>${fmt(tot.av)}</b></td><td>${tot.mx}</td></tr>`:''}</tbody></table>
 ${mm.maxi?'<p class="dica">Maximizar ativo: os dados saem no valor máximo.</p>':''}
 <div class="esp"><span>CD para resistir</span><b>${D.cd}</b><small>${mm.rs?esc(mm.rs):'sem teste de resistência'}${mm.metade&&dm.length?` · se passar: média ≈ ${fmt(Math.floor(tot.av/2))}`:''}</small></div>`}

function magUI(f,D){const M=f.calc.m,p=magSel(f),mm=magModel(f,D);
 const gr=[1,2,3,4,5].map(c=>{const g=f.mag.filter(x=>x.ci==c).sort((a,b)=>a.n.localeCompare(b.n,'pt',AZO));return g.length?`<optgroup label="${c}º círculo">${g.map(x=>`<option value="${x.id}"${x.id==M.src?' selected':''}>${esc(x.n)}</option>`).join('')}</optgroup>`:''}).join('');
 const aps=p&&p.ap&&p.ap.length?p.ap.map((a,i)=>{const pa=apParse(a),n=Math.max(0,Math.round(num(M.ap[i])));
  return `<div class="apr${n?' on':''}"><span class="stp"><button class="mini" data-ca="apdn" data-id="${i}" aria-label="Menos">−</button><b>${n}</b><button class="mini" data-ca="apup" data-id="${i}" aria-label="Mais">+</button></span>
  <details><summary><b class="pc">${pa.cost>=0?'+':'−'}${Math.abs(pa.cost)} PM</b> ${esc(pa.txt.slice(0,96))}${pa.txt.length>96?'…':''}${pa.dano.length?`<i class="ptag" title="Detectado automaticamente — confira o texto">+${pa.dano.map(d=>d.expr+(d.tipo?' '+tdLabel(d.tipo):'')).join(' / ')}</i>`:''}</summary><p>${esc(pa.txt)}</p></details></div>`}).join('')
  :(p?'<p class="dica">Esta magia não tem aprimoramentos cadastrados.</p>':'');
 const mods=M.mods.map((m,i)=>`<div class="wm mm"><input type="checkbox" data-c="m.mods.${i}.on" ${m.on?'checked':''} aria-label="Ativo"><input type="text" data-c="m.mods.${i}.n" value="${esc(m.n)}" placeholder="Nome" aria-label="Nome"><label>PM${cn(`m.mods.${i}.v`,m.v||0)}</label><label>Dano extra<input type="text" data-c="m.mods.${i}.dice" value="${esc(m.dice||'')}" placeholder="2d6"></label><button class="mini" data-ca="mdel" data-id="${i}" aria-label="Remover">✕</button></div>`).join('');
 return `<div class="main2"><div class="col">
 <div class="card"><h3>✨ Magia</h3>${cfld('Magia da ficha',`<select data-c="m.src" data-cs="1"><option value="">— Magia manual —</option>${gr}</select>`)}
 <div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${cfld('Círculo',csel('m.ci',[1,2,3,4,5].map(c=>[c,`${c}º — ${CIRC_CUSTO[c]} PM`]),mm.ci,'data-cs="1"'),'O custo base depende do círculo: 1º=1, 2º=3, 3º=6, 4º=10, 5º=15 PM')}${cfld('Custo base (PM)',cn('m.base',M.base,`data-blank="1" min="0" placeholder="auto: ${mm.base}"`),'Deixe vazio para usar o custo do círculo')}
 ${p?(mm.sust?cfld('Rodadas sustentadas',cn('m.rodadas',M.rodadas,'min="0"'),'Manutenção: 1 PM por rodada'):''):cfld('Nome',ctx('m.nome',M.nome))+cfld('Dano (ex.: 6d6 fogo)',ctx('m.dano',M.dano))}</div>
 ${p?`<p class="dica">${esc(MTIPO[p.t]||'')} · ${ESC[p.es]?esc(ESC[p.es])+' · ':''}${esc(EXEC[p.e]||'')} · CD ${D.cd}${p.rs?' · '+esc(p.rs):''}</p>`:`<p class="dica">Escolha uma magia da ficha (aba Magias → “Do catálogo”) para carregar aprimoramentos e dano, ou preencha manualmente.</p>`}</div>
 ${p?`<div class="card"><h3>Aprimoramentos <span class="acc mut2">use +/− (vale repetir quando a regra permitir)</span></h3>${aps}</div>`:''}
 <div class="card"><h3>Modificadores de custo e dano <span class="acc"><select data-cadd="m" aria-label="Adicionar modificador"><option value="">＋ Adicionar…</option>${(()=>{let i=0;return MPRE.map(g=>`<optgroup label="${g[0]}">${g[1].map(x=>`<option value="${i++}">${x[0]}</option>`).join('')}</optgroup>`).join('')})()}</select></span></h3>
 ${mods||'<p class="dica">Metamagias, reduções de custo (Foco em Magia, racial…) e aprimoramentos manuais. Valores negativos reduzem o custo; a coluna “Dano extra” soma dados ao dano.</p>'}
 <div class="cfg" style="margin-top:10px"><label><input type="checkbox" data-c="m.half" ${M.half?'checked':''}>Custo pela metade (Alta Arcana / Artista Completo)</label><label><input type="checkbox" data-c="m.ritual" data-cs="1" ${M.ritual?'checked':''}>Celebrar Ritual (dobra o limite de PM)</label></div>
 <div class="fgrid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${cfld('Bônus no limite de PM',cn('m.limExtra',M.limExtra),'Ex.: Magia Ilimitada soma o atributo-chave')}${cfld('Dano fixo extra',cn('m.flat',M.flat),'Somado ao dano da magia')}${cfld('Dados extras (ex.: 1d6)',ctx('m.extra',M.extra))}</div>
 <p class="dica">Ordem do custo: base + aprimoramentos + aumentos → reduções → pela metade; mínimo de 1 PM.</p></div>
 </div><div class="col">
 <div class="card"><h3>🔷 Gasto de PM — ${esc(mm.nome)}</h3><div id="cm-pm">${magPMHTML(f,D)}</div></div>
 <div class="card"><h3>💥 Dano / efeito</h3><div id="cm-dmg">${magDmgHTML(f,D)}</div></div>
 <div class="card"><h3>Rolagens <span class="acc"><button class="mini" data-a="rollclr">limpar</button></span></h3><div class="rolls" id="rolls">${rollsHTML()}</div></div></div></div>`}

/* =====================================================================
   ABA + INTERAÇÃO
   ===================================================================== */
function calcHTML(f,D){const C=f.calc;
 return `<div class="ctabs">${[['arma','⚔️ Dano de arma'],['mag','✨ Magia, dano e gasto de PM']].map(([k,l])=>`<button data-ca="ct" data-id="${k}" aria-pressed="${C.ct==k}">${l}</button>`).join('')}</div>`+(C.ct=='mag'?magUI(f,D):armaUI(f,D))}

function calcOut(){const f=cur();if(!f||UI.tab!='calc')return;const D=derive(f),set=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
 if(f.calc.ct=='arma')set('cw-out',armaOutHTML(f,D));else{set('cm-pm',magPMHTML(f,D));set('cm-dmg',magDmgHTML(f,D))}}

function cValor(el){if(el.type=='checkbox')return el.checked;if(el.type=='number'){if(el.value===''&&el.dataset.blank)return '';return num(el.value)}return el.dataset.num?num(el.value):el.value}
function cAplicar(el,estrutural){const f=cur();if(!f)return;const p=el.dataset.c,v=cValor(el);setp(f,'calc.'+p,v);
 if(p=='m.src'){const M=f.calc.m,s=f.mag.find(x=>x.id==v);M.ap={};M.base='';if(s)M.ci=s.ci;M.rodadas=1}
 save();if(estrutural||el.dataset.cs)renderFichas();else calcOut()}
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||el.dataset.c===undefined||el.tagName=='SELECT'||el.type=='checkbox')return;cAplicar(el,false)});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
 if(el.dataset.c!==undefined){if(el.tagName=='SELECT'||el.type=='checkbox')cAplicar(el,false);return}   // texto/número já foram aplicados no evento input (reaplicar ao sair do campo recriaria o botão clicado)
 if(el.dataset.cadd){const f=cur(),i=el.value;el.value='';if(!f||i==='')return;const D=derive(f);
  if(el.dataset.cadd=='w'){const pr={...WPRE[+i][1]};if(pr.atk==='car')pr.atk=D.atr.car;f.calc.w.mods.push({n:'',on:true,atk:0,dmg:0,dice:'',mult:false,...pr})}
  else f.calc.m.mods.push({n:'',on:true,v:0,dice:'',...MPRE_F[+i][1]});
  save();renderFichas()}});
function logPM(f,n,pm){f.calc.log.unshift({t:Date.now(),n,pm});f.calc.log.length=Math.min(f.calc.log.length,30)}
document.addEventListener('click',e=>{const el=e.target.closest('[data-ca],[data-a=calcarma],[data-a=calcmag]');if(!el||!el.closest('#v-fichas'))return;
 const f=cur();if(!f)return;const D=derive(f),C=f.calc,a=el.dataset.ca||el.dataset.a,id=el.dataset.id;
 switch(a){
 case 'calcarma':UI.tab='calc';C.ct='arma';C.w.src=id;save();renderFichas();break;
 case 'calcmag':{const p=f.mag.find(x=>x.id==id);if(!p)break;UI.tab='calc';C.ct='mag';C.m.src=id;C.m.ci=p.ci;C.m.ap={};C.m.base='';C.m.rodadas=1;save();renderFichas();break}
 case 'ct':C.ct=id;save();renderFichas();break;
 case 'wdel':C.w.mods.splice(+id,1);save();renderFichas();break;
 case 'mdel':C.m.mods.splice(+id,1);save();renderFichas();break;
 case 'wroll':armaRolar(f,D,id);break;
 case 'apup':case 'apdn':{const k=+id;C.m.ap[k]=Math.max(0,Math.round(num(C.m.ap[k]))+(a=='apup'?1:-1));save();renderFichas();break}
 case 'lancar':{const mm=magModel(f,D);if(!gastarPM(f,mm.fin))break;logPM(f,mm.nome,mm.fin);if(id=='dano')magRolar(f,D,mm);else toast(`${mm.nome}: −${mm.fin} PM`);save();renderFichas();break}
 case 'manter':if(gastarPM(f,1)){logPM(f,magModel(f,D).nome+' (manter)',1);toast('−1 PM (manutenção)');save();renderFichas()}break;
 case 'pmgas':{const v=Math.max(0,Math.round(num($v('cm-man'))));if(!v)break;if(gastarPM(f,v)){logPM(f,'Gasto manual',v);save();renderFichas()}break}
 case 'pmrec':{const v=Math.max(0,Math.round(num($v('cm-man'))));if(!v)break;f.pm.v=Math.min(f.pm.v+v,D.pmMax);save();renderFichas();toast('+'+v+' PM');break}
 case 'pmundo':{const l=C.log.shift();if(l){f.pm.v=Math.min(f.pm.v+l.pm,D.pmMax);save();renderFichas();toast(`Desfeito: +${l.pm} PM`)}break}
 case 'pmzero':C.log=[];save();renderFichas();break;
 }});
