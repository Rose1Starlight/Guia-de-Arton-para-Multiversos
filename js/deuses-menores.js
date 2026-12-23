/* =====================================================================
   🌟 DEUSES MENORES — aba própria (css/deuses-menores.css)
   Baseado no "Guia de Deuses Menores" (Jambô, Tormenta20). Resumos próprios das regras (não é cópia do texto do livro).
   • Meus deuses: criar, editar, duplicar, excluir, exportar/importar (JSON). Natureza, status divino 1–5, devotos, poder concedido,
     dádivas (limite 2× status, pré-requisitos, resumo de bônus), desafios divinos (1d10 + status) e histórico.
   • Tornar-se deus menor: feito relevante → duas recompensas de busca → status 1; depois cada 2 recompensas de seguidores = +1 status.
     Pode ser vinculado a uma ficha (aba Fichas) ou virar guardião divino de outro deus.
   • Regras: natureza, status, desafios, dádivas e quadros (guardião, paladino único, devotos fervorosos).
   Dados no navegador: localStorage arton_deuses_menores. Usa $, esc, toast (mercado.js) e FX (fichas), se existirem.
   ===================================================================== */
(function(){
const KEY='arton_deuses_menores';
const NAT={
 conceito:['Conceito Vivo','Nasce de uma ideia, ato ou evento que reuniu fé suficiente. Não tem forma física.'],
 primordial:['Entidade Primordial','Ser fundamental, necessário à vida em Arton, surgido junto com os primórdios da Criação.'],
 dragao:['Dragão-Real','Fera ancestral de enorme poder físico e místico, descendente de Kallyadranoch. Pode exibir ou esconder seu status.'],
 mortal:['Mortal Ascendido','Mortal (ou criatura, como um animal) que alcançou a divindade por grandes feitos, arte ou técnica.'],
 objeto:['Objeto Desperto','Item inanimado (arma, estátua…) que ganhou consciência por fé, evento ou ritual. Dádivas marcadas ⚔ valem para quem o usa.']};
const STS=['Aspirante (ainda não é deus)',
 'Status 1 — mais santo ou herói local que deus: ídolo, formação natural, animal curioso. Culto restrito a aldeias, famílias ou pequenos grupos.',
 'Status 2 — poder pessoal considerável; feitos conhecidos além da região; muitos adoradores e/ou pequena organização formal.',
 'Status 3 — nome conhecido em reinos inteiros; animais, monstros, emoções menores, festivais; organização local ou regional.',
 'Status 4 — representa povos ou raças inteiras, ideias poderosas ou aspectos culturais de nações (ex.: Hurlaagh, Hippion).',
 'Status 5 — os mais soberanos; entre os seres mais poderosos de Arton; únicos que podem ascender a deuses maiores.'];
/* pn = naturezas permitidas · ps = status mínimo · pd = dádiva exigida · pp = exige aceitar paladinos · it = ⚔ (item desperto: o benefício vai para o usuário) · rep = pode repetir */
const DAD=[
 {k:'ampliar',n:'Ampliar Conhecimento',pre:'Conceito Vivo',pn:['conceito'],d:'Treinado em até 3 perícias ligadas ao conceito (aprovadas pelo mestre).'},
 {k:'aprimor',n:'Aprimoramento Divino',pre:'Status 2',ps:2,it:1,rep:1,d:'+1 em um atributo.'},
 {k:'aptidao',n:'Aptidão Divina',pre:'Entidade Primordial, Dragão-Real ou Mortal Ascendido',pn:['primordial','dragao','mortal'],rep:1,d:'+5 em uma perícia ligada ao conceito (exceto Luta e Pontaria). Pode repetir para perícias diferentes.'},
 {k:'clero',n:'Clero',pre:'Paróquia',pd:'paroquia',it:1,d:'Sacerdote parceiro (adepto, magivocador ou médico) que fornece +2 em Religião e outra perícia do conceito (exceto Luta/Pontaria). Iniciante; veterano no status 3, mestre no 5. Se morrer, outro é treinado em uma semana.'},
 {k:'defesa',n:'Defesa Divina',it:1,d:'+2 na Defesa.'},
 {k:'essencia',n:'Essência Divina',it:1,d:'+1 PM por status divino.'},
 {k:'imortal',n:'Imortal',pre:'Semi-Imortal',pd:'semi',d:'Imune a cansaço, efeitos metabólicos e veneno; sem limite de idade — só morre por causas violentas ou excepcionais (pode escolher deixar de viver).'},
 {k:'intuicao',n:'Intuição Divina',it:1,d:'Soma o status divino em Intuição. Ao ficar surpreendido, faz teste de Intuição (pressentimento); se passar, ignora a condição.'},
 {k:'manifest',n:'Manifestação Divina',it:1,d:'1 PM + ação de movimento: +5 em um teste de perícia de uma criatura, ou +1 em todos os testes de uma perícia na cena. Pode encantar um item (+1 em certos testes na cena) e fazer pequenas manifestações sem custo, ligadas ao conceito.'},
 {k:'milagre',n:'Milagre',it:1,rep:1,d:'Aprende e lança uma magia divina de 1º círculo (atributo-chave Sabedoria). Cada novo Milagre libera círculo igual ao número de Milagres (limitado pelo status divino). Também cumpre pré-requisitos de círculo igual a esse número.'},
 {k:'paladino',n:'Paladino Único',pre:'Aceitar paladinos entre os devotos',pp:1,it:1,d:'Paladino único parceiro. Iniciante; veterano no status 4, mestre no 5. Se morrer, outro é sagrado em uma semana. Não vale se você ou alguém do grupo for o paladino único.'},
 {k:'paroquia',n:'Paróquia',it:1,d:'Grupo de devotos fervorosos que auxilia em tarefas cotidianas. Veteranos no status 2, mestres no 3. Se morrerem, outros são conclamados em uma semana.'},
 {k:'presenca',n:'Presença Divina',d:'+5 em Diplomacia e Intimidação contra quem é treinado em Religião ou devoto de qualquer deus. No início da cena, 1 PM para testar uma delas com essas pessoas.'},
 {k:'resil',n:'Resiliência Divina',it:1,d:'+2 em testes de resistência.'},
 {k:'semi',n:'Semi-Imortal',pre:'Entidade Primordial, Dragão-Real ou Mortal Ascendido',pn:['primordial','dragao','mortal'],d:'Bônus igual ao status divino em resistência contra cansaço, efeitos metabólicos e veneno.'},
 {k:'vigor',n:'Vigor Divino',it:1,d:'+10 PV por status divino.'}];
const DK=Object.fromEntries(DAD.map(d=>[d.k,d]));
const DES=[
 [2,6,'Nenhum desafio','Seus fiéis estão satisfeitos e nenhum problema os aflige por ora.'],
 [7,8,'Súplicas dos fiéis','Auxilie fiéis numa tarefa complexa: teste de Religião (ou perícia afim aprovada) CD 20 + 2× status. Falha: PM máximos −1 por nível de personagem na próxima aventura.'],
 [9,9,'Ladainha incessante','Fatigado na próxima aventura (mesmo imune).'],
 [10,10,'Reza torta','Frustrado na próxima aventura (mesmo imune).'],
 [11,11,'Inquisidores','Espalham que você é herege/falso deus: status divino −1 na próxima aventura.'],
 [12,12,'Visita extraplanar','Um espírito (celestial ou abissal) de ND igual ao do grupo surge na próxima aventura; pode lutar ao lado ou atrapalhar.'],
 [13,13,'Interferência pessoal','Um dos seus itens mágicos, sorteado, é destruído.'],
 [14,99,'Maldição de deus maior','Faça três testes de perícias diferentes (como uma busca) e passe nos três. Se falhar: status divino −1 e alquebrado na próxima aventura.']];
/* efeitos automáticos de cada dádiva na ficha (alvos da aba Efeitos/Automação). x = dádiva {k,x,a}, s = status do deus */
const AUX={
 aprimor:x=>x.a?[{alvo:'atr:'+x.a,v:1}]:[],
 aptidao:x=>x.a?[{alvo:'sk:'+x.a,v:5}]:[],
 defesa:()=>[{alvo:'def',v:2}],resil:()=>[{alvo:'res',v:2}],
 essencia:(x,s)=>[{alvo:'pm',v:s}],vigor:(x,s)=>[{alvo:'pv',v:10*s}],intuicao:(x,s)=>[{alvo:'sk:intu',v:s}]};
/* guardião divino: herda (a critério do mestre) as dádivas numéricas do deus; Aprimoramento Divino = +1 em todos os atributos */
const GUA={aprimor:()=>ATR_K().map(k=>({alvo:'atr:'+k,v:1})),defesa:AUX.defesa,resil:AUX.resil,essencia:AUX.essencia,vigor:AUX.vigor,intuicao:AUX.intuicao};
const ATR_K=()=>typeof ATR!='undefined'?ATR.map(a=>a[0]):['for','des','con','int','sab','car'];
function dmAu(sn){const s=+sn.status||0,r=[];
 if(s)(sn.dad||[]).forEach(x=>{const fn=AUX[x.k];if(fn)fn(x,s).forEach(e=>r.push({alvo:e.alvo,v:e.v,org:'Dádiva '+DK[x.k].n+' — '+(sn.nome||'deus menor')}))});
 const g=sn.gu;if(g&&g.on!==false&&(+g.status||0))(g.dad||[]).forEach(x=>{const fn=GUA[x.k];if(fn)fn(x,+g.status).forEach(e=>r.push({alvo:e.alvo,v:e.v,org:'Guardião de '+(g.nome||'deus')+': '+DK[x.k].n+' (confirme com o mestre)'}))});
 return r.filter(e=>e.v)}
const snapDad=a=>(a||[]).filter(x=>DK[x.k]).map(x=>({k:x.k,x:x.x||'',a:x.a||''}));
function snap(g,on){const o=L.find(x=>x.id==g.guardiaoDe);
 return {gid:g.id,nome:g.nome,titulo:g.titulo||'',status:+g.status||0,natureza:g.natureza,rec:g.rec||0,dad:snapDad(g.dad),on:on!==false,
  gu:o?{nome:o.nome,status:+o.status||0,dad:snapDad(o.dad),on:g.guOn!==false}:null}}
/* grava na ficha vinculada uma cópia do deus (vale também em campanha online); a automação lê essa cópia */
function dmSync(g){try{if(typeof FX=='undefined'||!FX.fichas)return;
 FX.fichas.forEach(f=>{if(f.dm&&f.dm.gid==g.id&&f.id!=g.fichaId)delete f.dm});
 const f=g.fichaId&&FX.fichas.find(x=>x.id==g.fichaId);
 if(f)f.dm=snap(g,f.dm&&f.dm.gid==g.id?f.dm.on:true);
 if(typeof save=='function')save()}catch(e){}}
const dmSyncTodos=g=>L.filter(x=>x.id==g.id||x.guardiaoDe==g.id).forEach(dmSync);
if(typeof AU_LISTA!='undefined'){AU_TIPO.dm='Deus menor';
 AU_LISTA.dm=f=>{if(!f.dm||f.dm.on===false)return[];const au=dmAu(f.dm);return au.length?[{id:'dm',n:'Deus menor: '+(f.dm.nome||'?'),au}]:[]}}
const nome=k=>(NAT[k]||['—'])[0];
const rid=()=>'dm'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const E=s=>typeof esc=='function'?esc(s):String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=m=>{try{if(typeof toast=='function')toast(m)}catch(e){}};
let L=[];try{const s=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(s))L=s}catch(e){}
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){T('Sem espaço para salvar no navegador.')}};
const S={aba:'meus',q:'',fn:'',fs:'',ed:null,rs:3,rr:null};let D=null;
const fichas=()=>(typeof FX!='undefined'&&FX.fichas)?FX.fichas:[];
const novo=()=>({id:rid(),nome:'',titulo:'',conceito:'',natureza:'mortal',status:1,simbolo:'',aparencia:'',crencas:'',notas:'',fichaId:'',guardiaoDe:'',feito:'',rec:0,
 dev:{frades:1,druidas:1,paladinos:0,outros:1},poder:'',circ:'',dad:[],des:[]});
