/* =====================================================================
   AUTOMAÇÃO — efeitos ligados a poderes, magias e itens
   Cada fonte (poder f.pod, magia f.mag, item f.inv) pode ter:
     o.au = [{alvo, v}]   lista de efeitos (alvo = mesmos alvos da aba Efeitos)
     o.on = false         desliga a fonte (padrão: ligada)
   Itens de arma/armadura/escudo só valem quando equipados.
   O valor aceita número ou fórmula com @nivel @meio @treino @for @des @con @int @sab @car
   (atributos “base”, sem efeitos) e + − * / ( ) — ex.: @nivel, @meio+1, @car*2, @nivel/2 (arredonda p/ baixo).
   efSoma() (base.js) soma tudo junto com os efeitos manuais.
   ===================================================================== */
const AU_TIPO={pod:'Poder',mag:'Magia',inv:'Item'};
const fontes=f=>[...f.pod.map(o=>({t:'pod',o})),...f.mag.map(o=>({t:'mag',o})),...f.inv.map(o=>({t:'inv',o}))];
const autAtivo=(t,o)=>o.on!==false&&(t!='inv'||!['arma','armadura','escudo'].includes(o.tipo)||!!o.eq);
function efBase(f){const nivel=f.classes.reduce((a,c)=>a+(+c.niv||0),0),B={nivel,meio:Math.floor(nivel/2),treino:nivel>14?6:nivel>6?4:2};
 ATR.forEach(([k])=>{const a=f.attr[k];B[k]=num(a.b)+num(a.r)+num(a.t)});return B}
function efVal(f,v,B){if(typeof v=='number')return isFinite(v)?v:0;let s=String(v??'').trim();if(!s)return 0;B=B||efBase(f);
 s=s.replace(/,/g,'.').replace(/[−–]/g,'-').replace(/@([a-z]+)/gi,(m,k)=>'('+(B[k.toLowerCase()]??0)+')');
 if(!/^[\d+\-*\/().\s]+$/.test(s))return 0;try{const r=Function('"use strict";return ('+s+')')();return isFinite(r)?(r<0?Math.ceil(r):Math.floor(r)):0}catch(e){return 0}}
const AU_L=Object.fromEntries(EFALVO);
const AU_PRE=[['PV por nível','pv','@nivel'],['PM por nível','pm','@nivel'],['PV fixo','pv','5'],['PM fixo','pm','3'],['Defesa','def','2'],['Defesa = meio nível','def','@meio'],['RD','rd','2'],['Deslocamento (m)','desl','3'],['Testes de ataque','atk','1'],['Dano das armas','dano','2'],['CD de habilidades e magias','cd','1'],['Todas as perícias','per','1'],['Resistências','res','2'],['Limite de carga','carga','5'],
 ...ATR.map(a=>['Atributo '+a[1]+' +1','atr:'+a[0],'1']),['Personalizado (escolha o alvo)','per','1']];

/* contribuições por alvo: {alvo:[{n,v}]} */
function autResumo(f){const B=efBase(f),R={},add=(alvo,n,v)=>{if(!v&&v!==0)return;(R[alvo]=R[alvo]||[]).push({n,v})};
 f.ef.forEach(e=>{if(e.on)add(e.alvo,(e.n||'Efeito')+' (aba Efeitos)',num(e.v))});
 fontes(f).forEach(({t,o})=>{if(!autAtivo(t,o))return;(o.au||[]).forEach(e=>add(e.alvo,o.n,efVal(f,e.v,B)))});return R}

/* ---------- aba ---------- */
function autEfHTML(t,o,e,i,B,f){return `<div class="aue"><select data-au="alvo" data-t="${t}" data-id="${o.id}" data-i="${i}" aria-label="Alvo">${optsOf(EFALVO,e.alvo)}</select>
 <input type="text" data-au="v" data-t="${t}" data-id="${o.id}" data-i="${i}" value="${esc(e.v)}" placeholder="1 ou @nivel" aria-label="Valor ou fórmula" title="Número ou fórmula: @nivel, @meio, @treino, @for…@car">
 <span class="auv" title="Valor calculado agora">= ${sgn(efVal(f,e.v,B))}</span><button class="mini" data-a="audel" data-t="${t}" data-id="${o.id}" data-i="${i}" aria-label="Remover efeito">✕</button></div>`}
function autFonteHTML(t,o,B,f){const ativo=autAtivo(t,o),eqb=t=='inv'&&['arma','armadura','escudo'].includes(o.tipo);
 return `<div class="au${ativo?'':' off'}" data-aid="${o.id}"><div class="auh"><label class="aut" title="${eqb?'Vale quando o item está equipado':'Ligar/desligar os efeitos'}"><input type="checkbox" data-au="on" data-t="${t}" data-id="${o.id}" ${o.on!==false?'checked':''}> <b>${esc(o.n)}</b></label>
  <small>${AU_TIPO[t]}${t=='inv'&&eqb&&!o.eq?' · não equipado':''}</small><span class="grow"></span>
  <select data-au="preset" data-t="${t}" data-id="${o.id}" aria-label="Adicionar efeito"><option value="">＋ Efeito…</option>${AU_PRE.map((p,i)=>`<option value="${i}">${esc(p[0])}</option>`).join('')}</select></div>
  ${(o.au||[]).map((e,i)=>autEfHTML(t,o,e,i,B,f)).join('')||'<p class="dica" style="margin:4px 0 0">Sem efeitos. Use “＋ Efeito…”.</p>'}</div>`}
