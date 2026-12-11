/* =====================================================================
   JANELA DE MODIFICADORES — abre antes de rolar atributo, perícia, ataque e dano
   (cliques diretos na ficha; macros e calculadoras continuam rolando direto).
   Permite: vantagem/desvantagem só desta rolagem, bônus/penalidade em número ou dado
   (+2, −1, +1d4, 2+1d6…), crítico no dano e uma observação que vai no detalhe da rolagem.
   Também: ➕ macros da ficha que somam na rolagem (e gastam o custo delas), rolar vários d20 e ficar com o melhor/pior/descartar o menor/maior,
   e rolar o dano várias vezes ficando com o maior/menor total.
   Também: 🎯 “rolar o valor máximo possível” (todos os dados no máximo) e ➕ macros de chat (atalhos /def do chat) junto com as macros da ficha.
   Liga/desliga no botão "🪟 Janela de modificadores" da barra de rolagem (fica salvo).
   Base: teste/atacar/dano em js/fichas/base.js (recebem o objeto de extras `o`).
   ===================================================================== */
const RMOD_RX=/^[+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*$/i;
const RMOD_CHIPS=['+1','+2','+5','−1','−2','−5','+1d4','+1d6'];
const RMS={cfg:null,modo:'n',f:null,ml:[]};

/* valida e normaliza "−2", "+1d4", "2+1d6"… → {ok, v:'+2' | '-2' | '+1d4' | ''} */
/* @variáveis nos bônus: +@int, -@for, @nivel, @meio, @treino, @luta, @car*2 … (as mesmas das macros) — resolvidas na ficha da rolagem */
function rmFichaAtual(){const aberto=id=>{const d=document.getElementById(id);return !!(d&&d.open)};
 if(aberto('magjan')&&typeof MJ!='undefined'&&MJ.f)return MJ.f;
 if(aberto('poddano')&&typeof PD!='undefined'&&PD.f)return PD.f;
 if(aberto('rolmod')&&RMS&&RMS.f)return RMS.f;
 return typeof cur=='function'?cur():null}
function rmResolve(s){s=String(s||'').replace(/[−–—]/g,'-');if(!s.includes('@'))return {txt:s,bad:[]};
 const f=rmFichaAtual();if(!f)return {txt:s,bad:['(sem ficha)']};
 try{const r=mcSubst(s,mcVars(f,derive(f)));return {txt:r.txt,bad:r.bad}}catch(e){return {txt:s,bad:['@']}}}
/* conta simples sem dados (ex.: 3*2, (3+1)/2) → inteiro (arredonda para baixo); null se não for conta */
function rmConta(t){t=String(t).replace(/\s+/g,'');if(!/^[\d+\-*\/().]+$/.test(t)||!/[*\/()]/.test(t))return null;
 try{const r=Function('"use strict";return ('+t+')')();return isFinite(r)?(r<0?Math.ceil(r):Math.floor(r)):null}catch(e){return null}}
function rmNorm(s){s=String(s||'').replace(/[−–—]/g,'-');
 if(s.includes('@')){const r=rmResolve(s);if(r.bad.length)return {ok:false,bad:r.bad};s=r.txt}
 s=s.replace(/\s+/g,'').replace(/\+-/g,'-').replace(/--/g,'+');
 const c=rmConta(s);if(c!==null)s=String(c);
 if(!s)return {ok:true,v:''};
 if(!RMOD_RX.test(s))return {ok:false};
 let ruim=false;s.replace(/(\d*)d(\d+)/gi,(m,n,l)=>{if((+n||1)>100||+l<1||+l>1000)ruim=true;return m});
 if(ruim)return {ok:false};
 return {ok:true,v:(/^[+-]/.test(s)?s:'+'+s).toLowerCase()}}

const rmV=id=>{const e=document.getElementById(id);return e?e.value:''};

/* ---- macros que somam na rolagem: pegam só as partes SEM d20 (bônus, dados extras). Rótulo “dano/dmg/crít” = bônus de dano ---- */
const RM_D20=/d20/i,RM_DANO=/dan|dmg|cr[ií]t/i;
function rmMacroPartes(f,m,cfg){let V={};try{V=mcVars(f,derive(f))}catch(e){}
 const b=[],d=[];
 mcParts(m.x,V).forEach(p=>{const ex=p.expr;if(!ex||RM_D20.test(ex))return;const n=rmNorm(ex);if(!n.ok||!n.v)return;
  const dn=!!p.label&&RM_DANO.test(norm(p.label));
  if(cfg.dano){if(dn||!p.label)b.push(n.v)}
  else if(dn){if(cfg.dbase!=null)d.push(n.v)}
  else b.push(n.v)});
 return {m,b:b.join(''),d:d.join('')}}
/* macros de CHAT (atalhos /def do chat, guardados em CH.alias): viram “macros” só com as partes sem d20; trechos de custo (-1 pv, -2 pm, -1 chi) viram o custo da macro */
function rmAliasMacro(f,k,txt){const m={id:'chat:'+k,n:'/'+k,chat:true,x:'',cpm:0,cpv:0,gc:[]},rest=[];
 String(txt||'').replace(/#[^;\n]*/g,'').replace(/\bca\d+\b/gi,'').split(/;|\n/).forEach(sg=>{sg=sg.trim();if(!sg)return;
  const c=typeof CH_CUSTO_RE!='undefined'?sg.match(CH_CUSTO_RE):null;
  if(c&&typeof chCustoLer=='function'){const r=chCustoLer(f,c[2].replace(/[-−–]/g,' '));if(r.ach&&!r.ruim.length){m.cpm+=r.c.pm;m.cpv+=r.c.pv;m.gc.push(...r.c.gc);if(c[1])rest.push(c[1]);return}}
  rest.push(sg)});
 m.x=rest.join(' ; ');return m}
