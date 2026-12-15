/* Prazeres de Arton: tabelas, calculadora da Tabela I–1, sorteio de medidas e registro na ficha.
   Os dados vêm de PZS.info.tab (pacote opcional). Na ficha, só para personagem adulto. */
const pzT=()=>typeof PZS!='undefined'&&PZS.estado=='ok'&&PZS.info.tab;
const pzTb=(cab,linhas)=>`<div class="rxt"><table><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr>${linhas}</table></div>`;
const pzLinha=c=>`<tr>${c.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`;
const pzDado=(n,f)=>Array.from({length:n},()=>d_(f)).reduce((a,b)=>a+b,0);
const PZ_PORTE={normal:'Normal',min:'Minúscula',gra:'Grande',eno:'Enorme',col:'Colossal'};
let PZ_AVULSO={sexo:'f',porte:'normal',mod:'',dens:'media'};

function pzModRaca(raca){const r=norm(raca||'');
 const i=[/ceratops/,/goblin|hobgoblin|bugbear/,/hedonita|saluzita/,/hynne/,/minotauro|minauro/,/orc/].findIndex(x=>x.test(r));return i<0?'':String(i)}
function pzSortear(m,raca){
 const t=pzT(),min=m.porte=='min',gra=['gra','eno','col'].includes(m.porte),mod=m.mod===''?0:t.racas[+m.mod][2];
 const bonus=mod=='m'?d_(3)+3:mod=='t'?-d_(4):mod;
 const genital=f=>{let v=min?d_(4)+2:d_(f)+(m.porte=='gra'?12:8);if(m.porte=='eno')v+=pzDado(2,f)+6;if(m.porte=='col')v+=pzDado(5,f)+12;return Math.max(1,v+bonus)};
 /* sexo: f (vagina), m (pênis) ou i (intersexo: os dois — gen = pênis, gen2 = vagina) */
 if(m.sexo=='i'){m.gen=genital(12);m.gen2=genital(8)}else{m.gen=genital(m.sexo=='m'?12:8);delete m.gen2}
 m.anus=(min?d_(6):gra?d_(10):d_(8))+10;
 let lo=m.dens=='alta'?3:1,hi=m.dens=='baixa'?4:6;
 if(/hedonita|ainera/.test(norm(raca||'')))lo=4;
 m.corpo=[0,1,2].map(()=>Math.min(hi,Math.max(lo,d_(6))))}
/* ---------- efeitos das medidas: separados em positivos e negativos ----------
   Cada medida (busto, cintura, quadril) tem um texto de efeito na Tabela I–3, ex.: “+2 Reflexos, –2 Fortitude”.
   Cada parte vira um efeito: sinal “–” (ou número negativo) = negativo; o resto (“+”, “RD 1”) = positivo.
   Partes que a ficha sabe somar (atributo, Reflexos/Fortitude/Vontade, Acrobacia, Atletismo, deslocamento, RD, dano corpo a corpo)
   levam  map:[{alvo,v,esc?}];  as outras (penalidade de armadura, resistência a movimento, testes sociais) são só exibidas. */
const PZ_AREAS=['Busto','Cintura','Quadril'];
const PZ_MAPA={forca:'atr:for',destreza:'atr:des',constituicao:'atr:con',reflexos:'sk:refl',fortitude:'sk:fort',vontade:'sk:vont',acrobacia:'sk:acro',atletismo:'sk:atle',deslocamento:'desl'};
function pzParte(a,p){const q=p.replace(/[–−]/g,'-'),o={a,txt:p,pos:!/-\s*\d/.test(q),map:[]};
 let m=q.match(/^RD\s*(\d+)/i);if(m){o.map.push({alvo:'rd',v:+m[1]});return o}
 m=q.match(/^([+-]\d+(?:[.,]\d+)?)\s*m?\s+(.+)$/);if(!m)return o;
 const v=parseFloat(m[1].replace(',','.')),r=norm(m[2]).trim();
 if(/^dano corpo a corpo/.test(r)){o.map.push({alvo:'dano',v,esc:'luta'});return o}
 r.split(/\s+e\s+/).forEach(n=>{if(PZ_MAPA[n])o.map.push({alvo:PZ_MAPA[n],v})});
 return o}
