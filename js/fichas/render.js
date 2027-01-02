/* ---------- renderização ---------- */
const UI={tab:'main',sk:'todas',q:'',cat:'pod',side:(()=>{try{const v=localStorage.getItem('arton_side');return v==null?innerWidth>900:v=='1'}catch(e){return true}})(),fq:''};
const optsOf=(list,sel,blank_)=>(blank_?`<option value="">${blank_}</option>`:'')+list.map(([v,l])=>`<option value="${v}"${v==sel?' selected':''}>${l}</option>`).join('');
const fld=(l,body,cls='')=>`<label class="fld ${cls}">${l}${body}</label>`;
const ip=(p,v,o='')=>`<input data-p="${p}" value="${esc(v)}" ${o}>`;
const nn=(p,v,o='')=>`<input type="number" data-p="${p}" value="${v}" ${o}>`;

/* abas da ficha: a ordem pode ser mudada arrastando (js/fichas/abas.js) */
const ABAS=[['main','⚔️ Principal'],['inv','🎒 Inventário'],['pod','💠 Poderes'],['dst','🎖️ Distinção'],['dmn','🌟 Divindade'],['mag','✨ Magias'],['plano','🗺️ Plano'],['parc','🐾 Parceiros'],['calc','🧮 Calculadoras'],['fab','🔨 Fabricação'],['mac','🎲 Macros'],['bio','📖 Biografia'],['rx','⚖️ Regras'],['aut','⚙️ Automação'],['ef','🧪 Efeitos'],['cfg','⚙️ Ajustes']];

function renderFichas(){
 const f=cur(),root=$('fx'),sy=scrollY;{const n=FX.fichas.filter(x=>!ehNuvem(x)).length;$('cont').textContent=n+' ficha'+(n==1?'':'s')}
 const warn=FXERR?'<div class="warnbar">⚠️ O navegador não está salvando dados locais (modo privado ou bloqueado). Use <b>Exportar</b> para guardar suas fichas.</div>':'';
 const moldura=corpo=>`<div class="fl${UI.side===false?' min':''}"><aside class="fside" id="fbar" aria-label="Fichas e pastas">${FBAR_H=fbarHTML()}</aside><div class="fmain"><button class="mini sidebtn" data-pa="side" title="Mostrar a lista de fichas">☰ Fichas${f?`<b>· ${esc(f.nome||'Sem nome')}</b>`:''}</button>${warn}${corpo}</div></div>`;
 if(!f){root.innerHTML=moldura(`<div class="card vazio"><h2>📜 Nenhuma ficha ainda</h2><p class="mut">Crie um personagem para guardar atributos, perícias, inventário e tudo o que comprar no mercado.</p><button class="pri" data-a="nova">＋ Criar primeira ficha</button> <button data-a="imp" title="Ficha do site ou do Foundry VTT (.json)">⇪ Importar ficha (site ou Foundry)</button></div>`);return}
 const D=derive(f);
 root.innerHTML=moldura(headHTML(f,D)+abasHTML(f)+(typeof escPendHTML=='function'?escPendHTML(f):'')+chBanner(f)+(['main','calc','mac'].includes(UI.tab)?rbarHTML():'')+
  ({main:mainHTML,inv:invHTML,pod:podHTML,dst:dstTabHTML,dmn:(typeof dmFichaHTML=='function'?dmFichaHTML:()=>''),mag:magHTML,plano:planoHTML,parc:parcHTML,calc:calcHTML,fab:fabHTML,mac:macHTML,aut:autHTML,bio:bioHTML,rx:rxFichaHTML,ef:efHTML,cfg:cfgHTML}[UI.tab])(f,D));
 refresh();if(UI.tab=='main')skFilter();if(UI.tab=='mac')mcFilter();scrollTo(0,sy);tabAtivaVisivel();if(typeof nvPosRender=='function')nvPosRender();if(typeof vcPosRender=='function')vcPosRender()}
/* no celular as abas rolam na horizontal: mantém a aba ativa centralizada */
function tabAtivaVisivel(){const t=document.querySelector('.ftabs'),b=t&&t.querySelector('[aria-pressed=true]');if(t&&b&&t.scrollWidth>t.clientWidth)t.scrollLeft=b.offsetLeft-(t.clientWidth-b.offsetWidth)/2}

/* campos de etiquetas do topo (Classe, Origem, Divindade, Distinção): cada item ocupa só a largura do próprio texto */
const secHTML=(cls,titulo,itens,add,dica)=>`<div class="fsec ${cls}"><span class="ftit">${titulo}</span><div class="fchips">${itens}${add?`<button type="button" class="fadd" ${add} title="${dica}" aria-label="${dica}">＋</button>`:''}</div></div>`;
const linhaHTML=(corpo,del)=>`<span class="fchip">${corpo}${del?`<button type="button" class="fdel" ${del}>✕</button>`:''}</span>`;
/* o <span> invisível dá a largura; o campo fica por cima dele */
const autoHTML=(txt,campo)=>`<span class="fauto"><span aria-hidden="true">${esc(txt)}</span>${campo}</span>`;

/* ---------- Divindade(s): lista (Panteão · maiores · menores) + "＋" para várias devoções ----------
   f.div guarda os nomes separados por ", " (compatível com fichas antigas); linhas vazias ficam em UI.divX[f.id]. */
const divToks=f=>String(f.div||'').split(/\s*,\s*/).filter(Boolean);
let DV_NOTAS='';   /* avisos de devoção: mostrados no rodapé do cartão */
function divHTML(f){
 const L=window.DEUSES_LISTA||{panteao:'Panteão',maiores:[],menores:[]},tk=divToks(f),ex=(UI.divX||(UI.divX={}))[f.id]||0,rows=tk.concat(Array(ex).fill(''));
 if(!rows.length)rows.push('');
 const conhecido=new Set([L.panteao,...L.maiores,...L.menores]);
 const veto=n=>window.DV?DV.motivo(f,n):'';
 const op=(n,v)=>{const m=n!=v&&(veto(n)||window.DV&&DV.foraDaRaca(f,n)&&(soRaca=true));if(m){ocultou=true;return ''}return `<option value="${esc(n)}"${n==v?' selected':''}>${esc(n)}</option>`};
 let ocultou=false,soRaca=false;
 const abertas=typeof rxOn=='function'&&rxOn('devo',f);
 const sel=(v,i)=>autoHTML(v||'Escolher…',`<select data-a2="divsel" data-id="${i}" aria-label="Divindade">
  <option value="">Escolher…</option>${op(L.panteao,v)}
  <optgroup label="Deuses maiores">${L.maiores.map(n=>op(n,v)).join('')}</optgroup>
  <optgroup label="Deuses menores">${L.menores.map(n=>op(n,v)).join('')}</optgroup>
  <option value="__outra">✎ Outra (digitar)…</option>${v&&!conhecido.has(v)?`<optgroup label="Personalizada">${op(v,v)}</optgroup>`:''}</select>`);
 const linhas=rows.map((v,i)=>linhaHTML(sel(v,i),rows.length>1||v?`data-a="divdel" data-id="${i}" title="Remover esta devoção" aria-label="Remover devoção"`:'')).join('');
 DV_NOTAS=(abertas?'<p class="dica dv-abertas">🔓 A regra <b>Devoções Abertas</b> está ligada: nada é filtrado.</p>':soRaca?'<p class="dica dv-lista">🙏 Só aparecem as divindades que aceitam a raça. Escolher a classe pode liberar outras.</p>':ocultou?'<p class="dica dv-lista">🙏 Só aparecem as divindades permitidas para a raça e a classe da ficha.</p>':'')+tk.filter(veto).map(n=>`<p class="dica dv-aviso">⚠️ Devoção inválida: ${esc(veto(n))}. Os poderes concedidos de ${esc(n)} ficam bloqueados.</p>`).join('')+
  (tk.some(n=>norm(n)=='drumak')?'<p class="dica">Drumak aceita quaisquer “combatentes”, a critério do mestre.</p>':'')+(tk.some(n=>norm(n)=='thwor')&&!(typeof rxOn=='function'&&rxOn('devo',f))?'<p class="dica">Thwor aceita apenas duyshidakk: confirme com o mestre.</p>':'');
 return secHTML('divs',rows.length>1?'Divindades':'Divindade',linhas,
  rows.every(Boolean)?'data-a="divadd"':'','Adicionar outra devoção')}
