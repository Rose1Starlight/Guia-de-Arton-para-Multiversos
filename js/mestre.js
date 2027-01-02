/* =====================================================================
   ESCUDO DO MESTRE — Tormenta20 Jogo do Ano
   · cap. 5 Regras do Jogo (pp. 220–239): referência rápida + teste estendido
   · cap. 8 Recompensas (pp. 326–332): XP, tesouro por ND, riquezas, tesouro médio
   Aparece no topo da aba ⚖️ Regras. Itens sorteados vêm do catálogo do Compêndio.
   ===================================================================== */
const MS={ext:{s:0,f:0,n:5,cd:20,cum:0,t:0},log:[]};
const msD=e=>String(e).replace(/\s/g,'').split('+').reduce((t,p)=>{const m=p.match(/^(\d*)d(\d+)$/);if(!m)return t+(+p||0);for(let i=0;i<(+m[1]||1);i++)t+=d_(+m[2]);return t},0);
const msPick=a=>a.length?a[d_(a.length)-1]:null;
const msNum=n=>n.toLocaleString('pt-BR');
/* Tabela 8-1 — [dinheiro, itens]; "faixa:resultado", faixa sem ":" = nada.
   R<qtd><n|a|M>[+] = riquezas menor/média/maior · P<qtd>[+] poções · S<melh>[2] superior · M<n|a|M>[2] mágico · +=+20% · 2=role 2 e escolha */
const T81={'1/4':['30|70:1d6*10 TC|95:1d4*100 TC|100:1d6*10 T$','50|75:D|100:E'],'1/2':['25|70:2d6*10 TC|95:2d8*10 T$|100:1d4*100 T$','45|70:D|100:E'],
1:['20|70:3d8*10 T$|95:4d12*10 T$|100:R1n','40|65:D|90:E|100:P1'],2:['15|55:3d10*10 T$|85:2d4*100 T$|95:2d6+1*100 T$|100:R1n','30|40:D|70:E|90:P1|100:S1'],
3:['10|20:4d12*10 T$|60:1d4*100 T$|90:1d8*10 TO|100:R1d3n','25|35:D|60:E|85:P1|100:S1'],4:['10|50:1d6*100 T$|80:1d12*100 T$|90:R1n+|100:R1d3n+','20|30:D|55:E2|80:P1+|100:S12'],
5:['15|65:1d8*100 T$|95:3d4*10 TO|100:R1a','20|70:P1|90:S1|100:S2'],6:['15|60:2d6*100 T$|90:2d10*100 T$|100:R1d3+1n','20|65:P1+|95:S1|100:S22'],
7:['10|60:2d8*100 T$|90:2d12*10 TO|100:R1d4+1n','20|60:P1d3|90:S2|100:S3'],8:['10|55:2d10*100 T$|95:R1d4+1n|100:R1a+','20|75:P1d3|95:S2|100:S32'],
9:['10|35:R1a|85:4d6*100 T$|100:R1d3a','20|70:P1+|95:S3|100:Mn'],10:['10|30:4d6*100 T$|85:4d10*10 TO|100:R1d3+1a','50|75:P1d3+1|90:S3|100:Mn'],
11:['10|45:2d4*1000 T$|85:R1d3a|100:2d6*100 TO','45|70:P1d4+1|90:S3|100:Mn2'],12:['10|45:R1a+|80:2d6*1000 T$|100:R1d4+1a','45|70:P1d3+1+|85:S4|100:Mn'],
13:['10|45:4d4*1000 T$|80:R1d3+1a|100:4d6*100 TO','40|65:P1d4+1+|95:S4|100:Ma'],14:['10|45:R1d3+1a|80:3d6*1000 T$|100:R1M','40|65:P1d4+1+|90:S4|100:Ma'],
15:['10|45:R1a+|80:2d10*1000 T$|100:1d4*1000 TO','35|45:P1d6+1|85:S42|100:Ma'],16:['10|40:3d6*1000 T$|75:3d10*100 TO|100:R1d3M','35|45:P1d6+1+|80:S42|100:Ma'],
17:['5|40:4d6*1000 T$|75:R1d3a+|100:2d4*1000 TO','20|40:Mn|80:Ma|100:MM'],18:['5|40:4d10*1000 T$|75:R1M|100:R1d3+1M','15|40:Mn2|70:Ma|100:MM'],
19:['5|40:4d12*1000 T$|75:R1M+|100:1d12*1000 TO','10|40:Mn2|60:Ma2|100:MM'],20:['5|40:2d4*1000 TO|75:R1d3M|100:R1d3+1M+','5|40:Mn2|50:Ma2|100:MM2']};
/* Tabela 8-2 — faixas [menor, média, maior] (0 = não ocorre), valor */
const T82=[[25,0,0,'4d4'],[40,0,0,'1d4*10'],[55,10,0,'2d4*10'],[70,30,0,'4d6*10'],[85,50,5,'1d6*100'],[95,65,15,'2d6*100'],[99,80,25,'2d8*100'],[100,90,40,'4d10*100'],[0,95,60,'6d12*100'],[0,99,75,'2d10*1000'],[0,100,85,'6d8*1000'],[0,0,95,'1d10*10000'],[0,0,100,'4d12*10000']];
const T86=[300,300,400,1000,1000,2000,2000,3000,3000,6000,8000,9000,13000,17000,22000,22000,40000,50000,60000,72000];
const msRoll=(tab,bonus=0)=>{const r=Math.min(100,d_(100)+bonus);for(const s of tab.split('|')){const [u,v]=s.split(':');if(r<=+u)return [r,v||null]}return [r,null]};
function msRiqueza(t,plus){const col={n:0,a:1,M:2}[t];const r=Math.min(100,d_(100)+(plus?20:0));const row=T82.find(x=>x[col]&&r<=x[col]);const [d,m]=row[3].split('*');return msD(d)*(+m||1)}
function msDinheiro(v){if(!v)return null;const R=v.match(/^R(.+?)([naM])(\+?)$/);
 if(R){const q=msD(R[1]),nm={n:'menor',a:'média',M:'maior'}[R[2]];const vs=Array.from({length:q},()=>msRiqueza(R[2],R[3]));return `${q} riqueza${q>1?'s':''} ${nm}${q>1?(nm=='média'?'s':'es'):''}: ${vs.map(x=>'T$ '+msNum(x)).join(', ')} (total T$ ${msNum(vs.reduce((a,b)=>a+b,0))})`}
 const [e,cur]=v.split(' '),[d,m]=e.split('*');return `${msNum(msD(d)*(+m||1))} ${cur}`}
