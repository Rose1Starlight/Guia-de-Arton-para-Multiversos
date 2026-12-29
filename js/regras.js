/* =====================================================================
   REGRAS OPCIONAIS — Heróis de Arton, cap. 4 (pp. 280–328)
   · aba "⚖️ Regras" (interruptores da mesa, presets "Estilos de Jogo")
   · aba "⚖️ Regras" da ficha (idade, complicações, objetivo, papel, lesões…)
   · ganchos em base.js: efSoma → rxEfeitos · derive → rxTam / rxLeve
   ===================================================================== */
const RXK='arton_regras_v1';
const RXD=()=>({on:{},attr:'heroica',mas:{ruido:'padrao',seg:0,cenas:0},dom:{niv:3,imp:1}});
let RX=(()=>{try{return Object.assign(RXD(),JSON.parse(localStorage.getItem(RXK)||'null')||{})}catch(e){return RXD()}})();
const rxSave=()=>{try{localStorage.setItem(RXK,JSON.stringify(RX))}catch(e){}};
/* Fichas de campanha (nuvem ou vinculadas) NÃO usam a aba geral: só o que o mestre liberou na campanha. */
const RXCK='arton_regras_camp_v1';
let RXCACHE=(()=>{try{return JSON.parse(localStorage.getItem(RXCK)||'{}')||{}}catch(e){return {}}})();
function rxCampDe(f){if(!f)return '';if(typeof NVMETA!='undefined'&&NVMETA[f.id])return NVMETA[f.id].camp;return f.vinc&&f.vinc.camp||''}
const rxCampObj=id=>typeof NV=='undefined'?null:(NV.camp&&NV.camp.id==id?NV.camp:(NV.camps||[]).find(c=>c.id==id))||null;
function rxCampRegras(id){const c=rxCampObj(id);
 if(c){const r=c.regras||{},v={on:r.on||{},attr:r.attr||'heroica',nome:c.name||''};
  if(JSON.stringify(RXCACHE[id])!==JSON.stringify(v)){RXCACHE[id]=v;try{localStorage.setItem(RXCK,JSON.stringify(RXCACHE))}catch(e){}}return v}
 return RXCACHE[id]||{on:{},attr:'heroica',nome:''}}
const rxCfg=f=>{const id=rxCampDe(f);return id?rxCampRegras(id):RX};
/* regras do Prazeres só aparecem (e valem) com o suplemento ligado, como o resto do conteúdo 18+ */
const rxVis=r=>r[0]!='pzsex'||(typeof PZ!='undefined'&&!!PZ.on);
const rxOn=(id,f)=>!!rxCfg(f).on[id];
const d_=n=>dR(n),S=(v,...k)=>Object.fromEntries(k.map(x=>['sk:'+x,v]));
const rxPts=f=>{const a=rxCfg(f).attr;return a=='pts5'?5:a=='pts15'?15:10};

/* ---------- catálogo de regras: [id, grupo, nome, página, resumo, pai] ---------- */
const RULES=[
['racas','pers','Raças Abertas',281,'Cada modificador de atributo da raça pode ser aplicado em qualquer atributo (no máximo um por atributo). A ficha ganha o aplicador na aba ⚖️ Regras.'],
['devo','pers','Devoções Abertas',281,'Qualquer personagem pode ser devoto de qualquer divindade, independente de raça ou classe.'],
['comp','pers','Complicações',282,'Na criação, escolha uma complicação e receba um poder geral extra (o livro permite só uma; a ficha aceita mais, como regra da mesa). Complicação de classe só vale se pelo menos metade dos níveis for da classe. † = comportamental: violar faz perder todos os PM até o próximo dia. Os efeitos numéricos são aplicados automaticamente.'],
['super','pers','Superação (complicações)',287,'A partir do 11º nível, cumprir uma ação específica (≈ admissão em distinção), gastar T$ 100 por nível e passar num treinamento remove a complicação sem perder o poder recebido.','comp'],
['idade','pers','Idades Variadas',288,'Sete faixas etárias (criança a ancião) com modificadores, níveis extras e complicações de idade. Substitui os modificadores de idade do Jogo do Ano. Faixas ajustadas pela raça (p. 289).'],
['idadeb','pers','Envelhecimento (Jogo do Ano)','JA','Regra de idade do Tormenta20: Maduro (45 anos) com For, Des e Con −1 e Int, Sab e Car +1; Velho (70 anos) repete os modificadores (total For/Des/Con −3, Int/Sab/Car +2). Longevidade máxima 70 + 2d20 anos. Alternativa às Idades Variadas: ligar uma desliga a outra.'],
['velhice','pers','Morte por Velhice',291,'Velhos rolam 1d20 no início de cada aventura (1 = fim); anciões, 1 a 3. Nesse caso sofrem mais uma complicação de idade aleatória e partem ao fim da aventura.','idade'],
['obj','pers','Objetivos Heroicos',292,'Um objetivo grandioso e específico dá benefício em cenas relacionadas, penalidade se você se afasta dele e um benefício permanente ao concluir. Só um benefício por aventura.'],
['papel','pers','Papéis no Grupo',294,'Cada jogador assume uma função de mesa (advogado, arquivista, bibliotecário, cartógrafo, enfermeiro, estrategista, teratólogo, tesoureiro, xerife) e recebe +1 PM ou +1 numa perícia. O mestre não tem papel.'],
['acoes','comb','Ações Rápidas',296,'Nova ação rápida: cada ação de movimento equivale a duas rápidas (levantar-se, manipular item, mirar, sacar/guardar item, ou percorrer metade do deslocamento). Com Posicionamento, erguer escudo também é rápida.'],
['leves','comb','Armas Leves e Ágeis',296,'Armas leves, ágeis e de arremesso usam Destreza em vez de Força no ataque corpo a corpo e no dano; ignora o pré-requisito de Acuidade com Arma. Aplicado na ficha às armas cuja descrição cita ágil/arremesso.'],
['ado','comb','Ataques de Oportunidade',296,'Reação, corpo a corpo, 1 por rodada, quando um inimigo no alcance faz ataque à distância, levanta-se, conjura (toque não provoca do alvo), sai de quadrado ameaçado ou usa item complexo. Novas ações: reposicionar (1,5m), recuar (completa, metade do deslocamento) e conjuração defensiva (Vontade CD 20 + PM). Ameaças: 1/2/3/4 por rodada (iniciante/veterano/campeão/lenda), S/S+ ilimitados.'],
['mirados','comb','Ataques Mirados',297,'Mire numa parte do corpo: −5 (pernas, braços, tronco, asas) ou −10 (cabeça). Se acertar e causar dano, aplica o efeito crítico de menor severidade da parte; em crítico, a severidade seguinte.'],
['cobertura','comb','Cobertura Leve e Efeitos',297,'Cobertura leve dá +5 em Reflexos contra efeitos com alvo e de área originados do lado oposto.'],
['defepica','comb','Defesa Épica',297,'Defesa +1 por nível par (meio nível). Automático na ficha (não some com “meio nível na Defesa” dos ajustes).'],
['desafiando','comb','Desafiando a Morte',297,'Personagens não morrem: no limite negativo ficam fora até a próxima cena (opção cruel: −1 ponto permanente de atributo). Em cena com risco real, “desafiar a morte”: limite de PM +2 e 2d6 PM temporários por patamar; nessa cena a morte é de verdade. Botão na ficha.'],
['efcrit','comb','Efeitos Críticos',298,'Todo acerto crítico causa efeito adicional: 1d10 para localização e 1d10 + modificador (x3 +2, x4 +3, x5+ +4) para severidade; veja a Tabela 4-4 pelo tipo de dano. Efeitos são cumulativos. Rolador abaixo.'],
['escalando','comb','Escalando Criaturas',300,'Criatura Grande+ e 2 categorias maior que você: ação de movimento, Acrobacia/Atletismo oposto a Reflexos. Sucessos: 1 (Grande), 2 (Enorme), 4 (Colossal). Na cabeça: camuflagem, alvo desprevenido, +2 na margem de ameaça e +1 no multiplicador. Perder por 5+ = queda (2d6 por avanço).'],
['falhas','comb','Falhas Críticas',300,'1 natural no ataque = erro automático + 1d100 na Tabela 4-6 (p. 302). Opcional: só o primeiro ataque de cada personagem por rodada. (A tabela de 100 efeitos não está embutida: role 1d100 no livro.)'],
['morte','comb','Morte Alternativa',300,'Sem PV negativos: 0 PV = inconsciente e moribundo, com teste de Constituição a cada turno (CD 10 + 2 por vez além da primeira moribundo na cena + 2 por teste já feito). Teste automático na ficha.'],
['morte_fp','comb','↳ Ferimento Permanente (no lugar de lesão)',301,'Na Morte Alternativa, “lesão” vira “ferimento permanente”: −1 ponto permanente num atributo (1d6: 1 For, 2 Des…). Curável por Desejo ou Intervenção Divina (1 por magia, na vida).','morte'],
['lancinante','comb','Lancinante Revisado',304,'Em acerto crítico, o bônus de dano do encanto dilacerante também é multiplicado (machado de batalha lancinante: +30).'],
['lesoes','comb','Lesões',304,'Ao chegar a 0 PV ou menos, sofre uma lesão: −2 cumulativo em testes de perícias; recupera 1 por noite de sono (2 com cuidados prolongados). O contador da ficha aplica a penalidade.'],
['lesoes_fp','comb','↳ Ferimentos Permanentes (no lugar de lesões)',304,'Substitui lesões por ferimentos permanentes (p. 301).','lesoes'],
['maisagil','comb','Mais Armas Ágeis',304,'Azagaia (corpo a corpo), bordão e lança ganham a propriedade ágil.'],
['mov','comb','Movimento Intercalado',304,'Intercale a ação de movimento com outra ação (ex.: 6m, ação padrão, 3m restantes).'],
['posic','comb','Posicionamento',304,'Cada combatente declara a fronte ao fim do turno. Escudo só vale na fronte e no flanco do braço do escudo (ação de movimento para erguer). Atacado pela retaguarda = vulnerável; encurralado por obstáculo = vulnerável nos flancos; ataque de cima/baixo conta como retaguarda.'],
['rd','comb','RD Combinada',304,'A RD de armadura e de escudo se acumulam (ex.: ambos pesados de adamante = RD 7).'],
['saque','comb','Saque Rápido Limitado',304,'Cada efeito que saca/guarda item como ação livre só vale 1 vez por rodada; efeitos diferentes se acumulam.'],
['culinaria','ger','Culinária Avançada',305,'Pratos especiais: aprende 1 + Int receitas, gasta ingredientes (0,5 espaço cada), 1 hora e teste de Ofício (cozinheiro); passando, cozinha para o grupo todo. Só 1 bônus de alimentação por dia. Tabela e poderes abaixo.'],
['masmorras','ger','Exploração de Masmorras',310,'Rolagem de encontro (1d6, 1 = encontro) a cada sala/corredor, alterada pelo barulho; escuridão sobrenatural; recursos contados; cenas de 6 segmentos; acampamento com duas rolagens de encontro. Rastreador abaixo.'],
['dominios','ger','Domínios',314,'Regentes governam domínios (nível 1–7, corte, popularidade, fortificação, tesouro em lingotes de ouro, construções, unidades) em turnos: eventos, impostos e 2 ações. Roladores abaixo.'],
['pzsex','pers','Poderes Sexuais (Prazeres de Arton)','PA','Sob aprovação do mestre, você recebe um poder do Prazeres de Arton no 1º, 5º, 9º, 13º, 17º e 20º nível, além de um poder concedido da divindade na qual é devoto.']];
const RGRP={pers:'Personagens',comb:'Combate',ger:'Gerais'};
const ATTRM=[['heroica','Heroica (padrão) — 4d6, descarte o menor'],['classica','Clássica — 3d6'],['epica','Épica — 3d6+6'],['valkaria','Valkaria — 8 em tudo + 7d6 distribuídos'],['khalmyr','Khalmyr — 3, 3, 2, 1, 0, −1'],['nimb','Nimb — 7d20, descarte o menor'],['pts10','10 pontos (padrão)'],['pts5','5 pontos (pé no chão)'],['pts15','15 pontos (épico)']];
const PRESETS={tatica:{n:'Tática',d:'Para quem gosta das minúcias do combate.',on:['acoes','ado','mirados','cobertura','efcrit','escalando','falhas','morte','lancinante','mov','posic','rd','saque']},
 epica:{n:'Épica',d:'O mais exagerado: dragões, deuses e a própria Tormenta!',attr:'epica',on:['defepica','desafiando','escalando','rd']},
 velha:{n:'Velha Guarda',d:'Baixo poder e punitiva, inspirada nos RPGs clássicos.',attr:'classica',on:['papel','efcrit','falhas','lesoes','lesoes_fp','masmorras']}};

