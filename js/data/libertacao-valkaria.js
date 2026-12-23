/* =====================================================================
   A LIBERTAÇÃO DE VALKARIA — pp. 189–191 "Escolhido dos Deuses"
   • Origem modular Criação dos Deuses (a divindade é escolhida pelo botão “Escolher”)
   • Poder geral Escolhido dos Deuses + 23 versões (uma por divindade)
   Textos resumidos; consulte o livro para o texto completo.
   Carregado depois de escolhas-base.js (as escolhas são lidas por fichas/escolhas.js).
   ===================================================================== */
(function(){
if(typeof CATALOGO==='undefined')return;
const C=CATALOGO,LIV='A Libertação de Valkaria',ORI='Criação dos Deuses',PW='Escolhido dos Deuses';
const pg=n=>LIV+' p. '+n;
const au=(...l)=>l.map(([alvo,v])=>({alvo,v:String(v),org:PW}));

/* [divindade, energia (+ positiva, - negativa, * qualquer/escolha), página, texto, efeitos automáticos] */
const D=[
['Aharadak','-',189,'Alterações físicas grotescas, como as de um lefou. Imune a metamorfose e +2 em uma perícia à sua escolha (não cumulativo com Deformidade). Conta como poder da Tormenta.'],
['Allihanna','+',189,'Uma característica de animal. Fala com animais (como Voz Divina; se já faz isso, +2 em Adestramento). Em terreno natural, ação completa e 2 PM: invoca um animal que chega em 1d4 minutos e atua como parceiro iniciante (tipo à sua escolha) até ser dispensado ou até o fim do dia. O mestre define os animais e tipos disponíveis.'],
['Arsenal/Keen','*',189,'Aura de austeridade e perigo: –2 em Diplomacia, +1 em testes de ataque e na margem de ameaça com armas. Os bônus dobram com menos da metade dos PV.',au(['sk:dipl',-2],['atk',1],['crit',1])],
['Azgher','+',189,'Pupilas como chamas. Ação de movimento e 1 PM: aura de luz solar de 9m (sustentada); no início dos seus turnos, causa 1d6 de fogo a criaturas à sua escolha dentro dela. Paladino de Azgher pode usá-la com a Aura Sagrada e sustentar ambas por 1 PM. (Habilidade mágica.)'],
['Glórienn','+',189,'Perfeição quase élfica. +2 em testes de perícias baseadas em Carisma contra não elfos. Uma vez por cena, ao passar em um teste de perícia de Carisma, recebe 2 PM temporários.'],
['Hyninn','*',189,'Familiar raposa (deslocamento 12m, +2 em Furtividade). Uma vez por rodada, 1 PM: troca de lugar com ela (até 30m e à vista). Se a perder, ela volta após 24 horas. (Habilidade mágica.)',au(['sk:furt',2])],
['Kallyadranoch','-',189,'Escamas em parte do corpo. Aprende uma magia de 1º círculo de ácido, eletricidade, fogo, frio, luz ou trevas (atributo-chave Carisma); se aprendê-la de novo, custa –1 PM. (Habilidade mágica.)'],
['Khalmyr','+',189,'Aparência altiva e nobre. Imune a encantamento e confusão; efeitos de perda contínua de vida (como sangramento) causam metade do máximo (arredondado para baixo).'],
['Lena','+',189,'Esfera de luz flutuante, que ilumina como uma tocha ao seu comando. Quando uma criatura em alcance curto sofre dano, pode transferir até 5 pontos para a esfera. Ela armazena até metade dos seus PV e elimina por dia dano igual aos PV que você recupera por descanso. (Habilidade mágica.)'],
['Lin-Wu','+',190,'Cabelos prateados. Não pode mentir nem enganar (Obrigações & Restrições de Lin-Wu). Aura de honradez de 9m: criaturas na área sofrem –5 em Enganação e Furtividade; você e aliados recebem +2 em Vontade.',au(['sk:vont',2])],
['Marah','+',190,'Beleza e graça celestiais: +2 em Adestramento, Atuação e Diplomacia. Aura de calmaria de 9m: criaturas na área sofrem –2 em testes de ataque e rolagens de dano.',au(['sk:ades',2],['sk:atua',2],['sk:dipl',2])],
['Megalokk','-',190,'Aparência feral e uma arma natural (1d6, x2): cauda (impacto), chifres ou mordida (perfuração). Uma vez por rodada, ao usar agredir com outra arma, 1 PM para um ataque corpo a corpo extra com a arma natural.'],
['Nimb','*',190,'Um traço estético muda de tempos em tempos. 1 PM: +2 em um atributo aleatório até o fim da cena (sem PV, PM ou perícias adicionais). Pode usar várias vezes, sem acumular no mesmo atributo. (Habilidade mágica.)'],
['Oceano','*',190,'Guelras e membranas. Respira debaixo d’água e tem natação igual ao deslocamento (se já tem natação, recebe camuflagem total dentro d’água).'],
['Ragnar','-',190,'Traços goblinoides. +1 em rolagens de dano. Uma vez por rodada, ao reduzir um inimigo a 0 PV, recupera 1 PM.',au(['dano',1])],
['Sszzaas','-',190,'No escuro total, olhos de serpente; no resto, você é exageradamente comum. +2 em Furtividade. Sempre que vencer por 10 ou mais um teste de Furtividade oposto a um lacaio, ele esquece que você esteve na cena.',au(['sk:furt',2])],
['Tanna-Toh','+',191,'Mecha branca nos cabelos. Uma vez por cena, ao passar em Conhecimento, Guerra, Misticismo, Nobreza ou Religião, ganha +1d6 para usar em outro teste de perícia relacionado na mesma cena.'],
['Tauron','*',191,'Cascos de minotauro. Em testes de Força ou perícias de Força, 2 PM para +4. Adjacente a um aliado indefeso, o custo cai em –1 PM.'],
['Tenebra','-',191,'Parte do corpo negra como noite sem luar. 2 PM: aura de sombras de 9m (sustentada); você e aliados recebem camuflagem leve, redução de luz 5 e +5 em Furtividade. (Habilidade mágica.)'],
['Thwor','*',191,'A Roda do Akzath marcada nas costas. Uma vez por cena, +2 em um teste de uma perícia que esteja usando pela primeira vez na cena.'],
['Thyatis','+',191,'Cabelos vermelhos como chamas. Aprende e lança Orientação, apenas em você; se aprendê-la de novo, custa –1 PM.'],
['Valkaria','+',191,'Marcas na pele e olhos ou cabelos avermelhados. No início de cada aventura, escolha um objetivo e uma perícia ligada a ele: até o fim da aventura, fica treinado nela (se já for, +2). O mestre aprova ambos.'],
['Wynna','*',191,'Runa mística tatuada. Soma Inteligência, Sabedoria ou Carisma (à sua escolha) no total de PM, limitado pelo nível. (Em ⚙️ Automação: PM máximo = o atributo escolhido.)']
];

const GRUPO='escolhido-deus',nomes=[];
D.forEach(([deus,,pag,d,ef])=>{const n='Escolhido de '+deus;nomes.push(n);
 C.pod.push({n,t:'escolha',s:PW,g:GRUPO,e:'',c:0,d,f:pg(pag),...(ef?{au:ef}:{})})});
const com=sinais=>D.filter(x=>sinais.includes(x[1])).map(x=>'Escolhido de '+x[0]);

/* energia do espírito (só para a origem) */
const RDT='Espírito Divino: redução de trevas 5',RDL='Espírito Divino: redução de luz 5';
C.pod.push(
 {n:RDT,t:'escolha',s:PW,g:'criacao-energia',e:'',c:0,d:'Seu deus canaliza energia positiva: você é um espírito com redução de trevas 5.',f:pg(189)},
 {n:RDL,t:'escolha',s:PW,g:'criacao-energia',e:'',c:0,d:'Seu deus canaliza energia negativa: você é um espírito com redução de luz 5.',f:pg(189)});
/* quem escolheu o deus (só para a origem) */
const JOG='Deus escolhido pelo jogador',SORTE='Escolha dos Deuses (+1 PM)';
C.pod.push(
 {n:JOG,t:'escolha',s:PW,g:'criacao-quem',e:'',c:0,d:'Você escolheu a divindade responsável pela sua criação.',f:pg(190)},
 {n:SORTE,t:'escolha',s:PW,g:'criacao-quem',e:'',c:0,d:'A divindade foi sorteada (ou definida pelo mestre): +1 PM.',f:pg(190),au:[{alvo:'pm',v:'1',org:ORI}]});

C.pod.push(
 {n:PW,t:'geral',s:'',e:'',c:0,d:'Escolha um deus maior: você recebe os traços de aparência e o benefício do escolhido dele. Pré-requisito: origem Criação dos Deuses ou ter prestado um serviço de grande importância que tenha atraído a atenção do deus.',f:pg(189)},
 {n:'Espírito Divino',t:'origem',s:ORI,e:'',c:0,d:'Você se torna um espírito, mas mantém as características do seu tipo original, e recebe redução de dano 5 contra a energia oposta à do seu deus: trevas (energia positiva) ou luz (negativa); se o deus canaliza ambas, você escolhe.',f:pg(189)});

(C.ori=C.ori||[]).push({n:ORI,
 b:'Escolha um deus maior. Você se torna um espírito (mantendo as características do tipo original), recebe redução de trevas 5 ou luz 5 conforme a energia do deus, e o poder Escolhido dos Deuses dessa divindade.',
 i:'Uma lembrança do seu plano natal (funciona como símbolo sagrado do deus escolhido).',
 f:pg(189),
 x:['Obras Divinas','Pode ser combinada com outras heranças divinas (como suraggel), mesmo de outra divindade. Se o deus for sorteado ou definido pelo mestre, você recebe +1 PM.']});
C.ori.sort((a,b)=>a.n.localeCompare(b.n,'pt'));

/* grupos de escolha: fonte extra, ativa pela origem ou pelo poder (lida por fichas/escolhas.js) */
const temOri=f=>norm(f.origem||'')===norm(ORI)||!!(f.aj&&f.aj.origem2&&norm(f.origem2||'')===norm(ORI));
window.CH_EXTRA=(window.CH_EXTRA||[]).concat([{
 nome:PW,
 quando:f=>temOri(f)||(f.pod||[]).some(p=>p.n===PW&&p.t==='geral'),
 ch:f=>{const g=[{g:GRUPO,n:'Deus (Escolhido dos Deuses)',a:PW,q:[[1,1]],nota:'Escolha o deus maior que o escolheu.',op:nomes}];
  if(temOri(f))g.push(
   {g:'criacao-energia',n:'Energia do espírito',a:ORI,q:[[1,1]],rq:nomes,ro:{[RDT]:com(['+','*']),[RDL]:com(['-','*'])},nota:'Depende da energia canalizada pelo deus.',op:[RDT,RDL]},
   {g:'criacao-quem',n:'Quem escolheu o deus',a:ORI,q:[[1,1]],rq:nomes,nota:'Se a divindade foi sorteada ou definida pelo mestre, você recebe +1 PM.',op:[JOG,SORTE]});
  return g}}]);
})();

