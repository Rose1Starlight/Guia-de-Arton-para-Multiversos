/* =====================================================================
   PARCEIROS — Tormenta20 Jogo do Ano, Capítulo 6 (O Mestre, pp. 260–262).
   Os 12 tipos de parceiro (Adepto … Vigilante) e as 6 montarias do livro básico.
   Acrescenta entradas a CATALOGO.par (mesmos campos de parceiros.js). Carregado depois dele.
   Também define PARC_REGRAS, o texto das regras mostrado na ficha e no Compêndio.
   ===================================================================== */
(function(){
const F=p=>'Jogo do Ano p. '+p;
function mk(n,t,st,tam,tm,rot,pg,I,V,M,nt){
 const o={n,t,tp:[t],st,tam,tm,rot,pg,I,V,M,nt:nt||'',fm:'',f:F(pg),sb:rot};
 o.d=[I&&'Iniciante: '+I,V&&'Veterano: '+V,M&&'Mestre: '+M,nt].filter(Boolean).join('\n');return o}
const esp=(n,st,pg,I,V,M,nt)=>{const o=mk(n+' (tipo de parceiro)','esp',st,'',[],'Tipo de parceiro especial ('+st+')',pg,I,V,M,nt);return o};

const lista=[
 esp('Adepto','adepto',260,'O custo para lançar suas magias de 1º círculo diminui –1 PM.','Como acima, mas também reduz o custo de suas magias de 2º círculo.','Como acima, e esta redução se torna cumulativa com outras reduções.','Um conjurador capaz de ajudá-lo a lançar suas magias.'),
 esp('Ajudante','ajudante',260,'Você recebe +2 em duas perícias.','Muda para +2 em três perícias.','Muda para +4 em três perícias.','Um bardo, nobre ou sábio que ajuda com palavras firmes ou encorajadoras. As perícias são definidas pelo parceiro. Um ajudante não pode fornecer bônus em Luta ou Pontaria.'),
 esp('Assassino','assassino',260,'Você pode usar a habilidade Ataque Furtivo +1d6. Se já possui a habilidade, o bônus é cumulativo.','Além do Ataque Furtivo, fornece bônus por flanquear contra um inimigo por rodada.','Muda o dano do Ataque Furtivo para +2d6.','Um ladino ou outro tipo furtivo e letal. Além de fornecer +2 em testes de ataque corpo a corpo, o bônus por flanquear facilita que o personagem use seu Ataque Furtivo.'),
 esp('Atirador','atirador',261,'Uma vez por rodada, você recebe +1d6 em uma rolagem de dano à distância.','Muda para +1d10.','Muda para +2d8.','Um arqueiro, besteiro ou outro combatente à distância.'),
 esp('Combatente','combatente',261,'+2 em testes de ataque.','Muda para +3 em testes de ataque.','Muda para +4 em testes de ataque e, uma vez por rodada, você pode gastar 5 PM para fazer um ataque extra.','Um bucaneiro, guerreiro, paladino ou animal de caça.'),
 esp('Destruidor','destruidor',261,'Uma vez por rodada, como uma ação livre, você pode gastar 1 PM para causar 2d6 pontos de dano de ácido, eletricidade, fogo ou frio (de acordo com o parceiro) em um alvo em alcance curto.','Como acima, mas você também pode gastar 2 PM para causar 4d6 pontos de dano.','Como acima, mas você também pode gastar 4 PM para causar 6d6 pontos de dano em uma área de 6m de raio em alcance médio.','Um arcanista ou inventor.'),
 esp('Fortão','fortão',261,'Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.','Muda para +1d12.','Muda para +3d6.','Um bárbaro, lutador ou outro tipo que bate primeiro e pensa depois.'),
 esp('Guardião','guardião',261,'Você recebe +2 na Defesa.','Muda para +3.','Muda para +4 na Defesa e +2 em testes de resistência.','Um cavaleiro, cão de guarda ou outro NPC cuja função primária é proteger.'),
 esp('Magivocador','magivocador',261,'O dano de suas magias aumenta em +1 dado do mesmo tipo.','Como acima, e a CD para resistir a suas magias aumenta em +1.','Como acima, mas dobra os bônus (para um total de +2 dados de dano e +2 na CD).','Um conjurador especializado em magias ofensivas.'),
 esp('Médico','médico',261,'Uma vez por rodada você pode gastar 1 PM para curar 1d8+1 PV de uma criatura adjacente.','Como acima, mas você pode gastar 3 PM para curar 3d8+3 PV ou remover uma condição prejudicial (como abalado ou fatigado).','Como acima, mas você também pode gastar 5 PM para curar 6d8+6 PV.','Um clérigo, druida, herbalista ou outro NPC com capacidades curativas.'),
 esp('Perseguidor','perseguidor',261,'+2 em Percepção e Sobrevivência.','Você pode usar Sentidos Aguçados.','Você pode usar Percepção às Cegas.','Um caçador, animal farejador ou outro especialista em localizar alvos.'),
 esp('Vigilante','vigilante',261,'+2 em Percepção e Iniciativa.','Você pode usar Esquiva Sobrenatural.','Você pode usar Olhos nas Costas.','Um vigia ou animal de guarda, sempre atento aos arredores.'),
 mk('Cavalo','mont','','gra',['med'],'Montaria (Grande)',262,'Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).','Como acima, mas seu deslocamento muda para 15m e você recebe +2 em ataques corpo a corpo.','Como acima, mas você recebe uma segunda ação de movimento extra por turno (novamente, apenas para se deslocar).','A montaria mais comum do Reinado. Estas estatísticas também se aplicam a pôneis (tamanho Médio).'),
 mk('Cão de caça','mont','','med',['peq'],'Montaria (Médio ou Pequeno)',262,'Seu deslocamento muda para 9m, você pode usar faro e recebe uma ação de movimento extra por turno (apenas para se deslocar).','Como acima, mas seu deslocamento muda para 12m e você recebe +2 na Defesa.','Como acima; além disso, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.','Cães de porte adequado são montarias comuns para personagens Pequenos ou Minúsculos.'),
 mk('Lobo-das-cavernas','mont','','gra',['med'],'Montaria (Grande)',262,'Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).','Como acima, mas seu deslocamento muda para 15m e, uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.','Como acima; além disso, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.','Primos primitivos e maiores dos lobos comuns, usados como montaria por goblinoides e aventureiros selvagens. Estas estatísticas também se aplicam a lobos comuns (tamanho Médio).'),
 mk('Grifo','mont','','gra',[],'Montaria (Grande)',262,'Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo (um grifo iniciante é um filhote e não pode ser usado como montaria).','Como acima, mas pode ser usado como montaria, mudando seu deslocamento para voo 18m.','Como acima, mas você recebe uma ação de movimento extra por turno (apenas para se deslocar).','Esta fera majestosa é muito cobiçada por heróis. Encontrar um grifo à venda é quase impossível!'),
 mk('Gorlogg (Jogo do Ano)','mont','','gra',[],'Montaria (Grande)',262,'Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.','Como acima, mas o bônus em rolagens de dano corpo a corpo muda para +1d10.','Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo muda para +2d8.','Esta besta primitiva é usada como montaria pelos mais selvagens.'),
 mk('Trobo (Jogo do Ano)','mont','','gra',[],'Montaria (Grande)',262,'Seu deslocamento muda para 9m e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +1 em testes de resistência.','Como acima, mas seu deslocamento muda para 12m e o bônus em testes de resistência muda para +2.','Como acima, mas o bônus em testes de resistência muda para +5.','Usados como animais de carga e tração, trobos também servem como montarias.')
];
CATALOGO.par.push(...lista);

window.PARC_REGRAS=[
 ['Usando parceiros',[
  'Parceiros são NPCs que se aventuram com o grupo. Podem ser adquiridos por habilidades, contratados ou comprados (animais e construtos) ou recebidos como recompensa.',
  'Os heróis são os protagonistas: o parceiro é coadjuvante. Use-o em situações especiais, como antes de enfrentar um vilão poderoso, ou como recompensa por boas ideias e missões. Dê personalidade a ele e arranje motivos para que não esteja sempre presente. Ele pode ser interpretado pelo jogador que o escolheu, se o grupo preferir.']],
 ['Regras',[
  'Parceiros não têm turno nem realizam ações: cada um ajuda um personagem, fornecendo um bônus que depende do tipo e do poder (iniciante, veterano ou mestre). Essa classificação é abstrata, não indica classe e nível do NPC, e fica a cargo do mestre. Parceiros dados por habilidades só mudam de poder quando a habilidade manda.',
  'Cada parceiro ajuda apenas um personagem por vez. No início do seu turno, você pode gastar uma ação de movimento para passar um parceiro a outro personagem em alcance curto até o fim da cena (com um animal, é preciso ser treinado em Adestramento).',
  'Limite: personagens iniciantes (até o 4º nível) podem ter 1 parceiro; veteranos e campeões (5º ao 16º), até 2; lenda (17º em diante), até 3. Um parceiro temporário além do limite não dá benefício, mas pode ser passado a outro personagem.',
  'Parceiros não podem ser alvos de ações hostis, mas em situações dramáticas o mestre pode decidir que algo acontece com eles (o cavalo capturado por orcs pode ser devorado!).',
  'O mestre pode criar outros parceiros ou misturar benefícios: um cavaleiro da Luz mestre pode dar +3 em ataque e +2 na Defesa (um combatente veterano e um guardião iniciante).']],
 ['Montarias e combate montado',[
  'Para usar uma montaria você precisa montar; para passá-la a outro aliado, precisa desmontar antes. Ambas são ações de movimento.',
  'Montado, gaste uma ação de movimento e faça um teste de Cavalgar (CD 10) por turno para guiá-la. Se passar, recebe os benefícios. Se falhar, perde a ação de movimento; falhando por 5 ou mais, cai e sofre 1d6 de dano. Treinado em Cavalgar, você recebe os bônus automaticamente, sem gastar a ação nem fazer o teste.',
  'Se sofrer dano, faça um teste de Cavalgar (CD igual ao dano). Se falhar, cai e sofre 1d6 de dano. Com o poder Ginete, não precisa fazer esse teste.',
  'Cada montaria tem uma categoria de tamanho. Só se pode montar uma criatura maior que você; montado, você usa o tamanho da montaria para o espaço que ocupa e para o modificador de Furtividade.',
  'O balanço da montaria em movimento impõe –2 em ataques à distância e conta como condição ruim para lançar magias. Com o poder Ginete, nenhuma dessas penalidades.',
  'Montarias compradas são sempre parceiros iniciantes; as dadas por habilidades têm o poder definido pela habilidade. Nem todo animal é fácil de achar: um grifo à venda é quase impossível.']],
 ['Variante: parceiros vulneráveis',[
  'Sempre que um personagem sofre dano, role um dado para cada parceiro: d4 para iniciantes, d6 para veteranos e d8 para mestres. Com um 1, o parceiro fica ferido (sem efeito por si só). Um novo 1 num parceiro já ferido o mata. O jogador decide se continua usando um parceiro ferido ou o poupa. Recomendada só para parceiros circunstanciais, não para os de habilidades de classe.']]
];
/* limite de parceiros pelo nível total do personagem */
window.parLimite=n=>n>=17?3:n>=5?2:1;
})();