const lim=d=>2*(+d.status||0);
const tem=(d,k)=>d.dad.filter(x=>x.k==k).length;
function bloqueio(d,x,ign){ /* motivo pelo qual a dádiva não pode ser escolhida (ou '') */
 if(ign)return '';
 if(x.pn&&!x.pn.includes(d.natureza))return 'natureza: '+x.pre;
 if(x.ps&&d.status<x.ps)return 'requer status '+x.ps;
 if(x.pd&&!tem(d,x.pd))return 'requer '+DK[x.pd].n;
 if(x.pp&&!(d.dev&&d.dev.paladinos))return 'o deus precisa aceitar paladinos';
 if(!x.rep&&tem(d,x.k))return 'já escolhida';return ''}
function bonus(d){
 const s=+d.status||0,n=k=>tem(d,k),r=[];
 if(n('aprimor'))r.push(`+${n('aprimor')} em atributo(s) (você escolhe) — guardião divino: +${n('aprimor')} em todos`);
 if(n('defesa'))r.push('+2 Defesa');
 if(n('resil'))r.push('+2 em testes de resistência');
 if(n('essencia'))r.push(`+${s} PM`);
 if(n('vigor'))r.push(`+${10*s*n('vigor')} PV`);
 if(n('intuicao'))r.push(`+${s} em Intuição`);
 if(n('semi'))r.push(`+${s} resistência (cansaço, metabólicos, veneno)`);
 if(n('aptidao'))r.push(`+5 em ${n('aptidao')} perícia(s)`);
 if(n('milagre'))r.push(`Milagres: ${n('milagre')} (magias até o ${Math.min(n('milagre'),Math.max(s,1))}º círculo)`);
 if(n('clero'))r.push('Clero: sacerdote '+(s>=5?'mestre':s>=3?'veterano':'iniciante'));
 if(n('paladino'))r.push('Paladino único: '+(s>=5?'mestre':s>=4?'veterano':'iniciante'));
 if(n('paroquia'))r.push('Paróquia: devotos '+(s>=3?'mestres':s>=2?'veteranos':'iniciantes'));
 if(n('imortal'))r.push('Imortal');
 return r}
