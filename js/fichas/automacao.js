/* =====================================================================
   AUTOMAÇÃO — efeitos ligados a poderes, magias, itens e parceiros
   Cada fonte (poder f.pod, magia f.mag, item f.inv, parceiro f.parc) pode ter:
     o.au = [{alvo, v, esc?, q?, org?}]   lista de efeitos  (org = texto livre: de onde vem o efeito)
        alvo = mesmos alvos da aba Efeitos (+ crit, critm, passo)
        v    = número ou fórmula
        esc  = (só alvos de arma: atk, dano, crit, critm, passo) a quem se aplica:
                 'all' (padrão: todas as armas) · 'luta' · 'pont' · 'nat' (só armas naturais, f.natural) · 'self' (só o item dono do efeito)
                 · 'i:<id do item>' (uma arma específica; 'i:des' = Desarmado)
        q    = (só itens) quando o efeito vale:
                 'p' passivo (sempre, mesmo na mochila) · 'e' só empunhado/vestido/em uso
                 Padrão: armas, armaduras e escudos → 'e'; demais itens → 'p'.
     o.on = false         desliga a fonte inteira (padrão: ligada)
   Efeito “Concede um poder”: {alvo:'grant', gn:'Nome do poder'}. Enquanto o efeito estiver ativo, auGrantSync() mantém esse poder
   na aba Poderes (cópia do catálogo, ou um poder em branco se o nome não existir lá), com  gr:'<fonte>:<nome>'  e a origem
   or:'via <fonte>'. Se o efeito é removido ou a fonte desligada/apagada, o poder concedido some junto.
   O valor aceita número ou fórmula com @nivel @meio @treino @for @des @con @int @sab @car
   (atributos já com base + racial + temp + bônus de efeitos de atributo), @pn (nível do parceiro: 1 a 3) e + − * / ( )
   — ex.: @nivel, @meio+1, @car*2, @nivel/2 (arredonda p/ baixo).
   efSoma() (base.js) soma os efeitos “gerais”; derive() (base.js) soma por arma os efeitos com escopo.

   Alvo “Perícias de <atributo>” (satr:for … satr:car): bônus ou penalidade em TODAS as perícias baseadas naquele atributo
   (o atributo escolhido na coluna “Atr” da perícia, mais os atributos extras “+” dela) — ex.: −2 em perícias de Carisma, +1 em perícias de Destreza.

   Alvos de arma:
     crit   margem de ameaça: +1 muda 19 para 18 (negativo piora; limite 2 a 20)
     critm  multiplicador de crítico: +1 muda x2 para x3
     passo  passos de dano do dado da arma (Tabela 3-2 do livro, PASSOS_T abaixo): +1 muda 1d8 para 1d10
   ===================================================================== */
const AU_TIPO={pod:'Poder',mag:'Magia',inv:'Item',parc:'Parceiro'};
const AU_LISTA={pod:f=>f.pod,mag:f=>f.mag,inv:f=>f.inv,parc:f=>f.parc||[]};
const fontes=f=>Object.keys(AU_LISTA).flatMap(t=>AU_LISTA[t](f).map(o=>({t,o})));
const fNome=o=>o.nome||o.n||'(sem nome)';
const AU_EQ=['arma','armadura','escudo'];
const AU_ARMA=new Set(['atk','dano','crit','critm','passo','mxcrit']);
/* “Dados multiplicam no crítico”: não soma número; gn = poder/linha cujos dados multiplicam, cnd = condição (vazia = sempre) */
const AU_MX='mxcrit';
/* dados de um poder/magia/item da ficha, lidos da descrição (“+1d4 …” ou “2d6 pontos de dano”). Só o dado base: não acompanha o nível */
function auMxAlvo(f,nome){const k=norm(String(nome||'').trim());if(!k)return null;const x=fontes(f).find(y=>norm(fNome(y.o))==k);if(!x)return null;
 const d=String(x.o.d||''),m=d.match(/\+(\d+d\d+)/)||d.match(/(\d+d\d+)\s+(?:pontos?\s+de\s+)?dano/i);
 return {o:x.o,dados:m?'+'+m[1]:''}}