/* extras ligados: entram no sorteio de diversos, melhorias e poções */
function msTabExtra(t){if(typeof TTX=='undefined')return [];if(t===TT.div)return ttxDiversos();if(!TTXon.itens)return [];
 if(t===TT.poc)return TTX.poc;if(t===TT.acMen)return TTX.acMen;if(t===TT.acMed)return TTX.acMed;const c=TT.sup.indexOf(t);return c<0?[]:TTX.sup[c]}
const msW=(t,b=0,cap=100)=>{const x=msTabExtra(t);if(x.length){const n=d_(t.length+x.length);if(n>t.length)return x[n-t.length-1]}const r=Math.min(cap,d_(100)+b);return t.find(x=>r<=x[0])||t[t.length-1]};
/* livro de origem (T = Tormenta20 não aparece): AA Ameaças, DA Deuses, HA Heróis de Arton */
const msLv=y=>y[3]&&y[3]!='T'?` [${y[3]}${y[4]?' p. '+y[4]:''}]`:'';
const msPreco=n=>{const i=(typeof ITEMS!='undefined'?ITEMS:[]).find(x=>norm(x.n)==norm(n));return i&&i.p?` (T$ ${msNum(i.p)})`:''};
const msTipo=()=>{const r=d_(6);return r<=3?'arma':r<=5?'armadura':'esot'};
const MAT=['aço-rubi','adamante','gelo eterno','madeira Tollon','matéria vermelha','mitral'];
const msEscudo=/^(Escudo|Broquel)/;   /* base de armadura/escudo que é escudo (encantos marcados E/A dependem disso) */
function msSuperior(n){const k=msTipo(),b=msW(TT[k]),col=TT.sup[{arma:0,armadura:1,esot:2}[k]],ms=[],tem=new Set();let tot=0,g=0;
 /* materiais: madeira Tollon não existe para armadura (só arma, escudo e esotérico) */
 const mats=(typeof TTX!='undefined'&&TTXon.itens?MAT.concat(TTX.mat):MAT).filter(m=>!(m=='madeira Tollon'&&k=='armadura'&&!msEscudo.test(b[1])));
 while(tot<n&&g++<80){const y=msW(col);let m=y[1];if(tem.has(m))continue;
  if(y[2]=='Q'&&!ms.length)continue;
  const pre=(y[5]||[]).filter(p=>!tem.has(p)),peso=y[2]=='D'?2:1+pre.length;if(peso>n-tot)continue;
  tem.add(m);pre.forEach(p=>{tem.add(p);ms.push(p)});
  if(y[2]=='M')m+=': '+mats[d_(mats.length)-1];ms.push(m+msLv(y));tot+=peso}
 return `${b[1]}${msLv(b)} superior (${ms.join(', ')})`}
/* Mágico: 1d6 → 1-2 arma · 3 armadura/escudo · 4 esotérico · 5-6 acessório. Armas, armaduras e esotéricos rolam encantos (1/2/3 por categoria);
   91-100 no d% do encanto = item específico. Marcadores em TT: D conta como dois · A só armadura · E só escudo · N só com 2+ encantos. */
function msMagico(c,forca){const nm={n:'menor',a:'médio',M:'maior'}[c],k={n:1,a:2,M:3}[c],r=forca=='arma'?1:d_(6);
 if(r>=5){const a=msW(TT[{n:'acMen',a:'acMed',M:'acMai'}[c]]);return `Acessório ${nm}: ${a[1]}${a[2]?` (T$ ${msNum(a[2])})`:''}${msLv(a)}`}
 const t=r<=2?'arma':r==3?'armadura':'esot',base=msW(TT[t]),escudo=msEscudo.test(base[1]),
  tab=TT[{arma:'encA',armadura:'encD',esot:'encE'}[t]],esp=TT[{arma:'armaEsp',armadura:'defEsp',esot:'esotEsp'}[t]],en=[],usados=[];let tot=0,g=0;
 while(tot<k&&g++<120){const x=d_(100);
  if(x>90){const e=msW(esp);return `${({arma:'Arma específica',armadura:'Armadura/escudo específico',esot:'Esotérico específico'})[t]}: ${e[1]}${msLv(e)}${msPreco(e[1])}`}
  const y=tab.find(z=>x<=z[0]),f=y[2];if(usados.includes(y[1]))continue;
  if((f=='A'&&escudo)||(f=='E'&&!escudo)||(f=='N'&&k<2))continue;   /* não se aplica ao item: role de novo */
  const dois=f=='D';if(dois&&k-tot<2)continue;usados.push(y[1]);en.push(y[1]+msLv(y));tot+=dois?2:1}
 return `${({arma:'Arma mágica',armadura:'Armadura/escudo mágico',esot:'Esotérico mágico'})[t]} ${nm}: ${base[1]}${msLv(base)} (${en.join(', ')})`}
/* itens sorteados que podem virar item de ficha (poções e diversos do catálogo): botão ➕ ao lado do resultado (js/fichas/gerar-itens.js) */
let MSGER=[];
const msBtnsGer=()=>{const L=MSGER.splice(0);return typeof GER=='object'?L.map(([k,d])=>k=='poc'?GER.botao('poc',d,'Poção'):(typeof ITEMS!='undefined'&&ITEMS.some(i=>norm(i.n)==norm(d))?GER.botao('itm',d,String(d).length>22?'item':d):'')).join(''):''};
function msItem(v){if(!v)return null;let m;
 if(v=='D'){const d=msW(TT.div);MSGER.push(['itm',d[1]]);return 'Diverso: '+d[1]+msLv(d)}
 if(v[0]=='E'){const g=()=>{const e=msW(TT[msTipo()]);return e[1]+msLv(e)};return 'Equipamento: '+(v=='E2'?`${g()} ou ${g()} (escolha)`:g())}
 if(m=v.match(/^P(.+?)(\+?)$/)){const q=msD(m[1]);return `${q} poç${q>1?'ões':'ão'}: `+Array.from({length:q},()=>{const p=msW(TT.poc,m[2]?20:0,120);MSGER.push(['poc',p]);return `${p[1]} (T$ ${msNum(p[2])})${msLv(p)}`}).join('; ')}
 if(m=v.match(/^S(\d)(2?)$/))return m[2]?`${msSuperior(+m[1])} — ou — ${msSuperior(+m[1])} (escolha)`:msSuperior(+m[1]);
 if(m=v.match(/^M([naM])(2?)$/))return m[2]?`${msMagico(m[1])} — ou — ${msMagico(m[1])} (escolha)`:msMagico(m[1]);return v}