function resumo(d){
 const g=L.find(x=>x.id==d.guardiaoDe);
 return [`${d.nome||'(sem nome)'}${d.titulo?' — '+d.titulo:''}`,`${nome(d.natureza)} · ${d.status?'Status divino '+d.status:'Aspirante'}${g?' · Guardião divino de '+g.nome:''}`,
  d.conceito&&'Conceito: '+d.conceito,d.simbolo&&'Símbolo: '+d.simbolo,d.crencas&&'Crenças e objetivos: '+d.crencas,
  d.poder&&'Poder concedido: '+d.poder,d.dad.length&&'Dádivas: '+d.dad.map(x=>DK[x.k].n+(x.x?' ('+x.x+')':'')).join(', ')].filter(Boolean).join('\n')}
function rolaDes(st){const r=Math.floor(Math.random()*10)+1,t=r+st,x=DES.find(a=>t>=a[0]&&t<=a[1])||DES[0];return {d:r,st,t,n:x[2],x:x[3],q:new Date().toLocaleDateString('pt-BR')}}

/* ---------- telas ---------- */
const estrelas=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):'☆☆☆☆☆';
function card(d){
 const g=L.find(x=>x.id==d.guardiaoDe),f=fichas().find(x=>x.id==d.fichaId);
 return `<article class="dmc" data-id="${d.id}"><div class="dmh"><h4>${E(d.nome||'Sem nome')}</h4><span class="dmst" title="Status divino">${estrelas(d.status)}</span></div>
 <div class="dmsub"><span class="dmnat dmn-${d.natureza}">${E(nome(d.natureza))}</span>${d.titulo?`<span>${E(d.titulo)}</span>`:''}${f?`<span>🎭 ${E(f.nome)}</span>`:''}${g?`<span>🛡️ guardião de ${E(g.nome)}</span>`:''}</div>
 ${d.conceito?`<p class="dmtx">${E(d.conceito)}</p>`:''}
 <div class="dmmeta">${d.status?`Dádivas ${d.dad.length}/${lim(d)}`:`Recompensas ${d.rec||0}/2`}${d.simbolo?' · '+E(d.simbolo):''}</div>
 <div class="dmbt"><button data-a="abre" data-id="${d.id}">✏️ Abrir / editar</button><button data-a="copia" data-id="${d.id}">📋 Copiar</button><button data-a="dup" data-id="${d.id}">⧉ Duplicar</button><button data-a="del" data-id="${d.id}">🗑️</button></div></article>`}