/* a fonte já tem a conta feita pela automação? (só marcar dados no crítico não conta) */
const auCalcula=o=>!!(o.au&&o.au.some(e=>e.alvo!=AU_MX));
/* PASSOS DE DANO — Tabela 3-2: Dano de Armas (livro). Cada linha: [formas do dado “Normal”, [−2, −1, Normal, +1, +2, +3 passos]].
   O dado da arma é procurado na coluna Normal (1d12, 2d6 e 3d4 estão na mesma linha; 1d8 e 2d4 também). Um dado que só
   aparece em outras colunas (1d2, 3d6, 4d8…) anda a partir de onde aparece. Vários passos = um passo de cada vez. Máximo 4d12, mínimo 1. */
const PASSOS_T=[
 [['1d3'],['1','1d2','1d3','1d4','1d6','1d8']],
 [['1d4'],['1d2','1d3','1d4','1d6','1d8','1d10']],
 [['1d6'],['1d3','1d4','1d6','1d8','1d10','1d12']],
 [['1d8','2d4'],['1d4','1d6','1d8','1d10','1d12','3d6']],
 [['1d10'],['1d6','1d8','1d10','1d12','3d6','4d6']],
 [['1d12','2d6','3d4'],['1d8','1d10','1d12','3d6','4d6','4d8']],
 [['2d8'],['1d10','2d6','2d8','3d8','4d8','4d10']],
 [['2d10'],['2d6','2d8','2d10','3d10','4d10','4d12']]];
function passo1(k,dir){
 const L=PASSOS_T.find(([ks])=>ks.includes(k));if(L)return L[1][2+dir];
 let b=null;PASSOS_T.forEach(([,c])=>c.forEach((v,j)=>{if(v==k&&(!b||(dir>0?j<b.j:j>b.j)))b={c,j}}));
 return b?b.c[clamp(b.j+dir,0,5)]:k}
/* sobe/desce n passos no primeiro dado da expressão: passoDano('1d8+2',1) → '1d10+2'; dado fora da tabela não muda */
function passoDano(s,n){n=Math.trunc(n)||0;s=String(s||'');if(!n)return s;
 const m=s.match(/(\d+)d(\d+)/);if(!m)return s;let k=m[1]+'d'+m[2];const dir=n>0?1:-1;
 for(let i=0;i<Math.abs(n);i++)k=passo1(k,dir);
 return s.replace(m[0],k)}
/* modo de ativação de um efeito: 'p' passivo · 'e' só empunhado/vestido */
const efModoPad=(t,o)=>t=='inv'&&AU_EQ.includes(o.tipo)?'e':'p';
const efModo=(t,o,e)=>t=='inv'&&(e.q=='e'||e.q=='p')?e.q:efModoPad(t,o);
const autAtivo=(t,o)=>o.on!==false&&(t!='inv'||!AU_EQ.includes(o.tipo)||!!o.eq);   // (legado) fonte inteira
const autAtivoEf=(t,o,e)=>o.on!==false&&(efModo(t,o,e)!='e'||!!o.eq);
const efModoRot=o=>o.tipo=='arma'?'empunhada':AU_EQ.includes(o.tipo)?'vestida':'equipado (em uso)';

/* ---------- efeito “Concede um poder” ---------- */
const AU_GR='grant';
/* mantém em f.pod os poderes concedidos pelos efeitos ativos; devolve true se algo mudou (quem chama salva) */
function auGrantSync(f){
 if(!f||!Array.isArray(f.pod))return false;
 const want=new Map();
 fontes(f).forEach(({t,o})=>{if(o.on===false||!(o.au&&o.au.length))return;
  o.au.forEach(e=>{const nm=String(e.gn||'').trim();if(e.alvo!=AU_GR||!nm||!autAtivoEf(t,o,e))return;
   const k=t+':'+o.id+':'+norm(nm);if(!want.has(k))want.set(k,{nm,org:'via '+fNome(o)+(e.org?' ('+e.org+')':'')})})});
 let mud=false;const n0=f.pod.length;
 f.pod=f.pod.filter(p=>!p.gr||want.has(p.gr));if(f.pod.length!=n0)mud=true;
 want.forEach((w,k)=>{
  const ex=f.pod.find(p=>p.gr==k);
  if(ex){if((!ex.or||/^via /.test(ex.or))&&ex.or!=w.org){ex.or=w.org;mud=true}return}
  if(f.pod.some(p=>norm(p.n)==norm(w.nm)))return;   /* a ficha já tem esse poder: não duplica */
  const src=((typeof CAT=='function'&&CAT().pod)||[]).find(p=>norm(p.n)==norm(w.nm));
  const np=src?{...JSON.parse(JSON.stringify(src)),id:uid()}:{id:uid(),n:w.nm,c:0,e:'passive',d:'',f:'Concedido por automação',t:'custom',s:''};
  delete np.auto;delete np.cx;np.gr=k;np.or=w.org;f.pod.push(np);mud=true});
 return mud}
