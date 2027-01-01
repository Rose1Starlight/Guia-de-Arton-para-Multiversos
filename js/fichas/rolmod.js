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
const RMOD_TERMO='(?:\\d*d\\d+'+DADO_SUF+'|\\d+)',RMOD_RX=new RegExp('^[+-]?'+RMOD_TERMO+'(?:[+-]'+RMOD_TERMO+')*$','i');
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
 return pre+ex.replace(new RegExp('(\\d*)d(\\d+)('+DADO_SUF+')','gi'),(m,n,f,md)=>{n=+n||1;let kept=n;const k=md.match(/k[hl]?(\d+)/i);if(k)kept=Math.min(n,+k[1]);else{const d=md.match(/d[hl]?(\d+)/i);if(d)kept=Math.max(0,n-(+d[1]))}return String(kept*(+f))})+cm}).join(';')}

/* bloco “➕ Adicionar macro”: macros da ficha e macros de chat (compartilhado com a janela de lançar magia) */
function rmMacHTML(f,ml){if(!ml.length)return '';
 const it=x=>`<label class="rmck"><input type="checkbox" data-rmmac="${esc(x.m.id)}" data-rml><span><b>${esc(x.m.n)}</b> <code>${esc(((x.b||'')+(x.d?' ; dano '+x.d:'')).replace(/-/g,'−')||'só custo')}</code>${mcTemCusto(x.m)?` <small>· gasta ${esc(custoRotM(f,x.m))}</small>`:''}</span></label>`,
  a=ml.filter(x=>!x.m.chat),c=ml.filter(x=>x.m.chat);
 return `<details class="rmmac"><summary>➕ Adicionar macro (soma na rolagem)</summary>${a.length?`<div class="rmmg">Macros da ficha</div>${a.map(it).join('')}`:''}${c.length?`<div class="rmmg">Macros de chat <small>(atalhos /def)</small></div>${c.map(it).join('')}`:''}<small class="mut">Entram só os bônus e dados extras da macro (partes com d20 ficam de fora).</small></details>`}

/* refaz a tabela (escolha de perícia) sem perder o que já está marcado */
function rmRefazTab(){const antes=new Map((RMS.tl||[]).map((l,i)=>{const c=document.querySelector('#rolmod [data-tabp="'+i+'"]');return [l.id,c&&c.checked]}));
 if(typeof save=='function')save();
 RMS.tl=TABP.linhas(RMS.f,RMS.cfg.tab).filter(l=>!(RMS.cfg.tab.sem||[]).includes(l.n));RMS.tl.forEach(l=>{if(antes.has(l.id))l.on=antes.get(l.id)});
 document.getElementById('rm-tab').innerHTML=TABP.html(RMS.tl,RMS.cfg.dano);rmPrev()}