function headHTML(f,D){
 const raca=CAT().rac.find(r=>norm(r.n)==norm(racaBase(f.raca)||'#')),oris=origensDe(f).map(n=>(CAT().ori||[]).find(o=>norm(o.n)==norm(n))).filter(Boolean);
 const oriDet=(o,rot)=>`<details class="dica"><summary>${rot}: ${esc(o.n)}${o.r?' ('+esc(o.r)+')':''}</summary><b>Benefício.</b> ${esc(o.b)}<br><b>Itens.</b> ${esc(o.i)}${window.GER?GER.btnOri(o):''}${o.x?`<br><b>${esc(o.x[0])}.</b> ${esc(o.x[1])}`:''}</details>`;
 const oriNomes=[f.origem,...f.oris];
 const oriLinhas=oriNomes.map((o,i)=>{const ph=i?'Outra origem…':'Escolher…';return linhaHTML(autoHTML(o||ph,ip(i?'oris.'+(i-1):'origem',o,`list="dl-origens" data-r="1" size="1" placeholder="${ph}" aria-label="Origem${i?' '+(i+1):''}" oninput="this.previousElementSibling.textContent=this.value||this.placeholder"`)),
  oriNomes.length>1||o?`data-a="odel" data-id="${i-1}" title="Remover esta origem" aria-label="Remover origem ${i+1}"`:'')}).join('');
 /* divindade escolhida → cada campo de classe só lista as que mantêm a devoção válida (a atual continua à vista) */
 const deuses=divToks(f);let filtrou=false;
 const clsDe=(c,i)=>CAT().cls.filter(k=>{const ok=!window.DV||!deuses.length||k.n==c.n||DV.classePode(f,i,k.n,deuses);if(!ok)filtrou=true;return ok});
 const clsLinhas=f.classes.map((c,i)=>{const custom=c.n&&!CAT().cls.some(k=>k.n==c.n),k=CAT().cls.find(k=>k.n==c.n),rot=custom?'Outra…':k?k.n+(k.v?' ('+k.v+')':''):'Escolher…';
  return linhaHTML(autoHTML(rot,`<select data-a2="cls" data-id="${i}" aria-label="Classe">${`<option value="">Classe…</option>`+clsDe(c,i).map(k=>`<option value="${esc(k.n)}"${k.n==c.n?' selected':''}>${k.n}${k.v?' ('+k.v+')':''}</option>`).join('')+`<option value="__outra"${custom?' selected':''}>Outra…</option>`}</select>`)+
   `<span class="fniv" title="Nível nesta classe"><button type="button" data-a="clv" data-id="${i}" data-v="-1" aria-label="Diminuir nível">−</button><b>${c.niv}</b><button type="button" data-a="clv" data-id="${i}" data-v="1" aria-label="Aumentar nível">+</button></span>`+
   (custom?`<span class="fpvpm"><label>PV<input type="number" data-p="classes.${i}.pv" value="${c.pv}" title="PV por nível"></label><label>PM<input type="number" data-p="classes.${i}.pm" value="${c.pm}" title="PM por nível"></label></span>`:''),
   f.classes.length>1?`data-a="cdel" data-id="${i}" title="Remover esta classe" aria-label="Remover classe"`:'')}).join('');
 const dicas=[(()=>{const c=CAT().cls.find(k=>k.n==f.classes[0]?.n);return c?`<details class="dica"><summary>Perícias de ${esc(c.n)}</summary><b>${c.np} à escolha — treinadas agora: ${D.trein}.</b> ${esc(c.in)}</details>`:''})(),
  raca&&raca.d?`<details class="dica"><summary>Habilidades de ${esc(raca.n)}</summary>${esc(raca.d)}${raca.f?` <i>(${esc(raca.f)})</i>`:''}</details>`:'',
  ...oris.map((o,i)=>oriDet(o,i?'Origem extra':'Origem'))].join('');
 return `<div class="card fhead">
  <div class="ftopo">
   <div class="lvl" title="Nível do personagem"><b data-out="nivel"></b><small>nível</small></div>
   <div class="fquem">
    <input class="fnome" data-p="nome" value="${esc(f.nome)}" placeholder="Nome do personagem" aria-label="Nome">
    <div class="fxp"><div class="xp"><i data-bar="xp"></i></div><span class="xpl">XP <input type="number" data-p="xp" value="${f.xp}" min="0" aria-label="XP"> / <span data-out="xpN"></span></span></div>
    <div class="finfo"><span data-out="xpMsg"></span><span>treino <span data-out="treino"></span> · meio nível <span data-out="meio"></span></span></div>
   </div>
  </div>
  <div class="fid">
   ${fld('Jogador',ip('jog',f.jog),'jog')}
   <div class="fld">Raça<span class="fraca">${ip('raca',f.raca,'list="dl-racas" data-r="1" aria-label="Raça"')}${raca&&Object.values(raca.a).some(Boolean)?`<button type="button" class="mini" data-a="racial" title="Aplicar bônus de ${esc(raca.n)}: preenche o campo 'racial' dos atributos">＋atr</button>`:''}</span></div>
   ${fld('Tamanho',`<select data-p="tam">${optsOf(Object.entries(TAM),f.tam)}</select>`)}
  </div>
  <datalist id="dl-racas">${CAT().rac.map(r=>`<option value="${esc(racaNome(r.n))}">`).join('')}</datalist>
  <datalist id="dl-origens">${[...new Set([...(CAT().ori||[]).map(o=>o.n),...CAT().pod.filter(p=>p.t=='origem'&&p.s).map(p=>p.s)])].sort((a,b)=>a.localeCompare(b,'pt',AZO)).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <div class="fsecs">
   ${secHTML('clss',f.classes.length>1?'Classes':'Classe',clsLinhas,'data-a="cadd"','Adicionar classe')}
   ${secHTML('oris',oriNomes.length>1?'Origens':'Origem',oriLinhas,oriNomes.every(Boolean)?'data-a="oadd"':'','Adicionar outra origem')}
   ${divHTML(f)}
   ${typeof distHTML=='function'?distHTML(f):''}
  </div>
  ${dicas?`<div class="fdicas">${dicas}</div>`:''}
  ${filtrou?`<p class="dica dv-filtro">🙏 Classes filtradas pela devoção a ${esc(deuses.join(' e '))}${f.raca?' e pela raça '+esc(racaNome(f.raca)):''}. Para ver todas, remova a divindade.</p>`:''}${DV_NOTAS}
 </div>`}

function atrHTML(f,D){const A=f.aj;
 const gasto=ATR.reduce((a,[k])=>a+(CUSTO_ATR[f.attr[k].b]??(f.attr[k].b>4?7+(f.attr[k].b-4)*3:f.attr[k].b)),0);
 return `<div class="card"><h3>Atributos <span class="acc"><span class="mut2">pontos: <b>${gasto}</b>/${rxPts(f)} (compra)</span> ${rxAtrBtn(f)}</span></h3><div class="atrs">${ATR.map(([k,n,ab])=>`<div class="atr"><h4 title="${n}">${ab}</h4><button class="v" data-a="rolla" data-id="${k}" title="Rolar teste de ${n}" data-out="atr.${k}"></button>
  <div class="in"><label>base${nn('attr.'+k+'.b',f.attr[k].b)}</label>${A.showR?`<label>racial${nn('attr.'+k+'.r',f.attr[k].r)}</label>`:''}${A.showT?`<label>temp${nn('attr.'+k+'.t',f.attr[k].t)}</label>`:''}</div></div>`).join('')}</div>
  </div>`}