/* sorteios à parte, lidos do catálogo (não diluem o tesouro por ND) */
const MSOUTROS=[['vest','Vestuário/ferramenta superior'],['mont','Montaria e arreios','Animais'],['mob','Mobília para base','Mobílias'],['veic','Veículo','Veículos'],['esp','Item mágico especial','Itens mágicos'],['art','Artefato','Artefatos']];
const msUm=l=>l[d_(l.length)-1];
const msCat=c=>(typeof ITEMS!='undefined'?ITEMS:[]).filter(i=>i.c==c&&!/<|^Estábulo|^Instrumento musical$/.test(i.n));
const msIt=i=>`<b>${esc(i.n)}</b>${i.p?` (T$ ${msNum(i.p)})`:''} <span class="mut2">[${{J:'JdA',A:'AA',D:'DA',H:'HA'}[i.b]||i.b}${i.t?' p. '+i.t:''}]</span>`;
function msOutro(k,artOk){
 if(k=='art'&&!artOk)return '<p>Marque “Liberar artefatos” para sortear um.</p>';
 if(k=='vest'){const i=msUm([...msCat('Ferramentas'),...msCat('Vestuário')]);if(!i)return '<p>Catálogo vazio.</p>';
  /* Aprimorado só vale para item que já mexe em perícia; Bolsos Internos só para vestuário */
  const m=msUm([...(/[+−–-]\d/.test(i.txt||'')?['Aprimorado [JdA p. 165]']:[]),'Tarimbado [V p. 13]',...(i.c=='Vestuário'?['Bolsos Internos [V p. 12]']:[])]);
  return `<p>🎲 ${msIt(i)} superior (${m})</p>`}
 const o=MSOUTROS.find(x=>x[0]==k),i=o&&msUm(msCat(o[2]));return i?`<p>🎲 ${o[1]}: ${msIt(i)}</p>`:'<p>Nada para sortear.</p>'}
/* sorteador de poderes (separado do tesouro). "Lena, Thyatis" conta para os dois. */
const msPods=t=>(typeof CATALOGO!='undefined'?CATALOGO.pod:[]).filter(p=>p.t==t);
const msPodDe=p=>String(p.s||'').split(',').map(x=>x.trim()).filter(Boolean);
function msPodOpc(t){return '<option value="">Qualquer</option>'+[...new Set(msPods(t).flatMap(msPodDe))].sort((a,b)=>a.localeCompare(b,'pt')).map(x=>`<option>${esc(x)}</option>`).join('')}
function msPoder(t,s){const l=msPods(t).filter(p=>!s||msPodDe(p).includes(s));if(!l.length)return '<p>Nenhum poder nesse filtro.</p>';const p=l[d_(l.length)-1];
 return `<p>🎲 <b>${esc(p.n)}</b>${p.s?' ('+esc(p.s)+')':''}<br>${esc(p.d||'')} <span class="mut2">${esc(p.f||'')}</span></p>`}
document.addEventListener('change',e=>{const el=e.target;if(el.id=='ms-pt'){$('ms-ps').innerHTML=msPodOpc(el.value);return}
 const k=el.dataset&&el.dataset.mstx;if(!k)return;TTXon[k]=el.checked;try{localStorage.setItem(k=='itens'?'arton_ttx':'arton_ttx_comida',el.checked?'1':'0')}catch(x){}});
function msTesouro(nd,mod){const t=T81[nd];if(!t)return '';if(mod=='nenhum')return '<p>Esta criatura não traz tesouro.</p>';
 const vezes=mod=='dobro'?2:1,out=[];
 for(let i=0;i<vezes;i++){const [rd,vd]=msRoll(t[0]),[ri,vi]=msRoll(t[1]);let din=msDinheiro(vd);
  if(din&&mod=='metade')din=din.replace(/^([\d.]+) (T\$|TC|TO)/,(_,n,c)=>msNum(Math.floor(+n.replace(/\./g,'')/2))+' '+c)+(/riquez/.test(din)?' (metade do valor)':'');
  out.push(`<li>💰 <span class="mut2">d% ${rd}</span> ${din?esc(din):'nada'}</li><li>🎒 <span class="mut2">d% ${ri}</span> ${esc(msItem(vi)||'nada')}${msBtnsGer()}</li>`)}
 return `<b>Tesouro ND ${nd}${mod!='padrao'?' ('+mod+')':''}</b><ul>${out.join('')}</ul>`}
function msXP(){const g=id=>$(id)?$(id).value:'';const nd=(v=>{const m=String(v).match(/^(\d+)\/(\d+)$/);return m?m[1]/m[2]:+v||0})(g('ms-xnd')),p=Math.max(1,+g('ms-xp')||1),nv=+g('ms-xnv')||1,f={v:1,e:.5,d:.25}[g('ms-xr')]||1;
 if(nd<=nv-5)return `Desafio irrelevante (ND ${nd} ≤ nível ${nv} − 5): <b>0 XP</b>.`;const tot=Math.floor(nd*1000*f);const o=$('ms-xout');if(o)o.dataset.cada=Math.floor(tot/p);return `Total <b>${msNum(tot)} XP</b> → <b>${msNum(Math.floor(tot/p))} XP</b> para cada um dos ${p} personagens.`}
