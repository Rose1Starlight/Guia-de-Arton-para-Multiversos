# Automação das classes do Mitos de Arton

Conferido contra o catálogo `mitos/mitos-de-arton.js` (v1.5.0). As seis classes abaixo estão praticamente fechadas: o que resta é texto sem efeito em jogo ou item inicial. O **Aumento de Atributo** agora é tratado no motor, para todas as classes (ver “Aumento de Atributo”).

Arquivos: `mitos-hemofago.js`, `mitos-inquisidor-penitente.js`, `mitos-classes-extra.js`, `mitos-classes-extra-2.js`, `mitos-vaqueiro-xamanista.js`, `mitos-cosmologo.js`, `mitos-bruxeiro.js`, `mitos-cultivador.js` e `mitos-variantes.js` (lotes 1 e 2 das classes variantes) e `mitos-variantes-2.js` (lotes 3 e 4).

## Hemófago (`mitos-hemofago.js` + extras)

| Tipo | Automatizado |
|---|---|
| Passivo | Con no total de PM (Magias), Sangue Potente (+2 Fortitude) |
| Dano (botão Usar) | Hemofagia (PM extra, Saciação, Sanguessuga, Sangue Perfurante, Interromper Fluxo, Doador, Trespassar, CD), Explosão de Cadáver (Grotesca), Explosão em Cadeia (+1 a +6 cadáveres), Aperto Fágico (custo 0), Maldição da Escuridão (dobro de PM), cargas do Orbe (+CD) |
| Liga/desliga | Adrenalina, Couraça do Defunto, Rondó de Sangue (rola Atuação), Sedento por Sangue (+5 na margem de ameaça) |
| Contadores | Agrilhoar os Caídos, Aurora da Dor, Orbe de Sangue |
| Arma | Arma de Sangue e Flechas de Sangue |
| Cura e PV | Hemofilia (3 PV por 1 PM), Alma Determinada, cura da Hemofagia (pergunta o dano e cura metade) |
| Cobra PM e lembra o efeito | Ária de Dor, Diplomacia Cadavérica, Manto do Oblívio, Liquefação, Puxar as Cordas, Couraça de Espinhos, Grimório das Almas, Mestre das Marionetes, Magia Vampírica, Caminhos do Sangue |
| Só lembrete | Linhagens de Sangue, Lamento da Inocência, Aperto da Não-Vida, Sinfonia da Noite, Banho de Sangue, Arma Vampírica, Romper Vasos Sanguíneos, **Vínculo da Bruxa** (novo) |

**Falta:** nada com efeito em jogo.

> Se você já somava a Constituição nos PM à mão, apague o lançamento.

## Inquisidor

| Tipo | Automatizado |
|---|---|
| Passivo | Costas Quentes (+5 Nobreza), Coronhada (ataque natural 1d6 impacto) |
| Liga/desliga | Inquisição (+ataque e +dano, com seletor de PM extra por nível), Face Mortal (+dano e +perícias exceto Luta e Pontaria; custo 0 no 20º nível com Eu Sou a Lei), Caçador de Magos (+resistência contra magia), Encostar o Cano (sem −5 e dano um passo maior), Xerife Real (+5 Intimidação) |
| Encerrar | Face Mortal: encerrar aplica −2 na Defesa e nos testes até o fim do dia (nada no 20º nível) |
| Contadores | Alma Bravia (+2 de dano cumulativo), Intenção Assassina (+1 PM temporário por alvo, limitado ao nível), seringas (limite = metade da Int, +5 com Cinturão; fabricar e gastar) |
| Seringas | Curativa (Int + nível), Revigorante (metade da Int), Monstruosa (CD), Endurecedora (RD = Int), Purificadora |
| Rolagem | **Deslizar na Pista** (rola Acrobacia contra CD 20 e diz o resultado) — novo |
| Cobra PM e lembra o efeito | Grande Inquisição, Tiro Carregado, Tiro de Aviso, Tiro de Execução, Tiro de Incapacitação, Entre Facas e Balas, Estragar o Velório, Jackpot, Passando Fogo |
| Só lembrete | Intenção Justiceira (com CD), Bala de Sal (com CD), Sigilo Mortal, Identificar Presas, Especialista em Análise, Vacinação, Ataque na Garganta, Abrir a Ferida, Mutilador Noturno, Olho na Luneta, **Sem Misericórdia** (2d6, 3d6 no 15º), **Injeção Rápida**, **Bala Injetora** (novos) |

**Falta:**
- Inquisição e Face Mortal valem para qualquer arma (o livro limita a Inquisição a armas de fogo; o botão avisa para descontar à mão).
- Sem efeito em jogo: Agente da Lei (pistola, 20 balas e carta de corso), Caçador de Recompensas (T$ 100 × ND, uma vez por aventura) e Foco em Seringa (custo de fabricar pela metade; o site não controla o custo em T$ das seringas).

## Penitente