function recHTML(f,D){const A=f.aj;
 const bloco=(t,cls,nome)=>`<div class="rs ${cls}"><h4>${nome}</h4><div class="big"><input type="number" data-p="${t}.v" value="${f[t].v}" aria-label="${nome} atuais"><span class="mx">/</span>${A.manual?`<input class="mx" type="number" data-p="${t}.max" value="${f[t].max}" aria-label="${nome} máximo">`:`<span class="mx" data-out="${t}Max"></span>`}</div><div class="bar2" title="Barra com camada temporária (outra cor) à esquerda dos atuais"><i class="tseg" data-bar="${t}t"></i><i data-bar="${t}"></i></div>
  <div class="acao"><input type="number" min="0" placeholder="0" id="q-${t}" aria-label="Quantidade"><button data-a="hit" data-id="${t}" title="Tira dos temporários primeiro">Dano</button><button data-a="heal" data-id="${t}">Cura</button>${t=='pv'?`<label class="rdck" title="Subtrai a RD do dano antes de tirar os PV"><input type="checkbox" id="q-rd" ${UI.rdOn?'checked':''}>−RD</label>`:''}</div>
  <div class="tmp">temp <input type="number" data-p="${t}.t" value="${f[t].t}"></div></div>`;
 return `<div class="card"><h3>Recursos <span class="acc"><button class="mini" data-a="descanso" data-id="0.5">Descanso ½</button> <button class="mini" data-a="descanso" data-id="1">1×</button> <button class="mini" data-a="descanso" data-id="2">2×</button> <button class="mini" data-a="descanso" data-id="9999" title="Restaura tudo">Total</button></span></h3>
 <div class="res">${bloco('pv','pv','Pontos de vida')}${bloco('pm','pm','Pontos de mana')}
 <div class="rs df"><h4>Defesa</h4><div class="big" data-out="def"></div><div class="mut2">penalidade de armadura: <b data-out="pda"></b></div>${profDefHTML(f,D)}<div class="sub"><select data-p="def.atr" aria-label="Atributo da Defesa">${optsOf(ATR.map(a=>[a[0],a[2]]),f.def.atr,'(nenhum)')}</select><input type="number" data-p="def.o" value="${f.def.o}" title="Outros bônus" aria-label="Outros bônus de Defesa"></div></div>
 <div class="rs"><h4>CD · Deslocamento</h4><div class="big"><span data-out="cd"></span><span class="mut2">CD</span></div><div class="sub"><select data-p="aj.cdAtr" aria-label="Atributo chave">${optsOf(ATR.map(a=>[a[0],a[2]]),A.cdAtr)}</select><input type="number" data-p="desl" value="${f.desl}" title="Deslocamento base (m). O total, com a Automação, aparece ao lado."><b class="mut2" data-out="desl" title="Deslocamento total (metros)"></b></div></div>
 <div class="rs rd"><h4>Redução de dano (RD)</h4><div class="big"><span data-out="rd"></span><span class="mut2">RD</span></div><div class="sub"><input type="number" min="0" data-p="rd.v" value="${f.rd.v}" title="RD base (vale contra qualquer dano)" aria-label="RD base"><input type="text" data-p="rd.t" data-live="1" value="${esc(f.rd.t)}" placeholder="específicas: fogo 5, corte 2…" title="RD contra tipos de dano específicos (só anotação)" aria-label="RD específicas"></div><details class="rdt"${RDT.some(([k])=>num(f.rdt&&f.rdt[k]))?' open':''}><summary>RD por tipo (corte, fogo, mágico…)</summary><div class="rdtg">${RDT.map(([k,n])=>`<label>${n}<input type="number" min="0" data-p="rdt.${k}" value="${num(f.rdt&&f.rdt[k])||''}" placeholder="0" aria-label="RD contra ${n}"></label>`).join('')}</div>${rdtTxt(D)?`<small class="mut2">Total com efeitos: ${esc(rdtTxt(D))}</small>`:''}${rescTxt(D)?`<small class="mut2" style="display:block">Resistência condicional: ${esc(rescTxt(D))}</small>`:''}</details></div></div>
 ${cdsHTML(f,D)}
 </div>`}

function atqHTML(f,D){return `<div class="card"><h3>Ataques <span class="acc"><button class="mini" data-an="novo">+ Arma natural</button> <button class="mini" data-a="tab" data-id="inv">Equipar armas →</button></span></h3>${typeof SELV=='object'?SELV.html(f):''}${typeof PEXT=='object'?PEXT.html(f):''}${D.atq.map(w=>`<div class="ata"><div><b>${esc(w.n)}</b><small>ataque <b style="display:inline" data-out="atq.${w.id}"></b> · dano ${esc(w.danoF||'—')}${w.xdT?' <b style="display:inline">'+esc(w.xdT)+'</b>':''} ${esc(w.tdano)} · crít. ${w.critA<20?w.critA+'/':''}x${w.critM}${w.alc&&w.alc!='—'?' · '+esc(w.alc):''}</small>${w.mods&&w.mods.length?`<small class="aumod" title="Efeitos automáticos aplicados a esta arma">⚙️ ${w.mods.map(esc).join(' · ')}</small>`:''}</div><div class="bt"><button class="pri" data-a="atq" data-id="${w.id}">Atacar</button><button data-a="dano" data-id="${w.id}">Dano</button><button data-a="crit" data-id="${w.id}" title="Dados de dano ×${w.critM}">Crít.</button><button data-a="calcarma" data-id="${w.id}" title="Abrir na calculadora de dano">🧮</button>${w.nat&&!String(w.id).startsWith('pexvib')?`<button data-an="editar" data-id="${w.id}" title="Editar arma natural">✎</button><button data-an="apagar" data-id="${w.id}" title="Remover arma natural">✕</button>`:''}${w.id=='des'?'<button data-a="desedit" title="Editar ataque desarmado">✏️ Editar</button>':''}</div></div>`).join('')}</div>`}

function perHTML(f,D){
 return `<div class="card"><h3>Perícias <span class="acc mut2">treinadas: ${D.trein}</span></h3><div class="sktop"><input type="search" id="skq" placeholder="Buscar perícia…" value="${esc(UI.q)}" aria-label="Buscar perícia"><select id="skf" aria-label="Filtro">${optsOf([['todas','Todas'],['uteis','Úteis (sem “só treinada” destreinadas)'],['trein','Treinadas'],['fav','Favoritas']],UI.sk)}</select><button class="mini" data-a="skadd" title="Adicionar perícia personalizada">＋</button></div>
 <div class="skh"><span></span><span>Trn</span><span>Perícia</span><span>Atr</span><span>Outros</span><span style="text-align:right">Total</span></div><div class="sks">${skillList(f).map(s=>{const st=f.per[s.k]||{};return `<div class="sk${st.tr?' tr':''}" data-sk="${s.k}" data-nm="${esc(norm(s.l))}"${s.fl.includes('t')?' data-t="1"':''}${s.fl.includes('o')?' data-o="1"':''}>
 <button class="star${f.fav[s.k]?' on':''}" data-a="fav" data-id="${s.k}" aria-label="Favoritar ${esc(s.l)}">★</button><input type="checkbox" data-p="per.${s.k}.tr" ${st.tr?'checked':''} aria-label="Treinada: ${esc(s.l)}">
 <button class="nm" data-a="rolls" data-id="${s.k}" title="Rolar ${esc(s.l)}">${esc(s.l)}${s.fl.includes('t')?'<i>só trein.</i>':''}${s.fl.includes('a')||D.pdaAll?'<i title="'+(s.fl.includes('a')?'Penalidade de armadura':'Sem proficiência com a armadura/escudo: penalidade em todas as perícias')+'">pda</i>':''}${s.custom?`<i data-a="skdel" data-id="${s.k}" title="Remover perícia">✕</i>`:''}</button>
 <span class="atc"><select data-p="per.${s.k}.at" aria-label="Atributo">${ATR.map(a=>`<option value="${a[0]}"${(st.at||s.at)==a[0]?' selected':''}>${a[2]}</option>`).join('')}</select><button class="axb${D.sk[s.k].ax.length?' on':''}" data-a="skax" data-id="${s.k}" title="${D.sk[s.k].ax.length?'Somando também: '+D.sk[s.k].ax.map(k=>ATRN[k][1]).join(', ')+' (clique para mudar)':'Somar outro atributo a esta perícia'}" aria-label="Atributos extras de ${esc(s.l)}">${D.sk[s.k].ax.length?'+'+D.sk[s.k].ax.length:'＋'}</button></span>
 <input class="o" type="number" data-p="per.${s.k}.o" value="${st.o||0}" aria-label="Outros">
 <span class="tot" data-out="sk.${s.k}"></span></div>`}).join('')}</div></div>`}

const mainHTML=(f,D)=>`<div class="main2"><div class="col">${atrHTML(f,D)}${recHTML(f,D)}${contHTML(f)}${atqHTML(f,D)}${typeof AX=='object'?AX.card(f):''}${rollsCard()}</div><div class="col">${retratoHTML(f)}${perHTML(f,D)}</div></div>`;

