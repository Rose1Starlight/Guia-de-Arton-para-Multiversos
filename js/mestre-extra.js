/* =====================================================================
   ESCUDO DO MESTRE — complemento (T20 Jogo do Ano, caps. 5 e 8)
   Carrega depois de js/mestre.js e preenche o que ainda faltava:
   · referência: testes mistos/abertos, custos especiais, habilidades gerais (Agarrar Aprimorado, Escalada,
     Escavação, Natação, Voo), duração (áreas, descarregar, morte), objetos e resistência, Percebendo os
     Inimigos, Atrasar (vários atrasos), Tabela 5-4 (armas/armaduras/escudos), Mapa de Batalha, Espada-Deus
   · ferramentas: 🏊 teste misto (comum + oposto) · 👁️ surpresa (Percepção × Furtividade) · ⏳ limite de atraso
     · 🧱 objetos (Tabela 5-4, tamanhos, PV/RD, dano, resistência) · 💼 recompensa de missão (Tesouro em Outras Situações)
     · 🗡️ Espada-Deus (confere o requisito e entrega à ficha)
   · teste estendido: penalidade por falha (−2 cumulativo ou 3d6 de dano), interrupção, perícias já usadas
   ===================================================================== */

/* ---------------------------------------------------------------- referência */
MS_REF.push(
['🔀 Testes: mistos, abertos, em grupo (pp. 220–223)',`<p><b>Comum + oposto ao mesmo tempo:</b> todos rolam contra uma CD; só quem passa disputa o resultado. Entre os que passaram, o maior total vence (ex.: três personagens atravessam um lago nadando — Atletismo contra a CD; dos que passarem, o maior resultado chega primeiro). <b>Empate em oposto:</b> maior bônus; bônus iguais, rola-se de novo.</p>
<p><b>Teste estendido:</b> pode misturar perícias (1 Atletismo + 2 Furtividade, por exemplo). <b>Aberto:</b> o jogador escolhe a perícia e explica como a usa — cada teste avulso precisa ser com perícia diferente. <b>Em grupo:</b> resolve-se por rodadas; todos rolam e somam sucessos e falhas. <b>Ajuda:</b> vale a regra padrão, mas a perícia usada para ajudar não pode ser usada de novo (nem para ajudar, nem no teste principal). <b>Dificultar:</b> CD +2 a cada teste (sucesso ou falha) e/ou penalidade por falha (−2 cumulativo nos testes seguintes, ou 3d6 de dano). <b>Interrupção:</b> normalmente sem problema, mas o mestre pode contá-la como falha ou falha total. Novas tentativas costumam ser possíveis, salvo consequência (armadilha que dispara).</p>
<p><b>Sem rolagem:</b> escolher 0 (bônus ≥ CD, passa no grau mínimo), escolher 10 (sem pressão) e escolher 20 (sem pressão e sem consequência por falhar; leva 20× o tempo ou a cena inteira).</p>`],
['💰 Custos especiais de habilidade (p. 224)',`<p><b>Componente material:</b> os ingredientes precisam estar na mão do personagem e são consumidos no uso, <u>mesmo que a habilidade falhe</u>.</p>
<p><b>Penalidade de PM:</b> a habilidade reduz seus PM <u>máximos</u> enquanto estiver ativa; você só recupera esses PM quando a duração acabar.</p>
<p><b>Sacrifício de PM:</b> habilidades poderosíssimas exigem perder PM <u>permanentemente</u>. O sacrifício aparece, por exemplo, ao fabricar itens mágicos permanentes (1 PM menor, 2 médio, 3 maior); se o criador destruir o item, recupera os PM sacrificados. O mestre pode aceitar outra coisa no lugar, como ingredientes raros.</p>
<p>Lembretes: PM é gasto mesmo em caso de falha; custo variável limitado ao nível na classe (ou ao nível de personagem para raça, origem, poderes gerais); nenhum custo cai abaixo de 1 PM.</p>`],
['🧩 Habilidades gerais que faltavam (pp. 228–229)',`<p><b>Agarrar Aprimorado:</b> ao acertar um ataque com a arma natural indicada, a criatura faz a manobra <i>agarrar</i> com ela como ação livre. Enquanto a usa para agarrar, não pode usá-la em outros ataques.</p>
<p><b>Deslocamento de Escalada:</b> anda por superfícies verticais, até de cabeça para baixo, como se fossem chão; segue as regras normais de movimento (parede acidentada pode ser terreno difícil). Se perder o deslocamento ou a capacidade de agir fisicamente (inconsciente, paralisada), <b>cai</b>.</p>
<p><b>Deslocamento de Escavação:</b> move-se sob terreno granular (terra, areia), mas não atravessa rocha sólida. O terreno se fecha atrás dela; solo pedregoso pode ser terreno difícil.</p>
<p><b>Deslocamento de Natação:</b> nada sem testes de Atletismo (ainda pode precisar deles em correnteza forte ou redemoinho). Respira debaixo d’água, mas não fora dela (a menos que tenha outro deslocamento) e não sofre penalidades por estar submersa, exceto as de armas (p. 269).</p>
<p><b>Deslocamento de Voo:</b> pode encerrar o movimento no ar e se mover e atacar como criatura terrestre. Se perder o voo ou a capacidade de agir, <b>cai 150 m por rodada</b>. Se sofrer a manobra <i>derrubar</i>, cai 1d6 × 1,5 m e recupera o voo.</p>`],
['⏱️ Duração, resistência e objetos (pp. 227, 239)',`<p><b>Duração e áreas:</b> numa habilidade de área, o efeito permanece na área durante a duração; criaturas e objetos válidos que entram são afetados e deixam de ser ao sair. <b>Descarregar:</b> a habilidade fica “dormente” até o evento marcado, quando é ativada e descarregada, ou até a duração acabar sem efeito. <b>Morte e duração:</b> a morte de quem usou não encerra suas habilidades (exceto sustentadas). Encerrar uma habilidade sua é ação livre.</p>
<p><b>Objetos e dano:</b> itens <u>carregados</u> não sofrem dano de habilidades (nem de área); objetos <u>soltos</u> sofrem, mas só de habilidades que possam ter objetos como alvo ou afetem área.</p>
<p><b>Objetos e testes de resistência:</b> itens mundanos soltos <b>falham automaticamente</b>; itens mundanos carregados fazem o teste com o <b>bônus do portador</b>; itens mágicos sempre podem testar, com o próprio bônus (+5 menor, +10 médio, +20 maior) ou o do portador, o que for maior. Testes de perícia para resistir têm CD igual à CD da habilidade, salvo indicação.</p>
<p><b>Quebrando objetos:</b> solto → ataque contra a Defesa do objeto (definida pelo tamanho; +5 se estiver em movimento); segurado por criatura → manobra <i>quebrar</i>. Dano normal, mas objetos têm RD pelo material; 0 PV ou menos = destruído. Tamanho: Minúsculo 15 · Pequeno 12 · Médio 10 · Grande 8 · Enorme 5 · Colossal 0 (adaga é Minúsculo, carroça Grande, galeão Colossal). Use a 🧱 calculadora de objetos abaixo.</p>
<p><b>Tabela 5-4 — armas, armaduras e escudos (RD / PV de itens comuns):</b> arma leve de madeira (machadinha) 5/2 · uma mão de madeira (clava) 5/5 · duas mãos de madeira (bordão) 5/10 · leve de metal (adaga) 10/2 · uma mão de metal (espada longa) 10/5 · duas mãos de metal (montante) 10/10 · escudo leve 5/10 · escudo pesado 10/20 · armadura leve 5/20 · armadura pesada 10/40. <b>PV:</b> ÷2 para itens reduzidos, ×2 aumentados, ×5 gigantes. Itens mágicos permanentes: +10/+20/+40 em PV e RD (menor/médio/maior).</p>`],
['👁️ Percebendo os inimigos e Atrasar (pp. 231, 235–236)',`<p><b>Percebendo os inimigos:</b> no começo do combate o mestre diz quem está ciente de quem — em geral manda os jogadores fazerem Percepção contra uma CD ou <u>oposto à Furtividade dos inimigos</u> (se estiverem sendo cautelosos). Quem não percebe os inimigos está <b>surpreendido</b> (desprevenido, não age na 1ª rodada); se você os percebe e eles não o percebem, são <b>eles</b> os surpreendidos; se os dois lados se percebem, ninguém está; se nenhum percebe o outro, não há combate. Quem nunca fica surpreendido (Esquiva Sobrenatural) rola Iniciativa e age mesmo que falhe na Percepção.</p>
<p><b>Atrasar (ação livre):</b> você age mais tarde na ordem, o que equivale a reduzir sua Iniciativa pelo resto do combate. Pode fixar um valor ou esperar um momento e então agir (fixando a nova Iniciativa ali). <b>Limite:</b> até −10 menos seu valor de Iniciativa (Iniciativa +3 → até −13); chegando lá, age ou abre mão da ação na rodada. <b>Vários atrasando:</b> quem tem a maior Iniciativa (maior Destreza no empate) leva a vantagem; na mesma contagem, o maior valor age primeiro; se querem agir um depois do outro, o de maior Iniciativa tem o direito de agir depois.</p>`],
['🗺️ Variante: Mapa de Batalha (p. 236)',`<p>Superfície quadriculada com peças: cada quadrado de 2,5 cm representa 1,5 m (deslocamento 9 m = 6 quadrados; dá para falar tudo em “quadrados”). Deixa o combate mais tático — flanquear, terreno difícil e distâncias exatas passam a contar. Neste site, a <b>🗺️ VTT</b> cumpre esse papel (grade, régua, medidas, tokens e iniciativa).</p>`],
['🗡️ Artefato: Espada-Deus (p. 346)',`<p>Espada longa <b>atroz, precisa, pungente, ameaçadora, magnífica e veloz</b>, dano básico 2d12, criada por Rhond. <b>Ignora redução de dano</b>, seus críticos <b>afetam até criaturas imunes a crítico</b> e ela é <b>indestrutível</b>. Só pode ser usada por quem tem <b>15 níveis em classes com Luta como perícia inicial</b> — os demais erram todos os ataques e nem conseguem retirá-la de onde repousa. Vibra quando há chance de combate.</p>
<p><b>Automação na ficha:</b> ao entrar no inventário (pelo Compêndio, Mercado ou pelo botão abaixo) ela vira arma equipável com <b>dano 2d12, ameaça 16</b> (19 dobrada = 17, +1 da precisa), <b>+6 em ataque e dano</b> (pungente/atroz +2, magnífica +4). A aba de ataques mostra “ignora RD” e “crítico afeta imunes”, o dano rolado avisa isso, e <b>quem não cumpre o requisito erra automaticamente</b> (ficha e mini-ficha do VTT). A lista de classes está em <code>ED_CLASSES</code> (<code>js/fichas/base.js</code>). Veloz (Ataque Extra só com esta arma) fica como descrição.</p>`]);