function efBase(f,at){const nivel=f.classes.reduce((a,c)=>a+(+c.niv||0),0),B={nivel,meio:Math.floor(nivel/2),treino:nivel>14?6:nivel>6?4:2,patamar:nivel>=17?3:nivel>=11?2:nivel>=5?1:0,impar:Math.ceil(nivel/2),par:Math.floor(nivel/2)};
 ATR.forEach(([k])=>{const a=f.attr[k];B[k]=num(a.b)+num(a.r)+num(a.t)+(at?num(at[k]):0)});return B}
/* bônus de atributo vindos de efeitos (aba Efeitos, regras da raça/mesa e automação de poderes/itens…): {for:+2, con:+1…}.
   As fórmulas dos próprios efeitos de atributo usam só base+racial+temp (evita laço); todos os outros efeitos (PV, PM, Defesa…)
   enxergam o atributo já com esses bônus — assim “PV = @con” acompanha um “Atributo Constituição +2”. */
const efAtrDe=k=>String(k).startsWith('atr:')?String(k).slice(4):'';
function efAtrBonus(f){const T={},B0=efBase(f),add=(alvo,v)=>{const k=efAtrDe(alvo);if(k&&v)T[k]=(T[k]||0)+v};
 f.ef.forEach(e=>{if(e.on)add(e.alvo,num(e.v))});
 if(typeof rxEfeitos=='function'){const X={};try{rxEfeitos(f,X)}catch(err){}for(const k in X)add(k,X[k])}
 fontes(f).forEach(({t,o})=>{if(o.on===false||!(o.au&&o.au.length))return;
  const B2=t=='parc'?{...B0,pn:clamp(+o.niv||1,1,3)}:B0;
  o.au.forEach(e=>{if(efAtrDe(e.alvo)&&autAtivoEf(t,o,e))add(e.alvo,efVal(f,e.v,B2))})});
 return T}
function efVal(f,v,B){if(typeof v=='number')return isFinite(v)?v:0;let s=String(v??'').trim();if(!s)return 0;B=B||efBase(f,efAtrBonus(f));
 /* aceita acentos (@nível, @ímpar) e as frases “N por nível”, “N por nível ímpar/par” */
 s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d+)\s*(?:por|\/)\s*nivel(\s+(impar|par))?(?![a-z])/gi,(m,n,x,t)=>'('+n+')*@'+(t?t.toLowerCase():'nivel'));
 s=s.replace(/(\d+(?:[.,]\d+)?)\s*(?:por|\/)\s*patamar/gi,'($1)*@patamar');s=s.replace(/,/g,'.').replace(/[−–]/g,'-').replace(/@([a-z]+)/gi,(m,k)=>'('+(B[k.toLowerCase()]??0)+')');
 if(!/^[\d+\-*\/().\s]+$/.test(s))return 0;try{const r=Function('"use strict";return ('+s+')')();return isFinite(r)?(r<0?Math.ceil(r):Math.floor(r)):0}catch(e){return 0}}
const AU_L=Object.fromEntries(EFALVO);
/* atalhos “＋ Efeito…”: os fixos + um para cada CD extra da ficha */
const auPre=f=>[...AU_PRE,...cdLista(f).map(c=>['CD extra: '+cdNome(c),'cd:'+c.id,'1'])];
const AU_PRE=[['PV por nível','pv','@nivel'],['PM por nível','pm','@nivel'],['PV fixo','pv','5'],['PM fixo','pm','3'],['Defesa','def','2'],['Defesa = meio nível','def','@meio'],['RD','rd','2'],['Deslocamento (m)','desl','3'],['Testes de ataque','atk','1'],['Dano das armas','dano','2'],
 ['Margem de ameaça +1 (19 → 18)','crit','1'],['Multiplicador de crítico +1','critm','1'],['Passo de dano +1 (1d8 → 1d10)','passo','1'],
 ['CD de habilidades e magias','cd','1'],['Limite de PM por magia +1','limpm','1'],['Limite de PM por magia +2','limpm','2'],...ATR.map(a=>['Limite de PM por magia + '+a[1],'limpm','@'+a[0]]),['Todas as perícias','per','1'],['Resistências','res','2'],['Limite de carga','carga','5'],
 ...ATR.map(a=>['Atributo '+a[1]+' +1','atr:'+a[0],'1']),...ATR.map(a=>['Perícias de '+a[1]+' +1','satr:'+a[0],'1']),['Personalizado (escolha o alvo)','per','1'],['Concede um poder','grant',''],['Dados multiplicam no crítico','mxcrit','']];

