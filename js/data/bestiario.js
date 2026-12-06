/* =====================================================================
   BESTIÁRIO DE ARTON (Jambô, 2026) — Apêndice A e fichas das criaturas
   • 5 raças jogáveis (Elfo-do-Gelo, Lâmia, Manotauro, Salamandra, Vampiro) + poderes raciais
     e Bênçãos Vampíricas (opcionais: entram com o:1, não são adicionadas automaticamente)
   • Parceiros: montarias, parceiros especiais, engenhômatos, aspectos de divindades e familiares
   Acrescenta entradas a CATALOGO.rac, CATALOGO.pod e CATALOGO.par. Carregado depois de parceiros-jda.js.
   Divergências do livro (Tabela A-1/A-2 x texto): vale o texto da criatura; veja as notas nos itens.
   ===================================================================== */
(function(){
const F=p=>'Bestiário de Arton p. '+p;

/* ---------------- RAÇAS ---------------- */
const A=(f,d,c,i,s,ca)=>({for:f,des:d,con:c,int:i,sab:s,car:ca});
const RACAS=[
{n:'Elfo-do-Gelo',a:A(0,1,-1,0,2,0),d:'Graça de Beluhga, Herança Gélida, Sentidos Glaciais. Longevidade x5. Devoção: Allihanna, Beluhga, Kallyadranoch, Marah, Megalokk.',f:F('62')},
{n:'Lâmia',a:A(0,0,-1,0,1,2),tam:'gra',d:'Corpo Felino (Grande, deslocamento 12m), Magia das Lâmias, Natureza Predadora (monstro), Toque Psíquico. Longevidade x2. Devoção: Canastra, Hyninn, Irione, Kallyadranoch, Sszzaas.',f:F('101')},
{n:'Manotauro',a:A(2,0,1,-1,-2,0),tam:'gra',d:'Cascos, Chifres, Corpulento (Grande, deslocamento 12m), Medo de Altura. Longevidade normal. Devoção: Allihanna, Deus do Medo, Hippion, Keenn, Lamashtu, Megalokk, Sszzaas, Tauron. Obs.: a Tabela A-1 (p. 183) lista Sabedoria –1; vale o texto da raça (p. 113), Sabedoria –2.',f:F('113')},
{n:'Salamandra',a:A(0,1,2,0,0,-1),d:'Calor Natural, Cauda, Cria das Chamas (espírito), Fraqueza Glacial; poder de raça Alma da Fornalha (7º nível). Longevidade x2. Devoção: Azgher, Kallyadranoch, Klangor, Kurur Lianth, Rhond, Sckhar, Thyatis.',f:F('151')},
{n:'Vampiro',a:A(0,0,-1,0,0,1),d:'Carisma +1, +1 em dois atributos à escolha (exceto Constituição) e Constituição –1 (a Tabela A-1 diz “+2 em dois atributos”; vale o texto da raça, p. 162). Resquícios da Outra Vida, Natureza Não Viva (morto-vivo), Bênçãos Vampíricas e Perda da Humanidade (Chamado das Trevas, Sede de Sangue, Sensibilidade ao Sol). Veja também Dieta de Sangue. Personagem existente que vira vampiro troca todas as características raciais pelas de vampiro e, por patamar, pode trocar um poder de classe por uma Bênção Vampírica.',f:F('162–164')}
];

/* ---------------- PODERES RACIAIS ---------------- */
function R(s,n,e,c,d,pg,o){const p={n,t:'racial',s,e,c,d,f:F(pg)};if(o)p.o=1;return p}
const PODERES=[
/* Elfo-do-Gelo */
R('Elfo-do-Gelo','Graça de Beluhga','passive',0,'Seu deslocamento é 12m (em vez de 9m) e não é reduzido por terreno difícil natural.','62'),
R('Elfo-do-Gelo','Herança Gélida','passive',0,'Você recebe redução de frio 10 e, quando causa dano, causa +1d4 pontos de dano de frio.','62'),
R('Elfo-do-Gelo','Sentidos Glaciais','passive',0,'Você recebe visão na penumbra e +2 em Percepção e Sobrevivência.','62'),
/* Lâmia */
R('Lâmia','Corpo Felino','passive',0,'Seu tamanho é Grande e seu deslocamento é 12m. Devido ao porte da metade humanoide, você conta como Média para fins das armas que usa.','101'),
R('Lâmia','Magia das Lâmias','',0,'Você pode lançar duas das magias a seguir (atributo-chave Carisma): Criar Ilusão, Compreensão, Disfarce Ilusório ou Visão Mística. Caso aprenda novamente a magia, seu custo diminui em –1 PM.','101'),
R('Lâmia','Natureza Predadora','passive',0,'Você é uma criatura do tipo monstro e recebe visão no escuro e +2 em Enganação e Furtividade.','101'),
R('Lâmia','Toque Psíquico','',1,'Você possui uma arma natural de toque psíquico (dano 1d6, crítico x2, psíquico). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com o toque psíquico, desde que tenha uma mão livre e ela não tenha sido usada para atacar neste turno.','101'),
/* Manotauro */
R('Manotauro','Cascos','',1,'Você possui uma arma natural de cascos (dano 1d8, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os cascos.','113'),
R('Manotauro','Chifres (Manotauro)','',1,'Você possui uma arma natural de chifres (dano 1d8, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.','113'),
R('Manotauro','Corpulento','passive',0,'Seu tamanho é Grande e seu deslocamento é 12m. Você não pode se beneficiar de uma montaria e, se estiver carregando um cavaleiro, sofre –2 em testes (além das penalidades de sobrecarga) e é considerado em condição ruim para lançar magias.','113'),
R('Manotauro','Medo de Altura (Manotauro)','',0,'Se estiver adjacente a uma queda de 3m ou mais (como um buraco ou penhasco), você fica abalado.','113'),
/* Salamandra */
R('Salamandra','Calor Natural','',2,'Você recebe +2 em Ofício (ferreiro) e pode gastar 2 PM para causar +1d6 pontos de dano de fogo com seus ataques até o fim da cena.','151'),
R('Salamandra','Cauda','',1,'Você possui uma arma natural de cauda (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a cauda.','151'),
R('Salamandra','Cria das Chamas','passive',0,'Você é uma criatura do tipo espírito e recebe redução de fogo 10 e visão no escuro.','151'),
R('Salamandra','Fraqueza Glacial','passive',0,'Você sofre –5 em testes contra efeitos de frio e sofre 1 ponto de dano adicional por dado de dano de frio.','151'),
R('Salamandra','Alma da Fornalha','',2,'Poder de raça. Sua redução de fogo se torna imunidade a fogo e, quando usa Calor Natural, você pode pagar +2 PM para aumentar o dano de fogo dos ataques para +2d6. Pré-requisito: 7º nível de personagem.','151',1),
/* Vampiro */
R('Vampiro','Resquícios da Outra Vida','',0,'Você se torna treinado em uma perícia (não precisa ser da sua classe) ou recebe um poder geral à sua escolha. Como alternativa, pode ser um vampiro de outra raça humanoide ou monstro que não humano: nesse caso, ganha uma habilidade dessa raça à sua escolha (aprovada pelo mestre) e, se a raça era de tamanho diferente de Médio, também possui sua categoria de tamanho.','162'),
R('Vampiro','Natureza Não Viva','passive',0,'Você é uma criatura do tipo morto-vivo. Recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno. Não precisa respirar, alimenta-se apenas de sangue (Sede de Sangue) e prefere dormir de dia (não sofre penalidade por dormir à noite, mas assim não recupera PV e PM). Efeitos mágicos de cura de luz causam dano a você, e você não se beneficia de itens da categoria alimentação, mas dano de trevas recupera seus PV.','162'),
R('Vampiro','Bênçãos Vampíricas','',0,'Escolha um dos poderes de Bênção Vampírica (Cura Acelerada, Dominação Vampírica, Drenar Sangue, Forma de Lobo, Forma de Morcego, Garras, Manto das Sombras, Passo Vampírico, Predador Sorrateiro, Presença Majestosa, Resiliência Sombria). Você pode escolher outras Bênçãos no lugar de poderes de classe. Cada bênção agrava as fraquezas da Perda da Humanidade.','162'),
R('Vampiro','Chamado das Trevas','',0,'Perda da Humanidade. Você precisa repousar 8 horas dentro da terra (subterrâneo, cova ou totalmente coberto de terra). Se fizer isso, fica inconsciente e recupera PV e PM por descanso normal (não é afetado por condições boas ou ruins de descanso). Caso contrário, sofre –1 em perícias por bênção vampírica que possuir, até repousar na terra.','163'),
R('Vampiro','Sede de Sangue','',0,'Perda da Humanidade. Você precisa consumir pelo menos uma dose de sangue por semana; senão sofre os efeitos de fome (Tormenta20, p. 319), mesmo sendo imune a efeitos metabólicos. Para cada bênção além da primeira, o intervalo diminui em um dia (mínimo uma dose por dia).','163'),
R('Vampiro','Sensibilidade ao Sol','',0,'Perda da Humanidade. Sob luz solar direta, você fica ofuscado e perde 1d6 PV por rodada por bênção vampírica que possuir.','163'),
R('Vampiro','Dieta de Sangue','',0,'Uma “dose” equivale a 1 litro de sangue ou drenar 2d6 PV de um ser vivo (leva alguns minutos, como uma refeição). A origem do sangue define o efeito. Espírito: por 24h, seu total de PM aumenta em +2 por patamar do espírito e você recebe +2 na CD de suas habilidades mágicas. Humanoide: alimento tradicional, sem benefícios nem penalidades. Monstro: excitação feral por um dia, +1 em Força, mas –2 em testes de perícias baseadas em Carisma (exceto Intimidação). Animal: menos nutritivo; o vampiro fica fraco e só remove a condição bebendo sangue de outros tipos de criatura. Doses que se pode perder por semana sem consequência, conforme o tamanho: 1 (Pequeno), 2 (Médio ou Grande) e 5 (Enorme ou Colossal). Cada vez que o limite é ultrapassado na mesma semana, a vítima fica fatigada, exausta, inconsciente e então morre. Cada condição só é curada com sete dias de descanso extremo e cuidados diários. Alguns vampiros drenam sangue para criar outros vampiros: se um deles drenar sangue suficiente de um humanoide ou monstro para matá-lo, a vítima se ergue como vampiro na noite seguinte e deve vencer um teste de Vontade oposto contra o vampiro ou ficará sob o controle dele até ser libertada ou até o vampiro ser destruído. Essa habilidade representa aspectos vilanescos dos vampiros e é mais apropriada para NPCs.','163',1),
/* Bênçãos Vampíricas (opcionais) */
R('Vampiro','Cura Acelerada','',1,'Bênção Vampírica. No início de cada um dos seus turnos, você pode gastar 1 PM para recuperar 5 PV. A partir do 11º nível a cura aumenta para 10 PV por PM gasto.','162',1),
R('Vampiro','Dominação Vampírica','full',3,'Bênção Vampírica. Ação completa e 3 PM: sussurra palavras de controle para um humanoide em alcance curto. O alvo fica confuso, enfeitiçado ou fascinado até o final da cena ou perde suas memórias da última hora, à sua escolha (Vontade CD Car evita). Uma criatura só pode ser alvo uma vez por cena. Pré-requisito: Presença Majestosa.','162',1),
R('Vampiro','Drenar Sangue','action',0,'Bênção Vampírica. Ação padrão para drenar sangue de uma criatura viva que esteja agarrando: causa 2d6 de dano de perfuração por patamar e recupera a mesma quantidade de PV. Drenar assim não conta como se alimentar.','162',1),
R('Vampiro','Forma de Lobo','action',3,'Bênção Vampírica. Ação padrão e 3 PM para se transformar em lobo (como o efeito básico da Forma Selvagem Feroz, Tormenta20 p. 63), exceto que fica Médio (se já não for), recebe +3m de deslocamento e a arma natural é uma mordida de 1d6 (se já tiver mordida, o dano dela aumenta em um passo).','162',1),
R('Vampiro','Forma de Morcego','action',3,'Bênção Vampírica. Ação padrão e 3 PM para se transformar em morcego (como a Forma Selvagem Veloz, Tormenta20 p. 63), exceto que fica Minúsculo, deslocamento 3m, voo 12m e sem arma natural. A transformação termina se você atacar, lançar magia ou sofrer dano.','162',1),
R('Vampiro','Garras','',1,'Bênção Vampírica. Suas mãos são duas armas naturais de garras (dano 1d6 cada, crítico x2, corte). Uma vez por rodada, ao usar agredir com uma arma, pode gastar 1 PM para fazer um ataque extra com uma garra livre que não tenha sido usada para atacar neste turno. Também pode usá-las em habilidades que exijam arma secundária (como Estilo de Duas Armas).','162',1),
R('Vampiro','Manto das Sombras','',0,'Bênção Vampírica. Você pode lançar Invisibilidade, mas apenas em você. Se aprender novamente a magia, o custo diminui em –1 PM. Pré-requisito: 5º nível de personagem.','162',1),
R('Vampiro','Passo Vampírico','passive',0,'Bênção Vampírica. Você recebe +3m em seu deslocamento e deslocamento de escalada igual ao seu deslocamento padrão.','162',1),
R('Vampiro','Predador Sorrateiro','passive',0,'Bênção Vampírica. Você recebe +5 em testes de Furtividade e não sofre penalidade de armadura nesta perícia.','162',1),
R('Vampiro','Presença Majestosa (Vampiro)','',0,'Bênção Vampírica. Você recebe a habilidade Presença Aristocrática (Tormenta20, p. 80). Se já possuir, o custo diminui em –1 PM e a CD para resistir aumenta em +2.','162',1),
R('Vampiro','Resiliência Sombria','passive',0,'Bênção Vampírica. Você recebe redução de dano 5/luz. Pré-requisito: Presença Majestosa, 5º nível de personagem.','162',1)
];

/* ---------------- PARCEIROS ---------------- */
function mk(n,t,st,tam,rot,pg,I,V,M,o){o=o||{};
 const p={n,t,tp:o.tp||[t],st,tam,tm:[],rot,pg,I,V,M,nt:o.nt||'',fm:o.fm||'',f:F(pg),sb:rot};
 if(o.nv)p.nv=o.nv;
 p.d=[I&&'Iniciante: '+I,V&&'Veterano: '+V,M&&'Mestre: '+M,p.nt,p.fm&&'Como familiar: '+p.fm].filter(Boolean).join('\n');return p}
const mont=(n,tam,pg,I,V,M,nt)=>mk(n,'mont','',tam,'Montaria ('+({peq:'Pequeno',med:'Médio',gra:'Grande',eno:'Enorme'})[tam]+')',pg,I,V,M,{nt});
const esp=(n,st,pg,I,V,M,fm,nt)=>mk(n,'esp',st,'', 'Especial ('+st+')'+(fm?' ou familiar':''),pg,I,V,M,{tp:fm?['esp','fam']:['esp'],fm,nt});
const asp=(n,pg,V,nt)=>mk(n,'esp','aspecto de divindade','','Aspecto de divindade (veterano)',pg,'',V,'',{nt,nv:2});
const eng=(n,pg,I)=>mk(n,'esp','engenhômato','','Engenhômato (parceiro especial)',pg,I,'','',{nt:'Constructo que funciona como parceiro e conta como uma engenhoca específica; conta no limite de parceiros e de engenhocas (Bestiário de Arton, pp. 67–68).'});
const vest=(n,fm)=>mk(n,'fam','','','Familiar (vestígio feérico)',167,'','','',{fm,nt:'Pequeno espírito Minúsculo (ND 1/2). Convocar um não é simples: é preciso localizar um vestígio (o mestre pode exigir investigação ou busca completa) e fazer amizade com ele.'});

const PARCEIROS=[
mont('Abelha-grifo','gra',19,'Deslocamento 15m e escalada 15m.','Como acima, +2 em testes de agarrar e voo 15m.','Como acima, mas os deslocamentos sobem para 18m e você recebe uma ação de movimento extra por turno (só para se deslocar).'),
mont('Alce','gra',21,'Deslocamento 12m e +2 em testes de ataque em investidas.','Uma vez por rodada, +1d6 em uma rolagem de dano corpo a corpo (+2d6 se for de investida).','Ao fazer investida, pode usar Ataque Pesado (se já tem o poder, +2 no teste de manobra).'),
mont('Chacal','peq',47,'Deslocamento 12m e ação de movimento extra por turno (só para se deslocar).','Como acima, +2 em Furtividade e, uma vez por rodada, +1d6 em uma rolagem de dano corpo a corpo.','Como acima; além disso, uma vez por rodada, ao acertar ataque corpo a corpo, faz a manobra derrubar como ação livre.','A Tabela A-2 classifica o chacal como parceiro especial (perseguidor), mas a descrição dele (p. 47) o trata como montaria (Pequeno). Foi mantida a descrição da criatura.'),
mont('Corcel das Trevas','gra',51,'Deslocamento 12m e ação de movimento extra por turno (só para se deslocar).','Como acima, mas o deslocamento muda para voo 15m e, uma vez por rodada, ao causar dano, causa +1d6 de dano de frio.','Como acima, +redução de frio 10 e o dano de frio extra sobe para +1d8.','Só segue devotos de Tenebra.'),
mont('Coruja-gigante','gra',51,'Resistência a magia +2 e +2 em Intuição (muito jovem para ser montaria).','Pode ser usada como montaria: deslocamento 9m (voo 12m).','Voo 15m, resistência a magia +5 e +5 em Intuição.'),
mont('Grifo Celestial','eno',89,'Deslocamento 12m (normal e de voo).','Ação de movimento extra por turno (só para se deslocar) e, uma vez por rodada, +1d6 em uma rolagem de dano corpo a corpo.','Deslocamento (normal e de voo) 18m e o bônus de dano sobe para +2d6.','Só segue devotos de Allihanna.'),
mont('Hipogrifo','gra',94,'+1 em Iniciativa, Reflexos e Defesa (é filhote, não pode ser montaria).','Como acima, mas pode ser montaria, com voo 18m.','Como acima, +ação de movimento extra por turno (só para se deslocar).'),
mont('Hipogrifo de Nimb','gra',95,'Só aceita ser montado por quem ele quiser. Deslocamento 18m (voo 36m) e ação de movimento extra por turno (só para se deslocar). Além disso, você pode lançar Sussurros Insanos (se já aprende a magia, o custo diminui em –1 PM).','','','Não tem níveis: os benefícios são fixos.'),
esp('Canifado','vigilante',39,'+2 em Percepção e Sobrevivência.','Pode lançar Leque Cromático (atributo-chave Carisma).','Uma vez por rodada, pode aumentar para curto o alcance de uma habilidade de alcance de toque que tenha como alvo um aliado.','Permite lançar Leque Cromático (se já aprende a magia, custo –1 PM).'),
esp('Golfinho','combatente',87,'Uma vez por rodada, +1d8 em uma rolagem de dano corpo a corpo.','Pode usar o poder Ímpeto (se já tem, o bônus de deslocamento dele sobe para 9m).','Uma vez por rodada, gasta 1 PM para emitir raio sônico em criatura em alcance curto: fica atordoada por 1 rodada (1x por cena) e sofre 4d6 de dano mental (Fort CD Car reduz o dano à metade e evita a condição). Só funciona se você e o alvo estiverem no mesmo corpo d’água.','',''),
esp('Grifilho','perseguidor',88,'+2 em Furtividade e Percepção.','Pode usar Esquiva (se já tem, o bônus dele aumenta em +1).','Ao fazer investida, causa +3d4 de dano.','Gaste 1 PM ao lançar magia de alcance de toque para receber +2 na CD dessa magia.'),
esp('Lagarto-elétrico','destruidor',100,'Uma vez por rodada, gasta 1 PM para causar 2d6 de dano de eletricidade em criatura em alcance curto.','Pode lançar Toque Chocante (se já conhece, custo –1 PM).','Redução de eletricidade 20.','+1 PM para gastar em aprimoramentos ao lançar magia de eletricidade.'),
esp('Texugo','combatente',156,'Uma vez por rodada, +1d4 em um teste de ataque corpo a corpo.','A margem de ameaça com armas corpo a corpo aumenta em +1.','Ao sofrer dano, recebe +2 em testes de ataque e rolagens de dano até o fim do seu próximo turno.','',''),
eng('Aranha Engenhoca',67,'Conta como uma engenhoca de Teia e aumenta em +1 a CD dos testes de Reflexos para resistir às suas engenhocas.'),
eng('Coruja Engenhoca',67,'Conta como uma engenhoca de Orientação e fornece +2 em testes de uma perícia originalmente baseada em Sabedoria (definida na fabricação da coruja).'),
eng('Cão Engenhoca',68,'Conta como uma engenhoca de Arma Espiritual e fornece +1 em testes de ataque corpo a corpo.'),
eng('Urso Engenhoca',68,'Conta como uma engenhoca de Salto Dimensional e como uma montaria (Grande) que muda seu deslocamento para 12m.'),
asp('Aspecto de Azgher',27,'Redução de dano de luz, fogo, frio e trevas 5 e permite usar o poder Espada Solar (Tormenta20, p. 133); se você já tem o poder, o dano de fogo dele aumenta em mais um dado do mesmo tipo. Só apoia devotos de Azgher de nível maior que o dele.','Parceiro veterano. O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
asp('Aspecto de Hyninn',28,'+2 em Jogatina e Ladinagem e permite usar um poder de Armadilha do caçador (Tormenta20, p. 50), definido pelo aspecto. A armadilha é mágica, pode ser preparada em locais sem materiais propícios e não é percebida automaticamente por quem a vê ser preparada. Se você já possui poder de Armadilha, a CD para resistir a todas as suas armadilhas aumenta em +2.','Parceiro veterano. O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
asp('Aspecto de Megalokk',29,'Fornece os benefícios de quatro parceiros iniciantes diferentes (exceto montaria) entre os de Tormenta20 ou, a critério do mestre, outros parceiros monstros iniciantes. Só recebe os benefícios de dois dos tipos escolhidos por vez, mas pode trocar um ou ambos no início de cada turno como ação livre. Além disso, em testes de Percepção você rola um dado adicional e usa o melhor resultado.','Parceiro veterano. O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
asp('Aspecto de Sszzaas',32,'A ficha do aspecto (p. 32) não traz o bloco “Parceiro” padrão. A habilidade Falso Amigo diz que, se você tiver o suplemento Ameaças de Arton, ele pode agir como um falso amigo veterano de qualquer tipo (p. 327 daquele livro).','Parceiro veterano (falso amigo). O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
asp('Aspecto de Tenebra',33,'Atua como um familiar gato (Tormenta20, p. 38) e permite lançar as magias Escuridão e Toque Vampírico. Se você já conhece essas magias, o custo delas diminui em –1 PM (cumulativo com reduções de poderes concedidos de Tenebra).','Parceiro veterano. O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
asp('Aspecto de Thwor',34,'+2 na Defesa e em testes para empurrar. Além disso, em todo ataque corpo a corpo você pode gastar 1 PM: se acertar, causa +1d12 de dano de impacto e pode fazer a manobra empurrar contra o alvo como ação livre.','Parceiro veterano. O aspecto só apoia quem respeita as Obrigações & Restrições da divindade; se você as violar, ele deixa de apoiá-lo.'),
vest('Vestígio da Encruzilhada','Reduz em –1 PM o custo de habilidades que permitem rolar dois dados ao fazer um teste e usar o melhor resultado (como a magia Orientação).'),
vest('Vestígio da Transformação','Reduz em –1 PM o custo de habilidades com efeitos de metamorfose (como Forma Selvagem ou a magia Metamorfose).'),
vest('Vestígio do Limiar','Se uma de suas habilidades causar ao menos dois tipos de dano (como uma Bola de Fogo lançada com um catalisador líquen lilás), aumenta em +2 pontos o dano de dois desses tipos.')
];

/* ---------------- registro (sem duplicar) ---------------- */
const nr=new Set(CATALOGO.rac.map(r=>r.n));
RACAS.forEach(r=>{if(!nr.has(r.n))CATALOGO.rac.push(r)});
const kp=p=>[p.t,p.s,p.n].join('|'),np=new Set(CATALOGO.pod.map(kp));
PODERES.forEach(p=>{if(!np.has(kp(p)))CATALOGO.pod.push(p)});
const npar=new Set(CATALOGO.par.map(p=>p.n+'|'+p.f));
PARCEIROS.forEach(p=>{if(!npar.has(p.n+'|'+p.f))CATALOGO.par.push(p)});
})();
