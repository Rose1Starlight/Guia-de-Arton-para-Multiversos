/* =====================================================================
   ATLAS DE ARTON (Jambô) — Apêndice "Origens Regionais" (pp. 470–479):
   66 origens ligadas a um reino ou região de Arton. Cada uma dá um benefício único;
   no lugar da origem comum, vale para quem é nativo do local ou passou lá os anos formativos.
   Campos: n nome · r região(ões) · b benefício · i itens · d texto de ambientação · f fonte · x [título, quadro lateral]
   Carregado depois de catalogo.js (acrescenta em CATALOGO.ori).
   ===================================================================== */
(function(){
const ATLAS=[
 {
  "n": "Agricultor Sambur",
  "b": "Você é treinado em Adestramento e Sobrevivência e, uma vez por cena, pode gastar 1 PM para receber +1d6 em um teste de perícia.",
  "i": "Ferramenta agrícola (mesmas estatísticas de uma lança), T$ 100 (um presente de despedida da sua família).",
  "d": "Você trabalhou nos campos férteis das Repúblicas Livres, onde aprendeu muito sobre os animais, a natureza e o trabalho duro.",
  "r": "Repúblicas Livres de Sambúrdia",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Amazona de Hippion",
  "b": "Você é treinada em Cavalgar e, se não estiver usando armadura pesada, soma seu Carisma nos PM, limitado pelo seu nível (apenas após um dia).",
  "i": "Arma simples ou marcial, cavalo de guerra.",
  "d": "Você é uma das orgulhosas amazonas de Hippion, um dos povos nativos de Arton Norte.",
  "r": "Deheon, Namalkah",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Amoque Púrpura",
  "b": "Você é treinado em Intimidação e, quando está sob efeito de Fúria, Fúria Divina ou Poder Oculto, recebe +2 em rolagens de dano.",
  "i": "Arma simples, estandarte da sua tribo.",
  "d": "Raiva compele os golpes de guerreiros por todo o mundo, mas nos Ermos Púrpuras a prática é refinada ao limite. Você cresceu entre esses lutadores imprevisíveis.",
  "r": "Ermos Púrpuras",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Andarilho Ubaneri",
  "b": "Você recebe um alikunhá, um parceiro iniciante que não conta em seu limite de parceiros (veja o quadro na página 471), e proficiência com escudos. Caso já tenha essa proficiência, o bônus na Defesa que seu escudo fornece aumenta em +1.",
  "i": "Escudo pesado, lança.",
  "d": "Sonhando um dia ser membro da Patrulha da Fronteira, você pratica técnicas de lança e escudo e já conquistou a amizade de um alikunhá.",
  "r": "Ubani",
  "f": "Atlas de Arton p. 470",
  "x": [
   "Alikunhá",
   "Os elementais que acompanham os ubaneri são conhecidos como alikunhá. Cada um desses espíritos é ligado a um elemento e conta como um parceiro iniciante de um tipo a sua escolha entre os associados ao seu elemento. Ar: assassino, perseguidor ou vigilante; água: ajudante, guardião ou médico; fogo: atirador, combatente ou fortão; terra: combatente, guardião ou montaria; luz: guardião, médico ou vigilante; trevas: assassino, magivocador ou perseguidor."
  ]
 },
 {
  "n": "Anão de Armas",
  "b": "Você é treinado em Ofício (armeiro) e recebe +2 em rolagens de dano com armas tradicionais anãs (machados, martelos, marretas e picaretas).",
  "i": "Arma marcial tradicional anã, instrumentos de Ofício (armeiro).",
  "d": "Você foi treinado pela Guilda dos Armeiros, tendo aprendido a fabricar — e usar — armas anãs.",
  "r": "Doherimm",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Aprendiz de Dragoeiro",
  "b": "Você recebe +2 na Defesa contra criaturas maiores que você e +2 em Reflexos. Além disso, se passar em um teste de Reflexos, seus ataques contra a fonte do efeito causam +1d8 pontos de dano até o final da cena.",
  "i": "Arma simples ou marcial à sua escolha, troféu de caça, treckod.",
  "d": "Você aprendeu técnicas para enfrentar dragões tolos a ponto de entrar em Sckharshantallas — o que certamente será útil contra outras feras.",
  "r": "Sckharshantallas",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Aprendiz de Drogadora",
  "b": "Você é treinada em Cura e Ofício (alquimista). Como usa partes de seu corpo para fabricar preparados alquímicos e poções, você gasta apenas 1/4 do preço dos itens em matérias-primas.",
  "i": "Bálsamo restaurador x2, poção de curar ferimentos x2, maleta de medicamentos.",
  "d": "Você era discípula de uma voracis drogadora e estudou as artes de cura em Galrasia.",
  "r": "Galrasia",
  "f": "Atlas de Arton p. 470"
 },
 {
  "n": "Aristocrata Dai’zenshi",
  "b": "Você é treinado em Nobreza. Além disso, ao completar um descanso, caso não tenha feito nenhum teste de Enganação, Furtividade ou Ladinagem desde seu último descanso, você recebe +1 PM temporário para cada dois níveis.",
  "i": "Traje da corte, katana superior com uma melhoria (exceto material especial).",
  "d": "Você faz parte da nobreza tamuraniana, como descendente direto de um dos três Grandes Clãs ou como vassalo em alguma família samurai. Assim, é visto como um exemplo a ser seguido.",
  "r": "Tamu-ra",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Armeiro Armado",
  "b": "Você é treinado em Ofício (armeiro) e pode fabricar armas com uma melhoria. Se aprender a fabricar armas superiores por outra habilidade, gasta apenas 1/4 do preço das melhorias que aplica em armas.",
  "i": "Arma marcial, instrumentos de Ofício (armeiro).",
  "d": "Você aprendeu o ofício mais tradicional e respeitado de Zakharov. Suas armas não são apenas instrumentos de combate, mas obras de arte.",
  "r": "Zakharov",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Aspirante a Herói",
  "b": "Você recebe +1 em um atributo à sua escolha.",
  "i": "Essência de mana, mochila de aventureiro.",
  "d": "Você nasceu para ser herói, com potencial para se tornar protagonista das canções épicas dos bardos.",
  "r": "Deheon",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Assistente Forense",
  "b": "Você é treinado em Investigação e pode usar esta perícia para necropsia, identificar itens alquímicos e rastrear (veja as perícias Cura, Ofício e Sobrevivência, em Tormenta20). Além disso, pode identificar criaturas em uma cena de crime ou equivalente mesmo que elas não estejam mais presentes. Isso funciona como um teste de identificar criatura, com uma penalidade de –1 para cada dia decorrido. Se passar, além do normal, você identifica a raça da criatura.",
  "i": "Lupa (conta como uma ferramenta que fornece +1 em Investigação).",
  "d": "Você cresceu em Salistick, onde teve contato com o que a ciência tem de mais avançado para a detecção e solução de crimes. Suas capacidades de dedução e análise se tornaram profundamente aguçadas.",
  "r": "Salistick",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Bandoleiro da Fortaleza",
  "b": "Você é treinado em Furtividade e Intimidação, e recebe resistência a medo +5.",
  "i": "Adaga, gazua, manto camuflado (urbano).",
  "d": "Você cresceu se esgueirando pelos becos de Khalifor, vendo o pior que humanos e duyshidakk têm a oferecer.",
  "r": "Khalifor",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Barão Arruinado",
  "b": "Você é treinado em Nobreza. Sempre que falha em um teste de perícia e a falha acarreta uma consequência negativa (gastar uma ação, perder PV, sofrer um efeito etc.), você recebe +2 em testes da mesma perícia até o final da cena.",
  "i": "Anel com símbolo da família (T$ 200), títulos de terras expirados (+2 em Diplomacia com nobres e burocratas), traje da corte.",
  "d": "Você estava destinado a se tornar o senhor de um feudo, mas seu título se perdeu. Pelo menos isso o ensinou a lidar com os reveses da vida.",
  "r": "Feudos de Trebuck",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Catador da Cidade Velha",
  "b": "Você é treinado em Fortitude e Percepção e pode gastar 1 PM para receber deslocamento de natação igual ao seu deslocamento básico (se já tiver deslocamento de natação, em vez disso ele aumenta em +3m) por uma cena. Esse deslocamento não permite respirar debaixo d’água automaticamente, mas dobra o limite de tempo em que você pode segurar sua respiração.",
  "i": "Luneta, luvas de pelica, tranqueiras resgatadas do mar (2 espaços, valor de venda T$ 100).",
  "d": "As ruínas inundadas da Velha Malpetrim guardam riquezas, segredos e incontáveis perigos. Você cresceu vasculhando essas profundezas em busca do almoço do dia seguinte.",
  "r": "Nova Malpetrim",
  "f": "Atlas de Arton p. 471"
 },
 {
  "n": "Cativo das Fadas",
  "b": "Você recebe resistência a espíritos e magia +2 e +1 PV por nível de personagem.",
  "i": "Corda, ração de viagem x10, essência de mana.",
  "d": "Quando era um bebê, você foi levado para a Pondsmânia. Talvez tenha sido trocado por seus pais em um acordo com uma fada, talvez tenha sido roubado pelas Cyruthnallach. De qualquer forma, sua infância foi permeada de brincadeiras bizarras e jogos feéricos.",
  "r": "Pondsmânia",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "Competidor do Circuito",
  "b": "Você recebe o poder Torcida. Enquanto está sob efeito desse poder, sempre que reduz um inimigo a 0 PV com um ataque corpo a corpo, você recupera 1 PM.",
  "i": "Arma marcial, T$ 100 (suas economias para comprar equipamentos de torneio).",
  "d": "Você percorreu o grande Circuito de Torneios de Trebuck. Pode ter sido parte da equipe de um cavaleiro ou um aspirante a competidor, ansiando por um dia disputar os eventos principais. Sua hora ainda não chegou, mas enquanto isso você usa o que aprendeu em suas aventuras.",
  "r": "Feudos de Trebuck",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "Cosmopolita",
  "b": "Escolha um poder geral ou de uma classe na qual você tenha pelo menos dois níveis, e cujos requisitos você cumpra (exceto poderes concedidos ou da Tormenta). Você recebe esse poder. Uma vez por aventura, após concluir um descanso (oito horas de sono), pode trocar esse poder por outro.",
  "i": "Equipamento de viagem, traje de viajante, um item artístico de origem cultural indefinida (½ espaço, T$ 100).",
  "d": "Tendo crescido na maior cidade de Arton, você já viu de tudo e está preparado para a maior parte.",
  "r": "Valkaria",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "Cria da Favela",
  "b": "Você recebe +1 em Constituição e, por piores que sejam as condições de descanso, sua recuperação é sempre pelo menos normal.",
  "i": "Andrajos de aldeão, corda, vara de madeira.",
  "d": "A Favela dos Goblins é um lugar empobrecido e injustiçado, esquecido pelos governantes de Valkaria. Essa comunidade o tornou resistente e incansável.",
  "r": "Valkaria",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "Criado pelas Voracis",
  "b": "Você recebe +2 na Defesa e Sobrevivência e +3m em seu deslocamento.",
  "i": "Arma simples, armadura leve, lança.",
  "d": "Ainda jovem, você foi encontrado por um grupo de voracis em Galrasia. Elas o adotaram e o criaram de acordo com suas tradições e valores.",
  "r": "Galrasia",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "De Outro Mundo",
  "b": "Você possui uma habilidade ou tecnologia especial de seu mundo de origem. Para representar esse efeito, escolha uma magia de 1º círculo e um atributo-chave para ela. Se for uma habilidade, você pode lançar essa magia. Se for uma tecnologia, você recebe um item Minúsculo (RD 10, PV iguais à metade dos seus) que ocupa 1 espaço e deve ser empunhado para lançar a magia, mas seu limite de PM para ela aumenta em +2. Por fim, escolha se o efeito será mágico ou mundano (nesse caso, não contará como uma magia, exceto para fins de acúmulo). O mestre tem a palavra final sobre qualquer efeito e combinação.",
  "i": "Trajes exóticos, um item qualquer de até T$ 100 do seu mundo natal.",
  "d": "Você veio de outro mundo através do Éter Divino. Como alternativa, pode ter chegado a Arton por uma tempestade de areia do Deserto da Perdição, via uma viagem planar de Vectora ou por qualquer outra forma mágica ou maluca.",
  "r": "Éter Divino",
  "f": "Atlas de Arton p. 472"
 },
 {
  "n": "Descendente Colleniano",
  "b": "Você recebe +2 em Percepção e pode lançar a magia Visão Mística. Caso aprenda essa magia novamente, seu custo diminui em –1 PM.",
  "i": "Arma simples, estojo de disfarces, ração de viagem x5.",
  "d": "Você descende do povo de Collen, um antigo reino insular absorvido por Ahlen. Sua linhagem tem olhos de cores incomuns, com alguns poucos chegando a apresentar poderes mágicos ligados à visão. Você é um desses poucos.",
  "r": "Ahlen",
  "f": "Atlas de Arton p. 473"
 },
 {
  "n": "Desertor da Supremacia",
  "b": "Você é treinado em Guerra e recebe proficiência com espadas bastardas e escudos. Se estiver empunhando uma espada bastarda e um escudo pesado, recebe +2 em testes de ataque.",
  "i": "Brunea com símbolo purista raspado, escudo pesado, espada bastarda, ração de viagem x10.",
  "d": "Você passou pelo treinamento padrão dos batalhões puristas e talvez tenha visto de perto as atrocidades desses vilões. Seja como for, decidiu que não podia ficar neutro frente à Supremacia.",
  "r": "Supremacia Purista",
  "f": "Atlas de Arton p. 473",
  "x": [
   "Personagens Puristas",
   "É possível jogar com um purista? A resposta para essa pergunta é simples: Não! Puristas não são uma opção para personagens, pois representam uma cultura de ódio, sendo vilões absolutos. Seu propósito no jogo é servir como alerta das consequências de regimes totalitários — além, é claro, de fornecer ao grupo inimigos nos quais bater sem remorso. A única maneira de jogar com um nativo da Supremacia Purista é escolher a origem Desertor da Supremacia, descrita a seguir."
  ]
 },
 {
  "n": "Duplo Feérico",
  "b": "Escolha uma habilidade de classe de 1º nível de uma classe que não seja a sua. Você recebe essa habilidade e pode usá-la como se tivesse 1 nível naquela classe (se escolher a habilidade Magias, você aprende uma única magia e recebe +1 ponto de mana, mas não soma o atributo-chave da habilidade em seu total de PM).",
  "i": "Essência de mana, marca no corpo ou característica física não possuída pela sua versão original.",
  "d": "Em algum lugar de Arton, há alguém igual a você. Com a mesma aparência, as mesmas capacidades, os mesmos ideais. Talvez isso rendesse uma boa amizade, mas esse alguém veio primeiro. Você é apenas a cópia feita por uma fada.",
  "r": "Pondsmânia",
  "f": "Atlas de Arton p. 474",
  "x": [
   "Encontrando-se Consigo Mesmo",
   "Quando um duplo encontra sua versão original, tem extrema dificuldade em lidar com o fato de ser uma cópia. Quando isso ocorre, deve passar em um teste de Vontade (CD seu próprio Car). Se falhar, o duplo entra em um frenesi homicida até o fim da cena, tendo como único propósito matar sua versão original. Caso uma das duas criaturas morra nesse encontro, a versão sobrevivente herda todas as lembranças do morto, incluindo uma de suas perícias treinadas, mas perde permanentemente 1 ponto de Carisma — já que, para o bem ou para o mal, perdeu uma parte de si para sempre."
  ]
 },
 {
  "n": "Duyshidakk Infiltrado",
  "b": "Você recebe +2 em Furtividade e Vontade e pode usar Sabedoria como atributo-chave de Enganação (em vez de Carisma).",
  "i": "Arma marcial, peças sobressalentes (T$ 100 para vender ou construir engenhocas).",
  "d": "Você viveu entre o povo do Reinado por muito tempo, absorvendo seu modo de vida… mas secretamente devotado a construir O Mundo Como Deve Ser.",
  "r": "Ruínas de Tyrondir",
  "f": "Atlas de Arton p. 474"
 },
 {
  "n": "Emissário Ubaneri",
  "b": "Você recebe um alikunhá, um parceiro iniciante que não conta em seu limite de parceiros (veja o quadro na página 471) e pode usar Sabedoria como atributo-chave de Misticismo (em vez de Inteligência).",
  "i": "Essência de mana, mochila de aventureiro.",
  "d": "Você foi preparado para percorrer as terras distantes e conhecer mais sobre o mundo além da Savana. Você nunca fica solitário, pois está acompanhado de um alikunhá, um pequeno pedaço de Ubani.",
  "r": "Ubani",
  "f": "Atlas de Arton p. 474",
  "x": [
   "Alikunhá",
   "Os elementais que acompanham os ubaneri são conhecidos como alikunhá. Cada um desses espíritos é ligado a um elemento e conta como um parceiro iniciante de um tipo a sua escolha entre os associados ao seu elemento. Ar: assassino, perseguidor ou vigilante; água: ajudante, guardião ou médico; fogo: atirador, combatente ou fortão; terra: combatente, guardião ou montaria; luz: guardião, médico ou vigilante; trevas: assassino, magivocador ou perseguidor."
  ]
 },
 {
  "n": "Escudeiro Solitário",
  "b": "Você é treinado em Enganação e Ladinagem e recebe +10 em testes de Enganação para se disfarçar como cavaleiro da Luz. Além disso, se tiver Código de Honra (ou outro semelhante), atacar pelas costas não faz com que você o viole.",
  "i": "Cota de malha, escudo pesado, enfeite de elmo.",
  "d": "Ninguém sabe, mas você foi escudeiro de um cavaleiro de Bielefeld… ou cupincha de um trambiqueiro. Seu mestre era membro dos Cavaleiros Solitários, disposto a todo tipo de subterfúgio, intriga e traição para ajudar os verdadeiros heróis.",
  "r": "Bielefeld",
  "f": "Atlas de Arton p. 474"
 },
 {
  "n": "Escudeiro da Luz",
  "b": "Você é treinado em Nobreza. Além disso, recebe +2 na Defesa e +3 PM.",
  "i": "Cota de malha ou escudo pesado, enfeite de elmo com o símbolo da Ordem da Luz.",
  "d": "Você não serviu a um cavaleiro errante qualquer, mas a um nobre e honrado cavaleiro da Luz. Ao lado dele, aprendeu todas as tarefas diárias desse ofício, além dos valores da nobreza e da justiça.",
  "r": "Bielefeld",
  "f": "Atlas de Arton p. 474"
 },
 {
  "n": "Estandarte Vivo",
  "b": "Você recebe +2 em Sobrevivência e um poder de combate ou da Tormenta à sua escolha.",
  "i": "Arma simples ou marcial, gibão de peles, fragmento do estandarte do seu povo (se vestido, fornece +1 em testes de Vontade).",
  "d": "Muitas tribos dos Ermos Púrpuras acabaram extintas — por guerra, por doença ou pela corrupção da Tormenta. Sua tribo se foi, mas você permanece, uma prova viva de que um dia seu povo existiu.",
  "r": "Ermos Púrpuras",
  "f": "Atlas de Arton p. 474"
 },
 {
  "n": "Estudante da Academia",
  "b": "Você aprende e pode lançar uma magia arcana de 1º círculo a sua escolha (atributo-chave Inteligência). Além disso, pode fazer testes de Misticismo mesmo sem ser treinado nessa perícia. Se for treinado, recebe +2 em testes dela.",
  "i": "Coleção de livros (uma qualquer), essência de mana x2.",
  "d": "Você frequentou a Academia Arcana. Pode ou não ter se tornado um arcanista, mas com certeza aprendeu algo sobre lançar magias.",
  "r": "Academia Arcana",
  "f": "Atlas de Arton p. 474"
 },
 {
  "n": "Estudante do Colégio Real",
  "b": "Você é treinado em Cura. Além disso, seus efeitos de cura recuperam +2 PV por dado. Você perde esse benefício caso se torne um devoto de qualquer tipo.",
  "i": "Bálsamo restaurador x3, maleta de medicamentos.",
  "d": "Você teve a oportunidade de estudar no ilustríssimo Colégio Real de Médicos de Salistick. Seu ceticismo e rigor científico o afastam dos deuses e o aproximam da compreensão da vida.",
  "r": "Salistick",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Explorador de Ruínas",
  "b": "Você recebe +2 em Ladinagem, Percepção e Reflexos e +3m em seu deslocamento.",
  "i": "Mochila de aventureiro, tocha, vara de madeira (3m).",
  "d": "A destruição de Tyrondir atraiu exploradores em busca de riquezas que possam ter sobrevivido à queda da Flecha de Fogo. Após um tempo nessa atividade, você aprendeu alguns truques úteis.",
  "r": "Ruínas de Tyrondir",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Filhote da Revoada",
  "b": "Você é treinado em Acrobacia e Pilotagem. Quando faz um teste de uma dessas perícias, pode gastar 1 PM para rolar um dado adicional e usar o melhor resultado.",
  "i": "Instrumentos de Ofício (artesão), T$ 100 (que você está juntando para fabricar seu primeiro veículo aéreo).",
  "d": "Você passou grande parte de sua juventude entre a Revoada Carnívora e seus perigosos e fantásticos engenhos voadores. Você ainda não tem seu próprio veículo, mas aprendeu duras lições entre voos e quedas.",
  "r": "Lamnor",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Futura Lenda",
  "b": "Escolha um dos poderes de sua classe, normalmente disponíveis a partir do 2º nível. Você recebe esse poder.",
  "i": "Arma simples ou marcial com nome pomposo (e nenhuma melhoria), essência de mana x2.",
  "d": "Você nasceu ouvindo histórias sobre heróis, talvez tenha sido batizado com o nome de um deles e por fim decidiu fazer a única coisa que tinha sentido: superá-los!",
  "r": "Nova Malpetrim",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Ginete de Tumarkhân",
  "b": "Você é treinado em Cavalgar e possui um parceiro tumarkhân iniciante, com quem recebe +2 em testes de Adestramento e Cavalgar. Se receber outra montaria especial (como pelos poderes Montaria ou Montaria Sagrada), você pode usar seu tumarkhân como essa montaria, acumulando o bônus em perícias com os benefícios da montaria especial.",
  "i": "Bálsamo restaurador, sela.",
  "d": "O povo de Khubar usa o lagarto tumarkhân como montaria. Você estabeleceu um elo com um desses animais, que o acompanha em suas jornadas.",
  "r": "Khubar",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Grumete Pirata",
  "b": "Você é treinado em Acrobacia, Atletismo e Reflexos e, se estiver se equilibrando, escalando ou nadando, só cai ou afunda se falhar no teste de perícia por 10 ou mais (em vez de 5 ou mais).",
  "i": "Adaga, corda, tatuagem de sua antiga tripulação (+1 em Intimidação).",
  "d": "Por paixão, sede de liberdade ou pura necessidade, você serviu em uma embarcação pirata.",
  "r": "Três Mares",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Guardião Glacial",
  "b": "Você recebe redução de frio 5 e proficiência em arco longo e machado de batalha. Caso já possua proficiência com essas armas, você recebe +2 em rolagens de dano com elas.",
  "i": "Casaco longo, cavalo glacial.",
  "d": "As Uivantes são inclementes, mas também precisam de seus protetores. Você treinou com eles e aprendeu como afugentar intrometidos.",
  "r": "Montanhas Uivantes",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Iniciado dos Caça-Monstros",
  "b": "Você pode fazer testes para identificar criaturas com uma ação de movimento e, quando acerta um ataque em uma criatura não humanoide, pode gastar 1 PM para causar +1d8 pontos de dano.",
  "i": "Arma simples ou marcial, gibão de peles.",
  "d": "Você foi iniciado na Guilda dos Caça-Monstros. Mesmo que ainda não seja capaz de vencer todas as criaturas, consegue ao menos identificá-las!",
  "r": "Montanhas Sanguinárias",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Insurgente Tapistano",
  "b": "Você recebe +1 em Fortitude, Reflexos e Vontade. Além disso, recebe +3 pontos de vida no 1º nível e +1 PV por nível seguinte.",
  "i": "Amuleto com um símbolo da resistência reconhecível por outros rebeldes, arma simples.",
  "d": "O Império de Tauron está ruindo. O Deus da Força está morto. Para você, isso ainda não é suficiente. O povo só estará satisfeito quando todos os antigos generais e escravagistas forem punidos.",
  "r": "Império de Tauron",
  "f": "Atlas de Arton p. 475"
 },
 {
  "n": "Irmão sem Esporas",
  "b": "Você possui um irmão cavalo, um cavalo de guerra parceiro iniciante que fornece +1 em testes de ataque e Reflexos. Se receber outra montaria especial (como aquela concedida pelos poderes Montaria ou Montaria Sagrada), você pode usar seu irmão cavalo como essa montaria, acumulando o bônus em perícias com os benefícios da montaria especial.",
  "i": "Bálsamo restaurador, sela.",
  "d": "Você possui um cavalo que o acompanha desde a infância; vocês cresceram juntos, tornando-se verdadeiros irmãos.",
  "r": "Namalkah",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Legionário",
  "b": "Você é treinado em Guerra e recebe proficiência com gládios (veja Ameaças de Arton) e escudos. Se estiver empunhando um gládio e um escudo pesado, recebe +1 na margem de ameaça e +1 na Defesa.",
  "i": "Brunea com símbolo de sua legião, escudo pesado, gládio, ração de viagem x10.",
  "d": "Você serviu nas legiões do Império de Tauron, onde aprendeu a usar o equipamento de um legionário. Agora que seu serviço terminou, você espera usar as técnicas aprendidas para dar um novo rumo a Tapista.",
  "r": "Império de Tauron",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Lenhador de Tollon",
  "b": "Você é treinado em Ofício (artesão) e recebe +5 em testes de perícias (exceto testes de ataque) relacionados a madeira. Além disso, você recebe proficiência com machadinhas e machados de batalha; caso já possua proficiência com essas armas, recebe +2 em rolagens de dano com elas.",
  "i": "Item superior de madeira Tollon.",
  "d": "Você foi criado entre as imponentes árvores da Floresta de Tollon, que lhe serviram tanto como casa quanto como fonte de sustento.",
  "r": "Floresta de Tollon",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Liricista de Lenórienn",
  "b": "Você é treinado em Atuação e recebe +2 nessa perícia. Além disso, pode usar Carisma como atributo-chave de Misticismo (no lugar de Inteligência).",
  "i": "Alaúde élfico, réplica de uma peça artística élfica (1 espaço, T$ 50).",
  "d": "Mesmo não tendo vivido o auge do Reino dos Elfos, você ouviu histórias suficientes para admirá-lo. Inspirado pelas tradições élficas, você aprendeu a transformar sua magia em arte.",
  "r": "Lamnor",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Membro do Principado",
  "b": "Você é treinado em Diplomacia e Intuição. Quando chega em uma cidade pela primeira vez em cada aventura, pode fazer um teste de Diplomacia (CD 20). Se passar, recebe 10% de desconto em todos os itens que comprar neste lugar (cumulativo com barganha).",
  "i": "Carroça, mercadorias sortidas (8 espaços, T$ 400).",
  "d": "Você faz parte do Principado Mercante, uma das organizações mais poderosas das Repúblicas Livres. Ainda está longe do topo, mas até mesmo os Príncipes Mercantes começaram em algum lugar.",
  "r": "Repúblicas Livres de Sambúrdia",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Nitamuraniano",
  "b": "Você recebe proficiência em katana e arco longo. Caso receba proficiência nessas armas novamente, recebe +2 em rolagens de dano com elas. Além disso, quando falha em um teste de perícia originalmente baseada em Sabedoria, você pode gastar 2 PM para refazer esse teste (apenas uma vez por teste).",
  "i": "Arco longo ou katana, camisa bufante ou traje de seda.",
  "d": "Você foi criado na maior comunidade tamuraniana fora do próprio Império de Jade. Seus valores culturais misturam as complexas e distintas tradições deheoni e tamuranianas.",
  "r": "Valkaria",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Nobre Zakharoviano",
  "b": "Você é treinado em Ofício (armeiro) e recebe uma arma superior com uma melhoria (exceto material especial). Se estiver de posse dessa arma, recebe +2 PM por patamar (apenas após um dia).",
  "i": "Traje da corte.",
  "d": "Você descende de uma das tradicionais famílias de nobres armeiros zakharovianos. Além do sobrenome, ostenta com orgulho uma de suas obras-primas.",
  "r": "Zakharov",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Nômade Sar-Allan",
  "b": "Você recebe +2 em Fortitude e Sobrevivência e nas rolagens de dano com alfanges, arcos curtos e cimitarras.",
  "i": "Arma simples ou marcial, corcel do deserto ou dromedário (veja Ameaças de Arton), manto camuflado (deserto).",
  "d": "Você cresceu entre os sar-allan, aprendendo a resistir aos rigores — e aos predadores — do deserto.",
  "r": "Halak-Tûr",
  "f": "Atlas de Arton p. 476"
 },
 {
  "n": "Pescador Parrudo",
  "b": "Você recebe +2 em Atletismo, Fortitude e Sobrevivência e +3 PV. Além disso, quando faz um teste de Atletismo para nadar você avança seu deslocamento (em vez de apenas a metade).",
  "i": "Vara de pesca (pode usar Sobrevivência para sustento), peixes raros salgados para revenda (1 espaço, T$ 50).",
  "d": "Desde criança, você pesca nas águas profundas de Khubar. Tal atividade deixou seu corpo forte e resistente.",
  "r": "Khubar",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Plebeu Arcano",
  "b": "Você recebe +2 PM. Além disso, uma vez por rodada, quando falha em um teste de resistência contra um efeito mágico, você pode gastar 1 PM para rolar novamente esse teste.",
  "i": "Bandoleira de poções, gorro de ervas, poção arcana de 1º círculo.",
  "d": "Crescer em Wynlla é estar próximo da magia. Esse contato o deixou mais acostumado aos aspectos místicos de Arton.",
  "r": "Wynlla",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Prisioneiro das Catacumbas",
  "b": "Você é treinado em Percepção e Reflexos e recebe resistência a armadilhas e efeitos de movimento +5.",
  "i": "Arma marcial encontrada no corpo de alguém que não sobreviveu às Catacumbas.",
  "d": "Você vivia uma vida comum e sem grandes emoções, até ter o azar de abrir a porta errada. Talvez também tenha sido por mero acaso que você escapou das Catacumbas de Leverick.",
  "r": "Catacumbas de Leverick",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Procurado: Vivo ou Morto",
  "b": "Você recebe proficiência com armas de fogo. Além disso, recebe +5 em testes de Intimidação e –5 em testes de Diplomacia contra qualquer um que, a critério do mestre, o reconheça e saiba de sua fama.",
  "i": "Pistola, balas cruéis (20).",
  "d": "Você é um pistoleiro infame nas cercanias de Smokestone, odiado e caçado por outros durões. Provavelmente foi tudo um engano e você ainda não faz jus a esse renome, mas sua cabeça está a prêmio!",
  "r": "Smokestone",
  "f": "Atlas de Arton p. 477",
  "x": [
   "Por um Punhado de Tibares",
   "Personagens com a origem Procurado: Vivo ou Morto são caçados por pistoleiros e todo tipo de mercenários. Uma vez por aventura, a critério do mestre, você e seu grupo são atacados por caçadores de recompensa (um encontro de ND igual ou inferior ao do grupo). Cruéis e dispostos a qualquer coisa por uma recompensa, esses caçadores tendem a atacar nos momentos mais inconvenientes…"
  ]
 },
 {
  "n": "Profeta do Akzath",
  "b": "Você é treinado em Religião e pode lançar magias mesmo sob o efeito de Fúria Divina.",
  "i": "Arma simples ou marcial, bordão, pergaminho com diagrama do Akzath.",
  "d": "Você conhece a verdade sobre o tempo e o destino, na forma do Akzath. Quem sabe será você a encontrar o novo Ayrrak?",
  "r": "Lamnor",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Querido Filho",
  "b": "Você recebe redução de frio e trevas 5 e visão no escuro. Se já possuir visão no escuro, em vez disso recebe +2 em Percepção.",
  "i": "Essência de sombra, manto camuflado (urbano).",
  "d": "Você passou parte de sua juventude em Aslothia. Lá, por escolha ou imposição do destino, abraçou a dádiva das trevas.",
  "r": "Aslothia",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Rebelde Agitador",
  "b": "Você é treinado em Iniciativa e, uma vez por aventura, pode gastar um dia para convencer pessoas comuns a ajudá-lo. Faça um teste de Diplomacia (CD 10). Se passar, você convence uma pessoa, mais uma para cada 10 pontos acima da CD (duas pessoas com resultado 20, três com resultado 30 e assim por diante). Cada pessoa pode ser usada como um parceiro iniciante de um tipo à sua escolha por uma cena. As pessoas não contam em seu limite de parceiros e ficam com você até serem usadas ou até o fim da aventura.",
  "i": "Arma simples ou marcial, panfleto revolucionário, T$ 6d12 (impostos que você deixou de pagar).",
  "d": "Sua terra natal, Sckharshantallas, está sob o jugo permanente de um monstro tirano. Você fez parte de grupos rebeldes, mas agora partiu para se aventurar. Espera se tornar forte para, um dia, depor o Dragão-Rei.",
  "r": "Sckharshantallas",
  "f": "Atlas de Arton p. 477"
 },
 {
  "n": "Receptador das Nuvens",
  "b": "Você possui contatos em Vectora que lhe dão acesso a mercadorias. Se estiver em uma cidade ou outro lugar em que, a critério do mestre, possa acessar seus contatos, você pode gastar 1 dia para obter um aparato mágico: um item de 1 espaço que você (e apenas você) pode empunhar para lançar uma magia de 1º círculo (atributo-chave Inteligência), escolhida ao obter o aparato. Você pode ter até 2 aparatos ao mesmo tempo. Os aparatos não têm valor comercial.",
  "i": "Mercadorias raras e variadas (2 espaços, T$ 300).",
  "d": "Você cresceu em Vectora, o fabuloso Mercado nas Nuvens. Andando entre os bazares e becos da cidade, conheceu diversos mercadores.",
  "r": "Vectora",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Recruta Arcano",
  "b": "A CD para resistir a suas magias arcanas aumenta em +1 e elas causam +1 ponto de dano.",
  "i": "Essência de mana x2, varinha arcana.",
  "d": "Você serviu entre os Magos de Batalha de Wynlla. Agora, livre de suas obrigações cívicas, está pronto para seguir sua vida de aventuras.",
  "r": "Wynlla",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Recruta da Fênix",
  "b": "Você recebe +1 PV por nível e redução de fogo 5, e é treinado em Cavalgar.",
  "i": "Arma marcial, brunea, grifo iniciante.",
  "d": "Você começou o treinamento para combater a Horda Moóck montado em um majestoso grifo. Por vontade própria ou imposição, você saiu da cidade antes de completar o treinamento… ou morrer!",
  "r": "Triunphus",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Selvagem Sanguinário",
  "b": "Você é treinado em Sobrevivência e, se não estiver usando armadura pesada, recebe +1 em rolagens de dano com armas e redução de dano 1.",
  "i": "Arma marcial, gibão de peles.",
  "d": "Você nasceu ou foi criado nas Montanhas Sanguinárias, um dos lugares mais brutais de Arton, onde aprendeu a sobreviver com base na determinação e força bruta.",
  "r": "Montanhas Sanguinárias",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Sucateiro de Batalhas",
  "b": "Você é treinado em Guerra e Investigação. Além disso, quando rola na Tabela 8-1: Tesouro por Nível de Desafio (Tormenta20, p. 328), para cada tipo de tesouro (dinheiro ou item) você pode rolar novamente o resultado.",
  "i": "Arma simples ou marcial, bálsamo restaurador, escudo leve ou pesado, essência de mana, ração de viagem x5, T$ 4d6.",
  "d": "Muitos dizem que a Guerra Artoniana acabou. Não onde você foi criado. Em uma terra onde escaramuças são frequentes, você se especializou em pilhar armas e outros itens abandonados nos campos de batalha.",
  "r": "Conflagração do Aço",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Sábio Matemático",
  "b": "Você é treinado em Conhecimento. Além disso, aprende e pode lançar Concentração de Combate e Orientação. Estes efeitos não contam como magias (exceto para fins de acúmulo) e não são mágicos — eles provêm de sua habilidade de calcular resultados a partir de uma mistura de geometria, análise de probabilidades e outros campos da matemática.",
  "i": "Coleção de livros, luneta.",
  "d": "Você estudou as complexas equações que os sar-allan usam para calcular a formação de portais no deserto. Talvez ainda não consiga prever esses eventos tão bem quanto seus mestres, mas sabe usar o poder da matemática para resolver diversos problemas.",
  "r": "Halak-Tûr",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Tamalu",
  "b": "Você é treinado em Diplomacia e Nobreza e recebe uma tatuagem mística à sua escolha.",
  "i": "Traje da corte.",
  "d": "Você nasceu entre os tamalus, a casta política de Khubar que ostenta tatuagens mágicas mostrando sua história. Embora sua saga esteja apenas começando, você já conquistou sua primeira tatuagem.",
  "r": "Khubar",
  "f": "Atlas de Arton p. 478",
  "x": [
   "Tatuagem Mística",
   "Os tatuadores tamalus de Khubar podem criar tatuagens especiais com Ofício (tatuador). Essas tatuagens podem ter um entre três benefícios: +1 na Defesa, resistência a magia +2 ou a habilidade de lançar uma magia de 1 o círculo (atributo- chave Sabedoria). Tatuagens precisam estar visíveis para funcionarem e, quando expostas, ocupam o espaço de um item vestido. Cada tatuagem custa T$ 1.000 x sua quantidade de tatuagens místicas (a primeira custa T$ 1.000, a segunda custa T$ 2.000 e assim progressivamente)."
  ]
 },
 {
  "n": "Tocado pela Dama Altiva",
  "b": "Você é treinado em Adestramento e pode gastar 1 minuto e 1 PM para convocar um animal Minúsculo a sua escolha, como um falcão ou gato, em seu auxílio. A criatura convocada fornece +2 nos seus testes de uma perícia específica, adequada às suas capacidades, e permanece auxiliando-o até o fim da cena, quando então retorna para os ermos. Você pode ter um número de criaturas convocadas simultâneas igual à sua Sabedoria (mínimo de 1). O mestre tem a palavra final sobre quais criaturas estão disponíveis e em quais perícias elas podem prestar auxílio.",
  "i": "Bordão, ração de viagem x5.",
  "d": "Nascido em Moreania, você foi agraciado pela própria Mãe Natureza. Você consegue entender as vozes da natureza e pode invocar o auxílio dos filhos de Allihanna.",
  "r": "Moreania",
  "f": "Atlas de Arton p. 478"
 },
 {
  "n": "Tocado pelo Indomável",
  "b": "Você é treinado em Atletismo e recebe +2 em rolagens de dano com armas naturais e ataques desarmados.",
  "i": "Trapos surrados, carcaça de couro de algum animal caçado por você (conta como um gibão de peles).",
  "d": "A face oposta da Dama Altiva, o Indomável é uma divindade de ferocidade e selvageria. Agraciado com o poder dos monstros, você tem dificuldade em se adequar às normas e restrições da sociedade.",
  "r": "Moreania",
  "f": "Atlas de Arton p. 479"
 },
 {
  "n": "Tradicionalista Svalano",
  "b": "Você pode usar Sabedoria como atributo-chave de Conhecimento e Nobreza e pode fazer testes dessas perícias mesmo sem treinamento. Além disso, recebe +1 em Fortitude e Vontade.",
  "i": "Arma simples ou marcial, corda, mochila de aventureiro, vara de madeira (3 m).",
  "d": "Svalas é díspar, honrado e livre. Após todos os registros escritos do reino terem sido destruídos, a tradição svalana foi passada pela oralidade. Você é o fruto dessas histórias.",
  "r": "Svalas",
  "f": "Atlas de Arton p. 479"
 },
 {
  "n": "Trapaceiro Ahleniense",
  "b": "Você recebe +2 em Enganação e Furtividade e pode usar Carisma como atributo-chave de Ladinagem (em vez de Destreza).",
  "i": "Essência de sombra, gazua, estojo de disfarces.",
  "d": "Há um ditado em Ahlen: todo dia saem de casa um malandro e um otário. Você definitivamente aprendeu como não ser o otário.",
  "r": "Ahlen",
  "f": "Atlas de Arton p. 479"
 },
 {
  "n": "Turista da Academia",
  "b": "Você recebe resistência a magia +2 e pode ativar pergaminhos de todas as magias arcanas de 1º círculo como se as conhecesse.",
  "i": "Três pergaminhos de magias arcanas de 1º círculo à sua escolha.",
  "d": "Você assistiu a algumas aulas na Academia Arcana. Não se tornou um arcanista, mas aprendeu a lidar com magias e enjambrar alguns truques!",
  "r": "Academia Arcana",
  "f": "Atlas de Arton p. 479"
 },
 {
  "n": "Um com os Kami",
  "b": "Você pode usar Sabedoria como atributo-chave de Misticismo (em vez de Inteligência). Além disso, é acompanhado por um kami incorpóreo e invisível. Ele é um parceiro especial, que permite que você veja criaturas incorpóreas invisíveis e afete criaturas com seus ataques e habilidades como se fossem mágicos, e não conta em seu limite de parceiros. Além disso, uma vez por rodada você pode gastar 1 PM para executar o equivalente a uma ação de movimento que só pode ser usada para manipular um objeto solto em alcance curto. O kami não pode se afastar além de alcance curto de você. Se for destruído por qualquer efeito, o kami desaparece, retornando no início da próxima cena.",
  "i": "Bálsamo restaurador, essência de mana.",
  "d": "Desde muito novo, você vê e ouve seres que não podem ser percebidos pela maioria das pessoas. São os kami, os espíritos divinos de Tamu-ra. Às vezes estão enfurecidos; outras vezes, querem pedir sua ajuda. Na maior parte das ocasiões, apenas acham graça de ser percebidos por você e por isso o tratam como amigo.",
  "r": "Tamu-ra",
  "f": "Atlas de Arton p. 479"
 }
];
const ori=CATALOGO.ori||(CATALOGO.ori=[]);
ATLAS.forEach(o=>{const i=ori.findIndex(x=>x.n===o.n);if(i<0)ori.push(o)});
ori.sort((a,b)=>a.n.localeCompare(b.n,'pt'));
})();