/* ---------- conversão de rolagens em modificador (Tormenta20, p. 17) ---------- */
/* AJUSTE AQUI se a sua tabela do livro básico for diferente */
function rxConv(v,nimb){if(nimb){if(v<=3)return -3;if(v>=20)return 5}return v>=18?4:v>=16?3:v>=14?2:v>=12?1:v>=10?0:-1}

/* ---------- complicações ---------- */
const COMPG=[
['Amaldiçoado',0,'No início de cada cena de risco ou perigo, role 1d6: com 1, você não consegue usar PM nessa cena.'],
['Apetitoso',0,'Animais e monstros recebem +5 em testes de ataque e rolagens de dano contra você.'],
['Assombrado',0,'Ser desagradável conta no limite de parceiros sem benefício. No início de cena de risco, role um dado: ímpar = alquebrado até o fim da cena.'],
['Cabeça Quente',0,'Ao sofrer dano, seu próximo turno deve ser dedicado a atacar a fonte; se não puder, gaste a ação de movimento esbravejando.'],
['Caolho',0,'−2 em Iniciativa, Percepção, Pontaria e Reflexos; fica automaticamente flanqueado por 2+ oponentes em corpo a corpo.',{...S(-2,'inic','perc','pont','refl')}],
['Chato',0,'−5 em Diplomacia; a atitude inicial de NPCs é uma categoria pior.',S(-5,'dipl')],
['Combalido',0,'−5 em Fortitude e −1 PV por nível.',{...S(-5,'fort'),pvN:-1}],
['Covarde',0,'−5 em resistência contra medo; no início de cena de risco, role um dado: ímpar = abalado.'],
['Cria de Nimb',0,'−5 em perícias baseadas em Carisma; no início de cena de ação, 1d6: 1 = confuso. Não vale para devoto de Nimb.',S(-5,'ades','atua','dipl','enga','inti','joga')],
['Crise de Fé',1,'−2 em Vontade; segue as O&R de um deus mas sem poderes concedidos nem contar como devoto; não pode ser devoto de outro.',S(-2,'vont')],
['Criado na Cidade',0,'−5 em Sobrevivência; descanso nos ermos uma categoria pior.',S(-5,'sobr')],
['Desprotegido',0,'−2 na Defesa e em testes de resistência.',{def:-2,res:-2}],
['Distraído',0,'−5 em Iniciativa e Percepção.',S(-5,'inic','perc')],
['Emotivo',0,'Não se beneficia de efeitos que dão bônus numéricos usados por outros personagens.'],
['Expurgo de Wynna',0,'−5 em resistência contra efeitos mágicos.'],
['Fracote',0,'Permanentemente fraco (−2 em For, Des e Con).',{'atr:for':-2,'atr:des':-2,'atr:con':-2}],
['Hedonista',0,'Luxuoso: recupera PV/PM = nível; confortável: ½ nível; normal ou ruim: só 1 PV e 1 PM.'],
['Ímpio',1,'−5 em resistência contra magias divinas e não se beneficia delas.'],
['Impulsivo',0,'−5 em Furtividade e Investigação; não pode atrasar nem preparar.',S(-5,'furt','inve')],
['Inculto',0,'Analfabeto e duas perícias treinadas a menos.'],
['Indolente',0,'−5 em Reflexos e −3m no deslocamento (ajuste o deslocamento manualmente).',S(-5,'refl')],
['Ingênuo',0,'−5 em Enganação, Intuição, Investigação e Ladinagem.',S(-5,'enga','intu','inve','ladi')],
['Maneta',0,'Só pode empunhar um item; sem armas de duas mãos.'],
['Marcado pelo Passado',0,'−5 em Diplomacia e −1 PM por nível.',{...S(-5,'dipl'),pmN:-1}],
['Matugo',0,'Alquebrado em ambientes urbanos; descanso neles uma categoria pior.'],
['Míope',0,'−5 em Percepção e Pontaria; desprevenido contra efeitos de além do alcance curto.',S(-5,'perc','pont')],
['Mouco',0,'−2 em Iniciativa, Intuição, Percepção e Reflexos.',S(-2,'inic','intu','perc','refl')],
['Paladar Infantil',0,'Sem itens de alimentação nem poções; −2 em perícias de Carisma em situações sociais de refeição.'],
['Paranoico',0,'Vontade (CD 20 + nível) para aceitar qualquer ajuda, até cura; falhando, recusa (ou fica alquebrado se ajudado). Descanso sempre uma categoria pior.'],
['Temeroso',0,'−5 em Luta; abalado enquanto adjacente a um inimigo.',S(-5,'luta')],
['Tolo',0,'−5 em Intuição e Vontade.',S(-5,'intu','vont')],
['Vagaroso',0,'Permanentemente lento (deslocamento pela metade; sem correr ou investir).']];
const COMPC=[
['Arcanista','Arcanista de Rotina',0,'Em alcance curto de qualquer ameaça, condição ruim para lançar magias (se já ruim/terrível, CD +2).'],
['Arcanista','Foco Exigente',0,'Pré-requisito: Bruxo. Quando uma criatura passa na resistência contra sua magia, perde 1 PV por PM gasto.'],
['Arcanista','Linhagem Prepotente',0,'Pré-requisito: Feiticeiro. Não pode usar catalisadores nem itens esotéricos mundanos (mágicos pode).'],
['Arcanista','Mente Cansada',0,'Pré-requisito: Mago. Para cada círculo que pode lançar, memoriza 1 magia a menos.'],
['Bárbaro','De Peito Aberto',1,'Não veste armaduras e o limite de itens vestidos diminui em 2.'],
['Bárbaro','Totem Gigante',1,'Carrega uma coluna de 10 espaços que jamais abandona; penalidade de armadura −5.'],
['Bardo','Estrelismo',0,'−5 em Diplomacia e Intuição; ao falhar em Atuação, fica alquebrado até o fim da cena.',S(-5,'dipl','intu')],
['Bardo','Falastrão',1,'Deve ser sempre o primeiro a falar; −5 em Furtividade e Nobreza.',S(-5,'furt','nobr')],
['Bucaneiro','Coragem Líquida',0,'No início do turno em cena de risco, 1d4: 1 = ação de movimento para beber (senão, pasmo na rodada).'],
['Bucaneiro','Esbanjador',0,'Para subir de nível, “torre” 20% da diferença do dinheiro inicial do nível alvo para o atual (ex.: T$ 200 para o 5º).'],
['Caçador','Limitado a (Criatura)',0,'Escolha um tipo de Inimigo de (Criatura); Marca da Presa contra outros tipos custa 3 PM.'],
['Cavaleiro','Superprotetor',0,'Em cena de risco, termine o turno adjacente a um aliado, ou fique alquebrado e −2 nos testes por 1 rodada.'],
['Clérigo','Divindade Exigente',0,'Ao lançar magia divina, 1d6: 1 = frustrado (cumulativo).'],
['Clérigo','Preparação Litúrgica',0,'Só lança magias preparadas (metade das que conhece), após 1 hora de ritual por dia.'],
['Druida','Tosco',1,'Não pode usar itens superiores.'],
['Guerreiro','Precavido',0,'−2 em ataque e resistência até gastar ação de movimento + teste de Guerra (CD 15 + ND do inimigo mais forte), a partir da 2ª rodada.'],
['Inventor','Trabalhador Ocupado',0,'Não recebe Protótipo; Fabricar Item Superior não dá item gratuito.'],
['Ladino','Honra de Ladrão',1,'Cumpre promessas e nunca tira vantagem de quem tem menos recursos que seu grupo.'],
['Lutador','Firula',1,'Na 1ª rodada de cada combate, gasta uma ação padrão se apresentando/coreografando.'],
['Nobre','Filantropo',0,'Sem Espólio; Riqueza dá só metade.'],
['Nobre','Mimado',0,'1ª falha em perícia por cena: perde 1 PM por patamar (sem PM: frustrado por 1 rodada).'],
['Paladino','Certinho',0,'Violação do Código do Herói por aliado conta como sua, a menos que você não note.']];
const COMPI=[
['Abatido','−2 PV por nível.',{pvN:-2}],['Catarata','−5 em Percepção e Pontaria.',S(-5,'perc','pont')],
['Dedos Trêmulos','−2 em Luta e Pontaria; ao usar item empunhado, 1d4: 1 = derruba.',S(-2,'luta','pont')],
['Definhamento','−5 em Fortitude e em manobras de combate.',S(-5,'fort')],
['Desatento','Na 1ª rodada de cena de ação, um dado: ímpar = surpreendido.'],
['“Devagar, Jovem!”','−3m no deslocamento; não corre nem investe (ajuste o deslocamento).'],
['Gota','Ao testar Destreza ou perícia de Destreza, perde 1d6 PV (só recupera descansando).'],
['Juntas Duras','−5 em Acrobacia e Reflexos.',S(-5,'acro','refl')],
['Melancólico','−1 PM por nível.',{pmN:-1}],
['Memórias Tristes','Resultado 1 natural: pasmo 1 rodada e frustrado até o fim do dia (cumulativo).'],
['“No Meu Tempo...”','−5 em Intuição e Vontade.',S(-5,'intu','vont')],
['Pulmão Ruim','Fortitude para não ficar fatigado a partir da 1ª rodada correndo; investida = fatigado.'],
['Rabugento','−5 em testes de Carisma e perícias de Carisma, exceto Intimidação.',S(-5,'ades','atua','dipl','enga','joga')],
['Recurvado','Conta como uma categoria de tamanho menor para alcance, manobras e armas.'],
['Sono Ruim','Recuperação de PM e PV sempre uma categoria pior (pode chegar a nada).'],
['Teimoso','Ao falhar em teste repetível, é obrigado a tentar de novo ao menos uma vez.'],
['Tosse','Ação: 1d6 por rodada, 1 = atordoado. Interpretação: 1d6 em perícia de Carisma, 1 = −5.'],
['Turrão','Sem metade do nível em perícias nas quais não é treinado.'],
['Velha Ferida','Em acerto crítico sofrido: multiplicador +1 e fica fraco (cumulativo).']];
const FAIXAS={crianca:{n:'Criança',i:[9,12],fx:{'atr:for':-2,'atr:con':-1,'atr:sab':-1,def:2,res:5},k:0,t:'For −2, Con −1, Sab −1; Tamanho Menor (uma categoria abaixo); Protegido dos Deuses (+2 Defesa, +5 resistência); Sem Origem (nenhum benefício de origem).'},
 adolescente:{n:'Adolescente',i:[13,17],fx:{'atr:sab':-1,pm:3},k:0,t:'Sab −1; Ímpeto Juvenil (+3 PM); Origem em Construção (apenas 1 benefício de origem).'},
 jovem:{n:'Jovem',i:[18,24],fx:{},k:0,t:'Idade padrão: sem modificadores.'},
 adulto:{n:'Adulto',i:[25,39],fx:{},k:1,t:'Já Vi Coisas: pode receber um poder geral extra — e então uma complicação de idade.'},
 maduro:{n:'Maduro',i:[40,59],fx:{},k:2,niv:1,t:'Veterano Calejado: +1 nível inicial; duas complicações de idade.'},
 velho:{n:'Velho',i:[60,79],fx:{'atr:for':-1,'atr:des':-1,'atr:con':-1},k:3,niv:2,t:'Ai Minhas Costas: +2 níveis; For/Des/Con −1; três complicações; Aumento de Atributo bloqueado para atributos físicos.'},
 anciao:{n:'Ancião',i:[80,null],fx:{'atr:for':-2,'atr:des':-2,'atr:con':-2},k:4,niv:3,t:'O Inverno da Vida: +3 níveis; For/Des/Con −2; quatro complicações; Aumento de Atributo bloqueado para atributos físicos.'}};
