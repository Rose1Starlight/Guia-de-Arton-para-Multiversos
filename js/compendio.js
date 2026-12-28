/* =====================================================================
   COMPÊNDIO — pesquisa e filtros de poderes, magias, classes, raças e origens
   (usa CATALOGO via CAT(), e os dicionários PTIPO/EXEC/ALC/DUR/ESC/MTIPO/ATR de fichas/base.js)
   ===================================================================== */
const CPCATS=[['pod','💠','Poderes'],['mag','✨','Magias'],['cls','🛡️','Classes'],['rac','🧬','Raças'],['ori','🏷️','Origens'],['par','🐾','Parceiros']];
const CPNOME={pod:['poder','poderes'],mag:['magia','magias'],cls:['classe','classes'],rac:['raça','raças'],ori:['origem','origens'],par:['parceiro','parceiros']};
const LIVROS=[['jda','Jogo do Ano'],['her','Heróis de Arton'],['ame','Ameaças de Arton'],['atl','Atlas de Arton'],['deu','Deuses de Arton'],['bes','Bestiário de Arton'],['dmn','Deuses Menores'],['lib','A Libertação de Valkaria'],['db','Dragão Brasil'],['vec','Uma Visita a Vectora'],['out','Outros / sem fonte']];
/* raças do livro básico não têm fonte (f): contam como Jogo do Ano */
const racLivro=o=>o.f?livroDe(o.f):'jda';
/* classes base são do Jogo do Ano; variantes sem fonte vêm de Heróis de Arton */
const clsLivro=o=>o.f?livroDe(o.f):o.v?'her':'jda';
const livroDe=f=>{f=norm(f||'');return f.startsWith('dragao brasil')?'db':f.startsWith('uma visita a vectora')?'vec':f.startsWith('heroi')?'her':f.startsWith('ameacas')?'ame':f.startsWith('atlas')?'atl':f.startsWith('a libertacao')?'lib':f.startsWith('bestiario')?'bes':f.startsWith('guia de deuses menores')?'dmn':f.startsWith('deuses')?'deu':f.startsWith('mitos de arton (antigo)')?'mita':f.startsWith('mitos')?'mit':f.startsWith(window.__LVP||'\0')?'sec':f.startsWith('prazeres')?'paz':/^(jda|jogo do ano|tormenta 20 basico)/.test(f)?'jda':'out'};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const EXEC_FILTRO=['passive','action','move','full','reaction','free','special'];

const CP={cat:'pod',q:'',desc:true,lim:60,
 f:{pod:{},mag:{},cls:{},rac:{},ori:{},par:{}},
 ord:{pod:'cat',mag:'cat',cls:'cat',rac:'n',ori:'n',par:'cat'}};

/* valores dinâmicos (ordenados pelo dicionário quando existir) */
function optsDin(cat,key,dict,somente){
 const vals=[...new Set(CAT()[cat].map(o=>o[key]).filter(v=>v!==undefined&&v!==''&&(!somente||somente.includes(v))))],ord=Object.keys(dict);
 vals.sort((a,b)=>{const ia=ord.indexOf(a),ib=ord.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||String(a).localeCompare(String(b),'pt',AZO)});
 return vals.map(v=>[v,dict[v]||cap(String(v))])}