function pzEfeitos(m){const t=pzT(),L=[];if(!t||!m.corpo)return L;
 PZ_AREAS.forEach((a,i)=>{String(t.medidas[Math.min(m.corpo[i],t.medidas.length)-1][1][i]).split(/,\s*/).forEach(p=>{p=p.trim();if(p&&!/^nenhum/i.test(p))L.push(pzParte(a,p))})});
 if(new Set(m.corpo).size==1)L.push({a:'Corpo uniforme',txt:'+1 em testes sociais e de estímulo',pos:true,map:[]});
 return L}
/* o que entra na ficha: positivos sempre; negativos só se não estiverem sendo ignorados */
const pzAplicados=m=>pzEfeitos(m).filter(e=>e.pos||!m.ign).flatMap(e=>e.map.map(x=>({alvo:x.alvo,v:x.v,esc:x.esc,org:e.a+' '+e.txt})));
/* a ficha enxerga as medidas como uma fonte de automação (some em Total automático, perícias, PV, dano…) */
if(typeof AU_LISTA!='undefined'){AU_TIPO.pz='Medidas';
 AU_LISTA.pz=f=>{if(!pzT()||!f.pz||!f.pz.adulto||!f.pz.som||!f.pz.corpo||pzMenor(f))return [];const au=pzAplicados(f.pz);return au.length?[{id:'pz',n:'Medidas (Prazeres de Arton)',au}]:[]}}
function pzEfLi(e,ign){return `<li class="${e.pos?'pz-pos':'pz-neg'}${ign&&!e.pos?' pz-ign':''}"><b>${esc(e.a)}:</b> ${esc(e.txt)}${e.map.length?'':' <small>(só exibido)</small>'}${ign&&!e.pos?' <small>(ignorado)</small>':''}</li>`}
function pzEfeitosHTML(m,onde){
 const L=pzEfeitos(m),P=L.filter(e=>e.pos),N=L.filter(e=>!e.pos),aba=m.aba=='neg'?'neg':'pos',lista=aba=='pos'?P:N;
 return `<div class="pz-ef"><div class="pz-tabs" role="tablist">${[['pos','✅ Efeitos positivos',P.length],['neg','⚠️ Efeitos negativos',N.length]].map(([k,l,n])=>`<button role="tab" aria-selected="${aba==k}" class="pz-tab${aba==k?' on':''}" data-pze="aba" data-v="${k}" data-onde="${onde}">${l} (${n})</button>`).join('')}</div>
 <ul class="pz-lista">${lista.map(e=>pzEfLi(e,aba=='neg'&&m.ign)).join('')||'<li class="mut">Nenhum.</li>'}</ul>
 <label class="rxr"><input type="checkbox" data-pze="ign" data-onde="${onde}" ${m.ign?'checked':''}> Ignorar os efeitos negativos</label>
 ${onde=='ficha'?`<label class="rxr"><input type="checkbox" data-pze="som" data-onde="${onde}" ${m.som?'checked':''}> Somar os efeitos na ficha (atributos, perícias, deslocamento, RD, dano — aparecem em Automação → Total automático)</label>`:''}</div>`}