/* Envelhecimento do livro básico: os efeitos de Velho já somam os de Maduro (modificadores cumulativos) */
const IDB={normal:{n:'Normal',a:0,fx:{},t:'Sem modificadores de idade.'},
 maduro:{n:'Maduro',a:45,fx:{'atr:for':-1,'atr:des':-1,'atr:con':-1,'atr:int':1,'atr:sab':1,'atr:car':1},t:'For −1, Des −1, Con −1, Int +1, Sab +1, Car +1.'},
 velho:{n:'Velho',a:70,fx:{'atr:for':-3,'atr:des':-3,'atr:con':-3,'atr:int':2,'atr:sab':2,'atr:car':2},t:'Maduro (For/Des/Con −1, Int/Sab/Car +1) mais Velho (For/Des/Con −2, Int/Sab/Car +1), pois os modificadores são cumulativos. Total: For −3, Des −3, Con −3, Int +2, Sab +2, Car +2.'}};
const rxIdb=(f,k)=>k=='normal'?'abaixo de '+Math.round(45*rxMult(f.raca).m)+' anos':Math.round(IDB[k].a*rxMult(f.raca).m)+'+ anos';
/* multiplicador de idade da raça (p. 289) */
function rxMult(raca){const r=norm(raca||'');if(/^(anao|meio-elfo|qareen)$/.test(r))return {m:2,de:'adulto'};if(/^(dahllan|duende|eiradaan|elfo|golem|osteon|satiro|silfide)$/.test(r))return {m:5,de:'adulto'};if(/^(goblin|trog)$/.test(r))return {m:.7,de:'todos'};return {m:1,de:'adulto'}}
function rxFaixa(f,k){const F=FAIXAS[k],{m,de}=rxMult(f.raca),ks=Object.keys(FAIXAS),pos=ks.indexOf(k),mul=(de=='todos'||pos>=3)?m:1,a=Math.round(F.i[0]*mul),b=F.i[1]==null?null:Math.round(F.i[1]*mul);return b==null?a+'+':a+'–'+b}

/* ---------- objetivos heroicos e papéis ---------- */
const INTS=['conh','guer','inve','mist','nobr','alfa','alqu','arme','arte','cozi','enge'],CARS=['ades','atua','dipl','enga','inti','joga'];
const OBJ={desafio:['Desafio','Algo muito difícil, só porque é difícil.','+2d4 PM temporários','fatigado','+1 em dois atributos à escolha',{},{}],
 descoberta:['Descoberta','Aprender, formular teoria ou desvendar mistério.','+2 em Inteligência e perícias de Inteligência','frustrado','+1 Int e um poder geral à escolha',S(2,...INTS),{'atr:int':1}],
 lideranca:['Liderança','Ascender socialmente e conquistar posição de destaque.','+2 em Carisma e perícias de Carisma','alquebrado','+1 Car e uma estrutura/benefício equivalente (mestre)',S(2,...CARS),{'atr:car':1}],
 obra:['Obra','Construir algo monumental, nunca visto em Arton.','+2 em resistência e 1d4 PM temporários','abalado','+1 Con e os benefícios da obra',{res:2},{'atr:con':1}],
 riqueza:['Riqueza','Dinheiro vivo, em quantia decidida pelo mestre (ex.: um milhão).','custo em PM de suas habilidades −1','alquebrado','−2 PM no custo de uma habilidade; pode gastar o dinheiro guardado',{},{}],
 salvacao:['Salvação','Ajudar, encontrar ou resgatar alguém ou toda uma população.','+2 na Defesa','vulnerável','+2 Defesa e resistência, e um parceiro mestre',{def:2},{def:2,res:2}],
 vinganca:['Vingança','Matar, prender ou punir quem lhe fez grande mal.','uma vez por rodada, +5 em uma rolagem de dano','fraco','+1 For e um poder de combate',{},{'atr:for':1}]};
const PAPEIS={advogado:['Advogado','ajuda com regras','+1 PM',{pm:1}],arquivista:['Arquivista','anota NPCs, lugares e objetivos','+1 Diplomacia',S(1,'dipl')],bibliotecario:['Bibliotecário','guarda as informações do cenário','+1 Conhecimento',S(1,'conh')],cartografo:['Cartógrafo','mapas, posições e distâncias','+1 Sobrevivência',S(1,'sobr')],enfermeiro:['Enfermeiro','condições, PV e suprimentos de cura','+1 Cura',S(1,'cura')],estrategista:['Estrategista','iniciativa e efeitos em combate','+1 Guerra',S(1,'guer')],teratologo:['Teratólogo','habilidades e fraquezas de monstros','+1 Misticismo',S(1,'mist')],tesoureiro:['Tesoureiro','bens e propriedade coletiva','+1 Nobreza (ou um Ofício)',S(1,'nobr')],xerife:['Xerife','ajuda o mestre a manter o ritmo','+1 Iniciativa',S(1,'inic')]};

/* ---------- ganchos usados por base.js ---------- */
const TAMS=['min','peq','med','gra','eno','col'];
function rxTam(f){if(rxOn('idade',f)&&f.rx.idade=='crianca'){const i=TAMS.indexOf(f.tam);return i>0?TAMS[i-1]:f.tam}return f.tam}
function rxLeve(w,sk0,atr,f){if(w.des||sk0!='luta')return 0;
 const ag=rxOn('leves',f)&&/[áa]gil|arremess|Destreza em vez de/i.test((w.d||'')+' '+(w.n||'')),mais=rxOn('maisagil',f)&&/azagaia|bord[ãa]o|lan[çc]a/i.test(w.n||'');
 return (ag||mais)&&atr.des>atr.for?atr.des-atr.for:0}