function msExtHTML(){const x=MS.ext,cd=x.cd+(x.cum?2*x.t:0),fim=x.s>=x.n?'✅ Sucesso!':x.f>=3?'❌ Falha total':'';
 return `<div class="row"><label class="fld">Complexidade<select data-msx="n">${[[3,'Baixa (3)'],[5,'Média (5)'],[7,'Alta (7)']].map(([v,t])=>`<option value="${v}"${v==x.n?' selected':''}>${t}</option>`).join('')}</select></label><label class="fld">CD base<input type="number" data-msx="cd" value="${x.cd}" style="width:70px"></label><label><input type="checkbox" data-msx="cum"${x.cum?' checked':''}> CD +2 por teste</label></div>
 <div class="row" style="margin-top:8px"><b>Sucessos ${'●'.repeat(x.s)}${'○'.repeat(Math.max(0,x.n-x.s))} · Falhas ${'✖'.repeat(x.f)}${'·'.repeat(Math.max(0,3-x.f))}</b><span class="badge">CD atual ${cd}</span>${fim?`<b>${fim}</b>`:`<button class="mini" data-ms="xs">+ Sucesso</button><button class="mini" data-ms="xf">+ Falha</button>`}<button class="mini" data-ms="xz">Zerar</button></div>`}
const MS_REF=[
['🎯 Testes (pp. 220–222)',`<table class="rxtb"><tr><th>Tarefa</th><th>CD</th><th>Exemplo</th></tr>${[['Fácil','5','subir encosta íngreme (Atletismo)'],['Média','10','ouvir guarda se aproximando (Percepção)'],['Difícil','15','estancar sangramento (Cura)'],['Desafiadora','20','nadar contra correnteza (Atletismo)'],['Formidável','25','sabotar armadilha complexa (Ladinagem)'],['Heroica','30','decifrar pergaminho em idioma morto (Conhecimento)'],['Quase impossível','40','obra-prima de 4 melhorias (Ofício)']].map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join('')}</table>
<p>Teste = 1d20 + atributo ou perícia ≥ CD. <b>20 natural</b> sempre passa, <b>1 natural</b> sempre falha. Opostos: maior resultado vence; empate → maior bônus; persistindo, rolam de novo. Condições favoráveis/desfavoráveis: ±2 ou mais. Sem ferramenta exigida: −5. Nova tentativa em geral é livre, mas falhar por 5+ pode ter consequência (ex.: cair da encosta).</p>
<p><b>Ajudar:</b> ajudante rola CD 10 → +1 ao líder, +1 a cada 10 acima (20 = +2, 30 = +3). Mestre limita quantos. <b>Escolher 0:</b> bônus ≥ CD passa sem rolar (grau mínimo). <b>Escolher 10:</b> sem pressão. <b>Escolher 20:</b> sem pressão nem consequência; leva 20× o tempo (ou a cena).</p>`],
['✨ Habilidades e efeitos (pp. 224–229)',`<p>Sem ação indicada = ação livre; <b>engatilhada</b> = reação, 1× por evento. PM gastos mesmo se falhar. Custo variável: máx. PM = nível na classe (ou de personagem). Custo nunca abaixo de 1 PM; reduções de custo não acumulam.</p>
<p><b>Alcance:</b> pessoal · toque · curto 9m (6 q) · médio 30m (20 q) · longo 90m (60 q) · ilimitado. Área fora de vista: Percepção/Misticismo CD 20 + PM. <b>Duração:</b> instantânea · cena · sustentada (1 PM no início do turno; só 1 magia sustentada) · definida · permanente. Encerrar a própria habilidade: ação livre.</p>
<p><b>CD de resistência = 10 + ½ nível + atributo.</b> Anula · parcial · reduz à metade · desacredita (ilusões). Itens carregados não sofrem dano de área.</p>
<p><b>Acúmulo:</b> habilidades e perícias acumulam entre si (não da mesma fonte); itens, magias, parceiros e ambiente acumulam com outras fontes, não entre si. Armadura/escudo + 1 item extra. Atributo só soma 1× por característica. <b>Arredonde para baixo</b>; multiplicações antes de somas; resistência primeiro. Dois ×2 = ×3. Chance de falha máx. 75%. Bônus antes de rolar; rerrolagem antes do mestre declarar (fica com o 2º).</p>
<p><b>Habilidades gerais:</b> RD (ignora X de dano; “/tipo” = não vale contra o tipo) · Cura acelerada (início do turno, não cura perda de vida) · Fortificação · Imunidade (crítico vira acerto normal) · Incorpóreo · Faro (camuflagem total = 20%) · Percepção às cegas · Visão na penumbra / no escuro (curto, não mágica) · Vulnerabilidade (+50% dano) · Voo (derrubado: cai 1d6×1,5m).</p>`],
['⚔️ Combate (pp. 230–236)',`<p><b>Turno:</b> padrão + movimento, ou 2 movimentos, ou 1 completa; livres e reações à vontade. Rodada ≈ 6 s. Iniciativa uma vez (mestre rola uma só, menor valor dos inimigos); empate → maior perícia. Surpreendido: desprevenido e não age na 1ª rodada (Esquiva Sobrenatural age mesmo assim). Quem entra no meio rola Iniciativa e age na rodada seguinte. Efeitos de “X rodadas” acabam logo antes da mesma Iniciativa.</p>
<p><b>Padrão:</b> agredir (distância até 2× alcance com −5; atirar em corpo a corpo −5) · atropelar (manobra oposta) · fintar (Enganação × Reflexos → desprevenido) · lançar magia · preparar (Iniciativa passa a ser logo acima) · usar item. <b>Movimento:</b> levantar · manipular item · mirar (anula −5 em corpo a corpo) · mover-se · sacar/guardar. <b>Completa:</b> corrida · golpe de misericórdia (crítico automático; morte 25% PdM/importantes, 75% secundários) · investida (até 2× desloc., mín. 3m, reta; +2 ataque, −2 Defesa). <b>Livre:</b> atrasar (até −10 − Iniciativa) · falar (~20 palavras) · jogar-se no chão · largar item.</p>
<p><b>Manobras</b> (ataque corpo a corpo oposto, Luta): agarrar (desprevenido, imóvel, −2 ataque, só armas leves; disparo contra agarrados: 50% de errar o alvo) · derrubar (vencer por 5+ empurra 1 q) · desarmar · empurrar (1,5m +1,5m a cada 5) · quebrar.</p>
<p><b>Dano:</b> corpo a corpo/arremesso + Força; disparo sem Força. Crítico multiplica só os dados da arma. Não letal com arma letal (ou vice-versa): −5 no ataque.</p>
<p><b>0 PV ou menos:</b> inconsciente e sangrando — Con CD 15 no início do turno (falha: perde 1d6 PV). Estabiliza com Cura CD 15 ou qualquer cura. <b>Morte</b> em −10 ou −½ PV totais, o que for menor (30 PV → −15).</p>`],
['🧪 Tipos de efeito e de dano (pp. 228 e 230)',`<p><b>Efeitos:</b> arcano e divino (mágicos) · atordoamento · cansaço (construtos e mortos-vivos imunes) · climático · cura · dano · luz · mágico · medo e mental (Inteligência nula imune) · metabolismo e veneno (construtos e mortos-vivos imunes) · metamorfose · movimento · perda de vida (ignora RD) · sentidos · trevas.</p><p><b>Dano:</b> ácido (terra) · corte · eletricidade (ar) · essência (magia pura) · fogo · frio (água) · impacto (contusão, explosões, sônico, quedas) · luz · perfuração · psíquico · trevas.</p>`],
['📐 Áreas e itens mágicos (pp. 225, 333, 341)',`<p><b>Áreas:</b> cilindro e esfera surgem numa interseção de quadrados · cone e linha (1,5m de largura) saem adjacentes a você · quadrado/cubo · outras na descrição. A área pega tudo, inclusive você (alcance pessoal: você é a origem e não é afetado). Criação: surge onde houver linha de efeito e depois pode se mover. Redirecionar: ação padrão. Qualquer barreira sólida, visível ou não, bloqueia a linha de efeito.</p><p><b>Itens mágicos:</b> não acumulam com itens mundanos de mesmo bônus; mesmos limites de itens vestidos e carga (acessório 1 espaço, poção/pergaminho ½). Ativar: ação padrão, após identificar (Misticismo ou tentativa e erro). Poções e pergaminhos usam Int, Sab ou Car na CD. Item que lança magia dispensa gestos e palavras e ignora armadura; aprimoramentos são pagos. Item solto resiste com +5/+10/+20 (menor/médio/maior); empunhado, usa o melhor entre o seu e o do portador.</p><p><b>Poção:</b> beber = ação padrão; dar a inconsciente = ação completa; forçar = agarrar + vencer outro teste de manobra. Óleo: ação padrão. Granada: ação padrão, arremesso em alcance curto. <b>Pergaminho:</b> ler em voz alta (padrão ou a execução da magia, o que for maior); sem conhecer a magia, Misticismo CD 20 + PM; aprimoramentos só se conhecer, pagando só eles. 1º–2º círculo menor, 3º–4º médio, 5º maior.</p>`],
['🗺️ Situações especiais (pp. 238–239)',`<table class="rxtb"><tr><th>Atacante está…</th><th>Ataque</th></tr><tr><td>Caído</td><td>−5 (corpo a corpo)</td></tr><tr><td>Cego</td><td>50% falha</td></tr><tr><td>Posição elevada</td><td>+2</td></tr><tr><td>Flanqueando</td><td>+2 (corpo a corpo)</td></tr><tr><td>Invisível</td><td>alvo −5 Defesa</td></tr><tr><td>Ofuscado</td><td>−2</td></tr>
<tr><th>Alvo está…</th><th>Defesa</th></tr><tr><td>Caído</td><td>−5 c/c · +5 distância</td></tr><tr><td>Cego / desprevenido</td><td>−5</td></tr><tr><td>Camuflagem leve / total</td><td>20% / 50% falha (d10: 1–2 / 1–5)</td></tr><tr><td>Cobertura leve / total</td><td>+5 / não pode ser atacado</td></tr></table>
<p><b>Movimento:</b> 1 quadrado = 1,5m; diagonal e terreno difícil custam o dobro; subir voando/nadando ×2, descer ×½. Sobrecarregado: −3m. Cobertura no mapa: trace a linha entre um canto do atacante e um do alvo; se cruzar obstáculo ou criatura, cobertura leve (só tocar a ponta não conta). Não se flanqueia à distância nem desarmado (salvo Briga/Estilo Desarmado). Inimigo: espaço é terreno difícil e só se atravessa se caído, indefeso ou 3 categorias de diferença.</p>
<p><b>Objetos</b> (Def/RD/PV): pergaminho 15/0/1 · corda 15/0/2 · corrente 15/10/2 · cadeira 12/5/5 · barril 10/5/10 · porta madeira 8/5/20 · porta pedra 8/8/100 · porta ferro 8/10/100 · carroça 8/5/50 · casebre 5/5/100 · celeiro 0/5/200. Em movimento: +5 Def. Mágicos: +10/+20/+40 em PV e RD (menor/médio/maior).</p>`]];
function msHTML(){const nds=['1/4','1/2',...Array.from({length:20},(_,i)=>String(i+1))],o=nds.map(n=>`<option${n=='1'?' selected':''}>${n}</option>`).join('');
 return `<div class="card"><h2>🛡️ Escudo do Mestre <span class="badge">T20 Jogo do Ano · caps. 5 e 8</span></h2>
 
 ${MS_REF.map(([t,h])=>`<details class="rxi"><summary><b>${t}</b></summary><div class="dica">${h}</div></details>`).join('')}
 <div class="gh">🧗 Teste estendido (pp. 222–223)</div><div id="ms-ext">${msExtHTML()}</div>
 <p class="dica">Acumule sucessos antes de 3 falhas. Aberto: cada teste com perícia diferente. Em grupo: todos rolam por rodada e somam. Perícia usada para ajudar não pode ser usada de novo. Opções do mestre: interrupção pode contar como falha (ou falha total); penalidade por falha (ex.: −2 cumulativo em negociação ou 3d6 de dano ao escalar); novas tentativas permitidas, salvo consequências (armadilha dispara).</p>
 <div class="gh">⭐ Experiência (p. 326)</div><div class="row"><label class="fld">ND<input id="ms-xnd" value="1" style="width:60px"></label><label class="fld">Personagens<input id="ms-xp" type="number" value="4" min="1" style="width:60px"></label><label class="fld">Nível do grupo<input id="ms-xnv" type="number" value="1" min="1" max="20" style="width:60px"></label><label class="fld">Resultado<select id="ms-xr"><option value="v">Vencido (100%)</option><option value="e">Empate (50%)</option><option value="d">Derrota (25%)</option></select></label><button class="pri" data-ms="xp">Calcular</button></div><div id="ms-xout" class="rxo"></div>${msXpFichas()}<p class="dica"><b>XP alternativo:</b> pode premiar boa interpretação, com moderação. <b>Avanço por marcos:</b> sem XP; todos sobem de nível ao atingir um marco de história definido pelo mestre (em geral, o fim da aventura). <b>Recompensas fora de jogo:</b> 1 PM temporário ou pequeno bônus a quem ajuda a mesa (marcar sessão, lanche, arrumar a sala).</p>
 <div class="gh">💎 Tesouro por ND (pp. 327–331)</div><div class="row"><label class="fld">ND<select id="ms-tnd">${o}</select></label><label class="fld">Tesouro da criatura<select id="ms-tm"><option value="padrao">Padrão</option><option value="metade">Metade</option><option value="dobro">Dobro</option><option value="nenhum">Nenhum</option></select></label><button class="pri" data-ms="tes">Rolar tesouro</button><button class="mini" data-ms="riq" data-id="n">Riqueza menor</button><button class="mini" data-ms="riq" data-id="a">média</button><button class="mini" data-ms="riq" data-id="M">maior</button><button class="mini" data-ms="mag" data-id="n">Item mágico menor</button><button class="mini" data-ms="mag" data-id="a">médio</button><button class="mini" data-ms="mag" data-id="M">maior</button><button class="mini" data-ms="limpar" title="Apaga o histórico de rolagens exibido aqui (o chat da mesa não é alterado)">🧹 Limpar rolagens</button></div><div class="row"><label><input type="checkbox" data-mstx="itens"${typeof TTXon!='undefined'&&TTXon.itens?' checked':''}> Extras (venenos, catalisadores, melhorias, materiais, poções…)</label><label><input type="checkbox" data-mstx="comida"${typeof TTXon!='undefined'&&TTXon.comida?' checked':''}> Comidas, bebidas e aparatos</label></div><div class="row"><label class="fld">Sortear poder<select id="ms-pt">${[['geral','Geral'],['classe','Classe'],['racial','Raça'],['concedido','Deus'],['origem','Origem']].map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label><label class="fld">Qual<select id="ms-ps">${msPodOpc('geral')}</select></label><button class="mini" data-ms="pod">Sortear poder</button></div><div class="row"><label class="fld">Outros sorteios<select id="ms-ot">${MSOUTROS.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label><button class="mini" data-ms="outro">Sortear</button><label><input type="checkbox" id="ms-art"> Liberar artefatos</label></div>
 <div id="ms-tout" class="rxo">${MS.log.join('')}</div>
 ${msExtras()}</div>`}