| Tipo | Automatizado |
|---|---|
| Passivo | Malha de Metal (Con na Defesa com armadura leve), Metal Pesado (Con na Defesa com armadura pesada), Especialização em Armadura (RD 5), Verdugo (aço na Defesa, ferro nas resistências), Solidez (Defesa do escudo nas resistências) |
| Cargas | Cadência Blindada: +1 aço, +1 ferro e zerar (limite = Con, +1 por 2 poderes da Tormenta com Ordem Aberrante); Sangria (−3 PV por 1 carga); Verdugo (1 de cada no início da cena); Comensal da Morte (+1 ferro) |
| Gasta cargas | Coração de Aço (PV temporários, ou cura com a Aberrante no 14º nível; seletor de cargas), Indestrutível (RD 2 por carga), Alma Perseverante, Grilhões do Pecado, Provocar os Pecadores, Devorar Essência, Humilhação: Desgaste e Remorso, Custódio do Ferro e Aço, Mirmidão (1 ferro), **Grande Petulância** (+1 alvo por 1 ferro, novo), Ordem Bélica (básico) e Ordem Aberrante (avançado) |
| Dano (botão Usar) | Avançado da Ordem Bélica, da Dracônica (tipo pelo que você escolheu) e da Sombria: 3d6, 5 PM, +1d6 nos níveis 14 e 20, CD Con; as cargas gastas saem da ficha ao confirmar |
| Liga/desliga | Mea Culpa (dano sobe um passo), Vínculo do Ceifador (+ataque e +dano), Ordem Bélica supremo (ataque e dano pelas cargas), Ordem Sombria superior (passo de dano) |
| PV temporários | **Humilhação: Abnegação** (pergunta os aliados afetados e dá 5 PV temporários por aliado) — novo |
| Cobra PM e lembra o efeito | Garra da Morte, Inércia do Aço, Reino da Morte, Olhar do Penitente, Presa de Dragão, Hoplita, **Grilhões da Alma** (+1 alvo por 2 PM, novo), Barganha dos Deuses (rola Religião) |
| Só lembrete | Ordem Oculta, Ordem Sombria e Ordem Dracônica (efeitos básicos), Ordem Bélica superior (ataque adicional por 2 PM e 1 ferro), Ordem Dracônica suprema, Dádiva da Meia-Noite, Destruidor, Sonho de Liberdade, **Humilhação: Contrição** (mostra nível + Força) |

**Falta:**
- Efeitos das ordens que ainda não têm botão: Ordem Oculta inteira (só o avançado está em lembrete), supremo da Aberrante e supremo da Sombria.

## Vaqueiro (`mitos-vaqueiro-xamanista.js`)

| Tipo | Automatizado |
|---|---|
| Passivo | Boiadeiro (Adestramento e Cavalgar, +1 a cada 4 níveis), Dentes de Ouro (Diplomacia), Gatilho Rápido (Car na Iniciativa), Sertanejo (RD 10 a fogo) |
| Liga/desliga | Chapéu de Vaqueiro (+ataque e +dano; +2 com Coronel), Gibão de Vaqueiro (Car na Defesa, limitado ao nível), Bicho Manso (+2 Cavalgar), Alma Justiceira (+ataque e margem de ameaça), Pelejar com o Cramunhão (+Sab no ataque e no dano), Andarilho do Sertão, Odeio Gente Barulhenta, Encostar o Cano |
| Contadores | Valentia da montaria: Bicho Valente (3 PM, rola d100 contra a chance do nível; descansar recupera cargas), Cavaleiro Fantasma (+1d4), Rir do Perigo (PM → redução de dano, 10 por PM) |
| Arma | Montaria (Bicho Arretado): 1d8, ou 1d10 no 20º nível, com bônus de Dentes de Ouro e Vínculo da Besta |
| Dano (botão Usar) | Cangaceiro (metade do nível em d6, 3 PM) |
| Cobra PM e lembra o efeito | Bicho Arretado, Laçar, Bala e Facão, Estragar o Velório, Gatilho Rápido, Mestre do Laço, Olho da Morte, Pega de Boi, Puxar pelo Laço, Tiro Carregado, Tiro de Aviso, Tiro de Incapacitação, Tomou no Chapéu, Cobrir de Pólvora, Pólvora Cangaceira |
| Só lembrete | Bala Benta, Punição Draconiana, Lampião, **Samba de Coco** (mostra a Des), **Modão de Viola** (mostra +PV por nível) — novos |

**Falta:**
- Sem efeito em jogo: Alazão (montaria inicial), Caboclo (a escolha Coronel ou Lampião já entra como poderes), Bicho Amigo, Arpéu Improvisado, Chibata de Ferro (proficiência) e Valhacouto (hospedagem).

## Xamanista

| Tipo | Automatizado |
|---|---|
| Passivo | Pilares da Criação (Sab nos PM) |
| Liga/desliga | Pilares (Terra: RD e Defesa; Corpo: dano; Águas: resistências; Ventos: ataque; Raízes: PV temporários; Galhos, Chamas e Folhas em lembrete), com limite de pilares sustentados por nível; Arqueiro (+Sab no dano à distância, até o nível); **Ameaça Veloz** (+1 na margem de ameaça, novo) |
| Contadores | Vate (dados = Sab; gastar um d10; novo dia), Caminho da Voz (meditar 1h: +2 PM temporários e +1 dado) |
| Dano e cura (botão Usar) | Ervas Curativas (2d6, ou 2d8 com Curandeiro dos Ermos; +k PM), Linhas de Ley (2d6, Reflexos CD Sab) |
| Cobra PM e lembra o efeito | Artes Curativas (rola Cura), Filosofia Oral, Conexão Vital, Transposição do Espírito, Socorrista, Lendas e Histórias, Flecha Elemental, Invocação Acelerada, Kia'tiki, Pilar Compacto, Vínculo do Xamã |
| Só lembrete | Céu Acima, **Carranca** (mostra a penalidade), **Pilar Resistente** (mostra a RD), Grande Pilar, Pilar Supremo, Chamas Elementais, Estilhaços, Barreira dos Ventos, Força da Trindade, Filosofia dos Covardes, Alma Gentil, Jardineiro Espiritual — novos |

**Falta:**
- Os poderes que mudam os números do pilar (Grande Pilar, Pilar Supremo, Pilar Resistente, Céu Acima, Catalisador Espiritual) só lembram: o pilar não é uma criatura com ficha no site.
- Imbas Forosnai (Premonição simulada) e Alquimia da Vida (Ofício e poções de Curar Ferimentos) não têm botão.

## Cosmólogo (`mitos-cosmologo.js`)