/* ---------- complicações personalizadas (f.rx.cust) ---------- */
let RXCC=null;
/* complicações da ficha; converte o formato antigo (uma só: R.comp + R.super) */
function rxComps(R){if(!Array.isArray(R.comps)){R.comps=R.comp?[R.comp]:[];R.sup=R.comp&&R.super?{[R.comp]:true}:{};R.comp='';R.super=false}
 if(!R.sup)R.sup={};return R.comps}
const rxCcKinds=()=>[['Atributos',ATR.map(a=>['atr:'+a[0],a[1]])],['Perícias',[['per','Todas as perícias'],...PER.map(p=>['sk:'+p[0],p[1]])]],['Outros',[['def','Defesa'],['res','Testes de resistência'],['pv','PV (total)'],['pm','PM (total)'],['pvN','PV por nível'],['pmN','PM por nível']]]];
function rxCompAcha(R,v){
 if(!v)return null;
 if(String(v).startsWith('cc:')){const c=(R.cust||[]).find(x=>'cc:'+x.id==v);return c?{nm:c.n,txt:c.t,dag:c.dag?1:0,fx:c.fx||{},cust:c}:null}
 const g=COMPG.find(x=>x[0]==v);if(g)return{nm:g[0],txt:g[2],dag:g[1],fx:g[3]||{}};
 const k=COMPC.find(x=>x[1]==v);if(k)return{nm:k[1],txt:k[3],dag:k[2],fx:k[4]||{}};
 return null}
function rxCcHTML(f){const R=f.rx,d=RXCC;if(!d)return '';
 const opts=rxCcKinds().map(([g,l])=>`<optgroup label="${g}">${l.map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join('')}</optgroup>`).join('');
 const lin=Object.entries(d.fx).map(([k,v])=>`<li>${esc(rxFxTxt(k,v))} <button type="button" data-cc="rm" data-k="${esc(k)}" aria-label="Remover efeito">✕</button></li>`).join('');
 return `<div class="cfg" style="margin-top:10px"><b>${d.id?'Editar':'Nova'} complicação personalizada</b>
 <label class="fld">Nome<input data-ccf="n" maxlength="60" value="${esc(d.n)}" placeholder="ex.: Medo de Altura"></label>
 <label class="fld">Descrição<textarea data-ccf="t" rows="3" maxlength="600" placeholder="O que a complicação faz na mesa">${esc(d.t)}</textarea></label>
 <label class="chk"><input type="checkbox" data-ccf="dag" ${d.dag?'checked':''}> † Comportamental (violar = perde todos os PM até o próximo dia)</label>
 <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><select id="cc-k" aria-label="Efeito numérico">${opts}</select><input id="cc-v" type="number" step="1" value="-1" style="width:70px" aria-label="Valor (negativo = penalidade)"><button type="button" data-cc="add">＋ Penalidade/bônus</button></div>
 
 <ul class="ap">${lin||'<li class="mut">Sem efeito numérico ainda.</li>'}</ul>
 <div class="row"><button type="button" class="pri" data-cc="save">Salvar complicação</button><button type="button" data-cc="cancel">Cancelar</button></div></div>`}
function rxAtivos(f){const L=[],R=f.rx;
 if(rxOn('idade',f)){const F=FAIXAS[R.idade];const fx=F&&(R.rejuv?Object.fromEntries(Object.entries(F.fx).filter(([,v])=>v>0)):F.fx);
  if(fx&&Object.keys(fx).length)L.push({n:'Faixa etária: '+F.n+(R.rejuv?' (rejuvenescido)':''),fx});
  (R.idc||[]).slice(0,F&&!R.rejuv?F.k:0).forEach(n=>{const c=COMPI.find(x=>x[0]==n);if(c)L.push({n:c[0],fx:c[2]||{},d:c[1]})})}
 if(rxOn('idadeb',f)){const B=IDB[R.idb]||IDB.normal;if(Object.keys(B.fx).length)L.push({n:'Envelhecimento: '+B.n,fx:B.fx})}
 if(rxOn('comp',f))[...new Set(rxComps(R))].forEach(v=>{const c=rxCompAcha(R,v);if(c&&!(R.sup[v]&&rxOn('super',f)))L.push({n:'Complicação: '+c.nm,fx:c.fx})});
 if(rxOn('obj',f)&&R.obj.t&&OBJ[R.obj.t]){const o=OBJ[R.obj.t];if(R.obj.ok)L.push({n:'Objetivo concluído',fx:o[6]});else if(R.obj.ben)L.push({n:'Benefício de objetivo',fx:o[5]})}
 if(rxOn('papel',f)&&R.papel&&PAPEIS[R.papel])L.push({n:'Papel: '+PAPEIS[R.papel][0],fx:PAPEIS[R.papel][3]});
 return L}
function rxEfeitos(f,E){const niv=f.classes.reduce((a,c)=>a+(+c.niv||0),0);
 rxAtivos(f).forEach(x=>{for(const k in (x.fx||{})){const v=x.fx[k];if(k=='pvN')E.pv=(E.pv||0)+v*niv;else if(k=='pmN')E.pm=(E.pm||0)+v*niv;else E[k]=(E[k]||0)+v}});
 if(rxOn('defepica',f)&&!f.aj.meioDef)E.def=(E.def||0)+Math.floor(niv/2);
 if((rxOn('lesoes',f)||rxOn('morte',f))&&f.rx.les>0)E.per=(E.per||0)-2*f.rx.les}

/* ---------- tabelas e dados das ferramentas ---------- */
const CRIT_LOC=['Perna','Tronco','Braço','Cabeça'],CRIT_SEV=['1–3','4–6','7–8','9–10','11–12','13+'];
const CRIT={corte:[['Sangrando','Caído','Lento','Vagaroso (leve)','Vagaroso (grave)','Vagaroso (permanente); perna decepada'],['Sangrando','Sangrando','Vulnerável','Fraco','Debilitado','Morto; bucho aberto'],['Sangrando','Derruba o que está segurando','Vulnerável','Maneta (leve)','Maneta (grave)','Maneta (permanente); braço decepado'],['Sangrando','Cego (1d4 rodadas)','Atordoado por 1 rodada pela dor intensa','Caolho (leve)','Caolho (grave)','Morto; decapitado. Belo golpe!']],
 impacto:[['Caído','Perde a próxima ação de movimento','Enredado','Vagaroso (leve)','Vagaroso (grave)','Vagaroso (permanente); joelho estilhaçado'],['Vulnerável','Indefeso por 1 rodada','Fraco','Enjoado','Debilitado','Morto; esterno afundado'],['Derruba o que está segurando','Perde a próxima ação de movimento','Vulnerável','Maneta (leve)','Maneta (grave)','Maneta (permanente); ombro ou cotovelo estilhaçado'],['Vulnerável','Alquebrado','Atordoado por 1 rodada pela tontura','Role 1 dado: par = Cego (leve), ímpar = Surdo (leve)','Role 1 dado: par = Cego (permanente), ímpar = Surdo (permanente)','Morto; crânio esmigalhado. Caixão fechado...']],
 'perfuração':[['Sangrando','Sangrando','Cai no chão','Vagaroso (leve)','Vagaroso (grave)','Vagaroso (permanente); músculos trespassados'],['Sangrando','Vulnerável','Fraco','Sangrando','Debilitado e indefeso por 1 rodada','Morto; coração perfurado'],['Sangrando','Derruba o que está segurando','Vulnerável','Sangrando','Maneta (grave)','Maneta (permanente); tendões trespassados'],['Sangrando','Abalado por 1 rodada e sangrando','Frustrado','Cego (grave)','Cego (permanente)','Morto; tiro na cabeça. Na mosca!']],
 energia:[['Cai no chão','Vulnerável','Desprevenido por 1 rodada','Vagaroso (leve); pé queimado','Vagaroso (grave); perna queimada','Vagaroso (permanente); perna incinerada'],['Sobrecarregado por 1d6 rodadas','Vulnerável','Engolfado por energia (como em chamas, dano do mesmo tipo)','Um item vestido aleatório é destruído','Enjoado','Morto; transformado em cinzas'],['Derruba o que está segurando','Vulnerabilidade ao tipo de dano por 1 rodada','Não pode usar o braço por 1 rodada','Maneta (leve); mão queimada','Maneta (grave); braço queimado','Maneta (permanente); braço incinerado'],['Ofuscado','Alquebrado','Cego','Pasmo por 1 rodada','Confuso','Morto; cabeça vaporizada. Um leve exagero...']]};