/* ---------------------------------------------------------------- utilidades */
const mxPer=()=>PER.map(p=>`<option value="${p[0]}">${esc(p[1])}</option>`).join('');
const meSel=(v,o)=>o.map(([k,t])=>`<option value="${k}"${String(k)==String(v)?' selected':''}>${t}</option>`).join('');
const mxOut=(i,h)=>{const o=$(i);if(o)o.innerHTML=h};
const mxD20=()=>d_(20);
const mxNd=v=>{const m=String(v).match(/^(\d+)\/(\d+)$/);return m?m[1]/m[2]:+v||0};
const mxPercKey=()=>{const p=PER.find(x=>x[0]=='perc')||PER.find(x=>/percep/i.test(x[1]));return p?p[0]:'perc'};
const mxFichaBonus=(f,k)=>{try{return derive(f).sk[k].tot}catch(e){return 0}};

/* ---------------------------------------------------------------- teste estendido (penalidade, interrupção, perícias usadas) */
msExtHTML=function(){const x=MS.ext;x.used=x.used||[];x.pen=x.pen||'none';x.dlog=x.dlog||[];
 const cd=x.cd+(x.cum?2*x.t:0),fim=x.s>=x.n?'✅ Sucesso!':x.f>=3?'❌ Falha total':'',pen=x.pen=='cum2'?-2*x.f:0;
 return `<div class="row"><label class="fld">Complexidade<select data-msx="n">${[[3,'Baixa (3)'],[5,'Média (5)'],[7,'Alta (7)']].map(([v,t])=>`<option value="${v}"${v==x.n?' selected':''}>${t}</option>`).join('')}</select></label><label class="fld">CD base<input type="number" data-msx="cd" value="${x.cd}" style="width:70px"></label><label><input type="checkbox" data-msx="cum"${x.cum?' checked':''}> CD +2 por teste</label>
 <label class="fld">Penalidade por falha<select data-mxi="ex:pen">${meSel(x.pen,[['none','nenhuma'],['cum2','−2 cumulativo nos testes'],['dano','3d6 de dano por falha']])}</select></label></div>
 <div class="row" style="margin-top:8px"><b>Sucessos ${'●'.repeat(x.s)}${'○'.repeat(Math.max(0,x.n-x.s))} · Falhas ${'✖'.repeat(x.f)}${'·'.repeat(Math.max(0,3-x.f))}</b><span class="badge">CD atual ${cd}</span>${pen?`<span class="badge">nos próximos testes: ${pen}</span>`:''}${fim?`<b>${fim}</b>`:`<button class="mini" data-ms="xs">+ Sucesso</button><button class="mini" data-ms="xf">+ Falha</button><button class="mini" data-ms="xi" title="O mestre pode contar a interrupção como falha">⏸ Interrupção = falha</button><button class="mini" data-ms="xt" title="Interrupção que vale como falha completa">⏹ Interrupção = falha total</button>`}<button class="mini" data-ms="xz">Zerar</button></div>
 <div class="row" style="margin-top:6px"><label class="fld">Perícia usada / usada para ajudar<select id="ms-xu">${mxPer()}</select></label><button class="mini" data-ms="xu">＋ Registrar</button>${x.used.map((u,i)=>`<span class="badge">${esc(u)} <a href="#" data-ms="xud" data-id="${i}" title="remover">✕</a></span>`).join('')}</div>
 ${x.dlog.length?`<div class="rxo">${x.dlog.map(esc).join('<br>')}</div>`:''}`};