| Tipo | Automatizado |
|---|---|
| Mão de cartas (cartão Ataques) | 🎲 Rolar as cartas (2d20, +1d20 a cada quatro níveis; valor repetido = carta aprimorada ★; o terceiro dado igual é rolado de novo); limite de 4 cartas na mão com seletor (na mão, descartada, entregue ao grupo); Nova aventura e Nova cena |
| Passivo (soma sozinho pelas cartas na mão) | Azgher (RD fogo e luz), Keenn/Arsenal (ataque, dano e Defesa com escudo), Marah (Int até o nível em PV, Defesa, resistências, testes sociais e, aprimorada, RD), Megalokk aprimorada (+1 PV por nível), Tenebra (RD frio e trevas), Thyatis (Intuição e Vontade), Valkaria (deslocamento), Tauron aprimorada (+2 Força) e Nimb (+1 e −1 em atributos, pelo d6 e pela sua escolha) |
| Passivo de poder | Guiado pelas Estrelas (Int no PM e nas perícias das cartas; perícia repetida dá +2), Resistência Meteórica (dobra RD; resistências no 17º nível, no texto) |
| Contadores | Afortunado (−1 PM máx. por dado rerrolado, limite por nível), Tirar do Monte (dado extra por −2 PM máx.), Trocar a Mão (usos por aventura), Carta Coringa, Sacrificar as Cartas (carta some da aventura), Cemitério de Cartas (5 PM, 1/cena) |
| Escolhas fixas | Carta na Manga, Cartas na Manga (ficam sempre na mão e não mudam), Carta Repetida (resultado → outra carta), Devoto das Cartas (carta do seu deus sai aprimorada e fora do limite), Cartas Marcadas (mesmo resultado da aventura anterior), Vínculo das Almas (entregar a carta), O Nada e o Vazio (20º nível: escolhe as cartas, todas aprimoradas) |
| Oráculos (texto novo do livro) | Oráculo Errante: **Aharadak** (3 PM, Int até o nível em ataque, Defesa e Reflexos até o fim da cena), **Arsenal** (+2 Defesa, ataque e dano sem condição; marca proficiência em marciais e pesadas, e exóticas e escudos se aprimorada, e desmarca quando a carta sai), **Hyninn** (aprimorada: Int em Enganação e Ladinagem; furtivo de 1d6 por ponto de Int no próximo dano) e **Thwor** (+2 [+5] em Intimidação e CD de medo; 1 PM rola 1d8 [1d12]). Perícias das cartas: Reflexos, Guerra, Furtividade e Intimidação. Oráculo Primordial (13 Tilliann) só troca nome e texto, com lembrete do item (✨/🔮) |
| Próximo ataque / dano | Botões que somam sozinhos e desligam depois de rolar: **Glórienn** (+Int no ataque, 1 PM; aprimorada +2d8 de luz no dano, 2 PM), **Ragnar** (dados de trevas no dano) e **Hyninn** (dados de furtivo no dano). "Nova cena" também desliga |
| Cartas com painel próprio | **Allihanna** (escolhe o tipo, ou dois se aprimorada; o companheiro entra em Parceiros no nível iniciante, veterano ou mestre pelo nível e sai com a carta), **Wynna** (escolhe uma magia de 1º círculo por nível ímpar, arcana ou, aprimorada, também divina; entram em Magias e saem com a carta), **Concessão Oracular** (escolhe o poder concedido do deus de uma carta na mão; some quando a carta sai), **Divinauta** (no 13º nível Teletransporte e Viagem Planar entram em Magias; botão "fora de Arton" liga imunidade a frio) |
| Liga/desliga | Barreira de Cartas (+1 Defesa por carta), Guerreiro Estelar (Int no ataque, **arma por arma**: a diferença é sobre o atributo que a própria arma usa, inclusive o menor), Tauron (passo de dano) |
| Cobra PM e rola | Glórienn (+Int no ataque; aprimorada +2d8), Khalmyr (d20→10; resistência 5 PM), Lena (rola Cura e os dados de cura), Megalokk (ataque extra), Nimb aprimorada (rerrolar), Thwor |
| Rolagem / recuperação | Ragnar (dados de trevas), Sszzaas (PV perdidos), Lin-Wu (PV e PM temporários no início do combate), Thyatis (cura acelerada) |
| No combate do VTT (mestre) | **Lin-Wu**: ao ligar a iniciativa, cada token na ordem com a carta na mão ganha os PV e PM temporários (1 vez por cena; a marca cai no fim da cena). **Thyatis**: no início de cada turno do portador, com a iniciativa ligada, cura 5 (10 se aprimorada) PV pelo token. **Sszzaas**: o botão rola e tira os PV do alvo (token marcado como alvo ou selecionado, menos o próprio), direto, sem RD nem PV temporário. **Lena**: o botão rola e cura os tokens selecionados com o mesmo valor. **Fim da cena** (iniciativa desligada): desliga Glórienn, Ragnar e Hyninn, libera o Cemitério de Cartas e encerra o Aharadak |
| Dano (botão Usar) | Carta Prismática (1d8 + Int por PM, até o nº de cartas na mão; Potência Prismática vira d12; Jogar do Baralho sem PM em corte; Disparo Múltiplo +2 PM), Lançar as Cartas (1d8 + Int, +1d8 por PM a cada quatro níveis após o 1º) |
| Arma | Arma natural de Megalokk (1d6) |
| Corrigido | Keenn e Arsenal só somam ataque e dano se a ficha já tem proficiência com armas marciais (e Defesa se tem escudos); aprimorada soma sempre |
| Perícias | **Tanna-Toh**: seletor de perícias (1, +1 a cada quatro níveis); soma o treino só onde a ficha ainda não tem e, aprimorada, +2 nas treinadas |
| Motor novo | Azgher (+1d8 ou +1d12 de luz) e Tenebra (+1d8 ou +1d12 de trevas) somam dados extras em todo ataque; Kallyadranoch dá RD/mundano e +2/+5 contra magia e medo; Sszzaas +2/+5 contra veneno; Valkaria +2/+5 contra medo e efeitos de movimento |
| Sentidos e deslocamentos | **Oceano**: a ficha soma `natdesl` (nado = deslocamento total) e `camufl` (camuflagem leve; aprimorada soma `camufs`, total só submerso). **Divinauta** (botão "fora de Arton"): `deslv` 18 m e imunidade a frio. No VTT o token mostra Voo e Nado, a régua usa o deslocamento do marcador 🪽 Voando ou 🏊 Nadando, e o ataque contra quem tem camuflagem rola 1d10 (leve 1–2, total 1–5; submerso conta com o marcador Nadando). No VTT, o token de quem tem **Azgher** ilumina 6 m e o de quem tem **Tenebra** enxerga no escuro a 18 m (some com a carta) |
| Thwor | CD de medo: opção desmarcada "Thwor: CD de medo" (+2 [+5]) na janela de magia, só para magia de medo |
| Tilliann | Escolhe o item no cartão e abre as melhorias (sem pré-requisitos) e, se aprimorada, os encantos |