function aMeus(){
 const q=(typeof norm=='function'?norm:s=>String(s).toLowerCase())(S.q.trim());
 const r=L.filter(d=>(!S.fn||d.natureza==S.fn)&&(S.fs===''||d.status==S.fs)&&(!q||(typeof norm=='function'?norm:s=>String(s).toLowerCase())([d.nome,d.titulo,d.conceito,d.simbolo,d.crencas].join(' ')).includes(q)));
 return `<div class="dmfil"><button class="pri" data-a="novo">＋ Novo deus menor</button><input type="search" data-f="q" placeholder="Procurar…" value="${E(S.q)}" aria-label="Procurar deus menor">
 <select data-f="fn" aria-label="Natureza"><option value="">Toda natureza</option>${Object.keys(NAT).map(k=>`<option value="${k}"${S.fn==k?' selected':''}>${nome(k)}</option>`).join('')}</select>
 <select data-f="fs" aria-label="Status"><option value="">Todo status</option>${[0,1,2,3,4,5].map(i=>`<option value="${i}"${S.fs===String(i)?' selected':''}>${i?'Status '+i:'Aspirante'}</option>`).join('')}</select>
 <button data-a="exp">⬇ Exportar</button><button data-a="imp">⬆ Importar</button><input type="file" id="dmfile" accept=".json,application/json" hidden></div>
 ${r.length?`<div class="dmgrid">${r.map(card).join('')}</div>`:`<p class="dmvz">${L.length?'Nenhum deus menor com esses filtros.':'Você ainda não criou nenhum deus menor. Crie um para sua campanha — ou veja a aba <b>Tornar-se deus menor</b> para o personagem ascender.'}</p>`}`}
function aTornar(){
 const asp=L.filter(d=>!d.status);
 return `<div class="dmrg"><h3>Tornar-se um deus menor</h3>
 <ol class="dmpas"><li><b>Realize um feito relevante</b><span>Algo importante e visto como sagrado, feito <em>em jogo</em> (ex.: salvar uma aldeia). O mestre decide se basta.</span></li>
 <li><b>Busque sua divindade</b><span>Execute uma busca (Tormenta20, p. 278) ligada ao seu conceito — sozinho ou com aliados — e acumule <b>2 recompensas</b> (não precisam ser da mesma busca nem em sequência).</span></li>
 <li><b>Torne-se deus menor, status 1</b><span>Natureza <b>Mortal Ascendido</b>, a menos que seja guardião divino de outro deus. Você deixa de ter devoção anterior e passa a ser devoto do seu novo deus.</span></li>
 <li><b>Evolua</b><span>Obter seguidores é uma busca especial: a cada <b>2 recompensas</b> nela, seu status sobe 1. Dádivas vêm de buscas de aprimoramento: 1 por recompensa, até 2× o status.</span></li></ol>
 <p class="dmdica">Guardião divino: se o jogador promove a fé em um deus menor de <em>outra</em> natureza (conceito vivo, objeto desperto…), esse deus é o NPC e o personagem é seu guardião: faz as buscas por ele, herda os benefícios das dádivas que fizerem sentido (a critério do mestre) e ganha +1 em todos os atributos se o deus tiver Aprimoramento Divino.</p>
 <div class="dmfil"><button class="pri" data-a="asp">🌱 Começar como aspirante</button><button data-a="asp" data-g="1">🛡️ Começar como guardião divino</button></div></div>
 <h3 class="dmh3">Aspirantes em andamento</h3>${asp.length?`<div class="dmgrid">${asp.map(card).join('')}</div>`:'<p class="dmvz">Nenhum aspirante. Comece um acima e acompanhe feito e recompensas na ficha do deus.</p>'}`}