document.addEventListener('click',e=>{const el=e.target.closest('[data-ms]');if(!el)return;const a=el.dataset.ms,x=MS.ext;
 if(!/^x(f|i|t|z|u|ud)$/.test(a))return;x.used=x.used||[];x.dlog=x.dlog||[];
 if(a=='xf'&&x.pen=='dano'){const r=[d_(6),d_(6),d_(6)],t=r[0]+r[1]+r[2],h=`Falha ${x.f}: 💥 3d6 de dano = ${t} (${r.join('+')})`;x.dlog.unshift(h);x.dlog=x.dlog.slice(0,6);msChat('Teste estendido — '+h)}
 else if(a=='xi'){x.f=Math.min(3,x.f+1);x.dlog.unshift('Interrupção contada como falha.')}
 else if(a=='xt'){x.f=3;x.dlog.unshift('Interrupção contada como falha total.')}
 else if(a=='xz'){x.used=[];x.dlog=[]}
 else if(a=='xu'){const k=$('ms-xu').value,n=(PER.find(p=>p[0]==k)||[k,k])[1];if(x.used.includes(n))toast('⚠️ '+n+' já foi usada neste teste (aberto/ajuda: não pode repetir).');else x.used.push(n)}
 else if(a=='xud'){e.preventDefault();x.used.splice(+el.dataset.id,1)}
 msSave();mxOut('ms-ext',msExtHTML())});