**Falta:**
- "Sem respirar" da Divinauta e "sem penalidade ao lutar submerso" do Oceano são só texto (o site não tem regra de afogamento). A camuflagem só age em ataques feitos pelo VTT.
- Lin-Wu e Thyatis rodam no aparelho do mestre (é ele que avança turno e liga a iniciativa). Sem VTT aberto, os botões do cartão continuam valendo. Lin-Wu: no fim da cena saem os PV/PM temporários que sobraram (só se o temporário atual for menor ou igual ao concedido). Quem entra na iniciativa já ligada recebe o Lin-Wu na hora; o Thyatis cura no turno dele (ou já, se a entrada lhe der a vez). 🎲 Rolar iniciativa começa o turno do 1º; re-rolar no meio do combate cura esse 1º de novo.
- Sszzaas e Lena aplicam no token, mas o "ataque que acerta" do Sszzaas e a lista de criaturas da Lena são os tokens marcados/selecionados na hora do clique; a Lena aprimorada pergunta os PM extras (1d8+1 cada, limitado pelo teste e pelos PM).
- O furtivo de Hyninn está como o texto do livro: 1d6 por ponto de Inteligência. Confira com o seu livro.
- O "próximo ataque/dano" desliga sozinho nas rolagens da ficha (a ficha aberta no VTT também) e no fim da cena; rolagens por fórmula solta (barra de macros) não desligam.
- **Três Marias** foi removido (não existe mais no livro).
- Interpretações adotadas onde o livro é ambíguo: “a cada quatro níveis” conta a partir do 5º (5, 9, 13, 17) e “a cada cinco níveis” a partir do 5º, 10º, 15º e 20º; Carta Repetida vale por resultado do d20.

## Bruxeiro (`mitos-bruxeiro.js`)

| Tipo | Automatizado |
|---|---|
| Passivo | Sinais (Int nos PM), Olhos Laranjas e Olhos do Andarilho, Cicatrizes, Apático (resistência a medo), Lobo Branco (veneno), Gato (+2 perícias), Urso (+PV), Serpente veterano (+PM) |
| Proficiências | Lobo (armas exóticas), Urso (armadura pesada) e Grifo (escudos) são marcadas na ficha sozinhas |
| Arma de Bruxeiro | Seletor no cartão; Arma Letal (dados só nessa arma; Lobo +1 passo, Grifo luz, Exterminador, Venomância, Mestre Bruxeiro), Vínculo do Caçador, Alquimista do Forte (+1 passo) |
| Liga/desliga | Arma Incisiva, margem do Lobo, Mantícora (−2), Fulgor Negro (−5 PV), Urso com armadura pesada, Gato mestre (Int em Enganação, Furtividade ou Ladinagem) |
| Sinais | Custo (Serpente, Sinal Favorito, Viajante Solitário, Lince, Linha de Fogo) e CD (Serpente, Sinal Poderoso, Terror Mental); Sanai e Gladii |
| Dano dos sinais | Igni: Explosão de Chamas 2d6, Bola de Fogo e Relâmpago 6d6 (Lince veterano); tipo de dano do Lince e Tirano Hermético no cartão; +1 por dado de fogo (Piromância) e +1 por dado contra alvo sob medo (Temido) |
| Escolas | Mantícora mestre (3º e 4º ataques), Lobo veterano (ataque adicional), Garça veterana (cura +Int), Serpente mestre (sinal de 4º círculo, execução), Lince mestre (Trumm), Grifo mestre (PV temporários 2d6, +1d6 a cada 4 níveis) |
| Exegeta de Glifos | Cada cópia do poder guarda nome e círculo da magia no cartão; o botão lança e cobra 2, 4 ou 8 PM com os descontos |
| Contador | Alma Íntegra (mesma perícia +1 até a Int; outra perícia zera) |
| Rolagem | Purgatório (3d6, 6d6 no 14º) |
| PM ou lembrete | Ataque em Sequência, Cambalhota, Disparo Oculto, Lendas e Histórias, Linha de Fogo, Sobrepeliz Espinhosa, Afiação, Rei da Caçada, Absorção de Sobrepeliz |
| Só lembrete | Asas Guardiãs, Couro de Aço, Presas, Exótico, Aço e Prata, Arma da Víbora, Malandro, Vagabundo, Carpeado, Curandeiro do Forte, Ferreiro do Forte, Artesão Independente, Entalhador de Runas, Taxidermista, Ouro para o Bruxeiro, Conhecimento Amplo, Igni Gladii |

**Falta:**
- O dano de Soco de Arsenal e de Relâmpago Flamejante (Trumm) não tem rolagem; os aprimoramentos das magias emuladas (+dados por PM) não são somados.
- O Temido soma nos sinais de dano, não nos ataques com a arma.
- Asas Guardiãs, Couro de Aço, Igni Gladii e Carpeado só lembram; fabricação, ganhos em T$ e treino em perícias ficam à mão.
- Exterminador e Fulgor Negro dependem de você marcar o alvo ou ligar o botão.

**Interpretações:** Arma Letal e o PV do Grifo sobem no 5º, 9º, 13º e 17º; o custo mínimo de um sinal é 1 PM; os dados do Igni (2d6 e 6d6) vêm do Tormenta20 e não do Mitos, então confira com o livro; o Piromância só conta quando o tipo de dano é fogo.

## Cultivador (`mitos-cultivador.js`)

As cargas de chi ficam no cartão (contador com −1 e +1) e são gastas pelos botões.