function rmMacroLista(f,cfg){if(!f)return [];
 const fm=(Array.isArray(f.macros)?f.macros:[]).filter(m=>!(cfg.semCusto&&mcTemCusto(m))).map(m=>rmMacroPartes(f,m,cfg)).filter(x=>x.b||x.d);
 let cm=[];try{cm=typeof CH!='undefined'&&CH.alias?Object.entries(CH.alias).map(([k,v])=>rmAliasMacro(f,k,v)).filter(m=>!(cfg.semCusto&&mcTemCusto(m))).map(m=>rmMacroPartes(f,m,cfg)).filter(x=>x.b||x.d||mcTemCusto(x.m)):[]}catch(e){}
 return [...fm,...cm]}

/* texto de rolagem do chat com cada dado trocado pelo seu valor máximo: 2d6 → 12 · 1d20 → 20 · 3d20kh1 → 20 · 4d6dl1 → 18.
   Mexe só na fórmula de cada rolagem (depois do “:” e antes do “#”). Usado pela mini-ficha do VTT. */
function rmMaxTxt(tx){return String(tx).split(/;|\n/).map(seg=>{const hi=seg.indexOf('#'),cm=hi>=0?seg.slice(hi):'',b=hi>=0?seg.slice(0,hi):seg,ci=b.indexOf(':'),pre=ci>=0?b.slice(0,ci+1):'',ex=ci>=0?b.slice(ci+1):b;
 return pre+ex.replace(/(\d*)d(\d+)((?:k[hl]?\d+|d[hl]?\d+)*)/gi,(m,n,f,md)=>{n=+n||1;let kept=n;const k=md.match(/k[hl]?(\d+)/i);if(k)kept=Math.min(n,+k[1]);else{const d=md.match(/d[hl]?(\d+)/i);if(d)kept=Math.max(0,n-(+d[1]))}return String(kept*(+f))})+cm}).join(';')}

/* bloco “➕ Adicionar macro”: macros da ficha e macros de chat (compartilhado com a janela de lançar magia) */
function rmMacHTML(f,ml){if(!ml.length)return '';
 const it=x=>`<label class="rmck"><input type="checkbox" data-rmmac="${esc(x.m.id)}" data-rml><span><b>${esc(x.m.n)}</b> <code>${esc(((x.b||'')+(x.d?' ; dano '+x.d:'')).replace(/-/g,'−')||'só custo')}</code>${mcTemCusto(x.m)?` <small>· gasta ${esc(custoRotM(f,x.m))}</small>`:''}</span></label>`,
  a=ml.filter(x=>!x.m.chat),c=ml.filter(x=>x.m.chat);
 return `<details class="rmmac"><summary>➕ Adicionar macro (soma na rolagem)</summary>${a.length?`<div class="rmmg">Macros da ficha</div>${a.map(it).join('')}`:''}${c.length?`<div class="rmmg">Macros de chat <small>(atalhos /def)</small></div>${c.map(it).join('')}`:''}<small class="mut">Entram só os bônus e dados extras da macro (partes com d20 ficam de fora).</small></details>`}