/* ---------------------------------------------------------------- 🏊 teste misto */
MS.mm=MS.mm||{cd:15,modo:'misto',sk:'atle',rows:[{n:'Herói 1',b:5},{n:'Herói 2',b:3},{n:'Rival',b:6}],out:''};
const mmRows=()=>MS.mm.rows.map((r,i)=>`<div class="row"><input data-mxi="mm:n:${i}" value="${esc(r.n)}" style="width:130px"><label class="fld">bônus<input type="number" data-mxi="mm:b:${i}" value="${r.b}" style="width:64px"></label><button class="mini" data-mx="mm-del" data-id="${i}">✕</button></div>`).join('');
function mmHTML(){const m=MS.mm;
 return `<div class="gh">🏊 Teste misto: comum + oposto (p. 220)</div>
 <div class="row"><label class="fld">Modo<select data-mxi="mm:modo">${meSel(m.modo,[['misto','Misto — todos contra a CD, o maior dos aprovados vence'],['oposto','Só oposto — maior total vence']])}</select></label><label class="fld">CD<input type="number" data-mxi="mm:cd" value="${m.cd}" style="width:70px"></label><button class="pri" data-mx="mm-rola">🎲 Rolar todos</button><button class="mini" data-mx="mm-add">＋ Participante</button></div>
 <div id="ms-mm-rows">${mmRows()}</div>
 <div class="row"><label class="fld">Importar das fichas<select data-mxi="mm:sk">${PER.map(p=>`<option value="${p[0]}"${p[0]==m.sk?' selected':''}>${esc(p[1])}</option>`).join('')}</select></label><button class="mini" data-mx="mm-imp">⬇ Trazer fichas (bônus da perícia)</button><button class="mini" data-mx="mm-lim">Limpar</button></div>
 <div id="ms-mm-out" class="rxo">${m.out}</div>
 <p class="dica">No modo misto, 20 natural passa e 1 natural falha na parte da CD. Entre os aprovados, vence o maior total; empate → maior bônus; persistindo, os empatados rolam de novo (desempate).</p>`}
function mmRola(){const m=MS.mm,cd=+m.cd||0,misto=m.modo=='misto';if(m.rows.length<2)return toast('Coloque ao menos 2 participantes.');
 const L=m.rows.map(r=>{const d=mxD20(),b=+r.b||0;return {n:r.n||'?',b,d,t:d+b}});
 L.forEach(x=>{x.ok=!misto||x.d==20||(x.d!=1&&x.t>=cd)});
 const ok=L.filter(x=>x.ok).sort((p,q)=>q.t-p.t||q.b-p.b);let tb='';
 if(ok.length>1&&ok[0].t==ok[1].t&&ok[0].b==ok[1].b){let top=ok.filter(x=>x.t==ok[0].t&&x.b==ok[0].b),g=0;
  while(top.length>1&&g++<30){top.forEach(x=>x.tb=mxD20());const mx=Math.max(...top.map(x=>x.tb));tb+=`desempate: ${top.map(x=>x.n+' '+x.tb).join(', ')}. `;top=top.filter(x=>x.tb==mx)}
  if(top.length==1){const i=ok.indexOf(top[0]);ok.splice(i,1);ok.unshift(top[0])}}
 const w=ok[0];
 const linha=x=>`<tr><td>${esc(x.n)}</td><td>${x.d}${sgnx(x.b)}=<b>${x.t}</b></td><td>${!misto?(x==w?'🥇 vence':'—'):x.ok?(x==w?'🥇 passou e vence':'✅ passou'):'❌ falhou'+(x.d==1?' (1 natural)':'')}</td></tr>`;
 const todos=[...L].sort((p,q)=>q.t-p.t||q.b-p.b);
 const h=`<table class="rxtb"><tr><th>Participante</th><th>d20+bônus</th><th>Resultado</th></tr>${todos.map(linha).join('')}</table><p><b>${w?'🥇 '+esc(w.n)+(misto?' chega primeiro (dentre os que passaram a CD '+cd+')':' vence o teste oposto'):'Ninguém passou na CD '+cd+'.'}</b> ${tb}</p>`;
 m.out=h;mxOut('ms-mm-out',h);msChat('Teste misto'+(misto?' (CD '+cd+')':' (oposto)')+': '+(w?w.n+' vence':'ninguém passou')+' — '+todos.map(x=>x.n+' '+x.t).join(', '))}