| Tipo | Automatizado |
|---|---|
| Passivo | Magias (Sab nos PM), Reestruturação Corporal (Sab nos PV, +1 PM por nível), Arte da Guerra, Seis Reinos (seletores de perícias no cartão, até o círculo máximo), Imortal (+1 em três atributos, seletores), Clã da Proteção (Sab na Defesa e nas resistências sem armadura e escudo; leve no 14º; pesada com Proteção Celestial) |
| Clã (soma sozinho) | Espada: katana +1 passo, +2 no ataque e dano no 7º, +5 no 14º. Lâmina: jians +1, +2 e +3 passos. As armas são achadas pelo nome (katana, jian) no inventário |
| Chi | Meditar (Sab até o dobro do nível, +1 por poder da Tormenta no Clã do Demônio), Restaurar Chi (+1, com a condição de cada clã), Conversão Espiritual (PM → chi), Conversão Yang (chi → PM) |
| Técnica de Cultivo | Espada (+dados de eletricidade na katana, d8 com o Tigre, dobro na Forma Celestial), Lâmina (+ataque e dano, e Defesa e resistências com Taiji Quan), Proteção (dois dados; RD com Quitina), Demônio (cura), Veneno (rola a perda de vida). Só o clã principal, e não com Foco Meditativo |
| Armas de chi | Agulha de Chi, Lâmina de chi (Condensar Chi, Refinar Chi com Sab, Chi Demoníaco) aparecem como armas naturais |
| Posturas | Garça, Víbora, Louva-Deus, Macaco e Tigre (custo 2 chi; só uma por vez, exceto com Dragão Guerreiro; a postura sem custo se escolhe no cartão) |
| Liga/desliga | Wushu, Arma Voadora, Forma Celestial, Forma Demoníaca (PV temporários), Montanha de Hanuman (RD 50), Pilar de Vishnu, Dança das Andorinhas, Circulação dos Chacras (+1 nos atributos), Onimusha |
| Rolagem | Meditação Curativa (cura sozinho), Alma Paciente, Lâminas dos Nove Céus, Canalizar Energia Neutra (d8 com Canalizar o Vazio), Mil Pétalas, Névoa de Dhanvantari, Sangue Peçonhento, explosão das Mandalas |
| Gasta chi | Casco do Espírito, Chacra da Mente, Magia Moldada, Atacar a Alma (perguntam quantas cargas), Arma Graciosa, Arma Celestial, Jigoku, Cortes Mortais, Peste Rubra, Roda dos Oito Caminhos (8 cargas) |
| Só lembrete | Clã Menor, Foco Meditativo, Mestre das Mandalas, Kyudo, Arma Cerimonial, Vínculo do Andarilho, Presas, Espada Peçonhenta, Mitidratismo, Ronin, Escriba de Jade, Pashupati e outros de texto |

**Também automatizado (segunda leva):**
- **Magias:** o cartão lista as magias conhecidas (2 + 1 a cada nível par, e 2 por cópia de Cultivar Aprendizado), só das suas escolas e até o círculo máximo. Divinas nas vagas normais, arcanas nas do Aprendizado; Arma de Jade tem caixa própria. Foco Meditativo ganha um seletor de escola extra.
- **Clã do Demônio:** os poderes da Tormenta do clã (1, e mais 1 no 7º e no 14º) entram na contagem sozinhos; se você já os colocou na ficha, marque a caixa do cartão para não contar em dobro.
- **Clã do Veneno:** botão com a CD dos venenos (Sab + círculo, +2 com Médico Imperial) e o aumento de efeito do 7º e do 14º nível.
- **Mandalas:** botão do efeito passivo (Jigokuraku rola 1d6 por mandala, Reino Mortal, Reino Bestial) com a CD de Mestre das Mandalas.
- **Kyudo:** os efeitos do clã da Espada valem também para itens com “arco” no nome.
- **Roda dos Oito Caminhos:** mostra o dano máximo da katana.

**Também automatizado (terceira leva):**
- **Proficiências:** Clã da Espada e da Lâmina (principal ou menor) marcam armas exóticas na ficha, e Proteção Celestial marca armadura pesada. O motor só tem a marca de exóticas em geral (mesmo critério do Bruxeiro) e não penaliza arma sem proficiência.
- **Alquimia Ancestral:** troca para Sabedoria o atributo da perícia personalizada com “alquimista” no nome (ex.: Ofício (alquimista)) e devolve o atributo anterior se o poder sair.
- **Daisho Celestial:** katana e wakizashi contam como jian e katana: passos, bônus do 7º/14º nível e Técnica de Cultivo valem nas duas.
- **Arma Voadora:** exige 8º nível; ao encerrar, mostra o ataque e o dano da arma arremessada (como Arma Graciosa).
- **Postura do Louva-Deus:** o botão da reação mostra o ataque e o dano da arma.

**Falta:**
- Magias do clã: o livro diz que o clã define a 3ª escola, mas o texto dos clãs não diz qual; por isso as três escolas são escolhidas à mão.
- Sem número para automatizar: Pashupati (parceiro, ficha à parte), itens alquímicos e preparados do clã (Alquimia Ancestral), Arma Voadora em voo (não ataca). Clã Menor com técnica o livro não permite.

**Interpretações:** meditar zera o chi e recarrega (não soma ao que sobrou); Alinhar os Chacras e Chacra do Espírito não acumulam; o círculo máximo conta +1 com Dragão de Jade; Tigre vale para a arma escolhida no cartão (katana ou jian por padrão); com Daisho Celestial os bônus do clã da Espada e da Lâmina somam na mesma arma; a CD das habilidades é 10 + meio nível + Sab.

## Variantes, lotes 1 e 2 (`mitos-variantes.js`)

Doze das vinte variantes (as outras oito estão nos lotes 3 e 4, abaixo). O nível de cada uma é o da própria classe na ficha (sem ela, vale o nível total). Os botões ficam no cartão Ataques; o dano usa o botão 💥 Usar do poder. Os ataques com tabela de rolagem (Marca do Julgamento, Golpe Profano, Foice, Investida, Sopro, Filho das Trevas, Faro Predatório) já existiam em `tabela-poderes.js` e não foram refeitos.