const sevBand=n=>n<=3?0:n<=6?1:n<=8?2:n<=10?3:n<=12?4:5;
const PRATOS=[['Assado de carnes','+2 dano corpo a corpo','Carne, carne de caça, porco',56,25,60],['Balinhas','+2 dano de magias','Açúcar das fadas, fruta',53,25,60],['Banquete dos heróis','+1 em um atributo','Carne de caça, ovo de monstro, avelã de Norba',82,30,150],['Batata valkariana','+1d6 em um teste','Óleo, legume',4,15,2],['Bolo de cenoura','+2 Percepção','Farinha, fruta, óleo',7,20,4],['Bolo do Panteão','−1 PM no custo de uma habilidade','Açúcar das fadas, avelã de Norba, farinha, gorad',121,30,200],['Ensopado reforçado','+20 PV temp., −3m desl. (texto do livro: −1,5m)','Fruta, porco, verdura',12,20,12],['Estrogonofe','+2 Vontade','Carne, cogumelo, leite',22,20,18],['Futomaki','+2 Diplomacia','Cereal, peixe',8,20,12],['Gorad quente','+2 PM temporários','Gorad, leite',31,25,18],['Gorvelã','+5 PM temporários','Gorad, avelã de Norba',70,30,90],['Javali do Bosque Enevoado','+2 Defesa','Carne de caça, cogumelo, farinha',38,20,60],['Macarrão de Yuvalin','+5 PV temporários','Farinha, leite, porco',10,20,6],['Manjar dos titãs','+1d4 em perícias físicas','Avelã de Norba, farinha, ovo de monstro',91,30,150],['Ovo de monstro frito','+10 PV temporários','Ovo de monstro, óleo',53,25,30],['Pão de queijo','+2 Fortitude','Farinha, queijo',7,20,10],['Pavão celestial','+1d4 em perícias mentais','Açúcar das fadas, carne de caça, fruta',85,30,150],['Pizza','+1 em testes de resistência','Farinha, fruta, queijo',10,20,6],['Porco deheoni','+1 ataque corpo a corpo','Porco, fruta, legume',12,20,36],['Prato do aventureiro','+1/nível na recuperação de PV','Ave, legume',5,15,2],['Salada de Salistick','+1,5m no deslocamento','Ave, fruta, legume',8,20,4],['Salada élfica','+1 ataque à distância','Fruta, legume, verdura',5,20,4],['Salada imperial','+2 Iniciativa','Porco, queijo, verdura',15,20,6],['Sashimi','+2 dano à distância','Peixe, molho tamuraniano',37,25,60],['Sopa de cogumelos','+2 Misticismo','Cogumelo, legume, verdura',7,20,6],['Sopa de peixe','+1/nível na recuperação de PM','Verdura, peixe',8,15,3],['Torta de maçã','Resistência a veneno +5','Farinha, fruta',4,20,2]];
const IMPOSTOS={1:['1','1d3','1d3+1'],2:['1d3','1d3+1','2d4'],3:['1d4','2d4','2d6'],4:['1d6','2d4+1','2d6+2'],5:['1d8','2d6','2d8+2'],6:['1d10','2d6+1','2d10+2'],7:['1d12','2d8+1','2d12+2']};
const EVENTOS=[[2,'Ataque de dragão','perde 1 nível, 1 construção e 1d6 unidades'],[7,'Invasores','batalha; Poder 1d12/nível, líder Guerra 2d6+10'],[11,'Monstro','Sobrevivência (ação de domínio) ou −1 popularidade e perde construção'],[15,'Peste','−1 popularidade e perde 1d3+1 unidades'],[20,'Fenômeno natural','1d6: 1 perde nível · 2-3 perde construção · 4-6 ganhos −1d6 LO'],[22,'Fenômeno mágico','1d6: 1 sem ações · 2-3 −5 nas ações · 4-6 −2 nas ações'],[26,'Questão diplomática','emissário exige algo; Diplomacia para recusar'],[30,'Levante','popularidade −2 categorias'],[35,'Intriga','Enganação (ação de domínio) ou corte e popularidade −1'],[42,'Questão de justiça','Intuição/Investigação ou popularidade −2'],[52,'Bandidos','popularidade −1 por turno até derrotá-los; Poder 2d4 + nível'],[56,'Corrupção','ganhos −1d6 LO por turno; Intuição/Investigação'],[61,'Questão comercial','Diplomacia ou ganhos −2d6 LO'],[70,'Saqueadores','como invasores: Poder 1d8/nível, líder Guerra 2d4+10'],[90,'Nenhum evento',''],[100,'Regalia','1d6: 1-2 +1d6 LO · 3-4 +2 nas ações · 5-6 popularidade +1']];
const DADOS=[3,4,6,8,10,12];

/* ---------- aba global: Regras da mesa ---------- */
const rxChk=(id,l,c,x='')=>`<label class="rxr"><input type="checkbox" data-rx="tog" data-id="${id}" ${c?'checked':''}> ${l}${x}</label>`;
function rxRenderG(){const root=$('rxg');if(!root)return;
 const n=RULES.filter(r=>rxVis(r)&&rxOn(r[0])).length;
 const g=grp=>RULES.filter(r=>r[1]==grp&&rxVis(r)).map(r=>`<div class="rxi${r[5]?' sub':''}">${rxChk(r[0],`<b>${esc(r[2])}</b>`,rxOn(r[0]),` <span class="badge">${typeof r[3]=='number'?'p. '+r[3]:r[3]}</span>`)}<p class="dica">${esc(r[4])}</p></div>`).join('');
 root.innerHTML=(typeof mtCardHTML=='function'?mtCardHTML():'')+(typeof pzCardHTML=='function'?pzCardHTML():'')+(typeof sxCardHTML=='function'?sxCardHTML():'')+(typeof cuCardHTML=='function'?cuCardHTML():'')+`<div class="card"><h2>⚖️ Regras opcionais da mesa <span class="badge">${n} ativa${n==1?'':'s'}</span></h2>
 <p class="dica">Conteúdo opcional de <i>Heróis de Arton</i> (cap. 4). O mestre tem a palavra final: ligue só o que o grupo aceitou. As escolhas valem para as fichas locais deste navegador e ficam salvas. <b>Fichas de campanha não usam esta aba:</b> nelas vale o que o mestre liberar na própria campanha.</p>
 <div class="row"><b>Estilos de jogo:</b>${Object.entries(PRESETS).map(([k,p])=>`<button class="mini" data-rx="preset" data-id="${k}" title="${esc(p.d)}">${p.n}</button>`).join('')}<button class="mini" data-rx="preset" data-id="">Desligar tudo</button></div>
 <div class="gh">Geração de atributos (p. 280)</div>
 <select data-rx="attr" aria-label="Geração de atributos">${optsOf(ATTRM,RX.attr)}</select><p class="dica">${RX.attr.startsWith('pts')?'Compra de pontos: o contador da ficha usa '+rxPts()+' pontos.':'Na ficha, o botão “🎲” da caixa Atributos usa este método.'}</p>
 ${Object.entries(RGRP).map(([k,t])=>`<div class="gh">${t}</div>${g(k)}`).join('')}</div>${rxToolsG()}`}

function rxToolsG(){let h='';
 if(rxOn('efcrit'))h+=`<div class="card"><h3>💥 Efeitos críticos <span class="acc mut2">Tabela 4-4</span></h3><div class="row"><select id="rx-ct" aria-label="Tipo de dano">${optsOf(Object.keys(CRIT).map(k=>[k,'Dano de '+k]),'corte')}</select><select id="rx-cl" aria-label="Localização">${optsOf(CRIT_LOC.map((l,i)=>[i,l]),'','Localização aleatória (1d10)')}</select><select id="rx-cm" aria-label="Multiplicador">${optsOf([[0,'Crítico x2 (+0)'],[2,'x3 (+2)'],[3,'x4 (+3)'],[4,'x5+ (+4)']],0)}</select><button class="pri" data-rx="crit">Rolar efeito crítico</button></div><div id="rx-cout" class="rxo"></div></div>`;
 if(rxOn('masmorras')){const m=RX.mas,die=rxDie(m.ruido);
  h+=`<div class="card"><h3>🕯️ Masmorra <span class="acc mut2">encontros · segmentos · acampamento</span></h3>
  <div class="row"><label class="fld">Barulho${`<select data-rx="ruido">${optsOf([['silencioso','Silencioso (+1 passo: d8)'],['padrao','Padrão (d6)'],['barulhento','Barulhento (−1 passo: d4)'],['estrondoso','Estrondoso (−2 passos: d3)']],m.ruido)}</select>`}</label><button class="pri" data-rx="enc">Rolar encontro (1d${die})</button><span class="grow"></span><span class="mut2">1 = encontro. Rolagem a cada sala ou corredor.</span></div>
  <div class="row" style="margin-top:10px"><b>Cena: ${m.seg}/6 segmentos · cenas passadas: ${m.cenas}</b><button class="mini" data-rx="seg" data-id="1" title="Passar por/explorar corredor">+1 ação curta</button><button class="mini" data-rx="seg" data-id="2" title="Sala, Cura prolongada, identificar item…">+2 ação longa</button><button class="mini" data-rx="seg" data-id="6">+6 muito longa</button><button class="mini" data-rx="seg" data-id="0">zerar</button></div>
  <div class="row" style="margin-top:10px"><b>Acampar:</b><label>aberturas<input type="number" id="rx-ab" min="1" value="1" style="width:60px"></label><label><input type="checkbox" id="rx-bar"> barricada</label><label>turnos de guarda<input type="number" id="rx-gu" min="0" value="0" style="width:60px"></label><button data-rx="acampar">Rolar 2 encontros</button></div><div id="rx-mout" class="rxo"></div>
  <p class="dica">Sobrevivência para acampar: CD 25 (menos hostil) a 35 (terrível). Barricada (Guerra/Sobrevivência) e cada turno de guarda sobem o dado um passo; cada abertura além da primeira o desce. Guarda: Fortitude (CD 20 +1 por dia anterior).</p></div>`}
 if(rxOn('dominios')){const D=RX.dom;
  h+=`<div class="card"><h3>🏰 Domínios <span class="acc mut2">turno de domínio</span></h3><div class="row"><label class="fld">Nível do domínio${`<select data-rx="domn">${optsOf([1,2,3,4,5,6,7].map(n=>[n,n]),D.niv)}</select>`}</label><label class="fld">Impostos${`<select data-rx="domi">${optsOf([[0,'Baixos'],[1,'Médios'],[2,'Altos']],D.imp)}</select>`}</label><button class="pri" data-rx="imposto">Rolar impostos (${IMPOSTOS[D.niv][D.imp]} LO)</button><button data-rx="evento" ${D.niv<3?'disabled title="Domínios de nível 1 e 2 não têm eventos"':''}>Rolar evento (1d%)</button></div><div id="rx-dout" class="rxo"></div>
  <p class="dica">Por turno: 2 ações de domínio (Aumentar Corte, Construir, Convocar Camponeses, Extorquir, Festival, Finanças, Governar, Recrutar Tropas). Impostos baixos: popularidade +1 categoria; altos: −1. Governar: Nobreza CD 20 + 2× próximo nível, custo 5 LO × próximo nível. 1 LO = T$ 1.000. Eventos resolvidos por teste: CD 25 + 2× nível. Batalha: Guerra oposta + diferença de Poder (+ Fortificação do regente).</p></div>`}
 if(rxOn('culinaria'))h+=`<div class="card"><h3>🍲 Pratos especiais <span class="acc mut2">Tabela 4-8</span></h3><input type="search" id="rx-pq" placeholder="Filtrar prato ou ingrediente…" style="margin-bottom:8px"><div class="rxt"><table><thead><tr><th>Prato</th><th>Benefício</th><th>Ingredientes</th><th>Custo</th><th>CD</th><th>Preço</th></tr></thead><tbody id="rx-pt">${rxPratos('')}</tbody></table></div>
  <p class="dica">Cozinhar: 1 hora + teste de Ofício (cozinheiro) vs CD; serve o grupo todo (~5). <b>Tempero especial:</b> +1 porção de especiarias, CD +5, bônus numérico +1 e PV/PM temporários +50%. <b>Ás da Cozinha</b> (5º nível, treinado em cozinheiro): +3 receitas (e +3 nos patamares campeão e lenda); acumula 2 pratos (CD do mais difícil +5). <b>Bom de Garfo</b> (Con 1): +3 PV por patamar e come até 2 pratos por dia.</p></div>`;
 return h}
