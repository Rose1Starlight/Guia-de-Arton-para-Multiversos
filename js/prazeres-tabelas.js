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
 m.gen=genital(m.sexo=='m'?12:8);
 m.anus=(min?d_(6):gra?d_(10):d_(8))+10;
 let lo=m.dens=='alta'?3:1,hi=m.dens=='baixa'?4:6;
 if(/hedonita|ainera/.test(norm(raca||'')))lo=4;
 m.corpo=[0,1,2].map(()=>Math.min(hi,Math.max(lo,d_(6))))}
function pzResultado(m){
 if(!m.corpo)return '';const t=pzT(),q=v=>(v).toFixed(1).replace('.',',');
 const gen=m.sexo=='m'?`Pênis: <b>${m.gen} cm</b> (circunferência ${q(m.gen/4)} cm)`:`Vagina: <b>${m.gen} cm</b> de profundidade`;
 return `<div class="rxo">${gen}<br>Ânus: <b>${m.anus} cm</b> (circunferência ${q(m.anus/3)} cm)${pzTb(['Área','Medida','Efeito'],['Busto','Cintura','Quadril'].map((a,i)=>pzLinha([a,m.corpo[i]+') '+t.medidas[m.corpo[i]-1][0],t.medidas[m.corpo[i]-1][1][i]])).join(''))}${new Set(m.corpo).size==1?'Corpo uniforme: +1 em testes sociais e de estímulo.':''}</div>`}
function pzSorteioHTML(m,onde){
 const s=(k,l,o)=>fld(l,`<select data-pzm="${k}" data-onde="${onde}">${optsOf(o,m[k])}</select>`);
 return `<div class="pz-calc">${s('sexo','Sexo',[['f','Feminino'],['m','Masculino']])}${s('porte','Tamanho',Object.entries(PZ_PORTE))}${s('mod','Modificador de raça',[['','Nenhum'],...pzT().racas.map((r,i)=>[String(i),r[0]+' ('+r[1]+')'])])}${s('dens','Densidade corporal',[['baixa','Baixa'],['media','Média'],['alta','Alta']])}<button class="pri" data-pzr="${onde}">🎲 Sortear medidas</button></div>${pzResultado(m)}`}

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
 return card(ok+pzSorteioHTML(Object.assign({sexo:'f',porte:['min','gra','eno','col'].includes(f.tam)?f.tam:'normal',mod:pzModRaca(f.raca),dens:'media'},m),'ficha')+'<p class="dica">As medidas ficam salvas na ficha. Os efeitos são só exibidos, não somados automaticamente.</p>')}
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