function autHTML(f,D){const B=efBase(f),R=autResumo(f),F=fontes(f),q=norm(UI.auq||''),todos=!!UI.auall||!!q;
 const match=x=>!q||norm(x.o.n).includes(q),com=F.filter(x=>(x.o.au||[]).length&&match(x)),sem=F.filter(x=>!(x.o.au||[]).length&&match(x)).sort((a,b)=>AZ(a.o.n,b.o.n));
 const ordem=Object.keys(R).sort((a,b)=>EFALVO.findIndex(x=>x[0]==a)-EFALVO.findIndex(x=>x[0]==b));
 return `<div class="main2"><div class="col"><div class="card"><h3>Automação de poderes, magias e itens</h3>
  <p class="dica">Dê efeitos a qualquer poder, magia ou item da ficha: eles somam sozinhos em PV, PM, atributos, Defesa, RD, perícias etc. enquanto a fonte estiver ligada (armas e armaduras: equipadas). O valor aceita fórmulas como <code>@nivel</code>, <code>@meio</code>, <code>@car</code>, <code>@nivel/2</code>.</p>
  <div class="row aubar"><input type="search" id="auq" placeholder="Buscar poder, magia ou item…" value="${esc(UI.auq||'')}" aria-label="Buscar fonte"><label class="chk"><input type="checkbox" id="auall" ${UI.auall?'checked':''}>mostrar também os sem automação</label></div>
  ${com.map(x=>autFonteHTML(x.t,x.o,B,f)).join('')||`<p class="dica">${F.length?'Nenhuma fonte com automação'+(q?' para essa busca':' ainda')+'. Marque “mostrar também os sem automação” ou busque pelo nome.':'Adicione poderes, magias ou itens à ficha primeiro.'}</p>`}
  ${todos&&sem.length?`<div class="gh">Sem automação${sem.length>40?' (40 primeiros)':''}</div>${sem.slice(0,40).map(x=>autFonteHTML(x.t,x.o,B,f)).join('')}`:''}</div></div>
 <div class="col"><div class="card"><h3>Total automático por alvo</h3>${ordem.length?`<table class="ct"><tbody>${ordem.map(k=>{const L=R[k],tot=L.reduce((a,x)=>a+x.v,0);return `<tr><th>${esc(AU_L[k]||k)}<small>${L.map(x=>esc(x.n)+' '+sgn(x.v)).join(' · ')}</small></th><td><b>${sgn(tot)}</b></td></tr>`}).join('')}</tbody></table>
  <p class="dica">Deslocamento total: <b>${num(f.desl)+(D.E.desl||0)} m</b> · RD total: <b>${D.rd}</b> · PV máx.: <b>${D.pvMax}</b> · PM máx.: <b>${D.pmMax}</b></p>`:'<p class="dica">Nada ativo. Os efeitos ligados aparecem aqui, já somados.</p>'}</div></div></div>`}

/* ---------- eventos ---------- */
const autFonte=(f,t,id)=>({pod:f.pod,mag:f.mag,inv:f.inv}[t]||[]).find(x=>x.id==id);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas'))return;const a=el.dataset.a;if(a!='audel'&&a!='auir')return;const f=cur();if(!f)return;
 if(a=='audel'){const o=autFonte(f,el.dataset.t,el.dataset.id);if(o&&o.au){o.au.splice(+el.dataset.i,1);save();renderFichas()}}
 if(a=='auir'){const o=autFonte(f,el.dataset.id,el.dataset.pid);if(o){UI.tab='aut';UI.auq=o.n;UI.auall=true;renderFichas()}}});
document.addEventListener('input',e=>{const el=e.target;if(el.id=='auq'){UI.auq=el.value;clearTimeout(autT);autT=setTimeout(()=>{const p=el.selectionStart;renderFichas();const n=$('auq');if(n){n.focus();n.setSelectionRange(p,p)}},250)}});
let autT;
document.addEventListener('change',e=>{const el=e.target,d=el.dataset,f=cur();if(!f)return;
 if(el.id=='auall'){UI.auall=el.checked;renderFichas();return}
 if(!d||!d.au)return;const o=autFonte(f,d.t,d.id);if(!o)return;
 if(d.au=='on'){o.on=el.checked;if(el.checked)delete o.on}
 else if(d.au=='preset'){const p=AU_PRE[+el.value];if(!p)return;(o.au=o.au||[]).push({alvo:p[1],v:p[2]})}
 else if(d.au=='alvo'){o.au[+d.i].alvo=el.value}
 else if(d.au=='v'){const s=el.value.trim();o.au[+d.i].v=s!==''&&isFinite(+s.replace(',','.'))?+s.replace(',','.'):s}
 save();renderFichas()});