/* 🙈 sorteio oculto: não vai ao chat; o mestre pode mostrar depois. O botão também aparece quando o resultado não chegou aos jogadores. */
const msOcultos={};let msSeq=0;
const msVisto=()=>MS.chat&&!MS.oculto&&typeof CH!='undefined'&&CH.vis=='todos'&&typeof chMesaCid=='function'&&!!chMesaCid();
const msLog=h=>{let b='';if(!MS.oculto)msChat(h);if(!msVisto()){const n=++msSeq;msOcultos[n]=h;b=`<div><button class="mini" data-ms="mostrar" data-id="${n}">👁 Mostrar aos jogadores</button></div>`}
 MS.log.unshift(`<div class="rxi">${h}${b}</div>`);MS.log=MS.log.slice(0,8);const e=$('ms-tout');if(e)e.innerHTML=MS.log.join('')};
function msMostrar(n){const h=msOcultos[n];if(!h)return;if(typeof chMesaCid!='function'||!chMesaCid()){toast('Entre numa campanha para mostrar aos jogadores.');return}
 const antes=CH.vis;CH.vis='todos';try{msEnviar(h,false)}finally{CH.vis=antes}   /* chEnvia lê a visibilidade antes do primeiro await */
 delete msOcultos[n];const re=new RegExp(`<button class="mini" data-ms="mostrar" data-id="${n}">[^<]*</button>`);
 MS.log=MS.log.map(x=>x.replace(re,'<span class="mut2">✓ mostrado</span>'));const e=$('ms-tout');if(e)e.innerHTML=MS.log.join('')}