const rxPratos=q=>PRATOS.filter(p=>!q||norm(p.slice(0,3).join(' ')).includes(norm(q))).map(p=>`<tr><td><b>${esc(p[0])}</b></td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>T$ ${p[3]}</td><td>${p[4]}</td><td>T$ ${p[5]}</td></tr>`).join('');
const rxDie=r=>({silencioso:8,padrao:6,barulhento:4,estrondoso:3})[r]||6;
function rxDieSteps(base,delta){let i=DADOS.indexOf(base)+delta;return DADOS[clamp(i,0,DADOS.length-1)]}
const rxOut=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};

/* ---------- complicações na ficha (uma ou várias) ---------- */
function rxCompsHTML(f){const R=f.rx,L=rxComps(R),cust=R.cust||[],linhas=L.length?L:[''];
 const op=(v,rot,sel)=>`<option value="${esc(v)}"${v==sel?' selected':L.includes(v)?' disabled':''}>${esc(rot)}</option>`;
 const lista=sel=>`<option value="">—</option><optgroup label="Gerais">${COMPG.map(x=>op(x[0],x[0]+(x[1]?' †':''),sel)).join('')}</optgroup>${[...new Set(COMPC.map(x=>x[0]))].map(cl=>`<optgroup label="${cl}">${COMPC.filter(x=>x[0]==cl).map(x=>op(x[1],x[1]+(x[2]?' †':''),sel)).join('')}</optgroup>`).join('')}${cust.length?`<optgroup label="Personalizadas">${cust.map(x=>op('cc:'+x.id,x.n+(x.dag?' †':''),sel)).join('')}</optgroup>`:''}`;
 return linhas.map((v,i)=>{const c=rxCompAcha(R,v),fx=c&&c.cust?Object.entries(c.fx).map(([k,n])=>rxFxTxt(k,n)).join(', '):'';
  return `<div class="rxcomp"><div class="row"><label class="fld grow">Complicação${linhas.length>1?' '+(i+1):''}<select data-rx="comp" data-id="${i}">${lista(v)}</select></label>
   ${c&&c.cust?`<button type="button" class="mini" data-cc="edit" data-v="${esc(v)}">✎ Editar</button><button type="button" class="mini" data-cc="del" data-v="${esc(v)}">🗑 Excluir</button>`:''}${L.length?`<button type="button" class="mini" data-cc="tira" data-i="${i}" aria-label="Remover esta complicação">✕</button>`:''}</div>
  ${c?`<p class="dica"><b>${esc(c.nm)}${c.dag?' †':''}.</b> ${esc(c.txt||'')}${fx?' <i>('+fx+')</i>':''}${c.dag?' <i>(comportamental: violar = perde todos os PM até o próximo dia)</i>':''}</p>`:''}
  ${rxOn('super',f)&&c?`<label class="chk"><input type="checkbox" data-rx="sup" data-id="${i}" ${R.sup[v]?'checked':''}> Complicação superada (11º nível; T$ 100 por nível + treinamento) — mantém o poder</label>`:''}</div>`}).join('')+
  `<div class="row">${L.length&&L[L.length-1]?'<button type="button" data-cc="mais">＋ Outra complicação</button>':''}<button type="button" data-cc="novo">＋ Criar complicação personalizada</button></div>${rxCcHTML(f)}`}

/* ---------- aba da ficha ---------- */
function rxFichaHTML(f,D){const R=f.rx,ativas=RULES.filter(r=>rxVis(r)&&rxOn(r[0],f)),camp=rxCampDe(f),cfg=rxCfg(f);
 const sec=(t,b)=>`<div class="card" style="margin-bottom:14px"><h3>${t}</h3>${b}</div>`,sel=(k,l,list,v,blank_)=>fld(l,`<select data-rx="set" data-id="${k}">${optsOf(list,v,blank_)}</select>`);
 let h='';
 if(!ativas.length&&camp)return `<div class="card"><h3>⚖️ Regras do mestre</h3><p class="dica">O mestre ainda não liberou nenhuma regra opcional nesta campanha. A aba geral <b>⚖️ Regras</b> não vale para fichas de campanha.</p><button data-rx="ircamp">Ver campanha</button></div>`;
 if(!ativas.length)return `<div class="card"><h3>⚖️ Regras opcionais</h3><p class="dica">Nenhuma regra opcional ligada. Abra a aba <b>⚖️ Regras</b> no topo do site para ativar (complicações, idades, objetivos, papéis, lesões…).</p><button class="pri" data-rx="irregras">Ir para as regras da mesa</button></div>`;
 if(camp)h+=sec('Regras do mestre'+(cfg.nome?' — '+esc(cfg.nome):''),`<p class="dica">Liberadas pelo mestre nesta campanha: <b>${ativas.map(r=>esc(r[2].replace('↳ ',''))).join(', ')}</b>.</p>`);
 const ef=rxAtivos(f);
 h+=sec('Efeitos automáticos das regras',ef.length||rxOn('defepica',f)||R.les?`<ul class="ap">${ef.map(x=>`<li><b>${esc(x.n)}</b> — ${Object.entries(x.fx||{}).map(([k,v])=>rxFxTxt(k,v)).join(', ')||'<i>sem efeito numérico</i>'}</li>`).join('')}${rxOn('defepica',f)&&!f.aj.meioDef?`<li><b>Defesa Épica</b> — Defesa +${D.meio}</li>`:''}${R.les&&(rxOn('lesoes',f)||rxOn('morte',f))?`<li><b>Lesões</b> — −${2*R.les} em todas as perícias</li>`:''}</ul>`:'<p class="dica">Nada aplicado ainda.</p>');
 if(rxOn('idade',f)){const F=FAIXAS[R.idade]||FAIXAS.jovem,mx=rxMult(f.raca),n=F.k,opts=COMPI.map(c=>[c[0],c[0]]);
  h+=sec('Idade',`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${sel('idade','Faixa etária',Object.entries(FAIXAS).map(([k,v])=>[k,`${v.n} (${rxFaixa(f,k)})`]),R.idade)}</div>
  <label class="chk"><input type="checkbox" data-rx="chk" data-id="rejuv" ${R.rejuv?'checked':''}> ✨ Rejuvenescer: remove penalidades e complicações de idade, mantém os bônus</label>
  <p class="dica">${R.rejuv?'<b>Rejuvenescido:</b> sem redutores de atributo, complicações, bloqueio de Aumento de Atributo nem fim da vida. Os bônus continuam. Regra da casa. Texto original da faixa: ':''}${esc(F.t)}${mx.m!=1?` <i>Faixas ajustadas para ${esc(f.raca)} (×${mx.m}${mx.de=='adulto'?' a partir de adulto':''}).</i>`:''}</p>
  ${F.niv?`<p class="dica">⬆ Comece com <b>+${F.niv} nível${F.niv>1?'s':''}</b> em relação ao grupo (ajuste a classe no topo da ficha).</p>`:''}
  ${n&&!R.rejuv?`<div class="gh">Complicações de idade (${n}${R.idade=='adulto'?', opcional':''})</div><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${Array.from({length:n},(_,i)=>fld('Complicação '+(i+1),`<select data-rx="idc" data-id="${i}">${optsOf(opts,(R.idc||[])[i],'—')}</select>`)).join('')}</div>${(R.idc||[]).slice(0,n).filter(Boolean).map(x=>{const c=COMPI.find(y=>y[0]==x);return c?`<p class="dica"><b>${esc(c[0])}.</b> ${esc(c[1])}</p>`:''}).join('')}`:''}
  ${!R.rejuv&&rxOn('velhice',f)&&['velho','anciao'].includes(R.idade)?`<div class="row" style="margin-top:8px"><button data-rx="velhice">🎲 Rolar fim da vida (início de aventura)</button><span class="mut2">${R.idade=='velho'?'1 = fim':'1 a 3 = fim'}</span></div>`:''}`)}
 if(rxOn('idadeb',f)){const B=IDB[R.idb]||IDB.normal,m=rxMult(f.raca).m;
  h+=sec('Envelhecimento (Jogo do Ano)',`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${sel('idb','Faixa etária',Object.entries(IDB).map(([k,v])=>[k,`${v.n} (${rxIdb(f,k)})`]),R.idb||'normal')}</div>
  <p class="dica"><b>${esc(B.n)}.</b> ${esc(B.t)}${m!=1?` <i>Idades ajustadas para ${esc(f.raca)} (×${m}).</i>`:''}</p>
  <p class="dica">Longevidade máxima: <b>${R.lmax?esc(String(R.lmax))+' anos':'70 + 2d20 anos'}</b>${m!=1&&!R.lmax?` (×${m} para ${esc(f.raca)})`:''}.</p>
  <div class="row"><button data-rx="lmax">🎲 Rolar longevidade máxima</button></div>`)}
 if(ativas.some(r=>r[0]=='pzsex')){const nv=[1,5,9,13,17,20],q=nv.filter(n=>n<=D.nivel).length;
  h+=sec('Poderes Sexuais',`<p class="dica">No nível ${D.nivel}: <b>${q} poder${q==1?'':'es'} do Prazeres de Arton</b> (níveis ${nv.join(', ')}), mais <b>1 poder concedido</b> da sua divindade, se for devoto. Com aprovação do mestre; adicione os poderes à ficha manualmente.</p>`)}
 if(rxOn('comp',f))h+=sec('Complicações',rxCompsHTML(f));
 if(rxOn('obj',f)){const o=OBJ[R.obj.t];
  h+=sec('Objetivo heroico',`<div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${fld('Tipo',`<select data-rx="objt">${optsOf(Object.entries(OBJ).map(([k,v])=>[k,v[0]]),R.obj.t,'—')}</select>`)}${fld('Objetivo (grandioso e específico)',`<input data-rx="objx" value="${esc(R.obj.txt)}" placeholder="ex.: ser o rei de Bielefeld">`)}</div>
  ${o?`<p class="dica">${esc(o[1])}</p><div class="cfg"><label><input type="checkbox" data-rx="objc" data-id="ben" ${R.obj.ben?'checked':''}> Benefício ativo nesta cena: ${esc(o[2])}</label><label><input type="checkbox" data-rx="objc" data-id="pen" ${R.obj.pen?'checked':''}> Penalidade (até o fim da aventura): ${esc(o[3])}</label><label><input type="checkbox" data-rx="objc" data-id="ok" ${R.obj.ok?'checked':''}> Concluído: ${esc(o[4])}</label></div><p class="dica">Só 1 benefício por aventura. Cena que o aproxima ativa o benefício; cena que o afasta dá a penalidade. Cumprido, nunca se escolhe outro. O mestre julga se você abandonou o objetivo.</p>`:''}`)}
 if(rxOn('papel',f)){const p=PAPEIS[R.papel];
  h+=sec('Papel no grupo',`${sel('papel','Papel',Object.entries(PAPEIS).map(([k,v])=>[k,v[0]]),R.papel,'—')}${p?`<p class="dica"><b>${p[0]}</b> — ${esc(p[1])}. Bônus: <b>${p[2]}</b> (aplicado).</p>`:''}`)}
 if(rxOn('racas',f)){const r=CAT().rac.find(r=>norm(r.n)==norm(racaBase(f.raca)||'#')),m=r?Object.entries(r.a).filter(([k,v])=>v):[];
  h+=sec('Raças abertas',m.length?`<p class="dica">Distribua os modificadores de ${esc(r.n)} em atributos diferentes:</p><div class="row">${m.map(([k,v],i)=>`<label>${sgn(v)} em <select data-rx-ra="${i}" data-v="${v}">${optsOf(ATR.map(a=>[a[0],a[2]]),k)}</select></label>`).join('')}<button class="pri mini" data-rx="racasap">Aplicar no campo “racial”</button></div>`:'<p class="dica">Escolha uma raça com modificadores de atributo no topo da ficha.</p>')}
 if(rxOn('devo',f))h+=sec('Devoções abertas',`<p class="dica">Você pode ser devoto de <b>qualquer</b> divindade (campo Divindade no topo), independente de raça ou classe.</p>`);
 if(rxOn('lesoes',f)||rxOn('morte',f)||rxOn('desafiando',f)){
  h+=sec('Ferimentos e morte',`<div class="row">${rxOn('lesoes',f)||rxOn('morte',f)?`<b>${(rxOn('lesoes_fp',f)&&rxOn('lesoes',f))||(rxOn('morte_fp',f)&&rxOn('morte',f))?'Ferimentos permanentes':'Lesões'}: ${R.les}</b> <button class="mini" data-rx="les" data-id="-1">−</button><button class="mini" data-rx="les" data-id="1">+</button><span class="mut2">cada uma: −2 em perícias (aplicado). Descanso: −1 por noite.</span>`:''}</div>
  ${rxOn('morte',f)?`<div class="row" style="margin-top:10px"><b>Moribundo (cena):</b><label>vezes<input type="number" min="0" style="width:60px" data-p="rx.mb.v" data-r="1" value="${R.mb.v}"></label><label>testes feitos<input type="number" min="0" style="width:60px" data-p="rx.mb.t" data-r="1" value="${R.mb.t}"></label><span class="mut2">CD ${10+2*Math.max(0,R.mb.v-1)+2*R.mb.t}</span><button class="pri" data-rx="morte">🎲 Teste de morte (Con ${sgn(D.atr.con)})</button><button class="mini" data-rx="mbzero">nova cena</button></div>`:''}
  ${rxOn('desafiando',f)?`<div class="row" style="margin-top:10px"><button data-rx="desafiar">☠️ Desafiar a morte</button><span class="mut2">+2 no limite de PM e 2d6×${rxPat(D.nivel)} PM temporários até o fim da cena; se chegar ao limite negativo, morre de verdade. Nunca é obrigatório.</span></div>`:''}`)}
 return h}