/* efeitos ligados agora, já calculados: [{alvo,v,esc,n,t,o,e}] — esc já resolvido ('self' vira 'i:<id>') */
function efAtivos(f){const B0=efBase(f),B=efBase(f,efAtrBonus(f)),L=[];
 fontes(f).forEach(({t,o})=>{if(o.on===false||!(o.au&&o.au.length))return;
  o.au.forEach(e=>{if(e.alvo==AU_GR||e.alvo==AU_MX||!autAtivoEf(t,o,e))return;
   const Bx=efAtrDe(e.alvo)?B0:B,B2=t=='parc'?{...Bx,pn:clamp(+o.niv||1,1,3)}:Bx;
   let esc=e.esc||'all';if(esc=='self')esc=t=='inv'?'i:'+o.id:'all';
   if(!AU_ARMA.has(e.alvo))esc='all';
   L.push({alvo:e.alvo,v:efVal(f,e.v,B2),esc,n:fNome(o),t,o,e})})});
 return L}
/* a que armas um escopo se aplica (w = arma de derive().atq; sk = 'luta' | 'pont') */
const efEscCasa=(esc,w,sk)=>esc=='luta'?sk=='luta':esc=='pont'?sk=='pont':esc=='nat'?!!w.nat:String(esc).startsWith('i:')?esc.slice(2)==w.id:true;
function escRot(f,esc){if(!esc||esc=='all')return'';if(esc=='luta')return'corpo a corpo';if(esc=='pont')return'à distância';if(esc=='nat')return'armas naturais';
 if(esc=='i:des')return'Desarmado';const it=f.inv.find(x=>'i:'+x.id==esc);return it?it.n:'(item removido)'}

/* contribuições por alvo (e escopo): {chave:[{n,v}]} — chave = alvo ou alvo|escopo */
function autResumo(f){const R={},add=(alvo,esc,n,v)=>{if(!v&&v!==0)return;const k=esc&&esc!='all'?alvo+'|'+esc:alvo;(R[k]=R[k]||[]).push({n,v})};
 f.ef.forEach(e=>{if(e.on)add(e.alvo,'all',(e.n||'Efeito')+' (aba Efeitos)',num(e.v))});
 efAtivos(f).forEach(x=>add(x.alvo,x.esc,x.n+(x.e.org?' ('+x.e.org+')':''),x.v));return R}

/* ---------- aba ---------- */
function autEscOpts(f,t,o){
 const L=[['all','Todas as armas (geral)'],['luta','Só corpo a corpo (Luta)'],['pont','Só à distância (Pontaria)'],['nat','Só armas naturais']];
 if(t=='inv'&&o.tipo=='arma')L.push(['self','Só esta arma ('+o.n+')']);
 L.push(['i:des','Só Desarmado']);
 f.inv.filter(x=>x.tipo=='arma'&&!(t=='inv'&&x.id==o.id)).sort((a,b)=>AZ(a.n,b.n)).forEach(x=>L.push(['i:'+x.id,'Só: '+x.n]));
 return L}