function aRegras(){
 const rs=S.rr;
 return `<div class="dmrg"><h3>Natureza</h3><div class="dmnatg">${Object.keys(NAT).map(k=>`<div class="dmnc dmn-${k}"><b>${NAT[k][0]}</b><span>${NAT[k][1]}</span></div>`).join('')}</div>
 <h3>Status divino</h3><ul class="dmul">${STS.slice(1).map(s=>`<li>${E(s)}</li>`).join('')}</ul>
 <h3>Devotos e poder concedido</h3><ul class="dmul"><li>Todo deus menor pode ter clérigos e frades; conforme a natureza, também druidas e paladinos, e devotos de outras raças e classes.</li>
 <li><b>Círculos:</b> devotos conjuradores divinos lançam magias até o círculo máximo que o deus oferece. No limite: aceitar, abandonar a devoção ou elevar o status do deus. Vale só para os devotos (ex.: clérigo 13º nível de deus status 2 lança até 4º círculo).</li>
 <li><b>Poder concedido:</b> cada deus oferece um único poder. Devotos de classes divinas (que teriam dois) recebem em vez do segundo poder PM adicionais = 1 + status divino do deus, limitado pelo nível.</li>
 <li><b>Paladinos:</b> um deus menor costuma ter só um paladino por vez, que age como guarda-costas e emissário.</li></ul>
 <h3>Desafios divinos</h3><p class="dmdica">Entre aventuras, role 1d10 + status divino e consulte a lista.</p>
 <div class="dmfil"><label>Status <select data-f="rs">${[1,2,3,4,5].map(i=>`<option value="${i}"${S.rs==i?' selected':''}>${i}</option>`).join('')}</select></label><button class="pri" data-a="rolar">🎲 Rolar desafio divino</button></div>
 ${rs?`<div class="dmres"><b>1d10 (${rs.d}) + ${rs.st} = ${rs.t}</b> → <b>${E(rs.n)}</b><br>${E(rs.x)}</div>`:''}
 <table class="dmtb"><thead><tr><th>Total</th><th>Desafio</th><th>Efeito</th></tr></thead><tbody>${DES.map(a=>`<tr><td>${a[1]>=99?a[0]+'+':a[0]==a[1]?a[0]:a[0]+'–'+a[1]}</td><td>${a[2]}</td><td>${E(a[3])}</td></tr>`).join('')}</tbody></table>
 <h3>Dádivas</h3><p class="dmdica">Máximo de dádivas = 2× status divino. ⚔ = em um objeto desperto, o benefício vai para o usuário do item.</p>
 <div class="dmdg">${DAD.map(x=>`<div class="dmd"><b>${x.n}${x.it?' ⚔':''}${x.rep?' <small>(repete)</small>':''}</b>${x.pre?`<small>Pré-requisito: ${x.pre}</small>`:''}<span>${x.d}</span></div>`).join('')}</div>
 <h3>Quadros</h3><ul class="dmul"><li><b>Paladino único:</b> iniciante +2 ataque e Defesa; veterano usa Golpe Divino como paladino de mesmo nível; mestre +3 e Cura Pelas Mãos. Habilidades que ele já tenha custam −1 PM.</li>
 <li><b>Devotos fervorosos (paróquia):</b> iniciante 6 devotos (desl. 9m, Defesa 10 + Sabedoria, 1 PV, dano 1d6+1 de perfuração), veterano 7, mestre 9 e dano 1d8+1. Em combate: ação completa para posicioná-los; depois, ação de movimento para mover e ação padrão para causarem dano automático em adjacentes; falham em qualquer teste oposto.</li>
 <li><b>Deus jogador ou NPC:</b> estas regras são só para PJs deuses menores ou guardiões divinos; NPCs dispensam.</li></ul></div>`}