function rmDlg(){let d=document.getElementById('rolmod');if(d)return d;
 d=document.createElement('dialog');d.id='rolmod';document.body.append(d);
 d.addEventListener('click',e=>{
  const ch=e.target.closest('[data-rmchip]'),md=e.target.closest('[data-rmm]'),ok=e.target.closest('[data-rm="ok"]');
  if(ch){const inp=document.getElementById('rm-b');inp.value=ch.dataset.rmchip=='x'?'':inp.value+ch.dataset.rmchip;inp.focus();rmPrev()}
  else if(md){RMS.modo=md.dataset.rmm;d.querySelectorAll('[data-rmm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rmm==RMS.modo));rmPrev()}
  else if(ok)rmOk()});
 const live=e=>{if(e.target.id=='rm-b'||e.target.id=='rm-d'||e.target.id=='rm-mx'||e.target.dataset.rml!==undefined)rmPrev()};
 d.addEventListener('input',live);d.addEventListener('change',live);
 d.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'){e.preventDefault();rmOk()}});
 return d}

/* lê o formulário: bônus (digitado + macros marcadas), vários d20, repetir dano */
function rmLe(){const c=RMS.cfg;
 const b=rmNorm(rmV('rm-b'));if(!b.ok)return {err:'⚠️ Use número ou dado, ex.: +2, −1, +1d4',foco:'rm-b'};
 const dn=c.dbase!=null?rmNorm(rmV('rm-d')):{ok:true,v:''};if(!dn.ok)return {err:'⚠️ Bônus de dano: use número ou dado, ex.: +2, +1d6',foco:'rm-d'};
 const ms=RMS.ml.filter(x=>{const i=document.querySelector('#rolmod [data-rmmac="'+x.m.id+'"]');return i&&i.checked});
 const bonus=rmNorm(b.v+ms.map(x=>x.b).join('')).v||'',dbonus=rmNorm(dn.v+ms.map(x=>x.d).join('')).v||'';
 const qt=id=>Math.max(2,Math.min(10,Math.round(+rmV(id))||2)),pr=rmV('rm-pr'),rr=rmV('rm-rr');
 return {bonus,dbonus,ms,pool:c.d20&&pr?{n:qt('rm-pn'),r:pr}:null,rep:c.dano&&rr?{n:qt('rm-rn'),r:rr}:null}}

function rmPrev(){const c=RMS.cfg,p=document.getElementById('rm-p');if(!c||!p)return;
 const L=rmLe();
 if(L.err){p.innerHTML='<span class="rmerr">'+L.err+'</span>';return}
 const crit=c.dano&&document.getElementById('rm-c').checked;
 let t=c.base+(L.bonus?L.bonus.replace(/-/g,'−'):'');
 if(L.pool)t=t.replace(/^1d20/,L.pool.n+'d20'+L.pool.r);
 else if(c.d20&&RMS.modo!='n')t+=' · '+RMODO_L[RMS.modo];
 if(crit)t+=` · crítico: dados da arma ×${c.critM}`;
 if(document.getElementById('rm-mx')&&document.getElementById('rm-mx').checked)t+=' · 🎯 valor máximo';
 if(L.rep)t+=` · rola ${L.rep.n}× e fica com o ${L.rep.r}`;
 if(c.dbase!=null)t+=' ; dano: '+c.dbase+(L.dbonus?L.dbonus.replace(/-/g,'−'):'');
 p.innerHTML='Vai rolar: <code>'+esc(t)+'</code>'}

function rmOk(){const c=RMS.cfg;if(!c)return;
 const L=rmLe();
 if(L.err){rmPrev();const i=document.getElementById(L.foco);if(i)i.focus();return}
 const o={bonus:L.bonus,obs:document.getElementById('rm-o').value.trim()};
 if(document.getElementById('rm-mx')&&document.getElementById('rm-mx').checked)o.max=true;
 if(c.dbase!=null)o.dbonus=L.dbonus;
 if(c.d20){o.modo=RMS.modo;if(L.pool){o.pool=L.pool;o.modo='n'}}
 if(c.dano){o.crit=document.getElementById('rm-c').checked;if(L.rep)o.rep=L.rep}
 if(L.ms.length&&RMS.f){const nomes=[];                              /* macros marcadas: gasta o custo delas (PM/PV/contadores) antes de rolar */
  for(const x of L.ms){const g=mcTemCusto(x.m)?mcCusto(RMS.f,x.m):'';if(g===false)return;nomes.push(x.m.n+(g?' ('+g+')':''))}
  o.obs=[o.obs,'macro: '+nomes.join(', ')].filter(Boolean).join(' · ');
  try{if(c.depois)c.depois();else if(typeof save=='function')save()}catch(e){}}
 RMS.cfg=null;rmDlg().close();c.run(o)}

/* cfg = {titulo, base:'1d20+5', d20:bool, dano:bool, crit:bool, critM:n, dbase:'1d8+3' (opcional: ataque+dano juntos,
   mostra o campo "bônus de dano" e devolve o.dbonus), run:o=>rolagem,
   f:ficha (p/ listar as macros; padrão = ficha aberta), semCusto:bool (esconde macros que gastam recursos), depois:()=>void (após gastar custo)}
   Devolve em o: bonus, dbonus, obs, modo, crit, pool:{n,r} (vários d20), rep:{n,r:'maior'|'menor'} (repetir dano).
   Com a janela desligada, rola direto (Shift/Alt+clique seguem valendo). */
function rmPedir(cfg){
 if(!RMOD.on)return cfg.run({});
 RMS.cfg=cfg;RMS.modo=rmodo();             /* já vem marcado o modo da barra, ou Shift/Alt do clique */
 RMS.f=cfg.f||(typeof cur=='function'?cur():null);RMS.ml=rmMacroLista(RMS.f,cfg);
 const d=rmDlg();{const t=document.getElementById('toast');if(t&&d.contains(t))document.body.append(t)}   /* o aviso pode ter sido movido para dentro da janela: não deixar o innerHTML apagá-lo */
 const pq=(id,v,mx)=>`<input id="${id}" data-rml type="number" min="2" max="${mx||10}" value="${v}" inputmode="numeric" aria-label="Quantidade">`;
 d.innerHTML=`<div class="topo"><h2>🎲 ${esc(cfg.titulo)}</h2><button data-fechar aria-label="Fechar">✕</button></div>
 <p class="rmbase">Base: <code>${esc(cfg.base)}</code></p>
 ${cfg.d20?`<div class="rmseg" role="group" aria-label="Modo do d20">${[['n','Normal'],['v','Vantagem'],['d','Desvantagem']].map(([k,l])=>`<button data-rmm="${k}" aria-pressed="${RMS.modo==k}">${l}</button>`).join('')}</div>
 <div class="rmpool"><label>🎲 Rolar vários d20<select id="rm-pr" data-rml><option value="">Só 1d20 (usa o modo acima)</option><option value="kh1">Pegar o melhor</option><option value="kl1">Pegar o pior</option><option value="dl1">Descartar o menor</option><option value="dh1">Descartar o maior</option></select></label><label>Qtd.${pq('rm-pn',2)}</label></div>`:''}
 <label class="fld">${cfg.dano?'Bônus de dano (número, dado ou @atributo)':cfg.dbase!=null?'Bônus no ataque (número, dado ou @atributo)':'Bônus / penalidade (número, dado ou @atributo)'}<input id="rm-b" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex.: +2, −1, +1d4"></label>
 <div class="rmchips">${RMOD_CHIPS.map(c=>`<button data-rmchip="${c}">${c}</button>`).join('')}<button data-rmchip="x" title="Limpar">limpar</button></div>
 ${cfg.dbase!=null?`<label class="fld">Bônus de dano (opcional — número, dado ou @atributo)<input id="rm-d" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex.: +2, +1d6"></label>`:''}
 ${cfg.dano?`<label class="rmck"><input type="checkbox" id="rm-c" ${cfg.crit?'checked':''}> Dano crítico (dados da arma ×${cfg.critM})</label>
 <div class="rmpool"><label>🔁 Rolar o dano várias vezes<select id="rm-rr" data-rml><option value="">Uma vez só</option><option value="maior">Ficar com o maior total</option><option value="menor">Ficar com o menor total</option></select></label><label>Vezes${pq('rm-rn',2)}</label></div>`:''}
 ${rmMacHTML(RMS.f,RMS.ml)}
 <label class="rmck"><input type="checkbox" id="rm-mx" data-rml> 🎯 Rolar o valor máximo possível (${cfg.d20?'d20 = 20 e ':''}todos os dados no máximo)</label>
 <label class="fld">Observação (opcional — aparece no detalhe da rolagem)<input id="rm-o" type="text" autocomplete="off" placeholder="ex.: Bênção, flanqueando, mira"></label>
 <p class="rmprev" id="rm-p"></p>
 <div class="acoes"><button class="pri" data-rm="ok">🎲 Rolar</button><button data-fechar>Cancelar</button></div>`;
 rmPrev();
 if(!d.open)d.showModal();
 if(matchMedia('(pointer:fine)').matches)setTimeout(()=>{const i=document.getElementById('rm-b');if(i)i.focus()},30)}

/* pontos de entrada usados pelos cliques da ficha (js/fichas/acoes.js) */
function rmTeste(titulo,mod,extra){
 rmPedir({titulo,base:'1d20'+(mod?sgn(mod):''),d20:true,run:o=>teste(titulo,mod,extra,o)})}
function rmAtacar(f,D,id){const w=D.atq.find(x=>x.id==id);if(!w)return;
 rmPedir({titulo:'Ataque: '+w.n,base:'1d20'+sgn(w.bAtq),d20:true,f,run:o=>atacar(f,D,id,o)})}
function rmDano(f,D,id,crit){const w=D.atq.find(x=>x.id==id);if(!w||!w.dano)return toast('Esta arma não tem dano definido');
 rmPedir({titulo:(crit?'Dano crítico: ':'Dano: ')+w.n,base:w.danoF,dano:true,crit,critM:w.critM,f,
  run:o=>dano(f,D,id,o.crit!=null?o.crit:crit,o)})}
