/* =====================================================================
   DEUSES MENORES DE ARTON — Guia de Deuses Menores (Tormenta20)
   • 60 divindades menores e seus poderes concedidos (entram no catálogo como t:'concedido')
   • DEUSES_LISTA: lista usada no campo Divindade da ficha (Panteão + maiores + menores)
   Carregado depois de catalogo.js / deuses.js e antes de ordem.js.
   ===================================================================== */
(function(){
const PODERES=[
{
"n": "Espadachim Divino",
"t": "concedido",
"s": "A Espada-Deus",
"e": "passive",
"c": 0,
"d": "Você recebe +1 nas rolagens de dano e na margem de ameaça com espadas e, para você, todas as espadas marciais são armas simples.",
"f": "Guia de Deuses Menores"
},
{
"n": "Espírito da Alcateia",
"t": "concedido",
"s": "Akok",
"e": "passive",
"c": 0,
"d": "Você pode se comunicar livremente com todos os tipos de cães e lobos, como se estivesse sob efeito da magia Voz Divina. Além disso, quando ataca um inimigo que você esteja flanqueando, você recebe +2 na rolagem de dano.",
"f": "Guia de Deuses Menores"
},
{
"n": "Força das Montanhas",
"t": "concedido",
"s": "Altair",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar a magia Primor Atlético. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Inspiração Concedida",
"t": "concedido",
"s": "Anilatir",
"e": "",
"c": 2,
"d": "Você pode gastar 2 PM para evocar o poder da criatividade. Até o fim da cena, sempre que fizer um teste de perícia, você recebe um bônus cumulativo de +1 nesse teste (ou seja, +1 no primeiro teste, +2 no segundo teste, +3 no terceiro e assim por diante). Esse bônus dura até o fim da cena ou até você fazer um teste de uma perícia que já tenha usado nesta cena.",
"f": "Guia de Deuses Menores"
},
{
"n": "Chamado da Colmeia",
"t": "concedido",
"s": "Apis",
"e": "action",
"c": 1,
"d": "Você pode gastar 1 PM e uma ação padrão para invocar um enxame de abelhas Médio com duração sustentada, que surge em um espaço a sua escolha em alcance médio. O enxame pode passar pelo espaço de outras criaturas e não impede que outras criaturas entrem no espaço dele. No final de seus turnos, o enxame causa 2d6 pontos de dano de perfuração a qualquer criatura em seu espaço (Fortitude CD Sab reduz à metade). Você pode gastar uma ação de movimento para mover o enxame 12m. A cada patamar além de iniciante, você pode gastar +1 PM quando invoca o enxame para aumentar seu dano em +2d6.",
"f": "Guia de Deuses Menores"
},
{
"n": "Poder da Amizade",
"t": "concedido",
"s": "Artaphan",
"e": "passive",
"c": 0,
"d": "Escolha um personagem para ser seu melhor amigo. Se estiver em alcance médio dele e vocês puderem, pelo menos, trocar olhares, você recebe +1 em todos os testes de perícia. Entretanto, se ele morrer, seus pontos de mana máximos diminuem em 1 por nível até o fim da aventura. Se perder seu melhor amigo, você pode escolher outro entre os demais personagens no início da próxima aventura.",
"f": "Guia de Deuses Menores"
},
{
"n": "Canção dos Mares",
"t": "concedido",
"s": "Ayllana",
"e": "",
"c": 0,
"d": "Você adquire a habilidade Canção dos Mares das sereias/tritões (Tormenta20, p. 30). Se já tiver essa habilidade, você pode escolher as mesmas magias novamente para diminuir seu custo.",
"f": "Guia de Deuses Menores"
},
{
"n": "Bênção do Frio",
"t": "concedido",
"s": "Beluhga",
"e": "action",
"c": 1,
"d": "Você recebe redução de frio 5 e pode gastar uma ação padrão e 1 PM para soprar um dardo gélido. Todas as criaturas em uma esfera de 3m em alcance curto sofrem 2d12 pontos de dano de frio e ficam lentas por 1d4 rodadas (Ref CD Sab reduz à metade e evita a condição).",
"f": "Guia de Deuses Menores"
},
{
"n": "Investida Tempestade",
"t": "concedido",
"s": "Benthos",
"e": "",
"c": 2,
"d": "Quando faz uma investida, você pode gastar 2 PM para cobrir seu corpo com eletricidade. Se fizer isso, seu ataque causa +2d8 pontos de dano de eletricidade. Além disso, criaturas adjacentes ao caminho que você percorre na investida sofrem 2d8 pontos de dano de eletricidade e ficam ofuscadas por 1 rodada (Ref CD Sab reduz à metade e evita a condição).",
"f": "Guia de Deuses Menores"
},
{
"n": "Olhos do Vigia",
"t": "concedido",
"s": "Betsumial",
"e": "passive",
"c": 0,
"d": "Você recebe +2 em Percepção, não fica surpreendido e desprevenido contra inimigos que não possa perceber e, sempre que erra um ataque devido a camuflagem, pode rolar mais uma vez o dado da chance de falha.",
"f": "Guia de Deuses Menores"
},
{
"n": "Máscara Mística",
"t": "concedido",
"s": "Blinar",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar a magia Disfarce Ilusório (atributo-chave Carisma). Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Pureza Corporal",
"t": "concedido",
"s": "Caerdellach",
"e": "move",
"c": 1,
"d": "Você pode gastar uma ação de movimento e 1 PM para cobrir sua mão com luz e tocar uma criatura em alcance corpo a corpo. A criatura recupera 2d4+2 PV. Além disso, se aprender a magia Purificação, o custo dela diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Dom de Armadilheiro",
"t": "concedido",
"s": "Canastra",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar a magia Conjurar Armadilha (Heróis de Arton, p. 252). Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Canção Divina",
"t": "concedido",
"s": "Canora",
"e": "passive",
"c": 0,
"d": "Você pode usar Sabedoria para Atuação (em vez de Carisma) e como atributo-chave de suas magias de bardo (se as tiver). Além disso, aprende e pode lançar a magia Despedaçar. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Disparo Sublime",
"t": "concedido",
"s": "Cette",
"e": "move",
"c": 3,
"d": "Você pode gastar uma ação de movimento e 3 PM para fazer um teste de Percepção (CD igual à Defesa da criatura) contra uma criatura em alcance médio. Se passar no teste e acertar um ataque com arco contra o alvo na mesma rodada, esse ataque é um acerto crítico automático. Se for o paladino de Cette, você pode usar Golpe Divino com ataques com arco.",
"f": "Guia de Deuses Menores"
},
{
"n": "Jogada Decisiva",
"t": "concedido",
"s": "Champarr",
"e": "",
"c": 3,
"d": "Uma vez por dia, quando faz um teste, você pode gastar 3 PM para somar seu nível de personagem no teste.",
"f": "Guia de Deuses Menores"
},
{
"n": "Selo Impedidor",
"t": "concedido",
"s": "Dahriol",
"e": "action",
"c": 3,
"d": "Você pode gastar uma ação padrão e 3 PM para impedir uma criatura em alcance curto de usar uma habilidade a sua escolha até o fim da cena (Von CD Sab evita). Você só pode escolher uma habilidade que tenha visto a criatura usar ou que tenha identificado com um teste de perícia (como um teste de Misticismo para identificar criatura). Você não pode escolher a habilidade Magias (ou habilidades equivalentes), mas pode escolher uma magia específica. Uma mesma criatura só pode ser afetada por este poder uma vez por cena.",
"f": "Guia de Deuses Menores"
},
{
"n": "Um Contra Um",
"t": "concedido",
"s": "Drumak",
"e": "",
"c": 1,
"d": "Você pode gastar 1 PM para escolher um oponente em alcance curto e receber +1 em testes de ataque e na margem de ameaça contra ele até o fim da cena. Se atacar outro oponente, o bônus termina.",
"f": "Guia de Deuses Menores"
},
{
"n": "Armas e Espólios",
"t": "concedido",
"s": "Dunsark",
"e": "passive",
"c": 0,
"d": "Você recebe uma proficiência a sua escolha entre armaduras pesadas, armas de fogo, armas marciais ou escudos. Se já tiver proficiência com armas marciais, pode escolher armas exóticas. Além disso, quando rolar na tabela de TESOURO POR NÍVEL DE DESAFIO (Tormenta20, p. 328), você pode rolar duas vezes para cada coluna apropriada e escolher entre os dois resultados.",
"f": "Guia de Deuses Menores"
},
{
"n": "Vanglória",
"t": "concedido",
"s": "Elrophin",
"e": "",
"c": 2,
"d": "Uma vez por cena, quando faz um teste de perícia, você pode gastar 2 PM para somar +1d6 como um bônus no teste. Se rolar o valor máximo nesse dado de bônus, role um segundo d6 e adicione ao resultado. Você não pode usar esta habilidade em testes de ataque.",
"f": "Guia de Deuses Menores"
},
{
"n": "Olhar Atordoante",
"t": "concedido",
"s": "Escamandra",
"e": "move",
"c": 1,
"d": "Você pode gastar uma ação de movimento e 1 PM para forçar uma criatura em alcance curto a fazer um teste de Fortitude (CD Car). Se falhar, a criatura fica atordoada por 1 rodada (apenas uma vez por cena). Se você já tiver esta habilidade, em vez disso seu alcance aumenta em um passo (de curto para médio, de médio para longo) e a CD para resistir a ela aumenta em +2.",
"f": "Guia de Deuses Menores"
},
{
"n": "Toque de Esmeralda",
"t": "concedido",
"s": "Esmeralda",
"e": "",
"c": 0,
"d": "Você pode lançar Transmutar Objetos como uma magia divina (atributo-chave Sabedoria). Caso aprenda essa magia novamente, seu custo diminui em −1 PM. Se você usar a magia em uma joia ou um item que queira transformar em uma joia, seu custo diminui em −1 PM (cumulativo com outras reduções).",
"f": "Guia de Deuses Menores"
},
{
"n": "Na Ponta da Língua",
"t": "concedido",
"s": "Garanaam",
"e": "",
"c": 2,
"d": "Sempre que fizer um teste de Vontade para resistir a uma habilidade de uma criatura inteligente (Int −3 ou maior), você pode gastar 2 PM para propor uma charada à ela. Faça um teste de Enganação, oposto pelo Conhecimento ou Intuição da criatura. Se você vencer o teste, passa automaticamente no teste de Vontade. Caso contrário, faça o teste de Vontade normalmente.",
"f": "Guia de Deuses Menores"
},
{
"n": "Pólvora Sagrada",
"t": "concedido",
"s": "Garth",
"e": "move",
"c": 2,
"d": "Você recebe proficiência com armas de fogo. Além disso, pode gastar uma ação de movimento e 2 PM para abençoar até 10 balas. Até o fim da cena, ataques com armas de fogo usando essa munição recebem +1 na margem de ameaça e causam +2 pontos de dano.",
"f": "Guia de Deuses Menores"
},
{
"n": "Amor ao Machado",
"t": "concedido",
"s": "Goharom",
"e": "action",
"c": 3,
"d": "Você pode gastar uma ação padrão e 3 PM para tocar um machado e colocar nele um encanto de arma a sua escolha. O encanto não pode ter pré-requisitos e dura até o fim da cena ou até você usar este poder novamente.",
"f": "Guia de Deuses Menores"
},
{
"n": "Âmago de Escultor",
"t": "concedido",
"s": "Granto",
"e": "passive",
"c": 0,
"d": "Você recebe +2 em testes de perícia relacionados a rochas (como investigar uma caverna, esculpir uma estátua de mármore ou atacar uma gárgula). Além disso, você sabe identificar quando uma aparente estátua se trata de uma criatura petrificada, construto, gárgula ou qualquer criatura semelhante.",
"f": "Guia de Deuses Menores"
},
{
"n": "Igual ao Lar",
"t": "concedido",
"s": "Gratissa",
"e": "minute",
"c": 0,
"d": "Uma vez por dia, você pode gastar alguns minutos para transformar um espaço de descanso em um lar provisório por um dia. Todas as criaturas que descansarem nesse local recuperam seu nível em pontos de vida ou pontos de mana (a escolha da criatura) e, enquanto estiverem nesse lar, recebem +1 em testes de perícias.",
"f": "Guia de Deuses Menores"
},
{
"n": "Ginete Altivo",
"t": "concedido",
"s": "Hippion",
"e": "passive",
"c": 0,
"d": "Enquanto está montado sobre um cavalo, você recebe +2 em testes de ataque e em Cavalgar. Além disso, você passa automaticamente em testes de Cavalgar para não cair do cavalo quando sofre dano e não sofre penalidades para atacar à distância ou lançar magias quando montado em cavalos. Este poder conta como o poder Ginete para efeitos de pré-requisitos de outras habilidades. Se você é um centauro, os benefícios deste poder mudam para: +2 em testes de ataque e rolagens de dano com investidas, não sofre −2 na Defesa quando faz uma investida e pode fazer investidas em terreno difícil.",
"f": "Guia de Deuses Menores"
},
{
"n": "Selvageria Marcial",
"t": "concedido",
"s": "Hurlaagh",
"e": "passive",
"c": 0,
"d": "Você pode usar Sobrevivência no lugar de Guerra. Além disso, você se torna treinado em Guerra. Caso já seja treinado, em vez disso recebe +2 em testes dessa perícia. Além disso, na primeira vez em cada cena em que passa em um teste para analisar terreno, além das vantagens descobertas, você fornece um bônus de +1 em testes de ataque e rolagens de dano de seus aliados em alcance curto por 1 rodada.",
"f": "Guia de Deuses Menores"
},
{
"n": "Alcançar os Céus",
"t": "concedido",
"s": "Hydora",
"e": "",
"c": 1,
"d": "Você pode gastar uma quantidade de PM limitada por sua Sabedoria (mínimo de 1) para receber deslocamento de voo até o fim do seu turno. Esse deslocamento é igual a 12m, +3m para cada PM gasto além do primeiro.",
"f": "Guia de Deuses Menores"
},
{
"n": "Salto Anurídeo",
"t": "concedido",
"s": "Inghlblhpholstgt",
"e": "move",
"c": 2,
"d": "Você pode gastar uma ação de movimento e 2 PM para saltar 9m em qualquer direção. Se terminar o salto em alcance corpo a corpo de uma criatura e atacá-la no mesmo turno, você recebe os benefícios e as penalidades de uma investida e sua arma causa um dado extra de dano do mesmo tipo durante esse ataque. Você pode aprender Primor Atlético como uma magia divina. Se fizer isso, o custo dela diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Fisgar Corações",
"t": "concedido",
"s": "Irione",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar a magia Enfeitiçar (atributo-chave Carisma) usando apenas concentração, sem necessidade de gestos ou palavras (como se sob efeito do poder Magia Discreta). Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Etiqueta a Toda Hora",
"t": "concedido",
"s": "Jandra",
"e": "move",
"c": 1,
"d": "Uma vez por cena, você pode gastar uma ação de movimento e 1 PM para fazer um teste de Nobreza para ajudar. Cada aliado em alcance curto pode usar o bônus de ajuda fornecido por este teste em um de seus testes de perícia feito até o fim da cena.",
"f": "Guia de Deuses Menores"
},
{
"n": "Manutenção Sagrada",
"t": "concedido",
"s": "Klangor",
"e": "minute",
"c": 0,
"d": "Uma vez por dia, você pode gastar 10 minutos ajustando sua própria armadura. Faça um teste de Ofício (armeiro) para ajudar. Enquanto estiver trajando esta armadura, você recebe um bônus na Defesa igual ao bônus de ajuda fornecido pelo teste. Entretanto, a cada vez que for atingido por um ataque, esse bônus diminui em 1 (até um mínimo de 0).",
"f": "Guia de Deuses Menores"
},
{
"n": "Alma em Erupção",
"t": "concedido",
"s": "Kurur Lianth",
"e": "passive",
"c": 0,
"d": "Você recebe redução de fogo 10 e, quando causa dano, pode sacrificar 2 pontos de vida (exceto PV temporários) para causar +1d6 pontos de dano de fogo.",
"f": "Guia de Deuses Menores"
},
{
"n": "Pé na Estrada",
"t": "concedido",
"s": "Laan",
"e": "",
"c": 3,
"d": "Você pode gastar 3 PM para fornecer o dom da caminhada a criaturas escolhidas em alcance curto. Até o fim da cena, as criaturas afetadas recebem +3m em deslocamento e passam automaticamente em testes de Fortitude para marcha forçada (Tormenta20, p. 270).",
"f": "Guia de Deuses Menores"
},
{
"n": "Furacão de Lâminas",
"t": "concedido",
"s": "Lamashtu",
"e": "",
"c": 2,
"d": "Quando erra um ataque corpo a corpo, você pode gastar 2 PM para repetir esse ataque contra outra criatura ao seu alcance.",
"f": "Guia de Deuses Menores"
},
{
"n": "Passo do Caçador",
"t": "concedido",
"s": "Lupan",
"e": "passive",
"c": 0,
"d": "Você recebe +2 em Sobrevivência e soma sua Sabedoria em Furtividade. Além disso, contra criaturas desprevenidas ou surpreendidas, seus ataques causam +1d6 pontos de dano.",
"f": "Guia de Deuses Menores"
},
{
"n": "Toque Pestilento",
"t": "concedido",
"s": "Luvithy",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Infligir Ferimentos e, quando usa essa magia, se o alvo falhar no teste de resistência, ele também é exposto à doença maldição pegajosa (Tormenta20, p. 318). Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Mar Aberto",
"t": "concedido",
"s": "Marina",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Caminhos da Natureza. Você só pode lançar essa magia em ambientes aquáticos, mas pode aplicar seu bônus em deslocamento em qualquer embarcação em que esteja. Caso aprenda novamente essa magia, pode usá-la em qualquer ambiente e seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Sombras Venenosas",
"t": "concedido",
"s": "Mzzileyn",
"e": "move",
"c": 1,
"d": "Você pode gastar uma ação de movimento e 1 PM para envenenar uma arma que esteja usando. A arma causa perda de 1d12 PV por veneno. O veneno dura até você acertar um ataque ou até o fim da cena (o que acontecer primeiro). Além disso, se estiver em uma área de escuridão, a CD para resistir aos seus venenos aumenta em +2 e a perda de vida deles aumenta em +2 por dado.",
"f": "Guia de Deuses Menores"
},
{
"n": "Cauda de Água Doce",
"t": "concedido",
"s": "Nerelim",
"e": "passive",
"c": 0,
"d": "Você pode respirar debaixo d'água e, quando está submerso, pode transformar suas pernas em uma cauda que fornece deslocamento de natação 12m. Se já faz isso (como pela habilidade Transformação Anfíbia) ou se já possui deslocamento de natação, em vez disso ele aumenta em +6m.",
"f": "Guia de Deuses Menores"
},
{
"n": "Sono Reparador",
"t": "concedido",
"s": "Neruíte",
"e": "",
"c": 0,
"d": "Se descansar (dormindo) em condições normais ou melhores, você pode melhorar sua recuperação de PV ou PM em um passo. Alternativamente, você pode ter um sonho inspirador: você recebe +1d6 em um teste de perícia a sua escolha realizado até o fim do dia.",
"f": "Guia de Deuses Menores"
},
{
"n": "Proteção do Cristal",
"t": "concedido",
"s": "O Deus Cristal de Urielka",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Proteção Divina. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Manha da Cidade",
"t": "concedido",
"s": "O Deus das Cidades",
"e": "passive",
"c": 0,
"d": "Quando está em uma comunidade, você soma sua Sabedoria (mínimo de 1) em testes de Conhecimento, Investigação, Ladinagem e Nobreza, e pode fazer testes dessas perícias mesmo sem ser treinado. Além disso, em comunidades pode fazer testes para interrogar sem precisar falar com pessoas ou gastar tibares, questionando a própria cidade.",
"f": "Guia de Deuses Menores"
},
{
"n": "Medo Verdadeiro",
"t": "concedido",
"s": "O Deus do Medo",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Amedrontar. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Resistência Submarina",
"t": "concedido",
"s": "Piscigeros",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Suporte Ambiental. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Artista das Armas",
"t": "concedido",
"s": "Rhond",
"e": "",
"c": 0,
"d": "Você aprende e pode lançar Arma Mágica. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Inimigo dos Deuses",
"t": "concedido",
"s": "Sartan",
"e": "passive",
"c": 0,
"d": "Você recebe resistência a magia divina +5 e, contra devotos de outros deuses, a CD de suas habilidades aumenta em +2.",
"f": "Guia de Deuses Menores"
},
{
"n": "Ego",
"t": "concedido",
"s": "Sckhar",
"e": "",
"c": 1,
"d": "Quando faz um teste, você pode gastar 1 PM para receber +5 nesse teste. Se fizer isso e falhar no teste, até o fim da cena você sofre uma penalidade de −2 em testes e não pode usar este poder.",
"f": "Guia de Deuses Menores"
},
{
"n": "Alimento da Alma",
"t": "concedido",
"s": "Sunnary",
"e": "",
"c": 0,
"d": "Você recebe treinamento em Ofício (cozinheiro) e aprende e pode lançar Abençoar Alimentos. Caso aprenda novamente essa magia, seu custo diminui em −1 PM.",
"f": "Guia de Deuses Menores"
},
{
"n": "Casco de Tartaruga",
"t": "concedido",
"s": "Tamagrah",
"e": "reaction",
"c": 2,
"d": "Uma vez por rodada, quando sofre dano, você pode gastar 2 PM para receber RD 20 contra esse dano.",
"f": "Guia de Deuses Menores"
},
{
"n": "Despertar do Gigante",
"t": "concedido",
"s": "Teldiskan",
"e": "action",
"c": 3,
"d": "Você pode gastar uma ação padrão e 3 PM para se tornar fisicamente mais imponente. Até o fim da cena você recebe +1 em Força e é considerado uma categoria de tamanho maior para modificadores de manobra de combate.",
"f": "Guia de Deuses Menores"
},
{
"n": "Arsenal do Oceano",
"t": "concedido",
"s": "Tessalus",
"e": "passive",
"c": 0,
"d": "Você recebe proficiência em tridente e recebe +1 na margem de ameaça com essa arma. Se já for proficiente em tridente, seu dano aumenta em um passo.",
"f": "Guia de Deuses Menores"
},
{
"n": "Véu de Toris",
"t": "concedido",
"s": "Toris",
"e": "passive",
"c": 0,
"d": "Você recebe +5 em Furtividade e não sofre penalidade de armadura em testes dessa perícia. Além disso, você sempre sabe em que direção está Jallar, sendo capaz de encontrar o pequeno reino mesmo com a magia de proteção contra detecção invocada pela deusa.",
"f": "Guia de Deuses Menores"
},
{
"n": "Revoada de Texugos",
"t": "concedido",
"s": "Tukala",
"e": "action",
"c": 3,
"d": "Você pode gastar uma ação padrão e 3 PM para invocar uma revoada de 1d4+1 texugos alados espirituais que ficam ao seu redor até o fim da cena. Enquanto estiverem ao seu redor, os texugos fornecem +2 em rolagens de dano corpo a corpo e na Defesa. Além disso, quando sofre dano, você pode “gastar” um dos texugos alados para receber RD 5 contra esse dano.",
"f": "Guia de Deuses Menores"
},
{
"n": "Trilhas das Árvores Antigas",
"t": "concedido",
"s": "Ur",
"e": "",
"c": 1,
"d": "Uma vez por rodada, você pode gastar 1 PM para entrar em uma árvore adjacente de tamanho igual ou maior que o seu e sair em outra árvore em alcance longo (também de tamanho igual ou maior que o seu). Você não precisa de linha de visão para a árvore de saída, mas deve estar ciente de sua existência. Você pode usar este poder como parte de uma ação para movimentar-se.",
"f": "Guia de Deuses Menores"
},
{
"n": "Oprimir Escolhas",
"t": "concedido",
"s": "Yasshara",
"e": "",
"c": 3,
"d": "Quando uma criatura em alcance curto faz um teste de perícia, você pode gastar 3 PM para forçar essa criatura a escolher 10 nesse teste (mesmo que isso não seja possível). A criatura tem direito a um teste de Vontade (CD Sab) para resistir a esse efeito. Você só pode usar este poder uma vez por criatura em cada cena.",
"f": "Guia de Deuses Menores"
},
{
"n": "Natureza Gloriosa",
"t": "concedido",
"s": "Zadbblein",
"e": "full",
"c": 3,
"d": "Você pode gastar uma ação completa e 3 PM para que uma parte de seu corpo assuma uma forma animalesca até o fim da cena. Quando faz isso, você recebe dois benefícios a sua escolha entre os seguintes: uma arma natural à sua escolha; +1 passo de dano em uma de suas armas naturais; +2 na Defesa; +3m de deslocamento; deslocamento de natação 9m; faro; ou +2 em Atletismo e Fortitude.",
"f": "Guia de Deuses Menores"
},
{
"n": "Irmão da Coragem",
"t": "concedido",
"s": "Zakharov",
"e": "passive",
"c": 0,
"d": "Você se torna imune a medo (se já for imune, em vez disso recebe +2 em Vontade). Além disso, uma vez por cena envolvendo um perigo, você pode gastar 2 PM para substituir um teste de perícia por um teste de Vontade.",
"f": "Guia de Deuses Menores"
}
];
const jaTem=n=>CATALOGO.pod.some(x=>x.t==='concedido'&&x.n===n);
PODERES.forEach(p=>{if(!jaTem(p.n))CATALOGO.pod.push(p)});
window.DEUSES_LISTA={
 panteao:'Panteão',
 maiores:["Aharadak", "Allihanna", "Arsenal", "Azgher", "Hyninn", "Kallyadranoch", "Khalmyr", "Lena", "Lin-Wu", "Marah", "Megalokk", "Nimb", "Oceano", "Sszzaas", "Tanna-Toh", "Tenebra", "Thwor", "Thyatis", "Valkaria", "Wynna"],
 menores:["A Espada-Deus", "Akok", "Altair", "Anilatir", "Apis", "Artaphan", "Ayllana", "Beluhga", "Benthos", "Betsumial", "Blinar", "Caerdellach", "Canastra", "Canora", "Cette", "Champarr", "Dahriol", "Drumak", "Dunsark", "Elrophin", "Escamandra", "Esmeralda", "Garanaam", "Garth", "Goharom", "Granto", "Gratissa", "Hippion", "Hurlaagh", "Hydora", "Inghlblhpholstgt", "Irione", "Jandra", "Klangor", "Kurur Lianth", "Laan", "Lamashtu", "Lupan", "Luvithy", "Marina", "Mzzileyn", "Nerelim", "Neruíte", "O Deus Cristal de Urielka", "O Deus das Cidades", "O Deus do Medo", "Piscigeros", "Rhond", "Sartan", "Sckhar", "Sunnary", "Tamagrah", "Teldiskan", "Tessalus", "Toris", "Tukala", "Ur", "Yasshara", "Zadbblein", "Zakharov"]
};
})();