function pzResultado(m,onde){
 if(!m.corpo)return '';const t=pzT(),q=v=>(v).toFixed(1).replace('.',',');
 const ROT={gen:m.sexo=='f'?'Profundidade da vagina':'Comprimento do pênis',gen2:'Profundidade da vagina',anus:'Ânus'};
 const num=(k,v)=>`<input type="number" min="1" value="${v}" data-pze="${k}" data-onde="${onde}" style="width:72px" aria-label="${ROT[k]} em cm">`;
 const pen=`Pênis: ${num('gen',m.gen)} cm (circunferência ${q(m.gen/4)} cm)`,vag=k=>`Vagina: ${num(k,k=='gen2'?(m.gen2||m.gen):m.gen)} cm de profundidade`;
 const gen=m.sexo=='m'?pen:m.sexo=='i'?pen+'<br>'+vag('gen2'):vag('gen');
 const sel=i=>`<select data-pze="c${i}" data-onde="${onde}" aria-label="Medida de ${PZ_AREAS[i]}">${t.medidas.map((x,j)=>`<option value="${j+1}"${Math.min(m.corpo[i],t.medidas.length)==j+1?' selected':''}>${j+1}) ${x[0]}</option>`).join('')}</select>`;
 return `<div class="rxo">${gen}<br>Ânus: ${num('anus',m.anus)} cm (circunferência ${q(m.anus/3)} cm)<div class="rxt"><table><tr><th>Área</th><th>Medida</th><th>Efeito</th></tr>${PZ_AREAS.map((a,i)=>`<tr><td>${a}</td><td>${sel(i)}</td><td>${esc(t.medidas[Math.min(m.corpo[i],t.medidas.length)-1][1][i])}</td></tr>`).join('')}</table></div>
 <p class="dica">Cada medida pode ser trocada à mão; sortear de novo refaz todas.</p>${pzEfeitosHTML(m,onde)}</div>`}
function pzSorteioHTML(m,onde){
 const s=(k,l,o)=>fld(l,`<select data-pzm="${k}" data-onde="${onde}">${optsOf(o,m[k])}</select>`);
 return `<div class="pz-calc">${s('sexo','Sexo',[['f','Feminino'],['m','Masculino'],['i','Intersexo (ambos os sexos)']])}${s('porte','Tamanho',Object.entries(PZ_PORTE))}${s('mod','Modificador de raça',[['','Nenhum'],...pzT().racas.map((r,i)=>[String(i),r[0]+' ('+r[1]+')'])])}${s('dens','Densidade corporal',[['baixa','Baixa'],['media','Média'],['alta','Alta']])}<button class="pri" data-pzr="${onde}">🎲 Sortear medidas</button>${m.corpo?'':`<button data-pzman="${onde}" title="Escolher cada medida sem sortear">✍️ Definir à mão</button>`}</div>${pzResultado(m,onde)}`}

function pzTabelasHTML(){
 const t=pzT();if(!t)return '';
 return `<details class="pz-det" id="pz-tabs"><summary>📊 Tabelas e calculadoras</summary>
 <h4>Tabela I–1: Bênçãos de Marah</h4>
 <div class="pz-calc">${fld('Soma dos testes','<input type="number" id="pz-soma">')}${fld('Participantes','<input type="number" id="pz-qtd" min="1" value="2">')}</div><div class="rxo" id="pz-res"></div>
 ${pzTb(['Resultado','Bônus recebido'],t.marah.map((l,i)=>`<tr data-pzl="${i}"><td>${l[1]}</td><td>${esc(l[2])}</td></tr>`).join(''))}
 <h4>Tabela I–2: Raças e medidas</h4>${pzTb(['Raça','Modificador'],t.racas.map(r=>pzLinha(r.slice(0,2))).join(''))}
 <h4>Tabela I–3: Medidas corporais</h4>${pzTb(['Medida','Busto','Cintura','Quadril'],t.medidas.map((m,i)=>pzLinha([i+1+') '+m[0],...m[1]])).join(''))}
 <h4>Sorteio de medidas (personagem adulto)</h4><div id="pz-avulso">${pzSorteioHTML(PZ_AVULSO,'avulso')}</div></details>`}