const sgnx=n=>n>=0?'+'+n:'−'+Math.abs(n);

/* ---------------------------------------------------------------- 👁️ surpresa (Percepção × Furtividade) */
MS.sp=MS.sp||{modo:'oposto',cd:15,furt:5,inim:'nao',rows:[],out:''};
const spRows=()=>MS.sp.rows.length?MS.sp.rows.map((r,i)=>`<div class="row"><input data-mxi="sp:n:${i}" value="${esc(r.n)}" style="width:130px"><label class="fld">Percepção<input type="number" data-mxi="sp:b:${i}" value="${r.b}" style="width:64px"></label><label><input type="checkbox" data-mxi="sp:eso:${i}"${r.eso?' checked':''}> nunca surpreendido (Esquiva Sobrenatural)</label><button class="mini" data-mx="sp-del" data-id="${i}">✕</button></div>`).join(''):'<p class="dica">Adicione personagens ou traga as fichas.</p>';
function spHTML(){const m=MS.sp;
 return `<div class="gh">👁️ Surpresa: Percepção × Furtividade (p. 231)</div>
 <div class="row"><label class="fld">Como os inimigos agem<select data-mxi="sp:modo">${meSel(m.modo,[['oposto','Cautelosos: Percepção oposta à Furtividade deles'],['cd','Descuidados: Percepção contra uma CD']])}</select></label><label class="fld">Furtividade dos inimigos<input type="number" data-mxi="sp:furt" value="${m.furt}" style="width:70px"></label><label class="fld">CD<input type="number" data-mxi="sp:cd" value="${m.cd}" style="width:64px"></label><label class="fld">Inimigos percebem o grupo?<select data-mxi="sp:inim">${meSel(m.inim,[['nao','Não'],['sim','Sim']])}</select></label></div>
 <div id="ms-sp-rows">${spRows()}</div>
 <div class="row"><button class="pri" data-mx="sp-rola">🎲 Rolar percepção</button><button class="mini" data-mx="sp-add">＋ Personagem</button><button class="mini" data-mx="sp-imp">⬇ Trazer fichas</button><button class="mini" data-mx="sp-lim">Limpar</button></div>
 <div id="ms-sp-out" class="rxo">${m.out}</div>`}
function spRola(){const m=MS.sp;if(!m.rows.length)return toast('Adicione personagens ou traga as fichas.');
 const fb=+m.furt||0;let fd=mxD20(),ft=fd+fb;const cd=+m.cd||0,op=m.modo=='oposto';
 const L=m.rows.map(r=>{let d=mxD20();const b=+r.b||0;let t=d+b,ok;
  if(op){let g=0;while(t==ft&&b==fb&&g++<10){d=mxD20();t=d+b;fd=mxD20();ft=fd+fb}ok=t>ft||(t==ft&&b>fb)}else ok=d==20||(d!=1&&t>=cd);
  return {n:r.n||'?',b,d,t,ok,eso:!!r.eso}});
 const alg=L.some(x=>x.ok),inimCi=m.inim=='sim';
 const st=x=>x.ok?'✅ percebeu os inimigos':x.eso?'🛡️ não percebeu, mas nunca fica surpreendido: rola Iniciativa e age normalmente':'😵 <b>surpreendido</b> (desprevenido, não age na 1ª rodada)';
 let inim;if(inimCi)inim='Os inimigos percebem o grupo: não ficam surpreendidos.';else if(alg)inim='👹 Os <b>inimigos estão surpreendidos</b> (percebidos, mas sem perceber o grupo): desprevenidos e não agem na 1ª rodada.';else inim='Nenhum dos lados percebe o outro: <b>não há combate</b> (ainda).';
 const h=`${op?`<p>Furtividade dos inimigos: 1d20(${fd})${sgnx(fb)} = <b>${ft}</b></p>`:`<p>Percepção contra CD <b>${cd}</b></p>`}<table class="rxtb"><tr><th>Personagem</th><th>Percepção</th><th>Situação</th></tr>${L.map(x=>`<tr><td>${esc(x.n)}</td><td>${x.d}${sgnx(x.b)}=<b>${x.t}</b></td><td>${st(x)}</td></tr>`).join('')}</table><p>${inim}</p>`;
 m.out=h;mxOut('ms-sp-out',h);msChat('Surpresa: '+L.map(x=>x.n+' '+(x.ok?'percebe':x.eso?'(imune a surpresa)':'surpreendido')).join(', ')+' · '+inim.replace(/<[^>]+>/g,''))}