### Lote 1: numéricas

| Classe | Automatizado |
|---|---|
| **Defensor** | Passivo: Forte (Con na Defesa, até o nível, com armadura pesada e escudo equipados). Botão: Zelar (2 PM). Lembrete: Barreira (mostra 25% ou 50%), Ariete, Muralha, Código do Custódio. Baluarte, Bastião, Resoluto e Bravura Final já rodavam pelo `cavaleiro.js`. |
| **Ferreiro** | Barriga de Chumbo (2 PM, mostra a For). Liga/desliga: Martelo e Bigorna (For no ataque e no dano, 2 PM), Fortaleza Metalúrgica (For nas resistências, 2 PM), Temperar (três chaves: arma +1 passo, armadura +1 Defesa, escudo +1 Defesa). Lembrete com números: Forja Pessoal, Forja Superior (melhorias por nível), Forja Mágica (encantos e tamanho por nível), Forjar Consciência. |
| **Glorioso** | Passivo: Abençoado (Car nos PM). Dano 💥: Foice da Ceifadora (1d8 + Sab, +1d8 por Virtude Paladinesca; opção Zênite sem custo; opção de Ýutnar). Rolagem: Zelo da Fertilizadora (rola Cura CD 20 + Car e calcula a cura; +1d6 por virtude). PV temporários: Proteção da Jardineira (Car + Sab) e transferir dano (2 PM). Lembrete: as três Bênçãos (Vahittar mostra o bônus). Zênite Glorioso (15 PM). |
| **Vigilante** | Passivo: Abençoado (Car nos PM). Botão: Marca do Julgamento (2 PM, mostra +Nd8 ou d12 no 20º), Decretar Sentença (1 PM por −1). Lembrete: Julgamento Relâmpago, Última Sentença (mostra o limite por Car). |
| **Vingador** | Passivo: Bênção Profana (Car nos PM). Dano 💥: Golpe Profano (1d8 de trevas, 3 PM; opções: alvo desonesto/lacaio +1d8, Membrana Profana, Caminho da Dor). Liga/desliga: Aura Profana (2 PM, +Car no dano). Botão: Algoz Profano (10 PM). Lembrete: Caminho da Morte, Código da Justiça. |
| **Zelote** | Passivo: Magias (Sab nos PM), Fé Guardiã (+1 na Defesa com armadura no 2º nível e a cada quatro seguintes, cumulativo; dobra com Campeão Divino). Liga/desliga: Fanatismo (+1 de ataque e dano, +1 a cada quatro níveis, só na arma favorita). Botão: Fé Guardiã (3 PM: RD = Sab até o nível). Lembrete: Campeão Divino. |
| **Dragoeiro** | Rolagem: Investida Dracônica (Atletismo, +1d8 a cada 10 pontos; pergunta o +5 de arma alongada ou voo) e Investida Meteórica (+4 PM, d10 a cada 5). Dano 💥: Sopro (2d8, +1d8 a cada quatro níveis após o 5º; escolha de ácido, eletricidade, fogo ou frio). Botão: Presa Perfurante, Vento dos Reis. Lembrete: Corcel. |

### Lote 2: rolagens e botões

| Classe | Automatizado |
|---|---|
| **Pirata** | Contador de barris (limite = Car): posicionar (2 PM), explodir (rola 2d6, +1d6 a cada quatro níveis, e mostra a CD de Reflexos), nova cena. Dano 💥 do Barril. Botão: Laranja de Sangue (3 PM, rola 3d6 e cura), Rei dos Piratas (15 PM). Liga/desliga: Amigo dos Mares (+Car em cinco perícias na água). Lembrete: Capitão (tripulação por nível). |
| **Tutor** | Rolagem: Instruções de Guerra (rola Guerra, +1 de ataque e dano por 10 pontos). Botão: Dialética. Lembrete: Orientações (mostra o dado máximo por nível), Traça de Livros, Sábio Irrefutável. |
| **Eminente** | Passivo: A Lei do Fim (−5 de resistência contra magia e frio; some com Eu Sou a Verdade), Discernimento (Sab em Conhecimento e Investigação a partir do 9º). Arma natural: Coronhada. Liga/desliga: Inquisição (+2, +3, +4, +5 por nível, 2 PM). Botão: Inquisição com Sab no ataque, Transmitir Verdade. Dano 💥: Transmitir Loucura (2d6 psíquico, 3 PM). Lembrete: Eu Sou a Verdade. |
| **Tecelão** | Contador de cargas de fiar (limite = Sab): +1 por acerto, Marca da Presa (+1 por PM), nova cena, gastar cargas nas técnicas. Passivo: Manto do Caçador (+1 a +5 de Defesa sem armadura; +10 com Mestre da Seda), Manto do Errante (Sab na Defesa, até o nível). Dano e cura 💥: Flechas de Seda (2d10 + Sab), Runa de Seda (1d8 por carga), Restauração de Seda (2d6+2 por carga). Botão: Impulso de Seda (+Sab no ataque e dano), Avanço, Turbilhão, saltar e voar do manto. Lembrete: Agulha Vinculada (nº de técnicas), Arte Ancestral, Mestre da Seda. |
| **Polimorfo** | Liga/desliga: Predador Primal (+1 passo). Lembrete: Polimorfia Real. Couraça Selvagem e Forma Selvagem já rodavam pelo `druida.js`. |

