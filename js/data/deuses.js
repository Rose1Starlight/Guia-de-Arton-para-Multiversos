/* =====================================================================
   DEUSES DE ARTON — Capítulo 1 "Campeões dos Deuses" (pp. 36–41):
   • Suraggel variantes: 22 heranças planares (substituem Luz Sagrada / Sombras Profanas)
   • Nova classe: Frade (características, habilidades de classe e poderes de frade)
   Carregado depois de catalogo.js / ameacas.js / atlas.js e antes de ordem.js.
   (Os poderes concedidos de Deuses de Arton, pp. 42–47, já estão no catálogo.)
   ===================================================================== */
(function(){
const LIV='Deuses de Arton';
const pg=n=>LIV+' p. '+n;
const NOTA=' (Substitui Luz Sagrada ou Sombras Profanas.)';
const jaTem=(t,s,n)=>CATALOGO.pod.some(x=>x.t===t&&x.s===s&&x.n===n);
const add=(t,s,pag,lista)=>lista.forEach(([n,e,c,d])=>{if(!jaTem(t,s,n))CATALOGO.pod.push({n,t,s,e,c,d,f:pg(pag)})});

/* ---------- Suraggel variantes (pp. 36–37) ---------- */
const H36=[
['Herança de Al-Gazara','passive',0,'Devido à presença do puro caos primordial de Nimb em seu sangue, você recebe +1 em um atributo aleatório.'],
['Herança de Arbória','passive',0,'Como parte do Grande Ciclo de Allihanna, você recebe a habilidade Forma Selvagem para uma única forma, escolhida entre Ágil, Sorrateira e Veloz. Caso adquira essa habilidade novamente, o custo dessa forma diminui em –1 PM.'],
['Herança de Chacina','passive',0,'Pela ferocidade de Megalokk, você recebe a habilidade Forma Selvagem para uma única forma, escolhida entre Feroz e Resistente. Caso adquira essa habilidade novamente, o custo dessa forma diminui em –1 PM.'],
['Herança de Deathok','',0,'A mudança constante faz parte de sua alma. Você recebe +2 em duas perícias a sua escolha. A cada manhã, você pode trocar essas perícias.'],
['Herança de Drashantyr','passive',0,'Graças ao poder elemental dos dragões, você recebe +1 PM e redução de ácido, eletricidade, fogo, frio, luz e trevas 5.'],
['Herança de Kundali','passive',0,'Pelo espírito protetor, mas também opressor, de Tauron, você recebe +2 na Defesa e em testes de manobras de combate.'],
['Herança de Magika','passive',0,'Você aprende e pode lançar uma magia arcana de 1º círculo a sua escolha (atributo-chave Inteligência ou Carisma, a sua escolha). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'],
['Herança de Nivenciuén','passive',0,'Mesmo que o Reino de Glórienn tenha sofrido um destino terrível, a antiga soberania élfica ainda permeia seu sangue. Você recebe +2 em Misticismo e uma habilidade racial dos elfos entre Graça de Glórienn e Sangue Mágico.'],
['Herança de Odisseia','passive',0,'Sua alma tocada por Valkaria está sempre preparada para problemas! Você recebe +2 em Iniciativa e Percepção, e sua capacidade de carga aumenta em 2 espaços.'],
['Herança de Ordine','passive',0,'As forças da lei e ordem de Khalmyr afetam suas ações. Você recebe +2 em Intuição, em Investigação e em testes sem rolagens de dados (ao escolher 0, 10 ou 20).'],
['Herança de Pelágia','',1,'Mesmo nas situações mais desesperadoras, seu espírito se mantém plácido e imperturbável como o próprio Oceano. Escolha três perícias. Com elas, você pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.'],
['Herança de Pyra','',2,'Em algum lugar dentro de você, sempre existe uma segunda chance. Quando faz um teste de resistência ou um teste de atributo para remover uma condição, você pode gastar 2 PM para rolá-lo novamente.'],
['Herança de Ramknal','',2,'Escolha duas perícias entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem. Quando faz um teste da perícia escolhida, você pode gastar 2 PM para receber +5 nesse teste.']
];
const H37=[
['Herança de Serena','passive',0,'Pela proteção de Marah, você recebe +2 na Defesa e em testes de resistência contra oponentes aos quais não tenha causado dano, perda de PV ou condições (exceto enfeitiçado, fascinado e pasmo) nessa cena.'],
['Herança de Skerry','',1,'Você carrega a força de criatividade. Quando faz um teste de Ofício, pode gastar 1 PM para ser treinado na perícia em questão ou para rolar dois dados e usar o melhor resultado.'],
['Herança de Solaris','passive',0,'Pelo poder de Azgher, durante o dia você recebe +1 em todos os testes de perícia. Se estiver diretamente sob a luz do sol, esse bônus aumenta para +2.'],
['Herança de Sombria','passive',0,'Pelo poder de Tenebra, durante a noite você recebe +1 em todos os testes de perícia. Se estiver num local sem nenhuma iluminação artificial (como tochas ou magia), esse bônus aumenta para +2.'],
['Herança de Sora','passive',0,'Os honrados espíritos ancestrais de Lin-Wu abençoam sua perseverança. Você recebe +2 em Nobreza, Vontade e em testes de perícia estendidos (incluindo contra perigos complexos).'],
['Herança de Terápolis','passive',0,'Você recebe +2 em Intuição e Vontade, e pode fazer testes dessas perícias contra ilusões automaticamente, sem precisar interagir com elas.'],
['Herança de Venomia','passive',0,'Ser escorregadio como Sszzaas faz parte de sua natureza, mesmo que você não goste disso. Você recebe +2 em Enganação e em testes para evitar manobras de combate e efeitos de movimento.'],
['Herança de Vitalia','passive',0,'A força da vida corre intensa em seu sangue. Você recebe +5 PV por patamar e sua recuperação de pontos de vida com descanso aumenta em uma categoria.'],
['Herança de Werra','passive',0,'Você possui um conhecimento intuitivo para armas. Você recebe +1 em testes de ataque com armas e proficiência com armas marciais ou com duas armas exóticas.']
];
const nota=l=>l.map(([n,e,c,d])=>[n,e,c,d+NOTA]);
add('racial','Suraggel',36,nota(H36));
add('racial','Suraggel',37,nota(H37));

/* ---------- Classe Frade (pp. 38–41) ---------- */
if(!CATALOGO.cls.some(c=>c.n==='Frade'))CATALOGO.cls.push({n:'Frade',pv:3,pm:6,np:4,
 in:'Religião (Sab) e Vontade (Sab), mais 4 a sua escolha entre Adestramento (Car), Atuação (Car), Conhecimento (Int), Cura (Sab), Diplomacia (Car), Fortitude (Con), Guerra (Int), Iniciativa (Des), Intimidação (Car), Intuição (Sab), Investigação (Int), Misticismo (Int), Ofício (Int), Percepção (Sab) e Nobreza (Int). Proficiências: nenhuma.'});

/* habilidades de classe */
add('ability','Frade',39,[
['Devoto Fiel (Frade)','passive',0,'Você se torna devoto de um deus maior. Veja as regras de devotos em Tormenta20, p. 96. Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um. Como alternativa, você pode cultuar o Panteão como um todo. Não recebe nenhum Poder Concedido, mas sua única obrigação e restrição é não usar armas cortantes ou perfurantes (porque derramam sangue, algo que frades do Panteão consideram proibido). Sua arma preferida é a maça e você pode canalizar energia positiva ou negativa a sua escolha (uma vez feita, essa escolha não pode ser mudada). Cultuar o Panteão conta como sua devoção. Dom da Ressurreição (Tormenta20, p. 133), originalmente limitado a clérigos, também pode ser escolhido por frades de Thyatis.'],
['Erudição','passive',0,'Quando faz um teste de perícia (exceto de ataque), você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Inteligência). Para cada PM que gastar, recebe +2 no teste.'],
['Magias (Frade)','passive',0,'Você pode lançar magias divinas de 1º círculo. A cada quatro níveis, pode lançar magias de um círculo maior (2º círculo no 5º nível, 3º círculo no 9º nível e assim por diante). Você começa com três magias de 1º círculo. A cada nível, aprende uma magia de qualquer círculo que possa lançar. Você pode lançar essas magias vestindo armaduras leves mas, se estiver usando armadura pesada, precisará fazer um teste de Misticismo como se fosse um conjurador arcano (veja “Armaduras e Magia Arcana”, em Tormenta20, p. 171). Seu atributo-chave para lançar magias é Sabedoria e você soma sua Sabedoria no seu total de PM. Veja o Capítulo 4 de Tormenta20 para as regras de magia.'],
['Versiculário','',0,'No 2º nível, você recebe um versiculário, um livro de anotações religiosas pessoais. Uma vez por dia, você pode gastar 1 hora estudando suas anotações no versiculário. Quando faz isso, escolha uma quantidade de magias igual à sua Inteligência (limitada pelo seu nível). Até o próximo dia, quando lança uma dessas magias, você recebe +1 PM para gastar em aprimoramentos. Se perder seu versiculário, você pode escrever outro com 1 semana de trabalho e o gasto de T$ 100.'],
['Poder de Frade','',0,'No 2º nível, e a cada nível seguinte, você escolhe um dos poderes de frade.'],
['Sacrários','',3,'Alguns poderes de frade são sacrários — uma área consagrada pelo poder divino. Esses poderes compartilham as seguintes regras. Criar um sacrário gasta uma ação padrão e 3 PM. Um sacrário ocupa uma esfera de 3m de raio em alcance curto. Um sacrário dura até o fim da cena, a menos que sua descrição diga o contrário. Você pode ter um número de sacrários ativos simultâneos igual à sua Sabedoria. Um sacrário não pode ser criado em uma área afetada por outro sacrário ou onde haja um símbolo visível de uma divindade diferente da sua. Para ser afetada, uma criatura precisa estar inteiramente dentro da área do sacrário.'],
['Dádiva da Fé','',0,'No 5º nível, você recebe Proteção Sagrada (se sua divindade canaliza energia positiva) ou Cólera Divina (se canaliza energia negativa).'],
['Proteção Sagrada','move',2,'Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem redução de dano igual à metade do total de PM gastos. (Dádiva da Fé, 5º nível — divindades que canalizam energia positiva.)'],
['Cólera Divina','move',2,'Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem um bônus em suas rolagens de dano igual à metade do total de PM gastos. (Dádiva da Fé, 5º nível — divindades que canalizam energia negativa.)'],
['Solo Santificado','passive',0,'No 20º nível, o raio de sua Dádiva da Fé muda para 30m e criaturas afetadas por ela também somam o bônus concedido pela habilidade na CD de suas próprias habilidades.']
]);

/* poderes de frade */
const P39=[
['Acelerar Sacrário','',2,'Quando cria um sacrário, você pode gastar +2 PM para criá-lo como uma ação de movimento (em vez de uma ação padrão). Pré-requisito: 5º nível de frade.'],
['Ampliar Sacrário','',0,'Você pode criar sacrários em alcance médio e eles passam a ocupar uma esfera de 6m de raio. Pré-requisito: 10º nível de frade.'],
['Aumento de Atributo','',0,'Você recebe +1 em um atributo. Você pode escolher este poder várias vezes, mas apenas uma vez por patamar para um mesmo atributo.'],
['Autoridade Eclesiástica','',0,'Você possui uma posição formal em uma igreja reconhecida pelos outros membros de sua fé. Os efeitos deste poder variam de acordo com sua divindade (veja a p. 22). Pré-requisitos: 5º nível de frade, devoto de um deus maior.']
];
const P40=[
['Bênção Fortalecedora','',0,'Quando você lança Bênção, os aliados abençoados recebem uma quantidade de PV temporários igual a 5 vezes o bônus em testes de ataque fornecido pela magia. Esses PV temporários duram enquanto a magia durar. Pré-requisito: Bênção.'],
['Canto Monástico','action',1,'Você pode gastar uma ação padrão e 1 PM para entoar um cântico religioso. Faça um teste de Atuação para ajudar (Tormenta20, p. 221). Seus aliados em alcance curto recebem um bônus igual ao bônus de ajuda em um teste de perícia feito até o fim da cena ou na CD para resistir a uma de suas habilidades usada até o fim da cena. Pré-requisito: treinado em Atuação.'],
['Comunhão Vital','',2,'Quando lança uma magia que cure uma criatura, você pode pagar +2 PM para que outra criatura em alcance curto (incluindo você mesmo) recupere uma quantidade de pontos de vida igual à metade dos PV da cura original.'],
['Copista','',0,'Você pode criar pergaminhos, como se tivesse o poder Escrever Pergaminho. Se tiver ambos, pode fabricar o dobro de pergaminhos ao mesmo tempo (pagando o custo de matéria-prima de ambos). Pré-requisito: treinado em Ofício (escriba).'],
['Conhecimento Mágico','',0,'Você aprende duas magias de qualquer círculo que possa lançar. Você pode escolher este poder quantas vezes quiser.'],
['Cozinheiro da Abadia','',0,'Quando prepara um prato especial, você pode combinar os efeitos de dois pratos. Você faz apenas um teste de Ofício, mas paga o custo de ambos. Pré-requisito: treinado em Ofício (cozinheiro).'],
['Estudante Diligente','',0,'No começo do dia você pode escolher uma perícia em que não seja treinado. Se fizer isso, até o fim do dia você sofre uma penalidade de –2 PM, mas pode fazer testes da perícia escolhida como se fosse treinado nela.'],
['Fé e Razão','',0,'Quando usa uma habilidade de frade, você pode gastar uma quantidade de PM limitada por sua Inteligência. Se fizer isso, a CD dessa habilidade aumenta em +1 por PM gasto.'],
['Mago Branco','passive',0,'Suas magias de cura de luz custam –1 PM e curam +1 PV por dado de cura. Pré-requisito: 3º nível de frade.'],
['Memorizar Liturgia','hour',0,'Uma vez por dia, você pode gastar 1 hora de estudo e um número de pergaminhos que contenham magias divinas igual ou menor que sua Inteligência. Até o fim do dia, você pode lançar as magias contidas nesses pergaminhos como se as conhecesse ou, se já conhecia a magia, você soma sua Inteligência no limite de PM para lançá-la. Pré-requisitos: Copista, 8º nível de frade.'],
['Ofício do Mosteiro','',0,'Você pode fabricar itens de vestuário com Ofício (artesão) e pode usar essa perícia para fabricar itens com uma melhoria. Pré-requisito: treinado em Ofício (artesão).'],
['Psicografia','',0,'Seus textos recebem inspiração divina. Você pode fabricar pergaminhos de qualquer magia divina (mesmo uma que não conheça) de quaisquer círculos a que tenha acesso. A CD para fabricar um desses pergaminhos aumenta em +5. Pré-requisitos: Copista, 5º nível de frade.'],
['Sacrário da Erudição','action',3,'Quando lançam magias a partir de pergaminhos, você e seus aliados dentro do sacrário recebem +1 PM para gastar em aprimoramentos (mesmo que não conheçam a magia).'],
['Sacrário da Misericórdia','action',3,'No início dos seus turnos, cada criatura a sua escolha dentro do sacrário recupera uma quantidade de PV igual a 5 + sua Sabedoria. Este sacrário tem duração sustentada. Pré-requisito: 5º nível de frade.']
];
const P41=[
['Sacrário da Resiliência','action',3,'Você e seus aliados dentro do sacrário recebem +2 em testes de resistência e na Defesa. Quando cria este sacrário, você pode gastar mais PM para fortalecer seu efeito; para cada 2 PM adicionais gastos, o bônus concedido pelo sacrário aumenta em +1 (bônus máximo limitado pelo círculo máximo de magias que você pode lançar). Pré-requisito: 5º nível de frade.'],
['Sacrário da Solenidade','action',3,'Criaturas dentro da área ficam sob condição terrível para lançar magias e sofrem –2 na Defesa. Quando cria este sacrário você pode gastar mais PM para fortalecer seu efeito; para cada 2 PM adicionais gastos, a penalidade causada pelo sacrário aumenta em 1 (penalidade máxima limitada pelo círculo máximo de magias que você pode lançar).'],
['Sacrário da Verdade','action',3,'Sempre que uma criatura na área passa em um teste de Acrobacia, Enganação, Furtividade ou Ladinagem, ou acerta um ataque contra uma criatura sob efeito de uma ou mais condições, ela sofre 2d6 pontos de dano psíquico por círculo de magia a que você tem acesso.'],
['Sacrário das Sombras','action',3,'A área do sacrário é coberta por sombras; criaturas dentro dela recebem camuflagem leve e, se forem mortos-vivos, também recebem +2 na Defesa e em testes de perícia.'],
['Sacrário do Compartilhamento','action',3,'Este sacrário tem duração sustentada. Quando lança uma magia de 1º ou 2º círculo que tenha apenas você como alvo, se estiver em alcance curto deste sacrário você pode gastar 2 PM para que um aliado dentro dele receba o efeito básico dessa magia. Pré-requisito: 7º nível de frade.'],
['Sacrário do Ocaso','action',3,'Este sacrário é criado com 60 pontos de ocaso. No início de seus turnos, o sacrário perde 1d10 pontos de ocaso, e cada criatura dentro dele perde esse valor em PV. A perda de PV aumenta em +1d10 para cada círculo de magia que você possa lançar além do 1º. Quando cria o sacrário, você pode gastar mais PM para fortalecer seu efeito; para cada PM adicional gasto, o sacrário é criado com +20 pontos de ocaso. O sacrário desaparece quando seus pontos de ocaso terminam.'],
['Sermão da Celeridade','',5,'Uma vez por rodada, você pode gastar 5 PM para fazer um aliado em alcance curto ganhar uma ação padrão adicional no próximo turno dele. Você só pode usar esta habilidade uma vez por cena em cada aliado. Pré-requisito: 8º nível de frade.'],
['Sermão da Égide','action',3,'Você pode gastar uma ação padrão e 3 PM para orar por proteção para uma criatura em alcance curto. Até o seu próximo turno, quando essa criatura sofrer dano, ela pode gastar essa proteção para reduzir esse dano à metade.'],
['Teologia Aplicada','',1,'Escolha duas perícias. Quando faz um teste de uma dessas perícias (exceto testes de ataque), você pode gastar 1 PM para rolar novamente esse teste, usando Religião. Você pode escolher este poder outras vezes para perícias diferentes.'],
['Transferir Sacrário','move',1,'Você pode gastar uma ação de movimento e 1 PM para transferir um de seus sacrários no alcance em que você pode criá-lo para outro ponto no mesmo alcance.'],
['Zelador dos Vinhedos','',0,'Você pode usar Ofício (cozinheiro) para preparar poções de magias que você conheça e cujo alvo seja 1 criatura. As poções tomam a forma de bebidas e seguem as regras desses itens (Heróis de Arton, Capítulo 3), exceto que ingeri-las é uma ação padrão. A bebida pode ser comum ou especial. No segundo caso, a CD para fabricá-la aumenta em +5 e o custo aumenta conforme a bebida especial, mas consumi-la gera ambos os efeitos (da poção e da bebida especial). Pré-requisito: treinado em Ofício (cozinheiro).']
];
add('classe','Frade',39,P39);
add('classe','Frade',40,P40);
add('classe','Frade',41,P41);
})();