function autEfHTML(t,o,e,i,B,f){
 const at=autAtivoEf(t,o,e),arma=AU_ARMA.has(e.alvo),dat=`data-t="${t}" data-id="${o.id}" data-i="${i}"`,Bx=efAtrDe(e.alvo)?efBase(f):B,B2=t=='parc'?{...Bx,pn:clamp(+o.niv||1,1,3)}:Bx;
 let escL='';
 if(arma){const L=autEscOpts(f,t,o),cur_=e.esc||'all';if(!L.some(x=>x[0]==cur_))L.push([cur_,'(item removido)']);
  escL=`<label class="aef2">Aplica-se a<select data-au="esc" ${dat} aria-label="Aplica-se a">${optsOf(L,cur_)}</select></label>`}
 let modoL='';
 if(t=='inv'){modoL=`<label class="aef2">Ativo quando<select data-au="q" ${dat} aria-label="Ativo quando">${optsOf([['p','Passivo (sempre, até na mochila)'],['e','Só '+efModoRot(o)]],efModo(t,o,e))}</select></label>`}
 if(e.alvo==AU_GR){const nm=String(e.gn||'').trim(),jaTem=nm&&!f.pod.some(p=>p.gr&&p.gr.startsWith(t+':'+o.id+':')&&norm(p.n)==norm(nm))&&f.pod.some(p=>norm(p.n)==norm(nm));
  return `<div class="aef${at?'':' off'}"><div class="aue"><b class="aegr" title="Este efeito coloca um poder na aba Poderes">🎁 Concede o poder</b>
  <input type="text" data-au="gn" ${dat} value="${esc(e.gn||'')}" list="dl-grant" placeholder="Nome do poder (catálogo ou livre)" aria-label="Poder concedido" maxlength="80">
  <span class="auv" title="${nm?(jaTem?'A ficha já tinha este poder; nada foi duplicado':'O poder aparece na aba Poderes'):'Informe o nome do poder'}">${!nm?'':jaTem?'já tem':'✓'}</span><button class="mini" data-a="audel" ${dat} aria-label="Remover efeito">✕</button></div>
  <div class="aue2"><label class="aef2 aorg">Origem do efeito<input type="text" data-au="org" ${dat} value="${esc(e.org||'')}" placeholder="opcional: aparece junto de “via ${esc(fNome(o))}”" aria-label="Origem do efeito" maxlength="80"></label></div>
  ${!at&&o.on!==false?`<small class="aoff">⏸ inativo: ${esc(o.n)} não está ${efModoRot(o)}</small>`:''}</div>`}
 if(e.alvo==AU_MX){const nomes=[...new Set([...(f.pod||[]).map(p=>p.n),...(typeof TABP!='undefined'?TABP.nomes:[]),...(f.tabm||[]).map(x=>x.n)])].sort((x,y)=>x.localeCompare(y,'pt'));
  const nm=String(e.gn||'').trim();
  return `<div class="aef${at?'':' off'}"><div class="aue"><b class="aegr" title="Os dados deste poder são multiplicados no acerto crítico">🎯 Dados no crítico</b>
  <input type="text" data-au="gn" ${dat} value="${esc(e.gn||'')}" list="dl-mx-${o.id}-${i}" placeholder="Nome do poder ou da linha da tabela" aria-label="Poder cujos dados multiplicam" maxlength="80"><datalist id="dl-mx-${o.id}-${i}">${nomes.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <span class="auv">${nm?'✓':''}</span><button class="mini" data-a="audel" ${dat} aria-label="Remover efeito">✕</button></div>
  <div class="aue2">${escL}${modoL}<label class="aef2 aorg">Dados<input type="text" data-au="dd" ${dat} value="${esc(e.dd||'')}" placeholder="${esc((auMxAlvo(f,nm)||{}).dados||'ex.: 1d6')} · só se a tabela não tiver a linha" aria-label="Dados da linha criada" maxlength="30"></label><label class="aef2 aorg">Só quando<input type="text" data-au="cnd" ${dat} value="${esc(e.cnd||'')}" placeholder="vazio = sempre · ex.: após mirar" aria-label="Condição" maxlength="80"></label></div>
  ${!at&&o.on!==false?`<small class="aoff">⏸ inativo: ${esc(o.n)} não está ${efModoRot(o)}</small>`:''}</div>`}
 return `<div class="aef${at?'':' off'}"><div class="aue"><select data-au="alvo" ${dat} aria-label="Alvo">${optsOf(alvosDe(f,e.alvo),e.alvo)}</select>
 <input type="text" data-au="v" ${dat} value="${esc(e.v)}" placeholder="1 ou @nivel" aria-label="Valor ou fórmula" title="Número ou fórmula: @nivel, @meio, @treino, @patamar (0 Iniciante, 1 Veterano, 2 Campeão, 3 Lenda), @for…@car${t=='parc'?', @pn (nível do parceiro)':''}">
 <span class="auv" title="Valor calculado agora">= ${sgn(efVal(f,e.v,B2))}</span><button class="mini" data-a="audel" ${dat} aria-label="Remover efeito">✕</button></div>
 <div class="aue2">${escL}${modoL}<label class="aef2 aorg">Origem do efeito<input type="text" data-au="org" ${dat} value="${esc(e.org||'')}" placeholder="ex.: Poção do Mago, Bênção de Lena, item da missão…" aria-label="Origem do efeito" maxlength="80"></label></div>
 ${!at&&o.on!==false?`<small class="aoff">⏸ inativo: ${esc(o.n)} não está ${efModoRot(o)}</small>`:''}</div>`}
