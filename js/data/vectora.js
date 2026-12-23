/* =====================================================================
   UMA VISITA A VECTORA (Jambô, Tormenta20) — dados do suplemento.
   · BOOKS.V + ITEMS (livro "V"): itens, serviços e melhorias à venda no Mercado Voador (preços e números do livro).
   · CATALOGO.par: parceiros (coruja conselheira, glop de guarda, mecanosservos, guia urbano).
   · VECTORA: setores, lojas, Conselho/Milícia, incursões, encontros aleatórios e NPCs (usado pela aba ☁️ Vectora).
   Os textos são resumos em português com os números do livro (preços, CDs, bônus, dados); a página de origem
   vai em cada entrada (carregue o PDF do livro no Mercado para abrir a página original).
   Carregado depois de dragao-brasil.js e antes de mercado.js.
   ===================================================================== */
(function(){
const LIV='Uma Visita a Vectora';
BOOKS.V={nome:LIV,off:0};

/* ---------------------------------------------------------------- itens e serviços */
const novos=[];
function it(n,p,c,t,loja,sp,txt,extra){
 if(ITEMS.some(x=>x.n===n))return;
 const s={};if(sp!=null)s['Espaços']=String(sp);if(extra)Object.assign(s,extra);s['Loja']=loja;
 const o={n,p,c,b:'V',t,s,txt:txt,d:t};ITEMS.push(o);novos.push(o)}
const SV='Serviços',EQ='Equipamento de aventura',CT='Alquímicos — catalisadores',AM='Acessórios mágicos',PM='Poções mágicas',ML='Melhorias (itens superiores)';
const sv=(n,p,t,loja,txt)=>it(n,p,SV,t,loja,'—',txt);

/* chegada e permanência */
sv('Transporte a Vectora — balão goblin',10,7,'Balões goblins (superfície)','Preço por pessoa. Balões e dirigíveis goblins descem à superfície quando Vectora chega a uma cidade. É o acesso mais barato, mas lento e arriscado: a fila toma uma rodada de exploração em Vectora e, a cada viagem, um jogador rola 1d6. Com 1 ou 2 há acidente: todos no veículo sofrem 8d6 de dano de impacto e voltam para o fim da fila.');
sv('Transporte a Vectora — carona alada',100,7,'Ginetes e tapetes voadores','Preço por pessoa. Ginetes de grifos, magos com tapetes voadores e afins levam visitantes até a cidade. É mais rápido e seguro, porém assustador: teste de Vontade (CD 25); se falhar, o personagem fica abalado por um dia.');
sv('Transporte a Vectora — teletransporte',300,7,'Magos teletransportadores','Preço por pessoa. Método mais luxuoso: instantâneo e completamente seguro. Quem não é treinado em Misticismo faz um teste de Fortitude (CD 20); se falhar, fica fatigado por um dia. O visitante chega direto ao Parque de Entrada.');
sv('Taxa de permanência (por dia)',10,9,'Milícia de Vectora','Cobrada por dia de cada não residente, que precisa comprar papéis de viagem em postos da Milícia ou estalagens certificadas (a Milícia confere os papéis toda noite). Para escapar da fiscalização: Enganação ou Furtividade (CD 25). Quem é pego sem papéis paga a taxa na hora mais uma multa de T$ 300; sem dinheiro, perde os bens e é mandado de balão goblin à superfície.');

/* Parque de Entrada */
it('Mapa da Cidade',30,EQ,11,'Guilda dos Guias Urbanos (Parque de Entrada)','—','Fornece +2 em testes de Investigação e Sobrevivência feitos em Vectora.');
sv('Guia Urbano (por dia)',30,11,'Guilda dos Guias Urbanos (Parque de Entrada)','Contrata um parceiro que faz os testes de Investigação e Sobrevivência em Vectora no lugar do personagem, com valor +15, e aumenta em um passo o dado da rolagem de encontros aleatórios. Veja também o parceiro "Guia Urbano" no Compêndio.');
sv('Passeio de balão sobre o arquipélago',150,11,'Voo de Balão — Glong e Tuk-tuk (Parque de Entrada)','Você descobre todos os pontos de interesse de um setor à sua escolha.');

/* Avaris */
it('Poção batizada (dose de bebida)',null,PM,12,'Aromas Arcanos (Avaris)','0.5','Poção de até 3º círculo misturada a uma dose pequena ou grande de bebida alcoólica. Ao beber, você recebe PM para gastar em aprimoramentos da magia da poção (1d4+1 PM e CD 25 numa dose pequena; 2d4+2 PM e CD 35 numa dose grande), mas faz um teste de Fortitude: se falhar, fica embriagado (–2 em testes de Destreza e Carisma); já embriagado, fica bebum (desprevenido, –5 nesses testes); já bebum, cai inconsciente. As condições duram até o fim do dia. Preço: o da poção normal; a dose de bebida é por conta da casa.');
it('Poção Maluca',null,PM,26,'Caldeirão do Caos (Magus)','0.5','Uma poção à sua escolha (veja a aba Poções da Tabela de Geração de Tesouros). Ao usá-la ela gera o efeito normal mais o efeito de outra poção sorteada na mesma tabela; é impossível saber qual vem primeiro. Preço variável.');
it('Poções Vivas (poções divinas)',null,PM,21,'Cabana Sussurrante (Numen)','0.5','Poções de magia divina de até 3º círculo, com 30% de desconto sobre o preço normal, mas que duram apenas uma aventura (ou um mês).');
it('Pijama Hynne',300,'Vestuário',12,'Indumentárias Tpish (Avaris)','—','Calça e camisa fofas que tornam o sono mais revigorante. Dormir com um pijama hynne e nenhum outro item vestido fornece +1 PM temporário por patamar do personagem no dia seguinte.');
it('Melhoria para vestuários: Bolsos Internos',null,ML,12,'Indumentárias Tpish (Avaris)',null,'O item aumenta sua capacidade de carga em 2 espaços (ele continua ocupando seu espaço). Preço segundo a tabela de melhorias.',{'Aplica-se a':'Vestuário'});
it('Melhoria: Tarimbado',null,ML,13,'A Mochila do Mundo (Avaris)',null,'O item já foi usado, "amaciado" e aprovado: fornece +1 em uma perícia (definida na compra). O bônus só vale se o item estiver empunhado ou vestido e é cumulativo com bônus do próprio item (ex.: capa pesada aprimorada e tarimbada com +3 em Fortitude). Preço segundo a tabela de melhorias.',{'Aplica-se a':'Equipamentos de aventura, ferramentas e vestuários'});

/* Praça Central */
sv('Hospedagem Divina',2000,14,'Hotel Reinos dos Deuses (Praça Central)','A noite divina conta como descanso luxuoso e ainda motiva para grandes façanhas: você recebe +10% de XP por uma aventura ou por um mês (se a campanha não usa XP, um benefício do próximo nível por uma aventura ou por um mês).');

/* Bara */
sv('Festival de Música',200,15,'O Alaúde Alado (Bara)','Até o fim da aventura (ou por um mês) você recebe um poder de Música para o qual cumpra os pré-requisitos, ou +2 na CD para resistir a todos os seus poderes de Música, à sua escolha.');
it('Escultura (de Zentura)',6000,'Itens mágicos',15,'Ateliê de Zentura (Bara)',20,'Obra de arte que eleva a alma: +2 PM (apenas um dia após adquiri-la). Não precisa ser carregada, mas deve ficar em um lugar que você considere seu lar (um acampamento ou uma estalagem em que se hospeda com frequência já serve).');
it('Escultura Pessoal (de Zentura)',20000,'Itens mágicos',15,'Ateliê de Zentura (Bara)',20,'Feita sob encomenda: uma estátua de você mesmo. Como a escultura comum, mas fornece +5 PM. Além disso, fica conectada à sua alma e permite redirecionar para ela um efeito nocivo que tenha acabado de afetá-lo — o que destrói a estátua. Zentura não faz mais de uma escultura pessoal para a mesma pessoa.');
sv('Consulta na Biblioteca das Respostas',250,16,'Biblioteca das Respostas (Bara)','Teste de Investigação com +5 para receber uma informação sobre um assunto qualquer à sua escolha. A CD depende da complexidade do assunto (perícia Conhecimento, Tormenta20 p. 117) e a informação é escolhida pelo mestre.');
sv('Festa na Dança de Marah',600,16,'Dança de Marah (Bara)','Torna você extremamente amável. Até o fim da aventura (ou por um mês), pode gastar uma ação padrão para melhorar em um passo a categoria de atitude de um NPC com quem esteja interagindo.');
sv('Noite no Teatro',300,17,'Teatro das Máscaras (Bara)','Role 1d4: você recebe esse número de d4 de auxílio. Até o fim da aventura, ao fazer um teste de perícia baseada em Carisma, pode gastar 1d4 e somar o resultado ao teste (cumulativo com bônus de outros itens).');
it('Figurino Teatral',3600,AM,17,'Teatro das Máscaras (Bara)',null,'Roupa encantada que muda de aparência conforme o que você tenta. Se você é treinado em Atuação e Enganação, uma vez por cena ela fornece +5 em um teste de perícia qualquer.',{Categoria:'Menor'});
it('Máscara do drama e da comédia',null,AM,16,'Recompensa de "Mais Bela que a Honra" (Bara)',null,'Presente de Vasil Syrandil a quem responde "todos" quando ele pergunta que papel o atraiu na peça. Fornece +5 em Enganação, +2 na CD dos seus efeitos mentais e permite usar o poder Impostor (se já o possui, pode usá-lo duas vezes por cena). Sem preço de loja.',{Categoria:'Médio'});

/* Castelo Vectorius */
sv('Guichê de audiência com Vectorius',5000,18,'Castelo Vectorius','Tocar a bola de cristal custa T$ 5.000 e abre uma sequência de três testes de perícia (CD 40; CD 50 com perícia diferente; e um teste oposto ao arquimago, valor +46). Vencer os três dá um conselho de Vectorius — a critério do mestre, um benefício mecânico, como virar treinado em uma perícia ou escolher um poder sem cumprir pré-requisitos. Detalhes na aba Vectora.');

/* Mucro */
it('Melhoria para armaduras e escudos: Reforjado',null,ML,20,'Escudo & Honra (Mucro)',null,'O item resistiu a todo tipo de golpe: uma vez por cena, você pode forçar um inimigo a rolar de novo um teste de ataque recém-feito contra você. Pré-requisito: uma melhoria qualquer.',{'Aplica-se a':'Armaduras e escudos'});
it('Melhoria para armas: Bênção da Guerra',null,ML,20,'Forja de Keenn (Mucro)',null,'A arma fornece +2 em testes de ataque e rolagens de dano, mas impõe –2 em Vontade. Pré-requisito: cruel.',{'Aplica-se a':'Armas'});
it('Melhoria para armas: Eletrificada',null,ML,20,'A Lâmina Celeste (Mucro)',null,'A arma causa +1d6 de dano de eletricidade, mas torna você vulnerável a eletricidade. Pré-requisitos: certeira e precisa.',{'Aplica-se a':'Armas'});

/* Numen */
sv('Rito da Troca Vital (menor)',600,21,'Cabana Sussurrante (Numen)','Você perde 2d4 PV e ganha 1d4+2 PM permanentemente.');
sv('Rito da Troca Vital (maior)',1500,21,'Cabana Sussurrante (Numen)','Você perde 2d8 PV e ganha 2d4+4 PM permanentemente.');
sv('Criatura — parceiro iniciante',600,22,'Empório das Garras (Numen)','Animal ou monstro de nível iniciante como parceiro (regras de parceiros, Tormenta20 p. 260, incluindo o limite de parceiros). Qualquer personagem pode comprar. Exemplos: coruja conselheira, glop de guarda, deinonico.');
sv('Criatura — parceiro veterano',3000,22,'Empório das Garras (Numen)','Como a criatura iniciante, mas de nível veterano; só personagens treinados em Adestramento podem comprar (exige cuidados avançados).');
sv('Criatura — parceiro mestre',15000,22,'Empório das Garras (Numen)','Como a criatura iniciante, mas de nível mestre; só personagens treinados em Adestramento podem comprar.');
sv('Treinar Criatura',3000,22,'Empório das Garras (Numen)','Tibbo treina um parceiro animal ou monstro que você já possua e ensina um truque novo: a criatura passa a fornecer também o bônus de um tipo de parceiro iniciante à escolha (ajudante, combatente, fortão, guardião ou perseguidor), além dos bônus normais. Uma mesma criatura só pode ser treinada uma vez por Tibbo.');
sv('Tratamento Monstruoso',1500,22,'Grêmio dos Médicos Monstros (Numen)','Tratamento temporário (injeção de sangue de monstro, implante de escamas etc.) que dura uma aventura (ou um mês). Escolha um benefício: +2 em Força, Destreza ou Constituição; deslocamento de escalada ou natação igual ao deslocamento base; arma natural de cauda com espinhos (1d6, crítico x2, impacto e perfuração; 1 PM para um ataque extra ao agredir); redução de dano 2; ou redução de dano 10 contra um tipo de dano específico. Implantes permanentes: veja Heróis de Arton, p. 150.');
it('Armadilha comum',150,EQ,23,'A Guilhotina (Numen)',1,'Permite usar um poder de Armadilha do caçador, escolhido na compra (Tormenta20, p. 50).');
it('Armadilha rara',300,EQ,23,'A Guilhotina (Numen)',1,'Permite usar uma das armadilhas do armadilheiro, escolhida na compra (Heróis de Arton, p. 117). Baradrimm só revela este item após um teste de Diplomacia oposto à sua Vontade (+12); humanos sofrem –5.');
it('Peça letal',90,EQ,23,'A Guilhotina (Numen)',0.5,'Usada na preparação de uma armadilha, aumenta a CD dela em +2 e o dano em +1 por dado. Baradrimm só a revela após um teste de Diplomacia oposto à sua Vontade (+12); humanos sofrem –5.');

/* Magus */
sv('Leitura na Ampulheta',300,25,'A Ampulheta do Impossível (Magus)','Procure um livro sobre Conhecimento, Guerra, Misticismo, Nobreza ou Religião e role 1d4. 1: o tempo passa rápido, você não termina o livro e perde sua próxima ação de exploração. 2: tempo normal, você lê um pouco e nada ganha. 3 ou 4: o tempo passa devagar; você termina o livro e recebe +1 permanente na perícia escolhida (não cumulativo).');
it('Instante Engarrafado',1200,EQ,25,'A Ampulheta do Impossível (Magus)',null,'Frasco de névoa espiralante que pulsa: tempo engarrafado. Usá-lo é uma ação padrão e dá uma ação padrão adicional na rodada em que o usa e na seguinte.');
it('Relógio da Memória',900,EQ,25,'A Ampulheta do Impossível (Magus)',null,'Grava o que você fez. Se fizer uma ação igual a outra já feita na cena que exija rolagens (mesmo ataque, mesma magia…), pode gastar o relógio para repetir uma rolagem da ação anterior (teste de ataque, dano da magia…).');
it('Bússola do Desejo',600,EQ,26,'O Olho que Tudo Vê (Magus)',null,'Escolha uma pessoa ou objeto que você já tenha visto pessoalmente: a bússola aponta o caminho até o alvo por uma aventura (ou um mês), quando então se esvai para sempre.');
sv('Clarividência',150,26,'O Olho que Tudo Vê (Magus)','Madame Vessara vê seu futuro. Role 1d10–3. Positivo: escolha uma cena até o fim da aventura (ou mês); você recebe esse número em d6 de auxílio e, ao fazer teste de perícia, pode gastar até 2d6 deles como bônus. Negativo: o mestre define a cena e pode usar os dados como penalidade. Zero: sem futuro visível.');
it('Espelho do Futuro',350,EQ,26,'O Olho que Tudo Vê (Magus)',null,'Espelho de mão: permite rolar de novo um teste recém-realizado que não tenha sido falha crítica; ao fazer isso, o espelho quebra. Só um espelho do futuro pode ser usado por cena.');
it('Orbe da Visão Remota',150,EQ,26,'O Olho que Tudo Vê (Magus)',null,'Esfera de cristal do tamanho de uma maçã. Com uma ação completa você olha para um ponto qualquer em alcance longo, mesmo sem linha de visão, e enxerga por uma rodada como se estivesse ali.');
it('Areia de Halak-Tûr',600,EQ,26,'A Porta Errante (Magus)',0.5,'Frasco com areia dos portais do Deserto da Perdição. Com uma ação padrão você quebra o frasco e despeja a areia sob uma criatura em alcance curto, que se teletransporta para um ponto desocupado à sua escolha em alcance longo; alvos involuntários têm Reflexos (CD Des).');
it('Chave Dimensional',1000,EQ,27,'A Porta Errante (Magus)',0.5,'Girada como ação padrão, cria uma porta de madeira em pleno ar que dura uma rodada; quem a cruza entra em um bolsão dimensional vazio e escuro. O bolsão dura algumas horas (suficiente para uma noite de sono) e devolve todos ao ponto onde a porta foi conjurada. Empurrar alguém à força exige a manobra empurrar, mas o alvo ainda tem teste de Reflexos (CD For) para se segurar.');
it('Mapa Planar',300,CT,27,'A Porta Errante (Magus)',0.5,'Pergaminho com caminhos entre Arton e outros planos. Ao olhá-lo enquanto lança uma magia de convocação, a CD para resistir a ela aumenta em +2 e seus efeitos numéricos variáveis aumentam em +1 por dado.');
sv('Viagem Rápida (Porta Errante)',800,27,'A Porta Errante (Magus)','Harrun Vol prepara uma porta da loja para levar o grupo a qualquer lugar de Arton ou a um reino divino que não esteja protegido por magia.');
it('Cabelo de Fada',600,CT,27,'O Salão Etéreo (Magus)',0.5,'Diminui o custo da magia em –1d4 PM e permite usar aprimoramentos para os quais você não cumpre os pré-requisitos.');
it('Cinzas de Pergaminho Ancestral',600,CT,27,'O Salão Etéreo (Magus)',0.5,'Guarda ecos de magias esquecidas: permite lançar uma segunda magia como ação livre.');
it('Fragmento de Mana Condensada',900,CT,27,'O Salão Etéreo (Magus)',0.5,'Brilha como um pequeno sol e fornece 5 PM para usar em aprimoramentos; esses PM podem ultrapassar seu limite.');
it('Nuvem Engarrafada',300,CT,28,'O Salão Etéreo (Magus)',0.5,'Fornece deslocamento de voo 12m por 1d4 rodadas.');
it('Pó de Estrela Cadente',1200,CT,28,'O Salão Etéreo (Magus)',0.5,'Extremamente raro: +2 na CD da magia e todos os dados dela e todos os efeitos numéricos variáveis aumentam em um passo e em +1 por dado.');

/* Gal'mi */
sv('Cirurgia de Aprimoramento',1000,30,'Coração de Bronze (Gal\'mi)','Golens e outros construtos podem ser aprimorados por Lyasis: +2 em uma perícia à escolha, ao custo de 2 PV permanentes. É possível fazer mais de uma cirurgia, mas só para perícias diferentes.');
sv('Construto — parceiro iniciante',600,30,'Coração de Bronze (Gal\'mi)','Construto programado para ajudar e proteger o dono (regras de parceiros, Tormenta20 p. 260). Qualquer personagem pode comprar. Opções: mecanosservo ajudante ou mecanosservo guardião.');
sv('Construto — parceiro veterano',3000,30,'Coração de Bronze (Gal\'mi)','Como o construto iniciante, mas veterano; só personagens treinados em Ofício (artesanato) podem comprar.');
sv('Construto — parceiro mestre',15000,30,'Coração de Bronze (Gal\'mi)','Como o construto iniciante, mas mestre; só personagens treinados em Ofício (artesanato) podem comprar.');
it('Reagente Instável',120,EQ,31,'Laboratório Três Explosões (Gal\'mi)',0.5,'Ao ativar uma engenhoca você pode usar o reagente: qualquer efeito numérico variável dela aumenta em +1 por dado, ou a CD para resistir a ela em +2. A CD para ativá-la também aumenta em +5.');
sv('Autoforja',null,31,'Oficina Autoforja (Gal\'mi)','Reduz o tempo de fabricação de um item para poucas horas (você ainda faz o teste de perícia e gasta a matéria-prima). Custa 1/10 do preço do item e só pode ser usada uma vez por visita a Vectora; a máquina quebra após o uso e demora a ser consertada.');
sv('Noite no Vapor & Café',200,31,'Vapor & Café (Gal\'mi)','Você passa a noite com outros inventores e acorda com uma ideia genial: pode fabricar uma engenhoca (apenas uma) que, ao ser ativada, além do efeito normal gera o efeito de uma magia de 1º círculo. Em troca, você perde 1 PV e 1 PM permanentemente.');

/* Mercado das Profundezas */
it('Essência de Medo',300,EQ,33,'Empório das Sombras (Mercado das Profundezas)',0.5,'Ação padrão: atira o frasco em um ponto em alcance curto. Criaturas a até 3m ficam apavoradas por 1d4+1 rodadas e então abaladas pela cena (Vontade CD Des reduz para abaladas pela cena).');
it('Maldição Física Engarrafada',360,EQ,33,'Empório das Sombras (Mercado das Profundezas)',0.5,'Ação padrão: abre a garrafa e libera uma maldição sobre uma criatura à sua escolha em alcance curto. A criatura fica debilitada por 1 semana (Vontade CD Car reduz para fraca por 1d4 rodadas).');
it('Maldição Mental Engarrafada',360,EQ,33,'Empório das Sombras (Mercado das Profundezas)',0.5,'Como a maldição física, mas a criatura fica esmorecida por 1 semana (Fortitude CD Car reduz para frustrada por 1d4 rodadas).');
it('Pergaminho Sombrio',null,'Itens mágicos',33,'Empório das Sombras (Mercado das Profundezas)',null,'Pergaminho de qualquer magia de trevas de até 3º círculo, pelo preço normal. Pelo método de fabricação nefasto, quaisquer efeitos numéricos variáveis dele aumentam em +1 por dado.');
it('Venenos Potentes',null,'Alquímicos — venenos',33,'Empório das Sombras (Mercado das Profundezas)',null,'Maelkir vende qualquer veneno conhecido (e alguns não conhecidos), em versões mais letais: pelo preço normal, mas com +2 na CD.');
sv('Noite de Prazeres',150,34,'Véu Escarlate (Mercado das Profundezas)','Algumas horas de companhia fornecem 2d6 PM temporários.');

/* ---------------------------------------------------------------- parceiros */
const F=p=>LIV+' p. '+p;
function mk(n,t,st,rot,pg,I,V,M,nt,fm){
 const o={n,t,tp:[t],st,tam:'',tm:[],rot,pg,I,V,M,nt:nt||'',fm:fm||'',f:F(pg),sb:rot};
 o.d=[I&&'Iniciante: '+I,V&&'Veterano: '+V,M&&'Mestre: '+M,nt].filter(Boolean).join('\n');return o}
const par=[
 mk('Coruja conselheira (Vectora)','esp','ajudante','Parceiro especial (ajudante)',22,
  'No início de cada cena a coruja fornece 1d4 de auxílio. Sempre que faz um teste de perícia, você pode gastar um ou mais desses dados e somar o resultado ao teste.',
  'Fornece 2d4 de auxílio por cena.','Fornece 3d6 de auxílio por cena.','Comprada no Empório das Garras (Numen).'),
 mk('Glop de guarda (Vectora)','esp','guardião','Parceiro especial (guardião)',22,
  'Redução de dano 1.',
  'Redução de dano 2 e, quando uma criatura adjacente a você o ataca, ela sofre 1d6 de dano de ácido.',
  'Redução de dano 3 e 2d6 de dano de ácido. Além disso, ao sofrer dano você pode fazer o glop absorvê-lo: sofre apenas metade, mas o glop se divide em glopinhos e não ajuda mais até a próxima cena (depois cresce de volta).',
  'Comprado no Empório das Garras (Numen).'),
 mk('Mecanosservo ajudante (Vectora)','esp','ajudante','Parceiro especial (ajudante)',30,
  'Autômato pequeno e prestativo que funciona como um parceiro ajudante: você recebe +2 em duas perícias.',
  'Funciona como ajudante veterano: +2 em três perícias.','Funciona como ajudante mestre: +4 em três perícias.',
  'Construto comprado no Coração de Bronze (Gal\'mi). Segue as regras de parceiros (Tormenta20, p. 260).'),
 mk('Mecanosservo guardião (Vectora)','esp','guardião','Parceiro especial (guardião)',30,
  'Autômato robusto que se coloca entre o dono e o perigo: você recebe +2 na Defesa.',
  'Como acima e, quando sofre dano, você pode gastar 1 PM para receber RD 5 contra esse dano.',
  '+4 na Defesa e, quando sofre dano, você pode gastar 2 PM para receber RD 10 contra esse dano.',
  'Construto comprado no Coração de Bronze (Gal\'mi). Segue as regras de parceiros (Tormenta20, p. 260).'),
 mk('Guia Urbano (Vectora)','esp','ajudante','Parceiro contratado (T$ 30/dia)',11,
  'Faz os testes de Investigação e Sobrevivência em Vectora no lugar do personagem, com valor +15, e aumenta em um passo o dado da rolagem de encontros aleatórios.',
  '','','Contratado na Guilda dos Guias Urbanos (Parque de Entrada), por T$ 30 por dia. Não varia por nível.')
];
CATALOGO.par.push(...par.filter(p=>!CATALOGO.par.some(x=>x.n===p.n)));

/* ---------------------------------------------------------------- guia de Vectora (aba ☁️ Vectora) */
window.VECTORA={
 livro:LIV,
 /* visão geral: [título, página, parágrafos] */
 geral:[
  ['A cidade voadora',4,[
   'Vectora é um "arquipélago" de seis ilhas voadoras que flutuam a centenas de metros do chão. A maior, no centro, tem cerca de 2 km de diâmetro (a área de uma aldeia do Reinado); as cinco menores têm uns 300 m cada. Apesar de pequena, é mais densamente construída que qualquer outra cidade: milhares de lojas, bazares, forjas, tavernas, livrarias, boticários e casas de espetáculos.',
   'Origem: a rivalidade entre Lorde Vectorius e Mestre Talude (então reitor da Academia Arcana) começou na Grande Feira de Marah, em 1252, numa discussão sobre magia como arte livre (Talude) ou como ferramenta de poder restrito (Vec). Para provar seu ponto, Vectorius cortou o cume de uma montanha, ergueu-o aos céus e o virou de cabeça para baixo, construindo sobre ele uma cidade-mercado e um castelo. Vectora foi oficialmente fundada em 1279.',
   'Hoje: originalmente era uma única ilha. Na batalha contra o Dragão da Tormenta, em 1405, Vectorius evacuou o Mercado e o arremessou contra o monstro. Após anos de reconstrução, usando a técnica tamuraniana kintsugi (rachaduras preenchidas com metal dourado), a cidade ganhou novas ilhas ligadas por pontes — o atual arquipélago — e as rachaduras douradas viraram marca da vitória.'
  ]],
  ['Chegando em Vectora',5,[
   'Vectora nunca fica parada: percorre uma rota circular anual que começa em Valkaria (sempre sobre a capital de Deheon no Dia do Reencontro), passa por algumas nações do Reinado, segue ao norte (Supremacia Purista, Salistick, Repúblicas Livres, Feudos de Trebuck, Império de Jade) e volta ao sul por outras nações do Reinado e pelo Império de Tauron (sem parar na capital, Tiberus). Não passa por Aslothia nem Sckharshantallas.',
   'Tempo de parada: cidades pequenas, 2 a 4 dias (1d3+1); cidades grandes, 3 a 6 dias (1d4+2); Valkaria, 7 a 14 dias (1d8+6). Às vezes a cidade toma "atalhos" por um portal planar gigante e chega a visitar outros planos.',
   'Para subir: voo próprio; balão goblin (T$ 10, lento e arriscado); carona alada (T$ 100, Vontade CD 25 ou abalado); teletransporte (T$ 300, Fortitude CD 20 ou fatigado se não treinado em Misticismo). Voadores são orientados a pousar no Parque de Entrada; quem chega por teletransporte surge lá.'
  ]],
  ['Ficando em Vectora',9,[
   'Não residentes pagam T$ 10 por dia e precisam de papéis de viagem (postos da Milícia ou estalagens certificadas); patrulheiros conferem os papéis toda noite. Evitar a fiscalização exige Enganação ou Furtividade (CD 25). Apanhados pagam a taxa mais T$ 300 de multa; sem dinheiro, perdem os bens e vão de balão goblin à superfície.',
   'Na maior parte do tempo, Vectora se alinha aos pontos cardeais de Arton (dizem que o Castelo Vectorius age como uma bússola mágica, mantendo aquela parte sempre ao norte).'
  ]]
 ],
 /* regras de exploração */
 explorar:{
  pg:8,
  modos:[['Livre','O mestre pergunta o que os personagens querem fazer e segue o fluxo da narrativa, pedindo Investigação ou outras perícias quando buscam algo específico.'],
         ['Estruturada','Cada dia em Vectora é dividido em três rodadas de exploração; em cada rodada, cada personagem faz uma das ações abaixo.']],
  acoes:[
   ['Visitar setor','Investigação ou Sobrevivência (CD 20). Passando, você chega aonde queria e descobre modificadores para comprar itens; a cada 5 pontos acima da CD, descobre um ponto de interesse do setor. Falhando, se perde nos becos e descobre o que há no setor visitado, continuando onde estava. Chegar não basta: para fazer algo lá é preciso gastar outra ação.'],
   ['Investigar setor','Investigação ou Sobrevivência (CD 20), caminhando pelo setor em que já está. Passando, descobre um ponto de interesse, mais um para cada 5 pontos acima da CD.'],
   ['Comprar itens','Itens comuns (não superiores nem mágicos): quantos quiser pelo preço normal, com uma única ação. Itens superiores ou mágicos exigem procurá-los com um teste de Investigação (uma vez por visita a Vectora por perícia), com as CDs abaixo.'],
   ['Visitar ponto de interesse','Você visita um ponto de interesse que já descobriu e pode adquirir os produtos e serviços que ele oferece.']
  ],
  /* CD para procurar item [descrição, CD] */
  cds:[['Superior (1 ou 2 melhorias) ou mágico de uso único (poções, pergaminhos)',25],['Superior (3 ou 4 melhorias) ou mágico menor',30],['Mágico médio',35],['Mágico maior',40],['Artefato',50]],
  extra:[
   'Preço: se passar no teste, o item vem com modificador de preço de (1d10–4) x 10% (de –30% a +60%). Para cada 5 pontos acima da CD, diminua o dado em um passo (mínimo d4): com CD 30 e teste 45 o modificador é (1d4–4) x 10%, de –30% a +0%. Se falhar, ou não gostar do preço, pode gastar outra ação para procurar de novo.',
   'É possível barganhar (Tormenta20, p. 118): a Vontade de um mercador típico de Vectora é 1d20+10 (de +11 a +30).',
   'Especialização: alguns setores recebem +5 em testes para procurar itens do tipo listado e –5 para quaisquer outros.'
  ]
 },
 /* setores: id, nº, nome, ilha, página, descrição, especialização */
 setores:[
  {id:'parque',num:1,n:'Parque de Entrada',ilha:'ilha principal',pg:10,esp:'—',
   desc:'Campo aberto no extremo sul da ilha principal, onde os visitantes pousam (grifos, tapetes voadores, balões goblins) ou surgem por teletransporte. Tem uma praça de tijolos dourados, uma mureta com vista para o mundo lá embaixo, a Avenida das Estrelas (norte, até o Castelo Vectorius) e a Avenida Circular, que contorna a ilha e leva às ilhas menores por pontes suspensas. Os pontos de interesse do Parque são descobertos automaticamente; visitar qualquer um ainda custa uma ação de exploração.'},
  {id:'avaris',num:2,n:'Avaris',ilha:'ilha principal',pg:11,esp:'Nenhuma: todos os itens estão disponíveis, sem modificadores.',
   desc:'O centro comercial: bazares enormes, lojinhas discretas, tendas e ambulantes disputando cada espaço. Se existe em Arton, pode ser encontrado em Avaris. A lei exige licença para comércio e há disputas constantes entre a Milícia e vendedores sem documentação.'},
  {id:'praca',num:3,n:'Praça Central',ilha:'ilha principal',pg:14,esp:'—',
   desc:'Praça circular no cruzamento da Avenida das Estrelas com a Avenida do Sol, com piso colorido retratando a luta de Vectorius contra o Dragão da Tormenta. Caótica e barulhenta: aqui tudo pode acontecer. Um personagem que passe um tempo ali rola automaticamente um encontro aleatório (apenas um por dia).'},
  {id:'bara',num:4,n:'Bara',ilha:'ilha principal',pg:15,esp:'Instrumentos musicais, serviços e alimentação.',
   desc:'O bairro da arte, cultura e entretenimento: tavernas, restaurantes e casas de espetáculo iluminados por lampiões mágicos. Menestréis, livreiros e outros especialistas conhecem tudo sobre povos, reinos, vilões, monstros, deuses e tesouros — bom para heróis que precisam solucionar mistérios.'},
  {id:'castelo',num:5,n:'Castelo Vectorius',ilha:'ilha principal',pg:17,esp:'—',
   desc:'Uma das maiores construções de Arton, incrustada nas montanhas ao norte da ilha principal: lar e base de operações de Lorde Vectorius. Torres de centenas de metros, salão tão vasto que outro castelo caberia dentro, servos arcanos (golens, esqueletos, pequenos humanoides sem feições) e estátuas de heróis e monstros derrotados nos nichos.'},
  {id:'mucro',num:6,n:'Mucro',ilha:'ilha menor (oeste)',pg:19,esp:'Armas, armaduras e escudos.',
   desc:'Forjas, arenas e campos de treinamento: o martelar de ferreiros e os gritos de guerreiros testando equipamentos. Há desde armas comuns até peças desconhecidas no Reinado; a ilha tem campos de treino e arenas para experimentar o equipamento antes de comprar.'},
  {id:'numen',num:7,n:'Numen',ilha:'ilha menor (oeste)',pg:21,esp:'Animais, esotéricos, catalisadores e acessórios mágicos ligados à magia divina.',
   desc:'Uma floresta flutuante de lojas feitas de cipós trançados. Atrai herbalistas, adestradores e druidas, além de clientes de ervas, raízes, venenos e produtos animais (marfim de mamute, seda de besouro de fogo, couro de lagarto-terror). Há também uma vertente "espiritual", com sábios e gurus ligados à natureza e aos deuses.'},
  {id:'magus',num:8,n:'Magus',ilha:'ilha menor (leste)',pg:25,esp:'Esotéricos, alquímicos, poções, pergaminhos e acessórios mágicos.',
   desc:'Ilha de torres espiraladas, livrarias e antiquários, de céu multicolorido pelas auras mágicas. O bairro mais antigo de Vectora virou ilha própria na reformulação do Mercado Voador. Além de ingredientes para alquimia e conjuração, oferece serviços mágicos especializados, e dizem que até artefatos já foram negociados aqui.'},
  {id:'conselho',num:9,n:'Ilha do Conselho',ilha:'ilha menor (leste)',pg:28,esp:'—',
   desc:'Dominada pelo Palácio do Conselho, base da burocracia que administra o dia a dia da cidade e da Milícia que a mantém segura. Filas diante de guichês, mensageiros, estátuas animadas vigiando a ordem.'},
  {id:'galmi',num:10,n:'Gal\'mi',ilha:'ilha menor (a mais afastada)',pg:30,esp:'Ferramentas e aparatos.',
   desc:'O setor mais novo e afastado: ruas sujas e fumacentas tomadas por fábricas, fundições e oficinas, com autômatos do tamanho de ratos correndo para lá e para cá. Humanos, anões e goblins inventores, geralmente sujos e frenéticos — e brilhantes. Engenhocas e construtos daqui podem funcionar como planejado… ou explodir no primeiro uso.'},
  {id:'profundezas',num:11,n:'O Mercado das Profundezas',ilha:'submundo (sob Vectora)',pg:32,esp:'Itens perigosos, ligados ao crime (bônus para Enganação, Furtividade, Ladinagem) ou proibidos, mundanos ou mágicos.',
   desc:'O submundo de Vectora, literalmente: cavernas e túneis dentro da montanha, onde se vende de tudo que não passa na superfície. Oficialmente não existe. Acesso apenas por passagens secretas em Avaris e Bara (alçapão sob um tapete, escritório de mestre de guilda…); passar pode exigir Furtividade ou Intimidação (CD 30), suborno (3d10 x T$ 10) ou outra ideia boa. Não é patrulhado pela Milícia e o Campo de Restrição (Atlas de Arton, p. 168) dificulta magias. Cavernas profundas abrigam monstros.'}
 ],
 /* estabelecimentos e pontos de interesse. of = nomes de ITEMS (livro V). ex = [título, texto] */
 lojas:[
  /* Parque de Entrada */
  {s:'parque',n:'Estátua de Vectorius',pg:11,dono:'—',desc:'Estátua do arquimago com mais de 4 m, mão direita sobre uma miniatura de Vectora. Os moradores suspeitam que Vec veja e ouça por ela ou que seja um golem. Emana poder mágico.',of:[],ex:[['Benefício','Quem a aprecia por um tempo recebe 1d4+1 PM temporários.']]},
  {s:'parque',n:'Guilda dos Guias Urbanos',pg:11,dono:'—',desc:'Pequena sociedade que presta serviços de orientação: aqui se contratam guias e se compram mapas da cidade.',of:['Guia Urbano (por dia)','Mapa da Cidade']},
  {s:'parque',n:'Monólitos Mágicos',pg:11,dono:'—',desc:'Grandes pedras negras de uns 3 m espalhadas pelo parque, com runas que brilham em dourado mostrando as leis de Vectora e um mapa da cidade.',of:[],ex:[['Benefício','Quem lê um monólito tem acesso ao resumo dos setores (exceto o setor 11).']]},
  {s:'parque',n:'Voo de Balão',pg:11,dono:'Glong (goblin muito velho) e seu javali de guarda, Tuk-tuk',desc:'Quiosque colorido que oferece passeios de balão panorâmicos pelo arquipélago.',of:['Passeio de balão sobre o arquipélago']},
  /* Avaris */
  {s:'avaris',n:'Aromas Arcanos',pg:12,dono:'Zhag (sátiro)',desc:'Mistura de adega com laboratório alquímico: bebidas alcoólicas de todo tipo (cervejas, vinhos élficos, licores feéricos), poções mágicas e drinks que misturam as duas coisas.',of:['Poção batizada (dose de bebida)'],ex:[['Poções','Qualquer poção de até 3º círculo, a critério do mestre.']]},
  {s:'avaris',n:'Bazar de Nimb',pg:12,dono:'Talir Dalac (humano de cabelos e barba coloridos)',desc:'Itens mágicos "peças sagradas de Nimb": preços insanos e algumas peças que não funcionam como esperado.',of:[],ex:[['Compra de itens mágicos','A cada dia o bazar tem 2 itens mágicos menores, 2 médios e 1 maior à venda (role na Tabela de Geração de Tesouros). Cada item tem desconto de 2d4 x 10% (20% a 80%), mas 25% de chance (1 em 1d4) de ser amaldiçoado (Heróis de Arton, p. 271).']]},
  {s:'avaris',n:'O Braço de Ferro',pg:12,dono:'Brala Brombur (anã)',desc:'Taverna famosa por um golem de ferro, eternamente sentado a uma mesa, que desafia os clientes a queda de braço. Brala confia tanto no "garoto" que não se incomoda com desafiantes que usem meios mágicos.',of:[],ex:[['Queda de braço','Vencer exige duas vitórias seguidas em testes opostos de Atletismo (o golem tem +23). Você pode fazer um número de testes igual à sua Constituição; ao ultrapassar esse valor fica fatigado e, ao ultrapassar o dobro, exausto. Quem vence fica razoavelmente famoso e recebe +2 em Diplomacia e Intimidação em Avaris.']]},
  {s:'avaris',n:'Indumentárias Tpish',pg:12,dono:'Télio e Dórsia Grimbald (hynnes); negócio da família do reitor Vladislav Tpish',desc:'Loja sem magia nem itens mágicos, só vestimentas práticas e confortáveis.',of:['Pijama Hynne','Melhoria para vestuários: Bolsos Internos'],ex:[['Vestuários','Qualquer vestuário comum, superior (até 2 melhorias) ou mágico (menor), a critério do mestre.']]},
  {s:'avaris',n:'A Mochila do Mundo',pg:13,dono:'Gorim Pé-de-Ferro (anão)',desc:'Cabana abarrotada de mochilas, cordas, barracas, botas e todo tipo de equipamento para viajantes. Cada item vem com uma história, verdadeira ou não.',of:['Melhoria: Tarimbado'],ex:[['Itens de aventura','Qualquer equipamento geral, ferramenta ou vestuário comum, superior (até 2 melhorias) ou mágico (menor) relacionado a viagens ou aventuras, a critério do mestre.']]},
  {s:'avaris',n:'Passagem para o Submundo',pg:13,dono:'—',desc:'Entrada secreta para o Mercado das Profundezas (alçapão sob um tapete, fundos de um bazar, escritório de mestre de guilda). Descobre-se por observação atenta dos movimentos das pessoas.',of:[],ex:[['Passar','Pode exigir Furtividade ou Intimidação (CD 30), suborno (3d10 x T$ 10) ou outra ideia do jogador que o mestre julgue apropriada.']]},
  /* Praça Central */
  {s:'praca',n:'Bancos da Praça Central',pg:14,dono:'—',desc:'Quem fica um tempo na praça rola um encontro aleatório automaticamente (apenas um por dia).',of:[]},
  {s:'praca',n:'Reinos dos Deuses (hotel)',pg:14,dono:'—',desc:'A estalagem mais majestosa e cara de Arton, de frente para a praça: cada acomodação tem janelas e terraços planares que dão para um dos vinte Reinos dos Deuses. Magicamente protegida, não oferece planos perigosos (Chacina, Venomia, Werra), embora estejam disponíveis se solicitados. A administração nega boatos de hóspedes desaparecidos.',of:['Hospedagem Divina']},
  /* Bara */
  {s:'bara',n:'O Alaúde Alado',pg:15,dono:'Rilaia Aliris (sulfure)',desc:'Taverna musical com palco suspenso por magia; vende bebidas exóticas, instrumentos raros e apresentações que encantam. Rilaia foi expulsa da aldeia por sua aparência e mantém a taverna como lugar de troca entre artistas.',of:['Festival de Música']},
  {s:'bara',n:'Ateliê de Zentura',pg:15,dono:'Zentura (medusa escultora)',desc:'Nobres e regentes disputam suas estátuas. Zentura jura que as esculpe com as próprias mãos e nunca usou seu poder petrificante, exceto em defesa própria; nenhuma estátua combina com a descrição de uma pessoa desaparecida de Vectora.',of:['Escultura (de Zentura)','Escultura Pessoal (de Zentura)']},
  {s:'bara',n:'Biblioteca das Respostas',pg:16,dono:'Baarlukia (esfinge)',desc:'Biblioteca de livros raros, exóticos e mágicos; Baarlukia também é especialista em línguas arcanas e mortas e identifica ou traduz símbolos, runas e inscrições. Como toda esfinge, só fala por perguntas.',of:['Consulta na Biblioteca das Respostas']},
  {s:'bara',n:'Dança de Marah',pg:16,dono:'—',desc:'Taverna de três andares sem mesas: só pistas de dança e bares. Recebe grandes festas, celebrações e casamentos, frequentada por clérigos da Deusa da Paz e do Amor, cujo poder deixa todos mais desinibidos e conciliadores.',of:['Festa na Dança de Marah']},
  {s:'bara',n:'Teatro das Máscaras',pg:17,dono:'Vasil Syrandil (elegante, bigode encerado; na verdade um metamorfo que interpreta vários papéis)',desc:'Casa de espetáculos com lojinha de máscaras e figurinos encantados. Peça de maior sucesso: "Mais Bela que a Honra", uma tragédia em que o público sempre aplaude efusivamente.',of:['Noite no Teatro','Figurino Teatral','Máscara do drama e da comédia'],ex:[['Mais Bela que a Honra','Após a peça, Vasil visita quem o tenha atraído e pergunta qual papel ele interpretou. A resposta certa é "todos": a recompensa é a máscara do drama e da comédia.']]},
  {s:'bara',n:'Passagem para o Submundo',pg:17,dono:'—',desc:'Como em Avaris, Bara também tem passagens para o Mercado das Profundezas.',of:[]},
  /* Castelo Vectorius */
  {s:'castelo',n:'Guichês de Audiência com Vectorius',pg:18,dono:'Lorde Vectorius (por projeção)',desc:'Nichos com bolas de cristal e inscrições: "Guichê para Solicitação de Audiência com Lorde Vectorius".',of:['Guichê de audiência com Vectorius'],ex:[['Os três testes','1) CD 40 com uma perícia que o jogador escolhe e que tenha relação com o que ouviu. 2) CD 50 com outra perícia (diferente da primeira). 3) teste oposto ao arquimago (valor +46). Ao final (ou ao falhar em qualquer teste), o aventureiro é teletransportado para a frente do castelo. Quem vence os três recebe o conselho de Vectorius: a critério do mestre, virar treinado em uma perícia ou escolher um poder para o qual não tenha pré-requisitos.']]},
  {s:'castelo',n:'Alas Restritas',pg:18,dono:'—',desc:'Seções protegidas por estátuas encantadas, runas explosivas, monstros e outras defesas, onde se guardam tesouros dados a Vectorius. Invadi-las é perigoso, mas muito lucrativo.',of:[],ex:[['Como resolver','Teste estendido aberto (CD 35, +2 por teste já realizado, 3 sucessos) para chegar às alas, escolhendo a perícia. Lá, cada ação exige mais um teste (a CD segue subindo +2 por teste, somando os de chegada): Roubar (rola um tesouro de ND 10, +2 por avanço já feito), Avançar (até cinco vezes; eleva o ND da ação roubar até 20) e Fugir. Em falha total, o personagem é visto e teletransportado para a superfície logo abaixo de Vectora, sem nada que roubou e sem 1d4 itens do inventário (aleatórios).']]},
  /* Mucro */
  {s:'mucro',n:'Circo da Verdade',pg:19,dono:'—',desc:'Arena grandiosa que ocupa um quarteirão inteiro; cada competidor é patrocinado por um mercador de armas, armaduras e equipamentos de combate. Um novo torneio ocorre a cada parada de Vectora, e aventureiros fortes recém-chegados costumam receber propostas.',of:[],ex:[['Lutar no Torneio','Duas opções: (a) enfrentar inimigos de NE equivalente ao nível dos personagens em combate normal; ou (b) resolver como teste estendido aberto (CD 20 + nível, +2 por teste já realizado, 5 sucessos); a cada falha o personagem perde 2d12 PV por patamar e, em falha total, cai desacordado com 0 PV (não é até a morte). Cada competidor usa arma ou armadura (50% cada) do patrocinador, com 2 melhorias e, em patamar veterano, campeão ou lenda, 1, 2 ou 3 encantos (use a Tabela de Geração de Tesouros). Prêmio: tesouro de ND igual ao do oponente derrotado.']]},
  {s:'mucro',n:'Escudo & Honra',pg:20,dono:'Capitã Miriel Dovak (veterana do Exército do Reinado)',desc:'Loja organizada como um pequeno salão militar com armaduras, escudos e equipamentos defensivos reforçados, restaurados e aprimorados.',of:['Melhoria para armaduras e escudos: Reforjado'],ex:[['Armaduras & Escudos','Qualquer armadura ou escudo comum, superior (até 2 melhorias) ou mágico (menor), a critério do mestre.']]},
  {s:'mucro',n:'Forja de Keenn',pg:20,dono:'Karadrumm (anão, devoto de Keenn e depois de Arsenal)',desc:'Oficina com réplicas do machado e do martelo do antigo Deus da Guerra sobre a entrada. Karadrumm garante que sua bigorna foi abençoada pelo próprio Keenn antes de sua morte.',of:['Melhoria para armas: Bênção da Guerra'],ex:[['Armas','Qualquer arma comum ou superior (até 4 melhorias), a critério do mestre.']]},
  {s:'mucro',n:'A Lâmina Celeste',pg:20,dono:'Zarvin Varask (qareen, armeiro)',desc:'Forja a céu aberto iluminada por faíscas azuis; vende armas de aço temperado com a força dos relâmpagos.',of:['Melhoria para armas: Eletrificada'],ex:[['Armas','Qualquer arma comum ou mágica (menor ou média), a critério do mestre.']]},
  /* Numen */
  {s:'numen',n:'Cabana Sussurrante',pg:21,dono:'Lyris (dahllan)',desc:'Loja cultivada, não construída: paredes de madeira viva moldadas pela voz da dahllan, estufa de ervas raras e vinhas agressivas. Lyris conversa com suas plantas e se alimenta só de luz solar.',of:['Poções Vivas (poções divinas)','Rito da Troca Vital (menor)','Rito da Troca Vital (maior)']},
  {s:'numen',n:'Empório das Garras',pg:21,dono:'Tibbo Seisdedos (hynne grosseiro, honrado e cuidadoso)',desc:'Celeiro enorme cheio de gaiolas e grunhidos: vende animais e monstros de todos os tipos e treina criaturas na pista de treinamento dos fundos.',of:['Criatura — parceiro iniciante','Criatura — parceiro veterano','Criatura — parceiro mestre','Treinar Criatura'],ex:[['Criaturas à venda','Coruja conselheira (parceiro ajudante), glop de guarda (parceiro guardião), deinonico (Ameaças de Arton, p. 244) e outras. Todas seguem as regras de parceiros (Tormenta20, p. 260).']]},
  {s:'numen',n:'Grêmio dos Médicos Monstros',pg:22,dono:'Sharith (maga humana), Bharakus (meio-lobo) e Osborn (hynne expulso do Colégio Real de Médicos de Salistick)',desc:'Sociedade secreta de anatomistas, curandeiros e magos que implantam partes de monstros em humanoides, mediante pagamento. Reputação sinistra, mas os "pacientes" são clientes (exploradores, mercenários, ambiciosos) pagando por poder. Implantes não podem ser roubados nem perdidos, mas dificultam a convivência com pessoas comuns.',of:['Tratamento Monstruoso'],ex:[['Implante','Lista de implantes em Heróis de Arton, p. 150.']]},
  {s:'numen',n:'A Guilhotina',pg:23,dono:'Baradrimm (anão caçador de trolls aposentado)',desc:'Casa de pedra que trabalha com armadilhas e equipamentos para caçadores. O verdadeiro negócio é outro: armas e armadilhas para matar humanoides, por ódio dos humanos desde que foi abandonado em combate por seus colegas aventureiros.',of:['Armadilha comum','Armadilha rara','Peça letal']},
  /* Magus */
  {s:'magus',n:'A Ampulheta do Impossível',pg:25,dono:'Mael Térion (cronomante humano, preso em camadas de tempo)',desc:'Livraria espremida entre duas torres, com corredores, porões e mezaninos abarrotados. O tempo ali é distorcido: dependendo da seção passa mais rápido ou mais devagar.',of:['Leitura na Ampulheta','Instante Engarrafado','Relógio da Memória'],ex:[['Livros','Qualquer livro comum, superior (até 2 melhorias) ou mágico (menor ou médio), a critério do mestre.']]},
  {s:'magus',n:'Caldeirão do Caos',pg:26,dono:'Zik Zik (goblin alquimista)',desc:'Laboratório bagunçado onde poções borbulham em cores impossíveis. Placa na entrada: "Sem embolsos. Sem garantias. Sem responsabilidade legal".',of:['Poção Maluca']},
  {s:'magus',n:'O Olho que Tudo Vê',pg:26,dono:'Madame Vessara (humana anciã vidente); familiar: Pisca-Triplo (gato-demônio alado de três olhos)',desc:'Antiquário de itens de adivinhação: estantes e mesas cheias de baralhos, espelhos e orbes, com cheiro de incenso e livro encadernado em couro que se abre sozinho.',of:['Bússola do Desejo','Clarividência','Espelho do Futuro','Orbe da Visão Remota']},
  {s:'magus',n:'A Porta Errante',pg:26,dono:'Harrun Vol (qareen mago planar)',desc:'Loja que nunca está no mesmo lugar duas vezes: uma porta solitária que leva a um salão circular cheio de portas para diversos reinos e mundos. De tempos em tempos desaparece e reaparece em outro ponto de Vectora.',of:['Areia de Halak-Tûr','Chave Dimensional','Mapa Planar','Viagem Rápida (Porta Errante)'],ex:[['Localização','Qualquer personagem que entre na loja rola 1d6. Com resultado ímpar, quando sair a loja estará em outro setor (role 1d10).']]},
  {s:'magus',n:'O Salão Etéreo',pg:27,dono:'Mestre Orivandus (mago ancião de túnica prateada); familiar: Sibilo (pequeno elemental do ar)',desc:'Uma das maiores lojas de Magus: espaço circular de piso de mármore negro com círculos arcanos e paredes douradas. O teto parece mostrar o éter entre mundos. Vende catalisadores de luxo, raros, caros e poderosos.',of:['Cabelo de Fada','Cinzas de Pergaminho Ancestral','Fragmento de Mana Condensada','Nuvem Engarrafada','Pó de Estrela Cadente'],ex:[['Catalisadores, esotéricos e acessórios','Qualquer catalisador ou esotérico comum, superior (até 3 melhorias) ou mágico (menor ou médio), além de qualquer acessório mágico (menor ou médio), a critério do mestre.']]},
  /* Ilha do Conselho */
  {s:'conselho',n:'Audiência com o Conselho',pg:29,dono:'Conselho dos Seis',desc:'Direito de qualquer residente ou visitante que pague a taxa de permanência; na prática, um teste de paciência pelos guichês de atendimento ("Reclamações de Reclamações" incluído).',of:[],ex:[['Como resolver','Teste estendido aberto (CD 30, +2 por teste, 5 sucessos). A cada teste você perde 1d6 PM pelo aborrecimento. Cada falha deixa você frustrado (cumulativo); com duas falhas fica esmorecido; na terceira, além da falha total no teste estendido, é expulso do palácio por infringir uma regra qualquer, sofre um colapso nervoso e fica inconsciente por um dia. Passando, o personagem é recebido pelos conselheiros, que fornecem 6d12 dados de auxílio para testes sobre Vectora ou assuntos arcanos (magias, itens mágicos, construtos, espíritos, monstros, mortos-vivos, runas, profecias, planos). Só uma audiência por mês.']]},
  {s:'conselho',n:'Quartel da Milícia',pg:29,dono:'Oficiais da Milícia',desc:'Oferecem trabalho de "vigilante associado" a quem estiver disposto; sempre há algo acontecendo em Vectora.',of:[],ex:[['Como resolver','Gasta um total de três rodadas de exploração (a ação de visitar o quartel mais duas). Resolve-se como aventura completa ou, de forma simples, com cinco testes de perícia (CD 25); vários personagens podem se juntar. Veja a tabela de resultados em Incursões.']]},
  /* Gal'mi */
  {s:'galmi',n:'O Coração de Bronze',pg:30,dono:'Lyasis Darali (elfa artífice)',desc:'Loja elegante e silenciosa, de piso de chapas de metal gravadas e orbes cristalinos de luz púrpura. Vende construtos de bronze polido alimentados por cristais de mana e faz reparos e aprimoramentos para golens.',of:['Cirurgia de Aprimoramento','Construto — parceiro iniciante','Construto — parceiro veterano','Construto — parceiro mestre'],ex:[['Mecanosservos','Mecanosservo ajudante (parceiro ajudante) e mecanosservo guardião (parceiro guardião): veja o Compêndio.']]},
  {s:'galmi',n:'Laboratório Três Explosões',pg:31,dono:'Dr. Irnios Varo (alquimista humano)',desc:'Laboratório-loja de piso de grades metálicas escurecidas por fuligem que vende ferramentas e matérias-primas para engenhocas. "Três explosões por dia é o mínimo aceitável para a ciência avançar".',of:['Reagente Instável']},
  {s:'galmi',n:'Oficina Autoforja',pg:31,dono:'Merla Pipetrix (hynne)',desc:'Galpão enorme tomado por uma máquina gigantesca de esteiras, serras, prensas e jatos de vapor, o experimento de Merla para automatizar a produção de engenhocas. Funcionou duas vezes seguidas, no máximo.',of:['Autoforja']},
  {s:'galmi',n:'Vapor & Café',pg:31,dono:'Rivka "Faísca" Zarova (hynne inventora e cozinheira); frequentadores: Gherna, Pippo e Gabub',desc:'Café barulhento, centro social de Gal\'mi, onde inventores trocam ideias (e explosões). A mistura de conversas, válvulas e bebidas energéticas pode dar dor de cabeça a novatos.',of:['Noite no Vapor & Café']},
  /* Mercado das Profundezas */
  {s:'profundezas',n:'Empório das Sombras',pg:33,dono:'Maelkir, "O Destilador" (alquimista frágil e acinzentado)',desc:'Uma das lojas mais procuradas (e temidas) do submundo, numa gruta acessível por uma passagem estreita à beira de um abismo. Prateleiras de frascos escuros, pergaminhos de pele humana e amuletos de ossos. Maelkir trabalha para a Sangue Sombrio, mas mantém certa autonomia.',of:['Essência de Medo','Maldição Física Engarrafada','Maldição Mental Engarrafada','Pergaminho Sombrio','Venenos Potentes']},
  {s:'profundezas',n:'Véu Escarlate',pg:34,dono:'Drugan (ogro de couro negro, administrador); Vazka Zerkova (chefe de segurança, ex-coronel purista); Elyndra Auriar (meio-vampira, dançarina)',desc:'Grande taverna na região mais profunda do submundo, ponto de encontro dos habitantes e sede secreta da Sangue Sombrio. Salões comunais, salas privadas para negócios de mercadores, contrabandistas e assassinos e, ao fundo, a seção restrita com escritório e cripta de Zordoelaram.',of:['Noite de Prazeres'],ex:[['Noite de Wyrt','Jogo de azar com cartas e dados (Jogatina). Para jogar, pague o valor da aposta. Mesa comum: aposta 3d6 x T$ 10 e CD 1d10+20; mesa privativa: aposta 3d6 x TO 10 e CD 2d10+20. Passando, você ganha o dobro do que apostou (lucra o valor); passando por 10 ou mais, o quíntuplo (lucra quatro vezes). Antes do teste pode blefar (Enganação CD 20: +2 no teste e +1 por 5 pontos acima da CD; se falhar, –5) ou trapacear (Ladinagem CD 25: +10; os outros jogadores podem fazer Percepção oposta e, se um passar, nota a trapaça e normalmente sai briga).']]},
  {s:'profundezas',n:'Gaiola de Ouro',pg:34,dono:'Tavikus (minotauro)',desc:'Um dos estabelecimentos mais infames de Vectora: escravidão de luxo, com escravos especiais por suas habilidades, beleza ou raça exótica. Resgatar escravos ou destruir a operação é uma possível missão para aventureiros e envolveria enfrentar o minotauro, seus capangas e os asseclas da Sangue Sombrio.',of:[]},
  {s:'profundezas',n:'A Catedral Invertida',pg:35,dono:'—',desc:'Antigo lugar de adoração ao mal, encravado na montanha; ao inverter a montanha, a estrutura ficou de cabeça para baixo. Assombrada por mortos-vivos (vítimas de sacrifícios e cultistas) que andam pelo "teto" como se fosse chão.',of:[],ex:[['Incursão','Aventura completa ou cinco testes de perícia (CD 30): veja Incursões.']]},
  {s:'profundezas',n:'Garganta do Caos',pg:36,dono:'—',desc:'Um dos covis mais perigosos: um trecho de masmorra formado por um otyugh gigantesco, talvez o maior que existe, cujas paredes orgânicas atacam quem passa. Nenhum grupo retornou para contar o que há dentro.',of:[],ex:[['Incursão','Aventura completa ou cinco testes de perícia (CD 35): veja Incursões.']]}
 ],
 /* Conselho dos Seis: [nome, cargo, descrição] */
 conselho:[
  ['Félhiasis','Conselheiro da Água','Meio-elfo mago encarregado das finanças da cidade, famoso por seu domínio da matemática e da burocracia.'],
  ['Rashaya Nahr','Conselheira do Ar','Qareen feiticeira responsável pelo Campo de Levitação que mantém a cidade voando e pela "pilotagem" do arquipélago.'],
  ['Drazir Zirdux','Conselheiro do Fogo','Finntroll bruxo, o membro mais controverso: mantém o Campo de Restrição e fiscaliza a cidade (impostos, permissões de comércio, itens proibidos). Bastante temido.'],
  ['Thorgabaramm','Conselheiro da Terra','Anão mago sério e pragmático, cuida da infraestrutura (pavimentação, água, esgoto, iluminação) e da integridade das ilhas.'],
  ['Alta Arconte Aster Arelor','Conselheira da Luz','Suraggel feiticeira, acumula o cargo com o comando da Milícia: responsável pela lei, pela ordem e pela defesa da cidade.'],
  ['Zacrus Antoreus','Conselheiro das Trevas','Humano bruxo (necromante) que coordena a rede de informantes que mantém o Conselho e Vectorius informados do que realmente acontece. Tem contatos no Mercado das Profundezas e até na Sangue Sombrio.']
 ],
 conselhoTxt:'Vectorius é o prefeito e sua palavra é final, mas o dia a dia fica a cargo do Conselho dos Seis, arcanistas de caminhos diferentes da magia, votados pelos residentes permanentes e aprovados por Vectorius.',
 milicia:[
  ['Recruta','Recém-alistados em treinamento, vigiam postos de menor importância sob protocolos básicos.'],
  ['Vigilante','Guardas formados que patrulham as ruas e atendem incidentes; o rosto mais comum da Milícia.'],
  ['Sargento Sentinela','Veteranos experientes que lideram patrulhas de vigilantes e treinam recrutas.'],
  ['Comissário Vigílico','Oficiais com treinamento mágico formal; reforçam patrulhas em chamadas perigosas e coordenam investigações complexas. Usam insígnias com runas brilhantes.'],
  ['Prelado Celeste','Cargo alto e temido, mistura de chefe de polícia e juiz: comanda as bases da Milícia e determina punições (multas para infrações menores, banimento para as maiores). Há dez, um por setor oficial.'],
  ['Alto Arconte','Comandante supremo. Coordena a segurança e pode decretar medidas extraordinárias em crises; é um dos membros do Conselho.']
 ],
 miliciaTxt:'A Milícia de Vectora tem cerca de dois mil membros, extremamente bem treinados e equipados. Fica sob comando do Conselho dos Seis e tem sede no Palácio do Conselho.',
 sangue:'A maior guilda criminosa de Vectora, liderada pelo vampiro Zordoelaram, cuja cripta estava escondida na montanha usada para construir a cidade e foi libertada por acidente por um ladrão. Controla a maior parte dos negócios do Mercado das Profundezas (os que não pertencem à guilda pagam taxas) e tem casas de jogo e tavernas na superfície, além de contrabando e cobrança de "proteção". O objetivo: dominar Vectora, não pela força bruta, mas como um vampiro, drenando o sangue aos poucos. O sangue da cidade é o dinheiro que corre por suas ruas.',
 /* incursões: id, nome, pg, CD, perícias[], resultados [sucessos, rótulo, texto] */
 incursoes:[
  {n:'Quartel da Milícia',pg:29,cd:25,onde:'Ilha do Conselho',
   quando:'Gasta um total de três rodadas de exploração (a ação de visitar o quartel mais duas). Vários personagens podem se juntar: escolhem entre si quem faz cada teste e dividem o tesouro.',
   pericias:['Acrobacia ou Atletismo (penalidade de –5)','Diplomacia ou Intimidação (penalidade de –5)','Guerra (penalidade de –5) ou Investigação','Intuição ou Percepção (penalidade de –5)','Luta, Misticismo (apenas se puder lançar magias ofensivas) ou Pontaria'],
   res:[['0–1','Desastre','Ferido por bandidos, foge por sua vida: perde um item (aleatório) e, até o fim da aventura (ou por um mês), PV máximos –2d8 e PM máximos –2d4.'],['2','Derrota','Até o fim da aventura (ou por um mês), PV máximos –1d8 e PM máximos –1d4.'],['3–4','Vitória','Impede um crime (roubo ou falsificação) e recebe um tesouro de ND 5.'],['5','Triunfo','Descobre e desbarata uma quadrilha ou conspiração criminosa; recebe um tesouro de ND 7.']]},
  {n:'A Catedral Invertida',pg:35,cd:30,onde:'Mercado das Profundezas',
   quando:'Resolvida como aventura completa ou como cinco testes de perícia. Vários personagens podem participar, escolhendo quem faz cada teste e dividindo o tesouro.',
   pericias:['Atletismo (penalidade de –5) ou Ladinagem','Luta (penalidade de –5), Misticismo (apenas se puder lançar magias ofensivas) ou Pontaria','Vontade','Conhecimento ou Percepção (penalidade de –5)','Investigação (penalidade de –5) ou Religião'],
   res:[['0–1','Desastre','Ferido pelos mortos-vivos, foge: PV máximos –2d10, PM máximos –2d6 até o fim da aventura (ou um mês), e fica abalado.'],['2','Derrota','PV máximos –1d10 e PM máximos –1d6 até o fim da aventura (ou um mês).'],['3–4','Vitória','Encontra um tesouro de ND 8.'],['5','Triunfo','Encontra um tesouro de ND 10.']]},
  {n:'Garganta do Caos',pg:36,cd:35,onde:'Mercado das Profundezas',
   quando:'Resolvida como aventura completa ou como cinco testes de perícia. Vários personagens podem participar, escolhendo quem faz cada teste e dividindo o tesouro.',
   pericias:['Acrobacia ou Atletismo (penalidade de –5)','Luta, Misticismo (apenas se puder lançar magias ofensivas) ou Pontaria (penalidade de –5)','Fortitude','Percepção (penalidade de –5) ou Sobrevivência','Reflexos'],
   res:[['0–1','Desastre','Ferido pelos monstros, foge: PV máximos –2d12, PM máximos –2d8 até o fim da aventura (ou um mês), e fica fraco.'],['2','Derrota','PV máximos –1d12 e PM máximos –1d8 até o fim da aventura (ou um mês).'],['3–4','Vitória','Encontra um tesouro de ND 11.'],['5','Triunfo','Encontra um tesouro de ND 13.']]}
 ],
 /* encontros aleatórios */
 encInicio:'No início de cada dia em Vectora os personagens rolam 1d6; com 1, ocorre um encontro aleatório (role 1d20 na tabela). A critério do mestre, um novo encontro pode ocorrer sempre que os personagens mudarem de setor.',
 enc:[
  ['Dia ruim no mercado','—','Interferência mística fecha alguns portais e os empórios ficam sem acesso aos fornecedores: –2 em testes de Investigação para encontrar itens e todos os itens ficam 20% mais caros.'],
  ['Golem descontrolado','15','Um golem de ferro superior (Ameaças de Arton, p. 130) defeituoso anda pelas ruas, derrubando prédios e esmagando inocentes. Cabe aos heróis impedi-lo.'],
  ['Perdidos','—','Os heróis gastam o dia andando a esmo pelo labirinto de ruelas (Investigação ou Sobrevivência CD 30 evita).'],
  ['Punguista','7','Um personagem faz Percepção (CD 2d20+10). Se falhar, perde metade do dinheiro ou um de seus itens.'],
  ['Gigante bêbado','13','Um gigante bicéfalo (Ameaças de Arton, p. 308) sai de uma taverna procurando confusão e ataca os heróis.'],
  ['Magia descontrolada','—','Um círculo de teletransporte leva os personagens de volta à superfície, abaixo de Vectora, ou um campo de força os prende pela rodada de exploração inteira (Reflexos CD 30 evita).'],
  ['Comida ruim','3','Um hynne numa barraca oferece um prato por T$ 10; na verdade é um diabrete disfarçado por ilusão. Quem provar perde uma rodada de exploração passando mal e fica enjoado pelo dia (Fortitude CD 30 reduz para enjoado pelo dia).'],
  ['Cultistas','12','Um cultista de Sszzaas (Ameaças de Arton, p. 327) e um nagah retalhador (p. 333) emboscam os heróis num beco para levá-los à cidade subterrânea e sacrificá-los.'],
  ['Acidente','6','Um bloco de pedra desaba de uma torre ou uma tenda de produtos alquímicos explode: 12d6+12 de dano (metade impacto, metade ácido). Reflexos CD 30 reduz à metade ou tenta proteger transeuntes (Fortitude CD 30 ou outra ideia).'],
  ['Carruagem desgovernada','5','Uma carruagem de feras exóticas atropela os heróis: 8d6+8 de dano de impacto (Reflexos CD 25 reduz à metade ou tenta acalmar as feras: Adestramento CD 25 ou outra ideia).'],
  ['Guardas pedem ajuda','11','Um oficial da milícia pede ajuda para conter um bando de pamgras (Ameaças de Arton, p. 98) vindo das profundezas.'],
  ['Bardo irritante','—','O hynne Pipín Pompiflor decide acompanhar os heróis para relatar suas façanhas, mas é um estorvo: –1d10 em quaisquer testes de perícia até ser expulso (exige uma boa ideia e muito esforço dos jogadores). Quando surge, canta: "Chegou Pipín, seu queridim".'],
  ['Diabo','10','Um jhumariel (Deuses de Arton, p. 255) embora embriagado quer partir levando algumas almas e ataca os heróis.'],
  ['Maldição','10','Um orel surge, lança rogar maldição (Vontade CD 44 evita) sobre os personagens e desaparece. Ele confunde os personagens com criminosos!'],
  ['Aventureiros fanfarrões','10','Os Três Estrondosos (Zhang Lyan, o Rasga-Céus; Lyria Vellaris, a Maga do Arco-Íris; Thorgar, o Metamorfo Gourmet) desafiam o grupo para disputas de habilidade marcial, mágica ou de fabricação. Resolva com teste estendido aberto (CD 3d20, 3 sucessos); a cada teste o personagem pode usar uma habilidade para ganhar um bônus definido pelo mestre. Se vencerem, os Três treinam o grupo por uma semana, sem custo (ainda exige sucesso nos testes).'],
  ['Dia bom no mercado','—','Caravanas extraplanares chegaram e os bazares estão bem supridos: +2 em testes de Investigação para encontrar itens e todos os itens ficam 20% mais baratos.'],
  ['Tesouro','—','Os personagens encontram um item caído na rua: escolha um ou role na coluna de itens, na linha equivalente ao ND do grupo.'],
  ['Comida boa','—','Os heróis provam um prato exótico e apetitoso e recebem os efeitos do prato especial banquete de heróis (Heróis de Arton, p. 306).'],
  ['Sábio','—','Um extraplanar prestativo (anjo de Marah, autômato de Tanna-Toh…) se oferece para tirar dúvidas, como pela magia Lendas e Histórias.'],
  ['VIP','—','Os personagens avistam uma pessoa famosa (regente do Reinado, sumo-sacerdote ou o próprio Lorde Vectorius). Podem tentar furar o bloqueio para vê-la de perto.']
 ],
 /* NPCs (fichas) */
 npcs:[
  {n:'Vigilante',nd:7,tipo:'Humanoide Médio',lado:'Milícia',pg:39,
   desc:'Guarda de Vectora: espada longa de adamante e cota de mitral com túnica e brasão (nuvem chovendo moedas de ouro); postura exemplar e atenta. De todas as raças imagináveis.',
   linhas:[['Iniciativa','+12'],['Percepção','+10'],['Defesa','30'],['Fort','+14'],['Ref','+17'],['Von','+11'],['Resist.','Encantos +2'],['PV','50'],['Deslocamento','9m (6q)']],
   atq:['Corpo a Corpo: espada longa x2 +27 (2d8+25, 19).','À Distância: balestra alquímica +27 (2d12+25, mais 6d6 de ácido; mais lento pela cena [Fort CD 24 reduz a 1 rodada], 19).'],
   hab:[['Ataque Coordenado (Padrão)','Dois ou mais guardas atacam em conjunto, com as mesmas estatísticas do ataque escolhido (corpo a corpo ou à distância), +4 no teste de ataque e +1d8+10 no dano por cada guarda além do primeiro.'],['Ginete de Baleote','Alguns possuem um baleote, parceiro montaria Grande (Ameaças de Arton, p. 210). Montado, recebe voo 12m e pode usar uma ação de movimento para causar 2d6 de eletricidade em linha de 9m.']],
   atrib:'For 3, Des 3, Con 2, Int 1, Sab 1, Car 0',per:'Atletismo +12, Cavalgar +12, Intuição +10.',equip:'Espada longa certeira de adamante, balestra certeira com injeção alquímica, cota de malha de mitral.',tes:'Nenhum.'},
  {n:'Comissário Vigílico',nd:11,tipo:'Humanoide Médio',lado:'Milícia',pg:39,
   desc:'Oficial com treinamento mágico formal; conjura como um mago de 11º nível (CD 37).',
   linhas:[['Iniciativa','+14'],['Percepção','+16'],['Defesa','42'],['Fort','+15'],['Ref','+20'],['Von','+25'],['Resist.','Magia +2'],['PV','250'],['PM','81'],['Deslocamento','9m (6q)']],
   atq:['Corpo a Corpo: espada longa +35 (2d10+30, mais 10d8+20 de eletricidade, 18).'],
   hab:[['Conjurador Encouraçado','Lança magias arcanas cavalgando e/ou de armadura sem testes de Misticismo.'],['Visão do Oficial','Sob efeito permanente de Visão Mística com aprimoramento: enxerga criaturas e objetos invisíveis e soma Inteligência a Intuição e Percepção (já contabilizado).'],['Amarras Etéreas (Padrão, 5 PM)','Quatro laços de energia agarram uma criatura em alcance médio (Ref evita). Ela se livra com ação padrão e Atletismo; passando, destrói um laço, mais um para cada 5 pontos acima da CD. Cada laço tem Def 10, 10 PV, RD 5 e imunidade a dano mágico; destruídos todos, a magia termina. Pode gastar +2 PM para afetar +1 alvo (até 4).'],['Arma Mágica (Padrão, 10 PM)','Uma arma ao alcance de toque se torna mágica até o fim da cena: +3 em ataque e dano e +2d6 de fogo. Empunhando a arma, usa Inteligência no lugar de Força nos testes de ataque (ataque total +40).'],['Dissipar Magia (Padrão, 3 PM)','Criatura, objeto ou esfera de 3m em alcance médio, com teste de Misticismo: dissipa magias com CD menor que o teste. Contra item mágico, o transforma em mundano por 1d6 rodadas (Von anula).'],['Seta Infalível Daquele Professor Mequetrefe (Padrão, 7 PM)','Cinco lanças de energia distribuídas em até cinco criaturas em alcance médio: cada uma causa 1d8+1 de essência (uma delas recebe +4 na rolagem de dano).']],
   atrib:'For 2, Des 3, Con 2, Int 4, Sab 1, Car 0',per:'Atletismo +13, Intuição +16, Misticismo +15.',equip:'Espada longa certeira e precisa de adamante, cota de malha de mitral.',tes:'Nenhum.'},
  {n:'Aster Arelor, a Lâmina Celeste',nd:15,tipo:'Espírito (suraggel) Médio',lado:'Milícia',pg:40,
   desc:'Comandante suprema da Milícia e Conselheira da Luz. Mulher alta e atlética, de olhar que exala rigidez militar e passos leves; asas grandes e emplumadas saem de suas costas e seus olhos são dourados. Oficial desde antes da batalha contra o Dragão da Tormenta, foi a última a sair da cidade durante a evacuação. Rígida, mas justa, e leal a Vectora e ao seu senhor.',
   linhas:[['Iniciativa','+22'],['Percepção','+23 (visão no escuro)'],['Defesa','55'],['Fort','+17'],['Ref','+22'],['Von','+27'],['Resist.','Encantamentos +2'],['PV','700'],['PM','81'],['Deslocamento','9m (6q), voo 18m (12q)']],
   atq:['Corpo a Corpo: espada longa x3 +45 (4d10+30, 17, mais 2d8 de eletricidade).'],
   hab:[['Aura de Disciplina','Aura de 9m de raio: criaturas que começam o turno nela sofrem –5 em Enganação, Furtividade e Ladinagem; aliados de Aster na aura recebem +5 em testes de ataque e Vontade.'],['Golpe da Ascensão (Completa)','Aster voa ao redor de uma criatura Grande ou menor, que faz Fortitude (CD 45). Se falhar, é erguida por uma lufada de vento (desprevenida), enquanto Aster ataca com +2 na margem de ameaça, +1 no multiplicador de crítico e ignorando 20 pontos de redução de dano; por fim a criatura despenca (4d6 de impacto) e fica caída. Se passar, Aster ainda ataca, mas sem nenhum desses bônus. Recarga (movimento).'],['Graça Aérea','Se gastou uma ação de movimento se deslocando voando, +5 na Defesa e evasão aprimorada.'],['Olhar Dourado (Movimento)','Criatura em alcance médio sofre 6d12+6 de luz e fica cega por 1d4+1 rodadas (Fort CD 45 reduz para 1 rodada). Alternativa: efeito básico de Dissipar Magia apenas contra encantamento, ilusão ou trevas, com teste de Intuição contra a CD da magia.'],['Visão do Oficial','Visão Mística permanente com aprimoramento; soma Inteligência a Intuição e Percepção (já contabilizado).']],
   atrib:'For 4, Des 7, Con 5, Int 3, Sab 5, Car 5',per:'Acrobacia +22, Intuição +23, Misticismo +18, Nobreza +18.',equip:'Couraça defensiva e protetora, espada longa certeira, formidável e precisa de mitral.',tes:'Nenhum.'},
  {n:'Capanga',nd:7,tipo:'Humanoide Médio',lado:'Sangue Sombrio',pg:40,
   desc:'Capangas de expressão assustadora, com mantos de capuz e armas envenenadas e fortalecidas pela magia sombria de Zordoelaram; de todas as raças imaginíveis.',
   linhas:[['Iniciativa','+13'],['Percepção','+10'],['Defesa','32'],['Fort','+14'],['Ref','+19'],['Von','+8'],['PV','40'],['Deslocamento','12m (8q)']],
   atq:['Corpo a Corpo: duas adagas x2 +27 (2d6+15 mais veneno, 19).','À Distância: besta de repetição x2 +27 (2d8+15 mais veneno, 19).'],
   hab:[['Ataque Furtivo','+4d6.'],['Capuz das Profundezas (Livre)','Uma vez por cena, fica invisível por uma rodada.'],['Veneno','Peçonha comum (perde 1d12 PV).']],
   atrib:'For 2, Des 4, Con 1, Int 1, Sab 1, Car 0',per:'Acrobacia +13, Furtividade +13, Ladinagem +13.',equip:'Espada curta certeira, besta de repetição certeira, peçonha comum x6.',tes:'Nenhum.'},
  {n:'Executor',nd:10,tipo:'Humanoide Médio',lado:'Sangue Sombrio',pg:40,
   desc:'O assassino de elite da Sangue Sombrio.',
   linhas:[['Iniciativa','+18'],['Percepção','+13'],['Defesa','37'],['Fort','+16'],['Ref','+20'],['Von','+12'],['PV','66'],['Deslocamento','12m (8q)']],
   atq:['Corpo a Corpo: espada-gadanho x2 +35 (2d8+20 mais veneno, 18).'],
   hab:[['Ataque Furtivo Letal','+6d8. Pode fazer até dois ataques furtivos por rodada; sempre que rola 7 ou 8 em um dado de dano da habilidade, rola um dado extra.'],['Capuz das Profundezas (Livre)','Uma vez por cena, fica invisível por uma rodada.'],['Frasco de Sombras Drenantes (Padrão)','Uma vez por cena, atira um frasco em um ponto em alcance curto, liberando tentáculos de sombra. Ao usar, e de novo na rodada seguinte, criaturas a até 3m do ponto perdem 4d8+4 PV e ficam debilitadas (Fort CD 32 reduz para fraco). Não afeta membros da Sangue Sombrio.'],['Truque das Profundezas','Saca e guarda itens como ação livre. Uma vez por cena, se saca a espada-gadanho e a usa para atacar no mesmo turno, o oponente fica desprevenido contra esse ataque.'],['Veneno','Peçonha concentrada (perde 1d12 PV por rodada durante 3 rodadas; Fort CD 32 reduz para perder 1d12 PV).']],
   atrib:'For 4, Des 4, Con 1, Int 1, Sab 2, Car 0',per:'Acrobacia +15, Furtividade +15, Intimidação +13.',equip:'Espada-gadanho certeira e precisa, peçonha concentrada x3.',tes:'Nenhum.'},
  {n:'Zordoelaram',nd:18,tipo:'Morto-vivo Médio',lado:'Sangue Sombrio',pg:40,
   desc:'Lorde vampírico e chefão do crime astuto e cruel, de cabelos negros e longos e roupas de seda negra com joias caras. Aterrorizou o Reinado por séculos, até ser derrotado por aventureiros em meados dos anos 1200; fugiu para seu esconderijo, na montanha que Vectorius usaria para construir a cidade. Fala baixo e educadamente, sempre cercado de capangas e traficantes.',
   linhas:[['Iniciativa','+26'],['Percepção','+32 (visão no escuro)'],['Defesa','55'],['Fort','+19'],['Ref','+27'],['Von','+32'],['Resist.','Cura acelerada 20, RD 20/luz, encantamentos +5'],['PV','660'],['Deslocamento','18m (12q), escalar 18m (12q)']],
   atq:['Corpo a Corpo: espada longa x3 +49 (4d10+30, 16/x3, mais 4d10 de trevas) e garra +45 (4d6+30, mais 4d10 de trevas).'],
   hab:[['Dominação Vampírica (Padrão)','Humanoide em alcance curto fica confuso, enfeitiçado ou fascinado até o fim da cena, ou perde as memórias da última hora (à escolha; Von CD 49 evita). Uma criatura só é alvo uma vez por cena.'],['Drenar Sangue (Padrão)','Drena sangue de uma criatura viva agarrada: 6d10 de perfuração e recupera os mesmos PV. Quem morre assim se ergue como vampiro na noite seguinte, a menos que vença um teste de Vontade oposto contra Zordoelaram.'],['Forma de Morcego (Padrão)','Vira um morcego Minúsculo (+5 em Furtividade, –5 em manobras, voo 12m). Dura até ele querer ou até atacar, usar habilidade mágica ou sofrer dano.'],['Manipular as Sombras (Reação)','Uma vez por rodada, ao ser alvo de um efeito hostil, redireciona o efeito para outra criatura em alcance curto (Ref CD 49 evita).'],['Orgulho (Reação)','Uma vez por cena, ao fazer um teste de perícia soma o dobro do Carisma (+14).'],['Presença Majestosa (Reação)','Quem o ataca faz Vontade (CD 49) ou não consegue machucá-lo e perde a ação; quem passa fica imune até o fim da cena.'],['Sensibilidade ao Sol','Sob luz solar direta fica ofuscado e perde 6d10 PV por rodada.'],['Sombras Sedentas (Padrão)','Tentáculos em área de 6m de raio em alcance médio: perdem 10d10+10 PV (Fort CD 49 reduz à metade) e 6d8+6 PM (Von CD 49 reduz à metade). Recarga (usar Drenar Sangue).'],['Velocidade Ancestral','Uma vez por rodada, usa Dominação Vampírica, Drenar Sangue ou Sombras Sedentas como ação livre.'],['Visão da Verdade','Permanente, com modificadores de +10 em Percepção e Intuição.']],
   atrib:'For 6, Des 6, Con 4, Int 7, Sab 5, Car 7',per:'Diplomacia +24, Enganação +27, Furtividade +26, Intuição +32, Misticismo +24, Nobreza +24.',equip:'Armadura completa cravejada de gemas, delicada e selada de mitral, espada longa formidável, precisa, pungente e veloz de mitral.',tes:'Dobro.'}
 ],
 /* publicações com Vectora */
 biblio:[
  ['Tormenta20 (Jogo do Ano)','pp. 368–369 do livro básico'],
  ['Atlas de Arton','pp. 165–169: o livro definitivo sobre o universo de Tormenta aprofunda Vectora'],
  ['Só Aventuras','Seis aventuras para Tormenta20, incluindo "Sob os Céus de Vectora", ambientada no Mercado Voador'],
  ['Fim dos Tempos, Arco 2: Valkaria','A maior Jornada Heroica de Tormenta traz também uma aventura em Vectora'],
  ['Dragão Brasil 49 (1999)','Primeira aparição de Vectora, antes mesmo do cenário de Tormenta (DB 50)'],
  ['Vectora: o Mercado nas Nuvens (2006)','Pequeno suplemento para uma versão antiga de Tormenta, focado em Vectora']
 ]
};
})();