function editor(){
 const d=D,s=+d.status||0,ign=!!S.ign,disp=DAD.filter(x=>!bloqueio(d,x,ign)),cheio=d.dad.length>=lim(d);
 const outros=L.filter(x=>x.id!=d.id&&x.status);
 return `<div class="dme"><div class="dmbar"><button data-a="volta">← Voltar</button><b>${E(d.nome||'Novo deus menor')}</b><span class="grow"></span><button class="pri" data-a="salva">💾 Salvar</button><button data-a="copiaD">📋 Copiar</button></div>
 <section class="dmsec"><h4>Identidade</h4><div class="dm2"><label>Nome<input data-k="nome" value="${E(d.nome)}"></label><label>Título (ex.: Deusa da Hospitalidade)<input data-k="titulo" value="${E(d.titulo)}"></label>
 <label>Natureza<select data-k="natureza" data-re>${Object.keys(NAT).map(k=>`<option value="${k}"${d.natureza==k?' selected':''}>${nome(k)}</option>`).join('')}</select></label>
 <label>Status divino<select data-k="status" data-re data-n>${[0,1,2,3,4,5].map(i=>`<option value="${i}"${s==i?' selected':''}>${i?i+' '+'★'.repeat(i):'Aspirante'}</option>`).join('')}</select></label>
 <label>Conceito / domínio<input data-k="conceito" value="${E(d.conceito)}"></label><label>Símbolo sagrado<input data-k="simbolo" value="${E(d.simbolo)}"></label></div>
 <p class="dmdica">${E(NAT[d.natureza][1])}</p><p class="dmdica">${E(STS[s])}</p>
 <label>Aparência<textarea data-k="aparencia" rows="2">${E(d.aparencia)}</textarea></label><label>Crenças e objetivos<textarea data-k="crencas" rows="3">${E(d.crencas)}</textarea></label><label>Notas<textarea data-k="notas" rows="2">${E(d.notas)}</textarea></label></section>
 <section class="dmsec"><h4>Ascensão</h4><div class="dm2"><label>Ficha vinculada (personagem)<select data-k="fichaId"><option value="">— nenhuma / NPC —</option>${fichas().map(f=>`<option value="${f.id}"${f.id==d.fichaId?' selected':''}>${E(f.nome||'Sem nome')}</option>`).join('')}</select></label>
 <label>Guardião divino de<select data-k="guardiaoDe" data-re><option value="">— nenhum —</option>${outros.map(x=>`<option value="${x.id}"${x.id==d.guardiaoDe?' selected':''}>${E(x.nome||'Sem nome')}</option>`).join('')}</select></label></div>
 <label>Feito relevante<textarea data-k="feito" rows="2" placeholder="O que o personagem fez para ser visto como sagrado?">${E(d.feito)}</textarea></label>
 ${d.guardiaoDe?`<label class="dmck1"><input type="checkbox" data-gu ${d.guOn!==false?'checked':''}> Aplicar na ficha as dádivas do deus (guardião divino)</label>`:''}
 <div class="dmrec"><b>Recompensas de busca: ${d.rec||0}</b><button data-a="rm">−</button><button data-a="rp">＋ Recompensa</button><small>${s?'A cada 2 recompensas após as duas primeiras, o status sobe 1 (máx. 5).':'Com 2 recompensas vira deus menor, status 1.'}</small></div></section>
 <section class="dmsec"><h4>Devotos e poder concedido</h4><div class="dmck"><label><input type="checkbox" checked disabled> Clérigos</label>
 ${[['frades','Frades'],['druidas','Druidas'],['paladinos','Paladinos'],['outros','Outras raças/classes']].map(([k,t])=>`<label><input type="checkbox" data-dv="${k}" ${d.dev[k]?'checked':''}> ${t}</label>`).join('')}</div>
 <label>Poder concedido (um único poder)<textarea data-k="poder" rows="2">${E(d.poder)}</textarea></label>
 <label>Círculo máximo de magias oferecido<select data-k="circ"><option value="">—</option>${[1,2,3,4,5,6,7,8,9].map(i=>`<option value="${i}"${d.circ==i?' selected':''}>${i}º</option>`).join('')}</select></label>
 <p class="dmdica">Devotos de classes divinas: em vez do 2º poder concedido, recebem ${s?1+s:'1 + status'} PM adicionais (limitados pelo nível).</p></section>
 <section class="dmsec"><h4>Dádivas <small>${d.dad.length}/${lim(d)}</small></h4>
 ${d.dad.length?`<ul class="dmdl">${d.dad.map((x,i)=>`<li><b>${DK[x.k].n}${DK[x.k].it?' ⚔':''}</b> <span class="dmdx">${x.k=='aprimor'?`<select data-da="${i}" aria-label="Atributo"><option value="">— atributo —</option>${(typeof ATR!='undefined'?ATR:[]).map(a=>`<option value="${a[0]}"${x.a==a[0]?' selected':''}>${a[1]}</option>`).join('')}</select>`:x.k=='aptidao'?`<select data-da="${i}" aria-label="Perícia"><option value="">— perícia —</option>${(typeof PER!='undefined'?PER:[]).filter(q=>!['luta','pont'].includes(q[0])).map(q=>`<option value="${q[0]}"${x.a==q[0]?' selected':''}>${E(q[1])}</option>`).join('')}</select>`:''}<input data-dx="${i}" placeholder="detalhe (magia, perícia…)" value="${E(x.x||'')}"></span><button data-a="rmd" data-i="${i}" aria-label="Remover">✕</button><small>${DK[x.k].d}</small></li>`).join('')}</ul>`:'<p class="dmvz">Nenhuma dádiva ainda.</p>'}
 ${s?`<div class="dmfil"><select id="dmpick" aria-label="Dádiva">${DAD.map(x=>{const b=bloqueio(d,x,ign);return `<option value="${x.k}"${b?' disabled':''}>${x.n}${b?' — '+b:''}</option>`}).join('')}</select><button data-a="addd"${cheio&&!ign?' disabled title="Limite de dádivas atingido"':''}>＋ Adicionar dádiva</button>
 <label class="dmck1"><input type="checkbox" data-ign ${ign?'checked':''}> ignorar pré-requisitos e limite (mestre)</label></div>`:'<p class="dmdica">Dádivas só para quem já é deus menor (status 1+).</p>'}
 ${bonus(d).length?`<div class="dmres"><b>Resumo de bônus</b><ul>${bonus(d).map(b=>`<li>${E(b)}</li>`).join('')}</ul></div>`:''}</section>
 <section class="dmsec"><h4>Desafios divinos</h4><div class="dmfil"><button class="pri" data-a="rolarD"${s?'':' disabled'}>🎲 Rolar (1d10 + ${s})</button><small>Entre aventuras. O resultado vai para o histórico.</small></div>
 ${d.des.length?`<ul class="dmdl">${d.des.slice().reverse().map((x,i)=>`<li><b>${x.d}+${x.st}=${x.t}</b> ${E(x.n)} <small>${E(x.q)}</small><button data-a="rmh" data-i="${d.des.length-1-i}" aria-label="Remover">✕</button><small>${E(x.x)}</small></li>`).join('')}</ul>`:''}</section>
 <div class="dmbar dmfim"><button class="pri" data-a="salva">💾 Salvar</button><button data-a="volta">Cancelar</button>${L.some(x=>x.id==d.id)?'<button data-a="del" data-id="'+d.id+'" class="dmpe">🗑️ Excluir</button>':''}</div></div>`}

function render(){
 const r=document.getElementById('dmx');if(!r)return;
 const y=scrollY;
 if(D){r.innerHTML=editor();return}
 const A=[['meus','🌟 Meus deuses'],['tornar','🙏 Tornar-se deus menor'],['regras','📖 Regras e dádivas']];
 r.innerHTML=`<h2 class="dmtt">🌟 Deuses Menores</h2><div class="dmtabs">${A.map(([k,t])=>`<button data-a="aba" data-v="${k}" aria-pressed="${S.aba==k}">${t}</button>`).join('')}</div>${S.aba=='meus'?aMeus():S.aba=='tornar'?aTornar():aRegras()}`;
 scrollTo(0,y)}
window.dmRender=render;

/* ---------- ações ---------- */
function abre(id){const d=L.find(x=>x.id==id);if(!d)return;D=JSON.parse(JSON.stringify(d));D.dev=Object.assign({frades:1,druidas:1,paladinos:0,outros:1},D.dev);S.ign=false;render();scrollTo(0,0)}
function sobeRec(d,n){
 const a=d.rec||0,b=Math.max(0,a+n);d.rec=b;
 if(n>0){if(b==2&&!d.status){d.status=1;T('🌟 '+(d.nome||'O personagem')+' tornou-se deus menor (status 1)!')}
  else if(b>2&&(b-2)%2==0&&d.status&&d.status<5){d.status++;T('⭐ Status divino sobe para '+d.status)}}}