function autFonteHTML(t,o,B,f){const eqb=t=='inv',ativo=o.on!==false,ak=t+':'+o.id,min=!!(UI.aucol&&UI.aucol[ak]),nef=(o.au||[]).length;
 return `<div class="au${ativo?'':' off'}${min?' min':''}" data-aid="${o.id}" data-ak="${esc(ak)}"><div class="auh"><button type="button" class="mini autg" data-autg="1" aria-expanded="${!min}" title="Minimizar / expandir esta automação" aria-label="Minimizar ou expandir">${min?'▸':'▾'}</button><label class="aut" title="Ligar/desligar todos os efeitos desta fonte"><input type="checkbox" data-au="on" data-t="${t}" data-id="${o.id}" ${ativo?'checked':''}> <b>${esc(fNome(o))}</b></label>
  <small>${AU_TIPO[t]}${eqb?' · '+(o.eq?'✓ '+efModoRot(o):'fora de uso'):''}</small><small class="aucnt">${nef} efeito${nef==1?'':'s'}</small>
  ${eqb?`<button class="mini${o.eq?' on':''}" data-a="ieq" data-id="${o.id}" title="${o.eq?'Tirar de uso':'Colocar em uso'}">${o.eq?'Tirar':'Usar'}</button>`:''}<span class="grow"></span>
  <select data-au="preset" data-t="${t}" data-id="${o.id}" aria-label="Adicionar efeito"><option value="">＋ Efeito…</option>${auPre(f).map((p,i)=>`<option value="${i}">${esc(p[0])}</option>`).join('')}</select></div>
  <div class="auc">${(o.au||[]).map((e,i)=>autEfHTML(t,o,e,i,B,f)).join('')||'<p class="dica" style="margin:4px 0 0">Sem efeitos. Use “＋ Efeito…”.</p>'}</div></div>`}
function autArmasHTML(D){
 const L=D.atq.filter(w=>w.mods.length||w.passos||w.critA!=w.critA0||w.critM!=w.critM0);
 return `<div class="card"><h3>Armas com a automação aplicada</h3><table class="ct"><tbody>${D.atq.map(w=>`<tr><th>${esc(w.n)}<small>${w.mods.length?w.mods.map(esc).join(' · '):'sem alterações'}</small></th><td><b>${esc(w.danoF||'—')}</b> · crít. ${w.critA<20?w.critA+'/':''}x${w.critM}<br><small>ataque ${sgn(w.bAtq)}</small></td></tr>`).join('')}</tbody></table>
 </div>`}