/* menor de 18 pela faixa etária da ficha (considera o multiplicador de idade da raça) */
function pzMenor(f){const k=f.rx&&f.rx.idade;return !!k&&(k=='crianca'||k=='adolescente'||parseInt(rxFaixa(f,k))<18)}
function pzFichaHTML(f){
 if(!pzT())return '';
 const card=b=>`<div class="card" style="margin-bottom:14px"><h3>📏 Medidas (Prazeres de Arton)</h3>${b}</div>`;
 if(pzMenor(f))return card('<p class="dica">Indisponível: este personagem é menor de idade. O conteúdo de Prazeres de Arton não se aplica a ele.</p>');
 const m=f.pz||{};
 const ok=`<label class="rxr"><input type="checkbox" data-pzm="adulto" data-onde="ficha" ${m.adulto?'checked':''}> Este personagem é adulto (18 anos ou mais)</label>`;
 if(!m.adulto)return card(ok);
 return card(ok+pzSorteioHTML(Object.assign({sexo:'f',porte:['min','gra','eno','col'].includes(f.tam)?f.tam:'normal',mod:pzModRaca(f.raca),dens:'media'},m),'ficha')+'<p class="dica">As medidas ficam salvas na ficha. Os efeitos só são somados se você marcar “Somar os efeitos na ficha”.</p>')}
const pzRxOriginal=rxFichaHTML;
rxFichaHTML=(f,D)=>pzRxOriginal(f,D)+pzFichaHTML(f);

/* estado em edição: ficha atual ou sorteio avulso */
function pzAlvo(onde){
 if(onde=='avulso')return PZ_AVULSO;
 const f=cur();if(!f||pzMenor(f))return null;
 return f.pz=Object.assign({sexo:'f',porte:['min','gra','eno','col'].includes(f.tam)?f.tam:'normal',mod:pzModRaca(f.raca),dens:'media'},f.pz)}
function pzAtualiza(onde){if(onde=='avulso')$('pz-avulso').innerHTML=pzSorteioHTML(PZ_AVULSO,'avulso');else{save();renderFichas()}}
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(!d.pzm)return;const m=pzAlvo(d.onde);if(!m)return;
 m[d.pzm]=d.pzm=='adulto'?e.target.checked:e.target.value;if(d.pzm!='adulto'){delete m.corpo}pzAtualiza(d.onde)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pzr]');if(!b)return;const o=b.dataset.pzr,m=pzAlvo(o);if(!m||(o=='ficha'&&!m.adulto))return;
 pzSortear(m,o=='ficha'?cur().raca:'');pzAtualiza(o)});
document.addEventListener('input',e=>{if(!['pz-soma','pz-qtd'].includes(e.target.id))return;
 const s=$('pz-soma').value,n=Math.max(1,+$('pz-qtd').value||1),v=Math.floor(+s/n),t=pzT(),i=s===''?-1:t.marah.findIndex(l=>l[0]===null||v<=l[0]);
 document.querySelectorAll('[data-pzl]').forEach(r=>r.classList.toggle('pz-on',+r.dataset.pzl==i));
 $('pz-res').innerHTML=i<0?'':`Resultado <b>${v}</b>: ${esc(t.marah[i][2])}`});

/* edição de cada medida, abas positivo/negativo, ignorar negativos, somar na ficha */
function pzEdita(d,el){const m=pzAlvo(d.onde);if(!m||!m.corpo)return;const k=d.pze;
 if(k=='aba'){m.aba=el.dataset.v}
 else if(k=='ign'){m.ign=el.checked;if(!m.ign)delete m.ign}
 else if(k=='som'){m.som=el.checked;if(!m.som)delete m.som}
 else if(/^c[012]$/.test(k)){m.corpo[+k[1]]=Math.min(6,Math.max(1,+el.value||1))}
 else if(k=='gen'||k=='gen2'||k=='anus'){m[k]=Math.max(1,Math.round(+el.value)||1)}
 pzAtualiza(d.onde)}
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.pze&&d.pze!='aba')pzEdita(d,e.target)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-pze=aba]');if(b)pzEdita(b.dataset,b);
 const r=e.target.closest&&e.target.closest('[data-pzman]');if(!r)return;const o=r.dataset.pzman,m=pzAlvo(o);if(!m||(o=='ficha'&&!m.adulto))return;
 m.corpo=[3,3,3];m.gen=m.sexo=='f'?12:14;if(m.sexo=='i')m.gen2=12;else delete m.gen2;m.anus=14;pzAtualiza(o)});