document.addEventListener('click',e=>{
 const b=e.target.closest('#dmx [data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a=='aba'){S.aba=b.dataset.v;render()}
 else if(a=='novo'){D=novo();S.ign=false;render();scrollTo(0,0)}
 else if(a=='asp'){D=novo();D.status=0;D.rec=0;if(b.dataset.g){D.natureza='mortal'}render();scrollTo(0,0)}
 else if(a=='abre')abre(id);
 else if(a=='volta'){D=null;render()}
 else if(a=='salva'){if(!D.nome.trim())return T('Dê um nome ao deus menor.');const i=L.findIndex(x=>x.id==D.id);if(i<0)L.push(D);else L[i]=D;salva();dmSyncTodos(D);T('💾 '+D.nome+' salvo'+(D.fichaId?' — ficha atualizada':''));D=null;render()}
 else if(a=='del'){const d=L.find(x=>x.id==id)||D;if(d&&confirm('Excluir "'+(d.nome||'sem nome')+'"?')){const ant=d.fichaId;L=L.filter(x=>x.id!=d.id);try{FX.fichas.forEach(f=>{if(f.dm&&f.dm.gid==d.id)delete f.dm})}catch(e){}const dep=L.filter(x=>x.guardiaoDe==d.id);dep.forEach(x=>x.guardiaoDe='');salva();dep.forEach(dmSync);if(typeof save=='function')save();D=null;render()}}
 else if(a=='dup'){const d=L.find(x=>x.id==id);if(d){const c=JSON.parse(JSON.stringify(d));c.id=rid();c.nome=(d.nome||'Deus')+' (cópia)';L.push(c);salva();render()}}
 else if(a=='copia'||a=='copiaD'){const d=a=='copiaD'?D:L.find(x=>x.id==id);if(d)navigator.clipboard.writeText(resumo(d)).then(()=>T('📋 Resumo copiado'),()=>T('Não consegui copiar.'))}
 else if(a=='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify({deusesMenores:L},null,1)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='deuses-menores.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 else if(a=='imp')document.getElementById('dmfile').click();
 else if(a=='rp'){sobeRec(D,1);render()}
 else if(a=='rm'){sobeRec(D,-1);render()}
 else if(a=='addd'){const k=document.getElementById('dmpick').value,x=DK[k];if(!x)return;if(!S.ign&&(D.dad.length>=lim(D)||bloqueio(D,x,false)))return T('Não é possível adicionar essa dádiva.');D.dad.push({k,x:''});render()}
 else if(a=='rmd'){D.dad.splice(+b.dataset.i,1);render()}
 else if(a=='rmh'){D.des.splice(+b.dataset.i,1);render()}
 else if(a=='rolarD'){D.des.push(rolaDes(+D.status||0));render()}
 else if(a=='rolar'){S.rr=rolaDes(+S.rs);render()}});
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#dmx'))return;
 if(t.dataset.f=='q'){S.q=t.value;const p=t.selectionStart;render();const n=document.querySelector('#dmx [data-f=q]');if(n){n.focus();n.setSelectionRange(p,p)}}
 else if(D&&t.dataset.k&&!('re' in t.dataset)&&t.tagName!='SELECT')D[t.dataset.k]=t.value;
 else if(D&&t.dataset.dx!=null)D.dad[+t.dataset.dx].x=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#dmx'))return;
 if(t.dataset.f){S[t.dataset.f]=t.value;if(t.dataset.f!='q')render()}
 else if(D&&t.dataset.k){D[t.dataset.k]=t.dataset.n!=null?+t.value:t.value;if(t.dataset.k=='status'&&!+t.value)D.dad=D.dad;
  if(t.dataset.k=='natureza'||t.dataset.k=='status')D.dad=D.dad.filter(x=>DK[x.k]);if('re' in t.dataset)render()}
 else if(D&&t.dataset.da!=null){D.dad[+t.dataset.da].a=t.value;render()}
 else if(D&&t.dataset.dv){D.dev[t.dataset.dv]=t.checked?1:0;render()}
 else if(D&&'gu' in t.dataset){D.guOn=t.checked}
 else if(D&&'ign' in t.dataset){S.ign=t.checked;render()}
 else if(t.id=='dmfile'&&t.files[0]){const fr=new FileReader();fr.onload=()=>{try{const j=JSON.parse(fr.result),a=Array.isArray(j)?j:j.deusesMenores;if(!Array.isArray(a))throw 0;
  let n=0;a.forEach(x=>{if(x&&typeof x=='object'&&x.nome!=null){const c=Object.assign(novo(),x);c.dad=(c.dad||[]).filter(y=>y&&DK[y.k]);c.des=Array.isArray(c.des)?c.des:[];c.id=L.some(y=>y.id==c.id)?rid():c.id;L.push(c);n++}});salva();render();T('⬆ '+n+' deus(es) importado(s)')}catch(x){T('Arquivo inválido.')}};fr.readAsText(t.files[0]);t.value=''}});