function rmDlg(){let d=document.getElementById('rolmod');if(d)return d;
 d=document.createElement('dialog');d.id='rolmod';document.body.append(d);
 d.addEventListener('click',e=>{
  const mm=e.target.closest('[data-tabm]');
  if(mm){const inp=d.querySelector('[data-tabc="'+mm.dataset.tabm+'"]');inp.value=Math.max(0,(+inp.value||0)+ +mm.dataset.d);inp.dispatchEvent(new Event('input',{bubbles:true}));return}
  const add=e.target.closest('[data-taba]'),del=e.target.closest('[data-tabx]');
  if(add||del){const f=RMS.f,q=RMS.cfg.tab;
   (RMS.tl||[]).forEach((l,i)=>{const c=d.querySelector('[data-tabp="'+i+'"]');l.marc=c&&c.checked});
   const antes=new Map(RMS.tl.map(l=>[l.id,l.marc]));
   if(add){const n=rmV('tm-n').trim(),b=rmNorm(rmV('tm-b')),pm=Math.max(0,Math.round(num(rmV('tm-pm')))),p=Math.trunc(num(rmV('tm-p')));
    let esc=rmV('tm-e');if(p&&q.tipo=='atqdano')esc=esc=='atq'?'dano':q.chaveD;   /* passo mexe no dado: a linha é de dano */
    if(!n)return toast('Dê um nome à linha');if(!b.ok)return toast('Bônus: use número ou dado, ex.: +2, +1d6');
    (f.tabm||(f.tabm=[])).push({id:uid(),n,b:rmV('tm-b').trim(),p,pm,esc});['tm-n','tm-b'].forEach(i=>document.getElementById(i).value='');add.closest('details').open=false}
   else f.tabm=f.tabm.filter(x=>x.id!=del.dataset.tabx);
   save();RMS.tl=TABP.linhas(f,q);RMS.tl.forEach(l=>{if(antes.has(l.id))l.on=antes.get(l.id)});
   document.getElementById('rm-tab').innerHTML=TABP.html(RMS.tl,RMS.cfg.dano);rmPrev();return}
  const red=e.target.closest('[data-tabred]');
  if(red){delete (RMS.f.tabesc||{})[red.dataset.tabred];rmRefazTab();return}
  const tr=e.target.closest('#rm-tab tr');   /* clicar em qualquer ponto da linha marca/desmarca */
  if(tr&&!e.target.closest('input,select,button,label')){const c=tr.querySelector('[data-tabp]');if(c)c.click();return}
  const ch=e.target.closest('[data-rmchip]'),md=e.target.closest('[data-rmm]'),ok=e.target.closest('[data-rm="ok"]');
  if(ch){const inp=document.getElementById('rm-b');inp.value=ch.dataset.rmchip=='x'?'':inp.value+ch.dataset.rmchip;inp.focus();rmPrev()}
  else if(md){RMS.modo=md.dataset.rmm;d.querySelectorAll('[data-rmm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rmm==RMS.modo));rmPrev()}
  else if(ok)rmOk()});
 const live=e=>{if(e.target.id=='rm-b'||e.target.id=='rm-d'||e.target.id=='rm-mx'||e.target.dataset.rml!==undefined)rmPrev()};
 d.addEventListener('input',e=>{const c=e.target.dataset&&e.target.dataset.tabc;if(c===undefined)return;const l=RMS.tl[c];TABP.conta(l,e.target.value);
  d.querySelector('[data-tabp="'+c+'"]').checked=l.n2>0;const td=e.target.closest('td');td.childNodes.forEach(x=>{if(x.nodeType==3&&x.textContent.includes('='))x.textContent=' = '+(TABP.efeito(l)||'+0')+' '})});
 d.addEventListener('change',e=>{const s=e.target.dataset&&e.target.dataset.tabesc;if(s===undefined)return;const T=RMS.f.tabesc||(RMS.f.tabesc={}),p=T[s]||(T[s]=[]);p[+e.target.dataset.j]=e.target.value;for(let j=0;j<p.length;j++)p[j]=p[j]||'';rmRefazTab()});
 d.addEventListener('change',e=>{const i=e.target.dataset&&e.target.dataset.tmx;if(i===undefined||!RMS.f)return;const l=RMS.tl[i],S=RMS.f.tabmx||(RMS.f.tabmx={});
  if(e.target.checked==rmXAuto(l,rmMarcadas()))delete S[l.id];else S[l.id]=e.target.checked;if(typeof save=='function')save()});
 d.addEventListener('change',e=>{const i=e.target.dataset&&e.target.dataset.tabo;if(i===undefined)return;const c=d.querySelector('[data-tabp="'+i+'"]');if(c)c.checked=true});
 d.addEventListener('input',e=>{if(e.target.dataset.tmx===undefined)live(e)});d.addEventListener('change',live);
 d.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'){e.preventDefault();if(e.target.id.startsWith('tm-'))return d.querySelector('[data-taba]').click();rmOk()}});
 return d}

/* com o seletor Ataque+dano / Só ataque / Só dano, a tabela mostra só as linhas que valem para o que será rolado */
const rmVis=l=>!(RMS.cfg&&RMS.cfg.adSeg)?true:RMS.ad=='dano'?!!(l.soDano||l.leva||l.levaTipo||l.opsD):RMS.ad=='atq'?!l.soDano:true;
function rmFiltraTab(){(RMS.tl||[]).forEach((l,i)=>{const e=document.querySelector('#rolmod [data-tabp="'+i+'"]');const tr=e&&e.closest('tr');if(tr)tr.hidden=!rmVis(l)})}

/* linha com vantagem marcada: vira Vantagem; se a pessoa escolheu Desvantagem, uma anula a outra */
const rmModo=tl=>tl.some(l=>l.vant)&&!(RMS.cfg&&RMS.cfg.adSeg&&RMS.ad=='dano')?(RMS.modo=='d'?'n':'v'):RMS.modo;
/* RD ignorada pelas linhas marcadas: soma os pontos; 'toda' = 999 */
const rmIg=tl=>Math.min(999,tl.reduce((a,l)=>a+(l.ig=='toda'?999:l.ig||0),0));
/* lê “ignora 10 de RD” / “ignora toda a RD” do texto de uma rolagem */
const rmIgTx=s=>/ignora toda a RD/.test(s)?999:[...String(s).matchAll(/ignora (\d+) (?:pontos? )?de RD/g)].reduce((a,m)=>a+ +m[1],0);
/* rerrolar (chat/VTT): “r2” no primeiro grupo de dados, que é o da arma */
const rmRR=(s,n)=>n?String(s).replace(/\d*d\d+/,m=>m+'r'+n):s;

/* dados que multiplicam no crítico: vale a escolha salva na ficha; sem escolha, o que um poder marcado mandar (mx) */
const rmXAuto=(l,tl)=>tl.some(y=>y.mx&&norm(y.mx)==norm(l.n));
const rmXde=(l,tl)=>{const s=((RMS.f&&RMS.f.tabmx)||{})[l.id];return s!==undefined?s:rmXAuto(l,tl)};
const rmMarcadas=()=>(RMS.tl||[]).filter((l,i)=>{const e=document.querySelector('#rolmod [data-tabp="'+i+'"]');return e&&e.checked&&rmVis(l)});
function rmSeparaDados(v){const dados=[],resto=String(typeof v=='number'?(v>0?'+':'')+(v||''):v||'').replace(new RegExp('[+-]?\\d*d\\d+'+DADO_SUF,'gi'),m=>{dados.push(/^[+-]/.test(m)?m:'+'+m);return ''});return {dados:dados.join(''),resto}}

/* lê o formulário: bônus (digitado + macros marcadas), vários d20, repetir dano */
function rmLe(){const c=RMS.cfg;
 const b=rmNorm(rmV('rm-b'));if(!b.ok)return {err:'⚠️ Use número ou dado, ex.: +2, −1, +1d4',foco:'rm-b'};
 const dn=c.dbase!=null?rmNorm(rmV('rm-d')):{ok:true,v:''};if(!dn.ok)return {err:'⚠️ Bônus de dano: use número ou dado, ex.: +2, +1d6',foco:'rm-d'};
 const ms=RMS.ml.filter(x=>{const i=document.querySelector('#rolmod [data-rmmac="'+x.m.id+'"]');return i&&i.checked});
 const tl=(RMS.tl||[]).filter((l,i)=>{const e=document.querySelector('#rolmod [data-tabp="'+i+'"]');return e&&e.checked&&rmVis(l)});
 const el=(a,i)=>document.querySelector('#rolmod ['+a+'="'+i+'"]');
 tl.forEach(l=>{const i=RMS.tl.indexOf(l);
  if(l.cont){const e=el('data-tabc',i);TABP.conta(l,e&&e.value);if(l.atq&&l.ids.length>1)l.dbonus=l.bonus}
  if(!l.ops)return;const e=el('data-tabo',i);l.sel=e?+e.value:0;const o=l.ops[l.sel];l.bonus=o.v;l.pm=o.pm;l.leva=o.dano;
  if(l.opsD)l.dbonus=l.opsD[Math.min(l.sel,l.opsD.length-1)].v});
 /* separa o que vai no d20 do que vai no dano (no VTT os dois saem juntos) */
 let xd='';   /* dados que multiplicam no crítico, fora do bônus comum */
 const tx=v=>typeof v=='string'?v:v?(v>0?'+':'')+v:'';
 const sx=(l,v)=>{if(tl.some(y=>y.sub==l.n))v=rmSeparaDados(v).resto;   /* dados trocados por outra linha */
  if(!rmXde(l,tl))return tx(v);const p=rmSeparaDados(v);xd+=p.dados;return p.resto};
 const dano2=l=>l.soDano?l.bonus:l.atq?(l.levaTipo?l.leva:l.cont||l.ids.length>1?(l.dbonus!==undefined?l.dbonus:''):''):'';
 const tb=tl.filter(l=>!l.soDano).map(l=>c.dano?sx(l,l.bonus):tx(l.bonus)).join(''),td=tl.map(l=>sx(l,dano2(l))).join('');
 const bonus=rmNorm(b.v+tb+ms.map(x=>x.b).join('')).v||'',dbonus=rmNorm(dn.v+td+ms.map(x=>x.d).join('')).v||'';
 const qt=id=>Math.max(2,Math.min(10,Math.round(+rmV(id))||2)),pr=rmV('rm-pr'),rr=rmV('rm-rr');
 return {bonus,dbonus,xd:c.adSeg&&RMS.ad=='atq'?'':xd,ms,tl,pool:c.d20&&pr?{n:qt('rm-pn'),r:pr}:null,rep:c.dano&&rr?{n:qt('rm-rn'),r:rr}:null}}

function rmPrev(){const c=RMS.cfg,p=document.getElementById('rm-p');if(!c||!p)return;
 {const m=rmMarcadas();(RMS.tl||[]).forEach((l,i)=>{const e=document.querySelector('#rolmod [data-tmx="'+i+'"]');if(e)e.checked=rmXde(l,m)})}
 const L=rmLe();
 if(L.err){p.innerHTML='<span class="rmerr">'+L.err+'</span>';return}
 if(c.adSeg&&RMS.ad=='dano'){p.innerHTML='Vai rolar só o dano: <code>'+esc(pas(c.dbase)+(L.dbonus?L.dbonus.replace(/-/g,'−'):'')+L.xd)+'</code>'+(L.xd?' · multiplica no crítico: <code>'+esc(L.xd)+'</code>':'');return}
 const crit=c.dano&&document.getElementById('rm-c').checked;
 const ps=L.tl.reduce((a,l)=>a+(l.passo||0),0),pas=s=>ps&&typeof passoDano=='function'?passoDano(s,ps):s;   /* mostra o dado já com os passos */
 let t=(c.dano?pas(c.base):c.base)+(L.bonus?L.bonus.replace(/-/g,'−'):'')+(c.dano?L.xd:'');
 if(L.pool)t=t.replace(/^1d20/,L.pool.n+'d20'+L.pool.r);
 else if(c.d20){const md=rmModo(L.tl);if(md!='n')t+=' · '+RMODO_L[md]}
 if(crit)t+=` · crítico: dados da arma ×${c.critM}`;
 if(document.getElementById('rm-mx')&&document.getElementById('rm-mx').checked)t+=' · 🎯 valor máximo';
 if(L.rep)t+=` · rola ${L.rep.n}× e fica com o ${L.rep.r}`;
 if(c.dbase!=null&&!(c.adSeg&&RMS.ad=='atq'))t+=' ; dano: '+pas(c.dbase)+(L.dbonus?L.dbonus.replace(/-/g,'−'):'');
 if(L.xd&&!c.dano&&c.dbase!=null)t+=L.xd;
 p.innerHTML='Vai rolar: <code>'+esc(t)+'</code>'+(L.xd?' · multiplica no crítico: <code>'+esc(L.xd)+'</code>':'')}

function rmOk(){const c=RMS.cfg;if(!c)return;
 const L=rmLe();
 if(L.err){rmPrev();const i=document.getElementById(L.foco);if(i)i.focus();return}
 const o={bonus:L.bonus,xd:L.xd,obs:document.getElementById('rm-o').value.trim()};if(c.adSeg)o.ad=RMS.ad;
 if(document.getElementById('rm-mx')&&document.getElementById('rm-mx').checked)o.max=true;
 if(c.dbase!=null)o.dbonus=L.dbonus;
 o.rr=Math.max(0,...L.tl.map(l=>l.rr||0));o.ig=rmIg(L.tl);
 if(c.d20){o.modo=RMS.modo;if(L.pool){o.pool=L.pool;o.modo='n'}else o.modo=rmModo(L.tl)}
 if(c.dano){o.crit=document.getElementById('rm-c').checked;if(L.rep)o.rep=L.rep}
 if((RMS.tl||[]).length&&RMS.f){
  const pm=L.tl.reduce((a,l)=>a+(l.cont&&!l.n2?0:l.pm||0),0),pmM=L.ms.reduce((a,x)=>a+num(x.m.cpm),0);
  if(pm){if(pm+pmM>recDisp(RMS.f.pm))return toast('PM insuficientes');
   const g=mcCusto(RMS.f,{n:'Tabela',cpm:pm});if(g===false)return;o.pmTab=g;if(c.depois)c.depois()}
  const m=RMS.f.tabp||(RMS.f.tabp={}),N=RMS.f.tabn||(RMS.f.tabn={});
  RMS.tl.forEach(l=>{if(!rmVis(l))return;const on=L.tl.includes(l),ids=l.ids||[l.id];
   if(l.cont){const e=document.querySelector('#rolmod [data-tabc="'+RMS.tl.indexOf(l)+'"]');TABP.conta(l,e&&e.value);
    const g0=N[l.n]||{};N[l.n]={n:l.n2,pago:!!(l.n2&&!l.uso&&(g0.pago||on&&l.custo))};ids.forEach(id=>m[id]=on);return}
   ids.forEach(id=>{if(!l.cena){m[id]=on;return}
    if(!on)delete m[id];else m[id]=l.ops?(l.ops[l.sel].k!==undefined?l.ops[l.sel].k:l.sel):true})});
  if(L.tl.some(l=>l.n=='Jogada Decisiva'))(RMS.f.pexdia||(RMS.f.pexdia={})).jd=1;
  /* linhas-gatilho: executam o efeito uma vez por nome */
  {const feitos=new Set();for(const l of L.tl){if(!l.faz||feitos.has(l.n))continue;feitos.add(l.n);try{l.faz(RMS.f,l)}catch(e){console.warn(e)}}}
  o.passo=L.tl.reduce((a,l)=>a+(l.passo||0),0);o.ame=L.tl.reduce((a,l)=>a+l.ame,0);o.mult=L.tl.reduce((a,l)=>a+l.mult,0);
  if(L.tl.length)o.obs=[o.obs,L.tl.map(l=>l.n+' '+TABP.efeito(l)).join(' · '),o.pmTab?'gasto: '+o.pmTab:''].filter(Boolean).join(' · ');
  if(typeof BRB=='object')try{derive(RMS.f)}catch(e){}
  if(typeof save=='function')save()}
 if(RMS.f&&c.tab&&c.tab.w){const P=RMS.f.tabpend||(RMS.f.tabpend={}),w=c.tab.w.id;   /* bônus de dano pago no ataque */
  delete P[w];L.tl.forEach(l=>{if(c.tab.tipo=='atq'&&l.leva&&!l.atq)(P[w]||(P[w]={}))[l.n]=l.leva});if(typeof save=='function')save()}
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
 RMS.cfg=cfg;RMS.modo=rmodo();RMS.ad=cfg.adSeg?(cfg.ad||'ambos'):undefined;             /* já vem marcado o modo da barra, ou Shift/Alt do clique */
 RMS.f=cfg.f||(typeof cur=='function'?cur():null);RMS.ml=rmMacroLista(RMS.f,cfg);
 RMS.tl=cfg.tab&&!cfg.semCusto?TABP.linhas(RMS.f,cfg.tab).filter(l=>!(cfg.tab.sem||[]).includes(l.n)):[];
 const d=rmDlg();{const t=document.getElementById('toast');if(t&&d.contains(t))document.body.append(t)}   /* o aviso pode ter sido movido para dentro da janela: não deixar o innerHTML apagá-lo */
 const pq=(id,v,mx)=>`<input id="${id}" data-rml type="number" min="2" max="${mx||10}" value="${v}" inputmode="numeric" aria-label="Quantidade">`;
 /* cabeçalho e botões ficam fixos; só o meio rola. O que se usa pouco vai em “Mais opções” */
 d.innerHTML=`<div class="topo"><h2>🎲 ${esc(cfg.titulo)}</h2><code class="rmbase" title="Base da rolagem">${esc(cfg.base)}</code><button data-fechar aria-label="Fechar">✕</button></div>
 <div class="rmcorpo">
 ${cfg.adSeg?`<div class="rmseg rmad" role="group" aria-label="O que rolar">${[['ambos','Ataque + dano'],['atq','Só ataque'],['dano','Só dano']].map(([k,l])=>`<button type="button" data-rmad="${k}" aria-pressed="${RMS.ad==k}">${l}</button>`).join('')}</div>`:''}
 ${cfg.d20?`<div class="rmseg" role="group" aria-label="Modo do d20">${[['n','Normal'],['v','Vantagem'],['d','Desvantagem']].map(([k,l])=>`<button data-rmm="${k}" aria-pressed="${RMS.modo==k}">${l}</button>`).join('')}</div>`:''}
 <label class="fld">${cfg.dano?'Bônus de dano':cfg.dbase!=null?'Bônus no ataque':'Bônus / penalidade'}<input id="rm-b" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="número, dado ou @atributo"></label>
 <div class="rmchips">${RMOD_CHIPS.map(c=>`<button data-rmchip="${c}">${c}</button>`).join('')}<button data-rmchip="x" title="Limpar" aria-label="Limpar">⌫</button></div>
 ${cfg.dbase!=null?`<label class="fld">Bônus de dano<input id="rm-d" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex.: +2, +1d6"></label>`:''}
 ${cfg.dano?`<label class="rmck"><input type="checkbox" id="rm-c" ${cfg.crit?'checked':''}> Dano crítico (dados da arma ×${cfg.critM})</label>`:''}
 <div id="rm-tab">${TABP.html(RMS.tl,RMS.cfg.dano)}</div>
 <details class="rmmac rmmais"><summary>⚙️ Mais opções</summary>
 ${cfg.d20?`<div class="rmpool"><label>🎲 Rolar vários d20<select id="rm-pr" data-rml><option value="">Só 1d20 (usa o modo acima)</option><option value="kh1">Pegar o melhor</option><option value="kl1">Pegar o pior</option><option value="dl1">Descartar o menor</option><option value="dh1">Descartar o maior</option></select></label><label>Qtd.${pq('rm-pn',2)}</label></div>`:''}
 ${cfg.dano?`<div class="rmpool"><label>🔁 Rolar o dano várias vezes<select id="rm-rr" data-rml><option value="">Uma vez só</option><option value="maior">Ficar com o maior total</option><option value="menor">Ficar com o menor total</option></select></label><label>Vezes${pq('rm-rn',2)}</label></div>`:''}
 <label class="rmck"><input type="checkbox" id="rm-mx" data-rml> 🎯 Valor máximo (${cfg.d20?'d20 = 20 e ':''}todos os dados)</label>
 <label class="fld">Observação<input id="rm-o" type="text" autocomplete="off" placeholder="aparece no detalhe da rolagem"></label>
 ${cfg.tab&&RMS.f&&!cfg.semTabela?TABP.form(cfg.tab):''}
 ${rmMacHTML(RMS.f,RMS.ml)}
 </details>
 </div>
 <div class="rmpe"><p class="rmprev" id="rm-p" aria-live="polite"></p>
 <div class="acoes"><button data-fechar>Cancelar</button><button class="pri" data-rm="ok">🎲 Rolar</button></div></div>`;
 if(cfg.adSeg)d.querySelectorAll('[data-rmad]').forEach(b=>b.onclick=()=>{RMS.ad=b.dataset.rmad;d.querySelectorAll('[data-rmad]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rmad==RMS.ad));rmFiltraTab();rmPrev()});
 rmFiltraTab();
 rmPrev();
 if(!d.open)d.showModal();
 if(matchMedia('(pointer:fine)').matches)setTimeout(()=>{const i=document.getElementById('rm-b');if(i)i.focus()},30)}

/* pontos de entrada usados pelos cliques da ficha (js/fichas/acoes.js) */
function rmTeste(titulo,mod,extra){
 const p=PER.find(x=>x[1]==titulo)||(typeof skillList=='function'&&cur()?skillList(cur()).map(x=>[x.k,x.l]).find(x=>x[1]==titulo):null);
 rmPedir({titulo,base:'1d20'+(mod?sgn(mod):''),d20:true,tab:p?{tipo:'teste',sk:p[0],chave:p[0],nome:titulo}:{tipo:'teste',sk:'',chave:titulo,nome:titulo},run:o=>teste(titulo,mod,extra,o)})}
/* ajusta margem de ameaça / multiplicador da arma só nesta rolagem */
const rmArma=(D,id,o)=>({...D,atq:D.atq.map(x=>x.id==id?rmAjusta(x,o):x)});
/* VTT: dados extras vão numa parte “extra:” à parte, que o crítico não multiplica (mesma regra da ficha) */
function rmDanoVTT(base,dbonus,fixo,xd,o){   /* xd: dados que o crítico multiplica, vão dentro da própria linha “dano:” */
 const dados=[],flat=String(dbonus||'').replace(new RegExp('[+-]\\d*d\\d+'+DADO_SUF,'gi'),m=>{dados.push(m);return ''});
 const ig=o&&o.ig?' # '+(o.ig>=999?'ignora toda a RD':'ignora '+o.ig+' de RD'):'';
 return `dano: ${rmRR(base,o&&o.rr)}${flat}${fixo||''}${xd||''}${ig}`+(dados.length?` ; extra: ${dados.join('').replace(/^\+/,'')}${ig}`:'')}
const rmAjusta=(x,o)=>({...x,critA:x.critA-(o.ame||0),critM:x.critM+(o.mult||0),...(o.passo&&typeof passoDano=='function'?{danoF:passoDano(x.danoF,o.passo)}:{})});
function rmAtacar(f,D,id){const w=D.atq.find(x=>x.id==id);if(!w)return;
 rmPedir({titulo:'Ataque: '+w.n,base:'1d20'+sgn(w.bAtq),d20:true,f,tab:{tipo:'atq',w,chave:'atq:'+id},run:o=>atacar(f,rmArma(D,id,o),id,o)})}
function rmDano(f,D,id,crit){const w=D.atq.find(x=>x.id==id);if(!w||!w.dano)return toast('Esta arma não tem dano definido');
 rmPedir({titulo:(crit?'Dano crítico: ':'Dano: ')+w.n,base:w.danoF,dano:true,crit,critM:w.critM,f,tab:{tipo:'dano',w,chave:'dano:'+id},
  run:o=>dano(f,rmArma(D,id,o),id,o.crit!=null?o.crit:crit,o)})}