function autHTML(f,D){const B=efBase(f,efAtrBonus(f)),R=autResumo(f),F=fontes(f).filter(x=>x.t!='pz'&&x.t!='dm'),q=norm(UI.auq||''),todos=!!UI.auall||!!q;
 const match=x=>!q||norm(fNome(x.o)).includes(q),com=F.filter(x=>(x.o.au||[]).length&&match(x)),sem=F.filter(x=>!(x.o.au||[]).length&&match(x)).sort((a,b)=>AZ(fNome(a.o),fNome(b.o)));
 const AL=alvosDe(f),ord=k=>AL.findIndex(x=>x[0]==k.split('|')[0]),ordem=Object.keys(R).sort((a,b)=>ord(a)-ord(b)||(a<b?-1:1));
 return `<div class="main2"><div class="col">${contAutHTML(f)}<div class="card"><h3>Automação de poderes, magias, itens e parceiros</h3>
  <p class="dica">Dê efeitos a qualquer poder, magia, item ou parceiro da ficha: eles somam sozinhos em PV, PM, atributos, Defesa, RD, perícias, ataque, dano etc. Os alvos <b>Margem de ameaça</b>, <b>Multiplicador de crítico</b> e <b>Passo de dano</b> alteram as armas — escolha em <i>Aplica-se a</i> se vale para <b>todas</b> as armas ou só para <b>uma</b>. Em itens, <i>Ativo quando</i> define se o efeito vale <b>sempre</b> (passivo) ou só com o item <b>empunhado/vestido</b>. Fórmulas: <code>@nivel</code>, <code>@meio</code>, <code>@car</code>, <code>@nivel/2</code>${F.some(x=>x.t=='parc')?', <code>@pn</code> (nível do parceiro)':''}.</p>
  <datalist id="dl-grant">${[...new Set((CAT().pod||[]).map(p=>p.n))].sort((a,b)=>a.localeCompare(b,'pt',AZO)).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <div class="row aubar"><input type="search" id="auq" placeholder="Buscar poder, magia, item ou parceiro…" value="${esc(UI.auq||'')}" aria-label="Buscar fonte"><label class="chk"><input type="checkbox" id="auall" ${UI.auall?'checked':''}>mostrar também os sem automação</label><span class="grow"></span><button type="button" class="mini" data-autg="all" title="Abrir todas as automações da lista">▾ Expandir tudo</button><button type="button" class="mini" data-autg="none" title="Recolher todas as automações da lista">▸ Minimizar tudo</button></div>
  ${com.map(x=>autFonteHTML(x.t,x.o,B,f)).join('')||`<p class="dica">${F.length?'Nenhuma fonte com automação'+(q?' para essa busca':' ainda')+'. Marque “mostrar também os sem automação” ou busque pelo nome.':'Adicione poderes, magias, itens ou parceiros à ficha primeiro.'}</p>`}
  ${todos&&sem.length?`<div class="gh">Sem automação${sem.length>40?' (40 primeiros)':''}</div>${sem.slice(0,40).map(x=>autFonteHTML(x.t,x.o,B,f)).join('')}`:''}</div></div>
 <div class="col"><div class="card"><h3>Total automático por alvo</h3>${ordem.length?`<table class="ct"><tbody>${ordem.map(k=>{const L=R[k],tot=L.reduce((a,x)=>a+x.v,0),[alvo,esc_]=k.split('|'),er=escRot(f,esc_);return `<tr><th>${esc(alvoRot(f,alvo))}${er?` <em class="aesc">só ${esc(er)}</em>`:''}<small>${L.map(x=>esc(x.n)+' '+sgn(x.v)).join(' · ')}</small></th><td><b>${sgn(tot)}</b></td></tr>`}).join('')}</tbody></table>
  <p class="dica">Deslocamento total: <b>${num(f.desl)+(D.E.desl||0)} m</b> · RD total: <b>${D.rd}</b> · PV máx.: <b>${D.pvMax}</b> · PM máx.: <b>${D.pmMax}</b></p>`:'<p class="dica">Nada ativo. Os efeitos ligados aparecem aqui, já somados.</p>'}</div>
  ${autArmasHTML(D)}</div></div>`}

/* ---------- eventos ---------- (a aba da ficha e a aba ⚙️ da mini-ficha do VTT usam os mesmos) */
const autFonte=(f,t,id)=>(AU_LISTA[t]?AU_LISTA[t](f):[]).find(x=>x.id==id);
function autCtx(el){const mini=!!(el.closest&&el.closest('#vtmf'));
 if(!mini)return {mini,f:cur()};
 let f=null;try{f=vtFicha(VT.tokens.find(x=>x.id==VT.mf))}catch(e){}
 if(f&&typeof vtFichaEd=='function'&&!vtFichaEd(f)){toast('Somente leitura: você não pode editar esta ficha.');return {mini,f:null}}
 return {mini,f}}