/* ---------- aba 🌟 Divindade na ficha ---------- */
const alvoNome=a=>{try{return(EFALVO.find(x=>x[0]==a)||[,a])[1]}catch(e){return a}};
const fv=v=>(v>=0?'+':'−')+Math.abs(v);
window.dmFichaHTML=function(f){
 const g=f.dm&&L.find(x=>x.id==f.dm.gid);
 if(!f.dm||!g){
  const livres=L.filter(x=>!x.fichaId),outros=L.filter(x=>x.status);
  return `<div class="card dmfc"><h3>🌟 Divindade</h3>
  <p class="dmdica">${f.dm&&!g?'O deus ligado a esta ficha não existe mais neste aparelho (ele fica salvo na aba Deuses Menores de quem o criou).':'Esta ficha ainda não está ligada a um deus menor.'} Ao ligar, as dádivas viram bônus automáticos aqui (PV, PM, Defesa, resistência, perícias, atributos).</p>
  <div class="dmfil"><button class="pri" data-dmf="ini">🌱 Começar a ascensão (aspirante)</button></div>
  ${outros.length?`<div class="dmfil"><select id="dmf-g" aria-label="Deus menor">${outros.map(x=>`<option value="${x.id}">${E(x.nome||'Sem nome')}</option>`).join('')}</select><button data-dmf="guard">🛡️ Ser guardião divino dele</button></div>`:''}
  ${livres.length?`<div class="dmfil"><select id="dmf-l" aria-label="Deus existente">${livres.map(x=>`<option value="${x.id}">${E(x.nome||'Sem nome')}${x.status?'':' (aspirante)'}</option>`).join('')}</select><button data-dmf="liga">🔗 Ligar a este deus</button></div>`:''}</div>`}
 const au=dmAu(f.dm),on=f.dm.on!==false,r=g.des&&g.des[g.des.length-1];
 return `<div class="card dmfc"><h3>🌟 ${E(g.nome||'Deus menor')} <span class="dmst">${estrelas(g.status)}</span></h3>
 <div class="dmsub"><span class="dmnat dmn-${g.natureza}">${E(nome(g.natureza))}</span>${g.titulo?`<span>${E(g.titulo)}</span>`:''}<span>${g.status?'Status divino '+g.status:'Aspirante — recompensas '+(g.rec||0)+'/2'}</span>${g.guardiaoDe&&f.dm.gu?`<span>🛡️ guardião de ${E(f.dm.gu.nome)}</span>`:''}</div>
 ${g.conceito?`<p class="dmtx">${E(g.conceito)}</p>`:''}
 <div class="dmfil"><button data-dmf="abre">✏️ Editar na aba Deuses Menores</button><button data-dmf="rp">＋ Recompensa de busca</button><button data-dmf="rolar"${g.status?'':' disabled'}>🎲 Desafio divino</button><button data-dmf="desliga">⛓️‍💥 Desligar</button></div>
 ${r?`<div class="dmres"><b>Último desafio:</b> 1d10 (${r.d}) + ${r.st} = ${r.t} → <b>${E(r.n)}</b><br>${E(r.x)}</div>`:''}
 <label class="dmck1"><input type="checkbox" data-dmf="on" ${on?'checked':''}> Aplicar os bônus das dádivas automaticamente na ficha</label>
 <h4 class="dmh3">Dádivas (${(g.dad||[]).length}/${lim(g)})</h4>
 ${(g.dad||[]).length?`<ul class="dmul">${g.dad.map(x=>`<li><b>${DK[x.k].n}</b>${x.a?' — '+E(x.k=='aprimor'?((typeof ATR!='undefined'&&(ATR.find(a=>a[0]==x.a)||[])[1])||x.a):((typeof PER!='undefined'&&(PER.find(a=>a[0]==x.a)||[])[1])||x.a)):''}${x.x?' ('+E(x.x)+')':''}<br><small>${DK[x.k].d}</small></li>`).join('')}</ul>`:'<p class="dmvz">Nenhuma dádiva. Escolha na aba Deuses Menores.</p>'}
 <h4 class="dmh3">Bônus aplicados pela automação</h4>
 ${on&&au.length?`<ul class="dmul">${au.map(e=>`<li>${E(alvoNome(e.alvo))}: <b>${fv(e.v)}</b> <small>— ${E(e.org)}</small></li>`).join('')}</ul>`:`<p class="dmvz">${on?'Nenhum bônus automático (dádivas como Presença Divina, Milagre e Paróquia ficam como anotação).':'Desligado.'}</p>`}
 ${bonus(g).length?`<div class="dmres"><b>Resumo do deus</b><ul>${bonus(g).map(b=>`<li>${E(b)}</li>`).join('')}</ul></div>`:''}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest('#fx [data-dmf]');if(!b)return;const a=b.dataset.dmf;
 const f=typeof cur=='function'?cur():null;if(!f)return;const g=f.dm&&L.find(x=>x.id==f.dm.gid);
 const rd=()=>{if(typeof renderFichas=='function')renderFichas()};
 if(a=='on')return;   /* tratado em 'change' */
 if(a=='ini'||a=='guard'){const n=novo();n.nome=f.nome||'';n.status=0;n.fichaId=f.id;if(a=='guard'){const sel=document.getElementById('dmf-g');if(!sel)return;n.guardiaoDe=sel.value}L.push(n);salva();dmSync(n);rd()}
 else if(a=='liga'){const sel=document.getElementById('dmf-l'),x=sel&&L.find(y=>y.id==sel.value);if(!x)return;x.fichaId=f.id;salva();dmSync(x);rd()}
 else if(a=='desliga'&&g){if(!confirm('Desligar esta ficha do deus “'+(g.nome||'')+'”? Os bônus saem da ficha.'))return;g.fichaId='';salva();dmSync(g);rd()}
 else if(a=='rp'&&g){sobeRec(g,1);salva();dmSyncTodos(g);rd()}
 else if(a=='rolar'&&g&&g.status){g.des.push(rolaDes(+g.status));salva();rd()}
 else if(a=='abre'&&g){S.aba='meus';if(typeof go=='function')go('deuses');abre(g.id)}});
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('#fx [data-dmf=on]'))return;
 const f=typeof cur=='function'?cur():null;if(!f||!f.dm)return;f.dm.on=t.checked;if(typeof save=='function')save();if(typeof renderFichas=='function')renderFichas()});
document.addEventListener('DOMContentLoaded',()=>{});
})();