/* ---- retrato (aparência): zoom, enquadramento e — na Biografia — versão grande com formato à escolha ---- */
const RT_FMT=[['1/1','Quadrado 1:1'],['3/4','Retrato 3:4'],['2/3','Retrato 2:3'],['4/3','Paisagem 4:3'],['16/9','Paisagem 16:9']];
const RT_TAM=[['n','Normal'],['g','Grande'],['m','Máximo']],RT_PX={n:340,g:560,m:900};
const rtAsp=r=>{const m=String(r||'1/1').match(/^(\d+)\/(\d+)$/);return m?+m[1]/+m[2]:1};
function retratoHTML(f,big){const has=!!f.img,pos=f.imgPos||{x:50,y:50},z=imgZ(f),bi=f.bioImg||{t:'g',r:'1/1'},r=big?bi.r:'1/1',mx=big?(RT_PX[bi.t]||560):340;
 return `<div class="card retrato${big?' grande':''}"><h3>${big?'Imagem do personagem':'Aparência'} <span class="acc">${has?`<button class="mini" data-a="imgzoom" title="Ver a imagem inteira">⤢</button> `:''}<button class="mini" data-a="imgfile" title="Escolher imagem do computador">📁 Do computador</button> <button class="mini" data-a="imglink" title="Usar o endereço de uma imagem da internet">🔗 Colar link</button>${has?` <button class="mini" data-a="imgdel" title="Remover imagem">✕</button>`:''}</span></h3>
 <div class="rt-box${has?'':' vazio'}" id="rt-drop" tabindex="0" data-ra="${rtAsp(r)}" style="max-width:${mx}px;aspect-ratio:${esc(r.replace('/',' / '))}" aria-label="Retrato do personagem: arraste uma imagem, cole com Ctrl+V ou clique para escolher">
  ${has?`<img id="rt-img" class="rt-z" data-rz="1" data-z="${z}" data-px="${pos.x}" data-py="${pos.y}" src="${esc(f.img)}" alt="Aparência de ${esc(f.nome)}" style="object-position:${pos.x}% ${pos.y}%" referrerpolicy="no-referrer" draggable="false"><div class="rt-err" hidden>Não foi possível carregar esta imagem. Alguns sites bloqueiam o uso externo — baixe a imagem e use “Do computador”.</div>`:`<div class="rt-ph" data-a="imgfile"><b>🖼️</b><span>Clique, arraste uma imagem aqui<br>ou cole (Ctrl+V)</span></div>`}
 </div>
 ${has?`<div class="rt-zoom" style="max-width:${mx}px"><button class="mini" data-a="imgzm" title="Diminuir zoom" aria-label="Diminuir zoom">🔍−</button><input type="range" min="0.5" max="4" step="0.05" value="${z}" data-rt="z" aria-label="Zoom da imagem"><button class="mini" data-a="imgzp" title="Aumentar zoom" aria-label="Aumentar zoom">🔍＋</button><output class="rt-zv">${Math.round(z*100)}%</output><button class="mini" data-a="imgz1" title="Voltar ao zoom e enquadramento originais">⟲</button></div>
 <div class="rt-pos" style="max-width:${mx}px"><label>↔<input type="range" min="0" max="100" value="${pos.x}" data-rt="x" aria-label="Enquadramento horizontal"></label><label>↕<input type="range" min="0" max="100" value="${pos.y}" data-rt="y" aria-label="Enquadramento vertical"></label></div>
 `:''}
 ${big&&has?`<div class="rt-fmt" style="max-width:${mx}px"><label>Tamanho<select data-rt="tam" aria-label="Tamanho da imagem na Biografia">${optsOf(RT_TAM,bi.t)}</select></label><label>Formato<select data-rt="fmt" aria-label="Formato da imagem na Biografia">${optsOf(RT_FMT,bi.r)}</select></label></div>`:''}
 <div class="rt-link" id="rt-link" hidden><input type="url" id="rt-url" placeholder="https://… (endereço da imagem)" aria-label="Link da imagem"><button class="pri mini" data-a="imglinkok">Usar</button><button class="mini" data-a="imglinkx">Cancelar</button></div>
 <input type="file" id="rt-file" accept="image/*" class="sr" tabindex="-1" aria-hidden="true"></div>`}

/* proficiência com armaduras: aviso + atalhos no card de Defesa */
function profDefHTML(f,D){const P=f.prof.arm||[];
 const ck=(k,l)=>`<label title="${l}"><input type="checkbox" data-a2="prof" data-id="arm.${k}" ${P.includes(k)?'checked':''}>${l.replace('Armaduras ','').replace('Escudos','Escudo')}</label>`;
 const av=D.semProf.length?`<div class="pdaw">⚠️ Sem proficiência: ${D.semProf.map(x=>esc(x.it.n)+' ('+x.tipo+')').join(', ')} → <b>${D.pdaAll}</b> em <b>todas</b> as perícias e ataques.</div>`:'';
 return `<div class="prof2"><span>Proficiência:</span>${ck('lev','Armaduras leves')}${ck('pes','Armaduras pesadas')}${ck('esc','Escudos')}</div>${av}`}

/* ---- inventário ---- */
/* grupos do inventário (na ordem em que aparecem); cada item cai no primeiro grupo cujo teste bater */
const GINV=[
 ['arma','⚔️ Armas',i=>i.tipo=='arma'],
 ['armadura','🛡️ Armaduras',i=>i.tipo=='armadura'],
 ['escudo','🔰 Escudos',i=>i.tipo=='escudo'],
 ['municao','🏹 Munições',i=>/^Munições/.test(i.c||'')],
 ['magico','🔮 Itens mágicos',i=>/mágic|Artefatos|^Itens litúrgicos/i.test(i.c||'')],
 ['alquimico','⚗️ Alquímicos',i=>/^Alquímicos/.test(i.c||'')],
 ['aventura','🎒 Equipamento de aventura',i=>i.c=='Equipamento de aventura'],
 ['ferramenta','🛠️ Ferramentas',i=>i.c=='Ferramentas'],
 ['vestuario','👘 Vestuário',i=>i.c=='Vestuário'],
 ['alimento','🍖 Alimentação',i=>/^Alimentação/.test(i.c||'')],
 ['esoterico','🔯 Esotéricos',i=>i.c=='Esotéricos'],
 ['musica','🎻 Instrumentos musicais',i=>i.c=='Instrumentos musicais'],
 ['animal','🐴 Animais e veículos',i=>i.c=='Animais'||i.c=='Veículos'],
 ['casa','🪑 Mobílias, aparatos e bases',i=>/^(Mobílias|Aparatos|Bases)/.test(i.c||'')],
 ['outro','📦 Outros',()=>true]];
const grupoInv=i=>(GINV.find(g=>g[2](i))||GINV[GINV.length-1])[0];
/* detalhes do item (expandido): descrição, estatísticas, melhorias, encantos e aprimoramentos da magia */
function itemDet(i){const f=cur(),L=[];
 const row=(k,v)=>v?`<div class="idr"><b>${esc(k)}</b> ${v}</div>`:'';
 const stat=[i.c,i.esp?(espEf(f,i)!=num(i.esp)?`${i.esp} → ${espEf(f,i)} esp. 🎒`:i.esp+' esp.'):'sem espaço',i.p!=null?T(i.p):'sem preço',i.q>1?'quantidade '+i.q:''].filter(Boolean).map(esc).join(' · ');
 L.push(`<div class="idr mut2">${stat}</div>`);
 if(i.tipo=='arma')L.push(row('Arma',esc(`${i.dano||'—'} · crítico ${i.critA<20?i.critA+'/':''}x${i.critM} · ${i.atq=='pont'?'Pontaria':'Luta'}${i.tdano?' · '+i.tdano:''}${i.alc&&i.alc!='—'?' · alcance '+i.alc:''}`)));
 if(i.tipo=='armadura'||i.tipo=='escudo')L.push(row(i.tipo=='escudo'?'Escudo':'Armadura',esc(`Defesa +${i.def||0} · penalidade ${i.pen||0}${i.pesada?' · pesada':''}`)));
 L.push(i.d?`<p class="idd">${esc(i.d).replace(/\n/g,'<br>')}</p>`:'<p class="dica">Sem descrição. Use ✎ Editar para escrever uma.</p>');
 if((i.apl||[]).length)L.push(`<div class="idr"><b>🧪 Aprimoramentos aplicados</b><ul class="ap">${i.apl.map(a=>`<li>${a.n>1?'<b>×'+a.n+'</b> ':''}${esc(a.t)}</li>`).join('')}</ul></div>`);
 if((i.mel||[]).length)L.push(`<div class="idr"><b>✨ Melhorias</b><ul class="ap">${i.mel.map(m=>{const x=ITEMS.find(y=>y.n==m.n&&y.c==MEL_CAT);return `<li><b>${esc(m.n=='Aprimorado'&&m.sk?'Aprimorado ('+((PER.find(p=>p[0]==m.sk)||[,m.sk])[1])+')':m.n=='Material Especial'&&melMats(m).length?'Material Especial: '+melMats(m).map(z=>z.split(' — ')[0]).join(' + '):m.n)}</b>${x?' — '+esc(melResumo(x.txt)):''}</li>`}).join('')}</ul></div>`);
 if((i.enc||[]).length)L.push(`<div class="idr"><b>🔮 Encantos</b><ul class="ap">${i.enc.map(n=>{const x=ITEMS.find(y=>y.n==n&&/^Encantos/.test(y.c));return `<li><b>${esc(n)}</b>${x?' — '+esc(melResumo(x.txt).replace(/\s*Pré-requisito:.*$/,'')):''}</li>`}).join('')}</ul></div>`);
 if((i.gc||[]).length)L.push(row('⚡ Uso gasta',esc(custoRot(f,i))));
 if((i.au||[]).length)L.push(row('⚙️ Automação',esc(i.au.length+' efeito'+(i.au.length>1?'s':'')+' (aba Automação)')));
 return `<div class="idet">${L.join('')}</div>`}