**Falta:**
- Os poderes das classes básicas que a variante herda ("como o inquisidor básico", "como o nobre básico") só rodam quando o nome casa com a classe base. A exceção é o Cavaleiro (Defensor e Dragoeiro), o Druida (Polimorfo) e o Paladino, que já são lidos pelo nome. No Eminente, os poderes de inquisidor trocam Int por Sab e isso não é aplicado; no Tutor, os de nobre podem usar Int no lugar de Car e isso também não é.
- Itens "fabricados por você" (Ferreiro) ficam em chaves que você liga à mão, porque o site não marca o fabricante do item.
- Fortificação do Defensor só lembra o valor: o crítico ignorado é rolado à mão (o Bárbaro tem botão próprio para isso).
- Marca do Julgamento e Decretar Sentença não acompanham o alvo: o −1 cumulativo é por criatura e fica com você.
- Palavras Afiadas do Tutor (2d6 e 4d6) e o Ataque Furtivo do Ninja não foram conferidos.
- Eu Sou a Verdade (Eminente) não automatiza as magias simuladas.
- Sem efeito em jogo: Código de Honra, Código do Herói, Corcel, Insolência (texto do bucaneiro básico).

**Interpretações:** "a cada quatro níveis" conta a partir do 5º (5, 9, 13, 17), como nas outras classes; Fé Guardiã soma +1 no 2º, 6º, 10º, 14º e 18º (cumulativo); Fanatismo e Marca do Julgamento seguem o mesmo critério; o Manto do Errante e o Manto do Caçador presumem que você está de manto (só não valem com armadura equipada); se você já somou esses bônus à mão na Defesa ou nos PM, apague o lançamento.

## Variantes, lotes 3 e 4 (`mitos-variantes-2.js`)

As oito variantes que restavam. O nível de cada uma é o da própria classe na ficha (sem ela, vale o nível total). Os botões ficam no cartão Ataques. As cargas de chi do Punho Divino usam o mesmo contador do Cultivador (`f.mqC.chi`).

### Lote 3: já rodavam por `barbaro.js` e `bardo.js`

| Classe | Conferido / corrigido |
|---|---|
| **Presa de Sangue** | Conferido, sem mudança: Totemista Tribal (Sab nos PM, animal totêmico), Conexão Espiritual (+1 PM por nível ímpar, +1 na CD e no dano, +1 a cada seis níveis), Tatuagens de Sangue (RD por magia, limite Sab; imunidade com Fúria Elemental) e Ascensão Tribal (dobra o limite e o bônus em fúria; magias de 4º círculo). |
| **Metaleiro** | **Corrigido:** Magias soma Carisma nos PM, como o bardo básico (antes somava 0). **Corrigido:** o PM extra da Sinfonia da Destruição passa a valer só a partir do 5º nível e depois a cada quatro (5, 9, 13, 17), no mesmo critério das outras classes (antes liberava no 4º e no 8º). Conferido: Sinfonia (−1 em perícias, dano no 5º, Defesa no 9º, 1d6 de trevas por 2 PM no 13º), Ás de Espadas, Filho das Trevas, Lembrete Mortal e Fúria da Tempestade. |

### Lote 4: novas

| Classe | Automatizado |
|---|---|
| **General** | Botões: Tropas Numerosas (3 PM, ação padrão para comandar o pelotão), Estratégias de Comando (preparar 3 PM; amigo ataca 2 PM), Mestre da Guerra (rola Guerra e mostra o desconto do Discurso, −1 PM por 10 pontos). Lembrete: Braço Direito, Tutoria Intensiva (+4 PV por nível; traço extra no 11º). O **Discurso Motivador** já rodava pela janela de rolagem. |
| **Maquinista** | Botões: Código-Fonte (2 PM), Aceleração Mecânica (3 PM, exige o 10º nível), Automatron (5 PM, exige o 20º). Lembrete com números: Maquinários (círculo máximo 1/2/3/4, limite por Int, custo T$ 100 ou 50 × PM, 1 semana ou 1 dia), Ás da Robótica (+4 PV por nível, RD 10 no 12º), Servos a Vapor (veterano, mestre no 11º), Meu Amigo Robô. |
| **Piloto** | Só lembrete com números: Robô Superior (melhorias do chassi no 3º, 5º, 7º e 9º), Golem Magibélico (encantos no 13º, 15º e 17º), Gigante de Aço (1d8), Corin, Automação, Mashin, Kishin. |
| **Ocultista** | Passivo: Magias (Sab nos PM). Rolagem: Talismã Sagrado (d4, d6 no 6º e a cada quatro níveis até d12; Acordo Final rola dois e fica com o melhor) e dado de auxílio do Livro das Sombras. Botão: invocar o livro (5º nível). Lembrete: Devoto Fiel (lê a devoção escolhida, inclusive o Panteão), Familiar Acorrentado, Acordo Final. |
| **Punho Divino** | Passivo: Magias (Sab nos PM), Corpo Refinado (Sab + nível em PV; Sab na Defesa, limitada pelo nível, sem armadura e escudo). Chi: Cultivação (meditar), Reino dos Picos Dourados (2 chi), Destruição de Shiva (liga/desliga: 15 PM e 6 chi, +2 na margem de ameaça e +1 no multiplicador), Hanuman (+1d10 chi no início do combate). |
| **Ninja** | Passivo: Shunin: Ninjutsu (Int nos PM). Liga/desliga: Bukijutsu (+1 passo, +2 no 20º nível). Botões: Substituição (3 PM, rola Reflexos contra CD 20 + 5 por uso na cena; nova cena zera), Taijutsu (ataque desarmado extra, 2 PM, mostra o dano desarmado por nível). Lembrete: Ataque Furtivo (dados), Doujutsu, Verdadeira Arte Ninja. **Ataque Furtivo no VTT:** o Ninja agora conta como ladino (1d6 a cada dois níveis); Ninjutsu baixa o dado para d4 (`js/vtt-furtivo.js`). |

**Falta:**
- **Clã da Mão Divina** (Punho Divino): o texto do quadro não está no catálogo, então a Técnica de Cultivo do clã e as magias por escola ficam à mão. Hanuman não simula as três magias de transmutação.
- Quadros do livro que o catálogo não traz: braço direito (General), corin (Piloto), Autômato e truques (Maquinista). Os botões só lembram os números.
- Piloto e Maquinista dependem de parceiros com ficha à parte: o corin, o Autômato e os servos não têm ficha no site.
- Poderes herdados das classes básicas (Poder de Treinador, Direcionar, Poder de Inventor, Poder de Frade, Evasão do Ninja) só rodam quando o nome casa com o poder da classe base.
- Bukijutsu liga para qualquer arma; o site não marca qual é leve. Dano desarmado do Taijutsu (1d6, subindo por nível) só aparece no texto: o ataque desarmado do site não muda sozinho.
- Livro das Sombras não acrescenta o dado ao efeito da magia sozinho: o botão rola e você soma.