function autRender(mini){if(mini){try{save();vtSync()}catch(e){}VT.mfH='';vtMF()}else renderFichas()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.closest('#v-fichas,#vtmf'))return;const a=el.dataset.a;if(a!='audel'&&a!='auir'&&!(a=='ieq'&&el.closest('#vtmf')))return;const {mini,f}=autCtx(el);if(!f)return;
 if(a=='audel'){const o=autFonte(f,el.dataset.t,el.dataset.id);if(o&&o.au){o.au.splice(+el.dataset.i,1);auGrantSync(f);save();autRender(mini)}}
 if(a=='auir'){const o=autFonte(f,el.dataset.id,el.dataset.pid);if(o){UI.tab='aut';UI.auq=fNome(o);UI.auall=true;renderFichas()}}
 if(a=='ieq'){const it=f.inv.find(i=>i.id==el.dataset.id);if(it){it.eq=!it.eq;if(it.eq&&eqUnico(f,it))f.inv.forEach(x=>{if(x!=it&&x.tipo==it.tipo)x.eq=false});save();autRender(true)}}});
/* minimizar / expandir: muda só a tela (sem redesenhar a ficha) e guarda em UI.aucol, para sobreviver aos redesenhos */
document.addEventListener('click',e=>{const bt=e.target.closest&&e.target.closest('[data-autg]');if(!bt)return;
 const raiz=bt.closest('#v-fichas,#vtmf');if(!raiz)return;UI.aucol=UI.aucol||{};
 const poe=(el,min)=>{const k=el.dataset.ak;if(min)UI.aucol[k]=true;else delete UI.aucol[k];el.classList.toggle('min',min);
  const g=el.querySelector('.autg');if(g){g.textContent=min?'▸':'▾';g.setAttribute('aria-expanded',String(!min))}};
 const v=bt.dataset.autg;
 if(v=='all'||v=='none')raiz.querySelectorAll('.au[data-ak]').forEach(el=>poe(el,v=='none'));
 else{const el=bt.closest('.au');if(el)poe(el,!el.classList.contains('min'))}});
let autT;
document.addEventListener('input',e=>{const el=e.target;if(el.id=='auq'){const mini=!!el.closest('#vtmf');UI.auq=el.value;clearTimeout(autT);autT=setTimeout(()=>{const p=el.selectionStart;
 if(mini){VT.mfH='';vtMF();const n=document.querySelector('#vtmf #auq');if(n){n.focus();n.setSelectionRange(p,p)}return}
 renderFichas();const n=$('auq');if(n){n.focus();n.setSelectionRange(p,p)}},250)}});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(!d)return;
 if(el.id=='auall'){UI.auall=el.checked;autRender(!!el.closest('#vtmf'));return}
 if(!d.au)return;const {mini,f}=autCtx(el);if(!f)return;const o=autFonte(f,d.t,d.id);if(!o)return;
 if(d.au=='on'){o.on=el.checked;if(el.checked)delete o.on}
 else if(d.au=='preset'){const p=auPre(f)[+el.value];if(!p)return;const ne={alvo:p[1],v:p[2]};if(AU_ARMA.has(p[1])&&d.t=='inv'&&o.tipo=='arma')ne.esc='self';(o.au=o.au||[]).push(ne)}
 else if(d.au=='alvo'){const ef=o.au[+d.i];ef.alvo=el.value;if(!AU_ARMA.has(el.value))delete ef.esc}
 else if(d.au=='esc'){const ef=o.au[+d.i];if(el.value=='all')delete ef.esc;else ef.esc=el.value}
 else if(d.au=='q'){const ef=o.au[+d.i];if(el.value==efModoPad(d.t,o))delete ef.q;else ef.q=el.value}
 else if(d.au=='gn'){const ef=o.au[+d.i],t=el.value.trim();if(t)ef.gn=t;else delete ef.gn}
 else if(d.au=='dd'){const ef=o.au[+d.i],t=el.value.replace(/\s+/g,'').toLowerCase();if(!t)delete ef.dd;else if(new RegExp('^\\+?\\d*d\\d+'+DADO_SUF+'(\\+\\d*d\\d+'+DADO_SUF+')*$').test(t))ef.dd=t;else toast('Dados: use algo como 1d6 ou 2d8')}
 else if(d.au=='cnd'){const ef=o.au[+d.i],t=el.value.trim();if(t)ef.cnd=t;else delete ef.cnd}
 else if(d.au=='org'){const ef=o.au[+d.i],t=el.value.trim();if(t)ef.org=t;else delete ef.org}
 else if(d.au=='v'){const s=el.value.trim();o.au[+d.i].v=s!==''&&isFinite(+s.replace(',','.'))?+s.replace(',','.'):s}
 auGrantSync(f);save();autRender(mini)});