/* ---------------------------------------------------------------- ⏳ atrasar */
const atHTML=()=>`<div class="gh">⏳ Atrasar (p. 235)</div><div class="row"><label class="fld">Seu valor de Iniciativa<input type="number" data-mxi="at:ini" id="ms-ati" value="${MS.at!=null?MS.at:0}" style="width:70px"></label><span id="ms-at-out" class="badge">${atTxt(MS.at||0)}</span></div><p class="dica">Atrasar é ação livre e reduz sua Iniciativa pelo resto do combate. Vários atrasando: maior Iniciativa (depois maior Destreza) leva a vantagem; na mesma contagem age primeiro o maior valor; quem quer agir logo depois do outro precisa ter Iniciativa menor.</p>`;
const atTxt=i=>`Pode esperar até a contagem ${-10-i}; nesse ponto age ou perde o turno.`;

/* ---------------------------------------------------------------- 🧱 objetos (Tabela 5-4) */
const OB_G=[['Pergaminho','Minúsculo',15,0,1],['Corda','Minúsculo',15,0,2],['Corrente','Minúsculo',15,10,2],['Cadeira','Pequeno',12,5,5],['Barril','Médio',10,5,10],['Porta de madeira','Grande',8,5,20],['Porta de pedra','Grande',8,8,100],['Porta de ferro','Grande',8,10,100],['Carroça','Grande',8,5,50],['Casebre','Enorme',5,5,100],['Celeiro','Colossal',0,5,200]];
const OB_A=[['Arma leve de madeira (machadinha)',5,2],['Arma de uma mão de madeira (clava)',5,5],['Arma de duas mãos de madeira (bordão)',5,10],['Arma leve de metal (adaga)',10,2],['Arma de uma mão de metal (espada longa)',10,5],['Arma de duas mãos de metal (montante)',10,10],['Escudo leve',5,10],['Escudo pesado',10,20],['Armadura leve',5,20],['Armadura pesada',10,40]];
const OB_DEF={'Minúsculo':15,'Pequeno':12,'Médio':10,'Grande':8,'Enorme':5,'Colossal':0};
const OB_ALL=[...OB_G.map(x=>({n:x[0],tam:x[1],def:x[2],rd:x[3],pv:x[4],esc:false})),...OB_A.map(x=>({n:x[0],tam:'',def:null,rd:x[1],pv:x[2],esc:true}))];
const OB_V={r:['Reduzido (PV ÷ 2)',v=>Math.max(1,Math.floor(v/2))],c:['Comum',v=>v],a:['Aumentado (PV × 2)',v=>v*2],g:['Gigante (PV × 5)',v=>v*5]};
const OB_M={0:['Mundano',0,0],10:['Mágico menor (+10 PV e RD; resiste +5)',10,5],20:['Mágico médio (+20 PV e RD; resiste +10)',20,10],40:['Mágico maior (+40 PV e RD; resiste +20)',40,20]};
MS.ob=MS.ob||{i:0,v:'c',m:0,tam:'',mov:false,seg:false,pv:null,dano:'',log:''};
function obCalc(){const o=MS.ob,b=OB_ALL[o.i]||OB_ALL[0],v=b.esc?OB_V[o.v][1]:OB_V.c[1],mg=OB_M[o.m],pv=v(b.pv)+mg[1],rd=b.rd+mg[1],tam=b.esc?o.tam:b.tam,def=tam?OB_DEF[tam]+(o.mov?5:0):null;return {b,pv,rd,tam,def,res:mg[2]}}
function obHTML(){const o=MS.ob,c=obCalc();if(o.pv==null)o.pv=c.pv;
 const opt=OB_ALL.map((x,i)=>`<option value="${i}"${i==o.i?' selected':''}>${esc(x.n)}</option>`).join('');
 const resTxt=o.m?`Item mágico: testa com +${c.res} próprio ou com o bônus do portador, o que for maior (solto, só o próprio).`:`Item mundano: <b>solto falha automaticamente</b> em testes de resistência; <b>carregado</b> usa o bônus de quem o porta.`;
 return `<div class="gh">🧱 Objetos: Defesa, RD e PV (Tabela 5-4, p. 239)</div>
 <div class="row"><label class="fld">Objeto<select data-mxi="ob:i">${opt}</select></label><label class="fld">Versão<select data-mxi="ob:v"${c.b.esc?'':' disabled'}>${Object.entries(OB_V).map(([k,x])=>`<option value="${k}"${k==o.v?' selected':''}>${x[0]}</option>`).join('')}</select></label><label class="fld">Categoria<select data-mxi="ob:m">${Object.entries(OB_M).map(([k,x])=>`<option value="${k}"${k==o.m?' selected':''}>${x[0]}</option>`).join('')}</select></label>
 <label class="fld">Tamanho (para a Defesa)<select data-mxi="ob:tam"${c.b.esc?'':' disabled'}><option value="">— segurado: use a manobra quebrar</option>${Object.keys(OB_DEF).map(t=>`<option${t==o.tam?' selected':''}>${t}</option>`).join('')}</select></label><label><input type="checkbox" data-mxi="ob:mov"${o.mov?' checked':''}> em movimento (+5 Def)</label></div>
 <div class="rxo"><b>${esc(c.b.n)}</b>${c.b.esc?' · '+OB_V[o.v][0]:''} · ${c.tam?'tamanho '+c.tam+' · ':''}Defesa <b>${c.def==null?'—':c.def}</b> · RD <b>${c.rd}</b> · PV <b>${c.pv}</b><br><small>${c.def==null?'Em mãos de criatura, a Defesa não se aplica: use a manobra <i>quebrar</i>. ':'Solto: ataque contra a Defesa; segurado: manobra <i>quebrar</i>. '}${resTxt} Itens carregados não sofrem dano de habilidades; soltos sim (só de habilidades que afetem objetos ou área).</small></div>
 <div class="row"><label class="fld">Dano bruto<input type="number" data-mxi="ob:dano" value="${esc(o.dano)}" style="width:80px"></label><button class="pri" data-mx="ob-dano">💥 Aplicar dano (−RD)</button><button class="mini" data-mx="ob-rest">↺ Restaurar PV</button><b>PV atuais: ${o.pv}/${c.pv}${o.pv<=0?' — 💀 destruído':''}</b></div><div id="ms-ob-log" class="dica">${o.log}</div>`}

