/* =====================================================================
   PARCEIROS — Ameaças de Arton (Jambô, 2023), Apêndice A (Tabela A-2) e fichas das criaturas.
   Montarias, parceiros especiais, familiares e bestas de carga, com os benefícios de cada nível.
   Acrescenta CATALOGO.par. Carregado depois de catalogo.js.
   Campos: n nome · t tipo principal (mont|esp|fam|carga) · tp todos os tipos · st subtipo do parceiro especial
   tam tamanho (montaria) · tm tamanhos alternativos · rot rótulo da tabela · pg página · I/V/M benefícios por nível
   fm efeito como familiar · nt observações · f fonte · d texto de busca
   ===================================================================== */
(function(){
CATALOGO.par=[
{
"n": "Aquin’ne",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 88,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um aquin’ne familiar concede deslocamento de natação 9m e permite lançar magias e respirar debaixo d’água.",
"f": "Ameaças de Arton p. 88",
"sb": "Familiar",
"d": "Como familiar: Um aquin’ne familiar concede deslocamento de natação 9m e permite lançar magias e respirar debaixo d’água."
},
{
"n": "Asa-assassina",
"t": "esp",
"tp": [
"esp",
"fam"
],
"st": "assassino",
"tam": "",
"tm": [],
"rot": "Especial (assassino) ou familiar",
"pg": 198,
"I": "Uma vez por rodada, quando causa dano com um ataque, você pode deixar a vítima sangrando.",
"V": "A perda de PV pelo sangramento aumenta para 1d8.",
"M": "A perda de PV aumenta para 2d8.",
"nt": "",
"fm": "Uma asa-assassina permite que você gaste 1 PM quando causa dano de corte ou perfuração a uma criatura para deixá-la sangrando.",
"f": "Ameaças de Arton p. 198",
"sb": "Especial (assassino) ou familiar",
"d": "Iniciante: Uma vez por rodada, quando causa dano com um ataque, você pode deixar a vítima sangrando.\nVeterano: A perda de PV pelo sangramento aumenta para 1d8.\nMestre: A perda de PV aumenta para 2d8.\nComo familiar: Uma asa-assassina permite que você gaste 1 PM quando causa dano de corte ou perfuração a uma criatura para deixá-la sangrando."
},
{
"n": "Baleote",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 210,
"I": "Você pode gastar 1 PM para causar 2d6 pontos de dano de eletricidade em uma linha de 9m (um baleote iniciante é muito jovem para ser usado como montaria).",
"V": "Pode ser usado como montaria, mudando seu deslocamento para 9m (voo 12m).",
"M": "Seu deslocamento de voo muda para 15m e você também pode gastar 4 PM para causar 6d6 pontos de dano de eletricidade em uma linha de 9m.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 210",
"sb": "Montaria (Grande)",
"d": "Iniciante: Você pode gastar 1 PM para causar 2d6 pontos de dano de eletricidade em uma linha de 9m (um baleote iniciante é muito jovem para ser usado como montaria).\nVeterano: Pode ser usado como montaria, mudando seu deslocamento para 9m (voo 12m).\nMestre: Seu deslocamento de voo muda para 15m e você também pode gastar 4 PM para causar 6d6 pontos de dano de eletricidade em uma linha de 9m."
},
{
"n": "Besta de carga (tipo de parceiro)",
"t": "carga",
"tp": [
"carga"
],
"st": "besta de carga",
"tam": "",
"tm": [],
"rot": "Novo tipo de parceiro: besta de carga",
"pg": 416,
"I": "Pode carregar 10 espaços de itens.",
"V": "Pode carregar 15 espaços de itens.",
"M": "Pode carregar 20 espaços de itens.",
"nt": "Uma criatura capaz de carregar peso, como um boi, burro ou mula.",
"fm": "",
"f": "Ameaças de Arton p. 416",
"sb": "Novo tipo de parceiro: besta de carga",
"d": "Iniciante: Pode carregar 10 espaços de itens.\nVeterano: Pode carregar 15 espaços de itens.\nMestre: Pode carregar 20 espaços de itens.\nUma criatura capaz de carregar peso, como um boi, burro ou mula."
},
{
"n": "Bogum",
"t": "esp",
"tp": [
"esp"
],
"st": "companheiro animal",
"tam": "",
"tm": [],
"rot": "Especial (companheiro animal)",
"pg": 190,
"I": "Você forma um elo mental com o bogum (semelhante ao de um arcanista com seu familiar) e recebe +2 em Percepção e Sobrevivência.",
"V": "Uma vez por rodada, você recebe +1d6 de ácido em uma rolagem de dano.",
"M": "O bogum fornece também o benefício de um dedo de ente (veja Bogum Tormenta20, p. 160).",
"nt": "Exclusivo de druidas.",
"fm": "",
"f": "Ameaças de Arton p. 190",
"sb": "Especial (companheiro animal)",
"d": "Iniciante: Você forma um elo mental com o bogum (semelhante ao de um arcanista com seu familiar) e recebe +2 em Percepção e Sobrevivência.\nVeterano: Uma vez por rodada, você recebe +1d6 de ácido em uma rolagem de dano.\nMestre: O bogum fornece também o benefício de um dedo de ente (veja Bogum Tormenta20, p. 160).\nExclusivo de druidas."
},
{
"n": "Brontotério",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 219,
"I": "Seu deslocamento muda para 12m e você recebe +1 na Defesa.",
"V": "O bônus na Defesa muda para +2 e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"M": "Você recebe redução de dano 5.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 219",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +1 na Defesa.\nVeterano: O bônus na Defesa muda para +2 e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nMestre: Você recebe redução de dano 5."
},
{
"n": "Bulette",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 102,
"I": "Seu deslocamento muda para 9m (escavação 6m) e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"V": "O bônus em rolagens de dano muda para +1d10.",
"M": "O deslocamento de escavação muda para 12m e o bônus em rolagens de dano muda para +2d8.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 102",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m (escavação 6m) e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.\nVeterano: O bônus em rolagens de dano muda para +1d10.\nMestre: O deslocamento de escavação muda para 12m e o bônus em rolagens de dano muda para +2d8."
},
{
"n": "Búfalo-de-guerra",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 296,
"I": "Seu deslocamento muda para 9m e seu limite de carga aumenta em 5 espaços. Uma vez por rodada, quando faz uma investida montada, você recebe +1d8 em uma rolagem de dano corpo a corpo.",
"V": "Seu deslocamento muda para 12m e ignora terreno difícil.",
"M": "O bônus em rolagens de dano corpo a corpo muda para +2d8 e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 296",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m e seu limite de carga aumenta em 5 espaços. Uma vez por rodada, quando faz uma investida montada, você recebe +1d8 em uma rolagem de dano corpo a corpo.\nVeterano: Seu deslocamento muda para 12m e ignora terreno difícil.\nMestre: O bônus em rolagens de dano corpo a corpo muda para +2d8 e você recebe uma ação de movimento extra por turno (apenas para se deslocar)."
},
{
"n": "Capivara",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "med",
"tm": [],
"rot": "Montaria (Média)",
"pg": 211,
"I": "Seu deslocamento muda para 9m (natação 12m) e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você pode usar Aparência Inofensiva (se já possuir esse poder, a CD para resistir a ele aumenta em +2).",
"M": "Uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 211",
"sb": "Montaria (Média)",
"d": "Iniciante: Seu deslocamento muda para 9m (natação 12m) e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você pode usar Aparência Inofensiva (se já possuir esse poder, a CD para resistir a ele aumenta em +2).\nMestre: Uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo."
},
{
"n": "Carcaju",
"t": "esp",
"tp": [
"esp"
],
"st": "fortão",
"tam": "",
"tm": [],
"rot": "Especial (fortão)",
"pg": 348,
"I": "Uma vez por rodada você recebe +1d6 em uma rolagem de dano corpo a corpo. Se rolar um 6 nesse dado extra de dano, você pode rolar +1d6 e somar ao resultado uma vez.",
"V": "Sua margem de ameaça com armas corpo a corpo aumenta em +1.",
"M": "Quando sofre dano, você recebe +2 em testes de ataque e rolagens de dano até o fim de seu próximo turno.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 348",
"sb": "Especial (fortão)",
"d": "Iniciante: Uma vez por rodada você recebe +1d6 em uma rolagem de dano corpo a corpo. Se rolar um 6 nesse dado extra de dano, você pode rolar +1d6 e somar ao resultado uma vez.\nVeterano: Sua margem de ameaça com armas corpo a corpo aumenta em +1.\nMestre: Quando sofre dano, você recebe +2 em testes de ataque e rolagens de dano até o fim de seu próximo turno."
},
{
"n": "Cavalo de carga",
"t": "carga",
"tp": [
"carga"
],
"st": "besta de carga",
"tam": "",
"tm": [],
"rot": "Besta de carga",
"pg": 212,
"I": "Pode carregar 10 espaços de itens.",
"V": "Pode carregar 15 espaços de itens.",
"M": "Pode carregar 20 espaços de itens.",
"nt": "Parceiro besta de carga (veja a página 416).",
"fm": "",
"f": "Ameaças de Arton p. 212",
"sb": "Besta de carga",
"d": "Iniciante: Pode carregar 10 espaços de itens.\nVeterano: Pode carregar 15 espaços de itens.\nMestre: Pode carregar 20 espaços de itens.\nParceiro besta de carga (veja a página 416)."
},
{
"n": "Cavalo de Namalkah",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 213,
"I": "Seu deslocamento muda para 15m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Seu deslocamento muda para 18m e você recebe +2 em ataques corpo a corpo.",
"M": "Você recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar) e, uma vez por rodada, +2d6 em uma rolagem de dano corpo a corpo.",
"nt": "Esses cavalos raramente são encontrados à venda fora de Namalkah. Mesmo no reino, conquistar um deles requer mais que dinheiro — requer merecimento. Obtê-los, mesmo por meio de uma habilidade, exige algum tipo de missão ou aventura para se provar digno.",
"fm": "",
"f": "Ameaças de Arton p. 213",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 15m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Seu deslocamento muda para 18m e você recebe +2 em ataques corpo a corpo.\nMestre: Você recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar) e, uma vez por rodada, +2d6 em uma rolagem de dano corpo a corpo.\nEsses cavalos raramente são encontrados à venda fora de Namalkah. Mesmo no reino, conquistar um deles requer mais que dinheiro — requer merecimento. Obtê-los, mesmo por meio de uma habilidade, exige algum tipo de missão ou aventura para se provar digno."
},
{
"n": "Cavalo esqueleto",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 229,
"I": "Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você recebe +2 em Intimidação e na CD de efeitos de medo.",
"M": "Você recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar) e o alcance de seus efeitos de medo aumenta em um passo (de curto para médio, de médio para longo).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 229",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você recebe +2 em Intimidação e na CD de efeitos de medo.\nMestre: Você recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar) e o alcance de seus efeitos de medo aumenta em um passo (de curto para médio, de médio para longo)."
},
{
"n": "Cavalo glacial",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 213,
"I": "Seu deslocamento muda para 9m (natação 12m) e você recebe redução de frio 5.",
"V": "Uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar 1 PM. Se fizer isso e acertar o ataque, você causa +2d6 pontos de dano de frio.",
"M": "Muda a redução de frio para 10 e você recebe uma ação de movimento extra (apenas para se deslocar).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 213",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m (natação 12m) e você recebe redução de frio 5.\nVeterano: Uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar 1 PM. Se fizer isso e acertar o ataque, você causa +2d6 pontos de dano de frio.\nMestre: Muda a redução de frio para 10 e você recebe uma ação de movimento extra (apenas para se deslocar)."
},
{
"n": "Chibi-kabuto",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 154,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um chibi-kabuto familiar aumenta em +1 o bônus na Defesa que você recebe por suas magias.",
"f": "Ameaças de Arton p. 154",
"sb": "Familiar",
"d": "Como familiar: Um chibi-kabuto familiar aumenta em +1 o bônus na Defesa que você recebe por suas magias."
},
{
"n": "Cocatriz",
"t": "esp",
"tp": [
"esp"
],
"st": "adepto",
"tam": "",
"tm": [],
"rot": "Especial (adepto)",
"pg": 199,
"I": "Suas habilidades mágicas que causam condições de movimento têm o custo reduzido em –1 PM.",
"V": "A CD para resistir a essas habilidades aumenta em +2.",
"M": "A redução de custo se torna cumulativa com outras reduções.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 199",
"sb": "Especial (adepto)",
"d": "Iniciante: Suas habilidades mágicas que causam condições de movimento têm o custo reduzido em –1 PM.\nVeterano: A CD para resistir a essas habilidades aumenta em +2.\nMestre: A redução de custo se torna cumulativa com outras reduções."
},
{
"n": "Cocatriz-real",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 200,
"I": "Seu deslocamento muda para 12m e você ignora terreno difícil.",
"V": "Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer com que a vítima fique lenta (Fort CD For evita).",
"M": "Seu deslocamento muda para 12m (normal e de voo). Entretanto, quando voa, você deve terminar seu movimento sobre o chão ou outra superfície firme.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 200",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você ignora terreno difícil.\nVeterano: Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer com que a vítima fique lenta (Fort CD For evita).\nMestre: Seu deslocamento muda para 12m (normal e de voo). Entretanto, quando voa, você deve terminar seu movimento sobre o chão ou outra superfície firme."
},
{
"n": "Corcel de comando",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 277,
"I": "Seu deslocamento muda para 12m e você ignora a penalidade por terreno difícil.",
"V": "Você pode lançar a magia Campo de Força (apenas o efeito básico). Se aprender essa magia, seu custo diminui em –1 PM.",
"M": "O alcance de suas habilidades baseadas em som (como Músicas de bardo) aumenta em um passo (de curto para médio e de médio para longo).",
"nt": "Usa Pilotagem no lugar de Cavalgar.",
"fm": "",
"f": "Ameaças de Arton p. 277",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você ignora a penalidade por terreno difícil.\nVeterano: Você pode lançar a magia Campo de Força (apenas o efeito básico). Se aprender essa magia, seu custo diminui em –1 PM.\nMestre: O alcance de suas habilidades baseadas em som (como Músicas de bardo) aumenta em um passo (de curto para médio e de médio para longo).\nUsa Pilotagem no lugar de Cavalgar."
},
{
"n": "Corcel de Kally",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 147,
"I": "Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"V": "O bônus na rolagem de dano muda para +1d8 e seu deslocamento muda para 12m (normal e de voo).",
"M": "Seu deslocamento normal e de voo muda para 18m e, uma vez por rodada, você pode gastar 2 PM para causar 3d8 pontos de dano de fogo em todas as criaturas em um cone de 6m (Ref CD Car reduz à metade).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 147",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.\nVeterano: O bônus na rolagem de dano muda para +1d8 e seu deslocamento muda para 12m (normal e de voo).\nMestre: Seu deslocamento normal e de voo muda para 18m e, uma vez por rodada, você pode gastar 2 PM para causar 3d8 pontos de dano de fogo em todas as criaturas em um cone de 6m (Ref CD Car reduz à metade)."
},
{
"n": "Corcel do deserto",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 214,
"I": "Seu deslocamento muda para 12m e você ignora terreno difícil natural.",
"V": "Uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura adjacente.",
"M": "Seu deslocamento muda para 15m e você recebe +5 em testes para resistir a efeitos de clima, calor e frio (veja Tormenta20, p. 267).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 214",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você ignora terreno difícil natural.\nVeterano: Uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura adjacente.\nMestre: Seu deslocamento muda para 15m e você recebe +5 em testes para resistir a efeitos de clima, calor e frio (veja Tormenta20, p. 267)."
},
{
"n": "Cão de Kally",
"t": "esp",
"tp": [
"esp"
],
"st": "fortão",
"tam": "",
"tm": [],
"rot": "Especial (fortão)",
"pg": 179,
"I": "Uma vez por rodada, uma de suas rolagens de dano corpo a corpo causa +1d6 pontos de dano de fogo.",
"V": "O bônus muda para +2d6.",
"M": "Além do normal, uma vez por rodada, você pode gastar 2 PM para causar 4d6 pontos de dano de fogo em um cone de 6m.",
"nt": "Difícil de treinar.",
"fm": "",
"f": "Ameaças de Arton p. 179",
"sb": "Especial (fortão)",
"d": "Iniciante: Uma vez por rodada, uma de suas rolagens de dano corpo a corpo causa +1d6 pontos de dano de fogo.\nVeterano: O bônus muda para +2d6.\nMestre: Além do normal, uma vez por rodada, você pode gastar 2 PM para causar 4d6 pontos de dano de fogo em um cone de 6m.\nDifícil de treinar."
},
{
"n": "Dai-kabuto",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 155,
"I": "Seu deslocamento muda para 9m e você recebe +2 em testes de agarrar e derrubar e uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você recebe deslocamento de voo 6m.",
"M": "O bônus em agarrar se aplica a todas as manobras e você recebe +2 na Defesa.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 155",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m e você recebe +2 em testes de agarrar e derrubar e uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você recebe deslocamento de voo 6m.\nMestre: O bônus em agarrar se aplica a todas as manobras e você recebe +2 na Defesa."
},
{
"n": "Deinonico",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "med",
"tm": [],
"rot": "Montaria (Média)",
"pg": 244,
"I": "Seu deslocamento muda para 12m e sua margem de ameaça com armas corpo a corpo aumenta em +1.",
"V": "Você recebe +5 em testes de Atletismo para saltar e uma ação de movimento adicional por turno (apenas para se deslocar).",
"M": "Seu deslocamento muda para 15m e o bônus na margem de ameaça aumenta para +2.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 244",
"sb": "Montaria (Média)",
"d": "Iniciante: Seu deslocamento muda para 12m e sua margem de ameaça com armas corpo a corpo aumenta em +1.\nVeterano: Você recebe +5 em testes de Atletismo para saltar e uma ação de movimento adicional por turno (apenas para se deslocar).\nMestre: Seu deslocamento muda para 15m e o bônus na margem de ameaça aumenta para +2."
},
{
"n": "Dragão filhote",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 66,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Dragões filhotes de qualquer tipo podem ser invocados como familiares. Entretanto, isso exige obter um ovo de dragão. (Dragões filhotes são muito bestiais, e transformar um filhote já chocado em familiar é quase impossível). Se tiver um dragão filhote como familiar, suas magias que causam dano do mesmo tipo que o sopro do dragão têm a CD aumentada em +2 e custam –1 PM (cumulativo com outras reduções).",
"f": "Ameaças de Arton p. 66",
"sb": "Familiar",
"d": "Como familiar: Dragões filhotes de qualquer tipo podem ser invocados como familiares. Entretanto, isso exige obter um ovo de dragão. (Dragões filhotes são muito bestiais, e transformar um filhote já chocado em familiar é quase impossível). Se tiver um dragão filhote como familiar, suas magias que causam dano do mesmo tipo que o sopro do dragão têm a CD aumentada em +2 e custam –1 PM (cumulativo com outras reduções)."
},
{
"n": "Dragão jovem",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 67,
"I": "Seu deslocamento muda para 12m (normal e de voo) e, uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano da energia do dragão em uma criatura em alcance médio.",
"V": "Você recebe também uma ação de movimento extra por turno (apenas para se deslocar) e pode gastar 2 PM para causar 4d6 pontos de dano.",
"M": "Seu deslocamento muda para 18m e você pode gastar 5 PM e uma ação de movimento para usar a habilidade Sopro (de acordo com o dragão jovem).",
"nt": "Dragões jovens de qualquer tipo. Não pode ser simplesmente escolhido como opção de habilidade: precisa ser conquistado na história. Conta como dois parceiros para o limite de parceiros (um só, com o poder Coração de Dragão).",
"fm": "",
"f": "Ameaças de Arton p. 67",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m (normal e de voo) e, uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano da energia do dragão em uma criatura em alcance médio.\nVeterano: Você recebe também uma ação de movimento extra por turno (apenas para se deslocar) e pode gastar 2 PM para causar 4d6 pontos de dano.\nMestre: Seu deslocamento muda para 18m e você pode gastar 5 PM e uma ação de movimento para usar a habilidade Sopro (de acordo com o dragão jovem).\nDragões jovens de qualquer tipo. Não pode ser simplesmente escolhido como opção de habilidade: precisa ser conquistado na história. Conta como dois parceiros para o limite de parceiros (um só, com o poder Coração de Dragão)."
},
{
"n": "Dromedário",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 215,
"I": "Seu deslocamento muda para 12m e ignora terreno difícil natural em desertos e terrenos similares.",
"V": "Você recebe +2 em Percepção e Sobrevivência (este bônus é dobrado em desertos) e, uma vez por rodada, pode gastar 1 PM para causar 1d4+3 pontos de dano de impacto em uma criatura em alcance curto.",
"M": "Você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +5 em testes para resistir a efeitos de clima.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 215",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e ignora terreno difícil natural em desertos e terrenos similares.\nVeterano: Você recebe +2 em Percepção e Sobrevivência (este bônus é dobrado em desertos) e, uma vez por rodada, pode gastar 1 PM para causar 1d4+3 pontos de dano de impacto em uma criatura em alcance curto.\nMestre: Você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +5 em testes para resistir a efeitos de clima."
},
{
"n": "Elefante",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 216,
"I": "Seu deslocamento muda para 12m e ignora terreno difícil.",
"V": "Uma vez por rodada, você pode sacar um item ou pegar um objeto solto em alcance de 4,5m como ação livre.",
"M": "Você recebe +5 em testes de manobra para atropelar e, uma vez por rodada, se vencer o teste para atropelar uma criatura, pode pagar 1 PM para fazer um ataque contra ela.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 216",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 12m e ignora terreno difícil.\nVeterano: Uma vez por rodada, você pode sacar um item ou pegar um objeto solto em alcance de 4,5m como ação livre.\nMestre: Você recebe +5 em testes de manobra para atropelar e, uma vez por rodada, se vencer o teste para atropelar uma criatura, pode pagar 1 PM para fazer um ataque contra ela."
},
{
"n": "Elemental do veneno",
"t": "esp",
"tp": [
"esp"
],
"st": "assassino",
"tam": "",
"tm": [],
"rot": "Especial (assassino)",
"pg": 328,
"I": "A CD para resistir aos seus efeitos de veneno aumenta em +2 e, uma vez por rodada, você pode gastar 1 PM para envenenar uma arma que esteja usando. No próximo ataque que acertar com ela nesta cena, a arma causa perda de 1d12 PV.",
"V": "Você também pode gastar 3 PM para aplicar um veneno que causa perda de 2d12 PV.",
"M": "Seus efeitos de veneno ignoram imunidade a veneno e você também pode gastar 5 PM para aplicar um veneno que causa perda de 3d12 PV.",
"nt": "O elemental do veneno médio e o grande usam as mesmas estatísticas de parceiro do pequeno.",
"fm": "",
"f": "Ameaças de Arton p. 328",
"sb": "Especial (assassino)",
"d": "Iniciante: A CD para resistir aos seus efeitos de veneno aumenta em +2 e, uma vez por rodada, você pode gastar 1 PM para envenenar uma arma que esteja usando. No próximo ataque que acertar com ela nesta cena, a arma causa perda de 1d12 PV.\nVeterano: Você também pode gastar 3 PM para aplicar um veneno que causa perda de 2d12 PV.\nMestre: Seus efeitos de veneno ignoram imunidade a veneno e você também pode gastar 5 PM para aplicar um veneno que causa perda de 3d12 PV.\nO elemental do veneno médio e o grande usam as mesmas estatísticas de parceiro do pequeno."
},
{
"n": "Escudeiro",
"t": "esp",
"tp": [
"esp"
],
"st": "fortão",
"tam": "",
"tm": [],
"rot": "Especial (fortão)",
"pg": 191,
"I": "Você pode empunhar o escudeiro como uma lança e um escudo pesado na mesma mão; pode atacar com a lança sem perder o bônus na Defesa do escudo, mas não pode atacar com ela e com o escudo na mesma rodada.",
"V": "O escudeiro recebe uma melhoria de arma ou de escudo (exceto material especial).",
"M": "O escudeiro recebe uma segunda melhoria de arma ou de escudo (exceto material especial).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 191",
"sb": "Especial (fortão)",
"d": "Iniciante: Você pode empunhar o escudeiro como uma lança e um escudo pesado na mesma mão; pode atacar com a lança sem perder o bônus na Defesa do escudo, mas não pode atacar com ela e com o escudo na mesma rodada.\nVeterano: O escudeiro recebe uma melhoria de arma ou de escudo (exceto material especial).\nMestre: O escudeiro recebe uma segunda melhoria de arma ou de escudo (exceto material especial)."
},
{
"n": "Estirge",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 107,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um estirge pode ser invocado como familiar, mas isso requer uma ova de estirge. Um estirge familiar permite que você receba 1 PV temporário cumulativo (até o limite de seu nível) sempre que causa dano a uma criatura viva com uma magia.",
"f": "Ameaças de Arton p. 107",
"sb": "Familiar",
"d": "Como familiar: Um estirge pode ser invocado como familiar, mas isso requer uma ova de estirge. Um estirge familiar permite que você receba 1 PV temporário cumulativo (até o limite de seu nível) sempre que causa dano a uma criatura viva com uma magia."
},
{
"n": "Fofo",
"t": "esp",
"tp": [
"esp"
],
"st": "guardião",
"tam": "",
"tm": [],
"rot": "Especial (guardião)",
"pg": 192,
"I": "Você recebe redução de dano 1.",
"V": "A RD aumenta para 2 e você pode vestir um item que ocupe 1 espaço ou menos sem contar em seu limite de itens vestidos.",
"M": "A RD aumenta para 3.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 192",
"sb": "Especial (guardião)",
"d": "Iniciante: Você recebe redução de dano 1.\nVeterano: A RD aumenta para 2 e você pode vestir um item que ocupe 1 espaço ou menos sem contar em seu limite de itens vestidos.\nMestre: A RD aumenta para 3."
},
{
"n": "Galhada macho / fêmea",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 246,
"I": "Seu deslocamento muda para 12m e você recebe +2 em Sobrevivência.",
"V": "Seus ataques corpo a corpo são considerados mágicos e, uma vez por turno, você recebe +1d8 em uma rolagem de dano corpo a corpo (esse bônus é dobrado contra mortos-vivos).",
"M": "O bônus em rolagens de dano muda para +1d10 e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"nt": "Galhada fêmea: mesmos tipo e tamanho (veja a ficha para diferenças).",
"fm": "",
"f": "Ameaças de Arton p. 246",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +2 em Sobrevivência.\nVeterano: Seus ataques corpo a corpo são considerados mágicos e, uma vez por turno, você recebe +1d8 em uma rolagem de dano corpo a corpo (esse bônus é dobrado contra mortos-vivos).\nMestre: O bônus em rolagens de dano muda para +1d10 e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nGalhada fêmea: mesmos tipo e tamanho (veja a ficha para diferenças)."
},
{
"n": "Gambá",
"t": "esp",
"tp": [
"esp"
],
"st": "vigilante",
"tam": "",
"tm": [],
"rot": "Especial (vigilante)",
"pg": 192,
"I": "Você recebe +2 em Iniciativa e Percepção.",
"V": "Você pode gastar uma ação de movimento e 1 PM para deixar uma criatura em alcance curto enjoada por 1d4 rodadas (Fort CD Sab evita).",
"M": "Os bônus em perícias aumentam para +5.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 192",
"sb": "Especial (vigilante)",
"d": "Iniciante: Você recebe +2 em Iniciativa e Percepção.\nVeterano: Você pode gastar uma ação de movimento e 1 PM para deixar uma criatura em alcance curto enjoada por 1d4 rodadas (Fort CD Sab evita).\nMestre: Os bônus em perícias aumentam para +5."
},
{
"n": "Gorlogg (normal/alfa)",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 216,
"I": "Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"V": "O bônus em rolagens de dano corpo a corpo muda para +1d10.",
"M": "Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo muda para +2d8.",
"nt": "O gorlogg alfa tem as mesmas estatísticas de um gorlogg.",
"fm": "",
"f": "Ameaças de Arton p. 216",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.\nVeterano: O bônus em rolagens de dano corpo a corpo muda para +1d10.\nMestre: Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo muda para +2d8.\nO gorlogg alfa tem as mesmas estatísticas de um gorlogg."
},
{
"n": "Hiena",
"t": "esp",
"tp": [
"esp",
"mont"
],
"st": "perseguidor",
"tam": "",
"tm": [
"med"
],
"rot": "Especial (perseguidor) ou montaria (Médio)",
"pg": 119,
"I": "+2 em Furtividade e Sobrevivência.",
"V": "Você pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.",
"M": "Você pode usar Sentidos Aguçados.",
"nt": "Alternativamente, uma hiena pode ser uma montaria Média com as estatísticas de um hienodonte (a seguir).",
"fm": "",
"f": "Ameaças de Arton p. 119",
"sb": "Especial (perseguidor) ou montaria (Médio)",
"d": "Iniciante: +2 em Furtividade e Sobrevivência.\nVeterano: Você pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.\nMestre: Você pode usar Sentidos Aguçados.\nAlternativamente, uma hiena pode ser uma montaria Média com as estatísticas de um hienodonte (a seguir)."
},
{
"n": "Hienodonte",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 120,
"I": "Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.",
"M": "Quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 120",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você pode usar Oportunismo. Se possuir esse poder, em vez disso seu custo diminui em –1 PM.\nMestre: Quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre."
},
{
"n": "Hipossauro",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 297,
"I": "Seu deslocamento muda para 12m e você recebe +2 em Diplomacia (hippossauro macho) ou em Furtividade (hipossauro fêmea).",
"V": "Seu deslocamento muda para 15m e, uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.",
"M": "Muda o bônus na perícia para +4 e você recebe uma ação de movimento extra (apenas para se deslocar).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 297",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +2 em Diplomacia (hippossauro macho) ou em Furtividade (hipossauro fêmea).\nVeterano: Seu deslocamento muda para 15m e, uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.\nMestre: Muda o bônus na perícia para +4 e você recebe uma ação de movimento extra (apenas para se deslocar)."
},
{
"n": "Homúnculo",
"t": "esp",
"tp": [
"esp",
"fam"
],
"st": "ajudante",
"tam": "",
"tm": [],
"rot": "Especial (ajudante) ou familiar",
"pg": 193,
"I": "Seus venenos causam a perda de +1 PV por dado.",
"V": "Uma vez por rodada, quando faz um ataque, você pode gastar 1 PM. Se acertar o ataque, causa a perda de 1d12 PV por veneno.",
"M": "A perda de PV aumenta para +2 por dado.",
"nt": "",
"fm": "O homúnculo fornece +1 PM para gastar em aprimoramentos sempre que você lança uma magia de transmutação ou veneno.",
"f": "Ameaças de Arton p. 193",
"sb": "Especial (ajudante) ou familiar",
"d": "Iniciante: Seus venenos causam a perda de +1 PV por dado.\nVeterano: Uma vez por rodada, quando faz um ataque, você pode gastar 1 PM. Se acertar o ataque, causa a perda de 1d12 PV por veneno.\nMestre: A perda de PV aumenta para +2 por dado.\nComo familiar: O homúnculo fornece +1 PM para gastar em aprimoramentos sempre que você lança uma magia de transmutação ou veneno."
},
{
"n": "Kill’bone",
"t": "esp",
"tp": [
"esp"
],
"st": "perseguidor",
"tam": "",
"tm": [],
"rot": "Especial (perseguidor)",
"pg": 194,
"I": "Você recebe faro e, uma vez por rodada, +1d6 em uma rolagem de dano corpo a corpo (o dano extra é dobrado contra finntroll e trolls).",
"V": "O bônus em rolagens de dano muda para +1d8 e você recebe +2 em testes de perícia contra finntroll e trolls.",
"M": "O bônus em rolagens de dano muda para +1d10 e você não pode ser flanqueado.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 194",
"sb": "Especial (perseguidor)",
"d": "Iniciante: Você recebe faro e, uma vez por rodada, +1d6 em uma rolagem de dano corpo a corpo (o dano extra é dobrado contra finntroll e trolls).\nVeterano: O bônus em rolagens de dano muda para +1d8 e você recebe +2 em testes de perícia contra finntroll e trolls.\nMestre: O bônus em rolagens de dano muda para +1d10 e você não pode ser flanqueado."
},
{
"n": "Ko-kabuto",
"t": "esp",
"tp": [
"esp",
"mont"
],
"st": "guardião",
"tam": "",
"tm": [
"peq"
],
"rot": "Especial (guardião) ou montaria (Pequeno)",
"pg": 154,
"I": "Você recebe visão na penumbra e +1 na Defesa.",
"V": "Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.",
"M": "O bônus na Defesa muda para +2 e o bônus em rolagens de dano muda para +1d10.",
"nt": "Alternativamente, um ko-kabuto pode ser uma montaria Pequena (adequada a criaturas Minúsculas) com as estatísticas de um dai-kabuto (a seguir).",
"fm": "",
"f": "Ameaças de Arton p. 154",
"sb": "Especial (guardião) ou montaria (Pequeno)",
"d": "Iniciante: Você recebe visão na penumbra e +1 na Defesa.\nVeterano: Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.\nMestre: O bônus na Defesa muda para +2 e o bônus em rolagens de dano muda para +1d10.\nAlternativamente, um ko-kabuto pode ser uma montaria Pequena (adequada a criaturas Minúsculas) com as estatísticas de um dai-kabuto (a seguir)."
},
{
"n": "Kobold",
"t": "esp",
"tp": [
"esp"
],
"st": "combatente",
"tam": "",
"tm": [],
"rot": "Especial (combatente)",
"pg": 181,
"I": "Você recebe +1 em testes de ataque e rolagens de dano contra inimigos que esteja flanqueando (total de +3 de ataque).",
"V": "Os bônus acima aumentam para +2.",
"M": "Você pode flanquear mesmo criaturas que não podem ser flanqueadas.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 181",
"sb": "Especial (combatente)",
"d": "Iniciante: Você recebe +1 em testes de ataque e rolagens de dano contra inimigos que esteja flanqueando (total de +3 de ataque).\nVeterano: Os bônus acima aumentam para +2.\nMestre: Você pode flanquear mesmo criaturas que não podem ser flanqueadas."
},
{
"n": "Leão",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 217,
"I": "Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em rolagens de dano corpo a corpo.",
"V": "Quando faz uma investida, o bônus em rolagens de dano corpo a corpo dobra.",
"M": "Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo muda para +1d10.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 217",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em rolagens de dano corpo a corpo.\nVeterano: Quando faz uma investida, o bônus em rolagens de dano corpo a corpo dobra.\nMestre: Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo muda para +1d10."
},
{
"n": "Malafex",
"t": "esp",
"tp": [
"esp"
],
"st": "ajudante",
"tam": "",
"tm": [],
"rot": "Especial (ajudante)",
"pg": 197,
"I": "Você pode usar Sorte dos Loucos. Se já tiver esse poder, a perda de PM é reduzida para 1d4.",
"V": "Você pode usar Sorte dos Loucos em aliados voluntários em alcance curto (caso falhe, o aliado perde os PM).",
"M": "Quando um inimigo em alcance curto faz um teste, você pode gastar 2 PM para forçá-lo a rolar novamente o dado. Se ainda assim ele passar, você perde 1d6 PM (ou 1d4 se tiver Sorte dos Loucos).",
"nt": "Apenas devotos de nimb.",
"fm": "",
"f": "Ameaças de Arton p. 197",
"sb": "Especial (ajudante)",
"d": "Iniciante: Você pode usar Sorte dos Loucos. Se já tiver esse poder, a perda de PM é reduzida para 1d4.\nVeterano: Você pode usar Sorte dos Loucos em aliados voluntários em alcance curto (caso falhe, o aliado perde os PM).\nMestre: Quando um inimigo em alcance curto faz um teste, você pode gastar 2 PM para forçá-lo a rolar novamente o dado. Se ainda assim ele passar, você perde 1d6 PM (ou 1d4 se tiver Sorte dos Loucos).\nApenas devotos de nimb."
},
{
"n": "Mamute",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 350,
"I": "",
"V": "",
"M": "",
"nt": "Fornece os mesmos benefícios que um elefante (p. 216).",
"fm": "",
"f": "Ameaças de Arton p. 350",
"sb": "Montaria (Enorme)",
"d": "Fornece os mesmos benefícios que um elefante (p. 216)."
},
{
"n": "Pakk",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 94,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um pakk familiar permite que você lance Explosão de Chamas. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.",
"f": "Ameaças de Arton p. 94",
"sb": "Familiar",
"d": "Como familiar: Um pakk familiar permite que você lance Explosão de Chamas. Caso aprenda novamente essa magia, seu custo diminui em –1 PM."
},
{
"n": "Pantera",
"t": "esp",
"tp": [
"esp"
],
"st": "assassino",
"tam": "",
"tm": [],
"rot": "Especial (assassino)",
"pg": 218,
"I": "Uma vez por rodada, quando causa dano com um ataque corpo a corpo, você pode deixar o alvo sangrando.",
"V": "A CD dos testes para remover um sangramento que você provoca aumenta em +2.",
"M": "Os sangramentos que você provoca exigem dois sucessos em testes para serem removidos.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 218",
"sb": "Especial (assassino)",
"d": "Iniciante: Uma vez por rodada, quando causa dano com um ataque corpo a corpo, você pode deixar o alvo sangrando.\nVeterano: A CD dos testes para remover um sangramento que você provoca aumenta em +2.\nMestre: Os sangramentos que você provoca exigem dois sucessos em testes para serem removidos."
},
{
"n": "Perdigueiro troll",
"t": "esp",
"tp": [
"esp"
],
"st": "perseguidor",
"tam": "",
"tm": [],
"rot": "Especial (perseguidor)",
"pg": 343,
"I": "Você recebe +2 em Percepção e Sobrevivência.",
"V": "Você recebe +2 em testes para agarrar e derrubar, e pode manter uma criatura Grande ou menor agarrada sem ocupar uma mão.",
"M": "Muda os bônus para +5 e, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode usar a manobra agarrar como uma reação.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 343",
"sb": "Especial (perseguidor)",
"d": "Iniciante: Você recebe +2 em Percepção e Sobrevivência.\nVeterano: Você recebe +2 em testes para agarrar e derrubar, e pode manter uma criatura Grande ou menor agarrada sem ocupar uma mão.\nMestre: Muda os bônus para +5 e, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode usar a manobra agarrar como uma reação."
},
{
"n": "Platan",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 322,
"I": "Seu deslocamento muda para natação 9m e e você recebe uma ação de movimento extra (apenas para se deslocar).",
"V": "Uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura em alcance curto.",
"M": "Seu deslocamento de natação muda para 15m e você pode também gastar 4 PM para causar 6d6 pontos de dano de impacto em uma criatura em alcance curto.",
"nt": "A Tabela A-2 (p. 417) lista o platan como Médio, mas a ficha (p. 322) o descreve como Grande.",
"fm": "",
"f": "Ameaças de Arton p. 322",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para natação 9m e e você recebe uma ação de movimento extra (apenas para se deslocar).\nVeterano: Uma vez por rodada, você pode gastar 1 PM para causar 2d6 pontos de dano de impacto em uma criatura em alcance curto.\nMestre: Seu deslocamento de natação muda para 15m e você pode também gastar 4 PM para causar 6d6 pontos de dano de impacto em uma criatura em alcance curto.\nA Tabela A-2 (p. 417) lista o platan como Médio, mas a ficha (p. 322) o descreve como Grande."
},
{
"n": "Rinoceronte",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 219,
"I": "Seu deslocamento muda para 12m e você recebe +2 em testes de ataque quando faz investidas.",
"V": "Você pode usar Carga de Cavalaria. Se já possui esse poder, o bônus no dano em investida aumenta em +1d8.",
"M": "Quando faz uma investida, você ignora 10 pontos de redução de dano do alvo.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 219",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +2 em testes de ataque quando faz investidas.\nVeterano: Você pode usar Carga de Cavalaria. Se já possui esse poder, o bônus no dano em investida aumenta em +1d8.\nMestre: Quando faz uma investida, você ignora 10 pontos de redução de dano do alvo."
},
{
"n": "Rinoceronte lanoso",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 219,
"I": "Seu deslocamento muda para 12m e você recebe +2 em testes de ataque quando faz investidas.",
"V": "Você pode usar Carga de Cavalaria. Se possui esse poder, o bônus no dano em investida aumenta em +1d8.",
"M": "Seu deslocamento não é afetado por gelo ou neve.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 219",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +2 em testes de ataque quando faz investidas.\nVeterano: Você pode usar Carga de Cavalaria. Se possui esse poder, o bônus no dano em investida aumenta em +1d8.\nMestre: Seu deslocamento não é afetado por gelo ou neve."
},
{
"n": "Sapo atroz",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 35,
"I": "Seu deslocamento muda para 9m (normal e de natação) e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +5 em testes de Atletismo para saltar.",
"V": "Você recebe +2 em testes para derrubar e desarmar.",
"M": "Muda o bônus de Atletismo para +10 e, uma vez por rodada, você pode gastar 1 PM para fazer uma manobra desarmar ou derrubar contra um alvo a até 3m.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 35",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m (normal e de natação) e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +5 em testes de Atletismo para saltar.\nVeterano: Você recebe +2 em testes para derrubar e desarmar.\nMestre: Muda o bônus de Atletismo para +10 e, uma vez por rodada, você pode gastar 1 PM para fazer uma manobra desarmar ou derrubar contra um alvo a até 3m."
},
{
"n": "Selako",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 322,
"I": "Seu deslocamento muda para natação 15m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"V": "O bônus de dano aumenta para +2d6.",
"M": "Seu deslocamento de natação muda para 18m e, quando você usa o bônus de dano do selako contra uma criatura, ela fica sangrando.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 322",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para natação 15m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.\nVeterano: O bônus de dano aumenta para +2d6.\nMestre: Seu deslocamento de natação muda para 18m e, quando você usa o bônus de dano do selako contra uma criatura, ela fica sangrando."
},
{
"n": "Stagh",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 354,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um stagh concede +1 na CD de suas magias de frio.",
"f": "Ameaças de Arton p. 354",
"sb": "Familiar",
"d": "Como familiar: Um stagh concede +1 na CD de suas magias de frio."
},
{
"n": "Tatu-montanha",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 220,
"I": "Seu deslocamento muda para 9m (normal e de natação) e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você recebe +1 na Defesa e redução de ácido 5.",
"M": "Muda o bônus na Defesa para +2 e a redução de ácido para 10.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 220",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 9m (normal e de natação) e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você recebe +1 na Defesa e redução de ácido 5.\nMestre: Muda o bônus na Defesa para +2 e a redução de ácido para 10."
},
{
"n": "Tentacute",
"t": "esp",
"tp": [
"esp",
"fam"
],
"st": "vigilante",
"tam": "",
"tm": [],
"rot": "Especial (vigilante) ou familiar",
"pg": 194,
"I": "Você recebe +2 em Percepção e, quando faz um teste de Ladinagem para punga, pode rolar dois dados e usar o melhor resultado.",
"V": "Uma vez por rodada, você pode gastar uma ação de movimento e 1 PM para fazer um teste de Ladinagem para punga contra um alvo em alcance curto que possa ser alcançado pelo tentacute.",
"M": "O bônus em Percepção se torna +4 e o alcance da punga muda para médio.",
"nt": "",
"fm": "Um tentacute familiar pode ser usado, uma vez por rodada, para sacar ou guardar um item, ou para pegar um item solto Pequeno ou menor (1 espaço ou menos) em alcance curto e que ele consiga alcançar.",
"f": "Ameaças de Arton p. 194",
"sb": "Especial (vigilante) ou familiar",
"d": "Iniciante: Você recebe +2 em Percepção e, quando faz um teste de Ladinagem para punga, pode rolar dois dados e usar o melhor resultado.\nVeterano: Uma vez por rodada, você pode gastar uma ação de movimento e 1 PM para fazer um teste de Ladinagem para punga contra um alvo em alcance curto que possa ser alcançado pelo tentacute.\nMestre: O bônus em Percepção se torna +4 e o alcance da punga muda para médio.\nComo familiar: Um tentacute familiar pode ser usado, uma vez por rodada, para sacar ou guardar um item, ou para pegar um item solto Pequeno ou menor (1 espaço ou menos) em alcance curto e que ele consiga alcançar."
},
{
"n": "Terrier",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 96,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um terrier familiar concede redução de dano 2/impacto.",
"f": "Ameaças de Arton p. 96",
"sb": "Familiar",
"d": "Como familiar: Um terrier familiar concede redução de dano 2/impacto."
},
{
"n": "Tigre",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 218,
"I": "Seu deslocamento muda para 12m e você recebe +5 em Iniciativa.",
"V": "Na primeira rodada de combate, você recebe +5 em testes de ataque e rolagens de dano com armas.",
"M": "Seu deslocamento muda para 15m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 218",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe +5 em Iniciativa.\nVeterano: Na primeira rodada de combate, você recebe +5 em testes de ataque e rolagens de dano com armas.\nMestre: Seu deslocamento muda para 15m e você recebe uma ação de movimento extra por turno (apenas para se deslocar)."
},
{
"n": "Trobo",
"t": "mont",
"tp": [
"mont",
"carga"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Besta de carga ou montaria (Grande)",
"pg": 220,
"I": "Seu deslocamento muda para 9m e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +1 em testes de resistência.",
"V": "Seu deslocamento muda para 12m e o bônus em testes de resistência muda para +2.",
"M": "O bônus em testes de resistência muda para +5.",
"nt": "Também pode ser usado como parceiro besta de carga (veja a seção Besta de Carga).",
"fm": "",
"f": "Ameaças de Arton p. 220",
"sb": "Besta de carga ou montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 9m e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +1 em testes de resistência.\nVeterano: Seu deslocamento muda para 12m e o bônus em testes de resistência muda para +2.\nMestre: O bônus em testes de resistência muda para +5.\nTambém pode ser usado como parceiro besta de carga (veja a seção Besta de Carga)."
},
{
"n": "Troll montaria",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 345,
"I": "Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.",
"V": "O bônus em rolagens aumenta para +1d10 e você recebe +2 em testes para agarrar e derrubar.",
"M": "O bônus em rolagens aumenta para +2d8 e o bônus para agarrar e derrubar aumenta para +5.",
"nt": "Um troll derrotado e conquistado por um personagem treinado em Adestramento.",
"fm": "",
"f": "Ameaças de Arton p. 345",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.\nVeterano: O bônus em rolagens aumenta para +1d10 e você recebe +2 em testes para agarrar e derrubar.\nMestre: O bônus em rolagens aumenta para +2d8 e o bônus para agarrar e derrubar aumenta para +5.\nUm troll derrotado e conquistado por um personagem treinado em Adestramento."
},
{
"n": "Tumarkhân",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 221,
"I": "Seu deslocamento muda para 12m e seu limite de carga aumenta em 5 espaços.",
"V": "Você recebe uma ação de movimento extra por turno (apenas para se deslocar) e, uma vez por rodada, +1d8 em uma rolagem de dano corpo a corpo.",
"M": "O bônus no limite de carga muda para 10 espaços e, em testes de Força ou de perícia baseada em Força, você pode gastar 2 PM para rolar dois dados e usar o melhor resultado.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 221",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 12m e seu limite de carga aumenta em 5 espaços.\nVeterano: Você recebe uma ação de movimento extra por turno (apenas para se deslocar) e, uma vez por rodada, +1d8 em uma rolagem de dano corpo a corpo.\nMestre: O bônus no limite de carga muda para 10 espaços e, em testes de Força ou de perícia baseada em Força, você pode gastar 2 PM para rolar dois dados e usar o melhor resultado."
},
{
"n": "Tuntram",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 249,
"I": "Seu deslocamento muda para 9m e você recebe +2 em testes de ataque para derrubar e empurrar.",
"V": "Você recebe cobertura leve contra ataques à distância e uma ação de movimento extra (apenas para se deslocar).",
"M": "Você recebe +2 em testes de ataque para atropelar e, quando faz essa manobra, o oponente não tem a opção de sair do caminho (mas ainda pode resistir com teste oposto). Ao atropelar uma criatura, você pode gastar 1 PM para fazer um ataque extra contra ela.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 249",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 9m e você recebe +2 em testes de ataque para derrubar e empurrar.\nVeterano: Você recebe cobertura leve contra ataques à distância e uma ação de movimento extra (apenas para se deslocar).\nMestre: Você recebe +2 em testes de ataque para atropelar e, quando faz essa manobra, o oponente não tem a opção de sair do caminho (mas ainda pode resistir com teste oposto). Ao atropelar uma criatura, você pode gastar 1 PM para fazer um ataque extra contra ela."
},
{
"n": "T’peel",
"t": "fam",
"tp": [
"fam"
],
"st": "",
"tam": "",
"tm": [],
"rot": "Familiar",
"pg": 91,
"I": "",
"V": "",
"M": "",
"nt": "",
"fm": "Um t’peel familiar pode carregar 2 espaços de itens e permite que você lance Queda Suave.",
"f": "Ameaças de Arton p. 91",
"sb": "Familiar",
"d": "Como familiar: Um t’peel familiar pode carregar 2 espaços de itens e permite que você lance Queda Suave."
},
{
"n": "Unicórnio",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 226,
"I": "Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Seu deslocamento muda para 15m e você pode lançar Purificação. Se aprender essa magia, seu custo é reduzido em –1 PM.",
"M": "Cada dado de seus efeitos mágicos de cura aumenta em um passo (até o máximo de d12). Unicórnios só aceitam ser cavalgados por pessoas que considerem dignas e seus critérios nem sempre são transparentes. O mestre tem a palavra final sobre se um personagem é digno de cavalgar um unicórnio..",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 226",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Seu deslocamento muda para 15m e você pode lançar Purificação. Se aprender essa magia, seu custo é reduzido em –1 PM.\nMestre: Cada dado de seus efeitos mágicos de cura aumenta em um passo (até o máximo de d12). Unicórnios só aceitam ser cavalgados por pessoas que considerem dignas e seus critérios nem sempre são transparentes. O mestre tem a palavra final sobre se um personagem é digno de cavalgar um unicórnio.."
},
{
"n": "Urso das cavernas",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "eno",
"tm": [],
"rot": "Montaria (Enorme)",
"pg": 223,
"I": "Seu deslocamento muda para 12m e você recebe redução de dano 2.",
"V": "Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado desta forma.",
"M": "Muda a redução de dano para 5.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 223",
"sb": "Montaria (Enorme)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe redução de dano 2.\nVeterano: Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado desta forma.\nMestre: Muda a redução de dano para 5."
},
{
"n": "Urso das neves",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 354,
"I": "Seu deslocamento muda para 12m e você recebe redução de frio 5.",
"V": "Seu deslocamento muda para 12m (normal e de natação) e a redução de frio aumenta para 10.",
"M": "A redução de frio aumenta para 20.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 354",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe redução de frio 5.\nVeterano: Seu deslocamento muda para 12m (normal e de natação) e a redução de frio aumenta para 10.\nMestre: A redução de frio aumenta para 20."
},
{
"n": "Urso panda",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "med",
"tm": [],
"rot": "Montaria (Média)",
"pg": 223,
"I": "Seu deslocamento muda para 9m e você recebe +2 em Diplomacia e uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você pode usar Rolamento Defensivo. Caso possua esse poder, em vez disso o custo para usá-lo diminui em –1 PM.",
"M": "Você pode usar Aparência Inofensiva. Se possuir esse poder, a CD para resistir a ele aumenta em +2.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 223",
"sb": "Montaria (Média)",
"d": "Iniciante: Seu deslocamento muda para 9m e você recebe +2 em Diplomacia e uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você pode usar Rolamento Defensivo. Caso possua esse poder, em vez disso o custo para usá-lo diminui em –1 PM.\nMestre: Você pode usar Aparência Inofensiva. Se possuir esse poder, a CD para resistir a ele aumenta em +2."
},
{
"n": "Urso pardo",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 223,
"I": "Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.",
"V": "Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado por vez.",
"M": "Muda o bônus em rolagens de dano corpo a corpo para +1d10.",
"nt": "",
"fm": "",
"f": "Ameaças de Arton p. 223",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.\nVeterano: Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra agarrar como uma ação livre. Essa manobra não deixa sua mão ocupada, mas você só pode manter um inimigo agarrado por vez.\nMestre: Muda o bônus em rolagens de dano corpo a corpo para +1d10."
},
{
"n": "Verilêmur",
"t": "esp",
"tp": [
"esp"
],
"st": "vigilante",
"tam": "",
"tm": [],
"rot": "Especial (vigilante)",
"pg": 196,
"I": "Você pode lançar a magia Círculo da Justiça (atributo-chave Sabedoria); se aprender essa magia, seu custo diminui em –1 PM.",
"V": "Quando falha em um teste de resistência contra uma magia, você pode gastar 2 PM para rolar novamente esse teste (apenas uma vez por teste).",
"M": "A CD para resistir à sua magia Círculo da Justiça aumenta em +5.",
"nt": "Apenas devotos de khalmyr.",
"fm": "",
"f": "Ameaças de Arton p. 196",
"sb": "Especial (vigilante)",
"d": "Iniciante: Você pode lançar a magia Círculo da Justiça (atributo-chave Sabedoria); se aprender essa magia, seu custo diminui em –1 PM.\nVeterano: Quando falha em um teste de resistência contra uma magia, você pode gastar 2 PM para rolar novamente esse teste (apenas uma vez por teste).\nMestre: A CD para resistir à sua magia Círculo da Justiça aumenta em +5.\nApenas devotos de khalmyr."
},
{
"n": "Warg",
"t": "mont",
"tp": [
"mont"
],
"st": "",
"tam": "gra",
"tm": [],
"rot": "Montaria (Grande)",
"pg": 224,
"I": "Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).",
"V": "Você recebe +2 em Furtividade e pode usar a habilidade Ataque Furtivo +2d6 (se já possui Ataque Furtivo, o bônus de dano se acumula).",
"M": "Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.",
"nt": "Não causa penalidades em Furtividade por seu tamanho.",
"fm": "",
"f": "Ameaças de Arton p. 224",
"sb": "Montaria (Grande)",
"d": "Iniciante: Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).\nVeterano: Você recebe +2 em Furtividade e pode usar a habilidade Ataque Furtivo +2d6 (se já possui Ataque Furtivo, o bônus de dano se acumula).\nMestre: Uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.\nNão causa penalidades em Furtividade por seu tamanho."
}
];
})();