/* na aba Regras o Escudo começa minimizado (clique no título para abrir; lembra o estado enquanto a página estiver aberta). Na janela do VTT ele abre já aberto. */
function msMinimiza(c){if(!c||!c.classList.contains('card')||c.querySelector(':scope>details.msmin'))return;const h=c.querySelector(':scope>h2');if(!h)return;
 const d=document.createElement('details');d.className='msmin';d.open=!!MS.aberto;const sm=document.createElement('summary');sm.style.cursor='pointer';
 c.insertBefore(d,h);sm.appendChild(h);d.appendChild(sm);while(d.nextSibling)d.appendChild(d.nextSibling);
 d.addEventListener('toggle',()=>{MS.aberto=d.open})}
(function(){const old=rxRenderG;rxRenderG=function(){old.apply(this,arguments);const r=$('rxg');if(r){r.insertAdjacentHTML('afterbegin',msHTML());escGeral(r.firstElementChild);msMinimiza(r.firstElementChild)}}})();
document.addEventListener('click',e=>{const el=e.target.closest('[data-ms]');if(!el)return;const a=el.dataset.ms,id=el.dataset.id,x=MS.ext;
 if(a=='xp'){const o=$('ms-xout');if(o)o.innerHTML=msXP()}
 else if(a=='tes')msLog(msTesouro($('ms-tnd').value,$('ms-tm').value));
 else if(a=='riq')msLog(`💰 Riqueza ${({n:'menor',a:'média',M:'maior'})[id]}: <b>T$ ${msNum(msRiqueza(id))}</b>`);
 else if(a=='mag')msLog('✨ '+esc(msMagico(id)));
 else if(a=='outro')msLog(msOutro($('ms-ot').value,$('ms-art').checked));
 else if(a=='mostrar')msMostrar(+id);
 else if(a=='pod')msLog(msPoder($('ms-pt').value,$('ms-ps').value));
 else if(a=='limpar'){MS.log=[];document.querySelectorAll('#ms-tout,[data-msid="ms-tout"]').forEach(e=>{e.innerHTML=''})}
 else if(a[0]=='x'){if(a=='xs'){x.s++;x.t++}if(a=='xf'){x.f++;x.t++}if(a=='xz'){x.s=x.f=x.t=0}const o=$('ms-ext');if(o)o.innerHTML=msExtHTML()}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-msx]');if(!el)return;const k=el.dataset.msx;MS.ext[k]=k=='cum'?el.checked:+el.value;const o=$('ms-ext');if(o)o.innerHTML=msExtHTML()});
/* ---------- extras: persistência, chat, Baralho do Caos, Joia da Alma, riqueza, XP nas fichas ---------- */
const MSK='arton_mestre_v1';
try{const s=JSON.parse(localStorage.getItem(MSK)||'null');if(s){Object.assign(MS.ext,s.ext||{});MS.joia=s.joia;MS.chat=s.chat;MS.oculto=s.oculto}}catch(e){}
MS.joia=MS.joia||{dia:0,est:0,vb:0};if(MS.chat==null)MS.chat=true;MS.bar={cards:[],troca:false};
const msSave=()=>{try{localStorage.setItem(MSK,JSON.stringify({ext:MS.ext,joia:MS.joia,chat:MS.chat,oculto:MS.oculto}))}catch(e){}};
const msChat=h=>{if(MS.chat)msEnviar(h,typeof CH!='undefined'&&CH.vis=='gm')};
const msEnviar=(h,oculto)=>{if(typeof chEnvia!='function')return;const t=h.replace(/<button[^>]*>.*?<\/button>/g,'').replace(/<li>/g,'\n• ').replace(/<[^>]+>/g,' ').replace(/[ \t]+/g,' ').trim();try{chEnvia('msg',[],'🛡️ '+t,oculto)}catch(e){}};
const T31=[0,300,600,1000,2000,3000,5000,7000,10000,13000,18000,25000,35000,50000,65000,90000,120000,160000,220000,300000];
const BAR=[[5,'Abismo','redução 10 contra um tipo de dano aleatório'],[9,'Amigo','um parceiro racional o trairá no pior momento (em até 1 ano)'],[14,'Anel','+5 PM permanentes'],[19,'Árvore','+10 PV permanentes'],[24,'Coração','+1 permanente num atributo à escolha'],[28,'Crânio','uma cópia sombria sua ataca; só você pode feri-la (amigos dão bônus)'],[33,'Donzela','vença sozinho um monstro de ND = seu nível −1 e suba de nível; se perder, fica inconsciente'],[38,'Fogo','na próxima morte, volta com PV e PM cheios'],[43,'Gema','10 riquezas maiores'],[48,'Lua','Desejos para usar até o fim da cena'],[52,'Martelo','todos os itens mágicos que carrega são destruídos'],[56,'Noite','−1 permanente em resistências (devoto de Tenebra/morto-vivo: arma mágica maior)'],[60,'Presas','todo o seu dinheiro e itens mundanos viram pó'],[65,'Servo','um parceiro veterano de tipo à escolha'],[70,'Sol','uma arma mágica maior, pode rolar 2× (devoto de Tenebra/morto-vivo: −1 em resistências)'],[75,'Tentáculo','−1 permanente num atributo aleatório'],[80,'Tolo','perde 10.000 XP (sem cair abaixo de 0) e saca outra carta'],[85,'Trono','+2 Diplomacia permanente e um feudo (poder Título)'],[90,'Vizir','resposta verdadeira a uma pergunta (usar em até 1 ano)'],[94,'Nada','anula qualquer ataque/efeito e imunidade a tudo por 1 rodada (usar em até 1 ano)'],[98,'Vazio','a alma vai para o vazio entre os Planos; o corpo fica em coma'],[100,'Curinga','escolha: 10.000 XP ou sacar mais duas cartas']];
const DANOS=['ácido','corte','eletricidade','essência','fogo','frio','impacto','luz','perfuração','psíquico','trevas'],ATRS=['Força','Destreza','Constituição','Inteligência','Sabedoria','Carisma'];
function barSaca(){let c,g=0;do{const r=d_(100);c=BAR.find(x=>r<=x[0])}while(MS.bar.cards.some(x=>x.n==c[1])&&g++<99);
 const x={n:c[1],e:c[2],d:''};if(x.n=='Lua')x.d=`${d_(4)} Desejo(s)`;if(x.n=='Abismo')x.d='redução de '+msPick(DANOS);if(x.n=='Tentáculo')x.d=ATRS[d_(6)-1];
 if(x.n=='Gema'){const v=Array.from({length:10},()=>msRiqueza('M'));x.d='total T$ '+msNum(v.reduce((a,b)=>a+b,0))}if(x.n=='Sol'||x.n=='Noite')x.d=msMagico('M','arma');
 MS.bar.cards.push(x);if(x.n=='Tolo')barSaca();return x}
const barHTML=()=>MS.bar.cards.length?`<ul>${MS.bar.cards.map((c,i)=>`<li><b>${c.n}</b> — ${esc(c.e)}${c.d?` <i>(${esc(c.d)})</i>`:''}${MS.bar.troca?'':` <button class="mini" data-ms="btroca" data-id="${i}" title="Jogatina CD 30, uma vez">trocar</button>`}${c.n=='Curinga'?` <button class="mini" data-ms="bmais">+2 cartas</button>`:''}</li>`).join('')}</ul>`:'<p class="dica">Nenhuma carta sacada.</p>';
const JOIA_E=['sem efeitos','frustrado','esmorecido','perdeu a sanidade — vira NPC do mestre'];
const joiaHTML=()=>{const j=MS.joia;return `<div class="row"><label class="fld">Vontade<input type="number" id="ms-jv" value="${j.vb}" style="width:60px"></label><button class="mini" data-ms="jpega">Empunhar (CD 25)</button><button class="mini" data-ms="jdia">Teste diário (CD ${26+j.dia})</button><button class="mini" data-ms="jz">Soltar/zerar</button><b>Dias: ${j.dia} · ${JOIA_E[j.est]}</b></div><div id="ms-jout" class="rxo"></div>`};
const msFichas=()=>typeof FX!='undefined'?FX.fichas:[];
const msNivF=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
function msRiq(f){if(!f)return '';const din=(typeof walletC=='function'?walletC(f.din||{}):0)/10,inv=(f.inv||[]).reduce((a,i)=>a+(+i.p||0)*(+i.q||1),0),n=msNivF(f),ref=T31[n-1],tot=din+inv,pc=ref?Math.round(tot*100/ref):0;
 return `${esc(f.nome)} (nível ${n}): dinheiro T$ ${msNum(Math.round(din))} + itens T$ ${msNum(Math.round(inv))} = <b>T$ ${msNum(Math.round(tot))}</b> · esperado ≈ T$ ${msNum(ref)} → <b>${pc}%</b> ${!ref?'':pc>150?'⚠️ rico demais: algumas cenas sem tesouro':pc<60?'⚠️ pobre demais: compense com recompensas':'✅ dentro do esperado'}`}
function msExtras(){const fs=msFichas(),op=fs.map(f=>`<option value="${f.id}">${esc(f.nome)}</option>`).join('');
 return `<div class="gh">🃏 Baralho do Caos (p. 347)</div><div class="row"><label class="fld">Cartas<select id="ms-bn">${[1,2,3,4].map(n=>`<option>${n}</option>`).join('')}</select></label><button class="pri" data-ms="baralho">“Eu aposto tudo”</button></div><div id="ms-bout" class="rxo">${barHTML()}</div><p class="dica">Cartas sacadas juntas, efeitos instantâneos; repetidas são rerroladas e o Tolo já saca a seguinte. Treinado em Jogatina pode trocar uma carta (CD 30, uma vez). Depois o baralho some e reaparece numa mesa de jogo qualquer.</p>
 <div class="gh">💠 Joia da Alma (p. 346)</div><div id="ms-joia">${joiaHTML()}</div><p class="dica">+3 Int após um dia; magos lançam magias arcanas por 0 PM (aprimoramentos pagos). Falhar ao empunhar: atordoado 1 rodada e larga a joia. Teste diário com CD +1 cumulativa.</p>
 ${fs.length?`<div class="gh">💼 Controle de riqueza (p. 332)</div><div class="row"><select id="ms-rf">${op}</select><button class="mini" data-ms="riqf">Comparar com a Tabela 3-1</button></div><div id="ms-rout" class="rxo"></div>`:''}
 <div class="row" style="margin-top:10px"><label><input type="checkbox" data-msc${MS.chat?' checked':''}> 📣 Enviar sorteios ao chat da mesa</label><label><input type="checkbox" data-mso${MS.oculto?' checked':''}> 🙈 Sorteio oculto (mostro depois, se quiser)</label></div>`}
const msXpFichas=()=>{const fs=msFichas();return fs.length?`<div class="row" style="margin-top:6px">${fs.map(f=>`<label><input type="checkbox" class="ms-xf" value="${f.id}"> ${esc(f.nome)}</label>`).join('')}<button class="mini" data-ms="xpadd">➕ Somar XP às marcadas</button></div>`:''};
document.addEventListener('click',e=>{const el=e.target.closest('[data-ms]');if(!el)return;const a=el.dataset.ms,id=el.dataset.id,j=MS.joia,out=(i,h)=>{const o=$(i);if(o)o.innerHTML=h};
 if(a=='baralho'){MS.bar={cards:[],troca:false};for(let i=0;i<+$('ms-bn').value;i++)barSaca();out('ms-bout',barHTML());msChat('Baralho do Caos: '+MS.bar.cards.map(c=>c.n+(c.d?' ('+c.d+')':'')).join(', '))}
 else if(a=='btroca'){const old=MS.bar.cards.splice(+id,1)[0];MS.bar.troca=true;const n=barSaca();out('ms-bout',barHTML());msChat(`Baralho do Caos: troca ${old.n} → ${n.n}`)}
 else if(a=='bmais'){const n=[barSaca(),barSaca()];out('ms-bout',barHTML());msChat('Curinga: +2 cartas → '+n.map(c=>c.n).join(', '))}
 else if(a=='jpega'||a=='jdia'){j.vb=+$('ms-jv').value||0;const d=d_(20),cd=a=='jpega'?25:26+j.dia,ok=(d+j.vb>=cd&&d!=1)||d==20;let t=`Vontade ${d}+${j.vb}=${d+j.vb} vs CD ${cd}: `;
  if(a=='jpega')t+=ok?'segura a joia.':'falha — atordoado 1 rodada e larga a joia.';else{j.dia++;if(!ok)j.est=Math.min(3,j.est+1);t+=ok?'resiste.':'falha → '+JOIA_E[j.est]}
  msSave();out('ms-joia',joiaHTML());out('ms-jout',t);msChat('Joia da Alma — '+t)}
 else if(a=='jz'){MS.joia={dia:0,est:0,vb:j.vb};msSave();out('ms-joia',joiaHTML())}
 else if(a=='riqf'){out('ms-rout',msRiq(msFichas().find(f=>f.id==$('ms-rf').value)))}
 else if(a=='xpadd'){const t=$('ms-xout').dataset.cada|0,ids=[...document.querySelectorAll('.ms-xf:checked')].map(x=>x.value);if(!t||!ids.length)return toast('Calcule a XP e marque as fichas.');
  msFichas().forEach(f=>{if(ids.includes(f.id))f.xp=(+f.xp||0)+t});if(typeof save=='function')save();toast(`+${msNum(t)} XP para ${ids.length} ficha(s).`)}});
document.addEventListener('change',e=>{if(e.target.matches('[data-msc]')){MS.chat=e.target.checked;msSave()}if(e.target.matches('[data-mso]')){MS.oculto=e.target.checked;msSave()}});