function itemHTML(i){const eqb=['arma','armadura','escudo'].includes(i.tipo);
 const sub=[i.c,i.esp?(espEf(cur(),i)!=num(i.esp)?`${i.esp} → ${espEf(cur(),i)} esp. 🎒`:i.esp+' esp.'):'sem espaço',i.tipo=='arma'?`${i.dano||'—'} · crít. ${i.critA<20?i.critA+'/':''}x${i.critM} · ${i.atq=='pont'?'Pontaria':'Luta'}`:'',i.tipo=='armadura'||i.tipo=='escudo'?`Def +${i.def||0} · pda ${i.pen||0}${i.pesada?' · pesada':''}`:'',i.p!=null?T(i.p):'',(i.mel||[]).length?'✨ '+melTxt(i):'',(i.enc||[]).length?'🔮 '+i.enc.join(', '):''].filter(Boolean).join(' · ');
 const aberto=!!(UI.iopen&&UI.iopen[i.id]);
 return `<div class="it${i.eq?' eq':''}${aberto?' aberto':''}"><div class="n">${!i.eq&&pilhaIguais(cur(),i).length?`<span class="arr" data-arr="${i.id}" title="Arraste até um item igual para empilhar" aria-hidden="true">⠿</span>`:''}<b class="itn" data-a="iabre" data-id="${i.id}" role="button" tabindex="0" aria-expanded="${aberto}" title="${aberto?'Minimizar':'Expandir para ver a descrição'}"><span class="seta">${aberto?'▾':'▸'}</span> ${esc(i.n)}</b><small title="${esc(sub)}">${esc(sub)}</small></div>
 <div class="q"><button class="mini" data-a="iq" data-id="${i.id}" data-v="-1" aria-label="Diminuir">−</button><span class="qn">${i.q}</span><button class="mini" data-a="iq" data-id="${i.id}" data-v="1" aria-label="Aumentar">+</button></div>
 <div class="b"><button data-fchat="inv" data-id="${i.id}" title="Envia a descrição do item ao chat, em letra pequena">💬</button>${typeof ITM=='object'?ITM.botoes(i):''}${window.PP&&PP.tem(i)?`<button data-pp="${i.id}" title="${PP.verbo(i)}: aplica a magia sem gastar PM e gasta 1 unidade">${PP.ico(i)}</button>`:''}${window.ALQ&&ALQ.tem(i)?`<button data-alq="${i.id}" title="Usar: rolar o dano ou a cura">🧪</button>`:''}${(i.gc||[]).length?`<button data-a="iusar" data-id="${i.id}" title="Usar (gasta ${esc(custoRot(cur(),i))})">⚡</button>`:''}<button class="${i.eq?'on':''}" data-a="ieq" data-id="${i.id}" title="${i.eq?(i.tipo=='arma'?'Empunhada — clique para guardar':eqb?'Vestida — clique para tirar':'Em uso — clique para tirar'):(i.tipo=='arma'?'Empunhar':eqb?'Vestir':'Usar/vestir (ativa os efeitos “só equipado”)')}">${i.tipo=='arma'?'⚔️':eqb?'🛡️':'💍'}</button><button class="${i.car?'on':''}" data-a="icar" data-id="${i.id}" title="Conta na carga (na mochila)">🎒</button><details class="mais"><summary title="Mais ações">⋯</summary><div class="menu">${eqb?`<button data-a="ienc" data-id="${i.id}" title="Encantos${(i.enc||[]).length?' ('+i.enc.length+')':''}" class="${(i.enc||[]).length?'on':''}">🔮</button>`:''}<button data-a="imel" data-id="${i.id}" title="Melhorias${(i.mel||[]).length?' ('+i.mel.length+')':''}" class="${(i.mel||[]).length?'on':''}">✨</button><button data-a="auir" data-id="inv" data-pid="${i.id}" title="Automação${(i.au||[]).length?' ('+i.au.length+' efeitos)':''}" class="${(i.au||[]).length?'on':''}">⚙️</button>${i.q>1?`<button data-a="isep" data-id="${i.id}" title="Desempilhar">⑂</button>`:''}${pilhaIguais(cur(),i).length?`<button data-a="iemp" data-id="${i.id}" title="Empilhar os iguais">⧉</button>`:''}<button data-a="iedit" data-id="${i.id}" title="Editar">✎</button><button data-a="isell" data-id="${i.id}" title="Vender">💰</button><button data-a="ientregar" data-id="${i.id}" title="Entregar a outro jogador da campanha">🎁</button><button data-a="idel" data-id="${i.id}" title="Remover">🗑</button></div></details></div>${aberto?itemDet(i):''}</div>`}