/* ---------------------------------------------------------------- 💼 recompensa de missão (Tesouro em Outras Situações) */
MS.rc=MS.rc||{nd:'1',q:1,modo:'cada',mod:'padrao',out:''};
function rcHTML(){const m=MS.rc,nds=['1/4','1/2',...Array.from({length:20},(_,i)=>String(i+1))];
 return `<div class="gh">💼 Recompensa de missão (Tesouro em Outras Situações, p. 332)</div>
 <div class="row"><label class="fld">ND das criaturas<select data-mxi="rc:nd">${nds.map(n=>`<option${n==m.nd?' selected':''}>${n}</option>`).join('')}</select></label><label class="fld">Quantas<input type="number" min="1" data-mxi="rc:q" value="${m.q}" style="width:64px"></label><label class="fld">Rolar<select data-mxi="rc:modo">${meSel(m.modo,[['cada','uma vez para cada criatura'],['nd','uma vez no ND do combate']])}</select></label><label class="fld">Como se tivessem tesouro<select data-mxi="rc:mod">${meSel(m.mod,[['padrao','padrão'],['metade','metade'],['dobro','dobro']])}</select></label><button class="pri" data-mx="rc-rola">💼 Rolar recompensa equivalente</button></div>
 <div id="ms-rc-out" class="rxo">${m.out}</div>
 <p class="dica">Para criaturas de tesouro “nenhum” (aparições, mortos-vivos sem posses…) ou aventuras sem combate: o contratante paga ao fim o valor que o grupo teria encontrado se elas tivessem tesouro padrão. Use também para resgates e missões.</p>`}
function rcRola(){const m=MS.rc,q=Math.max(1,Math.round(+m.q)||1),vezes=m.modo=='cada'?q:1;
 let h=`<b>Recompensa equivalente: ${m.modo=='cada'?q+'× ND '+m.nd:'combate de ND '+m.nd}</b>`;
 for(let i=0;i<vezes;i++)h+=msTesouro(m.nd,m.mod);
 m.out=h;mxOut('ms-rc-out',h);msLog(h)}

/* ---------------------------------------------------------------- 🗡️ Espada-Deus */
function edHTML(){const fs=msFichas();if(!fs.length)return '';
 return `<div class="gh">🗡️ Espada-Deus (p. 346)</div><div class="row"><select id="ms-edf">${fs.map(f=>`<option value="${f.id}">${esc(f.nome)}</option>`).join('')}</select><button class="mini" data-mx="ed-ver">Conferir requisito</button><button class="mini" data-mx="ed-dar">🗡️ Dar à ficha</button></div><div id="ms-ed-out" class="rxo"></div>`}

/* ---------------------------------------------------------------- injeção na tela e eventos */
const _msHTML=msHTML;
msHTML=function(){let h=_msHTML.apply(this,arguments);const m='<div class="gh">⭐ Experiência (p. 326)</div>',n='<p class="dica">Tabelas 8-1 e 8-2 com as faixas';
 if(h.includes(m))h=h.replace(m,mmHTML()+spHTML()+atHTML()+`<div id="ms-ob">${obHTML()}</div>`+m);
 if(h.includes(n))h=h.replace(n,rcHTML()+n);
 return h.replace(/(<div class="row" style="margin-top:10px"><label><input type="checkbox" data-msc)/,edHTML()+'$1')};