**Interpretações:** “a cada quatro níveis” conta a partir do 5º (Sinfonia, Talismã Sagrado no 6º, 10º, 14º e 18º porque o livro diz “6º e a cada quatro seguintes”); o Corpo Refinado dá +1 PV por nível de classe, retroativo; Substituição conta os usos da cena, e o CD sobe +5 a cada uso. Se você já somou Car, Sab ou Int nos PM à mão, apague o lançamento.

## Poderes gerais (`mitos-poderes-gerais.js`)

| Tipo | Automatizado |
|---|---|
| Já rodavam | Disparos Múltiplos, Firula Matadora, Um Tiro, uma Baixa, Investida com Escudo |
| Passivo | Precisão Cruel, Otimismo, Entusiasta de Itens Mágicos (informar quantos itens), Estilo das Três Deusas (−5 nos arcos equipados), Cozinha Campestre (Sab na perícia personalizada com “cozinheiro”), Quelíceras (passo da mordida) |
| Liga/desliga | Donzela de Ferro, Donzela de Aço, Empunhadura Aperfeiçoada, Bicho do Mato, Nacionalista, Lobo Solitário Revisado |
| Botões | Os ativáveis de Combate, Destino e Tormenta, com PM, rolagem e CD; Prática Repetida acumula +2 |
| Janela de magia | Alterar a Magia, Cálculos Místicos, Magia Corrompida, Magia Rápida |
| Só lembrete | Barão Alquímico, Ginete Andarilho, Empunhadura Lendária, Alinkunhá Irmão, Crise de Meia-Idade, Destino Perpétuo, Graduado em Medicina, Instintos Aguçados, Jeitinho Deheoni, Elitra Encouraçada, Perder a Humanidade, Pesadelo |

**Falta:** Destino Perpétuo não dobra Ao Sabor do Destino; Perder a Humanidade não soma resistência a Tormenta; Nacionalista fora da região é à mão.

**Interpretações:** Alterar a Magia custa o valor da opção vezes o círculo; “outros poderes da Tormenta” não conta o próprio; Ressurreição Aberrante lança −1 Car e −1 Con na aba Efeitos.

## Aumento de Atributo (resolvido no motor)

O poder **Aumento de Atributo** é tratado uma vez só, para todas as classes (`js/fichas/aumento-atributo.js`). Cada cópia do poder na ficha ganha dois seletores no cartão: o **atributo (+1)** e o **patamar** em que foi pego (Iniciante 1–4, Veterano 5–10, Campeão 11–16, Lenda 17–20). O +1 entra dentro de `derive()`, antes de PV, PM, perícias e poderes automáticos, então vale para tudo que usa o atributo.
- Só conta uma vez por patamar para o mesmo atributo (a cópia repetida avisa e não soma).
- Sem atributo escolhido não soma nada: quem já colocou o ponto à mão nos atributos não é contado em dobro (tire o ponto de lá ao escolher aqui).
- A faixa etária **Velho** e **Ancião** (Regras) bloqueia o poder; **Rejuvenescer** libera.

## Como o motor mudou

**Motor base de ataque e defesa (novo):**
- **Dados extras de dano** (`XD` em `base.js`): qualquer automação registra `XD.add((f,arma,perícia)=>[{d:'1d8',t:'luz',n:'Azgher',mult:false}])`. Os dados aparecem na linha da arma (“dano 1d6+3 +1d8 luz”), entram na rolagem de Dano e na calculadora de arma. Por padrão não multiplicam no crítico; com `mult:true` multiplicam.
- **RD contra mundano**: novo tipo em `RDT` (campo da ficha, aba Efeitos como `rd:mundano`, VTT).
- **Resistência condicional** (`RESC`): efeitos com alvo `resc:magia`, `resc:medo`, `resc:veneno`, `resc:movimento`, `resc:doenca`, `resc:mental`, `resc:fogo`, `resc:frio`, `resc:eletr` e `resc:acido`. Aparecem no cartão de RD da ficha e no menu do VTT, e `derive()` devolve `resc`.

- `mitos-racas.js` ganhou o campo `req` nos botões: se devolver um texto, o botão mostra o aviso e não gasta PM nem cargas.
- `index.html` carrega os arquivos novos depois do Vaqueiro/Xamanista (`mitos-classes-extra-2.js` é o mais recente) e depois `mitos-cosmologo.js`.
- Testes novos: `tests/motor-novo.mjs` (dados extras, RD/mundano, resistência condicional e Aumento de Atributo). Os carimbos `?v=` do `index.html` foram refeitos com `node tools/stamp-versions.mjs`.
- Testes: `SMOKE_EXTRA=tests/mitos-classes.mjs`, `tests/vaqueiro-xamanista.mjs` e `tests/mitos-classes-3.mjs`, `tests/mitos-cosmologo.mjs` e `tests/mitos-variantes.mjs` com `node tests/smoke.mjs`.

## Próximas classes

Todas as vinte variantes do Mitos agora têm automação (lotes 1 a 4). O que sobra está nos quadros “Falta” de cada classe: parceiros com ficha (corin, Autômato, braço direito, Pashupati), o Clã da Mão Divina e os poderes herdados da classe básica.

Testes: `tests/mitos-variantes-2.mjs` e `tests/furtivo-ninja.mjs` (com `SMOKE_EXTRA=... node tests/smoke.mjs`).

- **Voo, nado e camuflagem** (v133): alvos de efeito `deslv`, `desln`, `natdesl`, `camufl`, `camuft`, `camufs`; condições Camuflagem leve/total, Voando e Nadando no VTT. Sem natação própria, nadar é metade do deslocamento (confira no livro). Bônus de deslocamento não soma no voo.