const rxPat=n=>n>=17?4:n>=11?3:n>=5?2:1;
function rxFxTxt(k,v){const s=sgn(v);if(k=='pvN')return s+' PV por nível';if(k=='pmN')return s+' PM por nível';if(k=='per')return s+' em perícias';if(k=='def')return s+' Defesa';if(k=='res')return s+' em resistências';if(k=='pm')return s+' PM';if(k=='pv')return s+' PV';if(k.startsWith('atr:'))return s+' '+ATRN[k.slice(4)][1];if(k.startsWith('sk:')){const p=PER.find(x=>x[0]==k.slice(3));return s+' '+(p?p[1]:k)}return s+' '+k}
function rxAtrBtn(f){const m=rxCfg(f).attr;if(m.startsWith('pts'))return '';return `<button class="mini" data-rx="gerar" title="Método: ${esc(ATTRM.find(x=>x[0]==m)[1])}">🎲 ${m=='khalmyr'?'Distribuir':m=='valkaria'?'Rolar 7d6':'Gerar'}</button>`}

/* ---------- ações ---------- */
const ORD=['for','des','con','int','sab','car'];
function rxGerar(f){const m=rxCfg(f).attr,res=[];
 if(m=='valkaria'){const ds=Array.from({length:7},()=>d_(6));return rxAssign(f,'valkaria',ds)}
 if(m=='khalmyr')return rxAssign(f,'khalmyr',[3,3,2,1,0,-1]);
 let vals;
 if(m=='nimb'){const r=Array.from({length:7},()=>d_(20)),i=r.indexOf(Math.min(...r));r.splice(i,1);vals=r.map(v=>[v,rxConv(v,1)])}
 else vals=ORD.map(()=>{const r=m=='classica'?[d_(6),d_(6),d_(6)]:m=='epica'?[d_(6),d_(6),d_(6)]:[d_(6),d_(6),d_(6),d_(6)];let s;
  if(m=='heroica'){r.sort((a,b)=>a-b);s=r.slice(1).reduce((a,b)=>a+b,0)}else s=r.reduce((a,b)=>a+b,0)+(m=='epica'?6:0);return [s,rxConv(s)]});
 ORD.forEach((k,i)=>{f.attr[k].b=vals[i][1]});save();renderFichas();
 logRoll('Atributos ('+ATTRM.find(x=>x[0]==m)[0]+')',ORD.map((k,i)=>ATRN[k][2]+' '+vals[i][0]).join(' · '),ORD.map((k,i)=>ATRN[k][2]+' '+sgn(vals[i][1])).join(' · '),vals.reduce((a,v)=>a+v[1],0));
 toast('Atributos aplicados no campo “base”. Ajuste à mão se quiser reordenar.')}
let RXT=null;
function rxAssign(f,m,dados){RXT={m,dados,cur:dados.map(()=>'')};modal(rxAssignHTML(f))}
function rxAssignHTML(f){const {m,dados,cur}=RXT,val=k=>m=='valkaria'?8+dados.reduce((a,d,i)=>cur[i]==k?a+d:a,0):null;
 if(m=='valkaria')return `<div class="topo"><h2>Valkaria — distribua os 7d6</h2><button data-fechar>✕</button></div><p class="dica">Cada dado inteiro vai para um atributo (parte de 8). Máximo convertido: +4.</p><div class="rxdice">${dados.map((d,i)=>`<label>🎲 <b>${d}</b> → <select data-rx="vk" data-id="${i}">${optsOf(ORD.map(k=>[k,ATRN[k][2]]),cur[i],'—')}</select></label>`).join('')}</div>
 <table class="rxtb"><tr>${ORD.map(k=>`<th>${ATRN[k][2]}</th>`).join('')}</tr><tr>${ORD.map(k=>`<td>${val(k)} → <b>${sgn(Math.min(4,rxConv(val(k))))}</b></td>`).join('')}</tr></table><div class="acoes"><button class="pri" data-rx="vkok">Aplicar</button><button data-fechar>Cancelar</button></div>`;
 return `<div class="topo"><h2>Khalmyr — distribua 3, 3, 2, 1, 0, −1</h2><button data-fechar>✕</button></div><div class="rxdice">${ORD.map((k,i)=>`<label>${ATRN[k][1]} <select data-rx="vk" data-id="${i}">${optsOf([3,3,2,1,0,-1].map((v,j)=>[j,sgn(v).replace('+','+')]),cur[i],'—')}</select></label>`).join('')}</div><div class="acoes"><button class="pri" data-rx="vkok">Aplicar</button><button data-fechar>Cancelar</button></div>`}
function rxRodar(expr){return rolar(expr)}

document.addEventListener('change',e=>{const el=e.target,d=el.dataset;
 if(d.rx===undefined&&d.rxRa===undefined)return;
 const f=cur();
 if(d.rx=='tog'){RX.on[d.id]=el.checked;if(el.checked&&d.id=='idadeb'){delete RX.on.idade;delete RX.on.velhice}if(el.checked&&d.id=='idade')delete RX.on.idadeb;if(!el.checked)RULES.filter(r=>r[5]==d.id).forEach(r=>delete RX.on[r[0]]);rxSave();rxRenderG();return}
 if(d.rx=='attr'){RX.attr=el.value;rxSave();rxRenderG();return}
 if(d.rx=='ruido'){RX.mas.ruido=el.value;rxSave();rxRenderG();return}
 if(d.rx=='domn'){RX.dom.niv=+el.value;rxSave();rxRenderG();return}
 if(d.rx=='domi'){RX.dom.imp=+el.value;rxSave();rxRenderG();return}
 if(d.rx=='vk'&&RXT){RXT.cur[+d.id]=el.value;$('modal').innerHTML=rxAssignHTML(f);return}
 if(!f)return;const R=f.rx;
 if(d.rx=='set'){R[d.id]=el.value;if(d.id=='idade')R.idc=(R.idc||[]).slice(0,FAIXAS[el.value].k)}
 else if(d.rx=='comp'){const L=rxComps(R),i=+d.id;delete R.sup[L[i]];L[i]=el.value}
 else if(d.rx=='sup'){const v=rxComps(R)[+d.id];el.checked?R.sup[v]=true:delete R.sup[v]}
 else if(d.rx=='idc'){R.idc=R.idc||[];R.idc[+d.id]=el.value;R.idc=R.idc.map(x=>x||'')}
 else if(d.rx=='chk')R[d.id]=el.checked;
 else if(d.rx=='objt'){R.obj.t=el.value;R.obj.ben=R.obj.pen=R.obj.ok=false}
 else if(d.rx=='objx')R.obj.txt=el.value;
 else if(d.rx=='objc')R.obj[d.id]=el.checked;
 else return;
 save();renderFichas()});