document.addEventListener('click',e=>{const el=e.target.closest('[data-mx]');if(!el)return;const a=el.dataset.mx,id=+el.dataset.id,mm=MS.mm,sp=MS.sp,o=MS.ob;
 if(a=='mm-add'){mm.rows.push({n:'Participante '+(mm.rows.length+1),b:0});mxOut('ms-mm-rows',mmRows())}
 else if(a=='mm-del'){mm.rows.splice(id,1);mxOut('ms-mm-rows',mmRows())}
 else if(a=='mm-lim'){mm.rows=[];mm.out='';mxOut('ms-mm-rows',mmRows());mxOut('ms-mm-out','')}
 else if(a=='mm-imp'){const fs=msFichas();if(!fs.length)return toast('Nenhuma ficha carregada.');mm.rows=fs.map(f=>({n:f.nome||'?',b:mxFichaBonus(f,mm.sk)}));mxOut('ms-mm-rows',mmRows())}
 else if(a=='mm-rola')mmRola();
 else if(a=='sp-add'){sp.rows.push({n:'Personagem '+(sp.rows.length+1),b:0,eso:false});mxOut('ms-sp-rows',spRows())}
 else if(a=='sp-del'){sp.rows.splice(id,1);mxOut('ms-sp-rows',spRows())}
 else if(a=='sp-lim'){sp.rows=[];sp.out='';mxOut('ms-sp-rows',spRows());mxOut('ms-sp-out','')}
 else if(a=='sp-imp'){const fs=msFichas();if(!fs.length)return toast('Nenhuma ficha carregada.');const k=mxPercKey();
  sp.rows=fs.map(f=>({n:f.nome||'?',b:mxFichaBonus(f,k),eso:(f.pod||[]).some(p=>norm(p.nome||p.n||'').includes('esquiva sobrenatural'))}));mxOut('ms-sp-rows',spRows())}
 else if(a=='sp-rola')spRola();
 else if(a=='ob-dano'){const c=obCalc(),d=Math.max(0,Math.round(+o.dano)||0),r=Math.max(0,d-c.rd);o.pv-=r;
  o.log=`💥 ${d} de dano − RD ${c.rd} = <b>${r}</b> → PV ${o.pv}/${c.pv}${o.pv<=0?' — <b>objeto destruído</b>':''}`;mxOut('ms-ob',obHTML())}
 else if(a=='ob-rest'){o.pv=obCalc().pv;o.log='';mxOut('ms-ob',obHTML())}
 else if(a=='rc-rola')rcRola();
 else if(/^ed-/.test(a)){const f=msFichas().find(x=>x.id==$('ms-edf').value);if(!f)return;const n=edNiv(f);
  if(a=='ed-ver')mxOut('ms-ed-out',`${esc(f.nome)}: <b>${n}</b>/15 níveis em classes com Luta como perícia inicial → ${n>=15?'✅ pode usar a Espada-Deus':'❌ erra todos os ataques com ela'}.`);
  else{const it=(typeof ITEMS!='undefined'?ITEMS:[]).find(x=>x.n=='Espada-Deus');if(!it||typeof addInv!='function')return toast('Item não encontrado.');const L=addInv(f,it,1);if(typeof autoEquipar=='function')autoEquipar(f,L);if(typeof save=='function')save();if(typeof renderFichas=='function')renderFichas();toast('🗡️ Espada-Deus entregue a '+f.nome+(n>=15?'.':' (ainda não cumpre o requisito).'))}}});

/* campos: guardam o estado sem redesenhar (não perde o foco) */
function mxInput(e){const el=e.target.closest('[data-mxi]');if(!el)return;const [g,k,i]=el.dataset.mxi.split(':');
 const v=el.type=='checkbox'?el.checked:el.value,n=()=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:0};
 if(g=='mm'){const m=MS.mm;if(k=='n')m.rows[i].n=v;else if(k=='b')m.rows[i].b=n();else if(k=='cd')m.cd=n();else m[k]=v}
 else if(g=='sp'){const m=MS.sp;if(k=='n')m.rows[i].n=v;else if(k=='b')m.rows[i].b=n();else if(k=='eso')m.rows[i].eso=v;else if(k=='furt'||k=='cd')m[k]=n();else m[k]=v}
 else if(g=='at'){MS.at=n();mxOut('ms-at-out',atTxt(MS.at))}
 else if(g=='ob'){const o=MS.ob;if(k=='i'){o.i=+v;o.pv=null;o.tam=''}else if(k=='dano')o.dano=v;else if(k=='mov')o.mov=v;else{o[k]=k=='m'?+v:v;o.pv=null}
  if(k!='dano'){mxOut('ms-ob',obHTML())}}
 else if(g=='rc'){const m=MS.rc;if(k=='q')m.q=n();else m[k]=v}
 else if(g=='ex'){MS.ext[k]=v;msSave();if(e.type=='change')mxOut('ms-ext',msExtHTML())}}
document.addEventListener('input',e=>{if(e.target.matches('input[data-mxi]'))mxInput(e)});
document.addEventListener('change',e=>{if(e.target.matches('[data-mxi]'))mxInput(e)});