/* especificação dos filtros de cada categoria: k = chave, tipo = sel | txt | pills | chk | num */
const SPEC={
 pod:()=>[
  {k:'t',tipo:'sel',ph:'Todos os tipos',opts:()=>Object.entries(PTIPO).filter(x=>x[0]!='custom'),test:(o,v)=>o.t==v},
  {k:'s',tipo:'sel',get ph(){return subPh(CP.f.pod.t)},opts:()=>sOpcoes(CAT().pod).map(x=>[x,racaNome(x)]),test:(o,v)=>sTem(o.s,v)},
  {k:'e',tipo:'sel',ph:'Qualquer execução',opts:()=>optsDin('pod','e',EXEC,EXEC_FILTRO),test:(o,v)=>o.e==v},
  {k:'c',tipo:'sel',ph:'Qualquer custo',opts:()=>[['0','Sem custo (0 PM)'],['1','1 PM'],['2','2 PM'],['3','3 PM'],['4','4 PM ou mais']],test:(o,v)=>v=='4'?o.c>=4:o.c==+v},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>LIVROS,test:(o,v)=>livroDe(o.f)==v},
  {k:'nv',tipo:'chk',lbl:'Só o que a ficha atual pode pegar',test:o=>!nvBloq(cur(),o)}],
 mag:()=>[
  {k:'ci',tipo:'pills',lbl:'Círculo',opts:()=>[1,2,3,4,5].map(c=>[c,c+'º']),test:(o,v)=>v.includes(o.ci)},
  {k:'t',tipo:'pills',lbl:'Espécie',opts:()=>Object.entries(MTIPO),test:(o,v)=>v.includes(o.t)},
  {k:'es',tipo:'sel',ph:'Todas as escolas',opts:()=>Object.entries(ESC),test:(o,v)=>o.es==v},
  {k:'e',tipo:'sel',ph:'Qualquer execução',opts:()=>optsDin('mag','e',EXEC),test:(o,v)=>o.e==v},
  {k:'al',tipo:'sel',ph:'Qualquer alcance',opts:()=>optsDin('mag','al',ALC),test:(o,v)=>o.al==v},
  {k:'du',tipo:'sel',ph:'Qualquer duração',opts:()=>optsDin('mag','du',DUR),test:(o,v)=>o.du==v},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>LIVROS,test:(o,v)=>livroDe(o.f)==v},
  {k:'pm',tipo:'num',ph:'PM máx.',test:(o,v)=>(o.c||0)<=+v,txt:v=>'PM ≤ '+v},
  {k:'dano',tipo:'chk',lbl:'Causa dano',test:o=>o.dm&&o.dm.length>0},
  {k:'ap',tipo:'chk',lbl:'Tem aprimoramentos',test:o=>o.ap&&o.ap.length>0}],
 cls:()=>[
  {k:'tp',tipo:'sel',ph:'Todas as classes',opts:()=>[['base','Classes base'],['var','Variantes (Heróis de Arton)']],test:(o,v)=>v=='base'?!o.v:!!o.v},
  {k:'v',tipo:'sel',ph:'Variante de…',opts:()=>[...new Set(CAT().cls.map(c=>c.v).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt',AZO)).map(v=>[v,v]),test:(o,v)=>o.v==v},
  {k:'pv',tipo:'sel',ph:'PV por nível',opts:()=>[...new Set(CAT().cls.map(c=>c.pv))].sort((a,b)=>a-b).map(v=>[String(v),v+' PV por nível']),test:(o,v)=>o.pv==+v},
  {k:'pm',tipo:'sel',ph:'PM por nível',opts:()=>[...new Set(CAT().cls.map(c=>c.pm))].sort((a,b)=>a-b).map(v=>[String(v),v+' PM por nível']),test:(o,v)=>o.pm==+v},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>{const tem=new Set(CAT().cls.map(clsLivro));return LIVROS.filter(l=>tem.has(l[0]))},test:(o,v)=>clsLivro(o)==v}],
 rac:()=>[
  {k:'bon',tipo:'sel',ph:'Bônus em…',opts:()=>ATR.map(a=>[a[0],'Bônus em '+a[1]]),test:(o,v)=>(o.a[v]||0)>0},
  {k:'pen',tipo:'sel',ph:'Penalidade em…',opts:()=>ATR.map(a=>[a[0],'Penalidade em '+a[1]]),test:(o,v)=>(o.a[v]||0)<0},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>{const T=[...LIVROS.filter(l=>l[0]!='out'),['mit','Mitos de Arton'],['mita','Mitos de Arton (Antigo)'],['paz','Prazeres de Arton']],tem=new Set(CAT().rac.map(r=>racLivro(r)));return T.filter(l=>tem.has(l[0]))},test:(o,v)=>racLivro(o)==v},
  {k:'gra',tipo:'chk',lbl:'Tamanho Grande',test:o=>o.tam=='gra'}],
 ori:()=>[
  {k:'r',tipo:'sel',ph:'Qualquer região',opts:()=>[...new Set(CAT().ori.flatMap(o=>o.r?o.r.split(', '):[]))].sort((a,b)=>a.localeCompare(b,'pt',AZO)).map(v=>[v,v]),test:(o,v)=>!!o.r&&o.r.split(', ').includes(v)},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>LIVROS,test:(o,v)=>livroDe(o.f)==v}],
 par:()=>[
  {k:'t',tipo:'sel',ph:'Todos os tipos',opts:()=>PTIPOS,test:(o,v)=>(o.tp||[o.t]).includes(v)},
  {k:'s',tipo:'sel',ph:'Qualquer subtipo especial',opts:()=>[...new Set(CAT().par.map(o=>o.st).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt',AZO)).map(v=>[v,cap(v)]),test:(o,v)=>o.st==v},
  {k:'l',tipo:'sel',ph:'Todos os livros',opts:()=>[['jda','Jogo do Ano'],['ame','Ameaças de Arton'],['deu','Deuses de Arton'],['bes','Bestiário de Arton'],['db','Dragão Brasil'],['vec','Uma Visita a Vectora']],test:(o,v)=>livroDe(o.f)==v},
  {k:'tam',tipo:'sel',ph:'Qualquer tamanho de montaria',opts:()=>[['peq','Pequeno'],['med','Médio'],['gra','Grande'],['eno','Enorme']],test:(o,v)=>o.tam==v||(o.tm||[]).includes(v)}]};
const ORDS={
 pod:[['cat','Por categoria (A–Z)'],['n','Geral (A–Z)'],['rel','Relevância da busca'],['ca','Menor custo'],['cd','Maior custo'],['f','Fonte']],
 mag:[['cat','Por círculo (A–Z)'],['n','Geral (A–Z)'],['rel','Relevância da busca'],['ca','Menor custo'],['cd','Maior custo']],
 cls:[['cat','Base e variantes (A–Z)'],['n','Geral (A–Z)'],['pv','Mais PV'],['pm','Mais PM']],
 rac:[['n','Nome A–Z']],ori:[['n','Geral (A–Z)'],['r','Por região (A–Z)']],
 par:[['cat','Por tipo (A–Z)'],['n','Geral (A–Z)'],['pg','Página do livro']]};
const TPR={mont:0,esp:1,fam:2,carga:3};
/* agrupamento (cabeçalhos) por categoria: devolve [posição, rótulo] ou null */
function cpGrupo(cat,ord,o){
 if(ord=='cat'||ord=='ci'||ord=='tp'||ord=='r'||ord=='f'){
  if(cat=='pod'&&ord=='cat'){const k=Object.keys(PTIPO).indexOf(o.t);return [k<0?99:k,PTIPO[o.t]||'Outros']}
  if(cat=='mag'&&(ord=='cat'||ord=='ci'))return [o.ci,o.ci+'º círculo']
  if(cat=='cls'&&ord=='cat')return o.v?[1,'Variantes de classe']:[0,'Classes base']
  if(cat=='par'&&(ord=='cat'||ord=='tp'))return [TPR[o.t]??9,PTIPOS.find(t=>t[0]==o.t)?.[1]||o.t]
  if(cat=='ori'&&ord=='r'){const r=o.r?o.r.split(', ')[0]:'';return [r?0:1,r||'Sem região']}
  if(cat=='pod'&&ord=='f')return [0,o.f?String(o.f).replace(/,?\s*p(ág)?\.?\s*\d.*$/i,''):'Sem fonte']}
 return null}

const vazio=v=>v===''||v==null||v===false||(Array.isArray(v)&&!v.length);

/* ---------- índice de busca (normalizado uma vez) ---------- */
const CPI={};
function cpIdx(cat){
 return CPI[cat]??=CAT()[cat].map((o,i)=>({o,i,n:norm(o.n),
  c:norm([o.n,o.s,o.v,o.rot,o.st].filter(Boolean).join(' ')),
  t:norm([o.n,o.s,o.v,o.r,o.d,o.b,o.i,o.in,o.ef,o.av,o.ar,o.rs,o.f].filter(Boolean).join(' '))}))}
/* quantidade de poderes por (tipo, classe/raça/origem) — para os atalhos */
let POD_CONTA=null;
const podConta=(t,s)=>{if(!POD_CONTA){POD_CONTA={};CAT().pod.forEach(p=>{new Set(sToks(p.s).map(norm)).forEach(t=>{const k=p.t+'|'+t;POD_CONTA[k]=(POD_CONTA[k]||0)+1})})}return POD_CONTA[t+'|'+norm(s)]||0};

/* ---------- realce dos termos buscados (ignora acentos) ---------- */
const ACC={a:'aàáâãä',e:'eèéêë',i:'iìíîï',o:'oòóôõö',u:'uùúûü',c:'cç',n:'nñ'};
function cpRx(toks){
 const ps=toks.map(t=>t.replace(/[^a-z0-9]/g,'')).filter(Boolean).map(t=>t.split('').map(c=>ACC[c]?'['+ACC[c]+ACC[c].toUpperCase()+']':c).join(''));
 return ps.length?new RegExp(ps.join('|'),'gi'):null}
function hl(s,rx){
 s=String(s??'');if(!rx)return esc(s);let out='',last=0,m;rx.lastIndex=0;
 while((m=rx.exec(s))){if(!m[0]){rx.lastIndex++;continue}out+=esc(s.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>';last=m.index+m[0].length}
 return out+esc(s.slice(last))}

/* ---------- filtragem + ordenação ---------- */
let CPRES=[],CPRX=null;
function cpBusca(){
 const cat=CP.cat,qn=norm(CP.q.trim()),toks=qn.split(/\s+/).filter(Boolean),F=CP.f[cat],specs=SPEC[cat]().filter(s=>!vazio(F[s.k]));
 let L=cpIdx(cat).filter(x=>{
  if(toks.length){const campo=CP.desc?x.t:x.c;if(!toks.every(t=>campo.includes(t)))return false}
  return specs.every(s=>s.test(x.o,F[s.k]))});
 const ord=CP.ord[cat],nm=(a,b)=>a.o.n.localeCompare(b.o.n,'pt',AZO),c=x=>x.o.c||0;
 const score=x=>x.n==qn?5:x.n.startsWith(qn)?4:x.n.includes(qn)?3:toks.every(t=>x.n.includes(t))?2:x.c.includes(toks[0]||'')?1.5:1;
 L.sort(ord=='cat'?(a,b)=>{const ga=cpGrupo(cat,ord,a.o),gb=cpGrupo(cat,ord,b.o);return (ga?ga[0]:0)-(gb?gb[0]:0)||nm(a,b)}:ord=='rel'&&toks.length?(a,b)=>score(b)-score(a)||nm(a,b):
  ord=='pg'?(a,b)=>a.o.pg-b.o.pg||nm(a,b):ord=='tp'?(a,b)=>(TPR[a.o.t]??9)-(TPR[b.o.t]??9)||nm(a,b):
  ord=='ca'?(a,b)=>c(a)-c(b)||nm(a,b):ord=='cd'?(a,b)=>c(b)-c(a)||nm(a,b):ord=='ci'?(a,b)=>a.o.ci-b.o.ci||nm(a,b):
  ord=='r'?(a,b)=>String(a.o.r||'~').localeCompare(String(b.o.r||'~'),'pt',AZO)||nm(a,b):
  ord=='f'?(a,b)=>String(a.o.f||'').localeCompare(String(b.o.f||''),'pt',AZO)||nm(a,b):
  ord=='pv'?(a,b)=>b.o.pv-a.o.pv||nm(a,b):ord=='pm'?(a,b)=>b.o.pm-a.o.pm||nm(a,b):nm);
 CPRX=cpRx(toks);return L}

/* ---------- peças de HTML ---------- */
const jaNaFicha=(f,cat,n)=>f&&(cat=='pod'?f.pod:f.mag).some(p=>p.n==n);
function acoesPW(x,cat){
 const f=cur(),tem=jaNaFicha(f,cat,x.o.n);
 return `<div class="row cpacoes">${tem?`<span class="badge">✓ já na ficha ${esc(f.nome||'')}</span>`:`<button class="pri" data-cp="add" data-i="${x.i}">＋ ${f?'Adicionar a '+esc((f.nome||'ficha').slice(0,22)):'Adicionar à ficha'}</button>`}<button data-cp="copy" data-i="${x.i}">⧉ Copiar texto</button><button data-cpchat="${cat}" data-i="${x.i}" title="Envia o texto ao chat, em letra pequena">💬 Enviar ao chat</button></div>`}
function podRow(x){
 const o=x.o,rx=CPRX,corpo=[PTIPO[o.t]||'',o.s,EXEC[o.e]||'',typeof chRotulo=='function'?chRotulo(o):''].filter(Boolean);
 return `<details class="cpi" data-g="pod"><summary><span class="cph"><b class="cpn">${hl(o.n,rx)}</b>${o.c?`<span class="cost">${o.c} PM</span>`:''}</span>
  <span class="cpm"><span class="badge">${esc(PTIPO[o.t]||o.t)}</span>${o.s?`<span class="badge s">${hl(o.s,rx)}</span>`:''}${o.e?`<span class="badge">${esc(EXEC[o.e]||o.e)}</span>`:''}${o.f?`<small>${esc(o.f)}</small>`:''}</span>
  <span class="cpp">${hl(o.d,rx)}</span></summary>
  <div class="corpo"><div class="meta">${corpo.map(m=>`<span>${esc(m)}</span>`).join('')}</div><p>${hl(o.d,rx)}</p>${apHTML(o)}${o.f?`<small class="mut2">${esc(o.f)}</small>`:''}${acoesPW(x,'pod')}</div></details>`}
function magRow(x){
 const o=x.o,rx=CPRX,dano=o.dm&&o.dm.length?'Dano: '+o.dm.join(' + '):'';
 const meta=[MTIPO[o.t]||'',o.ci+'º círculo',ESC[o.es]||'',EXEC[o.e]||'',o.al?ALC[o.al]||o.al:'',o.av,o.ar&&'Área: '+o.ar,o.ef&&'Efeito: '+o.ef,o.du?(DUR[o.du]||o.du)+(o.ds?' ('+o.ds+')':''):'',o.rs&&'Resist.: '+o.rs,dano];
 return `<details class="cpi" data-g="mag"><summary><span class="cph"><b class="cpn">${hl(o.n,rx)}</b>${o.c?`<span class="cost">${o.c} PM</span>`:''}</span>
  <span class="cpm"><span class="badge">${o.ci}º círculo</span><span class="badge">${esc(MTIPO[o.t]||o.t)}</span>${o.es?`<span class="badge">${esc(ESC[o.es]||o.es)}</span>`:''}${dano?`<span class="badge dano">${esc(o.dm.join(' + '))}</span>`:''}${o.f?`<small>${esc(o.f)}</small>`:''}</span>
  <span class="cpp">${hl(o.d,rx)}</span></summary>
  <div class="corpo"><div class="meta">${meta.filter(Boolean).map(m=>`<span>${esc(m)}</span>`).join('')}</div><p>${hl(o.d,rx)}</p>${apHTML(o)}${o.f?`<small class="mut2">${esc(o.f)}</small>`:''}${acoesPW(x,'mag')}</div></details>`}
const atalho=(rot,go)=>`<button class="mini" data-cp="go" data-go="${esc(JSON.stringify(go))}">${rot} →</button>`;
function clsCard(x){
 const o=x.o,rx=CPRX,ab=podConta('ability',o.n),pc=podConta('classe',o.n),ec=podConta('escolha',o.n);
 return `<article class="cpc"><div class="cpch"><b>${hl(o.n,rx)}</b><span class="badge">${o.v?'Variante de '+esc(o.v):'Classe base'}</span>${o.f?`<span class="badge">${esc(o.f)}</span>`:''}</div>
  ${o.pv?`<div class="cpstats"><span><b>${o.pv}</b> PV/nível</span><span><b>${o.pm}</b> PM/nível</span><span><b>${o.np}</b> perícias à escolha</span></div>`:''}
  <p><b>Perícias.</b> ${hl(o.in,rx)}</p>${o.nv&&o.nv.length?`<details class="cpq"><summary>Tabela de níveis</summary><table class="cpt"><tr><th>Nível</th><th>Habilidades de classe</th></tr>${o.nv.map(r=>`<tr><td>${r[0]}º</td><td>${hl(r[1],rx)}</td></tr>`).join('')}</table></details>`:''}${o.d?`<details class="cpq"><summary>História da classe</summary><p class="mut2">${hl(o.d,rx)}</p></details>`:''}${o.ch&&o.ch.length&&typeof chResumo=='function'?`<details class="cpq"><summary>Escolhas da classe (${o.ch.length})</summary>${chResumo(o)}</details>`:''}${o.x&&o.x.length?`<details class="cpq"><summary>Quadros da classe (${o.x.length})</summary>${o.x.map(x=>`<p class="mut2"><b>${esc(x[0])}.</b> ${hl(x[1],rx)}</p>`).join('')}</details>`:''}
  <div class="row cplinks">${ab?atalho(`Habilidades de classe (${ab})`,{cat:'pod',f:{t:'ability',s:o.n}}):''}${pc?atalho(`Poderes de classe (${pc})`,{cat:'pod',f:{t:'classe',s:o.n}}):''}${ec?atalho(`Escolhas da classe (${ec})`,{cat:'pod',f:{t:'escolha',s:o.n}}):''}</div><div class="row cpacoes"><button data-cpchat="cls" data-i="${x.i}" title="Envia o texto ao chat, em letra pequena">💬 Enviar ao chat</button></div></article>`}
function racCard(x){
 const o=x.o,rx=CPRX,at=ATR.filter(a=>o.a[a[0]]),pr=podConta('racial',o.n),ec=podConta('escolha',o.n);
 return `<article class="cpc"><div class="cpch"><b>${hl(racaNome(o.n),rx)}</b>${o.tam=='gra'?'<span class="badge">Grande</span>':''}</div>
  <div class="cpattrs">${at.length?at.map(a=>`<span class="${o.a[a[0]]>0?'pos2':'neg2'}">${sgn(o.a[a[0]])} ${a[2]}</span>`).join(''):'<span class="mut2">Bônus de atributo especiais (veja as habilidades)</span>'}</div>
  ${o.d?`<p>${hl(o.d,rx)}</p>`:''}${(o.x||[]).map(x=>`<p class="mut2"><b>${esc(x[0])}.</b> ${hl(x[1],rx)}</p>`).join('')}${o.ch&&o.ch.length&&typeof chResumo=='function'?`<details class="cpq"><summary>Escolhas da raça (${o.ch.length})</summary>${chResumo(o,true)}</details>`:''}${o.f?`<small class="mut2">${esc(o.f)}</small>`:''}
  <div class="row cplinks">${pr?atalho(`Poderes raciais (${pr})`,{cat:'pod',f:{t:'racial',s:o.n}}):''}${ec?atalho(`Escolhas da raça (${ec})`,{cat:'pod',f:{t:'escolha',s:o.n}}):''}</div><div class="row cpacoes"><button data-cpchat="rac" data-i="${x.i}" title="Envia o texto ao chat, em letra pequena">💬 Enviar ao chat</button></div></article>`}
function oriCard(x){
 const o=x.o,rx=CPRX,po=podConta('origem',o.n);
 return `<article class="cpc"><div class="cpch"><b>${hl(o.n,rx)}</b>${o.f?`<span class="badge">${esc(o.f)}</span>`:''}</div>
  ${o.r?`<div class="row"><span class="badge s">📍 ${hl(o.r,rx)}</span></div>`:''}${o.d?`<p class="mut2"><i>${hl(o.d,rx)}</i></p>`:''}
  <p><b>Benefício.</b> ${hl(o.b,rx)}</p><p><b>Itens.</b> ${hl(o.i,rx)}</p>${o.x?`<p class="mut2"><b>${esc(o.x[0])}.</b> ${hl(o.x[1],rx)}</p>`:''}
  <div class="row cplinks">${po?atalho(`Poder de origem`,{cat:'pod',f:{t:'origem',s:o.n}}):''}</div><div class="row cpacoes"><button data-cpchat="ori" data-i="${x.i}" title="Envia o texto ao chat, em letra pequena">💬 Enviar ao chat</button></div></article>`}
function parCard(x){
 const o=x.o,rx=CPRX,f=cur(),n=f?(f.parc||[]).filter(p=>p.n==o.n).length:0;
 return `<article class="cpc cpar" data-t="${esc(o.t)}"><div class="cpch"><b>${hl(o.n,rx)}</b><span class="badge s">${esc(PTIPOS.find(t=>t[0]==o.t)?.[1]||o.t)}</span></div>
  <div class="row"><span class="badge">${hl(o.rot,rx)}</span>${o.pg?`<small class="mut2">${esc(o.f||'')}</small>`:''}</div>
  <div class="cpb">${PNIVEIS.map(([k,l])=>o[k]?`<div class="plv on"><b>${l}</b><span>${hl(o[k],rx)}</span></div>`:'').join('')}</div>
  ${o.fm?`<p><b>Como familiar.</b> ${hl(o.fm,rx)}</p>`:''}${o.nt?`<p class="mut2">${hl(o.nt,rx)}</p>`:''}
  <div class="row cpacoes">${n?`<span class="badge">✓ já na ficha${n>1?' ×'+n:''}</span>`:''}<button class="pri" data-cp="addpar" data-i="${x.i}">＋ ${n?'Adicionar outro':(f?'Adicionar a '+esc((f.nome||'ficha').slice(0,22)):'Adicionar à ficha')}</button><button data-cp="copypar" data-i="${x.i}">⧉ Copiar texto</button><button data-cpchat="par" data-i="${x.i}" title="Envia o texto ao chat, em letra pequena">💬 Enviar ao chat</button></div></article>`}
const CPROW={pod:podRow,mag:magRow,cls:clsCard,rac:racCard,ori:oriCard,par:parCard};

/* ---------- esqueleto, filtros e lista ---------- */
function renderCompendio(){
 const cp=$('cp');
 if(!$('cq')){
  cp.innerHTML=`<div class="bar"><div class="wrap"><div class="filtros"><input id="cq" type="search" placeholder="🔎 Pesquisar poderes, magias, classes, parceiros…  (tecla /)" aria-label="Pesquisar no compêndio" autocomplete="off"><label class="chk cpchk"><input type="checkbox" id="cdesc"> também na descrição</label><select id="cord" aria-label="Ordem"></select></div><div class="chips" id="ccats"></div></div></div>
  <div class="wrap"><details class="cpfil" id="cpfil" open><summary>Filtros <span id="cnfil" class="badge"></span></summary><div class="cpfx" id="cfil"></div></details><div class="cativos" id="cativos"></div></div>
  <main class="wrap"><div id="clista"></div><div class="cpmais" id="cmais"></div></main><datalist id="dl-cps"></datalist>`;
  $('dl-cps').innerHTML=sOpcoes(CAT().pod).map(s=>`<option value="${esc(s)}">`).join('');
 }
 $('cq').value=CP.q;$('cdesc').checked=CP.desc;
 cpCats();cpFiltros();cpLista()}

function cpCats(){
 $('ccats').innerHTML=CPCATS.map(([k,ic,nm])=>`<button data-cpcat="${k}" aria-pressed="${CP.cat==k}">${ic} ${nm} <b>${CAT()[k].length}</b></button>`).join('');
 $('cord').innerHTML=ORDS[CP.cat].map(([v,l])=>`<option value="${v}"${CP.ord[CP.cat]==v?' selected':''}>${l}</option>`).join('');
 $('cord').hidden=ORDS[CP.cat].length<2}
/* filtros dependentes (facetas): cada lista só traz valores que ainda dão resultado com os outros filtros */
function cpFacetas(cat,F){
 const specs=SPEC[cat](),itens=CAT()[cat],out={};
 specs.forEach(sp=>{if(sp.tipo!='sel')return;
  const outros=specs.filter(x=>x!==sp&&!vazio(F[x.k])),base=itens.filter(o=>outros.every(x=>x.test(o,F[x.k])));
  out[sp.k]=sp.opts().filter(([a])=>base.some(o=>sp.test(o,String(a))))});
 return out}
function cpPoda(){/* remove valores que deixaram de existir após mudar outro filtro */
 const F=CP.f[CP.cat];let mudou=true,n=0;
 while(mudou&&n++<4){mudou=false;const fc=cpFacetas(CP.cat,F);
  Object.keys(fc).forEach(k=>{if(!vazio(F[k])&&!fc[k].some(([a])=>String(a)==String(F[k]))){delete F[k];mudou=true}})}}
function cpFiltros(){
 const F=CP.f[CP.cat],specs=SPEC[CP.cat](),box=$('cfil'),FC=cpFacetas(CP.cat,F);
 $('cpfil').hidden=!specs.length;
 box.innerHTML=specs.map(s=>{const v=F[s.k];
  if(s.tipo=='sel'&&!FC[s.k].length&&vazio(v))return '';
  if(s.tipo=='sel')return `<select data-cf="${s.k}" aria-label="${esc(s.ph)}"><option value="">${esc(s.ph)}</option>${FC[s.k].map(([a,b])=>`<option value="${esc(a)}"${String(v)==String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  if(s.tipo=='txt')return `<input type="search" data-cf="${s.k}" list="${s.list}" placeholder="${esc(s.ph)}" value="${esc(v||'')}" aria-label="${esc(s.ph)}" autocomplete="off">`;
  if(s.tipo=='num')return `<input type="number" min="0" data-cf="${s.k}" placeholder="${esc(s.ph)}" value="${esc(v??'')}" aria-label="${esc(s.ph)}" style="width:104px">`;
  if(s.tipo=='chk')return `<label class="chk cpchk"><input type="checkbox" data-cf="${s.k}"${v?' checked':''}> ${esc(s.lbl)}</label>`;
  return `<span class="cpills"><span class="lbl">${esc(s.lbl)}</span>${s.opts().map(([a,b])=>`<button data-cpm="${s.k}" data-v="${esc(a)}" aria-pressed="${(v||[]).map(String).includes(String(a))}">${esc(b)}</button>`).join('')}</span>`}).join('')}

function cpAtivos(){
 const F=CP.f[CP.cat],act=[];
 SPEC[CP.cat]().forEach(s=>{const v=F[s.k];if(vazio(v))return;let t;
  if(s.tipo=='sel')t=(s.opts().find(([a])=>String(a)==String(v))||[0,v])[1];
  else if(s.tipo=='pills')t=s.lbl+': '+s.opts().filter(([a])=>v.map(String).includes(String(a))).map(x=>x[1]).join(', ');
  else if(s.tipo=='chk')t=s.lbl;else t=s.txt?s.txt(v):v;
  act.push(`<button class="cpx" data-cp="rm" data-k="${s.k}" title="Remover filtro">${esc(t)} ✕</button>`)});
 $('cativos').innerHTML=act.length?act.join('')+`<button class="mini" data-cp="clear">Limpar filtros</button>`:'';
 $('cnfil').textContent=act.length||'';$('cnfil').hidden=!act.length}

function cpLista(){
 CP.lim=60;const cat=CP.cat;CPRES=cpBusca();cpAtivos();cpDesenha();
 const tot=CAT()[cat].length,nm=CPNOME[cat];$('cont').textContent=`${CPRES.length} de ${tot} ${nm[1]}`}
function cpDesenha(){
 const cat=CP.cat,fn=CPROW[cat],grade=cat=='cls'||cat=='rac'||cat=='ori'||cat=='par';
 $('clista').className=grade?'cpgrade':'cplista';
 const ord=CP.ord[cat],cnt={};let ult=null;if(cpGrupo(cat,ord,CPRES[0]?.o||{}))CPRES.forEach(x=>{const g=cpGrupo(cat,ord,x.o)[1];cnt[g]=(cnt[g]||0)+1});
 $('clista').innerHTML=(cat=='par'?`<div class="cpregras">${parRegrasHTML()}</div>`:'')+CPRES.slice(0,CP.lim).map(x=>{const g=cpGrupo(cat,ord,x.o),h=g&&g[1]!==ult?(ult=g[1],`<h3 class="cpgh">${esc(g[1])} <small>${cnt[g[1]]}</small></h3>`):'';return h+fn(x)}).join('')||'<p class="cpnada">🕯️ Nada encontrado nos pergaminhos.<br><small>Tente menos palavras, marque “também na descrição” ou limpe os filtros.</small></p>';
 const resta=CPRES.length-CP.lim;$('cmais').innerHTML=resta>0?`<button data-cp="mais">Mostrar mais ${Math.min(60,resta)} <small>(restam ${resta})</small></button>`:''}

/* ---------- eventos ---------- */
let _cq;
document.addEventListener('input',e=>{
 const el=e.target;if(!el.closest||!el.closest('#cp'))return;
 if(el.id=='cq'){CP.q=el.value;clearTimeout(_cq);_cq=setTimeout(cpLista,120);return}
 if(el.dataset.cf!==undefined&&(el.type=='search'||el.type=='number')){CP.f[CP.cat][el.dataset.cf]=el.value.trim();clearTimeout(_cq);_cq=setTimeout(cpLista,150)}});
document.addEventListener('change',e=>{
 const el=e.target;if(!el.closest||!el.closest('#cp'))return;
 if(el.id=='cdesc'){CP.desc=el.checked;cpLista();return}
 if(el.id=='cord'){CP.ord[CP.cat]=el.value;cpLista();return}
 if(el.dataset.cf!==undefined&&el.type!='search'&&el.type!='number'){CP.f[CP.cat][el.dataset.cf]=el.type=='checkbox'?el.checked:el.value;cpPoda();cpFiltros();cpLista()}});
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#cp [data-cpcat],#cp [data-cpm],#cp [data-cp]');if(!b)return;
 const d=b.dataset;
 if(d.cpcat){CP.cat=d.cpcat;cpCats();cpFiltros();cpLista();scrollTo({top:0,behavior:'smooth'});return}
 if(d.cpm){const F=CP.f[CP.cat],cur_=F[d.cpm]||[],spec=SPEC[CP.cat]().find(s=>s.k==d.cpm),val=spec&&typeof spec.opts()[0][0]=='number'?+d.v:d.v,i=cur_.indexOf(val);
  F[d.cpm]=i<0?[...cur_,val]:cur_.filter(x=>x!==val);b.setAttribute('aria-pressed',i<0);cpPoda();cpFiltros();cpLista();return}
 const a=d.cp,F=CP.f[CP.cat];
 if(a=='rm'){delete F[d.k];cpPoda();cpFiltros();cpLista()}
 else if(a=='clear'){CP.f[CP.cat]={};cpFiltros();cpLista()}
 else if(a=='mais'){CP.lim+=60;cpDesenha()}
 else if(a=='addpar'||a=='copypar'){
  const src=CAT().par[+d.i];if(!src)return;
  if(a=='copypar'){const t=`${src.n} — ${src.rot}\n${src.d}${src.f?'\n['+src.f+']':''}`;navigator.clipboard.writeText(t).then(()=>toast('Texto copiado'),()=>prompt('Copie:',t));return}
  const f=cur();if(!f)return toast('Crie uma ficha primeiro (aba Fichas)');
  (f.parc??=[]).push(novoParc(src));save();cpDesenha();toast(`${src.n} adicionado a ${f.nome||'ficha'}`)}
 else if(a=='go'){const g=JSON.parse(d.go);CP.cat=g.cat;CP.f[g.cat]=g.f||{};CP.q='';$('cq').value='';cpCats();cpFiltros();cpLista();scrollTo({top:0,behavior:'smooth'})}
 else if(a=='add'||a=='copy'){
  const cat=b.closest('details').dataset.g,src=CAT()[cat][+d.i];
  if(a=='copy'){const t=`${src.n}${src.c?' ('+src.c+' PM)':''}\n${src.d}${src.ap&&src.ap.length?'\n'+src.ap.join('\n'):''}${src.f?'\n['+src.f+']':''}`;
   navigator.clipboard.writeText(t).then(()=>toast('Texto copiado'),()=>prompt('Copie:',t));return}
  const f=cur();if(!f)return toast('Crie uma ficha primeiro (aba Fichas)');
  const lst=cat=='pod'?f.pod:f.mag;if(lst.some(p=>p.n==src.n))return;
  lst.push({...JSON.parse(JSON.stringify(src)),id:uid()});save();
  b.replaceWith(Object.assign(document.createElement('span'),{className:'badge',textContent:'✓ já na ficha '+(f.nome||'')}));toast(`${src.n} adicionado a ${f.nome||'ficha'}`)}});
addEventListener('scroll',()=>{if(view=='compendio'&&CP.lim<CPRES.length&&innerHeight+scrollY>document.body.offsetHeight-700){CP.lim+=60;cpDesenha()}});