function invHTML(f,D){const A=f.aj;
 return `<div class="card"><h3>Bolsa <span class="acc mut2">1 TO = 10 T$ · 1 T$ = 10 TC</span></h3><div class="bolsa">
  ${A.platina?`<label class="coin">TP${nn('din.tp',f.din.tp,'min="0" step="1" data-ty="int"')}</label>`:''}<label class="coin">TO${nn('din.to',f.din.to,'min="0" step="1" data-ty="int"')}</label><label class="coin">T$${nn('din.ts',f.din.ts,'min="0" step="1" data-ty="int"')}</label><label class="coin">TC${nn('din.tc',f.din.tc,'min="0" step="1" data-ty="int"')}</label>
  <div class="totc"><span data-out="wallet"></span><small>total em tibares</small></div></div>
  <div class="row" style="margin-top:10px"><input type="number" id="movT" min="0" step="any" placeholder="valor em T$" style="width:130px" aria-label="Valor em T$"><button data-a="rec">＋ Receber</button><button data-a="gas">− Gastar</button><span class="grow"></span><button class="pri" data-a="mkt">🛒 Ir ao mercado</button></div></div>
 <div class="card" style="margin-top:14px"><h3>Carga <span class="acc mut2" data-out="cargaMsg"></span></h3><div class="carga" data-out-cls="carga"><i data-bar="carga"></i><em></em><span><span data-out="cargaTxt"></span><span data-out="cargaLim"></span></span></div>
  ${GINV.map(([t,l])=>{const L=f.inv.filter(i=>grupoInv(i)==t);return L.length?`<details class="ig" data-ig="${t}"${(UI.igc||{})[t]?'':' open'}><summary><span class="igt">${l}</span><span class="igc">${L.reduce((a,i)=>a+i.q,0)}</span></summary><div class="lst">${L.sort((a,b)=>AZ(a.n,b.n)).map(itemHTML).join('')}</div></details>`:''}).join('')||'<p class="dica">Inventário vazio.</p>'}
  <div class="row" style="margin-top:12px"><button data-a="inew">＋ Item manual</button><button data-a="iabretudo" title="Mostrar a descrição de todos os itens">▾ Expandir todos</button><button data-a="ifechatudo" title="Esconder as descrições">▸ Minimizar todos</button></div></div>
 <div class="card" style="margin-top:14px"><h3>Histórico de compras</h3>${f.hist.length?f.hist.map((h,n)=>`<div class="hist"><b>${new Date(h.t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</b> — ${esc(h.itens.map(x=>x.q+'× '+x.n).join(', '))}<br>subtotal ${T(h.sub)}${h.d?` · desc. − ${T(h.d)}`:''}${h.a?` · acrésc. + ${T(h.a)}`:''} · <b>total ${T(h.total)}</b>${n==0?` <button class="mini" data-a="estorno" style="margin-left:8px">Estornar última</button>`:''}</div>`).join(''):'<p class="dica">Nenhuma compra registrada.</p>'}</div>`}

/* ---- poderes e magias ---- */
function apHTML(p){return p.ap&&p.ap.length?`<ul class="ap">${p.ap.map(a=>`<li>${esc(a).replace(/^(\+\d+ PM|[–-]\d+ PM|\+\d+ PM)/,'<b>$1</b>')}</li>`).join('')}</ul>`:''}
function pwHTML(p,tipo){const meta=[];
 if(tipo=='mag'){meta.push(MTIPO[p.t]||'',p.ci+'º círculo',ESC[p.es]||'',EXEC[p.e]||'',p.al?ALC[p.al]||p.al:'',p.av,p.ar&&'Área: '+p.ar,p.ef&&'Efeito: '+p.ef,p.du?(DUR[p.du]||p.du)+(p.ds?' ('+p.ds+')':''):'',p.rs&&'Resist.: '+p.rs,p.dm&&p.dm.length?'Dano: '+p.dm.join(' + '):'')}
 else meta.push(PTIPO[p.t]||'',p.s,EXEC[p.e]||'');
 return `<details class="pw"><summary><b>${esc(p.n)}</b>${p.c?`<span class="cost">${p.c} PM</span>`:''}${gcChips(cur(),p)}${p.or?`<small class="pw-or" title="Origem: ${esc(p.or)}">${esc(p.or)}</small>`:''}<small>${tipo=='mag'?p.ci+'º · '+(MTIPO[p.t]||''):esc(p.s||PTIPO[p.t]||'')}</small></summary><div class="corpo"><div class="meta">${meta.filter(Boolean).map(m=>`<span>${esc(m)}</span>`).join('')}</div><p>${esc(p.d)}</p>${apHTML(p)}${p.f?`<small class="mut2">${esc(p.f)}</small>`:''}
 ${tipo=='pod'?paHTML(cur(),p)+selHTML(cur(),p):''}<div class="acoes row" style="margin-top:8px"><button data-fchat="${tipo}" data-id="${p.id}" title="Envia o texto ao chat, em letra pequena">💬 Chat</button>${tipo=='pod'&&typeof pdTem=='function'&&pdTem(p)?`<button class="pri" data-a="pdano" data-id="${p.id}" title="Gasta o custo e rola o dano, com opções (js/fichas/poder-dano.js)">💥 Usar${custoRot(cur(),p)?' ('+custoRot(cur(),p)+')':''}</button>`:temCusto(p)||tipo=='mag'?`<button class="pri" data-a="usar${tipo}" data-id="${p.id}">${tipo=='mag'?'Lançar':'Usar'}${custoRot(cur(),p)?' ('+custoRot(cur(),p)+')':''}</button>`:''}${tipo=='mag'?`<button data-a="calcmag" data-id="${p.id}" title="Calcular dano e custo em PM (aprimoramentos, reduções…)">🧮 Calcular</button>`:''}<button data-a="auir" data-id="${tipo}" data-pid="${p.id}" title="Efeitos automáticos deste ${tipo=='mag'?'magia':'poder'}">⚙️ Automação${(p.au||[]).length?' ('+p.au.length+')':''}</button><button data-a="pedit" data-id="${tipo}" data-pid="${p.id}">✎ Editar</button><button data-a="${tipo}del" data-id="${p.id}">🗑 Remover da ficha</button></div></div></details>`}
function podHTML(f,D){usosSync(f);if(typeof auGrantSync=='function'&&auGrantSync(f))save();const L=f.pod;return `<div class="card"><h3>Poderes e habilidades <span class="acc"><button class="mini" data-a="hbsync" title="Adiciona as habilidades da raça e das classes (até o nível atual) que ainda não estão na ficha">⟳ Sincronizar</button> <button class="pri mini" data-a="cat" data-id="pod">＋ Do catálogo</button> <button class="mini" data-a="pnew" data-id="pod">＋ Personalizado</button></span></h3>${chHTML(f)}${contBarHTML(f)}
 ${L.length>8?`<div class="row" style="margin:6px 0"><button class="mini" data-a="pgabre">▾ Abrir grupos</button><button class="mini" data-a="pgfecha">▸ Recolher grupos</button></div>`:''}${Object.keys(PTIPO).map(t=>{const g=L.filter(p=>(p.t||'custom')==t).sort((a,b)=>a.n.localeCompare(b.n,'pt',AZO));return g.length?`<details class="gg" data-gg="${t}"${(UI.pgc||{})[t]?'':' open'}><summary class="gh">${PTIPO[t]}<span class="gn">${g.length}</span></summary>`+g.map(p=>pwHTML(p,'pod')).join('')+`</details>`:''}).join('')||'<p class="dica">Nenhum poder ainda.</p>'}</div>`}
function magHTML(f,D){const L=f.mag;return `<div class="card"><h3>Magias <span class="acc mut2">CD <b data-out="cd"></b> · PM <b data-out="pmTxt"></b> <button class="pri mini" data-a="cat" data-id="mag">＋ Do catálogo</button> <button class="mini" data-a="pnew" data-id="mag">＋ Personalizada</button></span></h3>${contBarHTML(f)}${selMagiasHTML(f)}
 ${[1,2,3,4,5].map(c=>{const g=L.filter(p=>p.ci==c).sort((a,b)=>a.n.localeCompare(b.n,'pt',AZO));return g.length?`<div class="gh">${c}º círculo</div>`+g.map(p=>pwHTML(p,'mag')).join(''):''}).join('')||'<p class="dica">Nenhuma magia ainda.</p>'}</div>`}

/* ---- biografia / efeitos / ajustes ---- */
function dstTabHTML(f){return `<div class="dst-wrap">${distBioHTML(f)}</div>`}
/* biografia: [chave, rótulo, exemplo, curto?] — os dados ficam em f.bio; campos do jogador em f.bio.extra */
const BIO_GRUPOS=[
 ['id','🪪 Identidade',[['apelido','Apelidos','',1],['idade','Idade','',1],['genero','Gênero e pronomes','',1],['altura','Altura','',1],['peso','Peso','',1],['olhos','Olhos','',1],['cabelo','Cabelos','',1],['pele','Pele','',1],['terra','Terra natal','',1],['mora','Onde vive','',1],['oficio','Ocupação','',1],['idiom','Sotaque ou jeito de falar','',1]]],
 ['apar','👁️ Aparência',[['apar','Aparência geral'],['marcas','Marcas, cicatrizes e tatuagens'],['vestes','Roupas e objetos que sempre carrega']]],
 ['pers','🎭 Personalidade',[['pers','Personalidade'],['qual','Qualidades'],['defeitos','Defeitos'],['ideais','Ideais e valores','No que acredita? O que nunca faria?'],['medos','Medos'],['manias','Manias e hábitos'],['gostos','Gosta de'],['desgostos','Não gosta de']]],
 ['hist','📜 História',[['infancia','Origem e infância'],['hist','História'],['marco','Acontecimento que mudou tudo'],['aventura','Por que se tornou aventureiro?'],['segredo','Segredos','Quem abre a ficha consegue ler, inclusive o mestre']]],
 ['lacos','🤝 Laços',[['familia','Família'],['aliados','Amigos e aliados'],['rivais','Rivais e inimigos'],['mentor','Mentor ou pessoa que inspira'],['grupos','Organizações e lealdades'],['fe','Fé e relação com os deuses']]],
 ['obj','🎯 Objetivos',[['obj','Objetivos'],['sonho','Maior sonho'],['dividas','Promessas e dívidas']]],
 ['extra','📝 Extras',[['frase','Frase marcante','',1],['musica','Música tema','',1],['notas','Anotações']]]];
/* uma seção por vez: a escolhida fica em UI.bioSec */
const bioFeitos=(f,k)=>k=='meus'?(f.bio.extra||[]).filter(x=>x.t||x.v).length:BIO_GRUPOS.find(g=>g[0]==k)[2].filter(c=>String(f.bio[c[0]]||'').trim()).length;
function bioCampo(f,[k,l,ex,curto]){const v=esc(f.bio[k]||''),ph=ex?` placeholder="${ex}"`:'';
 return `<label class="bio-f">${l}${curto?`<input type="text" data-p="bio.${k}" data-live="1" value="${v}"${ph}>`:`<textarea rows="3" data-p="bio.${k}" data-live="1"${ph}>${v}</textarea>`}</label>`}
function bioMeus(f){return `<p class="dica">Crie o que quiser: “Companheiro”, “Profecia”, “Diário”…</p>${(f.bio.extra||[]).map((x,i)=>`<div class="bio-meu"><div><input type="text" data-p="bio.extra.${i}.t" data-live="1" value="${esc(x.t||'')}" placeholder="Título" aria-label="Título do campo"><button type="button" class="mini" data-bio="del" data-i="${i}" aria-label="Apagar campo">🗑️</button></div><textarea rows="3" data-p="bio.extra.${i}.v" data-live="1" aria-label="Texto do campo">${esc(x.v||'')}</textarea></div>`).join('')}<button type="button" data-bio="add">＋ Novo campo</button>`}
function bioPainel(f){
 const abas=BIO_GRUPOS.map(g=>[g[0],g[1]]).concat([['meus','✨ Meus campos']]),k=abas.some(a=>a[0]==UI.bioSec)?UI.bioSec:'id',g=BIO_GRUPOS.find(x=>x[0]==k);
 return `<div class="card bio-p"><nav class="bio-nav" aria-label="Seções da biografia">${abas.map(([a,t])=>{const [ic,...n]=t.split(' '),q=bioFeitos(f,a);return `<button type="button" data-bio="sec" data-i="${a}" aria-pressed="${a==k}"><span aria-hidden="true">${ic}</span>${n.join(' ')}${q?`<small title="${q} preenchidos">${q}</small>`:''}</button>`}).join('')}</nav>
 <h3>${abas.find(a=>a[0]==k)[1]}</h3>${g?`<div class="bio-campos${k=='id'?' curtos':''}">${g[2].map(c=>bioCampo(f,c)).join('')}</div>`:bioMeus(f)}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bio]'),f=b&&cur();if(!f)return;
 if(b.dataset.bio=='sec'){UI.bioSec=b.dataset.i;renderFichas();return}
 const L=f.bio.extra||(f.bio.extra=[]),i=+b.dataset.i;
 if(b.dataset.bio=='add')L.push({t:'',v:''});
 else{if((L[i].t||L[i].v)&&!confirm('Apagar este campo e o que está escrito nele?'))return;L.splice(i,1)}
 save();renderFichas()});
function bioHTML(f){const P=f.prof;return `<div class="bio-grid"><div class="bio-foto">${retratoHTML(f,true)}</div>${bioPainel(f)}<div class="bio-tracos"><div class="card"><h3>Traços</h3>${fld('Idiomas',ip('idiomas',f.idiomas,'data-live="1" placeholder="Comum, Élfico…"'))}<br>${fld('Resistências, imunidades e sentidos',`<textarea data-p="tracos" data-live="1" style="min-height:70px">${esc(f.tracos)}</textarea>`)}
 <div class="gh">Proficiências — armas</div><div class="tg">${[['simples','Simples'],['marcial','Marciais'],['exotica','Exóticas'],['fogo','De fogo']].map(([k,l])=>`<label><input type="checkbox" data-a2="prof" data-id="armas.${k}" ${P.armas.includes(k)?'checked':''}>${l}</label>`).join('')}</div>
 <div class="gh">Proficiências — armaduras</div><div class="tg">${[['lev','Leves'],['pes','Pesadas'],['esc','Escudos']].map(([k,l])=>`<label><input type="checkbox" data-a2="prof" data-id="arm.${k}" ${P.arm.includes(k)?'checked':''}>${l}</label>`).join('')}</div></div></div></div>`}
function efHTML(f){return `<div class="card"><h3>Efeitos e modificadores <span class="acc"><button class="pri mini" data-a="efadd">＋ Novo efeito</button></span></h3>
 <p class="dica">Bônus/penalidades temporários ou permanentes (poções, magias, condições, itens). Ligue e desligue com a caixinha — tudo se recalcula na hora.</p>
 ${f.ef.map((e,i)=>`<div class="ef"><input type="checkbox" data-p="ef.${i}.on" ${e.on?'checked':''} aria-label="Ativo"><input type="text" data-p="ef.${i}.n" value="${esc(e.n)}" placeholder="Nome do efeito" aria-label="Nome"><select data-p="ef.${i}.alvo" aria-label="Alvo">${optsOf(alvosDe(f,e.alvo),e.alvo)}</select><input type="number" data-p="ef.${i}.v" value="${e.v}" aria-label="Valor"><button class="mini" data-a="efdel" data-id="${i}" aria-label="Remover">✕</button></div>`).join('')||'<p class="dica">Nenhum efeito.</p>'}</div>`}
function cfgHTML(f){const A=f.aj,ck=(p,l,r)=>`<label><input type="checkbox" data-p="${p}" ${getp(f,p)?'checked':''} ${r?'data-r="1"':''}>${l}</label>`;
 return `<div class="card"><h3>Ajustes da ficha</h3><div class="cfg">${ck('aj.showR','Mostrar atributo racial',1)}${ck('aj.auto','Habilidades automáticas de raça e classe')}${ck('aj.efauto','Efeitos automáticos nos poderes (bônus numéricos simples do catálogo)')}${ck('aj.showT','Mostrar bônus temporário de atributo',1)}${ck('aj.platina','Mostrar platina (TP)',1)}${ck('aj.meioDef','Somar meio nível à Defesa (defesa progressiva)')}${ck('aj.multEsc','Permitir equipar mais de um escudo (soma Defesa e penalidade de cada um)')}${ck('aj.manual','PV/PM máximos manuais',1)}</div>
 <div class="gh">PV / PM automáticos</div><div class="cfg">${fld('PV extra por nível',nn('aj.pvNivel',A.pvNivel))}${fld('PM extra por nível',nn('aj.pmNivel',A.pmNivel))}${fld('PV extra total',nn('aj.pvBonus',A.pvBonus))}${fld('PM extra total',nn('aj.pmBonus',A.pmBonus))}${fld('Carga base',nn('aj.cargaBase',A.cargaBase))}</div>
 
 <div class="gh">🎨 Tema desta ficha</div>${typeof temaFichaHTML=='function'?temaFichaHTML(f):''}
  <div class="gh">Abas</div><div class="row"><button data-abas="reset">↺ Voltar à ordem padrão</button></div>
 <div class="gh">Dados</div><div class="row"><button data-a="exp">⇩ Exportar esta ficha</button><button data-a="imp" title="Ficha do site ou do Foundry VTT (.json)">⇪ Importar (site ou Foundry)</button></div><div class="row"><button data-fc="gerar" title="Gera um código de 6 caracteres (vale 15 min) para outra pessoa importar uma cópia">🔢 Gerar código</button><button data-fc="importar">🔢 Importar por código</button></div></div>`}

/* ---------- atualização leve (sem recriar inputs → foco e Tab preservados) ---------- */
function refresh(){const f=cur();if(!f)return;const D=derive(f),O={nivel:D.nivel,meio:D.meio,treino:'+'+D.treino,pvMax:D.pvMax,pmMax:D.pmMax,def:D.def,pda:D.pda,cd:D.cd,desl:(num(f.desl)+num(D.E&&D.E.desl))+' m',wallet:T(D.wallet/10),xpN:D.nivel>=20?'máx.':D.xpN,
  rd:D.rd,xpMsg:D.nivel>=20?'':num(f.xp)>=D.xpN?'⬆ Pode subir de nível!':`faltam ${Math.max(0,D.xpN-num(f.xp))} XP`,
  pmTxt:f.pm.v+(num(f.pm.t)>0?'+'+num(f.pm.t):'')+'/'+D.pmMax,cargaTxt:`Carga ${D.carga.v}`,cargaLim:`limite ${D.carga.limit}${D.carga.io?` (🎒 +${D.carga.ioBonus} Int)`:''} · máx. ${D.carga.max}`,cargaMsg:D.carga.acima?'⚠️ acima do máximo':D.carga.sob?'⚠️ sobrecarregado':'ok'};
 Object.keys(D.cds).forEach(k=>O['cds.'+k]=D.cds[k]);
 ATR.forEach(([k])=>O['atr.'+k]=sgn(D.atr[k]));Object.keys(D.sk).forEach(k=>O['sk.'+k]=sgn(D.sk[k].tot));D.atq.forEach(w=>O['atq.'+w.id]=sgn(w.bAtq));
 document.querySelectorAll('#fx [data-out]').forEach(e=>{const v=O[e.dataset.out];if(v!==undefined)e.textContent=v});
 document.querySelectorAll('#fx [data-sk]').forEach(e=>e.classList.toggle('tr',D.sk[e.dataset.sk]?.tr));
 const bar=(n,p)=>{const e=document.querySelector(`#fx [data-bar="${n}"]`);if(e)e.style.width=clamp(p,0,100)+'%'};
 [['pv',D.pvMax],['pm',D.pmMax]].forEach(([t,mx])=>{const v=Math.max(0,num(f[t].v)),tv=Math.max(0,num(f[t].t)),tot=Math.max(mx,v+tv);bar(t,tot>0?v*100/tot:0);bar(t+'t',tot>0?tv*100/tot:0)});bar('xp',D.xpPct);bar('carga',D.carga.pct);
 const c=document.querySelector('#fx .carga');if(c)c.classList.toggle('sob',D.carga.sob);
 fbarRender();
 if(view=='mercado'||$('gaveta').open)compraUI(calc())}

/* ---------- modal genérico ---------- */
function modal(h){$('modal').classList.remove('dlg-temas');$('modal').innerHTML=h;if(!$('modal').open)$('modal').showModal()}
const closeModal=()=>{$('modal').open&&$('modal').close()};

/* trava por requisito: devolve o motivo do bloqueio ('' = a ficha pode pegar).
   Olha nível, classe, raça e divindade; atributos, perícias e outros poderes não são conferidos. */
/* variantes usam os poderes de classe da base (campo v do catálogo, inclusive Mitos, Prazeres e criadas à mão).
   Aqui ficam só os vetos do texto de cada "Poder de <base>": testados no nome e nos pré-requisitos do poder. */
const NV_VETOS={'ermitao':/forma selvagem/,'usurpador':/conhecimento magico/,'piloto':/automato/,'mecanopiloto':/automato/,
 'polimorfo':/segredos da natureza|^(aspecto|espirito) /,'presa de sangue':/totem espiritual|espiritualista/,
 'vingador':/virtude/,'adorador':/virtude paladinesca: castidade/,'zelote':/\bmissas?\b/};
const nvSem=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function nvHerda(nome,base,p){
  const c=(CAT().cls||[]).find(k=>norm(k.n)==norm(nome));if(!c||!c.v)return false;
  const antigo=nvSem(c.n).replace(/ \(antigo\)$/,''),
   dela=nvSem(c.n)=='hanuman (antigo)'?'lutador':nvSem(c.v);
  if(dela!=nvSem(base))return false;
  if(!p)return true;
  if(p.t=='ability')return false;   /* habilidades fixas: a variante só tem as da própria tabela */
  const veto=NV_VETOS[antigo],req=String(p.d||'').split(/Pr[eé]-requisitos?:/i)[1]||'';
  return !veto||!(veto.test(nvSem(p.n))||veto.test(nvSem(req.split('.')[0])))}
/* a raça da ficha atende o nome citado no poder? "Suraggel" vale para Aggelus e Sulfure; "Suraggel (Sulfure)" só para Sulfure */
const rqRaca=(pede,minha)=>{const k=norm(pede),m=norm(minha||'');if(!m)return false;
 const sub=(k.match(/suraggel \((\w+)\)/)||[])[1];if(sub)return m.includes(sub);
 if(k=='aggelus'||k=='sulfure')return m.includes(k);
 if(k=='suraggel')return /suraggel|aggelus|sulfure/.test(m);
 if(/^(sereia|tritao)/.test(k))return /sereia|tritao/.test(m);
 const base=x=>x.replace(/\(.*?\)/g,'').trim().replace(/s$/,'');
 return base(k)==base(m)||base(m).startsWith(base(k)+' ')};
function nvBloq(f,p){
 if(!f||!p)return '';
 const cls=(CAT().cls||[]),tot=(f.classes||[]).reduce((a,c)=>a+num(c.niv),0),
  daClasse=(n,pd)=>(f.classes||[]).filter(c=>norm(c.n||'')==norm(n)||nvHerda(c.n||'',n,pd)||(norm(n)=='cavaleiro'&&norm(c.n||'')=='paladino'&&podAuto(f,'Paladino do Reino'))).reduce((a,c)=>a+num(c.niv),0),
  donas=String(p.s||'').split(',').map(x=>cls.find(c=>norm(c.n)==norm(x.trim()))).filter(Boolean),
  dona=donas.find(c=>daClasse(c.n,p)>0)||donas[0],
  falhas=[];
 /* classe */
 if(['classe','ability','escolha'].includes(p.t)&&dona&&!daClasse(dona.n,p))falhas.push('classe '+donas.map(c=>c.n).join(' ou '));
 /* raça */
 if(p.t=='racial'||(p.t=='escolha'&&!dona)){
  const rs=String(p.s||'').split(/,(?![^(]*\))/).map(x=>x.trim()).filter(Boolean);
  if(rs.length&&!rs.some(x=>/^v[aá]rias/i.test(x))){
   if((p.t=='racial'||(CAT().rac||[]).some(r=>rs.some(x=>rqRaca(x,r.n))))&&!rs.some(x=>rqRaca(x,f.raca)))falhas.push('raça '+rs.join(' ou '))}}
 /* divindade */
 const deuses=(window.DV?DV.validos(f,divToks(f)):divToks(f)).map(d=>norm(d));
 if(p.t=='concedido'){
  const ds=String(p.s||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(ds.length&&!ds.some(d=>deuses.includes(norm(d))))falhas.push('devoção a '+ds.join(' ou '))}
 const txt=(String(p.d||'').split(/Pr[eé]-requisitos?:/i)[1]||'').split(/[.\n]/)[0];
 if(/devoto de um deus/i.test(txt)&&!deuses.length)falhas.push('ser devoto de um deus');
 /* nível */
 if(p.t=='ability'){if(dona){const n=hbNivel(p,dona);if(daClasse(dona.n,p)<n)falhas.splice(0,falhas.length,`${n}º nível de ${dona.n.toLowerCase()}`)}}
 else{
  const R=[...txt.matchAll(/(\d+)\s*[º°ª]?\s*nível(?:\s+de\s+(?:e\s+)?([a-zà-ú]+))?/gi)].map(m=>{
   const quem=m[2]&&norm(m[2]),c=quem?cls.find(c=>norm(c.n)==quem):(p.t=='classe'?dona:null);
   return {n:+m[1],tem:c?daClasse(c.n):tot,txt:`${m[1]}º nível${c?' de '+c.n.toLowerCase():' de personagem'}`}});
  let falta=R.filter(r=>r.tem<r.n);
  /* "6º nível de X ou 8º nível de Y": basta um */
  if(/\bou\b[^,]*nível/i.test(txt)&&falta.length<R.length)falta=[];
  if(falta.length){const i=falhas.findIndex(x=>x.startsWith('classe '));if(i>=0)falhas.splice(i,1);falhas.push(...falta.map(r=>r.txt))}}
 return falhas.length?'requer '+falhas.join(' e '):''}
function catHTML(){const f=cur(),C=CAT(),t=UI.cat,q=norm(UI.mq||''),F=UI.mf||{};let L;
 if(t=='pod'){L=C.pod.filter(p=>(!q||norm(p.n).includes(q))&&(!F.t||p.t==F.t)&&(!F.s||sTem(p.s,F.s))&&!(f&&typeof chOculta=='function'&&chOculta(f,p))&&(F.todos||!nvBloq(f,p)))}
 else{L=C.mag.filter(p=>(!q||norm(p.n).includes(q))&&(!F.t||p.t==F.t)&&(!F.c||p.ci==F.c)&&(!F.e||p.es==F.e))}
 const tem=new Set((t=='pod'?f.pod:f.mag).map(p=>p.n)),subs=sOpcoes(C.pod.filter(p=>!F.t||p.t==F.t));
 const CATPG=40,npg=Math.max(1,Math.ceil(L.length/CATPG)),pg=Math.min(Math.max(UI.catpg||0,0),npg-1),ini=pg*CATPG;UI.catpg=pg;
 return `<div class="topo"><h2>${t=='pod'?'Catálogo de poderes':'Catálogo de magias'} <span class="badge">${L.length}</span></h2><button data-fechar>✕</button></div>
 <div class="mfil"><input type="search" id="mq" placeholder="Buscar pelo nome…" value="${esc(UI.mq||'')}" autofocus>${t=='pod'?`<select data-mf="t">${optsOf(Object.entries(PTIPO).filter(x=>x[0]!='custom'),F.t,'Todos os tipos')}</select>${subs.length||F.s?`<select data-mf="s">${optsOf(subs.map(s=>[s,racaNome(s)]),F.s,subPh(F.t))}</select>`:''}<label><input type="checkbox" data-mf="todos"${F.todos?' checked':''}> Mostrar bloqueados por requisito</label>`:
  `<select data-mf="t">${optsOf(Object.entries(MTIPO),F.t,'Todas as espécies')}</select><select data-mf="c">${optsOf([1,2,3,4,5].map(c=>[c,c+'º círculo']),F.c,'Todos os círculos')}</select><select data-mf="e">${optsOf(Object.entries(ESC),F.e,'Todas as escolas')}</select>`}</div>
 <div class="mlist">${L.slice(ini,ini+CATPG).map((p,i)=>{const bl=t=='pod'?nvBloq(f,p):'';return `<details class="pw"${bl?' style="opacity:.55"':''}><summary><b>${esc(p.n)}</b>${p.c?`<span class="cost">${p.c} PM</span>`:''}<small>${t=='pod'?esc(p.s||PTIPO[p.t]||''):p.ci+'º · '+(MTIPO[p.t]||'')}</small>${tem.has(p.n)?'<span class="badge">na ficha</span>':`<button class="pri mini" data-a="catadd" data-id="${C[t=='pod'?'pod':'mag'].indexOf(p)}">＋${bl?' mesmo assim':''}</button>`}${bl?`<small>🔒 ${esc(bl)}</small>`:''}</summary><div class="corpo"><p>${esc(p.d)}</p>${apHTML(p)}<small class="mut2">${esc(p.f||'')}</small></div></details>`}).join('')||'<p class="dica">Nada encontrado.</p>'}${npg>1?`<div class="row" style="justify-content:center;align-items:center;gap:8px;margin:10px 0"><button type="button" class="mini" data-a="catpg" data-id="${pg-1}"${pg?'':' disabled'}>‹ Anterior</button><span>Página ${pg+1} de ${npg}</span><button type="button" class="mini" data-a="catpg" data-id="${pg+1}"${pg<npg-1?'':' disabled'}>Próxima ›</button></div>`:''}</div>`}


/* lembra categorias recolhidas do inventário */
document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.gg')){(UI.pgc||(UI.pgc={}))[d.dataset.gg]=!d.open;return}if(!d.matches||!d.matches('details.ig'))return;(UI.igc||(UI.igc={}))[d.dataset.ig]=!d.open},true);

document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-a="pgabre"],[data-a="pgfecha"]');if(!el)return;UI.pgc={};if(el.dataset.a=='pgfecha')Object.keys(PTIPO).forEach(k=>UI.pgc[k]=true);renderFichas()});