/* =====================================================================
   A LIBERTAÇÃO DE VALKARIA — pp. 12–14: Glórienn, Keenn, Ragnar e Tauron
   • entram no campo Divindade, nas devoções de classe e nos poderes concedidos (textos resumidos)
   ===================================================================== */
(function(){
if(typeof CATALOGO==='undefined')return;
const C=CATALOGO,LIV='A Libertação de Valkaria';
const au=(org,...l)=>l.map(([alvo,v])=>({alvo,v,org}));
/* [nome, deus, execução, PM, página, texto, efeitos] */
const NOVOS=[
['Arquearia de Outrora','Glórienn','passive',0,12,'Você recebe proficiência com arco longo. Todos os arcos contam como armas preferidas de Glórienn e, se tiver Golpe Divino, pode usá-lo em ataques à distância com arcos.'],
['Beleza Protetora','Glórienn','',1,12,'Quando faz um teste de resistência, ou de perícia para resistir a uma manobra de combate, você pode gastar 1 PM para somar seu Carisma ao teste.'],
['Esgrima do Povo Ancestral','Glórienn','passive',0,12,'Com espadas curtas, espadas longas e floretes, você pode usar Destreza em vez de Força nos testes de ataque e rolagens de dano. Se tiver Acuidade com Arma, em vez disso recebe +1 em ataque e dano com essas armas.'],
['Vingança Élfica','Glórienn','passive',0,12,'Você recebe +1d6 em rolagens de dano contra goblinoides (goblins, hobgoblins e bugbears) e duyshidakk.'],
['Aura Bélica','Keenn','',2,12,'Aura com 9m de raio até o fim da cena. Quem entra nela ou começa o turno dentro faz um teste de Vontade (CD Car; +5 para quem segue um código de não violência). Se falhar, deve fazer ao menos uma ação hostil, se puder, contra a criatura com quem tiver a pior atitude (em empate, a mais próxima). Se passar, percebe o que houve e fica imune por um dia. (Habilidade mágica.)'],
['Cura Desafiadora','Keenn','',2,13,'Ao lançar uma magia de cura, você pode gastar +2 PM para que isso não viole suas Obrigações & Restrições.'],
['Desprezar Cura','Keenn','passive',0,13,'+2 em testes de ataque e rolagens de dano com armas e redução de dano 2; esses valores aumentam em +1 por patamar acima de iniciante. Você não recupera PV por nenhum efeito, exceto descanso.',au('Desprezar Cura',['atk','2+(@nivel+1)/6'],['dano','2+(@nivel+1)/6'],['rd','2+(@nivel+1)/6'])],
['Sede de Batalha','Keenn','passive',0,13,'Em combate (qualquer situação de violência real), você ganha 1 PM temporário no início de cada um dos seus turnos, até um máximo por cena igual ao seu nível. Lutas controladas não contam.'],
['Arma de Morte','Ragnar','',1,13,'Imbui a arma empunhada com energia sombria até o fim da cena: +2 de dano de trevas. Cada inimigo reduzido a 0 PV ou menos com ela aumenta o bônus em +1 (aumento máximo limitado pela sua Força). (Habilidade mágica.)'],
['Toque da Ruína','Ragnar','action',1,13,'Causa 2d12 de dano de trevas em criatura ou objeto ao toque (Fortitude CD Sab reduz à metade). Se o alvo cair a 0 PV ou menos, vira pó e você recebe PV temporários iguais ao dano causado. Você pode aprender Desintegrar como magia divina; se fizer isso, ela custa –1 PM. (Habilidade mágica.)'],
['Legião Tapistana','Tauron','full',2,14,'Invoca 1d4+1 legionários em espaços desocupados em alcance curto. Ação de movimento os faz andar (6m). Cada um dá +2 cumulativo na Defesa de um aliado adjacente; quando um ataque contra esse aliado erra, um dos legionários que o defendem desaparece. Legionários: For 3, Des 0, Defesa 19, 1 PV; falham em testes de resistência e opostos; somem ao morrer ou no fim da cena e não agem sem ordem. Usos fora de combate a critério do mestre. (Habilidade mágica.)'],
['Músculos Divinos','Tauron','',1,14,'Você recebe +2 em Força por uma rodada.'],
['Proteger os Fracos','Tauron','',2,14,'Um aliado em alcance curto recebe +2 na Defesa e em testes de resistência até o fim da cena, ou até você usar o poder em outro aliado.']
];
NOVOS.forEach(([n,s,e,c,pag,d,ef])=>{if(!C.pod.some(p=>p.t==='concedido'&&p.n===n))C.pod.push({n,t:'concedido',s,e,c,d,f:LIV+' p. '+pag,...(ef?{au:ef}:{})})});

/* poderes que já existiam passam a listar também os novos deuses */
const EXTRA={'Centelha Mágica':['Glórienn'],'Coragem Total':['Keenn','Tauron'],'Fúria Divina':['Keenn','Ragnar','Tauron'],
 'Carícia Sombria':['Ragnar'],'Olhar Amedrontador':['Ragnar'],'Rejeição Divina':['Ragnar'],'Sangue de Ferro':['Tauron']};
Object.entries(EXTRA).forEach(([n,deuses])=>{const p=C.pod.find(p=>p.t==='concedido'&&p.n===n);if(!p)return;
 const s=String(p.s).split(/,\s*/);deuses.forEach(d=>{if(!s.includes(d))s.push(d)});p.s=s.join(', ')});

const DEUSES={
'Glórienn':'Deusa dos elfos. Símbolo: arco e flecha dourados. Energia positiva. Arma preferida: florete. Devotos: apenas elfos. Obrigações & Restrições: não matar elfos, não recusar ajuda a elfos nem missões para resgatar ou proteger relíquias élficas.',
'Keenn':'Deus da Guerra. Símbolo: escudo cruzado por espada longa, martelo de guerra e machado de batalha. Energia negativa. Arma preferida: machado de batalha. Devotos: anões, minotauros, bárbaros, guerreiros, lutadores e nobres. Obrigações & Restrições: não negar uma luta nem impedir que aconteça, nunca fugir de uma batalha (derrotado, aceita morte ou captura) e não lançar magias de cura.',
'Ragnar':'Deus da Morte dos goblinoides. Símbolo: círculo branco eclipsado por um círculo negro. Energia negativa. Arma preferida: maça. Devotos: bugbears, goblins, hobgoblins, ogros, orcs, bárbaros, caçadores, guerreiros e ladinos. Obrigações & Restrições: não agir contra a morte, principalmente de elfos, humanos e anões, e nunca causar dano não letal. Devotos especialmente malignos devem sacrificar uma vítima elfa, humana ou anã por mês (não permitido para jogadores).',
'Tauron':'Deus da Força e patrono dos minotauros. Símbolo: cabeça de touro em chamas. Energia: qualquer. Arma preferida: machado de guerra. Devotos: anões, elfos, medusas, minotauros, cavaleiros, guerreiros, lutadores e paladinos. Obrigações & Restrições: coragem e honra (não lutar com vantagem numérica nem contra incapazes), não usar ataques à distância nem habilidades ofensivas com alcance maior que toque, manter a palavra e não recusar pedido de ajuda de criatura mais fraca (ND até metade do seu). Em regiões distantes de Arton: adotar e proteger um mais fraco, sem aceitar ajuda dele.'};

const L=window.DEUSES_LISTA;
if(L){Object.keys(DEUSES).forEach(d=>{if(!L.maiores.includes(d))L.maiores.push(d)});L.maiores.sort((a,b)=>a.localeCompare(b,'pt'))}

/* devoções de classe (Clérigo, Druida, Ermitão, Frade…) */
(C.cls||[]).forEach(cl=>(cl.ch||[]).filter(g=>/-devocao$/.test(g.g)).forEach(g=>{
 Object.entries(DEUSES).forEach(([deus,txt])=>{const n=`Devoção (${cl.n}): ${deus}`;if(g.op.includes(n))return;
  const poderes=C.pod.filter(p=>p.t==='concedido'&&String(p.s).split(/,\s*/).includes(deus)).map(p=>p.n);
  C.pod.push({n,t:'escolha',s:cl.n,g:g.g,e:'',c:0,d:`${txt} Poderes concedidos: ${poderes.join(', ')}.`,f:LIV+' pp. 12–14'});g.op.push(n)})}));
})();