document.addEventListener('click',e=>{const el=e.target.closest('[data-rx]');if(!el||/^(INPUT|SELECT)$/.test(el.tagName))return;
 const a=el.dataset.rx,id=el.dataset.id,f=cur(),D=f?derive(f):null;
 switch(a){
 case 'preset':{const p=PRESETS[id];RX.on={};if(p){RX.attr=p.attr||'heroica';p.on.forEach(k=>RX.on[k]=true)}rxSave();rxRenderG();break}
 case 'irregras':go('regras');break;
 case 'ircamp':go('campanhas');break;
 case 'crit':{const t=$('rx-ct').value,lc=$('rx-cl').value,mod=+$('rx-cm').value,r=d_(10),loc=lc===''?(r==1||r==2?0:r<=7?1:r<=9?2:3):+lc,s=d_(10)+mod,b=sevBand(s);
  rxOut('rx-cout',`<b>${CRIT_LOC[loc]}${lc===''?' (1d10 = '+r+')':''}</b> · severidade <b>${s}</b> (${CRIT_SEV[b]}) → <b>${esc(CRIT[t][loc][b])}</b>${b>0?`<br><small class="mut2">Cumulativo com: ${CRIT[t][loc].slice(0,b).map(esc).join(' · ')}</small>`:''}<br><small class="mut2">Criaturas imunes a críticos também são imunes. Condições iguais usam a mais severa.</small>`);break}
 case 'enc':{const die=rxDie(RX.mas.ruido),r=d_(die);rxOut('rx-mout',`Encontro 1d${die}: <b>${r}</b> — ${r==1?'⚠️ <b>ENCONTRO ALEATÓRIO!</b> Role na tabela do mestre.':'sem encontro.'}`);break}
 case 'seg':{const m=RX.mas,n=+id;if(n==0){m.seg=0}else{m.seg+=n;if(m.seg>=6){m.seg-=6;m.cenas++;toast('Uma cena se passou: efeitos de cena terminam e as luzes se apagam!')}}rxSave();rxRenderG();break}
 case 'acampar':{const ab=Math.max(1,+$('rx-ab').value||1),bar=$('rx-bar').checked?1:0,gu=Math.max(0,+$('rx-gu').value||0),die=rxDieSteps(6,-(ab-1)+bar+gu),rs=[d_(die),d_(die)];
  rxOut('rx-mout',`Acampamento: dado <b>d${die}</b> → ${rs.join(' e ')} — ${rs.includes(1)?'⚠️ <b>encontro durante o descanso!</b>':'noite tranquila.'}`);break}
 case 'imposto':{const D0=RX.dom,x=rolar(IMPOSTOS[D0.niv][D0.imp]);rxOut('rx-dout',`Impostos (nível ${D0.niv}, ${['baixos','médios','altos'][D0.imp]}): <b>${x.tot} LO</b> (= T$ ${x.tot*1000}) <small class="mut2">${esc(x.det)}</small>`);break}
 case 'evento':{const r=d_(100),ev=EVENTOS.find(x=>r<=x[0]);rxOut('rx-dout',`Evento (1d% = ${r}): <b>${ev[1]}</b>${ev[2]?' — '+esc(ev[2]):''}`);break}
 case 'gerar':if(f)rxGerar(f);break;
 case 'vkok':{if(!RXT||!f)break;const {m,dados,cur:c}=RXT;
  if(m=='valkaria'){ORD.forEach(k=>{const v=8+dados.reduce((s,d,i)=>c[i]==k?s+d:s,0);f.attr[k].b=Math.min(4,rxConv(v))})}
  else{if(c.some(x=>x===''))return toast('Atribua um valor a cada atributo');const V=[3,3,2,1,0,-1],usados=c.map(x=>+x);if(new Set(usados).size!=6)return toast('Use cada valor uma única vez (os dois 3 são valores diferentes)');ORD.forEach((k,i)=>f.attr[k].b=V[+c[i]])}
  closeModal();save();renderFichas();toast('Atributos aplicados');break}
 case 'racasap':{const r=CAT().rac.find(r=>norm(r.n)==norm(racaBase(f.raca))),sel=[...document.querySelectorAll('[data-rx-ra]')],usados=sel.map(s=>s.value);
  if(new Set(usados).size<usados.length)return toast('Não pode aplicar mais de um modificador no mesmo atributo');
  ATR.forEach(([k])=>f.attr[k].r=0);sel.forEach(s=>f.attr[s.value].r=+s.dataset.v);if(r&&r.tam)f.tam=r.tam;save();renderFichas();toast('Modificadores raciais aplicados');break}
 case 'les':f.rx.les=Math.max(0,f.rx.les+ +id);save();renderFichas();break;
 case 'mbzero':f.rx.mb={v:0,t:0};save();renderFichas();break;
 case 'morte':{const R=f.rx,cd=10+2*Math.max(0,R.mb.v-1)+2*R.mb.t,r=d_(20),tot=r+D.atr.con,dif=tot-cd;R.mb.t++;let res;
  const fp=rxOn('morte_fp',f);
  if(dif<=-10)res='☠️ MORRE';else if(dif<=-5){res=fp?'Ferimento permanente (perde 1 ponto de atributo, 1d6)':'Sofre uma lesão';if(fp){const k=ORD[d_(6)-1];f.attr[k].b-=1;res+=': −1 '+ATRN[k][1]}else R.les++}
  else if(dif<0)res='Continua moribundo';else if(dif>=5)res='Perde moribundo e acorda com 1 PV';else res='Perde moribundo e acorda em 1d4 horas com 1 PV';
  save();renderFichas();logRoll('Teste de morte (CD '+cd+')','1d20'+sgn(D.atr.con),'d20='+r+' · '+res,tot,dif<-9?'fail':dif>=0?'crit':'');toast(res);break}
 case 'desafiar':{const p=rxPat(D.nivel),x=rolar('2d6',p);f.pm.t+=x.tot;save();renderFichas();logRoll('Desafiando a morte',`2d6 ×${p} PM temp.`,x.det,x.tot,'crit');break}
 case 'lmax':{const m=rxMult(f.raca).m,x=rolar('2d20+70'),v=Math.round(x.tot*m);f.rx.lmax=v;save();renderFichas();logRoll('Longevidade máxima','70 + 2d20'+(m!=1?' ×'+m:''),x.det,v,'');toast('Longevidade máxima: '+v+' anos');break}
 case 'velhice':{const r=d_(20),lim=f.rx.idade=='velho'?1:3;logRoll('Fim da vida (1d20)','1d20','limite '+(lim==1?'1':'1–'+lim),r,r<=lim?'fail':'');if(r<=lim){const c=COMPI[d_(COMPI.length)-1];toast('O tempo se esgota! Complicação aleatória nesta aventura: '+c[0]+' — '+c[1])}break}
 }});
document.addEventListener('input',e=>{if(e.target.id=='rx-pq')rxOut('rx-pt',rxPratos(e.target.value))});

/* ---------- complicações personalizadas: formulário ---------- */
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.ccf||!RXCC)return;RXCC[el.dataset.ccf]=el.type=='checkbox'?el.checked:el.value});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.ccf==='dag'&&RXCC)RXCC.dag=el.checked});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cc]');if(!b)return;const f=cur();if(!f)return;const R=f.rx,a=b.dataset.cc;
 const nv=()=>({id:'',n:'',t:'',dag:false,fx:{}});
 if(a=='novo'){RXCC=nv()}
 else if(a=='mais'){rxComps(R).push('')}
 else if(a=='tira'){const [v]=rxComps(R).splice(+b.dataset.i,1);delete R.sup[v]}
 else if(a=='edit'){const c=rxCompAcha(R,b.dataset.v);if(!c||!c.cust)return;RXCC={id:c.cust.id,n:c.cust.n,t:c.cust.t||'',dag:!!c.cust.dag,fx:{...c.cust.fx}}}
 else if(a=='cancel'){RXCC=null}
 else if(a=='rm'){if(RXCC)delete RXCC.fx[b.dataset.k]}
 else if(a=='add'){if(!RXCC)return;const k=$('cc-k').value,v=parseInt($('cc-v').value,10);if(!k||!v){toast('Informe um valor diferente de zero.');return}RXCC.fx[k]=(RXCC.fx[k]||0)+v}
 else if(a=='save'){if(!RXCC)return;const n=(RXCC.n||'').trim();if(!n){toast('Dê um nome à complicação.');return}
  R.cust=R.cust||[];let c=RXCC.id&&R.cust.find(x=>x.id==RXCC.id);
  if(!c){c={id:uid()};R.cust.push(c)}
  Object.assign(c,{n,t:(RXCC.t||'').trim(),dag:!!RXCC.dag,fx:{...RXCC.fx}});const L=rxComps(R),v='cc:'+c.id,i=L.indexOf('');
  if(!L.includes(v)){if(i<0)L.push(v);else L[i]=v}RXCC=null}
 else if(a=='del'){const v=b.dataset.v,c=rxCompAcha(R,v);if(!c||!c.cust||!confirm('Excluir a complicação “'+c.cust.n+'”?'))return;R.cust=R.cust.filter(x=>x!==c.cust);R.comps=rxComps(R).filter(x=>x!=v);delete R.sup[v]}
 else return;
 save();renderFichas()});
